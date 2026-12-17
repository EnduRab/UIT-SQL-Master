/**
 * Core Differential Testing Runtime:
 * - Universal sql.js WebAssembly loader (Main Thread & Web Worker)
 * - Strict Error Classifier (separating genuine Constraint/Trigger rejections from Syntax/Runtime bugs)
 * - Full Database Snapshot & Observable State Comparator
 * - Hardened T-SQL Trigger Simulator (distinguishing TriggerAbortSignal from TriggerRuntimeError)
 */

import {
  registerTsqlFunctions,
  transpileTsqlToSqlite,
  maskStringsAndComments,
  unmaskStrings,
} from './tsqlTranspiler.js';

let cachedSqlEnginePromise = null;

/**
 * Distinct signal thrown ONLY when a T-SQL Trigger intentionally executes ROLLBACK / RAISERROR / THROW.
 */
export class TriggerAbortSignal extends Error {
  constructor(message = 'TRIGGER_ROLLBACK') {
    super(message);
    this.name = 'TriggerAbortSignal';
    this.isTriggerAbort = true;
  }
}

/**
 * Thrown when code inside a Trigger fails due to SQL syntax error, missing column, etc.
 * Must NEVER be counted as a valid constraint block!
 */
export class TriggerRuntimeError extends Error {
  constructor(message) {
    super(message);
    this.name = 'TriggerRuntimeError';
    this.isTriggerRuntimeError = true;
  }
}

/**
 * Universal sql.js loader that works both in Main Thread (`window.initSqlJs`) and inside an ES Module Web Worker.
 */
export async function getSqlEngineUniversal() {
  if (cachedSqlEnginePromise) return cachedSqlEnginePromise;

  const vendorDirUrl = new URL('../../vendor/', import.meta.url).href;

  if (typeof globalThis.initSqlJs === 'function') {
    cachedSqlEnginePromise = globalThis.initSqlJs({
      locateFile: (file) => `${vendorDirUrl}${file}`,
    });
    return cachedSqlEnginePromise;
  }

  // Inside ES Module Web Worker: fetch vendor/sql-wasm.js and evaluate CommonJS export
  cachedSqlEnginePromise = (async () => {
    const resp = await fetch(`${vendorDirUrl}sql-wasm.js`);
    if (!resp.ok) {
      throw new Error(`Không thể tải sql-wasm.js (${resp.status})`);
    }
    const scriptText = await resp.text();
    const mod = { exports: {} };
    const fn = new Function('module', 'exports', scriptText);
    fn(mod, mod.exports);
    const initFn = typeof mod.exports === 'function' ? mod.exports : mod.exports.default;
    if (typeof initFn !== 'function') {
      throw new Error('Không thể khởi tạo initSqlJs trong Web Worker.');
    }
    return initFn({
      locateFile: (file) => `${vendorDirUrl}${file}`,
    });
  })();

  return cachedSqlEnginePromise;
}

/**
 * Create a clean, isolated in-memory SQLite instance with Foreign Keys ON and T-SQL scalar functions.
 */
export async function createSandboxDb(SQLOverride = null) {
  const SQL = SQLOverride || (await getSqlEngineUniversal());
  const db = new SQL.Database();
  db.run('PRAGMA foreign_keys = ON;');
  registerTsqlFunctions(db);
  return db;
}

/**
 * Strict Error Classifier:
 * Never confuses syntax errors, column typos, or internal errors with valid constraint rejections!
 */
