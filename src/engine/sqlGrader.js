import {
  registerTsqlFunctions,
  transpileTsqlToSqlite,
  maskStringsAndComments,
  unmaskStrings,
} from './tsqlTranspiler.js';

let sqlJsPromise = null;

/**
 * Load and cache sql.js WebAssembly engine.
 */
export async function getSqlEngine() {
  if (!sqlJsPromise) {
    if (typeof window !== 'undefined' && typeof window.initSqlJs === 'function') {
      sqlJsPromise = window.initSqlJs({
        locateFile: (file) => `./vendor/${file}`,
      });
    } else {
      throw new Error('Không tìm thấy thư viện sql.js (SQLite WebAssembly).');
    }
  }
  return sqlJsPromise;
}

/**
 * Create a fresh SQLite database with T-SQL scalar functions and foreign keys enabled.
 */
export async function createConfiguredDb(SQLOverride = null) {
  const SQL = SQLOverride || (await getSqlEngine());
  const db = new SQL.Database();
  db.run('PRAGMA foreign_keys = ON;');
  registerTsqlFunctions(db);
  return db;
}

/**
 * Format cell values consistently for comparison (trim CHAR trailing spaces, round floats).
 */
export function normalizeCell(val) {
  if (val === null || val === undefined) return '__NULL__';
  if (typeof val === 'number') {
    if (Number.isInteger(val)) return String(val);
    return Number(val.toFixed(4)).toString();
  }
  const str = String(val).trim();
  // Check if numeric string
  if (/^-?\d+(\.\d+)?$/.test(str) && !/^0\d+$/.test(str)) {
    const num = Number(str);
    if (!Number.isNaN(num)) {
      return Number.isInteger(num) ? String(num) : Number(num.toFixed(4)).toString();
    }
  }
  return str;
}

/**
 * Compare two result tables ({ columns, values }).
 */
export function compareResultSets(actual, expected, ordered = false) {
  const actCols = actual?.columns || [];
  const expCols = expected?.columns || [];
  const actVals = actual?.values || [];
  const expVals = expected?.values || [];

  if (actCols.length !== expCols.length) {
    return {
      passed: false,
      reason: `Sai số lượng cột hiển thị: câu lệnh của bạn trả về ${actCols.length} cột (${actCols.join(', ') || 'trống'}), nhưng đề yêu cầu ${expCols.length} cột (${expCols.join(', ')}).`,
    };
  }

  if (actVals.length !== expVals.length) {
    return {
      passed: false,
      reason: `Sai số lượng dòng kết quả: trả về ${actVals.length} dòng, mong đợi ${expVals.length} dòng.`,
    };
  }

  const normRow = (row) => row.map(normalizeCell).join(' \u241F ');

  if (ordered) {
    for (let i = 0; i < expVals.length; i++) {
      if (normRow(actVals[i]) !== normRow(expVals[i])) {
        return {
          passed: false,
          reason: `Sai dữ liệu hoặc sai thứ tự sắp xếp (ORDER BY) tại dòng thứ ${i + 1}.`,
        };
      }
    }
    return { passed: true, reason: 'Khớp hoàn toàn dữ liệu và thứ tự sắp xếp.' };
  }

  const actSorted = actVals.map(normRow).sort();
  const expSorted = expVals.map(normRow).sort();

  for (let i = 0; i < expSorted.length; i++) {
    if (actSorted[i] !== expSorted[i]) {
      return {
        passed: false,
        reason: 'Tập dòng kết quả trả về không khớp với đáp án mong đợi.',
      };
    }
  }

  return { passed: true, reason: 'Kết quả chính xác 100%.' };
}

/**
 * Run an arbitrary user SQL query on the schema's Sample Dataset ("Chạy thử").
 */
export async function runUserQueryOnSample(schema, rawUserSql, SQLOverride = null) {
  const start = performance.now();
  const db = await createConfiguredDb(SQLOverride);
  try {
    const ddl = transpileTsqlToSqlite(schema.ddlSql);
    db.run(ddl);
    if (schema.sampleSeedSql) {
      db.run(transpileTsqlToSqlite(schema.sampleSeedSql));
    }

    const transpiledSql = transpileTsqlToSqlite(rawUserSql);
    if (!transpiledSql) {
      return {
        ok: false,
        error: 'Vui lòng nhập câu lệnh SQL trước khi chạy.',
        transpiledSql: '',
        elapsedMs: Math.round(performance.now() - start),
      };
    }

    const execRes = db.exec(transpiledSql);
    return {
      ok: true,
      results: execRes,
      transpiledSql,
      elapsedMs: Math.round(performance.now() - start),
    };
  } catch (err) {
    return {
      ok: false,
      error: err.message || String(err),
      transpiledSql: transpileTsqlToSqlite(rawUserSql),
      elapsedMs: Math.round(performance.now() - start),
    };
  } finally {
    db.close();
  }
}

