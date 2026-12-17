/**
 * Isolated Web Worker Sandbox for executing untrusted student SQL & differential grading.
 * Terminated immediately by Main Thread if execution exceeds the hard timeout (e.g. infinite recursive CTE).
 */

import { transpileTsqlToSqlite } from './tsqlTranspiler.js?v=3';
import { createSandboxDb } from './differentialCore.js?v=3';
import { gradeCheckDifferential } from './modules/checkDifferential.js?v=3';
import { gradeDdlDifferential } from './modules/ddlDifferential.js?v=3';
import { gradeTriggerDifferential } from './modules/triggerDifferential.js?v=3';
import { gradeSelectDifferential } from './modules/selectDifferential.js?v=3';

async function handleRunSample(schema, rawUserSql) {
  const start = performance.now();
  const db = await createSandboxDb();
  try {
    db.run(transpileTsqlToSqlite(schema.ddlSql));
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
    const results = db.exec(transpiledSql);
    return {
      ok: true,
      results,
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

async function handleGrade(question, schema, rawUserSql) {
  switch (question.gradingType) {
    case 'CHECK':
      return gradeCheckDifferential(question, schema, rawUserSql);
    case 'DDL':
      return gradeDdlDifferential(question, rawUserSql);
    case 'TRIGGER':
      return gradeTriggerDifferential(question, schema, rawUserSql);
    case 'SELECT':
    default:
      return gradeSelectDifferential(question, schema, rawUserSql);
  }
}

self.onmessage = async (ev) => {
  const { reqId, type, payload } = ev.data || {};
  try {
    if (type === 'RUN_SAMPLE') {
      const result = await handleRunSample(payload.schema, payload.rawUserSql);
      self.postMessage({ reqId, ok: true, result });
    } else if (type === 'GRADE') {
      const result = await handleGrade(payload.question, payload.schema, payload.rawUserSql);
      self.postMessage({ reqId, ok: true, result });
    } else if (type === 'PING') {
      await createSandboxDb().then((db) => db.close());
      self.postMessage({ reqId, ok: true, result: 'READY' });
    }
  } catch (err) {
    self.postMessage({
      reqId,
      ok: false,
      error: err?.message || String(err),
    });
  }
};
