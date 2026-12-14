import { html, useState, useEffect, useMemo, useRef, useCallback } from './utils/html.js';
import { QUESTIONS, QUESTION_MAP } from './data/questions/index.js';
import { SCHEMA_MAP, CATEGORY_MAP, SQL_CATEGORIES } from './data/schemas/index.js';
import { runUserQueryOnSample, gradeQuestion, getSqlEngine } from './engine/sqlGrader.js';
import {
  loadProgress,
  saveProgress,
  loadPrefs,
  savePrefs,
  exportProgressJson,
} from './utils/storage.js';
import { CategorySidebar } from './components/CategorySidebar.js';
import { MonacoSqlEditor } from './components/MonacoSqlEditor.js';
import { SchemaViewerTab, SampleDataTab } from './components/SchemaAndDataTabs.js';
import { OutputConsole } from './components/OutputConsole.js';

const DIFF_BADGE = {
  'Cơ bản': 'bg-emerald-500/15 text-emerald-600 dark:text-emerald-400 border-emerald-500/30',
  'Trung bình': 'bg-amber-500/15 text-amber-600 dark:text-amber-400 border-amber-500/30',
  'Nâng cao': 'bg-rose-500/15 text-rose-600 dark:text-rose-400 border-rose-500/30',
};

export function App() {
  const initialPrefs = useMemo(() => loadPrefs(), []);
  const [progress, setProgress] = useState(() => loadProgress());
  const [theme, setTheme] = useState(initialPrefs.theme || 'dark');
  const [sidebarOpen, setSidebarOpen] = useState(initialPrefs.sidebarOpen !== false);
  const [activeQuestionId, setActiveQuestionId] = useState(() =>
    QUESTION_MAP[initialPrefs.lastQuestionId] ? initialPrefs.lastQuestionId : QUESTIONS[0].id
  );

  // Filters
  const [selectedCategory, setSelectedCategory] = useState('ALL');
  const [selectedSchema, setSelectedSchema] = useState('ALL');
  const [selectedDifficulty, setSelectedDifficulty] = useState('ALL');
  const [selectedStatus, setSelectedStatus] = useState('ALL');
  const [searchQuery, setSearchQuery] = useState('');

  // Left pane tabs & collapsible hints
  const [leftTab, setLeftTab] = useState('problem'); // 'problem' | 'schema' | 'data'
  const [showHint, setShowHint] = useState(false);
  const [showTrap, setShowTrap] = useState(false);
  const [showSolution, setShowSolution] = useState(false);
  const [showOverviewModal, setShowOverviewModal] = useState(false);
  const [confirmResetAll, setConfirmResetAll] = useState(false);

  // Editor & Execution state
  const activeQuestion = QUESTION_MAP[activeQuestionId] || QUESTIONS[0];
  const activeSchema = SCHEMA_MAP[activeQuestion.schemaId];
  const activeCategory = CATEGORY_MAP[activeQuestion.categoryId];

  const [code, setCode] = useState(
    () => progress[activeQuestion.id]?.savedSql ?? activeQuestion.starterSql ?? ''
  );
  const [consoleMode, setConsoleMode] = useState(null); // null | 'run' | 'grade'
  const [runOutput, setRunOutput] = useState(null);
  const [gradeReport, setGradeReport] = useState(null);
  const [isBusy, setIsBusy] = useState(false);
  const [engineReady, setEngineReady] = useState(false);

  // Resizable pane ratios
  const [leftWidthPct, setLeftWidthPct] = useState(45);
  const [editorHeightPct, setEditorHeightPct] = useState(56);
  const workspaceRef = useRef(null);
  const rightPaneRef = useRef(null);
  const fileInputRef = useRef(null);

  // Pre-warm SQLite WebAssembly engine
  useEffect(() => {
    getSqlEngine()
      .then(() => setEngineReady(true))
      .catch(() => setEngineReady(false));
  }, []);

  // Sync dark mode class on <html>
  useEffect(() => {
    const root = document.documentElement;
    if (theme === 'dark') root.classList.add('dark');
    else root.classList.remove('dark');
    savePrefs({ theme, sidebarOpen, lastQuestionId: activeQuestionId });
  }, [theme, sidebarOpen, activeQuestionId]);

  // When switching active question, load its saved SQL draft and reset spoilers/console
  useEffect(() => {
    const saved = progress[activeQuestion.id]?.savedSql;
    setCode(saved !== undefined ? saved : activeQuestion.starterSql || '');
    setShowHint(false);
    setShowTrap(false);
    setShowSolution(false);
    setConsoleMode(null);
    setRunOutput(null);
    setGradeReport(null);
  }, [activeQuestion.id]);

  // Persist SQL draft to progress
  const handleCodeChange = useCallback(
    (nextCode) => {
      setCode(nextCode);
      setProgress((prev) => {
        const cur = prev[activeQuestion.id] || { status: 'todo', attempts: 0 };
        const updated = {
          ...prev,
          [activeQuestion.id]: {
            ...cur,
            savedSql: nextCode,
          },
        };
        saveProgress(updated);
        return updated;
      });
    },
    [activeQuestion.id]
  );

  // Run query on Sample DB
  const handleRun = useCallback(async () => {
    setIsBusy(true);
    setConsoleMode('run');
    try {
      const res = await runUserQueryOnSample(activeSchema, code);
      setRunOutput(res);
    } finally {
      setIsBusy(false);
    }
  }, [activeSchema, code]);

  // Submit & Auto-Grade
  const handleSubmit = useCallback(async () => {
    setIsBusy(true);
    setConsoleMode('grade');
    try {
      const report = await gradeQuestion(activeQuestion, activeSchema, code);
      setGradeReport(report);

      setProgress((prev) => {
        const cur = prev[activeQuestion.id] || { status: 'todo', attempts: 0 };
        const nextStatus = report.passed
          ? 'solved'
          : cur.status === 'solved'
          ? 'solved'
          : 'attempted';
        const updated = {
          ...prev,
          [activeQuestion.id]: {
            ...cur,
            savedSql: code,
            status: nextStatus,
            attempts: (cur.attempts || 0) + 1,
            solvedAt: report.passed ? new Date().toISOString() : cur.solvedAt,
          },
        };
        saveProgress(updated);
        return updated;
      });
    } finally {
      setIsBusy(false);
    }
  }, [activeQuestion, activeSchema, code]);

  const handleResetCode = () => {
    const starter = activeQuestion.starterSql || '';
    handleCodeChange(starter);
  };

  const handleApplySolution = () => {
    handleCodeChange(activeQuestion.solutionSql);
  };

  const handleNextQuestion = () => {
    const sameCatList =
      selectedCategory === 'ALL'
        ? QUESTIONS
        : QUESTIONS.filter((q) => q.categoryId === selectedCategory);
    const idx = sameCatList.findIndex((q) => q.id === activeQuestion.id);
    if (idx !== -1 && idx + 1 < sameCatList.length) {
      setActiveQuestionId(sameCatList[idx + 1].id);
    } else if (QUESTIONS.length > 0) {
      const gIdx = QUESTIONS.findIndex((q) => q.id === activeQuestion.id);
      setActiveQuestionId(QUESTIONS[(gIdx + 1) % QUESTIONS.length].id);
    }
  };

  // Drag horizontal resizer
  const startHorizontalResize = (e) => {
    e.preventDefault();
    const onMove = (ev) => {
      if (!workspaceRef.current) return;
      const rect = workspaceRef.current.getBoundingClientRect();
      const pct = ((ev.clientX - rect.left) / rect.width) * 100;
      setLeftWidthPct(Math.min(70, Math.max(26, pct)));
    };
    const onUp = () => {
      window.removeEventListener('mousemove', onMove);
      window.removeEventListener('mouseup', onUp);
    };
    window.addEventListener('mousemove', onMove);
    window.addEventListener('mouseup', onUp);
  };

  // Drag vertical resizer
  const startVerticalResize = (e) => {
    e.preventDefault();
    const onMove = (ev) => {
      if (!rightPaneRef.current) return;
      const rect = rightPaneRef.current.getBoundingClientRect();
      const pct = ((ev.clientY - rect.top) / rect.height) * 100;
      setEditorHeightPct(Math.min(82, Math.max(25, pct)));
    };
    const onUp = () => {
      window.removeEventListener('mousemove', onMove);
      window.removeEventListener('mouseup', onUp);
    };
    window.addEventListener('mousemove', onMove);
    window.addEventListener('mouseup', onUp);
  };

  // Import Progress JSON
  const handleImportJson = (e) => {
    const file = e.target.files?.[0];
    if (!file) return;
    const reader = new FileReader();
    reader.onload = () => {
      try {
        const parsed = JSON.parse(String(reader.result));
        if (parsed && typeof parsed.progress === 'object') {
          setProgress(parsed.progress);
          saveProgress(parsed.progress);
        }
      } catch {
        alert('File JSON tiến độ không hợp lệ.');
      }
    };
    reader.readAsText(file);
    e.target.value = '';
  };

  const totalSolved = useMemo(
    () => QUESTIONS.filter((q) => progress[q.id]?.status === 'solved').length,
    [progress]
  );

  const qStatus = progress[activeQuestion.id]?.status || 'todo';

  return html`
    <div className="h-screen w-screen flex flex-col bg-slate-50 dark:bg-slate-950 text-slate-900 dark:text-slate-100 overflow-hidden">
      <!-- Top Header -->
      <header className="h-12 shrink-0 px-3.5 border-b border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 flex items-center justify-between gap-3">
        <div className="flex items-center gap-2.5 min-w-0">
          <button
            onClick=${() => setSidebarOpen((v) => !v)}
            className="p-1.5 rounded-lg border border-slate-200 dark:border-slate-700 hover:bg-slate-100 dark:hover:bg-slate-800 text-xs font-medium"
            title="Ẩn/Hiện danh sách dạng bài"
          >
            ☰
          </button>

          <div className="flex items-center gap-2">
            <span className="px-2 py-0.5 rounded-md bg-gradient-to-r from-blue-600 to-indigo-600 text-white font-mono font-bold text-xs shadow-sm">
              SQL
            </span>
            <span className="font-bold text-sm tracking-tight truncate">
              UIT SQL Master
            </span>
            <span className="hidden md:inline-block text-xs text-slate-400">
              • 15 Đề CSDL (2022–2026) • 9 Dạng chuẩn
            </span>
          </div>
        </div>

        <div className="flex items-center gap-2">
          <button
            onClick=${() => setShowOverviewModal(true)}
            className="px-2.5 py-1 rounded-lg text-xs font-medium bg-blue-500/10 text-blue-600 dark:text-blue-400 border border-blue-500/25 hover:bg-blue-500/20 transition"
          >
            📊 Bản đồ 9 Dạng SQL (${totalSolved}/${QUESTIONS.length})
          </button>

          <span
            className=${`hidden sm:inline-flex items-center gap-1.5 px-2 py-1 rounded-md text-[11px] font-mono ${
              engineReady
                ? 'bg-emerald-500/10 text-emerald-600 dark:text-emerald-400'
                : 'bg-amber-500/10 text-amber-500'
            }`}
            title="Chạy trực tiếp trên trình duyệt qua SQLite WebAssembly + T-SQL Transpiler"
          >
            <span className=${`w-1.5 h-1.5 rounded-full ${engineReady ? 'bg-emerald-500' : 'bg-amber-500'}`} />
            ${engineReady ? 'T-SQL / SQLite Wasm Ready' : 'Loading Wasm...'}
          </span>

          <button
            onClick=${() => exportProgressJson(progress)}
            className="hidden sm:inline-block px-2 py-1 rounded-lg text-xs border border-slate-200 dark:border-slate-700 hover:bg-slate-100 dark:hover:bg-slate-800"
            title="Xuất file sao lưu tiến độ học tập (.json)"
          >
            ⬇ Lưu JSON
          </button>

          <button
            onClick=${() => fileInputRef.current?.click()}
            className="hidden sm:inline-block px-2 py-1 rounded-lg text-xs border border-slate-200 dark:border-slate-700 hover:bg-slate-100 dark:hover:bg-slate-800"
            title="Khôi phục tiến độ từ file JSON"
          >
            ⬆ Nhập JSON
          </button>
          <input
            ref=${fileInputRef}
            type="file"
            accept="application/json"
            onChange=${handleImportJson}
            className="hidden"
          />

          <button
            onClick=${() => setTheme((t) => (t === 'dark' ? 'light' : 'dark'))}
            className="p-1.5 rounded-lg border border-slate-200 dark:border-slate-700 hover:bg-slate-100 dark:hover:bg-slate-800 text-xs"
            title="Đổi giao diện Sáng / Tối"
          >
            ${theme === 'dark' ? '☀️' : '🌙'}
          </button>
        </div>
      </header>

      <!-- Main Body -->
      <div className="flex-1 flex min-h-0 overflow-hidden">
        ${sidebarOpen &&
        html`
          <${CategorySidebar}
            questions=${QUESTIONS}
            progress=${progress}
            activeQuestionId=${activeQuestion.id}
            onSelectQuestion=${setActiveQuestionId}
            selectedCategory=${selectedCategory}
            onSelectCategory=${setSelectedCategory}
            selectedSchema=${selectedSchema}
            onSelectSchema=${setSelectedSchema}
            selectedDifficulty=${selectedDifficulty}
            onSelectDifficulty=${setSelectedDifficulty}
            selectedStatus=${selectedStatus}
            onSelectStatus=${setSelectedStatus}
            searchQuery=${searchQuery}
            onSearchChange=${setSearchQuery}
          />
        `}

        <!-- Split Workspace -->
        <div ref=${workspaceRef} className="flex-1 flex min-w-0 h-full overflow-hidden">
          <!-- LEFT PANEL: Problem / Schema / Sample Data -->
          <div
            style=${{ width: `${leftWidthPct}%` }}
            className="h-full flex flex-col bg-white dark:bg-slate-900/60 border-r border-slate-200 dark:border-slate-800 min-w-[280px]"
          >
            <!-- Left Panel Tab Switcher -->
            <div className="h-10 shrink-0 px-3 border-b border-slate-200 dark:border-slate-800 flex items-center gap-1 bg-slate-50 dark:bg-slate-900">
              <button
                onClick=${() => setLeftTab('problem')}
                className=${`px-3 py-1.5 rounded-md text-xs font-medium transition ${
                  leftTab === 'problem'
                    ? 'bg-blue-600 text-white shadow-sm'
                    : 'text-slate-600 dark:text-slate-400 hover:bg-slate-200/70 dark:hover:bg-slate-800'
                }`}
              >
                📝 Đề bài & Gợi ý
              </button>
              <button
                onClick=${() => setLeftTab('schema')}
                className=${`px-3 py-1.5 rounded-md text-xs font-medium transition ${
                  leftTab === 'schema'
                    ? 'bg-blue-600 text-white shadow-sm'
                    : 'text-slate-600 dark:text-slate-400 hover:bg-slate-200/70 dark:hover:bg-slate-800'
                }`}
              >
                🗂️ Lược đồ (${activeSchema.tables.length} bảng)
              </button>
              <button
                onClick=${() => setLeftTab('data')}
                className=${`px-3 py-1.5 rounded-md text-xs font-medium transition ${
                  leftTab === 'data'
                    ? 'bg-blue-600 text-white shadow-sm'
                    : 'text-slate-600 dark:text-slate-400 hover:bg-slate-200/70 dark:hover:bg-slate-800'
                }`}
              >
                📋 Dữ liệu mẫu
              </button>
            </div>

            <!-- Left Panel Content -->
            <div className="flex-1 overflow-y-auto">
              ${leftTab === 'problem' &&
              html`
                <div className="p-5 space-y-4">
                  <!-- Badges Row -->
                  <div className="flex items-center gap-2 flex-wrap">
                    <span className="px-2.5 py-0.5 rounded-full text-[11px] font-semibold bg-blue-500/15 text-blue-600 dark:text-blue-400 border border-blue-500/30">
                      ${activeCategory?.shortTitle}
                    </span>
                    <span className=${`px-2.5 py-0.5 rounded-full text-[11px] font-semibold border ${DIFF_BADGE[activeQuestion.difficulty] || ''}`}>
                      ${activeQuestion.difficulty}
                    </span>
                    <span className="px-2 py-0.5 rounded-full text-[11px] font-mono bg-slate-200/80 dark:bg-slate-800 text-slate-700 dark:text-slate-300">
                      ${activeQuestion.points} điểm
                    </span>
                    ${qStatus === 'solved' &&
                    html`
                      <span className="px-2 py-0.5 rounded-full text-[11px] font-semibold bg-emerald-500/15 text-emerald-500">
                        ✓ Đã giải đúng
                      </span>
                    `}
                  </div>

                  <!-- Title & Exam Source -->
                  <div>
                    <h1 className="text-base font-bold text-slate-900 dark:text-white leading-snug">
                      [${activeQuestion.code}] ${activeQuestion.title}
                    </h1>
                    <div className="mt-1 text-xs text-slate-500 dark:text-slate-400 flex items-center gap-2 flex-wrap">
                      <span>📌 Nguồn: <b>${activeQuestion.examSource}</b></span>
                      <span>•</span>
                      <span>CSDL: <button onClick=${() => setLeftTab('schema')} className="text-blue-500 hover:underline font-mono font-semibold">${activeSchema.id}</button></span>
                    </div>
                  </div>

                  <!-- Main Problem Prompt Card -->
                  <div className="p-4 rounded-xl bg-slate-100/80 dark:bg-slate-800/70 border border-slate-200 dark:border-slate-700/80 text-sm leading-relaxed text-slate-800 dark:text-slate-100">
                    ${activeQuestion.prompt}
                  </div>

                  <!-- Grading Note -->
                  <div className="flex items-center gap-2 flex-wrap text-[11px] text-slate-500 dark:text-slate-400">
                    <span className="px-2 py-1 rounded bg-slate-100 dark:bg-slate-800 font-mono">
                      Cơ chế chấm: ${activeQuestion.gradingType}
                    </span>
                    ${activeQuestion.gradingType === 'SELECT' &&
                    html`
                      <span className="px-2 py-1 rounded bg-slate-100 dark:bg-slate-800">
                        ${activeQuestion.ordered
                          ? '⚠️ Có kiểm tra thứ tự sắp xếp (ORDER BY)'
                          : '✓ Không bắt buộc thứ tự dòng'}
                      </span>
                    `}
                  </div>

                  <!-- Collapsible Study Aids (Hint, Trap Warning, Reference Solution) -->
                  <div className="space-y-2.5 pt-2 border-t border-slate-200 dark:border-slate-800">
                    <!-- Hint -->
                    <div className="rounded-xl border border-slate-200 dark:border-slate-800 overflow-hidden">
                      <button
                        onClick=${() => setShowHint((v) => !v)}
                        className="w-full px-3.5 py-2.5 text-left text-xs font-semibold flex items-center justify-between bg-slate-50 dark:bg-slate-800/50 hover:bg-slate-100 dark:hover:bg-slate-800 transition"
                      >
                        <span>💡 Gợi ý hướng giải (Hint)</span>
                        <span className="text-slate-400">${showHint ? '▲' : '▼'}</span>
                      </button>
                      ${showHint &&
                      html`
                        <div className="p-3.5 text-xs leading-relaxed text-slate-700 dark:text-slate-300 bg-white dark:bg-slate-900">
                          ${activeQuestion.hint}
                        </div>
                      `}
                    </div>

                    <!-- Common Trap Warning -->
                    <div className="rounded-xl border border-amber-500/25 overflow-hidden">
                      <button
                        onClick=${() => setShowTrap((v) => !v)}
                        className="w-full px-3.5 py-2.5 text-left text-xs font-semibold flex items-center justify-between bg-amber-500/10 text-amber-700 dark:text-amber-300 hover:bg-amber-500/15 transition"
                      >
                        <span>⚠️ Cảnh báo bẫy mất điểm thường gặp</span>
                        <span>${showTrap ? '▲' : '▼'}</span>
                      </button>
                      ${showTrap &&
                      html`
                        <div className="p-3.5 text-xs leading-relaxed text-amber-900 dark:text-amber-200 bg-amber-50/40 dark:bg-amber-950/20">
                          ${activeQuestion.trapWarning}
                        </div>
                      `}
                    </div>

                    <!-- Reference Solution -->
                    <div className="rounded-xl border border-emerald-500/25 overflow-hidden">
                      <button
                        onClick=${() => setShowSolution((v) => !v)}
                        className="w-full px-3.5 py-2.5 text-left text-xs font-semibold flex items-center justify-between bg-emerald-500/10 text-emerald-700 dark:text-emerald-300 hover:bg-emerald-500/15 transition"
                      >
                        <span>🔑 Xem đáp án SQL chuẩn tham khảo</span>
                        <span>${showSolution ? '▲' : '▼'}</span>
                      </button>
                      ${showSolution &&
                      html`
                        <div className="p-3.5 space-y-2.5 bg-white dark:bg-slate-900">
                          <pre className="p-3 rounded-lg bg-slate-900 text-slate-100 font-mono text-xs overflow-x-auto leading-relaxed">
                            ${activeQuestion.solutionSql}
                          </pre>
                          <button
                            onClick=${handleApplySolution}
                            className="px-3 py-1.5 rounded-lg bg-emerald-600 hover:bg-emerald-500 text-white text-xs font-medium transition"
                          >
                            Chép đáp án vào khung soạn thảo
                          </button>
                        </div>
                      `}
                    </div>
                  </div>
                </div>
              `}

              ${leftTab === 'schema' && html`<${SchemaViewerTab} schema=${activeSchema} />`}
              ${leftTab === 'data' && html`<${SampleDataTab} schema=${activeSchema} />`}
            </div>
          </div>

          <!-- Horizontal Drag Handle -->
          <div
            onMouseDown=${startHorizontalResize}
            className="resizer-h w-1.5 shrink-0 bg-slate-200 dark:bg-slate-800"
            title="Kéo để thay đổi độ rộng"
          />

          <!-- RIGHT PANEL: SQL Editor (Top) + Output Console (Bottom) -->
          <div ref=${rightPaneRef} className="flex-1 flex flex-col min-w-[300px] h-full overflow-hidden">
            <!-- Editor Toolbar -->
            <div className="h-10 shrink-0 px-3 border-b border-slate-200 dark:border-slate-800 bg-slate-50 dark:bg-slate-900 flex items-center justify-between gap-2">
              <div className="flex items-center gap-2 text-xs">
                <span className="font-mono font-semibold text-slate-700 dark:text-slate-200">
                  SQL Editor
                </span>
                <span className="hidden lg:inline-block text-[11px] text-slate-400">
                  (Hỗ trợ cú pháp SQL Server T-SQL & SQLite)
                </span>
              </div>

              <div className="flex items-center gap-2">
                <button
                  onClick=${handleResetCode}
                  className="px-2.5 py-1 rounded-md text-xs text-slate-600 dark:text-slate-300 hover:bg-slate-200 dark:hover:bg-slate-800 transition"
                  title="Khôi phục code khởi tạo ban đầu"
                >
                  ↺ Reset
                </button>

                <button
                  onClick=${handleRun}
                  disabled=${isBusy}
                  className="px-3 py-1 rounded-md text-xs font-semibold bg-slate-200 dark:bg-slate-800 hover:bg-slate-300 dark:hover:bg-slate-700 text-slate-800 dark:text-slate-100 transition disabled:opacity-50"
                  title="Chạy thử trên dữ liệu mẫu (Ctrl + Enter)"
                >
                  ▶ Chạy thử
                </button>

                <button
                  onClick=${handleSubmit}
                  disabled=${isBusy}
                  className="px-3.5 py-1 rounded-md text-xs font-semibold bg-blue-600 hover:bg-blue-500 text-white shadow-sm transition disabled:opacity-50"
                  title="Nộp bài & chấm tự động trên bộ Test Cases (Ctrl + Shift + Enter)"
                >
                  ✓ Nộp bài
                </button>
              </div>
            </div>

            <!-- Top: Monaco SQL Editor -->
            <div style=${{ height: `${editorHeightPct}%` }} className="w-full min-h-[120px]">
              <${MonacoSqlEditor}
                value=${code}
                onChange=${handleCodeChange}
                onRun=${handleRun}
                onSubmit=${handleSubmit}
                theme=${theme}
                schema=${activeSchema}
              />
            </div>

            <!-- Vertical Drag Handle -->
            <div
              onMouseDown=${startVerticalResize}
              className="resizer-v h-1.5 shrink-0 bg-slate-200 dark:bg-slate-800"
              title="Kéo để thay đổi chiều cao khung kết quả"
            />

            <!-- Bottom: Output & Grading Console -->
            <div className="flex-1 min-h-[120px] bg-white dark:bg-slate-950 overflow-hidden">
              <${OutputConsole}
                mode=${consoleMode}
                runOutput=${runOutput}
                gradeReport=${gradeReport}
                isBusy=${isBusy}
                onNextQuestion=${handleNextQuestion}
              />
            </div>
          </div>
        </div>
      </div>

      <!-- 9-Category Overview Modal -->
      ${showOverviewModal &&
      html`
        <div
          onClick=${() => setShowOverviewModal(false)}
          className="fixed inset-0 z-50 bg-black/60 backdrop-blur-sm flex items-center justify-center p-4"
        >
          <div
            onClick=${(e) => e.stopPropagation()}
            className="w-full max-w-4xl max-h-[85vh] rounded-2xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 shadow-2xl flex flex-col overflow-hidden"
          >
            <div className="px-5 py-4 border-b border-slate-200 dark:border-slate-800 flex items-center justify-between">
              <div>
                <h2 className="text-base font-bold">Bản đồ 9 Dạng câu hỏi SQL trong Đề thi CSDL UIT (2022–2026)</h2>
                <p className="text-xs text-slate-500 dark:text-slate-400 mt-0.5">
                  Chọn một dạng bất kỳ để lọc và luyện tập chuyên sâu theo chuyên đề
                </p>
              </div>
              <div className="flex items-center gap-2">
                ${!confirmResetAll
                  ? html`
                      <button
                        onClick=${() => setConfirmResetAll(true)}
                        className="px-2.5 py-1 rounded-lg text-xs border border-rose-500/30 text-rose-500 hover:bg-rose-500/10 transition"
                      >
                        🗑️ Xóa toàn bộ tiến độ
                      </button>
                    `
                  : html`
                      <button
                        onClick=${() => {
                          setProgress({});
                          saveProgress({});
                          setConfirmResetAll(false);
                        }}
                        className="px-2.5 py-1 rounded-lg text-xs font-semibold bg-rose-600 text-white hover:bg-rose-500 transition"
                      >
                        Xác nhận xóa hết?
                      </button>
                      <button
                        onClick=${() => setConfirmResetAll(false)}
                        className="px-2 py-1 rounded-lg text-xs text-slate-400 hover:text-slate-200"
                      >
                        Hủy
                      </button>
                    `}
                <button
                  onClick=${() => {
                    setConfirmResetAll(false);
                    setShowOverviewModal(false);
                  }}
                  className="p-1.5 rounded-lg hover:bg-slate-100 dark:hover:bg-slate-800 text-slate-400"
                >
                  ✕
                </button>
              </div>
            </div>

            <div className="p-5 overflow-y-auto grid grid-cols-1 md:grid-cols-3 gap-3.5">
              ${SQL_CATEGORIES.map((cat) => {
                const catQs = QUESTIONS.filter((q) => q.categoryId === cat.id);
                const solved = catQs.filter((q) => progress[q.id]?.status === 'solved').length;
                const pct = catQs.length ? Math.round((solved / catQs.length) * 100) : 0;
                return html`
                  <button
                    key=${cat.id}
                    onClick=${() => {
                      setSelectedCategory(cat.id);
                      if (catQs.length > 0) setActiveQuestionId(catQs[0].id);
                      setSidebarOpen(true);
                      setShowOverviewModal(false);
                    }}
                    className="text-left p-4 rounded-xl border border-slate-200 dark:border-slate-800 hover:border-blue-500 dark:hover:border-blue-500 bg-slate-50/60 dark:bg-slate-800/40 transition flex flex-col justify-between gap-3"
                  >
                    <div>
                      <div className="text-[10px] font-semibold uppercase tracking-wider text-blue-500 mb-1">
                        ${cat.order <= 3 ? 'Thực hành (Cài đặt & RBTV)' : 'Thực hành & Cuối kỳ (SELECT)'}
                      </div>
                      <div className="font-bold text-xs text-slate-900 dark:text-white mb-1">
                        ${cat.shortTitle}
                      </div>
                      <p className="text-[11px] text-slate-500 dark:text-slate-400 leading-relaxed">
                        ${cat.description}
                      </p>
                    </div>

                    <div>
                      <div className="flex justify-between text-[11px] font-mono mb-1">
                        <span className="text-slate-500">${solved}/${catQs.length} câu</span>
                        <span className="font-semibold text-emerald-500">${pct}%</span>
                      </div>
                      <div className="w-full h-1.5 rounded-full bg-slate-200 dark:bg-slate-700 overflow-hidden">
                        <div
                          className="h-full bg-emerald-500 transition-all"
                          style=${{ width: `${pct}%` }}
                        />
                      </div>
                    </div>
                  </button>
                `;
              })}
            </div>
          </div>
        </div>
      `}
    </div>
  `;
}