/**
 * Grade SELECT Question against Sample Dataset and Hidden Edge-Case Dataset.
 */
async function gradeSelectQuestion(question, schema, rawUserSql, SQLOverride = null) {
  const suites = [
    {
      name: 'Bộ dữ liệu mẫu (Sample Test)',
      seedSql: schema.sampleSeedSql,
      isHidden: false,
    },
    {
      name: 'Bộ dữ liệu bẫy & biên (Hidden Edge-Case Test)',
      seedSql: schema.hiddenSeedSql || schema.sampleSeedSql,
      isHidden: true,
    },
  ];

  const transpiledUser = transpileTsqlToSqlite(rawUserSql);
  if (!transpiledUser) {
    return {
      passed: false,
      status: 'Empty Error',
      summary: 'Bạn chưa nhập câu truy vấn SQL.',
      testResults: [],
    };
  }

  // Ensure user isn't submitting empty or non-query when SELECT is expected
  const transpiledSol = transpileTsqlToSqlite(question.solutionSql);
  const testResults = [];

  for (const suite of suites) {
    const dbExpected = await createConfiguredDb(SQLOverride);
    const dbActual = await createConfiguredDb(SQLOverride);
    try {
      const baseDdl = transpileTsqlToSqlite(schema.ddlSql);
      const seed = transpileTsqlToSqlite(suite.seedSql);

      dbExpected.run(baseDdl);
      dbExpected.run(seed);
      const expExec = dbExpected.exec(transpiledSol);
      const expTable = expExec[expExec.length - 1] || { columns: [], values: [] };

      dbActual.run(baseDdl);
      dbActual.run(seed);
      let actExec;
      try {
        actExec = dbActual.exec(transpiledUser);
      } catch (sqlErr) {
        testResults.push({
          name: suite.name,
          passed: false,
          reason: `Lỗi cú pháp / thực thi SQL: ${sqlErr.message}`,
          expected: expTable,
          actual: null,
          isHidden: suite.isHidden,
        });
        return {
          passed: false,
          status: 'Syntax / Runtime Error',
          summary: `Lỗi thực thi SQL: ${sqlErr.message}`,
          testResults,
          transpiledSql: transpiledUser,
        };
      }

      if (!actExec || actExec.length === 0) {
        // In SQLite, db.exec returns [] when query returns 0 rows!
        // Use prepare() to retrieve column names even when 0 rows are returned.
        const stmt = dbActual.prepare(transpiledUser);
        const cols = stmt.getColumnNames();
        stmt.free();
        actExec = [{ columns: cols, values: [] }];
      }
      if (!expTable.columns || expTable.columns.length === 0) {
        const stmtExp = dbExpected.prepare(transpiledSol);
        expTable.columns = stmtExp.getColumnNames();
        stmtExp.free();
      }

      const actTable = actExec[actExec.length - 1];
      const cmp = compareResultSets(actTable, expTable, Boolean(question.ordered));

      testResults.push({
        name: suite.name,
        passed: cmp.passed,
        reason: cmp.reason,
        expected: expTable,
        actual: actTable,
        isHidden: suite.isHidden,
      });
    } finally {
      dbExpected.close();
      dbActual.close();
    }
  }

  const allPassed = testResults.every((t) => t.passed);
  const firstFail = testResults.find((t) => !t.passed);

  return {
    passed: allPassed,
    status: allPassed ? 'Accepted' : 'Wrong Answer',
    summary: allPassed
      ? 'Xuất sắc! Câu truy vấn vượt qua cả bộ dữ liệu mẫu và bộ dữ liệu kiểm thử bẫy.'
      : `${firstFail.name}: ${firstFail.reason}`,
    testResults,
    transpiledSql: transpiledUser,
  };
}

/**
 * Grade DDL Question (CREATE TABLE, PRIMARY KEY, FOREIGN KEY).
 */
