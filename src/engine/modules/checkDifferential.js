/**
 * Differential Behavioral Grader for CHECK Constraints (Dạng 2 - 12 câu, và mọi câu CHECK mới)
 * Compares observable accept/reject behavior of Student DB vs Oracle DB across:
 * 1. Hand-written baseline test cases
 * 2. White-box boundary probes extracted from BOTH Oracle SQL and Student SQL (c-1, c-eps, c, c+eps, c+1, midpoints)
 * 3. String set probes (exact, user-invented strings, case/suffix mutations, empty, unknown)
 * 4. Multi-column pairwise relational probes (e.g. NgayKy <, =, > NgayHetHan)
 * 5. Both INSERT and UPDATE operations + NULL safety check
 */

import { transpileTsqlToSqlite } from '../tsqlTranspiler.js';
import { extractDifferentialProbes, shiftIsoDate } from '../sqlAstExtractor.js';
import { createSandboxDb, classifySqlError } from '../differentialCore.js';

function formatSqlLiteral(val) {
  if (val === null || val === undefined) return 'NULL';
  if (typeof val === 'number') return Number.isFinite(val) ? String(val) : '0';
  return `'${String(val).replace(/'/g, "''")}'`;
}

function buildCombinedCheckDdl(schema, targetTable, constraintSql) {
  const hasCreateTarget = new RegExp(
    `CREATE\\s+TABLE\\s+(?:IF\\s+NOT\\s+EXISTS\\s+)?\\[?${targetTable}\\]?\\b`,
    'i'
  ).test(constraintSql);

  if (hasCreateTarget) {
    const replaceRegex = new RegExp(
      `CREATE\\s+TABLE\\s+\\[?${targetTable}\\]?\\s*\\([\\s\\S]*?\\)\\s*;`,
      'i'
    );
    if (replaceRegex.test(schema.ddlSql)) {
      return schema.ddlSql.replace(replaceRegex, constraintSql + '\n;');
    }
    return constraintSql;
  }
  return `${schema.ddlSql}\n;\n${constraintSql}`;
}

/**
 * Execute a single DML probe inside a SAVEPOINT and classify outcome:
 * Returns { outcome: 'ACCEPTED' | 'REJECTED' | 'RUNTIME_ERROR', message: string }
 */
function runProbeInSavepoint(db, rawDmlSql, spName) {
  const dml = transpileTsqlToSqlite(rawDmlSql, { mergeAlter: false });
  db.run(`SAVEPOINT ${spName};`);
  try {
    db.run(dml);
    db.run(`ROLLBACK TO SAVEPOINT ${spName};`);
    db.run(`RELEASE SAVEPOINT ${spName};`);
    return { outcome: 'ACCEPTED', message: 'Thao tác được chấp nhận' };
  } catch (err) {
    db.run(`ROLLBACK TO SAVEPOINT ${spName};`);
    db.run(`RELEASE SAVEPOINT ${spName};`);
    const cls = classifySqlError(err, { allowUserRaiseAbort: false });
    if (cls.kind === 'CONSTRAINT_REJECT') {
      return { outcome: 'REJECTED', message: `Bị chặn (${cls.subtype})` };
    }
    return { outcome: 'RUNTIME_ERROR', message: cls.message };
  }
}

/**
 * Generate comprehensive white-box differential scenarios for a CHECK question.
 */
