/**
 * Differential Behavioral Grader for SELECT Queries (Dạng 4 -> Dạng 9: 84 câu)
 * Evaluates Student SQL vs Oracle SQL across an ensemble of generated database worlds:
 * 1. Sample Dataset (public baseline)
 * 2. Hidden Edge-Case Dataset (hand-crafted ties, 0-count groups, partial divisions)
 * 3. Anti-Hardcode & Reverse-Order Dataset (renames all unprotected PKs/FKs/names & reverses insertion order to catch hardcoded answers and missing ORDER BY!)
 * 4. White-Box Connected-Row Boundary Perturbation Datasets (mutates columns mentioned in Oracle/User SQL directly onto extracted constants {c-1, c, c+1}, dates +-1 day, year boundaries, and user-invented strings!)
 * 5. Zero-Group & NULL Injection Dataset (injects parent entities with 0 children and NULL attributes to catch INNER JOIN vs LEFT JOIN, COUNT(*), ISNULL, IS NULL)
 * 6. Empty Transactions Dataset (clears leaf transaction tables while keeping catalogs to verify empty-result equivalence)
 */

import { transpileTsqlToSqlite } from '../tsqlTranspiler.js';
import { extractDifferentialProbes } from '../sqlAstExtractor.js';
import { createSandboxDb, compareResultSets } from '../differentialCore.js';

function sqlLit(v) {
  if (v === null || v === undefined) return 'NULL';
  if (typeof v === 'number') return Number.isFinite(v) ? String(v) : '0';
  return `'${String(v).replace(/'/g, "''")}'`;
}

/**
 * Execute a SELECT query on an already-seeded DB, returning { ok, table, error }.
 */
function runSelectOnDb(db, transpiledSql) {
  try {
    const res = db.exec(transpiledSql);
    if (!res || res.length === 0) {
      const stmt = db.prepare(transpiledSql);
      const cols = stmt.getColumnNames();
      stmt.free();
      return { ok: true, table: { columns: cols, values: [] } };
    }
    return { ok: true, table: res[res.length - 1] };
  } catch (err) {
    return { ok: false, error: err.message || String(err) };
  }
}

/**
 * Build an Anti-Hardcode & Reversed-Order mutation script on an initialized DB:
 * - Renames every PK/FK code (and non-protected person/item names) NOT explicitly mentioned in prompt or solutionSql
 * - Rebuilds tables in reverse row order so queries that omit required ORDER BY fail deterministically!
 */