async function gradeDdlQuestion(question, rawUserSql, SQLOverride = null) {
  const db = await createConfiguredDb(SQLOverride);
  const transpiled = transpileTsqlToSqlite(rawUserSql);
  const testResults = [];

  if (!transpiled) {
    db.close();
    return {
      passed: false,
      status: 'Empty Error',
      summary: 'Bạn chưa nhập lệnh CREATE TABLE.',
      testResults: [],
    };
  }

  try {
    db.run(transpiled);
  } catch (err) {
    db.close();
    return {
      passed: false,
      status: 'Syntax Error',
      summary: `Lỗi thực thi DDL: ${err.message}`,
      testResults: [{ name: 'Thực thi kịch bản CREATE TABLE', passed: false, reason: err.message }],
      transpiledSql: transpiled,
    };
  }

  try {
    for (const tblSpec of question.ddlSpec.tables) {
      const tName = tblSpec.name;
      const infoRes = db.exec(`PRAGMA table_info(${tName});`);
      if (!infoRes.length || !infoRes[0].values.length) {
        testResults.push({
          name: `Bảng ${tName}`,
          passed: false,
          reason: `Chưa tạo bảng ${tName}.`,
        });
        continue;
      }

      const rows = infoRes[0].values; // [cid, name, type, notnull, dflt_value, pk]
      const colNamesUpper = rows.map((r) => String(r[1]).toUpperCase());
      const missingCols = tblSpec.columns.filter((c) => !colNamesUpper.includes(c.toUpperCase()));
      if (missingCols.length > 0) {
        testResults.push({
          name: `Thuộc tính bảng ${tName}`,
          passed: false,
          reason: `Thiếu các cột: ${missingCols.join(', ')}.`,
        });
        continue;
      }

      // Check Primary Key
      const actualPks = rows
        .filter((r) => Number(r[5]) > 0)
        .map((r) => String(r[1]).toUpperCase())
        .sort();
      const expectedPks = tblSpec.pk.map((k) => k.toUpperCase()).sort();

      if (actualPks.join(',') !== expectedPks.join(',')) {
        testResults.push({
          name: `Khóa chính bảng ${tName}`,
          passed: false,
          reason: `Khóa chính chưa đúng. Mong đợi (${tblSpec.pk.join(', ')}), hiện tại (${actualPks.join(', ') || 'chưa khai báo'}).`,
        });
        continue;
      }

      // Check Foreign Keys
      if (tblSpec.fks && tblSpec.fks.length > 0) {
        const fkRes = db.exec(`PRAGMA foreign_key_list(${tName});`);
        const fkRows = fkRes.length ? fkRes[0].values : []; // [id, seq, table, from, to, ...]
        const missingFks = [];
        for (const reqFk of tblSpec.fks) {
          const found = fkRows.some(
            (r) =>
              String(r[2]).toUpperCase() === reqFk.refTable.toUpperCase() &&
              String(r[3]).toUpperCase() === reqFk.col.toUpperCase()
          );
          if (!found) {
            missingFks.push(`${reqFk.col} -> ${reqFk.refTable}(${reqFk.refCol})`);
          }
        }
        if (missingFks.length > 0) {
          testResults.push({
            name: `Khóa ngoại bảng ${tName}`,
            passed: false,
            reason: `Thiếu khai báo khóa ngoại: ${missingFks.join('; ')}.`,
          });
          continue;
        }
      }

      testResults.push({
        name: `Bảng ${tName} (Cột, PK${tblSpec.fks?.length ? ', FK' : ''})`,
        passed: true,
        reason: `Đã khai báo đầy đủ ${tblSpec.columns.length} cột, PK (${tblSpec.pk.join(', ')})${tblSpec.fks?.length ? ` và ${tblSpec.fks.length} khóa ngoại` : ''}.`,
      });
    }
  } finally {
    db.close();
  }

  const allPassed = testResults.length > 0 && testResults.every((t) => t.passed);
  const firstFail = testResults.find((t) => !t.passed);

  return {
    passed: allPassed,
    status: allPassed ? 'Accepted' : 'Wrong Answer',
    summary: allPassed
      ? 'Chính xác! Lược đồ CSDL đã khai báo đúng tất cả bảng, khóa chính và khóa ngoại.'
      : `${firstFail.name}: ${firstFail.reason}`,
    testResults,
    transpiledSql: transpiled,
  };
}

/**
 * Grade CHECK Constraint Question (supports ALTER TABLE ... ADD CHECK or CREATE TABLE ... CHECK).
 */