function generateCheckScenarios(question, schema, dbOracle, probes) {
  const scenarios = [];
  const targetTable = question.targetTable;
  const tblMeta = schema.tables.find((t) => t.name.toUpperCase() === targetTable.toUpperCase());
  if (!tblMeta) return scenarios;

  // 1. Keep hand-written test cases as part of the suite
  if (Array.isArray(question.checkTests)) {
    for (const tc of question.checkTests) {
      scenarios.push({
        category: 'Test viết tay cơ sở',
        label: tc.name,
        sql: tc.sql,
        isNullProbe: false,
      });
    }
  }

  // Read an existing valid row from dbOracle as template (guarantees all FKs & unrelated columns are valid!)
  const sampleRes = dbOracle.exec(`SELECT * FROM ${targetTable} LIMIT 1;`);
  if (!sampleRes.length || !sampleRes[0].values.length) {
    return scenarios;
  }

  const colNames = sampleRes[0].columns;
  const templateRow = [...sampleRes[0].values[0]];
  const colIndexMap = Object.fromEntries(colNames.map((c, idx) => [c.toUpperCase(), idx]));
  const pkCols = tblMeta.columns.filter((c) => c.pk);
  const fkColsUpper = new Set(tblMeta.columns.filter((c) => c.fk).map((c) => c.name.toUpperCase()));
  const pkColsUpper = new Set(pkCols.map((c) => c.name.toUpperCase()));

  let seq = 1;
  const makeInsertWithOverrides = (overridesMap) => {
    const row = [...templateRow];
    // Assign a fresh synthetic PK for single-column non-FK PK; for composite FK PKs, use unused valid combo if possible
    for (const pkCol of pkCols) {
      const pIdx = colIndexMap[pkCol.name.toUpperCase()];
      if (!fkColsUpper.has(pkCol.name.toUpperCase())) {
        const t = pkCol.type.toLowerCase();
        if (t.includes('int')) {
          row[pIdx] = 90000 + seq;
        } else {
          row[pIdx] = `Z${String(seq).padStart(4, '0')}`;
        }
      }
    }
    seq++;
    for (const [colUp, val] of Object.entries(overridesMap)) {
      const cIdx = colIndexMap[colUp];
      if (cIdx !== undefined) row[cIdx] = val;
    }
    const valsSql = row.map(formatSqlLiteral).join(', ');
    return `INSERT INTO ${targetTable} (${colNames.join(', ')}) VALUES (${valsSql});`;
  };

  // Build WHERE clause targeting the existing templateRow for UPDATE probes
  const templateWhere = pkCols
    .map((pk) => {
      const idx = colIndexMap[pk.name.toUpperCase()];
      return `${pk.name} = ${formatSqlLiteral(templateRow[idx])}`;
    })
    .join(' AND ');

  const makeUpdateWithOverrides = (overridesMap) => {
    const sets = Object.entries(overridesMap)
      .map(([colUp, val]) => {
        const realCol = colNames[colIndexMap[colUp]];
        return `${realCol} = ${formatSqlLiteral(val)}`;
      })
      .join(', ');
    return `UPDATE ${targetTable} SET ${sets} WHERE ${templateWhere};`;
  };

  const mentionedUpper = new Set(probes.identifiers.map((x) => x.toUpperCase()));

  // Separate columns of targetTable by data type
  const nonKeyCols = tblMeta.columns.filter(
    (c) => !pkColsUpper.has(c.name.toUpperCase()) && !fkColsUpper.has(c.name.toUpperCase())
  );

  const dateCols = [];

  for (const col of nonKeyCols) {
    const colUp = col.name.toUpperCase();
    const isMentioned = mentionedUpper.has(colUp);
    const typeLower = col.type.toLowerCase();

    if (typeLower.includes('date') || typeLower.includes('time')) {
      dateCols.push(col);
      const dList = isMentioned ? probes.dateProbes : ['2024-01-15', '2024-12-20'];
      for (const dVal of dList) {
        scenarios.push({
          category: 'Tự sinh biên ngày tháng',
          label: `INSERT ${col.name} = '${dVal}'`,
          sql: makeInsertWithOverrides({ [colUp]: dVal }),
          focus: `${col.name} = '${dVal}'`,
        });
      }
      continue;
    }

    if (
      typeLower.includes('float') ||
      typeLower.includes('real') ||
      typeLower.includes('int') ||
      typeLower.includes('money') ||
      typeLower.includes('numeric')
    ) {
      const isFloat = typeLower.includes('float') || typeLower.includes('real');
      let numValues;
      if (isMentioned) {
        numValues = isFloat ? probes.floatProbes : probes.intProbes;
      } else {
        // Unmentioned numeric column: test 2 benign variations around template value to catch accidental wrong-column constraints!
        const cur = Number(templateRow[colIndexMap[colUp]]) || 10;
        numValues = [cur, cur + 1];
      }

      for (const v of numValues) {
        scenarios.push({
          category: 'Tự sinh mốc biên số học',
          label: `INSERT ${col.name} = ${v}`,
          sql: makeInsertWithOverrides({ [colUp]: v }),
          focus: `${col.name} = ${v}`,
        });
      }

      // Also test UPDATE on key boundary values for mentioned columns
      if (isMentioned && templateWhere) {
        for (const v of numValues.slice(0, 18)) {
          scenarios.push({
            category: 'Tự sinh UPDATE mốc biên',
            label: `UPDATE ${col.name} = ${v}`,
            sql: makeUpdateWithOverrides({ [colUp]: v }),
            focus: `UPDATE ${col.name} = ${v}`,
          });
        }
      }

      if (isMentioned) {
        scenarios.push({
          category: 'Kiểm tra an toàn NULL',
          label: `INSERT ${col.name} = NULL`,
          sql: makeInsertWithOverrides({ [colUp]: null }),
          focus: `${col.name} = NULL`,
          isNullProbe: true,
        });
      }
      continue;
    }

    // String columns
    if (isMentioned) {
      for (const sVal of probes.stringProbes) {
        scenarios.push({
          category: 'Tự sinh miền chuỗi & biến thể',
          label: `INSERT ${col.name} = '${sVal}'`,
          sql: makeInsertWithOverrides({ [colUp]: sVal }),
          focus: `${col.name} = N'${sVal}'`,
        });
        if (templateWhere) {
          scenarios.push({
            category: 'Tự sinh UPDATE miền chuỗi',
            label: `UPDATE ${col.name} = '${sVal}'`,
            sql: makeUpdateWithOverrides({ [colUp]: sVal }),
            focus: `UPDATE ${col.name} = N'${sVal}'`,
          });
        }
      }
      scenarios.push({
        category: 'Kiểm tra an toàn NULL',
        label: `INSERT ${col.name} = NULL`,
        sql: makeInsertWithOverrides({ [colUp]: null }),
        focus: `${col.name} = NULL`,
        isNullProbe: true,
      });
    } else {
      const curStr = templateRow[colIndexMap[colUp]];
      if (curStr !== null && curStr !== undefined) {
        scenarios.push({
          category: 'Kiểm tra cột không liên quan',
          label: `INSERT ${col.name} giữ hợp lệ`,
          sql: makeInsertWithOverrides({ [colUp]: `${curStr}_ok` }),
          focus: `${col.name} = N'${curStr}_ok'`,
        });
      }
    }
  }

  // Pairwise Date Column comparisons (e.g. NgayKy vs NgayHetHan)
  if (dateCols.length >= 2) {
    for (let i = 0; i < dateCols.length; i++) {
      for (let j = i + 1; j < dateCols.length; j++) {
        const c1 = dateCols[i].name.toUpperCase();
        const c2 = dateCols[j].name.toUpperCase();
        const n1 = dateCols[i].name;
        const n2 = dateCols[j].name;

        const anchors = ['2024-05-10', ...probes.dates.slice(0, 3)];
        for (const baseDate of anchors) {
          const prevDay = shiftIsoDate(baseDate, -1);
          const nextDay = shiftIsoDate(baseDate, 1);
          const nextMonth = shiftIsoDate(baseDate, 30);

          const pairs = [
            { d1: prevDay, d2: baseDate, rel: '< (nhỏ hơn 1 ngày)' },
            { d1: baseDate, d2: nextMonth, rel: '< (nhỏ hơn 1 tháng)' },
            { d1: baseDate, d2: baseDate, rel: '= (bằng nhau ngay tại biên)' },
            { d1: nextDay, d2: baseDate, rel: '> (lớn hơn 1 ngày)' },
            { d1: nextMonth, d2: baseDate, rel: '> (lớn hơn 1 tháng)' },
          ];

          for (const p of pairs) {
            scenarios.push({
              category: 'Tự sinh quan hệ cặp ngày tháng',
              label: `INSERT ${n1}='${p.d1}', ${n2}='${p.d2}' [${p.rel}]`,
              sql: makeInsertWithOverrides({ [c1]: p.d1, [c2]: p.d2 }),
              focus: `${n1} = '${p.d1}', ${n2} = '${p.d2}'`,
            });
            if (templateWhere) {
              scenarios.push({
                category: 'Tự sinh UPDATE cặp ngày tháng',
                label: `UPDATE ${n1}='${p.d1}', ${n2}='${p.d2}' [${p.rel}]`,
                sql: makeUpdateWithOverrides({ [c1]: p.d1, [c2]: p.d2 }),
                focus: `UPDATE ${n1} = '${p.d1}', ${n2} = '${p.d2}'`,
              });
            }
          }
        }
      }
    }
  }

  return scenarios;
}

