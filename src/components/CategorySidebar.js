import { html, useMemo } from '../utils/html.js';
import { SQL_CATEGORIES, SCHEMAS } from '../data/schemas/index.js';

const DIFF_STYLES = {
  'Cơ bản': 'text-emerald-600 dark:text-emerald-400 bg-emerald-500/10 border-emerald-500/25',
  'Trung bình': 'text-amber-600 dark:text-amber-400 bg-amber-500/10 border-amber-500/25',
  'Nâng cao': 'text-rose-600 dark:text-rose-400 bg-rose-500/10 border-rose-500/25',
};

export function CategorySidebar({
  questions,
  progress,
  activeQuestionId,
  onSelectQuestion,
  selectedCategory,
  onSelectCategory,
  selectedSchema,
  onSelectSchema,
  selectedDifficulty,
  onSelectDifficulty,
  selectedStatus,
  onSelectStatus,
  searchQuery,
  onSearchChange,
}) {
  // Compute solved counts per category
  const categoryStats = useMemo(() => {
    const map = {};
    for (const cat of SQL_CATEGORIES) {
      map[cat.id] = { total: 0, solved: 0 };
    }
    for (const q of questions) {
      if (!map[q.categoryId]) map[q.categoryId] = { total: 0, solved: 0 };
      map[q.categoryId].total++;
      if (progress[q.id]?.status === 'solved') {
        map[q.categoryId].solved++;
      }
    }
    return map;
  }, [questions, progress]);

  // Filter questions
  const filteredQuestions = useMemo(() => {
    const kw = searchQuery.trim().toLowerCase();
    return questions.filter((q) => {
      if (selectedCategory !== 'ALL' && q.categoryId !== selectedCategory) return false;
      if (selectedSchema !== 'ALL' && q.schemaId !== selectedSchema) return false;
      if (selectedDifficulty !== 'ALL' && q.difficulty !== selectedDifficulty) return false;
      const st = progress[q.id]?.status || 'todo';
      if (selectedStatus !== 'ALL' && st !== selectedStatus) return false;
      if (kw) {
        const hay = `${q.code} ${q.title} ${q.prompt} ${q.examSource} ${q.schemaId}`.toLowerCase();
        if (!hay.includes(kw)) return false;
      }
      return true;
    });
  }, [questions, progress, selectedCategory, selectedSchema, selectedDifficulty, selectedStatus, searchQuery]);

  // Group categories into Nhóm A and Nhóm B
  const groupACats = SQL_CATEGORIES.filter((c) => c.order <= 3);
  const groupBCats = SQL_CATEGORIES.filter((c) => c.order >= 4);

  const totalSolved = useMemo(
    () => questions.filter((q) => progress[q.id]?.status === 'solved').length,
    [questions, progress]
  );

  return html`
    <aside className="w-80 shrink-0 h-full flex flex-col border-r border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900/95 select-none">
      <!-- Overall Mastery Header -->
      <div className="p-3.5 border-b border-slate-200 dark:border-slate-800">
        <div className="flex items-center justify-between text-xs font-semibold mb-1.5">
          <span className="text-slate-600 dark:text-slate-300">Tiến độ hoàn thành</span>
          <span className="text-blue-600 dark:text-blue-400 font-mono">
            ${totalSolved} / ${questions.length} câu (${Math.round((totalSolved / questions.length) * 100)}%)
          </span>
        </div>
        <div className="w-full h-2 rounded-full bg-slate-200 dark:bg-slate-800 overflow-hidden">
          <div
            className="h-full bg-gradient-to-r from-blue-500 to-emerald-500 transition-all duration-300"
            style=${{ width: `${(totalSolved / questions.length) * 100}%` }}
          />
        </div>
      </div>

      <!-- Category Chips List (9 SQL Archetypes) -->
      <div className="p-2.5 border-b border-slate-200 dark:border-slate-800 max-h-60 overflow-y-auto space-y-2">
        <button
          onClick=${() => onSelectCategory('ALL')}
          className=${`w-full flex items-center justify-between px-2.5 py-1.5 rounded-lg text-xs font-medium transition ${
            selectedCategory === 'ALL'
              ? 'bg-blue-600 text-white shadow-sm'
              : 'text-slate-700 dark:text-slate-300 hover:bg-slate-100 dark:hover:bg-slate-800'
          }`}
        >
          <span>Tất cả 9 dạng câu SQL</span>
          <span className="font-mono text-[11px] opacity-85">${totalSolved}/${questions.length}</span>
        </button>

        <div>
          <div className="px-2 py-0.5 text-[10px] font-bold uppercase tracking-wider text-slate-400 dark:text-slate-500">
            Nhóm A • Cài đặt & RBTV (Thực hành)
          </div>
          <div className="mt-1 space-y-0.5">
            ${groupACats.map((cat) => {
              const st = categoryStats[cat.id] || { solved: 0, total: 0 };
              const active = selectedCategory === cat.id;
              return html`
                <button
                  key=${cat.id}
                  onClick=${() => onSelectCategory(cat.id)}
                  className=${`w-full flex items-center justify-between px-2.5 py-1.5 rounded-md text-xs transition ${
                    active
                      ? 'bg-blue-600 text-white font-medium'
                      : 'text-slate-700 dark:text-slate-300 hover:bg-slate-100 dark:hover:bg-slate-800/80'
                  }`}
                >
                  <span className="truncate pr-2">${cat.shortTitle}</span>
                  <span
                    className=${`font-mono text-[11px] shrink-0 ${
                      active
                        ? 'text-blue-100'
                        : st.solved === st.total && st.total > 0
                        ? 'text-emerald-500 font-semibold'
                        : 'text-slate-400'
                    }`}
                  >
                    ${st.solved}/${st.total}
                  </span>
                </button>
              `;
            })}
          </div>
        </div>

        <div>
          <div className="px-2 py-0.5 text-[10px] font-bold uppercase tracking-wider text-slate-400 dark:text-slate-500">
            Nhóm B • Truy vấn SELECT (TH & Cuối kỳ)
          </div>
          <div className="mt-1 space-y-0.5">
            ${groupBCats.map((cat) => {
              const st = categoryStats[cat.id] || { solved: 0, total: 0 };
              const active = selectedCategory === cat.id;
              return html`
                <button
                  key=${cat.id}
                  onClick=${() => onSelectCategory(cat.id)}
                  className=${`w-full flex items-center justify-between px-2.5 py-1.5 rounded-md text-xs transition ${
                    active
                      ? 'bg-blue-600 text-white font-medium'
                      : 'text-slate-700 dark:text-slate-300 hover:bg-slate-100 dark:hover:bg-slate-800/80'
                  }`}
                >
                  <span className="truncate pr-2">${cat.shortTitle}</span>
                  <span
                    className=${`font-mono text-[11px] shrink-0 ${
                      active
                        ? 'text-blue-100'
                        : st.solved === st.total && st.total > 0
                        ? 'text-emerald-500 font-semibold'
                        : 'text-slate-400'
                    }`}
                  >
                    ${st.solved}/${st.total}
                  </span>
                </button>
              `;
            })}
          </div>
        </div>
      </div>

      <!-- Search & Quick Filters -->
      <div className="p-2.5 border-b border-slate-200 dark:border-slate-800 space-y-2 bg-slate-50/70 dark:bg-slate-900/50">
        <div className="relative">
          <input
            type="text"
            value=${searchQuery}
            onChange=${(e) => onSearchChange(e.target.value)}
            placeholder="Tìm mã đề (VD: 101, CK25), từ khóa..."
            className="w-full pl-3 pr-7 py-1.5 text-xs rounded-lg border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-800 text-slate-800 dark:text-slate-100 placeholder-slate-400 focus:outline-none focus:border-blue-500"
          />
          ${searchQuery &&
          html`
            <button
              onClick=${() => onSearchChange('')}
              className="absolute right-2 top-1.5 text-slate-400 hover:text-slate-200 text-xs"
              title="Xóa tìm kiếm"
            >
              ✕
            </button>
          `}
        </div>

        <div className="grid grid-cols-3 gap-1.5">
          <select
            value=${selectedSchema}
            onChange=${(e) => onSelectSchema(e.target.value)}
            className="text-[11px] px-1.5 py-1 rounded border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-800 text-slate-700 dark:text-slate-200 focus:outline-none"
            title="Lọc theo Lược đồ CSDL"
          >
            <option value="ALL">Mọi CSDL</option>
            ${SCHEMAS.map((s) => html`<option key=${s.id} value=${s.id}>${s.id}</option>`)}
          </select>

          <select
            value=${selectedDifficulty}
            onChange=${(e) => onSelectDifficulty(e.target.value)}
            className="text-[11px] px-1.5 py-1 rounded border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-800 text-slate-700 dark:text-slate-200 focus:outline-none"
            title="Lọc theo Độ khó"
          >
            <option value="ALL">Mọi độ khó</option>
            <option value="Cơ bản">Cơ bản</option>
            <option value="Trung bình">Trung bình</option>
            <option value="Nâng cao">Nâng cao</option>
          </select>

          <select
            value=${selectedStatus}
            onChange=${(e) => onSelectStatus(e.target.value)}
            className="text-[11px] px-1.5 py-1 rounded border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-800 text-slate-700 dark:text-slate-200 focus:outline-none"
            title="Lọc theo Trạng thái"
          >
            <option value="ALL">Tất cả (${filteredQuestions.length})</option>
            <option value="solved">Đã giải</option>
            <option value="attempted">Đang làm</option>
            <option value="todo">Chưa làm</option>
          </select>
        </div>
      </div>

      <!-- Filtered Question List -->
      <div className="flex-1 overflow-y-auto divide-y divide-slate-100 dark:divide-slate-800/70">
        ${filteredQuestions.length === 0
          ? html`
              <div className="p-6 text-center text-xs text-slate-400">
                Không tìm thấy câu hỏi nào khớp với bộ lọc hiện tại.
              </div>
            `
          : filteredQuestions.map((q) => {
              const st = progress[q.id]?.status || 'todo';
              const isSelected = q.id === activeQuestionId;
              return html`
                <button
                  key=${q.id}
                  onClick=${() => onSelectQuestion(q.id)}
                  className=${`w-full text-left px-3 py-2.5 transition flex items-start gap-2.5 ${
                    isSelected
                      ? 'bg-blue-50 dark:bg-blue-500/15 border-l-2 border-l-blue-500'
                      : 'hover:bg-slate-50 dark:hover:bg-slate-800/50'
                  }`}
                >
                  <!-- Status Icon -->
                  <span className="mt-0.5 shrink-0 text-sm">
                    ${st === 'solved'
                      ? html`<span className="text-emerald-500 font-bold" title="Đã hoàn thành">✓</span>`
                      : st === 'attempted'
                      ? html`<span className="text-amber-500 font-bold" title="Đang làm dở">●</span>`
                      : html`<span className="text-slate-300 dark:text-slate-600" title="Chưa làm">○</span>`}
                  </span>

                  <div className="min-w-0 flex-1">
                    <div className="flex items-center gap-1.5 mb-0.5 flex-wrap">
                      <span className="font-mono text-[10px] px-1.5 py-0.5 rounded bg-slate-200/80 dark:bg-slate-800 text-slate-700 dark:text-slate-300 font-semibold">
                        ${q.code}
                      </span>
                      <span className="font-mono text-[10px] px-1.5 py-0.5 rounded bg-blue-500/10 text-blue-600 dark:text-blue-400">
                        ${q.schemaId}
                      </span>
                      <span className=${`text-[10px] px-1.5 py-0.5 rounded border ${DIFF_STYLES[q.difficulty] || ''}`}>
                        ${q.difficulty}
                      </span>
                    </div>
                    <div
                      className=${`text-xs leading-snug line-clamp-2 ${
                        isSelected
                          ? 'font-semibold text-blue-700 dark:text-blue-300'
                          : 'text-slate-700 dark:text-slate-200'
                      }`}
                    >
                      ${q.title}
                    </div>
                  </div>
                </button>
              `;
            })}
      </div>
    </aside>
  `;
}