async function gradeCheckQuestion(question, schema, rawUserSql, SQLOverride = null) {
  if (!rawUserSql || !rawUserSql.trim()) {
    return {
      passed: false,
      status: 'Empty Error',
      summary: 'Bạn chưa nhập câu lệnh tạo ràng buộc CHECK.',
      testResults: [],
    };
  }

  const db = await createConfiguredDb(SQLOverride);
  const targetTable = question.targetTable;
  const hasCreateTarget = new RegExp(`CREATE\\s+TABLE\\s+(?:IF\\s+NOT\\s+EXISTS\\s+)?\\[?${targetTable}\\]?\\b`, 'i').test(
    rawUserSql
  );

  let combinedRaw = '';
  if (hasCreateTarget) {
    // Replace targetTable's CREATE TABLE in schema.ddlSql with student's CREATE TABLE
    const replaceRegex = new RegExp(
      `CREATE\\s+TABLE\\s+\\[?${targetTable}\\]?\\s*\\([\\s\\S]*?\\)\\s*;`,
      'i'
    );
    if (replaceRegex.test(schema.ddlSql)) {
      combinedRaw = schema.ddlSql.replace(replaceRegex, rawUserSql + '\n;');
    } else {
      combinedRaw = rawUserSql;
    }
  } else {
    // Student wrote ALTER TABLE <targetTable> ADD [CONSTRAINT ...] CHECK (...)
    combinedRaw = `${schema.ddlSql}\n;\n${rawUserSql}`;
  }

  const transpiled = transpileTsqlToSqlite(combinedRaw);
  const testResults = [];

  try {
    db.run(transpiled);
    if (question.setupSql) {
      db.run(transpileTsqlToSqlite(question.setupSql));
    } else if (schema.sampleSeedSql) {
      db.run(transpileTsqlToSqlite(schema.sampleSeedSql));
    }
  } catch (err) {
    db.close();
    return {
      passed: false,
      status: 'Syntax Error',
      summary: `Lỗi thực thi ràng buộc CHECK: ${err.message}`,
      testResults: [{ name: 'Khởi tạo ràng buộc CHECK', passed: false, reason: err.message }],
      transpiledSql: transpileTsqlToSqlite(rawUserSql),
    };
  }

  try {
    for (let idx = 0; idx < question.checkTests.length; idx++) {
      const tc = question.checkTests[idx];
      const sp = `sp_chk_${idx}`;
      db.run(`SAVEPOINT ${sp};`);
      let succeeded = false;
      let errMsg = '';
      try {
        db.run(transpileTsqlToSqlite(tc.sql));
        succeeded = true;
      } catch (e) {
        succeeded = false;
        errMsg = e.message;
      }
      db.run(`ROLLBACK TO SAVEPOINT ${sp};`);
      db.run(`RELEASE SAVEPOINT ${sp};`);

      if (tc.shouldPass && succeeded) {
        testResults.push({
          name: tc.name,
          passed: true,
          reason: 'Dữ liệu hợp lệ được cho phép thành công.',
        });
      } else if (!tc.shouldPass && !succeeded) {
        testResults.push({
          name: tc.name,
          passed: true,
          reason: 'Đã chặn đúng dữ liệu vi phạm ràng buộc.',
        });
      } else if (tc.shouldPass && !succeeded) {
        testResults.push({
          name: tc.name,
          passed: false,
          reason: `Ràng buộc quá chặt: dữ liệu hợp lệ bị từ chối (${errMsg}).`,
        });
      } else {
        testResults.push({
          name: tc.name,
          passed: false,
          reason: 'Dữ liệu vi phạm ràng buộc nhưng vẫn được chèn/cập nhật mà không bị chặn!',
        });
      }
    }
  } finally {
    db.close();
  }

  const allPassed = testResults.every((t) => t.passed);
  const firstFail = testResults.find((t) => !t.passed);

  return {
    passed: allPassed,
    status: allPassed ? 'Accepted' : 'Wrong Answer',
    summary: allPassed
      ? 'Chính xác! Ràng buộc toàn vẹn CHECK hoạt động đúng trên mọi trường hợp biên.'
      : `${firstFail.name}: ${firstFail.reason}`,
    testResults,
    transpiledSql: transpileTsqlToSqlite(rawUserSql),
  };
}

/**
 * Parse a T-SQL CREATE TRIGGER statement for in-browser simulation with `inserted` & `deleted` tables.
 */
function parseTsqlTrigger(rawSql) {
  const { masked, strings } = maskStringsAndComments(rawSql);
  const headerRegex =
    /CREATE\s+(?:OR\s+ALTER\s+)?TRIGGER\s+(?:\[[^\]]+\]|[A-Za-z_][A-Za-z0-9_]*)\s+ON\s+(\[?[A-Za-z_][A-Za-z0-9_]*\]?)\s+(?:FOR|AFTER)\s+([A-Za-z,\s]+?)\s+AS\s+([\s\S]+)$/i;
  const m = masked.trim().match(headerRegex);
  if (!m) return null;

  const tableName = m[1].replace(/^\[|\]$/g, '');
  const eventsRaw = m[2].toUpperCase();
  const events = ['INSERT', 'UPDATE', 'DELETE'].filter((ev) => eventsRaw.includes(ev));
  let body = m[3].trim().replace(/;\s*$/, '');

  // Strip outer BEGIN ... END if matching
  if (/^BEGIN\b/i.test(body) && /\bEND$/i.test(body)) {
    body = body.replace(/^BEGIN\b/i, '').replace(/\bEND$/i, '').trim();
  }

  return {
    tableName,
    events,
    rawBody: unmaskStrings(body, strings),
  };
}

/**
 * Execute a simulated T-SQL trigger body with `inserted` and `deleted` temporary tables already populated.
 * Throws an Error('TRIGGER_ROLLBACK') if RAISERROR / THROW / ROLLBACK is reached.
 */