/**
 * Main Entry: Differential Grading for CHECK Question.
 */
export async function gradeCheckDifferential(question, schema, rawUserSql, SQLOverride = null) {
  if (!rawUserSql || !rawUserSql.trim()) {
    return {
      passed: false,
      status: 'Empty Error',
      summary: 'Bạn chưa nhập câu lệnh tạo ràng buộc CHECK.',
      testResults: [],
    };
  }

  const targetTable = question.targetTable;
  const oracleCombined = transpileTsqlToSqlite(
    buildCombinedCheckDdl(schema, targetTable, question.solutionSql)
  );
  const userCombined = transpileTsqlToSqlite(
    buildCombinedCheckDdl(schema, targetTable, rawUserSql)
  );

  if (!/\bCHECK\s*\(/i.test(rawUserSql)) {
    // Still let differential testing catch it with a real counterexample, unless it's completely invalid SQL!
  }

  const dbOracle = await createSandboxDb(SQLOverride);
  const dbUser = await createSandboxDb(SQLOverride);

  try {
    // 1. Setup Oracle DB
    dbOracle.run(oracleCombined);
    const seedSql = transpileTsqlToSqlite(question.setupSql || schema.sampleSeedSql || '');
    if (seedSql) dbOracle.run(seedSql);

    // 2. Setup User DB (catch compile/syntax errors immediately!)
    try {
      dbUser.run(userCombined);
    } catch (compileErr) {
      return {
        passed: false,
        status: 'Syntax / Compile Error',
        summary: `Lỗi cú pháp khi khởi tạo ràng buộc CHECK: ${compileErr.message}`,
        testResults: [
          {
            name: 'Biên dịch & Khởi tạo ràng buộc',
            passed: false,
            reason: compileErr.message,
          },
        ],
        transpiledSql: transpileTsqlToSqlite(rawUserSql),
      };
    }

    // Seed User DB: if user constraint is so wrong that it rejects valid sample seed rows, report that exact counterexample!
    if (seedSql) {
      try {
        dbUser.run(seedSql);
      } catch (seedErr) {
        const cls = classifySqlError(seedErr);
        if (cls.kind === 'RUNTIME_ERROR') {
          return {
            passed: false,
            status: 'Syntax / Runtime Error',
            summary: `Lỗi thực thi trong biểu thức CHECK (sai tên cột hoặc hàm): ${cls.message}`,
            testResults: [
              {
                name: 'Kiểm tra biểu thức CHECK trên dữ liệu chuẩn',
                passed: false,
                reason: cls.message,
              },
            ],
            transpiledSql: transpileTsqlToSqlite(rawUserSql),
          };
        }
        return {
          passed: false,
          status: 'Wrong Answer',
          summary:
            'Ràng buộc của bạn quá chặt: từ chối ngay cả dữ liệu mẫu hợp lệ ban đầu của hệ thống!',
          counterexample: {
            title: 'Phản ví dụ trên dữ liệu mẫu hợp lệ',
            sql: '-- Khởi tạo dữ liệu mẫu hợp lệ của bảng ' + targetTable,
            oracleBehavior: 'Được chấp nhận (Dữ liệu hợp lệ)',
            userBehavior: `Bị chặn (${cls.message})`,
            explanation:
              'Biểu thức CHECK của bạn đã chặn nhầm các bản ghi hợp lệ trong bộ dữ liệu gốc.',
          },
          testResults: [
            {
              name: 'Chấp nhận dữ liệu hợp lệ cơ sở',
              passed: false,
              reason: 'Ràng buộc chặn nhầm dữ liệu hợp lệ.',
            },
          ],
          transpiledSql: transpileTsqlToSqlite(rawUserSql),
        };
      }
    }

    // 3. Extract white-box boundary probes from BOTH solutionSql and rawUserSql
    const probes = extractDifferentialProbes([question.solutionSql], rawUserSql);
    const scenarios = generateCheckScenarios(question, schema, dbOracle, probes);

    let executedCount = 0;
    let acceptedMatchCount = 0;
    let rejectedMatchCount = 0;

    for (let i = 0; i < scenarios.length; i++) {
      const sc = scenarios[i];
      const spName = `sp_diff_chk_${i}`;
      const oracleRes = runProbeInSavepoint(dbOracle, sc.sql, spName);
      const userRes = runProbeInSavepoint(dbUser, sc.sql, spName);
      executedCount++;

      // Never count runtime/syntax error as valid constraint block!
      if (userRes.outcome === 'RUNTIME_ERROR') {
        return {
          passed: false,
          status: 'Syntax / Runtime Error',
          summary: `Biểu thức CHECK gặp lỗi thực thi: ${userRes.message}`,
          counterexample: {
            title: `Lỗi thực thi tại tình huống: ${sc.label}`,
            sql: sc.sql,
            oracleBehavior:
              oracleRes.outcome === 'ACCEPTED'
                ? 'Được chấp nhận (Hợp lệ)'
                : 'Bị chặn bởi ràng buộc CHECK',
            userBehavior: `Lỗi SQL Runtime: ${userRes.message}`,
            explanation:
              'Máy chấm phát hiện lỗi cú pháp hoặc sai tên thuộc tính bên trong điều kiện CHECK (không tính là chặn đúng).',
          },
          testResults: [
            {
              name: sc.label,
              passed: false,
              reason: `Lỗi thực thi SQL: ${userRes.message}`,
            },
          ],
          transpiledSql: transpileTsqlToSqlite(rawUserSql),
        };
      }

      if (sc.isNullProbe) {
        // Multi-Oracle NULL fairness: allow either SQL-standard NULL pass-through OR explicit IS NOT NULL check
        continue;
      }

      if (userRes.outcome !== oracleRes.outcome) {
        const oracleText =
          oracleRes.outcome === 'ACCEPTED'
            ? 'ĐƯỢC CHẤP NHẬN (Dữ liệu hợp lệ)'
            : 'BỊ CHẶN (Vi phạm ràng buộc)';
        const userText =
          userRes.outcome === 'ACCEPTED'
            ? 'ĐƯỢC CHẤP NHẬN (Cho lọt dữ liệu sai!)'
            : 'BỊ CHẶN (Chặn nhầm dữ liệu hợp lệ!)';

        return {
          passed: false,
          status: 'Wrong Answer',
          summary: `Sai hành vi tại tình huống [${sc.label}]: Đáp án chuẩn ${oracleText}, nhưng code của bạn ${userText}.`,
          counterexample: {
            title: `Phản ví dụ tìm được (${sc.category})`,
            focus: sc.focus || sc.label,
            sql: sc.sql,
            oracleBehavior: oracleText,
            userBehavior: userText,
            explanation:
              userRes.outcome === 'ACCEPTED'
                ? 'Ràng buộc của bạn quá lỏng hoặc sai mốc biên / thiếu điều kiện nên đã cho phép dữ liệu không hợp lệ đi qua.'
                : 'Ràng buộc của bạn quá chặt, sai dấu so sánh (< thay vì <=, > thay vì >=) hoặc sai chính tả chuỗi nên đã từ chối dữ liệu hợp lệ.',
          },
          testResults: [
            {
              name: `Đã vượt qua ${i} tình huống trước đó`,
              passed: true,
              reason: 'Hành vi khớp đáp án chuẩn.',
            },
            {
              name: `Phản ví dụ: ${sc.label}`,
              passed: false,
              reason: `Chuẩn: ${oracleText} ≠ Bạn: ${userText}`,
            },
          ],
          transpiledSql: transpileTsqlToSqlite(rawUserSql),
        };
      }

      if (oracleRes.outcome === 'ACCEPTED') acceptedMatchCount++;
      else rejectedMatchCount++;
    }

    return {
      passed: true,
      status: 'Accepted',
      summary: `Chính xác tuyệt đối! Đã đối chiếu hành vi đồng nhất với đáp án chuẩn qua ${executedCount} tình huống tự sinh & biên (${acceptedMatchCount} hợp lệ, ${rejectedMatchCount} vi phạm).`,
      testResults: [
        {
          name: `Test viết tay cơ sở (${question.checkTests?.length || 0} tình huống)`,
          passed: true,
          reason: 'Khớp 100% hành vi với đáp án chuẩn.',
        },
        {
          name: `Fuzzing biên & điều kiện lạ từ code của bạn (${executedCount - (question.checkTests?.length || 0)} tình huống INSERT/UPDATE)`,
          passed: true,
          reason: `Đồng nhất hoàn toàn (${acceptedMatchCount} cho phép, ${rejectedMatchCount} chặn đúng).`,
        },
      ],
      transpiledSql: transpileTsqlToSqlite(rawUserSql),
    };
  } finally {
    dbOracle.close();
    dbUser.close();
  }
}
