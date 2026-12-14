import { html, useEffect, useState } from '../utils/html.js';
import { createConfiguredDb } from '../engine/sqlGrader.js';
import { transpileTsqlToSqlite } from '../engine/tsqlTranspiler.js';

export function SchemaViewerTab({ schema, onInsertToken }) {
  const [copiedText, setCopiedText] = useState('');

  const handleCopy = (token) => {
    navigator.clipboard?.writeText(token).catch(() => {});
    setCopiedText(token);
    onInsertToken?.(token);
    setTimeout(() => setCopiedText(''), 1400);
  };

  return html`
    <div className="p-4 space-y-4">
      <div className="p-3 rounded-xl bg-blue-500/10 border border-blue-500/20 text-xs text-slate-700 dark:text-slate-300">
        <div className="font-semibold text-blue-700 dark:text-blue-300 mb-0.5">
          ${schema.name} — ${schema.examInfo}
        </div>
        <div className="text-slate-600 dark:text-slate-400">${schema.description}</div>
        <div className="mt-1.5 text-[11px] text-slate-500 dark:text-slate-400">
          💡 Bấm vào bất kỳ tên bảng hoặc tên thuộc tính nào để sao chép nhanh.
          ${copiedText &&
          html`<span className="ml-2 text-emerald-500 font-semibold">Đã chép: ${copiedText}</span>`}
        </div>
      </div>

      <div className="space-y-3">
        ${schema.tables.map(
          (tbl) => html`
            <div
              key=${tbl.name}
              className="rounded-xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 overflow-hidden shadow-sm"
            >
              <div className="px-3.5 py-2 bg-slate-100/80 dark:bg-slate-800/80 border-b border-slate-200 dark:border-slate-700/70 flex items-center justify-between">
                <button
                  onClick=${() => handleCopy(tbl.name)}
                  className="font-mono text-xs font-bold text-blue-600 dark:text-blue-400 hover:underline"
                  title="Bấm để sao chép tên bảng"
                >
                  ${tbl.name}
                </button>
                <span className="text-[11px] text-slate-500 dark:text-slate-400 truncate ml-2">
                  ${tbl.description}
                </span>
              </div>

              <div className="overflow-x-auto">
                <table className="w-full text-left border-collapse text-xs">
                  <thead>
                    <tr className="border-b border-slate-100 dark:border-slate-800 text-[11px] text-slate-400">
                      <th className="py-1.5 px-3 font-medium">Thuộc tính</th>
                      <th className="py-1.5 px-2 font-medium">Kiểu dữ liệu</th>
                      <th className="py-1.5 px-2 font-medium">Khóa</th>
                      <th className="py-1.5 px-3 font-medium">Diễn giải</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-slate-100 dark:divide-slate-800/60">
                    ${tbl.columns.map(
                      (col) => html`
                        <tr key=${col.name} className="hover:bg-slate-50 dark:hover:bg-slate-800/40">
                          <td className="py-1.5 px-3 font-mono">
                            <button
                              onClick=${() => handleCopy(col.name)}
                              className=${`hover:text-blue-500 ${
                                col.pk
                                  ? 'font-bold underline decoration-amber-500/80 text-slate-900 dark:text-white'
                                  : 'text-slate-700 dark:text-slate-200'
                              }`}
                            >
                              ${col.name}
                            </button>
                          </td>
                          <td className="py-1.5 px-2 font-mono text-[11px] text-purple-600 dark:text-purple-400">
                            ${col.type}
                          </td>
                          <td className="py-1.5 px-2 whitespace-nowrap space-x-1">
                            ${col.pk &&
                            html`
                              <span className="inline-block px-1.5 py-0.5 text-[10px] font-mono font-bold rounded bg-amber-500/15 text-amber-600 dark:text-amber-400 border border-amber-500/30">
                                PK
                              </span>
                            `}
                            ${col.fk &&
                            html`
                              <span
                                className="inline-block px-1.5 py-0.5 text-[10px] font-mono rounded bg-sky-500/15 text-sky-600 dark:text-sky-400 border border-sky-500/30"
                                title=${`Tham chiếu ${col.fk}`}
                              >
                                FK → ${col.fk}
                              </span>
                            `}
                          </td>
                          <td className="py-1.5 px-3 text-slate-600 dark:text-slate-400">${col.desc}</td>
                        </tr>
                      `
                    )}
                  </tbody>
                </table>
              </div>
            </div>
          `
        )}
      </div>
    </div>
  `;
}