function executeSimulatedTsqlTriggerBody(db, rawBody) {
  const { masked, strings } = maskStringsAndComments(rawBody);
  let body = masked.trim();

  // Variable store for simple DECLARE @v ...; SELECT @v = expr ...
  const vars = {};

  // Substitute known @vars into SQL before running
  const applyVars = (s) => {
    let out = s;
    for (const [k, v] of Object.entries(vars)) {
      const re = new RegExp(k.replace('@', '\\@') + '\\b', 'gi');
      out = out.replace(re, v === null || v === undefined ? 'NULL' : typeof v === 'number' ? String(v) : `'${String(v).replace(/'/g, "''")}'`);
    }
    return out;
  };

  // Recursive block runner for T-SQL statements (IF EXISTS / IF NOT EXISTS / IF <cond> / UPDATE / ROLLBACK / DECLARE / SELECT @var)
  const runBlock = (blockStr) => {
    let s = blockStr.trim();
    while (s.length > 0) {
      s = s.replace(/^[;\s]+/, '');
      if (!s) break;

      // Strip outer BEGIN ... END if it wraps a block segment
      if (/^BEGIN\b/i.test(s)) {
        const endIdx = findMatchingEnd(s);
        if (endIdx !== -1) {
          const inner = s.slice(5, endIdx).trim();
          runBlock(inner);
          s = s.slice(endIdx + 3).trim();
          continue;
        }
      }

      // Check ROLLBACK / RAISERROR / THROW
      if (/^(?:ROLLBACK(?:\s+TRAN(?:SACTION)?)?|RAISERROR\s*\([^)]*\)|THROW\b[^\n;]*)/i.test(s)) {
        const mRoll = s.match(/^(?:ROLLBACK(?:\s+TRAN(?:SACTION)?)?|RAISERROR\s*\([^)]*\)|THROW\b[^\n;]*)/i);
        if (/^RAISERROR|^THROW/i.test(mRoll[0])) {
          // Check if followed by ROLLBACK or abort immediately
          s = s.slice(mRoll[0].length).trim();
          if (/^;?\s*ROLLBACK/i.test(s)) {
            throw new Error('TRIGGER_ROLLBACK');
          }
          // Even standalone RAISERROR(16,1) with rollback intent
          throw new Error('TRIGGER_ROLLBACK');
        }
        throw new Error('TRIGGER_ROLLBACK');
      }

      // Check PRINT '...' (ignore)
      const mPrint = s.match(/^PRINT\s+[^\n;]+;?/i);
      if (mPrint) {
        s = s.slice(mPrint[0].length).trim();
        continue;
      }

      // Check DECLARE @var TYPE [, @var2 TYPE]
      const mDecl = s.match(/^DECLARE\s+([^;\n]+);?/i);
      if (mDecl && mDecl[1].includes('@')) {
        const declParts = mDecl[1].split(',');
        for (const p of declParts) {
          const vm = p.trim().match(/^(@[A-Za-z0-9_]+)/);
          if (vm) vars[vm[1].toLowerCase()] = null;
        }
        s = s.slice(mDecl[0].length).trim();
        continue;
      }

      // Check SET @var = expr
      const mSetVar = s.match(/^SET\s+(@[A-Za-z0-9_]+)\s*=\s*([^;\n]+);?/i);
      if (mSetVar) {
        const varName = mSetVar[1].toLowerCase();
        const exprSql = transpileTsqlToSqlite(unmaskStrings(`SELECT ${applyVars(mSetVar[2].trim())}`, strings));
        const r = db.exec(exprSql);
        vars[varName] = r.length && r[0].values.length ? r[0].values[0][0] : null;
        s = s.slice(mSetVar[0].length).trim();
        continue;
      }

      // Check SELECT @v1 = col1, @v2 = col2 FROM ...
      if (/^SELECT\s+@[A-Za-z0-9_]+\s*=/i.test(s)) {
        const stmtEnd = findNextStatementBoundary(s);
        const stmt = s.slice(0, stmtEnd).trim();
        const mFrom = stmt.match(/^SELECT\s+([\s\S]+?)\s+(FROM\s+[\s\S]+)$/i);
        if (mFrom) {
          const assigns = mFrom[1].split(',');
          const fromPart = mFrom[2];
          const varNames = [];
          const exprs = [];
          for (const a of assigns) {
            const am = a.trim().match(/^(@[A-Za-z0-9_]+)\s*=\s*([\s\S]+)$/);
            if (am) {
              varNames.push(am[1].toLowerCase());
              exprs.push(am[2].trim());
            }
          }
          if (varNames.length > 0) {
            const q = transpileTsqlToSqlite(
              unmaskStrings(`SELECT ${applyVars(exprs.join(', '))} ${applyVars(fromPart)}`, strings)
            );
            const r = db.exec(q);
            if (r.length && r[0].values.length) {
              varNames.forEach((vn, idx) => {
                vars[vn] = r[0].values[0][idx];
              });
            }
          }
        }
        s = s.slice(stmtEnd).trim();
        continue;
      }

      // Check IF [NOT] EXISTS (...) or IF <booleanExpr>
      if (/^IF\b/i.test(s)) {
        const parsedIf = parseIfStatement(s);
        if (parsedIf) {
          const condSql = transpileTsqlToSqlite(
            unmaskStrings(`SELECT CASE WHEN ${applyVars(parsedIf.condition)} THEN 1 ELSE 0 END`, strings)
          );
          const condRes = db.exec(condSql);
          const isTrue = condRes.length && condRes[0].values.length && Number(condRes[0].values[0][0]) === 1;
          if (isTrue) {
            runBlock(parsedIf.thenBranch);
          } else if (parsedIf.elseBranch) {
            runBlock(parsedIf.elseBranch);
          }
          s = parsedIf.rest;
          continue;
        }
      }

      // Regular SQL DML statement (UPDATE / INSERT / DELETE)
      const stmtEnd = findNextStatementBoundary(s);
      const rawStmt = s.slice(0, stmtEnd).trim();
      if (rawStmt) {
        const readyStmt = transpileTsqlToSqlite(unmaskStrings(applyVars(rawStmt), strings));
        if (readyStmt) db.run(readyStmt);
      }
      s = s.slice(stmtEnd).trim();
    }
  };

  runBlock(body);
}

