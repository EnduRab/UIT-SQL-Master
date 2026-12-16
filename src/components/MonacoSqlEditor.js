import { html, useEffect, useRef, useState } from '../utils/html.js';

let monacoLoadPromise = null;
let latestSchemaRef = null;
let completionRegistered = false;

const TSQL_KEYWORDS = [
  'SELECT', 'DISTINCT', 'TOP', 'WITH TIES', 'FROM', 'JOIN', 'INNER JOIN', 'LEFT JOIN',
  'ON', 'WHERE', 'GROUP BY', 'HAVING', 'ORDER BY', 'ASC', 'DESC',
  'INTERSECT', 'EXCEPT', 'UNION', 'UNION ALL',
  'EXISTS', 'NOT EXISTS', 'IN', 'NOT IN', 'BETWEEN', 'IS NULL', 'IS NOT NULL', 'ALL',
  'COUNT', 'SUM', 'AVG', 'MIN', 'MAX', 'ISNULL', 'YEAR', 'MONTH', 'DAY', 'RANK() OVER', 'PARTITION BY',
  'CREATE TABLE', 'PRIMARY KEY', 'FOREIGN KEY', 'REFERENCES', 'ALTER TABLE', 'ADD CONSTRAINT', 'CHECK',
  'CREATE TRIGGER', 'FOR INSERT', 'FOR UPDATE', 'FOR DELETE', 'inserted', 'deleted',
  'IF EXISTS', 'BEGIN', 'END', 'RAISERROR', 'ROLLBACK TRANSACTION', 'UPDATE', 'SET', 'INSERT INTO', 'DELETE FROM',
];

function ensureMonacoLoaded() {
  if (window.monaco && window.monaco.editor) {
    return Promise.resolve(window.monaco);
  }
  if (monacoLoadPromise) return monacoLoadPromise;

  monacoLoadPromise = new Promise((resolve, reject) => {
    let attempts = 0;
    const waitForRequire = () => {
      if (typeof window.require === 'function' && window.require.config) {
        window.require.config({
          paths: { vs: 'https://cdnjs.cloudflare.com/ajax/libs/monaco-editor/0.52.2/min/vs' },
        });
        window.require(
          ['vs/editor/editor.main'],
          () => resolve(window.monaco),
          (err) => reject(err)
        );
      } else if (attempts < 25) {
        attempts++;
        setTimeout(waitForRequire, 150);
      } else {
        reject(new Error('Monaco loader unavailable'));
      }
    };
    waitForRequire();
  });

  return monacoLoadPromise;
}

