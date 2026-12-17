/**
 * Differential Behavioral Grader for DDL / CREATE TABLE (Dạng 1)
 * Compares both structural schema equivalence AND observable constraint behavior between Oracle DB and Student DB:
 * - Topological valid multi-row insertion across parent -> child hierarchy
 * - Exact PK duplicate rejection
 * - Partial composite PK overlap acceptance (catches incomplete composite PKs or extra UNIQUE constraints!)
 * - Orphan Foreign Key rejection on every FK column + valid arbitrary values on non-FK columns (catches missing or wrong FKs!)
 * - Referenced parent DELETE restriction
 */

import { transpileTsqlToSqlite } from '../tsqlTranspiler.js';
import {
  createSandboxDb,
  classifySqlError,
  snapshotDatabase,
  compareSnapshots,
} from '../differentialCore.js';

function sqlLit(v) {
  if (v === null || v === undefined) return 'NULL';
  if (typeof v === 'number') return String(v);
  return `'${String(v).replace(/'/g, "''")}'`;
}

/**
 * Inspect table columns, PKs, and FKs directly from a live SQLite DB instance.
 */
function introspectSchema(db) {
  const tblRes = db.exec(
    "SELECT name FROM sqlite_master WHERE type='table' AND name NOT LIKE 'sqlite_%' ORDER BY name;"
  );
  const tableNames = tblRes.length ? tblRes[0].values.map((r) => String(r[0])) : [];
  const meta = {};

  for (const t of tableNames) {
    const info = db.exec(`PRAGMA table_info(${t});`);
    const cols = info.length
      ? info[0].values.map((r) => ({
          name: String(r[1]),
          type: String(r[2] || 'TEXT').toUpperCase(),
          notnull: Number(r[3]) === 1,
          pkIndex: Number(r[5]), // 0 if not PK, 1..k if PK
        }))
      : [];

    const fkRes = db.exec(`PRAGMA foreign_key_list(${t});`);
    const fks = fkRes.length
      ? fkRes[0].values.map((r) => ({
          refTable: String(r[2]),
          fromCol: String(r[3]),
          toCol: String(r[4]),
        }))
      : [];

    meta[t.toUpperCase()] = {
      name: t,
      columns: cols,
      pks: cols
        .filter((c) => c.pkIndex > 0)
        .sort((a, b) => a.pkIndex - b.pkIndex)
        .map((c) => c.name),
      fks,
    };
  }

  return meta;
}

/**
 * Topologically sort tables so parent tables come before child tables referencing them.
 */
function topologicalSortTables(metaMap) {
  const keys = Object.keys(metaMap);
  const visited = new Set();
  const order = [];

  const visit = (k, stack = new Set()) => {
    if (visited.has(k)) return;
    if (stack.has(k)) return; // self-ref or cycle guard
    stack.add(k);
    const tbl = metaMap[k];
    if (tbl) {
      for (const fk of tbl.fks) {
        const parentKey = fk.refTable.toUpperCase();
        if (parentKey !== k && metaMap[parentKey]) {
          visit(parentKey, stack);
        }
      }
      visited.add(k);
      order.push(tbl);
    }
  };

  for (const k of keys) visit(k);
  return order;
}

/**
 * Generate a synthetic value for a column at slot index `slot` (1, 2, 3...).
 */
function makeSyntheticValue(col, slot) {
  const t = col.type.toUpperCase();
  const n = col.name.toUpperCase();
  if (n.includes('NGAY') || n.includes('GIO') || n.includes('THOIGIAN') || t.includes('DATE')) {
    return `2024-0${Math.min(9, slot)}-1${Math.min(9, slot)}`;
  }
  if (t.includes('INT') || t.includes('REAL') || t.includes('NUMERIC') || t.includes('FLOAT')) {
    return slot * 10;
  }
  return `V${slot}_${col.name.slice(0, 2).toUpperCase()}`;
}