function applyAntiHardcodeAndReverseOrder(db, schema, protectedStringsSet) {
  db.run('PRAGMA foreign_keys = OFF;');
  try {
    // Map old IDs -> renamed IDs across PK and FK columns so referential integrity stays 100% intact
    const idRenameMap = new Map();

    // First pass: collect all PK values from root/entity tables that are not protected by the prompt
    for (const tbl of schema.tables) {
      const pks = tbl.columns.filter((c) => c.pk && !c.fk);
      if (pks.length !== 1) continue;
      const pkCol = pks[0];
      if (!/char|text/i.test(pkCol.type)) continue;

      const res = db.exec(`SELECT ${pkCol.name} FROM ${tbl.name};`);
      if (!res.length) continue;

      res[0].values.forEach((r, idx) => {
        const oldId = r[0];
        if (typeof oldId !== 'string') return;
        if (protectedStringsSet.has(oldId) || protectedStringsSet.has(oldId.toUpperCase())) return;
        // Invert alphabetical rank (e.g. idx 0 -> Z9, idx 1 -> Z8...) so missing ORDER BY ASC/DESC is exposed!
        const revTag = String(99 - (idx % 90)).padStart(2, '0');
        const prefix = oldId.slice(0, 2);
        idRenameMap.set(`${tbl.name.toUpperCase()}.${pkCol.name.toUpperCase()}:${oldId}`, `${prefix}X${revTag}`);
      });
    }

    // Apply ID renames to parent PKs and referencing child FKs
    for (const tbl of schema.tables) {
      for (const col of tbl.columns) {
        let mapPrefix = null;
        if (col.pk && !col.fk) {
          mapPrefix = `${tbl.name.toUpperCase()}.${col.name.toUpperCase()}:`;
        } else if (col.fk) {
          const m = col.fk.match(/^([A-Za-z0-9_]+)\(([A-Za-z0-9_]+)\)$/);
          if (m) {
            mapPrefix = `${m[1].toUpperCase()}.${m[2].toUpperCase()}:`;
          }
        }
        if (!mapPrefix) continue;

        const relevantRenames = [];
        for (const [k, newVal] of idRenameMap.entries()) {
          if (k.startsWith(mapPrefix)) {
            const oldVal = k.slice(mapPrefix.length);
            relevantRenames.push([oldVal, newVal]);
          }
        }

        // Two-phase rename via temporary prefix to avoid collisions
        for (const [oldVal, newVal] of relevantRenames) {
          db.run(
            `UPDATE ${tbl.name} SET ${col.name} = ${sqlLit('__TMP_' + newVal)} WHERE ${col.name} = ${sqlLit(oldVal)};`
          );
        }
        for (const [, newVal] of relevantRenames) {
          db.run(
            `UPDATE ${tbl.name} SET ${col.name} = ${sqlLit(newVal)} WHERE ${col.name} = ${sqlLit('__TMP_' + newVal)};`
          );
        }
      }

      // Re-insert rows in reverse physical order to defeat accidental B-tree order when ORDER BY is omitted!
      const allRows = db.exec(`SELECT * FROM ${tbl.name};`);
      if (allRows.length && allRows[0].values.length > 1) {
        const cols = allRows[0].columns;
        const revVals = [...allRows[0].values].reverse();
        db.run(`DELETE FROM ${tbl.name};`);
        const placeholders = cols.map(() => '?').join(', ');
        const stmt = db.prepare(`INSERT INTO ${tbl.name} (${cols.join(', ')}) VALUES (${placeholders});`);
        for (const row of revVals) stmt.run(row);
        stmt.free();
      }
    }
  } finally {
    db.run('PRAGMA foreign_keys = ON;');
  }
}

/**
 * Inject Zero-Child Parent Entities (with NULLs on nullable attributes) to stress-test LEFT JOIN, COUNT(col), ISNULL, IS NULL.
 */
function applyZeroGroupAndNullInjection(db, schema) {
  const injectionsBySchema = {
    QLPT: [
      "INSERT INTO PHONGTRO VALUES ('PT_Z0', 'Phòng Trống Mới Z0', 30, 'Không gác xép', 6500000, 'Đã cho thuê');",
      "INSERT INTO CUDAN VALUES ('CD_Z0', 'Lý Văn Không HĐ', '079999000000', 'TP.HCM', '0909999000', '2024-02-01', 'Đã rời đi');",
      "INSERT INTO CUDAN VALUES ('CD_Z1', 'Đỗ Thị Đang Ở Không HĐ', '079999000001', 'TP.HCM', '0909999001', '2024-03-01', 'Đang ở');",
      "INSERT INTO HOPDONG VALUES ('HD_Z0', 'CD003', 'PT_Z0', '2024-01-20', '2024-09-20', 'Đã hết hạn');",
    ],
    QLKB: [
      "INSERT INTO BENHNHAN VALUES ('BN_Z0', 'Phan Văn Chưa Khám', '1991-05-05', '079991000000', NULL, 0, 'Tp.HCM');",
      "INSERT INTO BACSI VALUES ('BS_Z0', 'BS. Vũ Chưa Khám', '2022-01-01', 'Tai mũi họng');",
    ],
    QLCH: [
      "INSERT INTO LOAICH VALUES ('LCHZ0', 'penthouse_vip', 'cao cấp');",
      "INSERT INTO HINHTHUCTG VALUES ('HT_Z0', 'Trả góp 36T Mới', 20, 0.8, 36);",
    ],
    QLNCKH: [
      "INSERT INTO DETAI VALUES ('DT_Z0', 'Đề tài Mới Chưa Bài Báo', 'Tóm tắt', 'A', 150000000, '2023-06-01', '2024-06-01', 0);",
      "INSERT INTO NHANVIEN VALUES ('NV_Z0', 'Trịnh Văn Mới', 'Quận 5', 'moitv@uit.edu.vn', 'Nam', '0911999000', 'Kinh', 'PH02');",
    ],
    QLVMB: [
      "INSERT INTO SANBAY VALUES ('VCA', 'Cần Thơ', 'Cần Thơ');",
    ],
    QLTHUE: [
      "INSERT INTO NGUOINOPTHUE VALUES ('NNTZ0', 'Bùi Văn Không NPT', '55092026', '079099000111', 'Cần Thơ');",
      "INSERT INTO QTTHUE VALUES ('QT_Z00', 'NNTZ0', 2025, 250000000, 0, 10000000, 'Đã hoàn thành');",
      "INSERT INTO THUNHAP VALUES ('TN_Z00', 'QT_Z00', 'Lương 2025', 'LTN01', '2025-06-01', 250000000);",
      "INSERT INTO DONGTHUE VALUES ('DT_Z00', 'QT_Z00', '2025-12-20', 5000000, 'Tiền mặt'), ('DT_Z01', 'QT_Z00', '2025-12-26', 5000000, 'Tiền mặt');",
    ],
  };

  const stmts = injectionsBySchema[schema.id] || [];
  for (const s of stmts) {
    try {
      db.run(s);
    } catch {
      // Ignore if duplicate
    }
  }
}

