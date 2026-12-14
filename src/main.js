import { ReactDOM, html } from './utils/html.js';
import { App } from './App.js';
import { QUESTIONS } from './data/questions/index.js';
import { SCHEMA_MAP } from './data/schemas/index.js';
import { gradeQuestion } from './engine/sqlGrader.js';
import { saveProgress } from './utils/storage.js';

window.__runUitSelfTest = async function () {
  const failures = [];
  const emptyWarnings = [];
  let passedCount = 0;

  for (const q of QUESTIONS) {
    const schema = SCHEMA_MAP[q.schemaId];
    try {
      const report = await gradeQuestion(q, schema, q.solutionSql);
      if (!report.passed) {
        failures.push({
          id: q.id,
          code: q.code,
          type: q.gradingType,
          summary: report.summary,
          tests: report.testResults?.map((t) => ({ name: t.name, passed: t.passed, reason: t.reason })),
        });
      } else {
        passedCount++;
        if (q.gradingType === 'SELECT') {
          for (const tr of report.testResults) {
            if (!tr.expected || tr.expected.values.length === 0) {
              emptyWarnings.push({ id: q.id, code: q.code, suite: tr.name });
            }
          }
        }
      }
    } catch (err) {
      failures.push({ id: q.id, code: q.code, type: q.gradingType, summary: err.message || String(err) });
    }
  }

  return {
    total: QUESTIONS.length,
    passedCount,
    failures,
    emptyWarnings,
  };
};

const params = new URLSearchParams(window.location.search);
if (params.get('reset') === '1') {
  saveProgress({});
  window.history.replaceState({}, '', window.location.pathname);
}

const rootEl = document.getElementById('root');

if (params.get('selftest') === '1') {
  rootEl.innerHTML = '<div style="padding:24px;color:#e2e8f0;font-family:monospace;">Running 108-question automated verification...</div>';
  window.__runUitSelfTest().then((res) => {
    rootEl.innerHTML = `<pre id="selftest-output" style="padding:24px;color:#e2e8f0;background:#020617;font-family:monospace;white-space:pre-wrap;">${JSON.stringify(
      res,
      null,
      2
    )}</pre>`;
  });
} else {
  const root = ReactDOM.createRoot(rootEl);
  root.render(html`<${App} />`);
}