function runDdlProbeInSavepoint(db, sqlStmt, allTables, spName) {
  db.run(`SAVEPOINT ${spName};`);
  try {
    db.run(sqlStmt);
    const snap = snapshotDatabase(db, allTables);
    db.run(`ROLLBACK TO SAVEPOINT ${spName};`);
    db.run(`RELEASE SAVEPOINT ${spName};`);
    return { outcome: 'ACCEPTED', snap };
  } catch (err) {
    db.run(`ROLLBACK TO SAVEPOINT ${spName};`);
    db.run(`RELEASE SAVEPOINT ${spName};`);
    const cls = classifySqlError(err);
    if (cls.kind === 'CONSTRAINT_REJECT') {
      return { outcome: 'REJECTED', subtype: cls.subtype, message: cls.message };
    }
    return { outcome: 'RUNTIME_ERROR', message: cls.message };
  }
}

/**
 * Main Entry: Differential Grading for DDL / CREATE TABLE Question.
 */
export async function gradeDdlDifferential(question, rawUserSql, SQLOverride = null) {
  const transpiledUser = transpileTsqlToSqlite(rawUserSql);
  if (!transpiledUser) {
    return {
      passed: false,
      status: 'Empty Error',
      summary: 'Bạn chưa nhập câu lệnh CREATE TABLE.',
      testResults: [],
    };
  }

  const transpiledOracle = transpileTsqlToSqlite(question.solutionSql);
  const dbOracle = await createSandboxDb(SQLOverride);
  const dbUser = await createSandboxDb(SQLOverride);

  try {
    dbOracle.run(transpiledOracle);

    try {
      dbUser.run(transpiledUser);
    } catch (err) {
      return {
        passed: false,
        status: 'Syntax Error',
        summary: `Lỗi cú pháp / thực thi DDL: ${err.message}`,
        testResults: [
          {
            name: 'Thực thi kịch bản CREATE TABLE',
            passed: false,
            reason: err.message,
          },
        ],
        transpiledSql: transpiledUser,
      };
    }

    const oracleMeta = introspectSchema(dbOracle);
    const userMeta = introspectSchema(dbUser);

    // 1. Structural table & column verification
    const oracleTableKeys = Object.keys(oracleMeta);
    const userTableKeys = Object.keys(userMeta);

    for (const tKey of oracleTableKeys) {
      const oTbl = oracleMeta[tKey];
      const uTbl = userMeta[tKey];
      if (!uTbl) {
        return {
          passed: false,
          status: 'Wrong Answer',
          summary: `Thiếu bảng ${oTbl.name} trong lược đồ CSDL.`,
          counterexample: {
            title: `Thiếu bảng bắt buộc: ${oTbl.name}`,
            sql: `SELECT * FROM ${oTbl.name};`,
            oracleBehavior: `Bảng ${oTbl.name} tồn tại (${oTbl.columns.length} thuộc tính)`,
            userBehavior: `Lỗi: Chưa tạo bảng ${oTbl.name}`,
            explanation: `Đề bài yêu cầu cài đặt bảng ${oTbl.name} nhưng không tìm thấy trong CSDL của bạn.`,
          },
          testResults: [{ name: `Kiểm tra bảng ${oTbl.name}`, passed: false, reason: 'Chưa tạo bảng.' }],
          transpiledSql: transpiledUser,
        };
      }

      const oColsUp = oTbl.columns.map((c) => c.name.toUpperCase());
      const uColsUp = uTbl.columns.map((c) => c.name.toUpperCase());

      const missingCols = oTbl.columns.filter((c) => !uColsUp.includes(c.name.toUpperCase()));
      if (missingCols.length > 0) {
        return {
          passed: false,
          status: 'Wrong Answer',
          summary: `Bảng ${oTbl.name} thiếu thuộc tính: ${missingCols.map((c) => c.name).join(', ')}.`,
          counterexample: {
            title: `Sai cấu trúc cột bảng ${oTbl.name}`,
            sql: `SELECT ${oTbl.columns.map((c) => c.name).join(', ')} FROM ${oTbl.name};`,
            oracleBehavior: `Đầy đủ ${oTbl.columns.length} cột (${oTbl.columns.map((c) => c.name).join(', ')})`,
            userBehavior: `Thiếu cột: ${missingCols.map((c) => c.name).join(', ')}`,
            explanation: 'Tên thuộc tính của bảng phải khớp với đặc tả lược đồ trong đề bài.',
          },
          testResults: [
            {
              name: `Thuộc tính bảng ${oTbl.name}`,
              passed: false,
              reason: `Thiếu cột: ${missingCols.map((c) => c.name).join(', ')}`,
            },
          ],
          transpiledSql: transpiledUser,
        };
      }

      const extraCols = uTbl.columns.filter((c) => !oColsUp.includes(c.name.toUpperCase()));
      if (extraCols.length > 0) {
        return {
          passed: false,
          status: 'Wrong Answer',
          summary: `Bảng ${oTbl.name} khai báo thừa cột không có trong đề: ${extraCols.map((c) => c.name).join(', ')}.`,
          counterexample: {
            title: `Thừa thuộc tính lạ ở bảng ${oTbl.name}`,
            sql: `PRAGMA table_info(${oTbl.name});`,
            oracleBehavior: `Chỉ gồm các cột: ${oTbl.columns.map((c) => c.name).join(', ')}`,
            userBehavior: `Dư cột: ${extraCols.map((c) => c.name).join(', ')}`,
            explanation: 'Bảng chứa cột không nằm trong thiết kế lược đồ của đề thi.',
          },
          testResults: [
            {
              name: `Thuộc tính bảng ${oTbl.name}`,
              passed: false,
              reason: `Dư cột: ${extraCols.map((c) => c.name).join(', ')}`,
            },
          ],
          transpiledSql: transpiledUser,
        };
      }
    }

    const extraTables = userTableKeys.filter((k) => !oracleMeta[k]);
    if (extraTables.length > 0) {
      return {
        passed: false,
        status: 'Wrong Answer',
        summary: `Khai báo thừa bảng không có trong yêu cầu: ${extraTables.join(', ')}.`,
        testResults: [{ name: 'Kiểm tra danh sách bảng', passed: false, reason: `Thừa bảng ${extraTables.join(', ')}` }],
        transpiledSql: transpiledUser,
      };
    }

    // 2. Build topological baseline rows (Slot 1 and Slot 2) for behavioral differential testing!
    const sortedTables = topologicalSortTables(oracleMeta);
    const allTableNames = sortedTables.map((t) => t.name);
    // Store inserted values: insertedData[TABLE_UPPER][slot] = { COL_UPPER: val }
    const insertedData = {};

    for (const tbl of sortedTables) {
      const tKey = tbl.name.toUpperCase();
      insertedData[tKey] = {};
      const fkByCol = Object.fromEntries(
        tbl.fks.map((fk) => [fk.fromCol.toUpperCase(), fk])
      );

      for (const slot of [1, 2]) {
        const rowObj = {};
        const colNames = [];
        const colVals = [];

        for (const col of tbl.columns) {
          const cUp = col.name.toUpperCase();
          let val;
          if (fkByCol[cUp]) {
            const parentKey = fkByCol[cUp].refTable.toUpperCase();
            const parentColUp = fkByCol[cUp].toCol.toUpperCase();
            val = insertedData[parentKey]?.[slot]?.[parentColUp] ?? makeSyntheticValue(col, slot);
          } else {
            val = makeSyntheticValue(col, slot);
          }
          rowObj[cUp] = val;
          colNames.push(col.name);
          colVals.push(sqlLit(val));
        }

        insertedData[tKey][slot] = rowObj;
        const insSql = `INSERT INTO ${tbl.name} (${colNames.join(', ')}) VALUES (${colVals.join(', ')});`;

        // Execute baseline valid rows permanently into both DBs so subsequent probes test against live hierarchy!
        dbOracle.run(insSql);
        try {
          dbUser.run(insSql);
        } catch (uErr) {
          const cls = classifySqlError(uErr);
          return {
            passed: false,
            status: cls.kind === 'RUNTIME_ERROR' ? 'Syntax / Runtime Error' : 'Wrong Answer',
            summary: `Bảng ${tbl.name} từ chối bản ghi hợp lệ: ${cls.message}`,
            counterexample: {
              title: `Phản ví dụ khi chèn dữ liệu hợp lệ vào ${tbl.name}`,
              sql: insSql,
              oracleBehavior: 'ĐƯỢC CHẤP NHẬN (Hợp lệ)',
              userBehavior: `BỊ TỪ CHỐI (${cls.message})`,
              explanation:
                'Lược đồ của bạn có ràng buộc sai (ví dụ: khóa ngoại trỏ nhầm bảng/cột hoặc thứ tự/kiểu khóa không tương thích).',
            },
            testResults: [{ name: `Chèn dữ liệu hợp lệ vào ${tbl.name}`, passed: false, reason: cls.message }],
            transpiledSql: transpiledUser,
          };
        }
      }
    }

    // 3. Generate Behavioral Differential Scenarios across all tables!
    const scenarios = [];

    for (const tbl of sortedTables) {
      const tKey = tbl.name.toUpperCase();
      const row1 = insertedData[tKey][1];
      const row2 = insertedData[tKey][2];
      const fkByCol = Object.fromEntries(tbl.fks.map((fk) => [fk.fromCol.toUpperCase(), fk]));
      const pkSetUp = new Set(tbl.pks.map((p) => p.toUpperCase()));

      const buildInsertFromObj = (obj) => {
        const cNames = tbl.columns.map((c) => c.name);
        const cVals = tbl.columns.map((c) => sqlLit(obj[c.name.toUpperCase()]));
        return `INSERT INTO ${tbl.name} (${cNames.join(', ')}) VALUES (${cVals.join(', ')});`;
      };

      // 3a. Exact Duplicate PK Probe (same PKs as row1, different non-PK columns)
      if (tbl.pks.length > 0) {
        const dupObj = { ...row1 };
        for (const col of tbl.columns) {
          const cUp = col.name.toUpperCase();
          if (!pkSetUp.has(cUp) && !fkByCol[cUp]) {
            dupObj[cUp] = makeSyntheticValue(col, 9);
          }
        }
        scenarios.push({
          label: `Kiểm tra trùng Khóa chính bảng ${tbl.name} (${tbl.pks.join(', ')})`,
          sql: buildInsertFromObj(dupObj),
          hintIfMismatch: `Bảng ${tbl.name} chưa khai báo đúng PRIMARY KEY (${tbl.pks.join(', ')}).`,
        });
      }

      // 3b. Partial Composite PK Overlap Probes (for tables with 2 or 3 PK columns!)
      if (tbl.pks.length >= 2) {
        for (let idx = 0; idx < tbl.pks.length; idx++) {
          const variedPkUpper = tbl.pks[idx].toUpperCase();
          const partialObj = { ...row1 };
          partialObj[variedPkUpper] = row2[variedPkUpper];
          scenarios.push({
            label: `Kiểm tra khóa chính tổ hợp bảng ${tbl.name} (chỉ khác cột ${tbl.pks[idx]})`,
            sql: buildInsertFromObj(partialObj),
            hintIfMismatch: `Bảng ${tbl.name} có khóa chính tổ hợp gồm (${tbl.pks.join(', ')}). Nếu bạn chỉ đặt khóa chính trên một phần các cột hoặc đặt thừa UNIQUE đơn lẻ, dòng hợp lệ này sẽ bị chặn nhầm!`,
          });
        }
      }

      // 3c. Explicit PK NULL Probe (check single-col PK NOT NULL or metadata consistency)
      for (const pkName of tbl.pks) {
        const uTbl = userMeta[tKey];
        const uHasPk = uTbl.pks.some((p) => p.toUpperCase() === pkName.toUpperCase());
        if (!uHasPk) {
          // Craft direct counterexample / report missing PK column
          const nullObj = { ...row1 };
          nullObj[pkName.toUpperCase()] = null;
          return {
            passed: false,
            status: 'Wrong Answer',
            summary: `Khóa chính bảng ${tbl.name} chưa đúng: thiếu cột ${pkName} trong PRIMARY KEY.`,
            counterexample: {
              title: `Sai khai báo Khóa chính trên bảng ${tbl.name}`,
              sql: buildInsertFromObj(nullObj),
              oracleBehavior: `PRIMARY KEY (${tbl.pks.join(', ')})`,
              userBehavior: `PRIMARY KEY (${uTbl.pks.join(', ') || 'chưa khai báo'})`,
              explanation: `Thuộc tính ${pkName} bắt buộc phải thuộc khóa chính của bảng ${tbl.name}.`,
            },
            testResults: [
              {
                name: `Khóa chính bảng ${tbl.name}`,
                passed: false,
                reason: `Mong đợi (${tbl.pks.join(', ')}), hiện tại (${uTbl.pks.join(', ') || 'trống'}).`,
              },
            ],
            transpiledSql: transpiledUser,
          };
        }
      }
      if (userMeta[tKey].pks.length !== tbl.pks.length) {
        const uTbl = userMeta[tKey];
        return {
          passed: false,
          status: 'Wrong Answer',
          summary: `Khóa chính bảng ${tbl.name} thừa thuộc tính: mong đợi (${tbl.pks.join(', ')}), hiện tại (${uTbl.pks.join(', ')}).`,
          counterexample: {
            title: `Thừa cột trong Khóa chính bảng ${tbl.name}`,
            sql: `PRAGMA table_info(${tbl.name});`,
            oracleBehavior: `PRIMARY KEY (${tbl.pks.join(', ')})`,
            userBehavior: `PRIMARY KEY (${uTbl.pks.join(', ')})`,
            explanation: 'Bạn đã đưa thêm cột không thuộc khóa chính vào PRIMARY KEY.',
          },
          testResults: [
            {
              name: `Khóa chính bảng ${tbl.name}`,
              passed: false,
              reason: `Thừa cột trong PK: (${uTbl.pks.join(', ')}).`,
            },
          ],
          transpiledSql: transpiledUser,
        };
      }

      // 3d. Orphan Foreign Key Probes (on every FK column -> must REJECT; on non-FK columns -> must ACCEPT)
      for (const col of tbl.columns) {
        const cUp = col.name.toUpperCase();
        const fkInfo = fkByCol[cUp];

        if (fkInfo) {
          // Build a row with fresh PK (or slot 3) and a non-existent FK value!
          const orphanObj = {};
          for (const c2 of tbl.columns) {
            const c2Up = c2.name.toUpperCase();
            if (c2Up === cUp) {
              orphanObj[c2Up] = c2.type.includes('INT') ? -999999 : '__MA_KHONG_TON_TAI__';
            } else if (fkByCol[c2Up]) {
              orphanObj[c2Up] = row1[c2Up];
            } else {
              orphanObj[c2Up] = makeSyntheticValue(c2, 7);
            }
          }
          scenarios.push({
            label: `Kiểm tra Khóa ngoại ${tbl.name}.${col.name} -> ${fkInfo.refTable}(${fkInfo.toCol})`,
            sql: buildInsertFromObj(orphanObj),
            hintIfMismatch: `Cột ${col.name} của bảng ${tbl.name} chưa khai báo đúng khóa ngoại tham chiếu ${fkInfo.refTable}(${fkInfo.toCol}).`,
          });
        } else if (!pkSetUp.has(cUp)) {
          // Non-PK, non-FK column: inserting fresh row with arbitrary value must be ACCEPTED (catches extra wrong FKs!)
          const freeObj = {};
          let canMakeFreshPk = false;
          for (const c2 of tbl.columns) {
            const c2Up = c2.name.toUpperCase();
            if (pkSetUp.has(c2Up) && !fkByCol[c2Up]) {
              freeObj[c2Up] = makeSyntheticValue(c2, 8);
              canMakeFreshPk = true;
            } else if (c2Up === cUp) {
              freeObj[c2Up] = makeSyntheticValue(c2, 8);
            } else {
              freeObj[c2Up] = row1[c2Up];
            }
          }
          if (canMakeFreshPk) {
            scenarios.push({
              label: `Kiểm tra cột thường ${tbl.name}.${col.name} nhận dữ liệu tự do`,
              sql: buildInsertFromObj(freeObj),
              hintIfMismatch: `Cột ${col.name} của bảng ${tbl.name} bị gắn nhầm khóa ngoại hoặc ràng buộc thừa.`,
            });
          }
        }
      }

      // 3e. Parent Row Delete Restriction Probe (if another table references tbl)
      const isReferenced = sortedTables.some((other) =>
        other.fks.some((fk) => fk.refTable.toUpperCase() === tKey)
      );
      if (isReferenced && tbl.pks.length > 0) {
        const wherePk1 = tbl.pks
          .map((pk) => `${pk} = ${sqlLit(row1[pk.toUpperCase()])}`)
          .join(' AND ');
        scenarios.push({
          label: `Kiểm tra chặn xóa dòng cha đang được tham chiếu trên ${tbl.name}`,
          sql: `DELETE FROM ${tbl.name} WHERE ${wherePk1};`,
          hintIfMismatch: `Thiếu ràng buộc khóa ngoại từ bảng con trỏ về ${tbl.name} (hoặc dùng sai tùy chọn ON DELETE).`,
        });
      }
    }

    // 4. Run all differential scenarios on dbOracle vs dbUser!
    for (let i = 0; i < scenarios.length; i++) {
      const sc = scenarios[i];
      const sp = `sp_ddl_${i}`;
      const oRes = runDdlProbeInSavepoint(dbOracle, sc.sql, allTableNames, sp);
      const uRes = runDdlProbeInSavepoint(dbUser, sc.sql, allTableNames, sp);

      if (uRes.outcome === 'RUNTIME_ERROR') {
        return {
          passed: false,
          status: 'Syntax / Runtime Error',
          summary: `Lỗi thực thi trên lược đồ tại [${sc.label}]: ${uRes.message}`,
          counterexample: {
            title: `Lỗi thực thi tại: ${sc.label}`,
            sql: sc.sql,
            oracleBehavior: oRes.outcome === 'ACCEPTED' ? 'Được chấp nhận' : 'Bị chặn bởi ràng buộc khóa',
            userBehavior: `Lỗi SQL: ${uRes.message}`,
            explanation: sc.hintIfMismatch,
          },
          testResults: [{ name: sc.label, passed: false, reason: uRes.message }],
          transpiledSql: transpiledUser,
        };
      }

      if (uRes.outcome !== oRes.outcome) {
        const oTxt =
          oRes.outcome === 'ACCEPTED'
            ? 'ĐƯỢC CHẤP NHẬN (Hợp lệ)'
            : `BỊ CHẶN (${oRes.subtype === 'FK' ? 'Vi phạm Khóa ngoại' : 'Vi phạm Khóa chính / UNIQUE'})`;
        const uTxt =
          uRes.outcome === 'ACCEPTED'
            ? 'ĐƯỢC CHẤP NHẬN (Cho lọt dữ liệu vi phạm khóa!)'
            : `BỊ CHẶN (${uRes.subtype || 'Chặn nhầm dữ liệu hợp lệ!'})`;

        return {
          passed: false,
          status: 'Wrong Answer',
          summary: `${sc.label}: ${sc.hintIfMismatch}`,
          counterexample: {
            title: `Phản ví dụ tìm được: ${sc.label}`,
            sql: sc.sql,
            oracleBehavior: oTxt,
            userBehavior: uTxt,
            explanation: sc.hintIfMismatch,
          },
          testResults: [
            { name: `Đã khớp ${i} kịch bản trước đó`, passed: true, reason: 'Tương đương đáp án chuẩn.' },
            { name: sc.label, passed: false, reason: sc.hintIfMismatch },
          ],
          transpiledSql: transpiledUser,
        };
      }

      if (oRes.outcome === 'ACCEPTED' && uRes.outcome === 'ACCEPTED') {
        const snapCmp = compareSnapshots(uRes.snap, oRes.snap, allTableNames);
        if (!snapCmp.passed) {
          return {
            passed: false,
            status: 'Wrong Answer',
            summary: snapCmp.reason,
            counterexample: {
              title: `Sai lệch dữ liệu lưu trữ sau thao tác: ${sc.label}`,
              sql: sc.sql,
              oracleBehavior: 'Dữ liệu bảng khớp chuẩn',
              userBehavior: snapCmp.reason,
              explanation: sc.hintIfMismatch,
            },
            testResults: [{ name: sc.label, passed: false, reason: snapCmp.reason }],
            transpiledSql: transpiledUser,
          };
        }
      }
    }

    return {
      passed: true,
      status: 'Accepted',
      summary: `Chính xác tuyệt đối! Lược đồ ${allTableNames.length} bảng đã vượt qua toàn bộ ${scenarios.length + sortedTables.length * 2} tình huống đối chiếu cấu trúc, khóa chính tổ hợp và khóa ngoại.`,
      testResults: [
        {
          name: `Cấu trúc ${allTableNames.length} bảng & toàn bộ thuộc tính`,
          passed: true,
          reason: `Đầy đủ các bảng: ${allTableNames.join(', ')}.`,
        },
        {
          name: `Kiểm thử vi sai hành vi PK đơn/tổ hợp & FK (${scenarios.length} tình huống)`,
          passed: true,
          reason: 'Đồng nhất 100% hành vi nhận/chặn với lược đồ chuẩn.',
        },
      ],
      transpiledSql: transpiledUser,
    };
  } finally {
    dbOracle.close();
    dbUser.close();
  }
}