export function SampleDataTab({ schema }) {
  const [tableData, setTableData] = useState([]);
  const [selectedTable, setSelectedTable] = useState('ALL');
  const [loading, setLoading] = useState(true);
  const [err, setErr] = useState('');

  useEffect(() => {
    let cancelled = false;
    setLoading(true);
    setErr('');
    setSelectedTable('ALL');

    (async () => {
      let db = null;
      try {
        db = await createConfiguredDb();
        db.run(transpileTsqlToSqlite(schema.ddlSql));
        if (schema.sampleSeedSql) {
          db.run(transpileTsqlToSqlite(schema.sampleSeedSql));
        }

        const loaded = [];
        for (const t of schema.tables) {
          const res = db.exec(`SELECT * FROM ${t.name};`);
          if (res.length > 0) {
            loaded.push({ name: t.name, columns: res[0].columns, values: res[0].values });
          } else {
            loaded.push({ name: t.name, columns: t.columns.map((c) => c.name), values: [] });
          }
        }
        if (!cancelled) {
          setTableData(loaded);
          setLoading(false);
        }
      } catch (e) {
        if (!cancelled) {
          setErr(e.message || String(e));
          setLoading(false);
        }
      } finally {
        if (db) db.close();
      }
    })();

    return () => {
      cancelled = true;
    };
  }, [schema.id]);

  if (loading) {
    return html`<div className="p-6 text-xs text-slate-400">Đang tải dữ liệu mẫu từ SQLite Wasm...</div>`;
  }
  if (err) {
    return html`<div className="p-6 text-xs text-rose-400">Lỗi tải dữ liệu mẫu: ${err}</div>`;
  }

  const visibleTables =
    selectedTable === 'ALL' ? tableData : tableData.filter((t) => t.name === selectedTable);

  return html`
    <div className="p-4 space-y-4">
      <div className="flex items-center gap-1.5 flex-wrap">
        <button
          onClick=${() => setSelectedTable('ALL')}
          className=${`px-2.5 py-1 rounded-md text-xs font-medium transition ${
            selectedTable === 'ALL'
              ? 'bg-blue-600 text-white'
              : 'bg-slate-100 dark:bg-slate-800 text-slate-700 dark:text-slate-300 hover:bg-slate-200 dark:hover:bg-slate-700'
          }`}
        >
          Tất cả bảng (${tableData.length})
        </button>
        ${tableData.map(
          (t) => html`
            <button
              key=${t.name}
              onClick=${() => setSelectedTable(t.name)}
              className=${`px-2.5 py-1 rounded-md text-xs font-mono transition ${
                selectedTable === t.name
                  ? 'bg-blue-600 text-white'
                  : 'bg-slate-100 dark:bg-slate-800 text-slate-700 dark:text-slate-300 hover:bg-slate-200 dark:hover:bg-slate-700'
              }`}
            >
              ${t.name} (${t.values.length})
            </button>
          `
        )}
      </div>

      <div className="space-y-4">
        ${visibleTables.map(
          (tbl) => html`
            <div
              key=${tbl.name}
              className="rounded-xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 overflow-hidden"
            >
              <div className="px-3.5 py-2 bg-slate-100/80 dark:bg-slate-800/80 border-b border-slate-200 dark:border-slate-700 flex items-center justify-between">
                <span className="font-mono text-xs font-bold text-blue-600 dark:text-blue-400">
                  ${tbl.name}
                </span>
                <span className="text-[11px] text-slate-500">${tbl.values.length} dòng</span>
              </div>
              <div className="overflow-x-auto max-h-64">
                <table className="w-full text-left border-collapse text-xs">
                  <thead className="sticky top-0 bg-slate-50 dark:bg-slate-800/95">
                    <tr className="border-b border-slate-200 dark:border-slate-700">
                      ${tbl.columns.map(
                        (c) => html`
                          <th key=${c} className="py-1.5 px-2.5 font-mono font-semibold text-slate-700 dark:text-slate-200 whitespace-nowrap">
                            ${c}
                          </th>
                        `
                      )}
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-slate-100 dark:divide-slate-800">
                    ${tbl.values.map(
                      (row, rIdx) => html`
                        <tr key=${rIdx} className="hover:bg-slate-50 dark:hover:bg-slate-800/40">
                          ${row.map(
                            (cell, cIdx) => html`
                              <td key=${cIdx} className="py-1.5 px-2.5 font-mono text-[11px] whitespace-nowrap text-slate-700 dark:text-slate-300">
                                ${cell === null
                                  ? html`<span className="italic text-slate-400">NULL</span>`
                                  : typeof cell === 'number' && cell >= 10000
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
            </div>
          `
        )}
      </div>
    </div>
  `;
}