export function MonacoSqlEditor({ value, onChange, onRun, onSubmit, theme, schema }) {
  const containerRef = useRef(null);
  const editorRef = useRef(null);
  const isSyncingRef = useRef(false);
  const callbacksRef = useRef({ onChange, onRun, onSubmit });
  const [monacoReady, setMonacoReady] = useState(false);
  const [monacoFailed, setMonacoFailed] = useState(false);

  callbacksRef.current = { onChange, onRun, onSubmit };
  latestSchemaRef = schema;

  useEffect(() => {
    let disposed = false;

    ensureMonacoLoaded()
      .then((monaco) => {
        if (disposed || !containerRef.current) return;

        if (!completionRegistered) {
          completionRegistered = true;
          monaco.languages.registerCompletionItemProvider('sql', {
            provideCompletionItems: (model, position) => {
              const word = model.getWordUntilPosition(position);
              const range = {
                startLineNumber: position.lineNumber,
                endLineNumber: position.lineNumber,
                startColumn: word.startColumn,
                endColumn: word.endColumn,
              };
              const suggestions = [];

              if (latestSchemaRef && latestSchemaRef.tables) {
                for (const tbl of latestSchemaRef.tables) {
                  suggestions.push({
                    label: tbl.name,
                    kind: monaco.languages.CompletionItemKind.Class,
                    insertText: tbl.name,
                    detail: `Bảng (${latestSchemaRef.id})`,
                    documentation: tbl.description,
                    range,
                  });
                  for (const col of tbl.columns) {
                    suggestions.push({
                      label: `${col.name}`,
                      kind: monaco.languages.CompletionItemKind.Field,
                      insertText: col.name,
                      detail: `${tbl.name}.${col.name} (${col.type})${col.pk ? ' [PK]' : ''}`,
                      documentation: col.desc,
                      range,
                    });
                  }
                }
              }

              for (const kw of TSQL_KEYWORDS) {
                suggestions.push({
                  label: kw,
                  kind: monaco.languages.CompletionItemKind.Keyword,
                  insertText: kw,
                  detail: 'T-SQL Keyword',
                  range,
                });
              }

              return { suggestions };
            },
          });
        }

        const editor = monaco.editor.create(containerRef.current, {
          value: value || '',
          language: 'sql',
          theme: theme === 'dark' ? 'vs-dark' : 'vs',
          fontFamily: "'JetBrains Mono', Consolas, monospace",
          fontSize: 14,
          lineHeight: 22,
          minimap: { enabled: false },
          automaticLayout: true,
          scrollBeyondLastLine: false,
          padding: { top: 14, bottom: 14 },
          tabSize: 4,
          wordWrap: 'on',
          suggestOnTriggerCharacters: true,
          quickSuggestions: true,
        });

        editor.onDidChangeModelContent(() => {
          if (isSyncingRef.current) return;
          const currentVal = editor.getValue();
          callbacksRef.current.onChange?.(currentVal);
        });

        // Ctrl + Enter => Run
        editor.addCommand(monaco.KeyMod.CtrlCmd | monaco.KeyCode.Enter, () => {
          callbacksRef.current.onRun?.();
        });

        // Ctrl + Shift + Enter => Submit
        editor.addCommand(
          monaco.KeyMod.CtrlCmd | monaco.KeyMod.Shift | monaco.KeyCode.Enter,
          () => {
            callbacksRef.current.onSubmit?.();
          }
        );

        editorRef.current = editor;
        setMonacoReady(true);
      })
      .catch(() => {
        if (!disposed) setMonacoFailed(true);
      });

    return () => {
      disposed = true;
      if (editorRef.current) {
        editorRef.current.dispose();
        editorRef.current = null;
      }
    };
  }, []);

  // Sync external value changes (switching question, reset code, copy solution)
  useEffect(() => {
    const editor = editorRef.current;
    if (editor && editor.getValue() !== (value || '')) {
      isSyncingRef.current = true;
      editor.setValue(value || '');
      isSyncingRef.current = false;
    }
  }, [value]);

  // Sync theme
  useEffect(() => {
    if (window.monaco && window.monaco.editor) {
      window.monaco.editor.setTheme(theme === 'dark' ? 'vs-dark' : 'vs');
    }
  }, [theme]);

  const handleFallbackKeyDown = (e) => {
    if ((e.ctrlKey || e.metaKey) && e.shiftKey && e.key === 'Enter') {
      e.preventDefault();
      onSubmit?.();
    } else if ((e.ctrlKey || e.metaKey) && e.key === 'Enter') {
      e.preventDefault();
      onRun?.();
    } else if (e.key === 'Tab') {
      e.preventDefault();
      const target = e.target;
      const start = target.selectionStart;
      const end = target.selectionEnd;
      const next = (value || '').substring(0, start) + '    ' + (value || '').substring(end);
      onChange?.(next);
      requestAnimationFrame(() => {
        target.selectionStart = target.selectionEnd = start + 4;
      });
    }
  };

  return html`
    <div className="relative w-full h-full overflow-hidden">
      <div
        ref=${containerRef}
        className=${`w-full h-full ${monacoReady && !monacoFailed ? 'block' : 'hidden'}`}
      />
      ${(!monacoReady || monacoFailed) &&
      html`
        <textarea
          value=${value || ''}
          onChange=${(e) => onChange?.(e.target.value)}
          onKeyDown=${handleFallbackKeyDown}
          spellCheck=${false}
          placeholder="-- Nhập câu lệnh SQL (T-SQL / SQLite) tại đây..."
          className="w-full h-full p-4 font-mono text-sm leading-6 resize-none focus:outline-none bg-slate-900 text-slate-100 dark:bg-[#1e1e1e] dark:text-slate-100 light:bg-white light:text-slate-900"
        />
      `}
    </div>
  `;
}
