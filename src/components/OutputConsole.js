import { html, useState } from '../utils/html.js';

function ResultDataGrid({ table, maxHeight = 'max-h-56' }) {
  if (!table || !table.columns || table.columns.length === 0) {
    return html`<div className="text-xs text-slate-400 italic py-2">Không có cột dữ liệu trả về.</div>`;
  }
  return html`
    <div className=${`overflow-auto rounded-lg border border-slate-200 dark:border-slate-700/80 ${maxHeight}`}>
      <table className="w-full text-left border-collapse text-xs">
        <thead className="sticky top-0 bg-slate-100 dark:bg-slate-800">
          <tr className="border-b border-slate-200 dark:border-slate-700">
            <th className="py-1.5 px-2.5 font-mono text-[10px] text-slate-400 w-9">#</th>
            ${table.columns.map(
              (col, i) => html`
                <th key=${i} className="py-1.5 px-3 font-mono font-semibold text-slate-700 dark:text-slate-200 whitespace-nowrap">
                  ${col}
                </th>
              `
            )}
          </tr>
        </thead>
        <tbody className="divide-y divide-slate-100 dark:divide-slate-800 bg-white dark:bg-slate-900">
          ${table.values.length === 0
            ? html`
                <tr>
                  <td colSpan=${table.columns.length + 1} className="py-4 text-center text-slate-400 italic">
                    (0 dòng trả về)
                  </td>
                </tr>
              `
            : table.values.map(
                (row, rIdx) => html`
                  <tr key=${rIdx} className="hover:bg-slate-50 dark:hover:bg-slate-800/40">
                    <td className="py-1.5 px-2.5 font-mono text-[10px] text-slate-400">${rIdx + 1}</td>
                    ${row.map(
                      (cell, cIdx) => html`
                        <td key=${cIdx} className="py-1.5 px-3 font-mono text-[11px] whitespace-nowrap text-slate-700 dark:text-slate-200">
                          ${cell === null
                            ? html`<span className="px-1.5 py-0.5 rounded bg-slate-200 dark:bg-slate-800 text-slate-400 italic text-[10px]">NULL</span>`
                            : typeof cell === 'number' && Math.abs(cell) >= 10000
                            ? cell.toLocaleString('en-US')
                            : String(cell)}
                        </td>
                      `
                    )}
                  </tr>
                `
              )}
        </tbody>
      </table>
    </div>
  `;
}

function CounterexampleCard({ ce }) {
  if (!ce) return null;
  return html`
    <div className="p-3.5 rounded-xl border border-amber-500/40 bg-amber-500/5 dark:bg-amber-950/20 space-y-2.5">
      <div className="flex items-center justify-between gap-2 flex-wrap">
        <div className="text-xs font-bold text-amber-700 dark:text-amber-300 flex items-center gap-1.5">
          <span>🔍 ${ce.title || 'Phản ví dụ tìm được'}</span>
        </div>
        ${ce.focus &&
        html`
          <span className="px-2 py-0.5 rounded bg-amber-500/15 text-amber-700 dark:text-amber-300 font-mono text-[11px]">
            ${ce.focus}
          </span>
        `}
      </div>

      ${ce.sql &&
      html`
        <div>
          <div className="text-[10px] uppercase tracking-wider font-semibold text-slate-400 mb-1">
            Tình huống thử nghiệm (SQL Probe / Mutation)
          </div>
          <pre className="p-2.5 rounded-lg bg-slate-900 text-slate-100 font-mono text-[11px] overflow-x-auto whitespace-pre-wrap leading-relaxed">
            ${ce.sql}
          </pre>
        </div>
      `}

      <div className="grid grid-cols-1 md:grid-cols-2 gap-2.5 text-xs">
        <div className="p-2.5 rounded-lg bg-emerald-500/10 border border-emerald-500/25">
          <div className="text-[10px] font-bold uppercase tracking-wider text-emerald-600 dark:text-emerald-400 mb-0.5">
            Hành vi Đáp án chuẩn
          </div>
          <div className="font-mono text-[11px] text-emerald-800 dark:text-emerald-200">
            ${ce.oracleBehavior}
          </div>
        </div>

        <div className="p-2.5 rounded-lg bg-rose-500/10 border border-rose-500/25">
          <div className="text-[10px] font-bold uppercase tracking-wider text-rose-600 dark:text-rose-400 mb-0.5">
            Hành vi Code của bạn
          </div>
          <div className="font-mono text-[11px] text-rose-800 dark:text-rose-200">
            ${ce.userBehavior}
          </div>
        </div>
      </div>

      ${ce.explanation &&
      html`
        <div className="text-xs text-slate-600 dark:text-slate-300 leading-relaxed pt-1 border-t border-amber-500/20">
          💡 <b>Chẩn đoán:</b> ${ce.explanation}
        </div>
      `}
    </div>
  `;
}