/**
 * Empty out leaf transaction tables (keeping master/catalog tables intact) to test empty-result handling.
 */
function applyEmptyLeafTransactions(db, schema) {
  const leafClearOrder = {
    QLCS: ['LICHDIEN'],
    QLPT: ['CHITIETTTDV', 'PHIEUTINHTIEN'],
    QLKB: ['CHITIETDT', 'DONTHUOC'],
    QLCH: ['TRAGOP'],
    QLNCKH: ['CONGBOBB', 'THAMGIADT'],
    QLVMB: ['CTDV', 'DATVE'],
    QLTHUE: ['DONGTHUE', 'GIAMTRUNPT', 'THUNHAP'],
  };
  const targets = leafClearOrder[schema.id] || [];
  for (const tbl of targets) {
    db.run(`DELETE FROM ${tbl};`);
  }
}

/**
 * Generate White-Box Connected-Row Boundary Perturbation SQL Patches!
 * Inspects columns mentioned in Oracle SQL OR User SQL, and creates targeted single-row mutations
 * setting those columns directly onto extracted constants {c-1, c, c+1}, dates +-1 day, and user strings!
 */
function generateBoundaryPerturbationSuites(question, schema, dbSample, probes) {
  const suites = [];
  const mentionedUpper = new Set(probes.identifiers.map((x) => x.toUpperCase()));

  // Columns whose values are derived counts/sums that must maintain cross-table invariants
  const SKIP_DERIVED_COLS = new Set(['SLVE', 'TNKCT', 'SOTIENDICHVU', 'TRIGIADT']);

  // If question has ORDER BY, detect ORDER BY column names so we don't accidentally create tie collisions on the sort key!
  const orderColsUpper = new Set();
  if (question.ordered) {
    const orderMatch = question.solutionSql.match(/ORDER\s+BY\s+([\s\S]+?)(?:;|$)/i);
    if (orderMatch) {
      const idMatches = orderMatch[1].match(/\b[A-Za-z_][A-Za-z0-9_]*\b/g) || [];
      idMatches.forEach((tok) => orderColsUpper.add(tok.toUpperCase()));
    }
  }

  for (const tbl of schema.tables) {
    const pkCols = tbl.columns.filter((c) => c.pk);
    if (pkCols.length === 0) continue;

    // Fetch up to 2 existing connected rows from sample DB
    const rowsRes = dbSample.exec(`SELECT * FROM ${tbl.name} LIMIT 2;`);
    if (!rowsRes.length || !rowsRes[0].values.length) continue;
    const colNames = rowsRes[0].columns;
    const colIdx = Object.fromEntries(colNames.map((n, i) => [n.toUpperCase(), i]));

    for (const col of tbl.columns) {
      const cUp = col.name.toUpperCase();
      if (col.pk || col.fk) continue;
      if (!mentionedUpper.has(cUp)) continue;
      if (SKIP_DERIVED_COLS.has(cUp)) continue;
      if (question.ordered && orderColsUpper.has(cUp)) continue;

      const tLow = col.type.toLowerCase();
      const targetRow = rowsRes[0].values[0];
      const wherePk = pkCols
        .map((pk) => `${pk.name} = ${sqlLit(targetRow[colIdx[pk.name.toUpperCase()]])}`)
        .join(' AND ');

      // 1. Numeric boundary perturbations
      if (
        tLow.includes('int') ||
        tLow.includes('float') ||
        tLow.includes('real') ||
        tLow.includes('money') ||
        tLow.includes('numeric')
      ) {
        const isFloat = tLow.includes('float') || tLow.includes('real');
        const candidateValues = new Set();
        for (const num of probes.numbers) {
          // Skip year-like numbers (2019..2026) on money/large-value columns or keep small probes smartly
          if (tLow.includes('money') && num >= 1980 && num <= 2030) continue;
          if (isFloat) {
            candidateValues.add(Number((num - 0.01).toFixed(4)));
            candidateValues.add(Number(num.toFixed(4)));
            candidateValues.add(Number((num + 0.01).toFixed(4)));
          } else {
            candidateValues.add(Math.round(num) - 1);
            candidateValues.add(Math.round(num));
            candidateValues.add(Math.round(num) + 1);
          }
        }

        for (const val of [...candidateValues].slice(0, 12)) {
          let extraSyncSql = '';
          // Maintain cross-table derived column invariants (*tân từ*) across QLTHUE, QLPT, QLKB
          if (schema.id === 'QLTHUE' && tbl.name === 'QTTHUE' && cUp === 'TNCT') {
            const oldVal = Number(targetRow[colIdx.TNCT]) || 0;
            const delta = val - oldVal;
            const maQt = targetRow[colIdx.MAQT];
            extraSyncSql = `\nUPDATE THUNHAP SET SoTien = SoTien + (${delta}) WHERE MaTN = (SELECT tn.MaTN FROM THUNHAP tn JOIN LOAITHUNHAP l ON tn.MaLTN = l.MaLTN WHERE tn.MaQT = ${sqlLit(maQt)} AND l.ChiuThue = 1 LIMIT 1);`;
          } else if (schema.id === 'QLTHUE' && tbl.name === 'THUNHAP' && cUp === 'SOTIEN') {
            extraSyncSql = `\nUPDATE QTTHUE SET TNCT = IFNULL((SELECT SUM(tn.SoTien) FROM THUNHAP tn JOIN LOAITHUNHAP l ON tn.MaLTN = l.MaLTN WHERE tn.MaQT = QTTHUE.MaQT AND l.ChiuThue = 1), 0), TNKCT = IFNULL((SELECT SUM(tn.SoTien) FROM THUNHAP tn JOIN LOAITHUNHAP l ON tn.MaLTN = l.MaLTN WHERE tn.MaQT = QTTHUE.MaQT AND l.ChiuThue = 0), 0);`;
          } else if (schema.id === 'QLPT' && tbl.name === 'CHITIETTTDV' && cUp === 'THANHTIEN') {
            extraSyncSql = `\nUPDATE PHIEUTINHTIEN SET SoTienDichVu = IFNULL((SELECT SUM(ct.ThanhTien) FROM CHITIETTTDV ct WHERE ct.MaPTT = PHIEUTINHTIEN.MaPTT), 0);\nUPDATE PHIEUTINHTIEN SET TongTienTT = SoTienDichVu + SoTienThuePT;`;
          } else if (schema.id === 'QLKB' && tbl.name === 'CHITIETDT' && cUp === 'THANHTIEN') {
            extraSyncSql = `\nUPDATE DONTHUOC SET TriGiaDT = IFNULL((SELECT SUM(ct.ThanhTien) FROM CHITIETDT ct WHERE ct.MaDT = DONTHUOC.MaDT), 0);`;
          }

          const patchSql = `UPDATE ${tbl.name} SET ${col.name} = ${sqlLit(val)} WHERE ${wherePk};${extraSyncSql}`;
          suites.push({
            name: `Đột biến biên: ${tbl.name}.${col.name} = ${val}`,
            patchSql,
            focusDesc: `Thử gán ${tbl.name}.${col.name} = ${val} (trên bản ghi đang liên kết ${wherePk})`,
          });
        }
        continue;
      }

      // 2. Date / Datetime boundary perturbations
      if (tLow.includes('date') || tLow.includes('time')) {
        const dCandidates = probes.dateProbes.slice(0, 10);
        for (const dVal of dCandidates) {
          const patchSql = `UPDATE ${tbl.name} SET ${col.name} = ${sqlLit(dVal)} WHERE ${wherePk};`;
          suites.push({
            name: `Đột biến biên ngày: ${tbl.name}.${col.name} = '${dVal}'`,
            patchSql,
            focusDesc: `Thử gán ${tbl.name}.${col.name} = '${dVal}' (${wherePk})`,
          });
        }
        continue;
      }

      // 3. User-only strange string constant perturbations
      if (probes.userOnlyStrings.length > 0) {
        for (const uStr of probes.userOnlyStrings.slice(0, 4)) {
          const patchSql = `UPDATE ${tbl.name} SET ${col.name} = ${sqlLit(uStr)} WHERE ${wherePk};`;
          suites.push({
            name: `Thử hằng chuỗi lạ từ code của bạn: ${tbl.name}.${col.name} = '${uStr}'`,
            patchSql,
            focusDesc: `Thử gán ${tbl.name}.${col.name} = N'${uStr}' (${wherePk})`,
          });
        }
      }
    }
  }

  return suites.slice(0, 24);
}