export function classifySqlError(err, options = { allowUserRaiseAbort: false }) {
  if (!err) return { kind: 'NONE', subtype: 'NONE', message: '' };

  if (err instanceof TriggerAbortSignal || err.isTriggerAbort) {
    return {
      kind: 'CONSTRAINT_REJECT',
      subtype: 'TRIGGER_ABORT',
      message: err.message || 'Trigger ROLLBACK',
    };
  }

  if (err instanceof TriggerRuntimeError || err.isTriggerRuntimeError) {
    return {
      kind: 'RUNTIME_ERROR',
      subtype: 'TRIGGER_CODE_ERROR',
      message: err.message,
    };
  }

  const msg = String(err.message || err);

  if (/CHECK constraint failed/i.test(msg)) {
    return { kind: 'CONSTRAINT_REJECT', subtype: 'CHECK', message: msg };
  }
  if (/FOREIGN KEY constraint failed/i.test(msg)) {
    return { kind: 'CONSTRAINT_REJECT', subtype: 'FK', message: msg };
  }
  if (/(?:UNIQUE|PRIMARY KEY) constraint failed/i.test(msg)) {
    return { kind: 'CONSTRAINT_REJECT', subtype: 'UNIQUE_OR_PK', message: msg };
  }
  if (/NOT NULL constraint failed/i.test(msg)) {
    return { kind: 'CONSTRAINT_REJECT', subtype: 'NOT_NULL', message: msg };
  }

  // Native SQLite Trigger RAISE(ABORT/FAIL/ROLLBACK, 'custom message')
  // Distinguish from SQLite engine errors by banning all known SQLite syntax/schema error phrases
  const isKnownEngineError =
    /\b(?:syntax error|no such table|no such column|no such function|ambiguous column name|incomplete input|misuse of aggregate|wrong number of arguments|datatype mismatch|table .+ has \d+ columns but \d+ values were supplied|has no column named|cannot commit|cannot rollback|out of memory)\b/i.test(
      msg
    );

  if (options.allowUserRaiseAbort && !isKnownEngineError) {
    return { kind: 'CONSTRAINT_REJECT', subtype: 'SQLITE_TRIGGER_RAISE', message: msg };
  }

  return { kind: 'RUNTIME_ERROR', subtype: 'SQL_ERROR', message: msg };
}

/**
 * Normalize cell values consistently for comparison.
 */
export function normalizeCell(val) {
  if (val === null || val === undefined) return '__NULL__';
  if (typeof val === 'number') {
    if (Number.isInteger(val)) return String(val);
    return Number(val.toFixed(4)).toString();
  }
  const str = String(val).trim();
  if (/^-?\d+(\.\d+)?$/.test(str) && !/^0\d+$/.test(str)) {
    const num = Number(str);
    if (!Number.isNaN(num)) {
      return Number.isInteger(num) ? String(num) : Number(num.toFixed(4)).toString();
    }
  }
  return str;
}

/**
 * Compare two SELECT result sets ({ columns, values }), returning pass/fail and specific mismatch detail.
 */
export function compareResultSets(actual, expected, ordered = false) {
  const actCols = actual?.columns || [];
  const expCols = expected?.columns || [];
  const actVals = actual?.values || [];
  const expVals = expected?.values || [];

  if (actCols.length !== expCols.length) {
    return {
      passed: false,
      reason: `Sai số lượng cột: trả về ${actCols.length} cột (${actCols.join(', ') || 'trống'}), nhưng đáp án chuẩn có ${expCols.length} cột (${expCols.join(', ')}).`,
    };
  }

  if (actVals.length !== expVals.length) {
    return {
      passed: false,
      reason: `Sai số lượng dòng: code của bạn trả về ${actVals.length} dòng, đáp án chuẩn trả về ${expVals.length} dòng.`,
    };
  }

  const normRow = (row) => row.map(normalizeCell).join(' \u241F ');
  const prettyRow = (row) =>
    '(' + row.map((v) => (v === null ? 'NULL' : JSON.stringify(v))).join(', ') + ')';

  if (ordered) {
    for (let i = 0; i < expVals.length; i++) {
      if (normRow(actVals[i]) !== normRow(expVals[i])) {
        return {
          passed: false,
          reason: `Sai dữ liệu hoặc sai thứ tự ORDER BY tại dòng ${i + 1}: bạn trả về ${prettyRow(actVals[i])}, mong đợi ${prettyRow(expVals[i])}.`,
        };
      }
    }
    return { passed: true, reason: 'Khớp hoàn toàn dữ liệu và thứ tự sắp xếp.' };
  }

  const actMap = new Map();
  for (const r of actVals) {
    const k = normRow(r);
    actMap.set(k, { count: (actMap.get(k)?.count || 0) + 1, raw: r });
  }
  const expMap = new Map();
  for (const r of expVals) {
    const k = normRow(r);
    expMap.set(k, { count: (expMap.get(k)?.count || 0) + 1, raw: r });
  }

  for (const [k, info] of expMap.entries()) {
    const got = actMap.get(k)?.count || 0;
    if (got < info.count) {
      return {
        passed: false,
        reason: `Thiếu dòng kết quả mong đợi: ${prettyRow(info.raw)}.`,
      };
    }
  }
  for (const [k, info] of actMap.entries()) {
    const want = expMap.get(k)?.count || 0;
    if (info.count > want) {
      return {
        passed: false,
        reason:
          want === 0
            ? `Thừa dòng không đúng yêu cầu: ${prettyRow(info.raw)}.`
            : `Dòng ${prettyRow(info.raw)} bị lặp ${info.count} lần (mong đợi ${want} lần — kiểm tra thiếu DISTINCT).`,
      };
    }
  }

  return { passed: true, reason: 'Kết quả chính xác 100%.' };
}