export function OutputConsole({ mode, runOutput, gradeReport, isBusy, onNextQuestion }) {
  const [selectedTestIdx, setSelectedTestIdx] = useState(0);
  const [showTranspiled, setShowTranspiled] = useState(false);

  if (isBusy) {
    return html`
      <div className="h-full flex items-center justify-center gap-2.5 text-xs text-slate-400">
        <div className="w-4 h-4 border-2 border-blue-500 border-t-transparent rounded-full animate-spin" />
        <span>Đang chạy đối chiếu hành vi trên Sandbox Worker...</span>
      </div>
    `;
  }

  if (!mode) {
    return html`
      <div className="h-full flex flex-col items-center justify-center text-center p-6 text-xs text-slate-400">
        <div className="text-sm font-medium text-slate-500 dark:text-slate-300 mb-1">
          Máy chấm Vi sai Hành vi & Tự sinh Tình huống (Differential Judge)
        </div>
        <div>
          Nhấn <kbd className="px-1.5 py-0.5 rounded bg-slate-200 dark:bg-slate-800 font-mono text-[11px]">Ctrl + Enter</kbd> để <b>Chạy thử</b> trên dữ liệu mẫu, hoặc <kbd className="px-1.5 py-0.5 rounded bg-slate-200 dark:bg-slate-800 font-mono text-[11px]">Ctrl + Shift + Enter</kbd> để <b>Nộp chấm đối chiếu</b>.
        </div>
      </div>
    `;
  }

  // Mode 1: Run Output ("Chạy thử")
  if (mode === 'run' && runOutput) {
    return html`
      <div className="h-full overflow-y-auto p-3.5 space-y-3">
        <div className="flex items-center justify-between flex-wrap gap-2">
          <div className="flex items-center gap-2">
            <span
              className=${`px-2 py-0.5 rounded text-xs font-semibold ${
                runOutput.ok
                  ? 'bg-sky-500/15 text-sky-600 dark:text-sky-400'
                  : 'bg-rose-500/15 text-rose-600 dark:text-rose-400'
              }`}
            >
              ${runOutput.ok ? 'Kết quả Chạy thử (Sample DB)' : 'Lỗi cú pháp / Thực thi SQL'}
            </span>
            <span className="text-[11px] font-mono text-slate-400">${runOutput.elapsedMs} ms</span>
            ${runOutput.ok &&
            runOutput.results?.length > 0 &&
            html`
              <span className="text-[11px] text-slate-500 dark:text-slate-400">
                • ${runOutput.results[runOutput.results.length - 1].values.length} dòng
              </span>
            `}
          </div>

          ${runOutput.transpiledSql &&
          html`
            <button
              onClick=${() => setShowTranspiled((v) => !v)}
              className="text-[11px] text-slate-400 hover:text-blue-400 underline"
            >
              ${showTranspiled ? 'Ẩn lệnh SQLite đã biên dịch' : 'Xem SQLite đã biên dịch'}
            </button>
          `}
        </div>

        ${showTranspiled &&
        html`
          <pre className="p-2.5 rounded-lg bg-slate-100 dark:bg-slate-900 border border-slate-200 dark:border-slate-800 font-mono text-[11px] text-slate-600 dark:text-slate-300 overflow-x-auto whitespace-pre-wrap">
            ${runOutput.transpiledSql}
          </pre>
        `}

        ${!runOutput.ok
          ? html`
              <div className="p-3 rounded-lg bg-rose-500/10 border border-rose-500/30 font-mono text-xs text-rose-600 dark:text-rose-300 whitespace-pre-wrap">
                ${runOutput.error}
              </div>
            `
          : runOutput.results.length === 0
          ? html`
              <div className="p-3 rounded-lg bg-emerald-500/10 border border-emerald-500/25 text-xs text-emerald-700 dark:text-emerald-300">
                Câu lệnh thực thi thành công (0 dòng trả về hoặc đây là câu lệnh DDL / CHECK / Trigger. Hãy bấm <b>Nộp bài</b> để máy chấm tự sinh tình huống đối chiếu hành vi!).
              </div>
            `
          : runOutput.results.map(
              (tbl, idx) => html`<${ResultDataGrid} key=${idx} table=${tbl} maxHeight="max-h-60" />`
            )}
      </div>
    `;
  }

  // Mode 2: Grade Report ("Nộp bài")
  if (mode === 'grade' && gradeReport) {
    const tests = gradeReport.testResults || [];
    const defaultFailedIdx = tests.findIndex((t) => !t.passed);
    const effectiveIdx =
      !gradeReport.passed && defaultFailedIdx !== -1 && selectedTestIdx === 0
        ? defaultFailedIdx
        : Math.min(selectedTestIdx, Math.max(0, tests.length - 1));
    const activeTest = tests[effectiveIdx];

    return html`
      <div className="h-full overflow-y-auto p-3.5 space-y-3">
        <!-- Verdict Banner -->
        <div
          className=${`p-3 rounded-xl border flex items-center justify-between gap-3 flex-wrap ${
            gradeReport.passed
              ? 'bg-emerald-500/10 border-emerald-500/30 text-emerald-700 dark:text-emerald-300'
              : 'bg-rose-500/10 border-rose-500/30 text-rose-700 dark:text-rose-300'
          }`}
        >
          <div>
            <div className="flex items-center gap-2 font-bold text-sm">
              <span>${gradeReport.passed ? '🎉 Accepted — Tương đương hành vi hoàn toàn!' : `❌ ${gradeReport.status}`}</span>
            </div>
            <div className="text-xs mt-0.5 opacity-90">${gradeReport.summary}</div>
          </div>

          ${gradeReport.passed &&
          onNextQuestion &&
          html`
            <button
              onClick=${onNextQuestion}
              className="px-3 py-1.5 rounded-lg bg-emerald-600 hover:bg-emerald-500 text-white text-xs font-semibold shadow-sm transition shrink-0"
            >
              Câu tiếp theo →
            </button>
          `}
        </div>

        <!-- Counterexample Spotlight Card -->
        ${!gradeReport.passed &&
        gradeReport.counterexample &&
        html`<${CounterexampleCard} ce=${gradeReport.counterexample} />`}

        <!-- Test Case Tabs / Checklist -->
        ${tests.length > 0 &&
        html`
          <div className="space-y-2.5">
            <div className="flex items-center gap-1.5 flex-wrap">
              ${tests.map(
                (t, idx) => html`
                  <button
                    key=${idx}
                    onClick=${() => setSelectedTestIdx(idx)}
                    className=${`px-2.5 py-1 rounded-lg text-xs font-medium border transition flex items-center gap-1.5 ${
                      effectiveIdx === idx
                        ? t.passed
                          ? 'bg-emerald-600 text-white border-emerald-600'
                          : 'bg-rose-600 text-white border-rose-600'
                        : t.passed
                        ? 'bg-emerald-500/10 text-emerald-600 dark:text-emerald-400 border-emerald-500/25'
                        : 'bg-rose-500/10 text-rose-600 dark:text-rose-400 border-rose-500/25'
                    }`}
                  >
                    <span>${t.passed ? '✓' : '✕'}</span>
                    <span>${t.name}</span>
                  </button>
                `
              )}
            </div>

            ${activeTest &&
            html`
              <div className="p-3 rounded-xl border border-slate-200 dark:border-slate-800 bg-slate-50/70 dark:bg-slate-900/60 space-y-2.5">
                <div className="text-xs flex items-center justify-between flex-wrap gap-2">
                  <span className="font-semibold text-slate-700 dark:text-slate-200">${activeTest.name}</span>
                  <span className=${`text-xs font-medium ${activeTest.passed ? 'text-emerald-500' : 'text-rose-400'}`}>
                    ${activeTest.reason}
                  </span>
                </div>

                ${activeTest.expected &&
                html`
                  <div className="grid grid-cols-1 xl:grid-cols-2 gap-3">
                    <div>
                      <div className="text-[11px] font-semibold text-slate-500 dark:text-slate-400 mb-1">
                        Kết quả của bạn (${activeTest.actual ? activeTest.actual.values.length : 0} dòng)
                      </div>
                      ${activeTest.actual
                        ? html`<${ResultDataGrid} table=${activeTest.actual} maxHeight="max-h-44" />`
                        : html`<div className="text-xs text-rose-400 italic">Câu lệnh gặp lỗi thực thi.</div>`}
                    </div>
                    <div>
                      <div className="text-[11px] font-semibold text-emerald-600 dark:text-emerald-400 mb-1">
                        Kết quả đáp án chuẩn (${activeTest.expected.values.length} dòng)
                      </div>
                      <${ResultDataGrid} table=${activeTest.expected} maxHeight="max-h-44" />
                    </div>
                  </div>
                `}
              </div>
            `}
          </div>
        `}
      </div>
    `;
  }

  return null;
}