/**
 * Main Entry: Differential Grading for SELECT Question.
 */
export async function gradeSelectDifferential(question, schema, rawUserSql, SQLOverride = null) {
  const transpiledUser = transpileTsqlToSqlite(rawUserSql);
  if (!transpiledUser) {
    return {
      passed: false,
      status: 'Empty Error',
      summary: 'Bạn chưa nhập câu truy vấn SQL.',
      testResults: [],
    };
  }

  // Block non-SELECT destructive statements disguised in a SELECT question
  if (/^\s*(?:DROP|ALTER|CREATE|INSERT|UPDATE|DELETE)\b/i.test(transpiledUser)) {
    return {
      passed: false,
      status: 'Invalid Statement',
      summary: 'Câu hỏi này yêu cầu viết câu truy vấn dữ liệu (SELECT / WITH ... SELECT), không dùng lệnh thay đổi cấu trúc/dữ liệu.',
      testResults: [],
    };
  }

  const transpiledOracle = transpileTsqlToSqlite(question.solutionSql);
  const baseDdl = transpileTsqlToSqlite(schema.ddlSql);
  const sampleSeed = transpileTsqlToSqlite(schema.sampleSeedSql);
  const hiddenSeed = transpileTsqlToSqlite(schema.hiddenSeedSql || schema.sampleSeedSql);

  const probes = extractDifferentialProbes([question.solutionSql], rawUserSql);

  // Build protected strings set (any string mentioned in prompt or oracle SQL must NOT be renamed in Anti-Hardcode DB!)
  const protectedStrings = new Set(probes.oracleStrings);
  for (const s of probes.oracleStrings) protectedStrings.add(s.toUpperCase());
  const promptQuotes = question.prompt.match(/['‘’“”"]([^'‘’“”"]+)['‘’“”"]/g) || [];
  for (const pq of promptQuotes) {
    const clean = pq.slice(1, -1).trim();
    protectedStrings.add(clean);
    protectedStrings.add(clean.toUpperCase());
  }

  // Pre-build perturbation suites by inspecting a clean sample DB
  let perturbationSuites = [];
  const dbInspect = await createSandboxDb(SQLOverride);
  try {
    dbInspect.run(baseDdl);
    dbInspect.run(sampleSeed);
    perturbationSuites = generateBoundaryPerturbationSuites(question, schema, dbInspect, probes);
  } finally {
    dbInspect.close();
  }

  // Assemble the full list of database worlds to run differential testing on
  const worlds = [
    {
      name: '1. Bộ dữ liệu mẫu (Sample DB)',
      category: 'Dữ liệu mẫu công khai',
      setupFn: (db) => {
        db.run(sampleSeed);
      },
      scenarioDesc: 'Chạy trên bộ dữ liệu mẫu công khai.',
    },
    {
      name: '2. Bộ dữ liệu bẫy & đồng hạng (Hidden Edge-Case DB)',
      category: 'Dữ liệu bẫy & đồng hạng',
      setupFn: (db) => {
        db.run(hiddenSeed);
      },
      scenarioDesc: 'Chạy trên bộ dữ liệu ẩn có gài thực thể đồng hạng, nhóm 0 phần tử và dữ liệu nhiễu.',
    },
    {
      name: '3. Bộ dữ liệu đổi mã & đảo thứ tự (Anti-Hardcode & Order Check)',
      category: 'Chống gài cứng mã & Kiểm tra ORDER BY',
      setupFn: (db) => {
        db.run(hiddenSeed);
        applyAntiHardcodeAndReverseOrder(db, schema, protectedStrings);
        if (question.ordered) {
          db.run('PRAGMA reverse_unordered_selects = ON;');
        }
      },
      scenarioDesc:
        'Đổi toàn bộ mã định danh không cố định và đảo chiều quét B-Tree không thứ tự (bắt lỗi hardcode kết quả hoặc quên ORDER BY).',
    },
    {
      name: '4. Bộ dữ liệu tiêm nhóm rỗng & NULL (LEFT JOIN / NULL Stress)',
      category: 'Kiểm tra nhóm 0 phần tử & giá trị NULL',
      setupFn: (db) => {
        db.run(hiddenSeed);
        applyZeroGroupAndNullInjection(db, schema);
      },
      scenarioDesc:
        'Thêm các bản ghi cha hợp lệ nhưng chưa có bản ghi con phát sinh và có thuộc tính NULL (kiểm tra LEFT JOIN, COUNT(PK), ISNULL, IS NULL).',
    },
    {
      name: '5. Bộ dữ liệu giao dịch rỗng (Empty Transactions Check)',
      category: 'Kiểm tra tập giao dịch rỗng',
      setupFn: (db) => {
        db.run(sampleSeed);
        applyEmptyLeafTransactions(db, schema);
      },
      scenarioDesc:
        'Xóa rỗng các bảng giao dịch phát sinh, giữ nguyên bảng danh mục để kiểm tra truy vấn khi kết quả rỗng (0 dòng).',
    },
    ...perturbationSuites.map((ps, idx) => ({
      name: `Biên #${idx + 1}: ${ps.name}`,
      category: 'Tự sinh đột biến mốc biên',
      setupFn: (db) => {
        db.run(sampleSeed);
        db.run(ps.patchSql);
      },
      scenarioDesc: ps.focusDesc,
      patchSql: ps.patchSql,
    })),
  ];

  const summaryTestResults = [];
  let boundaryPassCount = 0;

  for (let wIdx = 0; wIdx < worlds.length; wIdx++) {
    const world = worlds[wIdx];
    const dbOracle = await createSandboxDb(SQLOverride);
    const dbUser = await createSandboxDb(SQLOverride);

    try {
      dbOracle.run(baseDdl);
      world.setupFn(dbOracle);

      dbUser.run(baseDdl);
      world.setupFn(dbUser);

      const oracleOut = runSelectOnDb(dbOracle, transpiledOracle);
      if (!oracleOut.ok) {
        // If a synthetic boundary patch somehow violated an oracle assumption, skip that synthetic world safely
        continue;
      }

      const userOut = runSelectOnDb(dbUser, transpiledUser);
      if (!userOut.ok) {
        return {
          passed: false,
          status: 'Syntax / Runtime Error',
          summary: `Lỗi cú pháp / thực thi SQL: ${userOut.error}`,
          counterexample: {
            title: `Lỗi thực thi SQL trên [${world.name}]`,
            focus: world.scenarioDesc,
            sql: world.patchSql || '-- Chạy câu truy vấn SELECT của bạn',
            oracleBehavior: `Trả về ${oracleOut.table.values.length} dòng hợp lệ`,
            userBehavior: `Lỗi SQL: ${userOut.error}`,
            explanation: 'Kiểm tra lại tên cột, bí danh bảng (alias), cú pháp GROUP BY hoặc hàm SQL.',
          },
          testResults: [
            ...summaryTestResults,
            {
              name: world.name,
              passed: false,
              reason: `Lỗi thực thi SQL: ${userOut.error}`,
              expected: oracleOut.table,
              actual: null,
            },
          ],
          transpiledSql: transpiledUser,
        };
      }

      const cmp = compareResultSets(userOut.table, oracleOut.table, Boolean(question.ordered));
      if (!cmp.passed) {
        return {
          passed: false,
          status: 'Wrong Answer',
          summary: `Phát hiện sai lệch tại [${world.name}]: ${cmp.reason}`,
          counterexample: {
            title: `Phản ví dụ tìm được (${world.category})`,
            focus: world.scenarioDesc,
            sql: world.patchSql || null,
            oracleBehavior: `Trả về ${oracleOut.table.values.length} dòng chuẩn`,
            userBehavior: `${cmp.reason}`,
            explanation:
              wIdx === 2
                ? 'Câu truy vấn bị sai khi đổi mã định danh hoặc đảo thứ tự lưu trữ vật lý (kiểm tra xem bạn có gài cứng mã kết quả hoặc thiếu mệnh đề ORDER BY không).'
                : wIdx === 3
                ? 'Câu truy vấn xử lý chưa đúng với thực thể có số lượng bằng 0 hoặc có giá trị NULL (kiểm tra LEFT JOIN, vị trí điều kiện ở ON vs WHERE, COUNT(khóa_chính) và ISNULL).'
                : world.patchSql
                ? 'Câu truy vấn bị lệch kết quả ngay tại mốc giá trị biên (kiểm tra dấu > vs >=, < vs <=, khoảng năm/ngày hoặc hằng số bạn viết trong câu lệnh).'
                : 'Tập dòng kết quả trả về chưa khớp với yêu cầu đề bài.',
          },
          testResults: [
            ...summaryTestResults,
            {
              name: world.name,
              passed: false,
              reason: cmp.reason,
              expected: oracleOut.table,
              actual: userOut.table,
            },
          ],
          transpiledSql: transpiledUser,
        };
      }

      if (wIdx < 5) {
        summaryTestResults.push({
          name: world.name,
          passed: true,
          reason: `Khớp 100% (${oracleOut.table.values.length} dòng).`,
          expected: wIdx <= 1 ? oracleOut.table : undefined,
          actual: wIdx <= 1 ? userOut.table : undefined,
        });
      } else {
        boundaryPassCount++;
      }
    } finally {
      dbOracle.close();
      dbUser.close();
    }
  }

  if (boundaryPassCount > 0) {
    summaryTestResults.push({
      name: `6. Đột biến mốc biên tự sinh (${boundaryPassCount} CSDL quanh mốc đề & code của bạn)`,
      passed: true,
      reason: 'Đồng nhất kết quả trên toàn bộ các phép thử biên số học, ngày tháng & chuỗi.',
    });
  }

  return {
    passed: true,
    status: 'Accepted',
    summary: `Xuất sắc! Truy vấn vượt qua toàn bộ ${5 + boundaryPassCount} kịch bản CSDL đối chiếu (Mẫu, Bẫy đồng hạng, Chống Hardcode, Nhóm rỗng/NULL, Giao dịch rỗng & ${boundaryPassCount} phép đột biến biên).`,
    testResults: summaryTestResults,
    transpiledSql: transpiledUser,
  };
}