function findMatchingEnd(s) {
  const tokenRegex = /\b(BEGIN|END)\b/gi;
  let depth = 0;
  let m;
  while ((m = tokenRegex.exec(s)) !== null) {
    if (m[1].toUpperCase() === 'BEGIN') depth++;
    else {
      depth--;
      if (depth === 0) return m.index;
    }
  }
  return -1;
}

function findNextStatementBoundary(s) {
  let depth = 0;
  for (let i = 0; i < s.length; i++) {
    if (s[i] === '(') depth++;
    else if (s[i] === ')') depth = Math.max(0, depth - 1);
    else if (depth === 0) {
      if (s[i] === ';') return i + 1;
      if (i > 0 && /^\n\s*(?:IF\b|UPDATE\b|INSERT\b|DELETE\b|DECLARE\b|SET\s+@|SELECT\s+@|RAISERROR\b|ROLLBACK\b|PRINT\b|BEGIN\b)/i.test(s.slice(i))) {
        return i;
      }
    }
  }
  return s.length;
}

function parseIfStatement(s) {
  // s starts with IF
  let cursor = 2;
  while (cursor < s.length && /\s/.test(s[cursor])) cursor++;

  // Find where condition ends and THEN statement/BEGIN starts
  let depth = 0;
  let condEnd = -1;
  for (let i = cursor; i < s.length; i++) {
    if (s[i] === '(') depth++;
    else if (s[i] === ')') {
      depth = Math.max(0, depth - 1);
      if (depth === 0) {
        // Look ahead to see if next token starts the THEN branch (BEGIN, ROLLBACK, RAISERROR, UPDATE, INSERT, DELETE, PRINT, THROW, SET, SELECT)
        const after = s.slice(i + 1);
        if (/^\s*\b(?:BEGIN|ROLLBACK|RAISERROR|THROW|UPDATE|INSERT|DELETE|PRINT|SET|DECLARE)\b/i.test(after)) {
          condEnd = i + 1;
          break;
        }
      }
    } else if (depth === 0) {
      const after = s.slice(i);
      if (/^\s+\b(?:BEGIN|ROLLBACK|RAISERROR|THROW|UPDATE|INSERT|DELETE|PRINT)\b/i.test(after)) {
        condEnd = i;
        break;
      }
    }
  }
  if (condEnd === -1) return null;

  const condition = s.slice(cursor, condEnd).trim();
  let rem = s.slice(condEnd).trim();
  let thenBranch = '';

  if (/^BEGIN\b/i.test(rem)) {
    const endIdx = findMatchingEnd(rem);
    if (endIdx === -1) return null;
    thenBranch = rem.slice(5, endIdx).trim();
    rem = rem.slice(endIdx + 3).trim();
  } else {
    const bEnd = findNextStatementBoundary(rem);
    thenBranch = rem.slice(0, bEnd).trim();
    rem = rem.slice(bEnd).trim();
  }

  let elseBranch = null;
  if (/^ELSE\b/i.test(rem)) {
    rem = rem.slice(4).trim();
    if (/^BEGIN\b/i.test(rem)) {
      const endIdx = findMatchingEnd(rem);
      if (endIdx !== -1) {
        elseBranch = rem.slice(5, endIdx).trim();
        rem = rem.slice(endIdx + 3).trim();
      }
    } else {
      const bEnd = findNextStatementBoundary(rem);
      elseBranch = rem.slice(0, bEnd).trim();
      rem = rem.slice(bEnd).trim();
    }
  }

  return { condition, thenBranch, elseBranch, rest: rem };
}

