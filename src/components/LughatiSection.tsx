import { useMemo, useState } from 'react';
import {
  Check,
  Eye,
  EyeOff,
  PenLine,
  Printer,
  RotateCcw,
  Search,
} from 'lucide-react';
import { LUGHATI_EXAMS_DATA } from '../data/lughatiData';

interface LughatiSectionProps {
  answers: Record<string, number | boolean>;
  onSelectAnswer: (key: string, val: number | boolean) => void;
  onResetExamAnswers: (examId: string) => void;
  onNotify: (msg: string, tone?: 'success' | 'info' | 'error') => void;
}

export function LughatiSection({
  answers,
  onSelectAnswer,
  onResetExamAnswers,
  onNotify,
}: LughatiSectionProps) {
  const [currentExamId, setCurrentExamId] = useState<string>(
    LUGHATI_EXAMS_DATA[0].id
  );
  const [searchQuery, setSearchQuery] = useState<string>('');
  const [showAnswers, setShowAnswers] = useState<boolean>(true);
  const [interactiveMode, setInteractiveMode] = useState<boolean>(false);

  const filteredExams = useMemo(() => {
    const q = searchQuery.trim().toLowerCase();
    if (!q) return LUGHATI_EXAMS_DATA;
    return LUGHATI_EXAMS_DATA.filter((exam) =>
      JSON.stringify(exam).toLowerCase().includes(q)
    );
  }, [searchQuery]);

  const activeExam =
    filteredExams.find((e) => e.id === currentExamId) ||
    filteredExams[0] ||
    null;

  const stats = useMemo(() => {
    if (!activeExam) return { total: 0, correct: 0 };
    let total = 0;
    let correct = 0;
    activeExam.sections.forEach((sec, sIdx) => {
      (sec.mcq || []).forEach((item, qIdx) => {
        total++;
        const key = `${activeExam.id}_s${sIdx}_mcq_${qIdx}`;
        if (answers[key] === item.answer) correct++;
      });
      (sec.tf || []).forEach((item, tIdx) => {
        total++;
        const key = `${activeExam.id}_s${sIdx}_tf_${tIdx}`;
        if (answers[key] === item.answer) correct++;
      });
    });
    return { total, correct };
  }, [activeExam, answers]);

  return (
    <div className="panel-enter space-y-6">
      {/* Official Print Header */}
      <div className="print-only border-b-2 border-[#155e75] pb-3 mb-4">
        <div className="flex justify-between items-center text-sm font-bold">
          <div>
            <p>المملكة العربية السعودية — وزارة التعليم</p>
            <p>المادة: لغتي الخالدة · الصف: الثالث المتوسط · الفصل الأول ١٤٤٧هـ</p>
          </div>
          <div className="text-left">
            <p>إعداد وتصميم: المعلم رضا القطان</p>
            <p className="font-normal text-xs">{activeExam?.title}</p>
          </div>
        </div>
      </div>

      {/* Subject Header & Controls */}
      <section className="no-print rounded-xl bg-white dark:bg-[#111c1a] border border-[#dce4e1] dark:border-[#213430] p-5 sm:p-6 space-y-4">
        <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-4">
          <div>
            <p className="text-xs font-semibold text-[#155e75] dark:text-[#67e8f9] mb-1">
              الصف الثالث المتوسط · الفصل الأول ١٤٤٧هـ · {filteredExams.length}{' '}
              {filteredExams.length === 1 ? 'نموذج' : 'نماذج'}
            </p>
            <h1 className="text-xl sm:text-2xl font-extrabold text-[#102420] dark:text-[#eaf1ef]">
              تجميعات الاختبارات المركزية — لغتي الخالدة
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
              <span>
                {showAnswers ? 'إخفاء نماذج الإجابة' : 'إظهار نماذج الإجابة'}
              </span>
            </button>

            <button
              type="button"
              onClick={() => {
                const next = !interactiveMode;
                setInteractiveMode(next);
                onNotify(
                  next
                    ? 'تم تفعيل وضع التدريب التفاعلي'
                    : 'تم إيقاف وضع التدريب التفاعلي',
                  'info'
                );
              }}
              className={`inline-flex items-center gap-1.5 px-3.5 py-2 rounded-lg text-xs font-bold transition-colors cursor-pointer whitespace-nowrap shrink-0 ${
                interactiveMode
                  ? 'bg-[#b7791f] text-white'
                  : 'bg-[#ecfeff] dark:bg-[#112e36] text-[#155e75] dark:text-[#67e8f9] border border-[#a5f3fc] dark:border-[#1e5563]'
              }`}
            >
              <PenLine className="w-4 h-4" />
              <span>
                {interactiveMode ? 'عرض الأسئلة فقط' : 'وضع التدريب التفاعلي'}
              </span>
            </button>

            <button
              type="button"
              onClick={() => window.print()}
              className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-lg bg-[#155e75] hover:bg-[#0e495c] text-white text-xs font-bold transition-colors cursor-pointer whitespace-nowrap shrink-0"
            >
              <Printer className="w-4 h-4" />
              <span>طباعة النموذج</span>
            </button>
          </div>
        </div>

        {/* Search */}
        <div className="relative">
          <Search className="w-4 h-4 text-[#4b615c] dark:text-[#9eb3ae] absolute right-3.5 top-3" />
          <input
            type="search"
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            placeholder="ابحث بالإدارة التعليمية، أو نص القراءة، أو درس نحوي/إملائي (مثل: المقنع الكندي، الاستثناء، الألف اللينة)..."
            className="w-full rounded-lg border border-[#dce4e1] dark:border-[#213430] bg-[#f8faf9] dark:bg-[#0e1816] py-2.5 pr-10 pl-4 text-sm focus:outline-none focus:ring-2 focus:ring-[#155e75]"
          />
        </div>

        {/* Exam Tabs */}
        <div className="flex items-center gap-1.5 overflow-x-auto no-scrollbar pb-1">
          {filteredExams.length === 0 ? (
            <span className="text-xs text-[#4b615c] dark:text-[#9eb3ae]">
              لا توجد نماذج مطابقة لبحثك.
            </span>
          ) : (
            filteredExams.map((exam) => {
              const active = activeExam?.id === exam.id;
              return (
                <button
                  key={exam.id}
                  type="button"
                  onClick={() => setCurrentExamId(exam.id)}
                  className={`px-3.5 py-1.5 rounded-lg text-xs font-bold whitespace-nowrap shrink-0 transition-colors cursor-pointer ${
                    active
                      ? 'bg-[#155e75] text-white'
                      : 'bg-[#f5f7f6] dark:bg-[#162421] text-[#334843] dark:text-[#c7d6d2] hover:bg-[#e4ebe8] dark:hover:bg-[#213430]'
                  }`}
                >
                  {exam.shortTitle}
                </button>
              );
            })
          )}
        </div>
      </section>

      {!activeExam ? (
        <div className="rounded-xl border border-dashed border-[#dce4e1] dark:border-[#213430] bg-white dark:bg-[#111c1a] p-12 text-center text-sm text-[#4b615c] dark:text-[#9eb3ae]">
          جرّب كلمة بحث أخرى.
        </div>
      ) : (
        <div className="space-y-5">
          {/* Exam Meta Card */}
          <div className="print-avoid-break rounded-xl bg-white dark:bg-[#111c1a] border border-[#dce4e1] dark:border-[#213430] p-5 sm:p-6 flex flex-col md:flex-row md:items-center justify-between gap-4">
            <div>
              <h2 className="text-lg sm:text-xl font-extrabold text-[#102420] dark:text-[#eaf1ef]">
                {activeExam.title}
              </h2>
              <p className="text-xs sm:text-sm text-[#4b615c] dark:text-[#9eb3ae] mt-1">
                {activeExam.subtitle}
              </p>
            </div>
            <div className="text-xs sm:text-sm text-[#334843] dark:text-[#c7d6d2] font-semibold tabular-nums">
              الزمن: {activeExam.duration} · الدرجة: {activeExam.totalScore} ·
              التاريخ: {activeExam.date}
            </div>
          </div>

          {/* Interactive Score Bar */}
          {interactiveMode && (
            <div className="no-print rounded-xl bg-[#155e75] text-white p-5 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
              <div>
                <h3 className="font-extrabold text-base text-amber-300">
                  وضع التدريب التفاعلي مفعّل
                </h3>
                <p className="text-xs text-cyan-100 mt-0.5">
                  اختر إجاباتك في الأسئلة الموضوعية وصح/خطأ لتحصل على تصحيح فوري وحفظ تلقائي.
                </p>
              </div>
              <div className="flex items-center gap-4">
                <div className="text-center tabular-nums">
                  <div className="text-xs text-cyan-100">النتيجة الحالية</div>
                  <div className="text-xl font-extrabold text-amber-300">
                    {stats.correct} / {stats.total}
                  </div>
                </div>
                <button
                  type="button"
                  onClick={() => {
                    onResetExamAnswers(activeExam.id);
                    onNotify('تمت إعادة تعيين إجابات هذا النموذج', 'info');
                  }}
                  className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-lg bg-white/15 hover:bg-white/25 text-xs font-bold transition-colors cursor-pointer whitespace-nowrap shrink-0"
                >
                  <RotateCcw className="w-3.5 h-3.5" />
                  <span>إعادة المحاولة</span>
                </button>
              </div>
            </div>
          )}

          {/* Exam Sections */}
          {activeExam.sections.map((sec, sIdx) => (
            <section
              key={sIdx}
              className="print-avoid-break rounded-xl bg-white dark:bg-[#111c1a] border border-[#dce4e1] dark:border-[#213430] p-5 sm:p-6 space-y-4"
            >
              <div className="flex items-center justify-between gap-2 border-b border-[#eef2f0] dark:border-[#1c2e2a] pb-3">
                <h3 className="text-base sm:text-lg font-extrabold text-[#102420] dark:text-[#eaf1ef]">
                  {sec.heading}
                </h3>
                <span className="text-xs font-bold text-[#155e75] dark:text-[#67e8f9] shrink-0">
                  {sec.score}
                </span>
              </div>

              {sec.passage && (
                <div className="rounded-lg bg-[#f5f7f6] dark:bg-[#162421] p-4 text-sm sm:text-base leading-relaxed text-[#223531] dark:text-[#dce7e4]">
                  <span className="font-extrabold text-[#155e75] dark:text-[#67e8f9] block mb-1">
                    النص / السند:
                  </span>
                  {sec.passage}
                </div>
              )}

              <div className="divide-y divide-[#eef2f0] dark:divide-[#1c2e2a]">
                {(sec.mcq || []).map((item, qIdx) => {
                  const key = `${activeExam.id}_s${sIdx}_mcq_${qIdx}`;
                  const chosen = answers[key];
                  return (
                    <div key={key} className="py-4 first:pt-2 last:pb-0 space-y-2.5">
                      <p className="font-bold text-sm sm:text-base text-[#102420] dark:text-[#eaf1ef]">
                        {qIdx + 1}. {item.q}
                      </p>
                      <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
                        {item.options.map((opt, oIdx) => {
                          const isSelected = chosen === oIdx;
                          const isCorrect = item.answer === oIdx;
                          let cls =
                            'bg-[#f8faf9] dark:bg-[#15221f] border-[#dce4e1] dark:border-[#213430] text-[#223531] dark:text-[#dce7e4] hover:border-[#155e75]';
                          if (interactiveMode && chosen !== undefined) {
                            if (isCorrect) {
                              cls =
                                'bg-emerald-50 dark:bg-emerald-950/50 border-emerald-600 text-emerald-900 dark:text-emerald-200 font-bold';
                            } else if (isSelected) {
                              cls =
                                'bg-rose-50 dark:bg-rose-950/50 border-rose-500 text-rose-900 dark:text-rose-200 font-bold';
                            }
                          } else if (showAnswers && isCorrect) {
                            cls =
                              'bg-emerald-50 dark:bg-emerald-950/50 border-emerald-600 text-emerald-900 dark:text-emerald-200 font-bold';
                          }

                          return (
                            <button
                              key={oIdx}
                              type="button"
                              onClick={() => onSelectAnswer(key, oIdx)}
                              className={`text-right px-3.5 py-2.5 rounded-lg border text-xs sm:text-sm transition-colors cursor-pointer flex items-center justify-between gap-2 ${cls}`}
                            >
                              <span>{opt}</span>
                              {showAnswers && isCorrect && (
                                <Check className="w-4 h-4 text-emerald-600 dark:text-emerald-400 shrink-0" />
                              )}
                            </button>
                          );
                        })}
                      </div>
                    </div>
                  );
                })}

                {(sec.tf || []).map((item, tIdx) => {
                  const key = `${activeExam.id}_s${sIdx}_tf_${tIdx}`;
                  const chosen = answers[key];
                  const btnCls = (val: boolean) => {
                    const isSelected = chosen === val;
                    const isCorrect = item.answer === val;
                    if (interactiveMode && chosen !== undefined) {
                      if (isCorrect)
                        return 'bg-emerald-600 text-white border-emerald-700';
                      if (isSelected)
                        return 'bg-rose-600 text-white border-rose-700';
                    } else if (showAnswers && isCorrect) {
                      return 'bg-emerald-50 dark:bg-emerald-950/50 text-emerald-900 dark:text-emerald-200 border-emerald-600 font-bold';
                    }
                    return 'bg-[#f8faf9] dark:bg-[#15221f] text-[#334843] dark:text-[#c7d6d2] border-[#dce4e1] dark:border-[#213430] hover:border-[#155e75]';
                  };

                  return (
                    <div
                      key={key}
                      className="py-4 first:pt-2 last:pb-0 flex flex-col sm:flex-row sm:items-center justify-between gap-3"
                    >
                      <p className="font-bold text-sm sm:text-base text-[#102420] dark:text-[#eaf1ef]">
                        {tIdx + 1}. {item.q}
                      </p>
                      <div className="flex items-center gap-2 shrink-0">
                        <button
                          type="button"
                          onClick={() => onSelectAnswer(key, true)}
                          className={`px-4 py-1.5 rounded-lg border text-xs sm:text-sm font-bold cursor-pointer transition-colors ${btnCls(
                            true
                          )}`}
                        >
                          صح (✓)
                        </button>
                        <button
                          type="button"
                          onClick={() => onSelectAnswer(key, false)}
                          className={`px-4 py-1.5 rounded-lg border text-xs sm:text-sm font-bold cursor-pointer transition-colors ${btnCls(
                            false
                          )}`}
                        >
                          خطأ (✗)
                        </button>
                      </div>
                    </div>
                  );
                })}

                {(sec.essays || []).map((item, eIdx) => (
                  <div
                    key={`es-${eIdx}`}
                    className="py-4 first:pt-2 last:pb-0 space-y-2.5"
                  >
                    <p className="font-bold text-sm sm:text-base text-[#102420] dark:text-[#eaf1ef]">
                      {eIdx + 1}. {item.q}
                    </p>
                    {showAnswers && (
                      <div className="rounded-lg bg-[#eef7f5] dark:bg-[#142622] border border-[#b9ddd7] dark:border-[#244a43] p-3 text-xs sm:text-sm text-[#064e3b] dark:text-[#a7f3d0]">
                        <strong>نموذج الإجابة:</strong> {item.answer}
                      </div>
                    )}
                  </div>
                ))}
              </div>
            </section>
          ))}
        </div>
      )}
    </div>
  );
}
