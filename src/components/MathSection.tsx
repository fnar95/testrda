import { useMemo, useState } from 'react';
import {
  CheckCircle2,
  Eye,
  EyeOff,
  Info,
  Printer,
  RotateCcw,
  Search,
  Timer,
} from 'lucide-react';
import { MATH_EXAMS_DATA } from '../data/mathData';

interface MathSectionProps {
  answers: Record<string, string>;
  onSelectAnswer: (qId: string, val: string) => void;
  onResetAnswers: () => void;
  onNotify: (msg: string, tone?: 'success' | 'info' | 'error') => void;
}

export function MathSection({
  answers,
  onSelectAnswer,
  onResetAnswers,
  onNotify,
}: MathSectionProps) {
  const [activeRegion, setActiveRegion] = useState<string>('all');
  const [searchQuery, setSearchQuery] = useState<string>('');
  const [showAnswers, setShowAnswers] = useState<boolean>(false);
  const [quizMode, setQuizMode] = useState<boolean>(false);
  const [printOnlyId, setPrintOnlyId] = useState<string | null>(null);

  const filteredExams = useMemo(() => {
    const q = searchQuery.trim().toLowerCase();
    return MATH_EXAMS_DATA.filter((exam) => {
      const matchesRegion = activeRegion === 'all' || exam.id === activeRegion;
      if (!matchesRegion) return false;
      if (!q) return true;
      const inMeta = (exam.region + ' ' + exam.title + ' ' + exam.notes)
        .toLowerCase()
        .includes(q);
      const inQuestions = exam.questions.some(
        (item) =>
          item.prompt.toLowerCase().includes(q) ||
          item.answer.toLowerCase().includes(q) ||
          (item.options && item.options.some((o) => o.toLowerCase().includes(q)))
      );
      return inMeta || inQuestions;
    });
  }, [activeRegion, searchQuery]);

  const totalQuestions = MATH_EXAMS_DATA.reduce(
    (sum, e) => sum + e.questions.length,
    0
  );

  const filteredQuestions = filteredExams.flatMap((e) => e.questions);
  const correctInScope = filteredQuestions.filter(
    (q) => answers[q.id] === q.answer
  ).length;
  const pctInScope =
    filteredQuestions.length > 0
      ? Math.round((correctInScope / filteredQuestions.length) * 100)
      : 0;

  const activeExamObj = MATH_EXAMS_DATA.find((e) => e.id === activeRegion);
  const printTargetObj = printOnlyId
    ? MATH_EXAMS_DATA.find((e) => e.id === printOnlyId)
    : activeExamObj;

  const handlePrintSingle = (examId: string) => {
    setPrintOnlyId(examId);
    setTimeout(() => {
      window.print();
      setTimeout(() => setPrintOnlyId(null), 300);
    }, 50);
  };

  const handleChoice = (qId: string, val: string) => {
    if (!quizMode) setQuizMode(true);
    onSelectAnswer(qId, val);
  };

  return (
    <div className="panel-enter space-y-6">
      {/* Print-only Header */}
      <div className="print-only border-b-2 border-[#047857] pb-3 mb-4">
        <div className="flex items-center justify-between text-sm">
          <div>
            <strong className="text-[#065f46] text-base">
              تجميعات الاختبارات المركزية — رياضيات ثالث متوسط (ف١ - ١٤٤٧هـ)
            </strong>
            <div className="text-slate-600 text-xs">
              إعداد وتصميم: المعلم رضا القطان
            </div>
          </div>
          <div className="text-left text-slate-600 text-xs">
            {printTargetObj ? printTargetObj.title : 'جميع المناطق التعليمية'}
          </div>
        </div>
      </div>

      {/* Subject Header & Controls */}
      <section className="no-print rounded-xl bg-white dark:bg-[#111c1a] border border-[#dce4e1] dark:border-[#213430] p-5 sm:p-6 space-y-4">
        <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-4">
          <div>
            <p className="text-xs font-semibold text-[#047857] dark:text-[#34d399] mb-1">
              الصف الثالث المتوسط · الفصل الأول ١٤٤٧هـ · 10 مناطق تعليمية · {totalQuestions} سؤال تفاعلي
            </p>
            <h1 className="text-xl sm:text-2xl font-extrabold text-[#102420] dark:text-[#eaf1ef]">
              تجميعات الاختبارات المركزية — الرياضيات
            </h1>
          </div>

          <div className="flex flex-wrap items-center gap-2">
            <button
              type="button"
              onClick={() => {
                const next = !showAnswers;
                setShowAnswers(next);
                onNotify(
                  next ? 'تم إظهار نماذج الإجابة' : 'تم إخفاء نماذج الإجابة',
                  'info'
                );
              }}
              className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-lg border border-[#dce4e1] dark:border-[#213430] text-[#102420] dark:text-[#eaf1ef] hover:bg-[#eef2f0] dark:hover:bg-[#182724] text-xs font-bold transition-colors cursor-pointer whitespace-nowrap shrink-0"
            >
              {showAnswers ? (
                <EyeOff className="w-4 h-4" />
              ) : (
                <Eye className="w-4 h-4" />
              )}
              <span>{showAnswers ? 'إخفاء النماذج' : 'إظهار النماذج'}</span>
            </button>

            <button
              type="button"
              onClick={() => {
                const next = !quizMode;
                setQuizMode(next);
                onNotify(
                  next
                    ? 'تم تفعيل وضع الاختبار التفاعلي'
                    : 'تم إنهاء وضع الاختبار',
                  'info'
                );
              }}
              className={`inline-flex items-center gap-1.5 px-3.5 py-2 rounded-lg text-xs font-bold transition-colors cursor-pointer whitespace-nowrap shrink-0 ${
                quizMode
                  ? 'bg-[#b7791f] text-white'
                  : 'bg-[#eef7f5] dark:bg-[#162925] text-[#047857] dark:text-[#34d399] border border-[#b9ddd7] dark:border-[#244a43]'
              }`}
            >
              <Timer className="w-4 h-4" />
              <span>
                {quizMode ? 'إنهاء وضع الاختبار' : 'وضع الاختبار التفاعلي'}
              </span>
            </button>

            <button
              type="button"
              onClick={() => window.print()}
              className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-lg bg-[#047857] hover:bg-[#065f46] text-white text-xs font-bold transition-colors cursor-pointer whitespace-nowrap shrink-0"
            >
              <Printer className="w-4 h-4" />
              <span>طباعة</span>
            </button>
          </div>
        </div>

        {/* Review Notice */}
        <div className="flex items-start gap-2.5 rounded-lg bg-amber-50/80 dark:bg-amber-950/25 border border-amber-200 dark:border-amber-800/60 p-3.5 text-xs text-amber-950 dark:text-amber-200 leading-relaxed">
          <Info className="w-4 h-4 text-amber-700 dark:text-amber-400 shrink-0 mt-0.5" />
          <span>
            <strong>ملاحظة مراجعة:</strong> تم تنظيم الأسئلة والنماذج المستخرجة من ملف التجميعات (٥٩ صفحة). نظراً لوجود بعض الرسوم البيانية والمعادلات الممسوحة ضوئياً في الملف الأصلي، يُنصح بمراجعة سريعة للرموز والتمثيلات البيانية عند الطباعة أو التدريب.
          </span>
        </div>

        {/* Search & Reset */}
        <div className="flex flex-col sm:flex-row gap-3">
          <div className="relative flex-1">
            <Search className="w-4 h-4 text-[#4b615c] dark:text-[#9eb3ae] absolute right-3.5 top-3" />
            <input
              type="search"
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              placeholder="ابحث عن سؤال، مفهوم (مثل: المتطابقة، الميل، المتباينة، نظام معادلات)، أو منطقة..."
              className="w-full rounded-lg border border-[#dce4e1] dark:border-[#213430] bg-[#f8faf9] dark:bg-[#0e1816] py-2.5 pr-10 pl-4 text-sm focus:outline-none focus:ring-2 focus:ring-[#047857]"
            />
          </div>
          <button
            type="button"
            onClick={() => {
              onResetAnswers();
              onNotify('تمت إعادة ضبط إجابات الطالب', 'info');
            }}
            className="inline-flex items-center justify-center gap-1.5 px-4 py-2.5 rounded-lg border border-rose-300 dark:border-rose-800 text-rose-700 dark:text-rose-300 hover:bg-rose-50 dark:hover:bg-rose-950/40 text-xs font-bold transition-colors cursor-pointer whitespace-nowrap shrink-0"
          >
            <RotateCcw className="w-3.5 h-3.5" />
            <span>إعادة ضبط الإجابات</span>
          </button>
        </div>

        {/* Region Tabs */}
        <div className="flex items-center gap-1.5 overflow-x-auto no-scrollbar pb-1">
          {[
            { id: 'all', label: 'عرض الكل' },
            ...MATH_EXAMS_DATA.map((d) => ({ id: d.id, label: d.region })),
          ].map((tab) => {
            const active = activeRegion === tab.id;
            return (
              <button
                key={tab.id}
                type="button"
                onClick={() => setActiveRegion(tab.id)}
                className={`px-3.5 py-1.5 rounded-lg text-xs font-bold whitespace-nowrap shrink-0 transition-colors cursor-pointer ${
                  active
                    ? 'bg-[#047857] text-white'
                    : 'bg-[#f5f7f6] dark:bg-[#162421] text-[#334843] dark:text-[#c7d6d2] hover:bg-[#e4ebe8] dark:hover:bg-[#213430]'
                }`}
              >
                {tab.label}
              </button>
            );
          })}
        </div>
      </section>

      {/* Score Banner in Quiz Mode */}
      {quizMode && (
        <section className="no-print rounded-xl bg-[#064e3b] text-white p-5 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
          <div>
            <h2 className="text-base font-extrabold text-amber-300">
              نتيجة الاختبار التفاعلي
            </h2>
            <p className="text-xs text-emerald-100 mt-0.5">
              يتم حفظ إجاباتك تلقائياً داخل متصفحك.
            </p>
          </div>
          <div className="flex items-center gap-6 tabular-nums">
            <div className="text-center">
              <div className="text-xs text-emerald-200">الدرجة المحققة</div>
              <div className="text-xl font-extrabold text-amber-300">
                {correctInScope} / {filteredQuestions.length}
              </div>
            </div>
            <div className="text-center">
              <div className="text-xs text-emerald-200">النسبة</div>
              <div className="text-xl font-extrabold">{pctInScope}%</div>
            </div>
          </div>
        </section>
      )}

      {/* Exams List */}
      {filteredExams.length === 0 ? (
        <div className="rounded-xl border border-dashed border-[#dce4e1] dark:border-[#213430] bg-white dark:bg-[#111c1a] p-12 text-center space-y-3">
          <p className="text-sm font-bold text-[#334843] dark:text-[#c7d6d2]">
            لا توجد اختبارات أو أسئلة مطابقة لبحثك الحالي.
          </p>
          <button
            type="button"
            onClick={() => {
              setSearchQuery('');
              setActiveRegion('all');
            }}
            className="px-4 py-2 rounded-lg bg-[#047857] text-white text-xs font-bold cursor-pointer hover:bg-[#065f46]"
          >
            عرض جميع المناطق
          </button>
        </div>
      ) : (
        <div className="space-y-5">
          {filteredExams.map((exam) => {
            const hiddenInPrint =
              printOnlyId !== null && printOnlyId !== exam.id;
            return (
              <article
                key={exam.id}
                className={`print-avoid-break rounded-xl bg-white dark:bg-[#111c1a] border border-[#dce4e1] dark:border-[#213430] p-5 sm:p-6 ${
                  hiddenInPrint ? 'print-hidden' : ''
                }`}
              >
                <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 pb-4 border-b border-[#eef2f0] dark:border-[#1c2e2a]">
                  <div>
                    <div className="flex flex-wrap items-baseline gap-2">
                      <span className="text-xs font-extrabold text-[#047857] dark:text-[#34d399]">
                        {exam.region} ·
                      </span>
                      <h2 className="text-base sm:text-lg font-extrabold text-[#102420] dark:text-[#eaf1ef]">
                        {exam.title}
                      </h2>
                    </div>
                    <p className="text-xs text-[#4b615c] dark:text-[#9eb3ae] mt-1 tabular-nums">
                      {exam.pages} · الزمن: {exam.duration} · الدرجة:{' '}
                      {exam.totalScore} · {exam.notes}
                    </p>
                  </div>

                  <button
                    type="button"
                    onClick={() => handlePrintSingle(exam.id)}
                    className="no-print inline-flex items-center gap-1.5 self-start sm:self-center px-3 py-1.5 rounded-lg border border-[#dce4e1] dark:border-[#213430] text-[#047857] dark:text-[#34d399] hover:bg-[#eef7f5] dark:hover:bg-[#162925] text-xs font-bold transition-colors cursor-pointer whitespace-nowrap shrink-0"
                  >
                    <Printer className="w-3.5 h-3.5" />
                    <span>طباعة الاختبار</span>
                  </button>
                </div>

                <div className="divide-y divide-[#eef2f0] dark:divide-[#1c2e2a] mt-2">
                  {exam.questions.map((q, idx) => {
                    const selected = answers[q.id] || '';
                    const isAnswered = Boolean(selected);
                    const isCorrect = selected === q.answer;
                    const choices =
                      q.type === 'mcq' ? q.options || [] : ['صح', 'خطأ'];

                    return (
                      <div key={q.id} className="py-4 first:pt-3 last:pb-0">
                        <div className="flex items-start justify-between gap-2">
                          <p className="font-bold text-sm sm:text-base text-[#102420] dark:text-[#eaf1ef]">
                            <span className="text-[#047857] dark:text-[#34d399] ml-1.5 tabular-nums">
                              {idx + 1}.
                            </span>
                            {q.prompt}
                          </p>
                          {quizMode && isAnswered && (
                            <span
                              className={`text-xs font-bold shrink-0 ${
                                isCorrect
                                  ? 'text-emerald-700 dark:text-emerald-400'
                                  : 'text-rose-700 dark:text-rose-400'
                              }`}
                            >
                              {isCorrect ? 'إجابة صحيحة' : 'تحتاج مراجعة'}
                            </span>
                          )}
                        </div>

                        <div
                          className={`mt-3 ${
                            q.type === 'mcq'
                              ? 'grid grid-cols-1 sm:grid-cols-2 gap-2'
                              : 'flex items-center gap-2'
                          }`}
                        >
                          {choices.map((opt) => {
                            const isSelected = selected === opt;
                            let cls =
                              'border-[#dce4e1] dark:border-[#213430] bg-[#f8faf9] dark:bg-[#15221f] text-[#223531] dark:text-[#dce7e4] hover:border-[#047857]';
                            if (quizMode && isSelected) {
                              cls = isCorrect
                                ? 'border-emerald-600 bg-emerald-50 dark:bg-emerald-950/50 text-emerald-900 dark:text-emerald-200 font-bold'
                                : 'border-rose-500 bg-rose-50 dark:bg-rose-950/50 text-rose-900 dark:text-rose-200 font-bold';
                            } else if (showAnswers && opt === q.answer) {
                              cls =
                                'border-emerald-600 bg-emerald-50 dark:bg-emerald-950/50 text-emerald-900 dark:text-emerald-200 font-bold';
                            }

                            return (
                              <button
                                key={opt}
                                type="button"
                                onClick={() => handleChoice(q.id, opt)}
                                className={`text-right rounded-lg border text-xs sm:text-sm transition-colors cursor-pointer flex items-center justify-between gap-2 ${
                                  q.type === 'mcq'
                                    ? 'px-3.5 py-2.5'
                                    : 'px-5 py-2 font-bold'
                                } ${cls}`}
                              >
                                <span>{opt}</span>
                                {showAnswers && opt === q.answer && (
                                  <CheckCircle2 className="w-4 h-4 text-emerald-600 dark:text-emerald-400 shrink-0" />
                                )}
                              </button>
                            );
                          })}
                        </div>

                        {showAnswers && (
                          <div className="mt-3 rounded-lg bg-[#eef7f5] dark:bg-[#142622] border border-[#b9ddd7] dark:border-[#244a43] p-3 text-xs sm:text-sm text-[#064e3b] dark:text-[#a7f3d0]">
                            <strong>الإجابة النموذجية:</strong> {q.answer} —{' '}
                            <span className="text-[#334843] dark:text-[#c7d6d2]">
                              {q.modelNote}
                            </span>
                          </div>
                        )}
                      </div>
                    );
                  })}
                </div>
              </article>
            );
          })}
        </div>
      )}
    </div>
  );
}