/**
 * Execute a DML statement while firing simulated T-SQL trigger (populating TEMP.inserted & TEMP.deleted).
 */
function runDmlWithSimulatedTrigger(db, tsqlTrg, rawDmlSql) {
  const dml = transpileTsqlToSqlite(rawDmlSql);
  const dmlUpper = dml.trim().toUpperCase();
  const event = dmlUpper.startsWith('INSERT')
    ? 'INSERT'
    : dmlUpper.startsWith('UPDATE')
    ? 'UPDATE'
    : dmlUpper.startsWith('DELETE')
    ? 'DELETE'
    : null;

  const tbl = tsqlTrg.tableName;
  const mentionsTable = new RegExp(`\\b${tbl}\\b`, 'i').test(dml);

  if (!event || !tsqlTrg.events.includes(event) || !mentionsTable) {
    db.run(dml);
    return;
  }

  // Snapshot rows with rowid before DML
  const readSnapshot = () => {
    const res = db.exec(`SELECT rowid AS __rid__, * FROM ${tbl};`);
    if (!res.length) {
      const st = db.prepare(`SELECT * FROM ${tbl};`);
      const cols = st.getColumnNames();
      st.free();
      return { cols, map: new Map() };
    }
    const cols = res[0].columns.slice(1);
    const map = new Map();
    for (const r of res[0].values) {
      map.set(r[0], r.slice(1));
    }
    return { cols, map };
  };

  db.run('SAVEPOINT __uit_trg_sp__;');
  try {
    const before = readSnapshot();
    db.run(dml);
    const after = readSnapshot();
    const cols = before.cols.length ? before.cols : after.cols;

    const insertedRows = [];
    const deletedRows = [];

    if (event === 'INSERT') {
      for (const [rid, row] of after.map.entries()) {
        if (!before.map.has(rid)) insertedRows.push(row);
      }
    } else if (event === 'DELETE') {
      for (const [rid, row] of before.map.entries()) {
        if (!after.map.has(rid)) deletedRows.push(row);
      }
    } else if (event === 'UPDATE') {
      for (const [rid, afterRow] of after.map.entries()) {
        const beforeRow = before.map.get(rid);
        if (!beforeRow) {
          insertedRows.push(afterRow);
        } else if (JSON.stringify(beforeRow) !== JSON.stringify(afterRow)) {
          deletedRows.push(beforeRow);
          insertedRows.push(afterRow);
        }
      }
    }

    // Create TEMP.inserted and TEMP.deleted with matching columns
    db.run('DROP TABLE IF EXISTS temp.inserted; DROP TABLE IF EXISTS temp.deleted;');
    db.run(`CREATE TEMP TABLE inserted AS SELECT * FROM ${tbl} WHERE 0;`);
    db.run(`CREATE TEMP TABLE deleted AS SELECT * FROM ${tbl} WHERE 0;`);

    const insertIntoTemp = (tempName, rows) => {
      if (!rows.length) return;
      const placeholders = cols.map(() => '?').join(', ');
      const stmt = db.prepare(`INSERT INTO temp.${tempName} VALUES (${placeholders});`);
      for (const r of rows) stmt.run(r);
      stmt.free();
    };

    insertIntoTemp('inserted', insertedRows);
    insertIntoTemp('deleted', deletedRows);

    executeSimulatedTsqlTriggerBody(db, tsqlTrg.rawBody);

    db.run('DROP TABLE IF EXISTS temp.inserted; DROP TABLE IF EXISTS temp.deleted;');
    db.run('RELEASE SAVEPOINT __uit_trg_sp__;');
  } catch (err) {
    db.run('ROLLBACK TO SAVEPOINT __uit_trg_sp__;');
    db.run('RELEASE SAVEPOINT __uit_trg_sp__;');
    db.run('DROP TABLE IF EXISTS temp.inserted; DROP TABLE IF EXISTS temp.deleted;');
    throw err;
  }
}

/**
 * Grade TRIGGER Question (supports both T-SQL triggers with inserted/deleted and SQLite triggers with NEW/OLD).
 */