/**
 * Snapshot all specified tables in a DB into canonical sorted row structures for full state comparison.
 */
export function snapshotDatabase(db, tableNames) {
  const snap = {};
  for (const tbl of tableNames) {
    try {
      const res = db.exec(`SELECT * FROM ${tbl};`);
      if (!res.length) {
        const st = db.prepare(`SELECT * FROM ${tbl};`);
        const cols = st.getColumnNames();
        st.free();
        snap[tbl] = { columns: cols, values: [] };
      } else {
        const cols = res[0].columns;
        const sortedValues = [...res[0].values].sort((r1, r2) => {
          const s1 = r1.map(normalizeCell).join('\u241F');
          const s2 = r2.map(normalizeCell).join('\u241F');
          return s1.localeCompare(s2);
        });
        snap[tbl] = { columns: cols, values: sortedValues };
      }
    } catch {
      snap[tbl] = null;
    }
  }
  return snap;
}

/**
 * Compare two full DB snapshots across all tables.
 */
export function compareSnapshots(userSnap, oracleSnap, tableNames) {
  for (const tbl of tableNames) {
    const uTbl = userSnap[tbl];
    const oTbl = oracleSnap[tbl];
    if (!uTbl && !oTbl) continue;
    if (!uTbl || !oTbl) {
      return {
        passed: false,
        table: tbl,
        reason: `Trạng thái bảng ${tbl} không khớp giữa hai CSDL.`,
        userTable: uTbl,
        oracleTable: oTbl,
      };
    }
    const cmp = compareResultSets(uTbl, oTbl, false);
    if (!cmp.passed) {
      return {
        passed: false,
        table: tbl,
        reason: `Dữ liệu bảng ${tbl} sau thao tác khác với đáp án chuẩn: ${cmp.reason}`,
        userTable: uTbl,
        oracleTable: oTbl,
      };
    }
  }
  return { passed: true };
}

// ==================== HARDENED T-SQL TRIGGER SIMULATOR ====================

export function parseTsqlTrigger(rawSql) {
  const { masked, strings } = maskStringsAndComments(rawSql);
  const headerRegex =
    /CREATE\s+(?:OR\s+ALTER\s+)?TRIGGER\s+(?:\[[^\]]+\]|[A-Za-z_][A-Za-z0-9_]*)\s+ON\s+(\[?[A-Za-z_][A-Za-z0-9_]*\]?)\s+(?:FOR|AFTER)\s+([A-Za-z,\s]+?)\s+AS\s+([\s\S]+)$/i;
  const m = masked.trim().match(headerRegex);
  if (!m) return null;

  const tableName = m[1].replace(/^\[|\]$/g, '');
  const eventsRaw = m[2].toUpperCase();
  const events = ['INSERT', 'UPDATE', 'DELETE'].filter((ev) => eventsRaw.includes(ev));
  if (events.length === 0) return null;

  let body = m[3].trim().replace(/;\s*$/, '');
  if (/^BEGIN\b/i.test(body) && /\bEND$/i.test(body)) {
    const endIdx = findMatchingEnd(body);
    if (endIdx === body.length - 3) {
      body = body.slice(5, endIdx).trim();
    }
  }

  return {
    tableName,
    events,
    rawBody: unmaskStrings(body, strings),
  };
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
      if (
        i > 0 &&
        /^\n\s*(?:IF\b|UPDATE\b|INSERT\b|DELETE\b|DECLARE\b|SET\s+@|SELECT\s+@|RAISERROR\b|THROW\b|ROLLBACK\b|PRINT\b|BEGIN\b)/i.test(
          s.slice(i)
        )
      ) {
        return i;
      }
    }
  }
  return s.length;
}

