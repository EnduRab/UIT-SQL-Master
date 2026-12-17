import { ReactDOM, html } from './utils/html.js';
import { App } from './App.js';
import { saveProgress } from './utils/storage.js';
import { runFullGraderAudit } from './engine/graderSelfTest.js?v=3';

window.__runFullGraderAudit = runFullGraderAudit;

const params = new URLSearchParams(window.location.search);
if (params.get('reset') === '1') {
  saveProgress({});
  window.history.replaceState({}, '', window.location.pathname);
}

const rootEl = document.getElementById('root');

if (params.get('selftest') === '1' || params.get('gradertest') === '1' || params.get('quickaudit') === '1') {
  const isQuick = params.get('quickaudit') === '1';
  rootEl.innerHTML =
    '<div style="padding:24px;color:#e2e8f0;font-family:monospace;">Running differential judge audit...</div>';
  runFullGraderAudit(isQuick)
    .then((res) => {
      rootEl.innerHTML = `<pre id="selftest-output" style="padding:24px;color:#e2e8f0;background:#020617;font-family:monospace;white-space:pre-wrap;">${JSON.stringify(
        res,
        null,
        2
      )}</pre>`;
    })
    .catch((err) => {
      rootEl.innerHTML = `<pre id="selftest-output" style="padding:24px;color:#f87171;background:#020617;font-family:monospace;white-space:pre-wrap;">${JSON.stringify(
        { fatalError: err?.message || String(err) },
        null,
        2
      )}</pre>`;
    });
} else {
  const root = ReactDOM.createRoot(rootEl);
  root.render(html`<${App} />`);
}