async function gradeTriggerQuestion(question, schema, rawUserSql, SQLOverride = null) {
  if (!rawUserSql || !rawUserSql.trim()) {
    return {
      passed: false,
      status: 'Empty Error',
      summary: 'Bạn chưa nhập câu lệnh CREATE TRIGGER.',
      testResults: [],
    };
  }

  const isNativeSqliteTrigger =
    /\bCREATE\s+TRIGGER\b/i.test(rawUserSql) &&
    /\b(?:BEFORE|AFTER|INSTEAD\s+OF)\s+(?:INSERT|UPDATE|DELETE)\s+ON\b/i.test(rawUserSql) &&
    !/\binserted\b|\bdeleted\b/i.test(rawUserSql);

  const tsqlTrg = isNativeSqliteTrigger ? null : parseTsqlTrigger(rawUserSql);

  if (!isNativeSqliteTrigger && !tsqlTrg) {
    return {
      passed: false,
      status: 'Syntax Error',
      summary:
        'Cú pháp CREATE TRIGGER chưa hợp lệ. Hãy dùng chuẩn T-SQL (CREATE TRIGGER Ten ON Bang FOR INSERT/UPDATE/DELETE AS ...) hoặc chuẩn SQLite.',
      testResults: [],
    };
  }

  const testResults = [];

  for (const tc of question.triggerTests) {
    const db = await createConfiguredDb(SQLOverride);
    try {
      db.run(transpileTsqlToSqlite(schema.ddlSql));
      db.run(transpileTsqlToSqlite(tc.seedSql || schema.sampleSeedSql));

      if (isNativeSqliteTrigger) {
        db.run(transpileTsqlToSqlite(rawUserSql, { mergeAlter: false }));
      }

      const runAction = (sqlStmt) => {
        if (isNativeSqliteTrigger) {
          db.run(transpileTsqlToSqlite(sqlStmt));
        } else {
          runDmlWithSimulatedTrigger(db, tsqlTrg, sqlStmt);
        }
      };

      let actionError = null;
      try {
        for (const act of tc.actions) {
          runAction(act);
        }
      } catch (e) {
        actionError = e;
      }

      if (tc.expectReject) {
        if (actionError) {
          testResults.push({
            name: tc.name,
            passed: true,
            reason: 'Trigger đã phát hiện vi phạm và ROLLBACK giao dịch chính xác.',
          });
        } else if (tc.acceptAutoComputeSql) {
          // Student may have written an auto-computing trigger instead of rollback! Verify value:
          const checkRes = db.exec(transpileTsqlToSqlite(tc.acceptAutoComputeSql));
          const val = checkRes.length && checkRes[0].values.length ? Number(checkRes[0].values[0][0]) : 0;
          if (val === 1) {
            testResults.push({
              name: tc.name,
              passed: true,
              reason: 'Trigger tự động tính toán và cập nhật đúng giá trị ràng buộc.',
            });
          } else {
            testResults.push({
              name: tc.name,
              passed: false,
              reason: 'Trigger không chặn dữ liệu sai và cũng chưa cập nhật đúng giá trị dẫn xuất.',
            });
          }
        } else {
          testResults.push({
            name: tc.name,
            passed: false,
            reason: 'Dữ liệu vi phạm ràng buộc nhưng Trigger không chặn (thiếu ROLLBACK / RAISE).',
          });
        }
      } else {
        if (actionError) {
          testResults.push({
            name: tc.name,
            passed: false,
            reason: `Thao tác hợp lệ nhưng bị Trigger chặn hoặc gặp lỗi: ${actionError.message}`,
          });
        } else if (tc.verifySql) {
          const checkRes = db.exec(transpileTsqlToSqlite(tc.verifySql));
          const ok = checkRes.length && checkRes[0].values.length && Number(checkRes[0].values[0][0]) === 1;
          testResults.push({
            name: tc.name,
            passed: Boolean(ok),
            reason: ok
              ? 'Dữ liệu sau khi Trigger thực thi khớp chính xác yêu cầu.'
              : tc.failHint || 'Giá trị thuộc tính sau khi Trigger chạy chưa đúng như yêu cầu đề bài.',
          });
        } else {
          testResults.push({
            name: tc.name,
            passed: true,
            reason: 'Trigger cho phép dữ liệu hợp lệ thành công.',
          });
        }
      }
    } finally {
      db.close();
    }
  }

  const allPassed = testResults.length > 0 && testResults.every((t) => t.passed);
  const firstFail = testResults.find((t) => !t.passed);

  return {
    passed: allPassed,
    status: allPassed ? 'Accepted' : 'Wrong Answer',
    summary: allPassed
      ? 'Xuất sắc! Trigger hoạt động chính xác qua tất cả kịch bản kiểm thử.'
      : `${firstFail.name}: ${firstFail.reason}`,
    testResults,
    transpiledSql: rawUserSql.trim(),
  };
}

/**
 * Master entry point: Grade any SQL question (SELECT, DDL, CHECK, TRIGGER).
 */
export async function gradeQuestion(question, schema, rawUserSql, SQLOverride = null) {
  switch (question.gradingType) {
    case 'DDL':
      return gradeDdlQuestion(question, rawUserSql, SQLOverride);
    case 'CHECK':
      return gradeCheckQuestion(question, schema, rawUserSql, SQLOverride);
    case 'TRIGGER':
      return gradeTriggerQuestion(question, schema, rawUserSql, SQLOverride);
    case 'SELECT':
    default:
      return gradeSelectQuestion(question, schema, rawUserSql, SQLOverride);
  }
}