function parseIfStatement(s) {
  let cursor = 2;
  while (cursor < s.length && /\s/.test(s[cursor])) cursor++;

  let depth = 0;
  let condEnd = -1;
  for (let i = cursor; i < s.length; i++) {
    if (s[i] === '(') depth++;
    else if (s[i] === ')') {
      depth = Math.max(0, depth - 1);
      if (depth === 0) {
        const after = s.slice(i + 1);
        if (/^\s*\b(?:BEGIN|ROLLBACK|RAISERROR|THROW|UPDATE|INSERT|DELETE|PRINT|SET|DECLARE)\b/i.test(after)) {
          condEnd = i + 1;
          break;
        }
      }
    } else if (depth === 0) {
      const after = s.slice(i);
      if (/^\s+\b(?:BEGIN|ROLLBACK|RAISERROR|THROW|UPDATE|INSERT|DELETE|PRINT|SET|DECLARE)\b/i.test(after)) {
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
    if (endIdx === -1) {
      throw new TriggerRuntimeError('Thiếu từ khóa END đóng khối BEGIN trong Trigger.');
    }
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
      if (endIdx === -1) {
        throw new TriggerRuntimeError('Thiếu từ khóa END sau ELSE BEGIN trong Trigger.');
      }
      elseBranch = rem.slice(5, endIdx).trim();
      rem = rem.slice(endIdx + 3).trim();
    } else {
      const bEnd = findNextStatementBoundary(rem);
      elseBranch = rem.slice(0, bEnd).trim();
      rem = rem.slice(bEnd).trim();
    }
  }

  return { condition, thenBranch, elseBranch, rest: rem };
}

export function executeSimulatedTsqlTriggerBody(db, rawBody) {
  const { masked, strings } = maskStringsAndComments(rawBody);
  const body = masked.trim();
  const vars = {};

  const applyVars = (s) => {
    let out = s;
    for (const [k, v] of Object.entries(vars)) {
      const re = new RegExp(k.replace('@', '\\@') + '\\b', 'gi');
      out = out.replace(
        re,
        v === null || v === undefined
          ? 'NULL'
          : typeof v === 'number'
          ? String(v)
          : `'${String(v).replace(/'/g, "''")}'`
      );
    }
    return out;
  };

  const execChecked = (sqlText) => {
    try {
      return db.exec(sqlText);
    } catch (e) {
      throw new TriggerRuntimeError(`Lỗi SQL trong Trigger: ${e.message}`);
    }
  };

  const runChecked = (sqlText) => {
    try {
      db.run(sqlText);
    } catch (e) {
      throw new TriggerRuntimeError(`Lỗi SQL trong Trigger: ${e.message}`);
    }
  };

  const runBlock = (blockStr) => {
    let s = blockStr.trim();
    while (s.length > 0) {
      s = s.replace(/^[;\s]+/, '');
      if (!s) break;

      if (/^BEGIN\b/i.test(s)) {
        const endIdx = findMatchingEnd(s);
        if (endIdx === -1) {
          throw new TriggerRuntimeError('Cặp BEGIN ... END trong Trigger không khớp.');
        }
        const inner = s.slice(5, endIdx).trim();
        runBlock(inner);
        s = s.slice(endIdx + 3).trim();
        continue;
      }

      if (/^(?:ROLLBACK(?:\s+TRAN(?:SACTION)?)?\b|RAISERROR\s*\([^)]*\)|THROW\b[^\n;]*)/i.test(s)) {
        throw new TriggerAbortSignal('Trigger ROLLBACK / RAISERROR');
      }

      const mPrint = s.match(/^PRINT\s+[^\n;]+;?/i);
      if (mPrint) {
        s = s.slice(mPrint[0].length).trim();
        continue;
      }

      const mDecl = s.match(/^DECLARE\s+([^;\n]+);?/i);
      if (mDecl && mDecl[1].includes('@')) {
        for (const p of mDecl[1].split(',')) {
          const vm = p.trim().match(/^(@[A-Za-z0-9_]+)/);
          if (vm) vars[vm[1].toLowerCase()] = null;
        }
        s = s.slice(mDecl[0].length).trim();
        continue;
      }

      const mSetVar = s.match(/^SET\s+(@[A-Za-z0-9_]+)\s*=\s*([^;\n]+);?/i);
      if (mSetVar) {
        const varName = mSetVar[1].toLowerCase();
        const exprSql = transpileTsqlToSqlite(
          unmaskStrings(`SELECT ${applyVars(mSetVar[2].trim())}`, strings)
        );
        const r = execChecked(exprSql);
        vars[varName] = r.length && r[0].values.length ? r[0].values[0][0] : null;
        s = s.slice(mSetVar[0].length).trim();
        continue;
      }

      if (/^SELECT\s+@[A-Za-z0-9_]+\s*=/i.test(s)) {
        const stmtEnd = findNextStatementBoundary(s);
        const stmt = s.slice(0, stmtEnd).trim().replace(/;\s*$/, '');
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
            const r = execChecked(q);
            if (r.length && r[0].values.length) {
              // Note: Just like real SQL Server, SELECT @var = col on multiple rows assigns the LAST row's value!
              const lastRow = r[0].values[r[0].values.length - 1];
              varNames.forEach((vn, idx) => {
                vars[vn] = lastRow[idx];
              });
            }
          }
        } else {
          // Scalar SELECT @v = expr without FROM
          const mNoFrom = stmt.match(/^SELECT\s+(@[A-Za-z0-9_]+)\s*=\s*([\s\S]+)$/i);
          if (mNoFrom) {
            const q = transpileTsqlToSqlite(
              unmaskStrings(`SELECT ${applyVars(mNoFrom[2].trim())}`, strings)
            );
            const r = execChecked(q);
            vars[mNoFrom[1].toLowerCase()] = r.length && r[0].values.length ? r[0].values[0][0] : null;
          }
        }
        s = s.slice(stmtEnd).trim();
        continue;
      }

      if (/^IF\b/i.test(s)) {
        const parsedIf = parseIfStatement(s);
        if (!parsedIf) {
          throw new TriggerRuntimeError('Cú pháp câu lệnh IF trong Trigger không hợp lệ.');
        }
        const condSql = transpileTsqlToSqlite(
          unmaskStrings(`SELECT CASE WHEN ${applyVars(parsedIf.condition)} THEN 1 ELSE 0 END`, strings)
        );
        const condRes = execChecked(condSql);
        const isTrue =
          condRes.length && condRes[0].values.length && Number(condRes[0].values[0][0]) === 1;
        if (isTrue) {
          runBlock(parsedIf.thenBranch);
        } else if (parsedIf.elseBranch) {
          runBlock(parsedIf.elseBranch);
        }
        s = parsedIf.rest;
        continue;
      }

      const stmtEnd = findNextStatementBoundary(s);
      const rawStmt = s.slice(0, stmtEnd).trim().replace(/;\s*$/, '');
      if (rawStmt) {
        const readyStmt = transpileTsqlToSqlite(unmaskStrings(applyVars(rawStmt), strings));
        if (readyStmt) runChecked(readyStmt);
      }
      s = s.slice(stmtEnd).trim();
    }
  };

  runBlock(body);
}

/**
 * Run a DML statement against `db` with a T-SQL or native SQLite trigger active.
 */
export function runDmlWithTrigger(db, triggerMeta, rawDmlSql) {
  const dml = transpileTsqlToSqlite(rawDmlSql);
  if (triggerMeta.isNativeSqlite) {
    db.run(dml);
    return;
  }

  const tsqlTrg = triggerMeta.parsed;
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
