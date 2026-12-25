import { useMemo, useState } from 'react';
import {
  ArrowLeft,
  Calculator,
  CheckCircle2,
  Eye,
  EyeOff,
  ListChecks,
  PenLine,
  Printer,
  RotateCcw,
  Table2,
  XCircle,
} from 'lucide-react';
import {
  SCIENCE_COMPARISONS,
  SCIENCE_CORRECTION_CARDS,
  SCIENCE_QUIZ_DATA,
  SCIENCE_REGIONS,
} from '../data/scienceData';
import { SciencePrintMode } from '../types/portal';

type ScienceTab = 'quiz' | 'correction' | 'comparisons' | 'tools';

interface ScienceSectionProps {
  answers: Record<number, number>;
  onSelectAnswer: (qId: number, optIdx: number) => void;
  onResetAnswers: () => void;
  onOpenPrintModal: () => void;
  printMode: SciencePrintMode | null;
}

const ARABIC_LETTERS = ['أ', 'ب', 'ج', 'د'];

function formatNum(num: number): string {
  return Number.isInteger(num) ? String(num) : String(parseFloat(num.toFixed(3)));
}

export function ScienceSection({
  answers,
  onSelectAnswer,
  onResetAnswers,
  onOpenPrintModal,
  printMode,
}: ScienceSectionProps) {
  const [activeTab, setActiveTab] = useState<ScienceTab>('quiz');
  const [regionFilter, setRegionFilter] = useState<string>('الكل');
  const [flippedCards, setFlippedCards] = useState<Record<number, boolean>>({});

  // Half-life calculator state
  const [hlInitial, setHlInitial] = useState<string>('100');
  const [hlPeriod, setHlPeriod] = useState<string>('5730');
  const [hlTotalTime, setHlTotalTime] = useState<string>('17190');

  // Punnett square state
  const [parent1, setParent1] = useState<string>('Bb');
  const [parent2, setParent2] = useState<string>('bb');

  const filteredQuestions = useMemo(() => {
    if (regionFilter === 'الكل') return SCIENCE_QUIZ_DATA;
    return SCIENCE_QUIZ_DATA.filter((q) => q.region === regionFilter);
  }, [regionFilter]);

  const totalCount = SCIENCE_QUIZ_DATA.length;
  const answeredCount = Object.keys(answers).length;
  const correctCount = SCIENCE_QUIZ_DATA.filter(
    (q) => answers[q.id] === q.answer
  ).length;
  const pctAnswered = Math.round((answeredCount / totalCount) * 100);
  const accuracy =
    answeredCount > 0 ? Math.round((correctCount / answeredCount) * 100) : 0;

  const flipAll = (showBack: boolean) => {
    const next: Record<number, boolean> = {};
    SCIENCE_CORRECTION_CARDS.forEach((_, idx) => {
      next[idx] = showBack;
    });
    setFlippedCards(next);
  };

  const toggleCard = (idx: number) => {
    setFlippedCards((prev) => ({ ...prev, [idx]: !prev[idx] }));
  };

  // Half-life computed results
  const hlResult = useMemo(() => {
    const initial = parseFloat(hlInitial);
    const period = parseFloat(hlPeriod);
    const totalTime = parseFloat(hlTotalTime);
    if (
      Number.isNaN(initial) ||
      Number.isNaN(period) ||
      Number.isNaN(totalTime) ||
      initial <= 0 ||
      period <= 0 ||
      totalTime < 0
    ) {
      return null;
    }
    const n = totalTime / period;
    const remaining = initial / Math.pow(2, n);
    const chain: string[] = [];
    if (Number.isInteger(n) && n <= 10) {
      let cur = initial;
      chain.push(`${formatNum(initial)} جم`);
      for (let i = 1; i <= n; i++) {
        cur /= 2;
        chain.push(`${formatNum(cur)} جم`);
      }
    }
    return { n, remaining, chain, totalTime, period };
  }, [hlInitial, hlPeriod, hlTotalTime]);

  // Punnett square computed results
  const punnettResult = useMemo(() => {
    const p1 = parent1.trim();
    const p2 = parent2.trim();
    if (
      p1.length !== 2 ||
      p2.length !== 2 ||
      !/^[a-zA-Z]{2}$/.test(p1) ||
      !/^[a-zA-Z]{2}$/.test(p2)
    ) {
      return null;
    }
    const combine = (x: string, y: string) => {
      if (x === x.toUpperCase() && y === y.toLowerCase()) return x + y;
      if (y === y.toUpperCase() && x === x.toLowerCase()) return y + x;
      return [x, y].sort().join('');
    };
    const a1 = [p1[0], p1[1]];
    const a2 = [p2[0], p2[1]];
    const grid = [
      [combine(a1[0], a2[0]), combine(a1[1], a2[0])],
      [combine(a1[0], a2[1]), combine(a1[1], a2[1])],
    ];
    const flat = [...grid[0], ...grid[1]];
    const counts: Record<string, number> = {};
    let dominantCount = 0;
    let recessiveCount = 0;
    flat.forEach((g) => {
      counts[g] = (counts[g] || 0) + 1;
      if (g !== g.toLowerCase()) dominantCount++;
      else recessiveCount++;
    });
    return { a1, a2, grid, counts, dominantCount, recessiveCount };
  }, [parent1, parent2]);

  const tabs: { id: ScienceTab; label: string; icon: typeof ListChecks }[] = [
    { id: 'quiz', label: 'بنك الأسئلة (25)', icon: ListChecks },
    { id: 'correction', label: 'تصويب الخطأ (10)', icon: PenLine },
    { id: 'comparisons', label: 'المقارنات الهامة (9)', icon: Table2 },
    { id: 'tools', label: 'الأدوات التفاعلية', icon: Calculator },
  ];

  // Determine what appears in print sheet (default to FULL for direct Ctrl+P)
  const effectivePrintMode = printMode ?? SciencePrintMode.FULL;
  const includeAnswersInPrint = effectivePrintMode !== SciencePrintMode.QUESTIONS;
  const printShowQuiz =
    effectivePrintMode === SciencePrintMode.FULL ||
    effectivePrintMode === SciencePrintMode.QUESTIONS ||
    (effectivePrintMode === SciencePrintMode.CURRENT && activeTab === 'quiz');
  const printShowCorrection =
    effectivePrintMode === SciencePrintMode.FULL ||
    effectivePrintMode === SciencePrintMode.QUESTIONS ||
    (effectivePrintMode === SciencePrintMode.CURRENT && activeTab === 'correction');
  const printShowComparisons =
    effectivePrintMode === SciencePrintMode.FULL ||
    (effectivePrintMode === SciencePrintMode.CURRENT && activeTab === 'comparisons');
  const printShowTools =
    effectivePrintMode === SciencePrintMode.FULL ||
    (effectivePrintMode === SciencePrintMode.CURRENT && activeTab === 'tools');

  return (
    <div className="panel-enter space-y-6">
      {/* Screen UI */}
      <div className="no-print space-y-6">
        {/* Subject Header */}
        <section className="rounded-xl bg-white dark:bg-[#111c1a] border border-[#dce4e1] dark:border-[#213430] p-5 sm:p-6">
          <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-4">
            <div>
              <p className="text-xs font-semibold text-[#0d6e63] dark:text-[#2dd4bf] mb-1">
                الصف الثالث المتوسط · الفصل الأول ١٤٤٧هـ · نماذج جدة وتبوك والشرقية والأحساء وحائل
              </p>
              <h1 className="text-xl sm:text-2xl font-extrabold text-[#102420] dark:text-[#eaf1ef]">
                مراجعة الاختبارات المركزية — العلوم
              </h1>
            </div>

            <div className="flex flex-wrap items-center gap-3">
              <div className="text-sm font-bold text-[#102420] dark:text-[#eaf1ef] tabular-nums">
                النتيجة: {correctCount} / {totalCount}
              </div>
              <button
                type="button"
                onClick={onOpenPrintModal}
                className="inline-flex items-center gap-2 px-4 py-2 rounded-lg bg-[#0d6e63] hover:bg-[#0a574f] text-white text-xs sm:text-sm font-bold transition-colors cursor-pointer whitespace-nowrap shrink-0"
              >
                <Printer className="w-4 h-4" />
                <span>خيارات طباعة PDF</span>
              </button>
            </div>
          </div>

          {/* Segmented Tabs */}
          <div className="mt-5 pt-4 border-t border-[#eef2f0] dark:border-[#1c2e2a] flex gap-1.5 overflow-x-auto no-scrollbar">
            {tabs.map((tab) => {
              const Icon = tab.icon;
              const active = activeTab === tab.id;
              return (
                <button
                  key={tab.id}
                  type="button"
                  onClick={() => setActiveTab(tab.id)}
                  className={`inline-flex items-center gap-2 px-4 py-2 rounded-lg text-xs sm:text-sm font-bold whitespace-nowrap shrink-0 transition-colors cursor-pointer ${
                    active
                      ? 'bg-[#0d6e63] text-white'
                      : 'text-[#4b615c] dark:text-[#9eb3ae] hover:bg-[#eef2f0] dark:hover:bg-[#182724]'
                  }`}
                >
                  <Icon className="w-4 h-4" />
                  <span>{tab.label}</span>
                </button>
              );
            })}
          </div>
        </section>

        {/* TAB 1: QUIZ */}
        {activeTab === 'quiz' && (
          <section className="space-y-5">
            <div className="rounded-xl bg-white dark:bg-[#111c1a] border border-[#dce4e1] dark:border-[#213430] p-4 sm:p-5 space-y-4">
              <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-3">
                <div className="flex flex-wrap items-center gap-1.5">
                  <span className="text-xs font-bold text-[#4b615c] dark:text-[#9eb3ae] ml-2">
                    تصفية حسب الإدارة:
                  </span>
                  {SCIENCE_REGIONS.map((reg) => {
                    const count =
                      reg === 'الكل'
                        ? SCIENCE_QUIZ_DATA.length
                        : SCIENCE_QUIZ_DATA.filter((q) => q.region === reg)
                            .length;
                    const active = regionFilter === reg;
                    return (
                      <button
                        key={reg}
                        type="button"
                        onClick={() => setRegionFilter(reg)}
                        className={`px-3 py-1.5 rounded-lg text-xs font-bold transition-colors cursor-pointer whitespace-nowrap shrink-0 tabular-nums ${
                          active
                            ? 'bg-[#102420] dark:bg-[#2dd4bf] text-white dark:text-[#0b1312]'
                            : 'bg-[#f5f7f6] dark:bg-[#182724] text-[#334843] dark:text-[#c7d6d2] hover:bg-[#e4ebe8] dark:hover:bg-[#213430]'
                        }`}
                      >
                        {reg} ({count})
                      </button>
                    );
                  })}
                </div>

                <button
                  type="button"
                  onClick={onResetAnswers}
                  className="inline-flex items-center gap-1.5 self-start lg:self-auto px-3.5 py-1.5 rounded-lg border border-rose-300 dark:border-rose-800 text-rose-700 dark:text-rose-300 hover:bg-rose-50 dark:hover:bg-rose-950/40 text-xs font-bold transition-colors cursor-pointer whitespace-nowrap shrink-0"
                >
                  <RotateCcw className="w-3.5 h-3.5" />
                  <span>إعادة الاختبار</span>
                </button>
              </div>

              <div>
                <div className="flex justify-between text-xs font-semibold text-[#4b615c] dark:text-[#9eb3ae] mb-1.5 tabular-nums">
                  <span>
                    تمت الإجابة على {answeredCount} من {totalCount} سؤال
                  </span>
                  <span className="text-[#0d6e63] dark:text-[#2dd4bf]">
                    نسبة الإتقان: {accuracy}%
                  </span>
                </div>
                <div className="w-full h-2 rounded-full bg-[#eef2f0] dark:bg-[#182724] overflow-hidden">
                  <div
                    className="h-full bg-[#0d6e63] dark:bg-[#2dd4bf] rounded-full transition-all duration-300"
                    style={{ width: `${pctAnswered}%` }}
                  />
                </div>
              </div>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              {filteredQuestions.map((item) => {
                const chosen = answers[item.id];
                const isAnswered = chosen !== undefined;
                return (
                  <article
                    key={item.id}
                    className="rounded-xl bg-white dark:bg-[#111c1a] border border-[#dce4e1] dark:border-[#213430] p-5 flex flex-col justify-between gap-4"
                  >
                    <div>
                      <div className="flex items-center justify-between text-xs text-[#4b615c] dark:text-[#9eb3ae] mb-2.5 tabular-nums">
                        <span className="font-semibold">
                          نموذج {item.region}
                        </span>
                        <span>سؤال {item.id}</span>
                      </div>
                      <h3 className="font-bold text-sm sm:text-base text-[#102420] dark:text-[#eaf1ef] leading-relaxed">
                        {item.q}
                      </h3>
                    </div>

                    <div className="flex flex-col gap-2">
                      {item.options.map((opt, idx) => {
                        let cls =
                          'border-[#dce4e1] dark:border-[#213430] bg-[#f8faf9] dark:bg-[#15221f] text-[#223531] dark:text-[#dce7e4] hover:border-[#0d6e63] dark:hover:border-[#2dd4bf] cursor-pointer';
                        let icon = null;

                        if (isAnswered) {
                          if (idx === item.answer) {
                            cls =
                              'border-emerald-600 dark:border-emerald-500 bg-emerald-50 dark:bg-emerald-950/50 text-emerald-900 dark:text-emerald-200 font-bold';
                            icon = (
                              <CheckCircle2 className="w-4 h-4 text-emerald-600 dark:text-emerald-400 shrink-0" />
                            );
                          } else if (idx === chosen) {
                            cls =
                              'border-rose-500 dark:border-rose-400 bg-rose-50 dark:bg-rose-950/50 text-rose-900 dark:text-rose-200 font-bold';
                            icon = (
                              <XCircle className="w-4 h-4 text-rose-600 dark:text-rose-400 shrink-0" />
                            );
                          } else {
                            cls =
                              'border-[#eef2f0] dark:border-[#1c2e2a] bg-[#f5f7f6] dark:bg-[#101a18] text-[#6d827c] dark:text-[#6e857f] opacity-75';
                          }
                        }

                        return (
                          <button
                            key={idx}
                            type="button"
                            disabled={isAnswered}
                            onClick={() => onSelectAnswer(item.id, idx)}
                            className={`w-full text-right px-3.5 py-2.5 rounded-lg border text-sm transition-colors flex items-center justify-between gap-2 ${cls}`}
                          >
                            <span className="flex items-center gap-2.5">
                              <span className="w-6 h-6 rounded-md bg-white dark:bg-[#0e1816] border border-[#dce4e1] dark:border-[#213430] text-xs font-bold flex items-center justify-center shrink-0">
                                {ARABIC_LETTERS[idx]}
                              </span>
                              <span>{opt}</span>
                            </span>
                            {icon}
                          </button>
                        );
                      })}
                    </div>
                  </article>
                );
              })}
            </div>
          </section>
        )}

        {/* TAB 2: CORRECTION CARDS */}
        {activeTab === 'correction' && (
          <section className="space-y-5">
            <div className="rounded-xl bg-white dark:bg-[#111c1a] border border-[#dce4e1] dark:border-[#213430] p-5 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
              <div>
                <h2 className="font-extrabold text-lg text-[#102420] dark:text-[#eaf1ef]">
                  بطاقات تصويب الخطأ التفاعلية
                </h2>
                <p className="text-sm text-[#4b615c] dark:text-[#9eb3ae] mt-0.5">
                  انقر على أي بطاقة لتقلبها وتكشف التصويب العلمي الصحيح.
                </p>
              </div>
              <div className="flex items-center gap-2 shrink-0">
                <button
                  type="button"
                  onClick={() => flipAll(true)}
                  className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-lg bg-[#0d6e63] hover:bg-[#0a574f] text-white text-xs font-bold transition-colors cursor-pointer whitespace-nowrap shrink-0"
                >
                  <Eye className="w-4 h-4" />
                  <span>كشف الكل</span>
                </button>
                <button
                  type="button"
                  onClick={() => flipAll(false)}
                  className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-lg border border-[#dce4e1] dark:border-[#213430] text-[#334843] dark:text-[#c7d6d2] hover:bg-[#eef2f0] dark:hover:bg-[#182724] text-xs font-bold transition-colors cursor-pointer whitespace-nowrap shrink-0"
                >
                  <EyeOff className="w-4 h-4" />
                  <span>إخفاء الكل</span>
                </button>
              </div>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
              {SCIENCE_CORRECTION_CARDS.map((card, idx) => {
                const isFlipped = Boolean(flippedCards[idx]);
                const parts = card.wrong.split(card.highlight);
                return (
                  <button
                    key={idx}
                    type="button"
                    onClick={() => toggleCard(idx)}
                    aria-pressed={isFlipped}
                    className={`flip-card h-44 w-full text-right cursor-pointer focus-visible:outline-2 focus-visible:outline-[#0d6e63] rounded-xl ${
                      isFlipped ? 'is-flipped' : ''
                    }`}
                  >
                    <div className="flip-card-inner rounded-xl">
                      <div className="flip-card-front rounded-xl bg-white dark:bg-[#111c1a] border border-[#dce4e1] dark:border-[#213430] p-5 flex flex-col justify-between">
                        <div className="flex items-center justify-between text-xs text-[#4b615c] dark:text-[#9eb3ae] tabular-nums">
                          <span className="font-bold text-rose-700 dark:text-rose-400">
                            صوّب الخطأ #{idx + 1}
                          </span>
                          <span>{card.region}</span>
                        </div>
                        <p className="text-sm sm:text-base font-bold text-[#102420] dark:text-[#eaf1ef] leading-relaxed text-center">
                          {parts[0]}
                          <span className="underline decoration-rose-500 decoration-2 text-rose-700 dark:text-rose-400 font-extrabold">
                            {card.highlight}
                          </span>
                          {parts.slice(1).join(card.highlight)}
                        </p>
                        <div className="text-center text-xs font-semibold text-[#0d6e63] dark:text-[#2dd4bf]">
                          انقر لإظهار التصويب
                        </div>
                      </div>

                      <div className="flip-card-back rounded-xl bg-[#0d4a46] text-white p-5 flex flex-col items-center justify-center text-center gap-2 border border-[#d99a26]/60">
                        <span className="text-xs font-bold text-[#f5d08a]">
                          التصويب الصحيح
                        </span>
                        <p className="text-xl sm:text-2xl font-extrabold">
                          {card.right}
                        </p>
                        <span className="text-xs text-emerald-100/80 mt-1">
                          انقر للعودة للعبارة
                        </span>
                      </div>
                    </div>
                  </button>
                );
              })}
            </div>
          </section>
        )}

        {/* TAB 3: COMPARISONS */}
        {activeTab === 'comparisons' && (
          <section className="space-y-5">
            <div className="rounded-xl bg-white dark:bg-[#111c1a] border border-[#dce4e1] dark:border-[#213430] p-5">
              <h2 className="font-extrabold text-lg text-[#102420] dark:text-[#eaf1ef]">
                المقارنات والجداول الهامة (9 مقارنات شاملة)
              </h2>
              <p className="text-sm text-[#4b615c] dark:text-[#9eb3ae] mt-0.5">
                خلاصة مركزة لأهم جداول المقارنة الواردة في نماذج إجابات الاختبارات المركزية.
              </p>
            </div>

            <div className="grid grid-cols-1 lg:grid-cols-2 gap-5">
              {SCIENCE_COMPARISONS.map((table) => (
                <div
                  key={table.id}
                  className={`rounded-xl bg-white dark:bg-[#111c1a] border border-[#dce4e1] dark:border-[#213430] overflow-hidden ${
                    table.fullWidth ? 'lg:col-span-2' : ''
                  }`}
                >
                  <div className="px-5 py-3.5 bg-[#0f2f2b] text-white font-bold text-sm sm:text-base">
                    {table.title}
                  </div>
                  <div className="overflow-x-auto">
                    <table className="w-full text-sm text-right">
                      <thead className="bg-[#f5f7f6] dark:bg-[#162421] text-[#334843] dark:text-[#c7d6d2] border-b border-[#dce4e1] dark:border-[#213430]">
                        <tr>
                          <th className="p-3 font-bold">وجه المقارنة</th>
                          <th className="p-3 font-bold text-[#0d6e63] dark:text-[#2dd4bf]">
                            {table.headerA}
                          </th>
                          <th className="p-3 font-bold text-[#155e75] dark:text-[#67e8f9]">
                            {table.headerB}
                          </th>
                        </tr>
                      </thead>
                      <tbody className="divide-y divide-[#eef2f0] dark:divide-[#1c2e2a]">
                        {table.rows.map((row, rIdx) => (
                          <tr key={rIdx}>
                            <td className="p-3 font-bold text-[#334843] dark:text-[#c7d6d2] bg-[#f9fbfa] dark:bg-[#131f1d] whitespace-nowrap">
                              {row.label}
                            </td>
                            {row.colSpanBoth ? (
                              <td
                                colSpan={2}
                                className="p-3 text-[#102420] dark:text-[#eaf1ef]"
                              >
                                {row.colSpanBoth}
                              </td>
                            ) : (
                              <>
                                <td
                                  className={`p-3 text-[#102420] dark:text-[#eaf1ef] ${
                                    row.mono ? 'font-code font-semibold' : ''
                                  }`}
                                >
                                  {row.colA}
                                </td>
                                <td
                                  className={`p-3 text-[#102420] dark:text-[#eaf1ef] ${
                                    row.mono ? 'font-code font-semibold' : ''
                                  }`}
                                >
                                  {row.colB}
                                </td>
                              </>
                            )}
                          </tr>
                        ))}
                      </tbody>
                    </table>
                  </div>
                </div>
              ))}
            </div>
          </section>
        )}

        {/* TAB 4: INTERACTIVE TOOLS */}
        {activeTab === 'tools' && (
          <section className="grid grid-cols-1 lg:grid-cols-2 gap-5">
            {/* Half-life Calculator */}
            <div className="rounded-xl bg-white dark:bg-[#111c1a] border border-[#dce4e1] dark:border-[#213430] overflow-hidden flex flex-col">
              <div className="p-5 border-b border-[#dce4e1] dark:border-[#213430] bg-[#f5f7f6] dark:bg-[#162421]">
                <h2 className="font-extrabold text-lg text-[#102420] dark:text-[#eaf1ef]">
                  حاسبة عمر النصف للنظائر المشعة
                </h2>
                <p className="text-xs text-[#4b615c] dark:text-[#9eb3ae] mt-1">
                  أدخل القيم أو اختر مثالاً جاهزاً من الاختبارات المركزية لمشاهدة خطوات الحل.
                </p>
              </div>
              <div className="p-5 flex-1 flex flex-col gap-4">
                <div className="flex flex-wrap items-center gap-2">
                  <span className="text-xs font-semibold text-[#4b615c] dark:text-[#9eb3ae]">
                    أمثلة جاهزة:
                  </span>
                  <button
                    type="button"
                    onClick={() => {
                      setHlInitial('100');
                      setHlPeriod('5730');
                      setHlTotalTime('17190');
                    }}
                    className="px-3 py-1.5 rounded-lg bg-[#eef7f5] dark:bg-[#162925] text-[#0d6e63] dark:text-[#2dd4bf] border border-[#b9ddd7] dark:border-[#244a43] text-xs font-bold cursor-pointer hover:opacity-90 transition-opacity"
                  >
                    الكربون-14 (100 جم)
                  </button>
                  <button
                    type="button"
                    onClick={() => {
                      setHlInitial('208');
                      setHlPeriod('15');
                      setHlTotalTime('60');
                    }}
                    className="px-3 py-1.5 rounded-lg bg-[#eff6ff] dark:bg-[#172338] text-[#1e3a8a] dark:text-[#93c5fd] border border-[#bfdbfe] dark:border-[#273d63] text-xs font-bold cursor-pointer hover:opacity-90 transition-opacity"
                  >
                    الصوديوم-24 (208 جم)
                  </button>
                  <button
                    type="button"
                    onClick={() => {
                      setHlInitial('40');
                      setHlPeriod('100');
                      setHlTotalTime('200');
                    }}
                    className="px-3 py-1.5 rounded-lg bg-amber-50 dark:bg-amber-950/35 text-amber-800 dark:text-amber-300 border border-amber-200 dark:border-amber-800 text-xs font-bold cursor-pointer hover:opacity-90 transition-opacity"
                  >
                    مثال تبوك (40 جم)
                  </button>
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
                  <div>
                    <label
                      htmlFor="hl-initial"
                      className="block text-xs font-bold text-[#334843] dark:text-[#c7d6d2] mb-1"
                    >
                      الكتلة الابتدائية (جم)
                    </label>
                    <input
                      id="hl-initial"
                      type="number"
                      min="0.1"
                      step="any"
                      value={hlInitial}
                      onChange={(e) => setHlInitial(e.target.value)}
                      className="w-full rounded-lg border border-[#dce4e1] dark:border-[#213430] bg-white dark:bg-[#0e1816] px-3 py-2 text-sm tabular-nums focus:outline-none focus:ring-2 focus:ring-[#0d6e63]"
                    />
                  </div>
                  <div>
                    <label
                      htmlFor="hl-period"
                      className="block text-xs font-bold text-[#334843] dark:text-[#c7d6d2] mb-1"
                    >
                      فترة عمر النصف
                    </label>
                    <input
                      id="hl-period"
                      type="number"
                      min="0.1"
                      step="any"
                      value={hlPeriod}
                      onChange={(e) => setHlPeriod(e.target.value)}
                      className="w-full rounded-lg border border-[#dce4e1] dark:border-[#213430] bg-white dark:bg-[#0e1816] px-3 py-2 text-sm tabular-nums focus:outline-none focus:ring-2 focus:ring-[#0d6e63]"
                    />
                  </div>
                  <div>
                    <label
                      htmlFor="hl-total"
                      className="block text-xs font-bold text-[#334843] dark:text-[#c7d6d2] mb-1"
                    >
                      الزمن الكلي المنقضي
                    </label>
                    <input
                      id="hl-total"
                      type="number"
                      min="0"
                      step="any"
                      value={hlTotalTime}
                      onChange={(e) => setHlTotalTime(e.target.value)}
                      className="w-full rounded-lg border border-[#dce4e1] dark:border-[#213430] bg-white dark:bg-[#0e1816] px-3 py-2 text-sm tabular-nums focus:outline-none focus:ring-2 focus:ring-[#0d6e63]"
                    />
                  </div>
                </div>

                {hlResult ? (
                  <div className="rounded-lg bg-[#f5f7f6] dark:bg-[#162421] p-4 space-y-3">
                    <div className="grid grid-cols-2 gap-3 text-center">
                      <div className="rounded-lg bg-white dark:bg-[#111c1a] border border-[#dce4e1] dark:border-[#213430] p-3">
                        <span className="block text-xs text-[#4b615c] dark:text-[#9eb3ae] font-semibold">
                          عدد فترات عمر النصف (n)
                        </span>
                        <span className="text-xl font-extrabold text-[#102420] dark:text-[#eaf1ef] tabular-nums mt-1 block">
                          {formatNum(hlResult.n)} فترة
                        </span>
                      </div>
                      <div className="rounded-lg bg-emerald-50 dark:bg-emerald-950/40 border border-emerald-200 dark:border-emerald-800 p-3">
                        <span className="block text-xs text-emerald-800 dark:text-emerald-300 font-semibold">
                          الكتلة المتبقية
                        </span>
                        <span className="text-xl font-extrabold text-emerald-900 dark:text-emerald-200 tabular-nums mt-1 block">
                          {formatNum(hlResult.remaining)} جم
                        </span>
                      </div>
                    </div>

                    <div className="text-xs text-[#334843] dark:text-[#c7d6d2] space-y-1 leading-relaxed tabular-nums">
                      <div>
                        • عدد الفترات = الزمن الكلي ÷ فترة عمر النصف ={' '}
                        <strong>
                          {hlResult.totalTime} ÷ {hlResult.period} ={' '}
                          {formatNum(hlResult.n)}
                        </strong>
                      </div>
                      <div>
                        • الكتلة المتبقية = الكتلة الابتدائية ÷ (2
                        <sup>{formatNum(hlResult.n)}</sup>) ={' '}
                        <strong>{formatNum(hlResult.remaining)} جم</strong>
                      </div>
                    </div>

                    {hlResult.chain.length > 0 && (
                      <div className="pt-3 border-t border-[#dce4e1] dark:border-[#213430]">
                        <span className="text-xs font-bold text-[#334843] dark:text-[#c7d6d2] block mb-2">
                          مسار التناقص:
                        </span>
                        <div className="flex flex-wrap items-center gap-1.5 text-xs font-bold text-[#0d6e63] dark:text-[#2dd4bf] tabular-nums">
                          {hlResult.chain.map((val, idx) => (
                            <span
                              key={idx}
                              className="inline-flex items-center gap-1.5"
                            >
                              <span className="bg-white dark:bg-[#111c1a] border border-[#dce4e1] dark:border-[#213430] px-2 py-0.5 rounded">
                                {val}
                              </span>
                              {idx < hlResult.chain.length - 1 && (
                                <ArrowLeft className="w-3 h-3 text-[#4b615c] dark:text-[#9eb3ae]" />
                              )}
                            </span>
                          ))}
                        </div>
                      </div>
                    )}
                  </div>
                ) : (
                  <p className="text-sm text-rose-600 dark:text-rose-400 font-semibold text-center p-4 rounded-lg bg-rose-50 dark:bg-rose-950/30">
                    يرجى إدخال أرقام صحيحة موجبة.
                  </p>
                )}
              </div>
            </div>

            {/* Punnett Square Generator */}
            <div className="rounded-xl bg-white dark:bg-[#111c1a] border border-[#dce4e1] dark:border-[#213430] overflow-hidden flex flex-col">
              <div className="p-5 border-b border-[#dce4e1] dark:border-[#213430] bg-[#f5f7f6] dark:bg-[#162421]">
                <h2 className="font-extrabold text-lg text-[#102420] dark:text-[#eaf1ef]">
                  مربع بانيت التفاعلي (الوراثة)
                </h2>
                <p className="text-xs text-[#4b615c] dark:text-[#9eb3ae] mt-1">
                  أدخل الطراز الجيني للأبوين لتحديد الطرز الجينية والشكلية والنسب المئوية.
                </p>
              </div>
              <div className="p-5 flex-1 flex flex-col gap-4">
                <div className="flex flex-wrap items-center gap-2">
                  <span className="text-xs font-semibold text-[#4b615c] dark:text-[#9eb3ae]">
                    أمثلة جاهزة:
                  </span>
                  <button
                    type="button"
                    onClick={() => {
                      setParent1('Bb');
                      setParent2('bb');
                    }}
                    className="px-3 py-1.5 rounded-lg bg-[#eef7f5] dark:bg-[#162925] text-[#0d6e63] dark:text-[#2dd4bf] border border-[#b9ddd7] dark:border-[#244a43] text-xs font-bold cursor-pointer hover:opacity-90 transition-opacity"
                  >
                    الأرانب (Bb × bb)
                  </button>
                  <button
                    type="button"
                    onClick={() => {
                      setParent1('Dd');
                      setParent2('Dd');
                    }}
                    className="px-3 py-1.5 rounded-lg bg-[#eff6ff] dark:bg-[#172338] text-[#1e3a8a] dark:text-[#93c5fd] border border-[#bfdbfe] dark:border-[#273d63] text-xs font-bold cursor-pointer hover:opacity-90 transition-opacity"
                  >
                    تعدد الأصابع (Dd × Dd)
                  </button>
                  <button
                    type="button"
                    onClick={() => {
                      setParent1('FF');
                      setParent2('Ff');
                    }}
                    className="px-3 py-1.5 rounded-lg bg-emerald-50 dark:bg-emerald-950/35 text-emerald-800 dark:text-emerald-300 border border-emerald-200 dark:border-emerald-800 text-xs font-bold cursor-pointer hover:opacity-90 transition-opacity"
                  >
                    مثال حائل (FF × Ff)
                  </button>
                </div>

                <div className="grid grid-cols-2 gap-4">
                  <div>
                    <label
                      htmlFor="p-parent1"
                      className="block text-xs font-bold text-[#334843] dark:text-[#c7d6d2] mb-1"
                    >
                      الطراز الجيني للأب
                    </label>
                    <input
                      id="p-parent1"
                      type="text"
                      maxLength={2}
                      dir="ltr"
                      value={parent1}
                      onChange={(e) => setParent1(e.target.value)}
                      className="w-full text-center font-code font-bold text-lg rounded-lg border border-[#dce4e1] dark:border-[#213430] bg-white dark:bg-[#0e1816] px-3 py-2 focus:outline-none focus:ring-2 focus:ring-[#0d6e63]"
                    />
                  </div>
                  <div>
                    <label
                      htmlFor="p-parent2"
                      className="block text-xs font-bold text-[#334843] dark:text-[#c7d6d2] mb-1"
                    >
                      الطراز الجيني للأم
                    </label>
                    <input
                      id="p-parent2"
                      type="text"
                      maxLength={2}
                      dir="ltr"
                      value={parent2}
                      onChange={(e) => setParent2(e.target.value)}
                      className="w-full text-center font-code font-bold text-lg rounded-lg border border-[#dce4e1] dark:border-[#213430] bg-white dark:bg-[#0e1816] px-3 py-2 focus:outline-none focus:ring-2 focus:ring-[#0d6e63]"
                    />
                  </div>
                </div>

                {punnettResult ? (
                  <div className="rounded-lg bg-[#f5f7f6] dark:bg-[#162421] p-4 flex flex-col items-center gap-4">
                    <div className="w-full max-w-xs" dir="ltr">
                      <table className="w-full border-collapse text-center font-code text-base font-bold">
                        <thead>
                          <tr>
                            <th className="w-12 h-10 bg-[#e4ebe8] dark:bg-[#1e332f] border border-[#cbd5d1] dark:border-[#2a4540] text-xs text-[#4b615c] dark:text-[#9eb3ae]">
                              ×
                            </th>
                            <th className="h-10 bg-[#d4f2ed] dark:bg-[#134e4a] border border-[#cbd5d1] dark:border-[#2a4540] text-[#093532] dark:text-[#ccfbf1]">
                              {punnettResult.a1[0]}
                            </th>
                            <th className="h-10 bg-[#d4f2ed] dark:bg-[#134e4a] border border-[#cbd5d1] dark:border-[#2a4540] text-[#093532] dark:text-[#ccfbf1]">
                              {punnettResult.a1[1]}
                            </th>
                          </tr>
                        </thead>
                        <tbody>
                          <tr>
                            <th className="h-12 bg-[#cffafe] dark:bg-[#164e63] border border-[#cbd5d1] dark:border-[#2a4540] text-[#164e63] dark:text-[#cffafe]">
                              {punnettResult.a2[0]}
                            </th>
                            <td className="h-12 bg-white dark:bg-[#111c1a] border border-[#cbd5d1] dark:border-[#2a4540] text-[#102420] dark:text-[#eaf1ef]">
                              {punnettResult.grid[0][0]}
                            </td>
                            <td className="h-12 bg-white dark:bg-[#111c1a] border border-[#cbd5d1] dark:border-[#2a4540] text-[#102420] dark:text-[#eaf1ef]">
                              {punnettResult.grid[0][1]}
                            </td>
                          </tr>
                          <tr>
                            <th className="h-12 bg-[#cffafe] dark:bg-[#164e63] border border-[#cbd5d1] dark:border-[#2a4540] text-[#164e63] dark:text-[#cffafe]">
                              {punnettResult.a2[1]}
                            </th>
                            <td className="h-12 bg-white dark:bg-[#111c1a] border border-[#cbd5d1] dark:border-[#2a4540] text-[#102420] dark:text-[#eaf1ef]">
                              {punnettResult.grid[1][0]}
                            </td>
                            <td className="h-12 bg-white dark:bg-[#111c1a] border border-[#cbd5d1] dark:border-[#2a4540] text-[#102420] dark:text-[#eaf1ef]">
                              {punnettResult.grid[1][1]}
                            </td>
                          </tr>
                        </tbody>
                      </table>
                    </div>

                    <div className="w-full space-y-3 text-center">
                      <div className="text-xs font-bold text-[#4b615c] dark:text-[#9eb3ae]">
                        الطرز الجينية الناتجة:
                      </div>
                      <div className="flex flex-wrap justify-center gap-2">
                        {Object.entries(punnettResult.counts).map(([g, c]) => (
                          <span
                            key={g}
                            className="bg-white dark:bg-[#111c1a] border border-[#dce4e1] dark:border-[#213430] px-3 py-1 rounded-lg text-xs font-bold tabular-nums"
                          >
                            <span className="font-code text-[#0d6e63] dark:text-[#2dd4bf]">
                              {g}
                            </span>
                            : {(c / 4) * 100}% ({c}/4)
                          </span>
                        ))}
                      </div>

                      <div className="grid grid-cols-2 gap-2 text-xs font-bold tabular-nums">
                        <div className="bg-emerald-50 dark:bg-emerald-950/40 text-emerald-900 dark:text-emerald-200 border border-emerald-200 dark:border-emerald-800 py-2 px-3 rounded-lg">
                          الطراز الشكلي السائد:{' '}
                          {(punnettResult.dominantCount / 4) * 100}%
                        </div>
                        <div className="bg-amber-50 dark:bg-amber-950/35 text-amber-900 dark:text-amber-200 border border-amber-200 dark:border-amber-800 py-2 px-3 rounded-lg">
                          الطراز الشكلي المتنحي:{' '}
                          {(punnettResult.recessiveCount / 4) * 100}%
                        </div>
                      </div>
                    </div>
                  </div>
                ) : (
                  <p className="text-sm text-rose-600 dark:text-rose-400 font-semibold text-center p-4 rounded-lg bg-rose-50 dark:bg-rose-950/30">
                    يرجى إدخال حرفين إنجليزيين لكل أب (مثال: Bb و bb).
                  </p>
                )}
              </div>
            </div>
          </section>
        )}
      </div>

      {/* Dedicated A4 Print Sheet */}
      <div className="print-only space-y-6 text-slate-900">
        <div className="border-2 border-[#0d4a46] rounded-lg p-4 bg-[#eefaf8]">
          <div className="flex justify-between items-center border-b border-[#aae5db] pb-2 mb-2">
            <div>
              <div className="text-lg font-extrabold text-[#093532]">
                مراجعة الاختبارات المركزية — مادة العلوم (الصف الثالث المتوسط)
              </div>
              <div className="text-xs font-bold text-[#12615c]">
                الفصل الدراسي الأول ١٤٤٧هـ · إعداد معلم العلوم رضا القطان
              </div>
            </div>
            <div className="text-xs font-bold text-[#093532]">
              {effectivePrintMode === SciencePrintMode.QUESTIONS
                ? 'نموذج الأسئلة فقط'
                : effectivePrintMode === SciencePrintMode.CURRENT
                ? 'التبويب الحالي'
                : 'النموذج الكامل مع الإجابات'}
            </div>
          </div>
          <div className="flex gap-8 text-xs text-slate-700">
            <span>الاسم: ................................</span>
            <span>الشعبة: ............</span>
            <span>الدرجة: ........ / 25</span>
          </div>
        </div>

        {printShowQuiz && (
          <div className="space-y-2.5">
            <h2 className="text-base font-extrabold text-[#0d4a46]">
              أولاً: بنك الأسئلة الاختيارية ({SCIENCE_QUIZ_DATA.length} سؤالاً)
            </h2>
            {SCIENCE_QUIZ_DATA.map((q, idx) => (
              <div
                key={q.id}
                className="print-avoid-break border border-slate-300 rounded-md p-2.5"
              >
                <div className="font-bold text-xs mb-1.5">
                  {idx + 1}. {q.q}{' '}
                  <span className="text-slate-500 font-normal">
                    ({q.region})
                  </span>
                </div>
                <div className="grid grid-cols-2 gap-1 text-xs">
                  {q.options.map((opt, oIdx) => {
                    const isCorrect = includeAnswersInPrint && oIdx === q.answer;
                    return (
                      <div
                        key={oIdx}
                        className={
                          isCorrect
                            ? 'font-bold text-emerald-900 bg-emerald-100 px-2 py-0.5 rounded'
                            : ''
                        }
                      >
                        {ARABIC_LETTERS[oIdx]}) {opt}
                        {isCorrect ? ' ✓' : ''}
                      </div>
                    );
                  })}
                </div>
              </div>
            ))}
          </div>
        )}

        {printShowCorrection && (
          <div className={printShowQuiz ? 'print-page-break space-y-2' : 'space-y-2'}>
            <h2 className="text-base font-extrabold text-[#0d4a46]">
              ثانياً: بطاقات تصويب الخطأ
            </h2>
            <table className="w-full border-collapse text-xs">
              <thead>
                <tr className="bg-[#eefaf8]">
                  <th className="border border-slate-300 p-1.5">#</th>
                  <th className="border border-slate-300 p-1.5">العبارة</th>
                  <th className="border border-slate-300 p-1.5">الخطأ</th>
                  {includeAnswersInPrint && (
                    <th className="border border-slate-300 p-1.5">
                      التصويب الصحيح
                    </th>
                  )}
                </tr>
              </thead>
              <tbody>
                {SCIENCE_CORRECTION_CARDS.map((c, i) => (
                  <tr key={i} className="print-avoid-break">
                    <td className="border border-slate-300 p-1.5">{i + 1}</td>
                    <td className="border border-slate-300 p-1.5">{c.wrong}</td>
                    <td className="border border-slate-300 p-1.5">
                      {c.highlight}
                    </td>
                    {includeAnswersInPrint && (
                      <td className="border border-slate-300 p-1.5 font-bold text-teal-800">
                        {c.right}
                      </td>
                    )}
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}

        {printShowComparisons && (
          <div className="print-page-break space-y-3">
            <h2 className="text-base font-extrabold text-[#0d4a46]">
              ثالثاً: المقارنات والجداول الهامة
            </h2>
            {SCIENCE_COMPARISONS.map((t) => (
              <div key={t.id} className="print-avoid-break">
                <div className="font-bold text-xs mb-1">{t.title}</div>
                <table className="w-full border-collapse text-xs">
                  <thead>
                    <tr className="bg-[#eefaf8]">
                      <th className="border border-slate-300 p-1.5">
                        وجه المقارنة
                      </th>
                      <th className="border border-slate-300 p-1.5">
                        {t.headerA}
                      </th>
                      <th className="border border-slate-300 p-1.5">
                        {t.headerB}
                      </th>
                    </tr>
                  </thead>
                  <tbody>
                    {t.rows.map((r, ri) => (
                      <tr key={ri}>
                        <td className="border border-slate-300 p-1.5 font-bold">
                          {r.label}
                        </td>
                        {r.colSpanBoth ? (
                          <td
                            colSpan={2}
                            className="border border-slate-300 p-1.5"
                          >
                            {r.colSpanBoth}
                          </td>
                        ) : (
                          <>
                            <td className="border border-slate-300 p-1.5">
                              {r.colA}
                            </td>
                            <td className="border border-slate-300 p-1.5">
                              {r.colB}
                            </td>
                          </>
                        )}
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            ))}
          </div>
        )}

        {printShowTools && (
          <div className="print-avoid-break space-y-2">
            <h2 className="text-base font-extrabold text-[#0d4a46]">
              رابعاً: ملخص الأدوات التفاعلية
            </h2>
            <table className="w-full border-collapse text-xs">
              <thead>
                <tr className="bg-[#eefaf8]">
                  <th className="border border-slate-300 p-1.5">الأداة</th>
                  <th className="border border-slate-300 p-1.5">
                    المدخلات المسجلة
                  </th>
                </tr>
              </thead>
              <tbody>
                <tr>
                  <td className="border border-slate-300 p-1.5 font-bold">
                    حاسبة عمر النصف
                  </td>
                  <td className="border border-slate-300 p-1.5">
                    الكتلة الابتدائية: {hlInitial} جم · فترة عمر النصف:{' '}
                    {hlPeriod} · الزمن الكلي: {hlTotalTime}
                    {hlResult &&
                      ` · المتبقي: ${formatNum(hlResult.remaining)} جم`}
                  </td>
                </tr>
                <tr>
                  <td className="border border-slate-300 p-1.5 font-bold">
                    مربع بانيت الوراثي
                  </td>
                  <td className="border border-slate-300 p-1.5">
                    الأب: {parent1} × الأم: {parent2}
                  </td>
                </tr>
              </tbody>
            </table>
          </div>
        )}
      </div>
    </div>
  );
}
