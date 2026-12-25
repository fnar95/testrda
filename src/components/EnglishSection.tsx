import { useMemo, useState } from 'react';
import {
  ArrowRight,
  BookOpen,
  CheckCircle2,
  Eye,
  EyeOff,
  Feather,
  FileSignature,
  LayoutDashboard,
  Newspaper,
  PenTool,
  Printer,
  RotateCcw,
  SpellCheck,
  XCircle,
} from 'lucide-react';
import {
  ENGLISH_CENTRAL_EXAMS,
  ENGLISH_COMPOSITION_TOPICS,
  ENGLISH_GRAMMAR_QUESTIONS,
  ENGLISH_MATCH_SETS,
  ENGLISH_ORTHOGRAPHY_QUESTIONS,
  ENGLISH_READING_PASSAGES,
  ENGLISH_VOCAB_QUESTIONS,
} from '../data/englishData';
import { EngMCQ } from '../types/portal';

type EngTab =
  | 'dashboard'
  | 'exams'
  | 'grammar'
  | 'vocab'
  | 'reading'
  | 'orthography'
  | 'composition';

interface EnglishSectionProps {
  completedExams: Record<string, number>;
  answeredCount: number;
  onRecordAnswer: (increment?: number) => void;
  onRecordExamScore: (examId: string, score: number, answered: number) => void;
  onResetProgress: () => void;
  onNotify: (msg: string, tone?: 'success' | 'info' | 'error') => void;
}

function EngMCQCard({
  item,
  index,
  showAnswerKey,
  selected,
  onSelect,
}: {
  item: EngMCQ;
  index: number;
  showAnswerKey: boolean;
  selected?: number;
  onSelect: (idx: number) => void;
}) {
  const isAnswered = selected !== undefined;
  const correctLetter = String.fromCharCode(65 + item.answer);

  return (
    <article className="print-avoid-break rounded-xl bg-white dark:bg-[#111c1a] border border-[#dce4e1] dark:border-[#213430] p-5 flex flex-col justify-between gap-3">
      <div>
        <div className="flex items-center justify-between gap-2 text-xs text-[#4b615c] dark:text-[#9eb3ae] mb-2 tabular-nums">
          <span className="font-bold text-[#1e3a8a] dark:text-[#93c5fd]">
            #{index + 1}
          </span>
          <div className="flex items-center gap-2">
            {showAnswerKey && (
              <span className="font-bold text-emerald-700 dark:text-emerald-300 en-inline">
                Key: {correctLetter}
              </span>
            )}
            {item.source && <span>{item.source}</span>}
          </div>
        </div>

        <p className="en-block font-semibold text-sm sm:text-base text-[#102420] dark:text-[#eaf1ef] mb-3 leading-relaxed">
          {item.q}
        </p>

        <div className="space-y-2">
          {item.options.map((opt, i) => {
            let cls =
              'border-[#dce4e1] dark:border-[#213430] bg-[#f8faf9] dark:bg-[#15221f] text-[#223531] dark:text-[#dce7e4] hover:border-[#1e3a8a] dark:hover:border-[#60a5fa] cursor-pointer';
            if (isAnswered) {
              if (i === item.answer) {
                cls =
                  'border-emerald-600 dark:border-emerald-500 bg-emerald-50 dark:bg-emerald-950/50 text-emerald-900 dark:text-emerald-200 font-bold';
              } else if (i === selected) {
                cls =
                  'border-rose-500 dark:border-rose-400 bg-rose-50 dark:bg-rose-950/50 text-rose-900 dark:text-rose-200 font-bold';
              } else {
                cls =
                  'border-[#eef2f0] dark:border-[#1c2e2a] text-[#6d827c] dark:text-[#6e857f] opacity-75';
              }
            }

            return (
              <button
                key={i}
                type="button"
                disabled={isAnswered}
                onClick={() => onSelect(i)}
                className={`en-block w-full px-3.5 py-2.5 rounded-lg border text-sm transition-colors flex items-center gap-2.5 ${cls}`}
              >
                <span className="w-6 h-6 rounded-md bg-white dark:bg-[#0e1816] border border-[#dce4e1] dark:border-[#213430] text-xs font-bold flex items-center justify-center shrink-0">
                  {String.fromCharCode(65 + i)}
                </span>
                <span>{opt}</span>
              </button>
            );
          })}
        </div>
      </div>

      {isAnswered && (
        <div
          className={`mt-1 p-3 rounded-lg text-xs font-bold border flex items-start gap-2 ${
            selected === item.answer
              ? 'bg-emerald-50 dark:bg-emerald-950/40 text-emerald-900 dark:text-emerald-200 border-emerald-200 dark:border-emerald-800'
              : 'bg-rose-50 dark:bg-rose-950/40 text-rose-900 dark:text-rose-200 border-rose-200 dark:border-rose-800'
          }`}
        >
          {selected === item.answer ? (
            <CheckCircle2 className="w-4 h-4 shrink-0 mt-0.5" />
          ) : (
            <XCircle className="w-4 h-4 shrink-0 mt-0.5" />
          )}
          <div>
            <div>
              {selected === item.answer ? 'إجابة صحيحة' : 'إجابة خاطئة'}
            </div>
            {item.exp && (
              <div className="font-normal mt-0.5 opacity-90">{item.exp}</div>
            )}
          </div>
        </div>
      )}
    </article>
  );
}

export function EnglishSection({
  completedExams,
  answeredCount,
  onRecordAnswer,
  onRecordExamScore,
  onResetProgress,
  onNotify,
}: EnglishSectionProps) {
  const [activeTab, setActiveTab] = useState<EngTab>('dashboard');
  const [showAnswerKey, setShowAnswerKey] = useState(false);

  // Practice selections state (local session resettable)
  const [practiceAnswers, setPracticeAnswers] = useState<Record<string, number>>({});

  // Matching game state
  const [matchSetIdx, setMatchSetIdx] = useState(0);
  const [selectedWord, setSelectedWord] = useState<string | null>(null);
  const [matchedWords, setMatchedWords] = useState<string[]>([]);
  const [wrongDef, setWrongDef] = useState<string | null>(null);

  // Reading & Composition selection
  const [readingId, setReadingId] = useState(ENGLISH_READING_PASSAGES[0].id);
  const [compId, setCompId] = useState(ENGLISH_COMPOSITION_TOPICS[0].id);
  const [compText, setCompText] = useState('');

  // Exam runner state
  const [activeExamId, setActiveExamId] = useState<string | null>(null);
  const [examSelections, setExamSelections] = useState<Record<string, number>>({});
  const [examGraded, setExamGraded] = useState<{
    correct: number;
    total: number;
    objectiveScore: number;
    finalScore: number;
  } | null>(null);

  const shuffledDefs = useMemo(() => {
    const pairs = ENGLISH_MATCH_SETS[matchSetIdx].pairs;
    // Deterministic shuffle per set index so it doesn't jump on re-render
    return [...pairs].sort((a, b) => {
      const ha = (a.def.length * 7 + a.def.charCodeAt(0) + matchSetIdx * 3) % 19;
      const hb = (b.def.length * 7 + b.def.charCodeAt(0) + matchSetIdx * 3) % 19;
      return ha - hb;
    });
  }, [matchSetIdx]);

  const completedCount = Object.keys(completedExams).length;
  const scores = Object.values(completedExams);
  const bestScore = scores.length ? Math.max(...scores) : 0;
  const progressPct = Math.round(
    (completedCount / ENGLISH_CENTRAL_EXAMS.length) * 100
  );

  const handlePracticeSelect = (key: string, idx: number) => {
    if (practiceAnswers[key] !== undefined) return;
    setPracticeAnswers((prev) => ({ ...prev, [key]: idx }));
    onRecordAnswer(1);
  };

  const resetMatchingSet = (idx: number) => {
    setMatchSetIdx(idx);
    setSelectedWord(null);
    setMatchedWords([]);
    setWrongDef(null);
  };

  const handleDefClick = (pairWord: string) => {
    if (matchedWords.includes(pairWord)) return;
    if (!selectedWord) {
      onNotify('اختر كلمة من العمود الأيسر أولاً', 'info');
      return;
    }
    if (selectedWord === pairWord) {
      const next = [...matchedWords, pairWord];
      setMatchedWords(next);
      setSelectedWord(null);
      onRecordAnswer(1);
      if (next.length === ENGLISH_MATCH_SETS[matchSetIdx].pairs.length) {
        onNotify('أحسنت! أكملت لعبة التوصيل بنجاح', 'success');
      }
    } else {
      setWrongDef(pairWord);
      setTimeout(() => setWrongDef(null), 350);
    }
  };

  const currentReading =
    ENGLISH_READING_PASSAGES.find((r) => r.id === readingId) ||
    ENGLISH_READING_PASSAGES[0];
  const currentComp =
    ENGLISH_COMPOSITION_TOPICS.find((c) => c.id === compId) ||
    ENGLISH_COMPOSITION_TOPICS[0];
  const compWordCount = compText.trim()
    ? compText.trim().split(/\s+/).length
    : 0;

  const activeExam = activeExamId
    ? ENGLISH_CENTRAL_EXAMS.find((e) => e.id === activeExamId) || null
    : null;

  const examBundle = useMemo(() => {
    if (!activeExam) return null;
    const reading = ENGLISH_READING_PASSAGES.find(
      (r) => r.id === activeExam.readingId
    )!;
    const grammars = activeExam.grammarIds
      .map((id) => ENGLISH_GRAMMAR_QUESTIONS.find((g) => g.id === id))
      .filter((x): x is EngMCQ => Boolean(x));
    const vocabs = activeExam.vocabIds
      .map((id) => ENGLISH_VOCAB_QUESTIONS.find((v) => v.id === id))
      .filter((x): x is EngMCQ => Boolean(x));
    const orthos = activeExam.orthoIds
      .map((id) => ENGLISH_ORTHOGRAPHY_QUESTIONS.find((o) => o.id === id))
      .filter((x): x is EngMCQ => Boolean(x));
    return { reading, grammars, vocabs, orthos };
  }, [activeExam]);

  const openExam = (id: string) => {
    setActiveExamId(id);
    setExamSelections({});
    setExamGraded(null);
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  const gradeExam = () => {
    if (!activeExam || !examBundle) return;
    const allItems: { key: string; correct: number }[] = [];
    examBundle.reading.questions.slice(0, 4).forEach((q, i) => {
      allItems.push({
        key: `rd-${i}`,
        correct: q.type === 'mcq' ? (q.answer as number) : q.answer ? 0 : 1,
      });
    });
    examBundle.grammars.forEach((q, i) =>
      allItems.push({ key: `gr-${i}`, correct: q.answer })
    );
    examBundle.vocabs.forEach((q, i) =>
      allItems.push({ key: `vc-${i}`, correct: q.answer })
    );
    examBundle.orthos.forEach((q, i) =>
      allItems.push({ key: `or-${i}`, correct: q.answer })
    );

    let correct = 0;
    allItems.forEach((item) => {
      if (examSelections[item.key] === item.correct) correct++;
    });

    const total = allItems.length;
    const objectiveScore = Math.round((correct / total) * 32);
    const finalScore = objectiveScore + 8;

    setExamGraded({ correct, total, objectiveScore, finalScore });
    onRecordExamScore(activeExam.id, finalScore, total);
    onNotify(`تم تصحيح الاختبار: نتيجتك ${finalScore} من 40`, 'success');
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  const navTabs: { id: EngTab; label: string; icon: typeof LayoutDashboard }[] = [
    { id: 'dashboard', label: 'الإحصائيات', icon: LayoutDashboard },
    { id: 'exams', label: 'الاختبارات (9)', icon: FileSignature },
    { id: 'grammar', label: 'القواعد', icon: SpellCheck },
    { id: 'vocab', label: 'المفردات', icon: BookOpen },
    { id: 'reading', label: 'المقروء', icon: Newspaper },
    { id: 'orthography', label: 'الإملاء', icon: PenTool },
    { id: 'composition', label: 'التعبير', icon: Feather },
  ];

  return (
    <div className="panel-enter space-y-6">
      {/* Print Header */}
      <div className="print-only border-2 border-[#1e3a8a] rounded-lg p-4 mb-4">
        <div className="flex justify-between items-center border-b border-slate-300 pb-2 mb-2">
          <div>
            <div className="text-base font-extrabold text-slate-900">
              تجميعات الاختبارات المركزية — اللغة الإنجليزية (ثالث متوسط · ف1 ١٤٤٧هـ)
            </div>
            <div className="text-xs text-slate-600">
              {activeExam ? `اختبار ${activeExam.region}` : 'مراجعة المهارات'}
            </div>
          </div>
          <div className="text-xs font-bold text-[#1e3a8a]">
            إعداد وتصميم: المعلم رضا القطان
          </div>
        </div>
        <div className="grid grid-cols-3 text-xs text-slate-700">
          <span>اسم الطالب/ة: ____________________</span>
          <span>الفصل: __________</span>
          <span>
            الدرجة: {examGraded ? `${examGraded.finalScore} / 40` : '_____ / 40'}
          </span>
        </div>
      </div>

      {/* Subject Header */}
      <section className="no-print rounded-xl bg-white dark:bg-[#111c1a] border border-[#dce4e1] dark:border-[#213430] p-5 sm:p-6">
        <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-4">
          <div>
            <p className="text-xs font-semibold text-[#1e3a8a] dark:text-[#93c5fd] mb-1">
              الصف الثالث المتوسط · الفصل الأول ١٤٤٧هـ · 9 إدارات تعليمية
            </p>
            <h1 className="text-xl sm:text-2xl font-extrabold text-[#102420] dark:text-[#eaf1ef]">
              تجميعات الاختبارات المركزية — اللغة الإنجليزية
            </h1>
          </div>

          <div className="flex flex-wrap items-center gap-2">
            <button
              type="button"
              onClick={() => {
                const next = !showAnswerKey;
                setShowAnswerKey(next);
                onNotify(
                  next
                    ? 'تم إظهار نموذج الإجابة'
                    : 'تم إخفاء نموذج الإجابة',
                  'info'
                );
              }}
              className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-lg border border-[#dce4e1] dark:border-[#213430] text-[#102420] dark:text-[#eaf1ef] hover:bg-[#eef2f0] dark:hover:bg-[#182724] text-xs font-bold transition-colors cursor-pointer whitespace-nowrap shrink-0"
            >
              {showAnswerKey ? (
                <EyeOff className="w-4 h-4" />
              ) : (
                <Eye className="w-4 h-4" />
              )}
              <span>
                {showAnswerKey ? 'إخفاء نموذج الإجابة' : 'إظهار نموذج الإجابة'}
              </span>
            </button>
            <button
              type="button"
              onClick={() => window.print()}
              className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-lg bg-[#1e3a8a] hover:bg-[#172f6e] text-white text-xs font-bold transition-colors cursor-pointer whitespace-nowrap shrink-0"
            >
              <Printer className="w-4 h-4" />
              <span>طباعة / PDF</span>
            </button>
            <button
              type="button"
              onClick={() => {
                setPracticeAnswers({});
                setActiveExamId(null);
                onResetProgress();
              }}
              className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-lg border border-rose-300 dark:border-rose-800 text-rose-700 dark:text-rose-300 hover:bg-rose-50 dark:hover:bg-rose-950/40 text-xs font-bold transition-colors cursor-pointer whitespace-nowrap shrink-0"
            >
              <RotateCcw className="w-3.5 h-3.5" />
              <span>تصفير التقدم</span>
            </button>
          </div>
        </div>

        <div className="mt-5 pt-4 border-t border-[#eef2f0] dark:border-[#1c2e2a] flex gap-1.5 overflow-x-auto no-scrollbar">
          {navTabs.map((tab) => {
            const Icon = tab.icon;
            const active = activeTab === tab.id;
            return (
              <button
                key={tab.id}
                type="button"
                onClick={() => {
                  setActiveTab(tab.id);
                  if (tab.id !== 'exams') setActiveExamId(null);
                }}
                className={`inline-flex items-center gap-1.5 px-3.5 py-2 rounded-lg text-xs sm:text-sm font-bold whitespace-nowrap shrink-0 transition-colors cursor-pointer ${
                  active
                    ? 'bg-[#1e3a8a] text-white'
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

      {/* TAB: DASHBOARD */}
      {activeTab === 'dashboard' && (
        <div className="space-y-6">
          <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
            <div className="rounded-xl bg-white dark:bg-[#111c1a] border border-[#dce4e1] dark:border-[#213430] p-5">
              <div className="text-xs text-[#4b615c] dark:text-[#9eb3ae]">
                الإدارات التعليمية
              </div>
              <div className="text-2xl font-extrabold text-[#1e3a8a] dark:text-[#93c5fd] tabular-nums mt-1">
                9
              </div>
              <div className="text-xs text-[#4b615c] dark:text-[#9eb3ae] mt-1">
                نماذج مركزية شاملة
              </div>
            </div>
            <div className="rounded-xl bg-white dark:bg-[#111c1a] border border-[#dce4e1] dark:border-[#213430] p-5">
              <div className="text-xs text-[#4b615c] dark:text-[#9eb3ae]">
                النماذج المُنجزة
              </div>
              <div className="text-2xl font-extrabold text-emerald-700 dark:text-emerald-400 tabular-nums mt-1">
                {completedCount} / 9
              </div>
              <div className="text-xs text-[#4b615c] dark:text-[#9eb3ae] mt-1 tabular-nums">
                التقدم العام {progressPct}%
              </div>
            </div>
            <div className="rounded-xl bg-white dark:bg-[#111c1a] border border-[#dce4e1] dark:border-[#213430] p-5">
              <div className="text-xs text-[#4b615c] dark:text-[#9eb3ae]">
                أعلى درجة محققة
              </div>
              <div className="text-2xl font-extrabold text-amber-700 dark:text-amber-300 tabular-nums mt-1">
                {bestScore} <span className="text-sm font-semibold">/ 40</span>
              </div>
              <div className="text-xs text-[#4b615c] dark:text-[#9eb3ae] mt-1">
                مقياس الاختبار النهائي
              </div>
            </div>
            <div className="rounded-xl bg-white dark:bg-[#111c1a] border border-[#dce4e1] dark:border-[#213430] p-5">
              <div className="text-xs text-[#4b615c] dark:text-[#9eb3ae]">
                التدريبات المحلولة
              </div>
              <div className="text-2xl font-extrabold text-[#102420] dark:text-[#eaf1ef] tabular-nums mt-1">
                {answeredCount}
              </div>
              <div className="text-xs text-[#4b615c] dark:text-[#9eb3ae] mt-1">
                سؤالاً تم التحقق منه
              </div>
            </div>
          </div>

          <div className="grid grid-cols-1 lg:grid-cols-3 gap-5">
            <div className="lg:col-span-2 rounded-xl bg-white dark:bg-[#111c1a] border border-[#dce4e1] dark:border-[#213430] p-6 space-y-4">
              <h2 className="text-base font-extrabold text-[#102420] dark:text-[#eaf1ef]">
                أقسام المراجعة التفاعلية
              </h2>
              <p className="text-sm text-[#4b615c] dark:text-[#9eb3ae] leading-relaxed">
                تضم هذه المراجعة أسئلة الاختبارات المركزية من 9 إدارات تعليمية: جدة، الحدود الشمالية، عسير، القصيم، تبوك، الباحة، المنطقة الشرقية، الجوف، والأحساء.
              </p>
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                {[
                  {
                    tab: 'exams' as EngTab,
                    title: 'محاكي الاختبارات المركزية',
                    sub: '9 نماذج كاملة مع تصحيح تلقائي من 40',
                  },
                  {
                    tab: 'grammar' as EngTab,
                    title: 'القواعد اللغوية (Grammar)',
                    sub: '24 سؤالاً منوعاً مع شرح القاعدة',
                  },
                  {
                    tab: 'vocab' as EngTab,
                    title: 'المفردات والتوصيل (Vocabulary)',
                    sub: '3 مجموعات توصيل + 14 سؤال اختيار',
                  },
                  {
                    tab: 'reading' as EngTab,
                    title: 'استيعاب المقروء (Reading)',
                    sub: '9 قطع قراءة مع أسئلة صح/خطأ واختيار',
                  },
                ].map((shortcut) => (
                  <button
                    key={shortcut.tab}
                    type="button"
                    onClick={() => setActiveTab(shortcut.tab)}
                    className="p-4 rounded-lg border border-[#dce4e1] dark:border-[#213430] hover:border-[#1e3a8a] dark:hover:border-[#60a5fa] text-right transition-colors cursor-pointer"
                  >
                    <div className="font-bold text-sm text-[#102420] dark:text-[#eaf1ef]">
                      {shortcut.title}
                    </div>
                    <div className="text-xs text-[#4b615c] dark:text-[#9eb3ae] mt-1">
                      {shortcut.sub}
                    </div>
                  </button>
                ))}
              </div>
            </div>

            <div className="rounded-xl bg-white dark:bg-[#111c1a] border border-[#dce4e1] dark:border-[#213430] overflow-hidden">
              <div className="px-5 py-4 border-b border-[#dce4e1] dark:border-[#213430]">
                <h2 className="text-base font-extrabold text-[#102420] dark:text-[#eaf1ef]">
                  توزيع درجات الاختبار النهائي
                </h2>
              </div>
              <div className="divide-y divide-[#eef2f0] dark:divide-[#1c2e2a] text-sm">
                {[
                  { label: 'التعبير الموجه (Composition)', score: '8 درجات' },
                  { label: 'استيعاب المقروء (Reading)', score: '9 درجات' },
                  { label: 'القواعد (Grammar)', score: '9 درجات' },
                  { label: 'المفردات (Vocabulary)', score: '9 درجات' },
                  { label: 'الإملاء (Orthography)', score: '5 درجات' },
                ].map((row) => (
                  <div
                    key={row.label}
                    className="flex items-center justify-between px-5 py-3"
                  >
                    <span className="text-[#334843] dark:text-[#c7d6d2]">
                      {row.label}
                    </span>
                    <span className="font-bold text-[#102420] dark:text-[#eaf1ef] tabular-nums">
                      {row.score}
                    </span>
                  </div>
                ))}
                <div className="flex items-center justify-between px-5 py-3.5 bg-[#1e3a8a] text-white font-extrabold">
                  <span>المجموع الكلي</span>
                  <span className="tabular-nums">40 درجة</span>
                </div>
              </div>
            </div>
          </div>
        </div>
      )}

      {/* TAB: EXAMS */}
      {activeTab === 'exams' && !activeExam && (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
          {ENGLISH_CENTRAL_EXAMS.map((ex) => {
            const score = completedExams[ex.id];
            const done = score !== undefined;
            return (
              <div
                key={ex.id}
                className="rounded-xl bg-white dark:bg-[#111c1a] border border-[#dce4e1] dark:border-[#213430] p-5 flex flex-col justify-between gap-4"
              >
                <div>
                  <div className="flex items-center justify-between text-xs text-[#4b615c] dark:text-[#9eb3ae] mb-2 tabular-nums">
                    <span>نموذج كامل</span>
                    <span
                      className={
                        done
                          ? 'font-bold text-emerald-700 dark:text-emerald-400'
                          : ''
                      }
                    >
                      {done ? `${score} / 40` : '40 درجة'}
                    </span>
                  </div>
                  <h3 className="text-lg font-extrabold text-[#102420] dark:text-[#eaf1ef]">
                    {ex.region}
                  </h3>
                  <p className="text-xs text-[#4b615c] dark:text-[#9eb3ae] mt-1">
                    يشمل: القراءة، القواعد، المفردات، الإملاء
                  </p>
                </div>
                <button
                  type="button"
                  onClick={() => openExam(ex.id)}
                  className={`w-full py-2.5 rounded-lg text-sm font-bold transition-colors cursor-pointer ${
                    done
                      ? 'bg-[#eef2f0] dark:bg-[#182724] text-[#102420] dark:text-[#eaf1ef] hover:bg-[#e1e8e5] dark:hover:bg-[#213430]'
                      : 'bg-[#1e3a8a] hover:bg-[#172f6e] text-white'
                  }`}
                >
                  {done ? 'إعادة الاختبار' : 'بدء الاختبار'}
                </button>
              </div>
            );
          })}
        </div>
      )}

      {/* TAB: ACTIVE EXAM RUNNER */}
      {activeTab === 'exams' && activeExam && examBundle && (
        <div className="space-y-5">
          <div className="no-print rounded-xl bg-white dark:bg-[#111c1a] border border-[#dce4e1] dark:border-[#213430] p-4 flex flex-col sm:flex-row sm:items-center justify-between gap-3">
            <div className="flex items-center gap-3">
              <button
                type="button"
                onClick={() => setActiveExamId(null)}
                aria-label="العودة للنماذج"
                className="w-10 h-10 rounded-lg bg-[#eef2f0] dark:bg-[#182724] text-[#102420] dark:text-[#eaf1ef] flex items-center justify-center hover:opacity-85 cursor-pointer"
              >
                <ArrowRight className="w-4 h-4" />
              </button>
              <div>
                <h2 className="font-extrabold text-lg text-[#102420] dark:text-[#eaf1ef]">
                  اختبار {activeExam.region}
                </h2>
                <p className="text-xs text-[#4b615c] dark:text-[#9eb3ae]">
                  الدرجة النهائية تُحتسب من 40 (يُمنح الطالب 8 درجات تقديرية للتعبير الموجه)
                </p>
              </div>
            </div>
            <div className="flex flex-wrap items-center gap-2">
              <button
                type="button"
                onClick={gradeExam}
                className="px-4 py-2 rounded-lg bg-emerald-700 hover:bg-emerald-800 text-white text-sm font-bold transition-colors cursor-pointer whitespace-nowrap shrink-0"
              >
                تصحيح الاختبار
              </button>
              <button
                type="button"
                onClick={() => openExam(activeExam.id)}
                className="px-3.5 py-2 rounded-lg border border-[#dce4e1] dark:border-[#213430] text-[#334843] dark:text-[#c7d6d2] hover:bg-[#eef2f0] dark:hover:bg-[#182724] text-sm font-bold transition-colors cursor-pointer whitespace-nowrap shrink-0"
              >
                إعادة
              </button>
            </div>
          </div>

          {examGraded && (
            <div className="rounded-xl bg-[#1e3a8a] text-white p-6 flex flex-col sm:flex-row items-center justify-between gap-4">
              <div>
                <div className="text-xs text-blue-100">
                  نتيجة المحاكاة التقديرية
                </div>
                <div className="text-2xl font-extrabold mt-0.5">
                  {examGraded.finalScore >= 35
                    ? 'ممتاز جداً! مستوى مشرّف'
                    : examGraded.finalScore >= 28
                    ? 'جيد جداً! استمر في المراجعة'
                    : 'حاول مرة أخرى لتحقيق درجة أعلى'}
                </div>
                <div className="text-xs text-blue-100 mt-1 tabular-nums">
                  أجبت بشكل صحيح على {examGraded.correct} من {examGraded.total}{' '}
                  سؤال موضوعي ({examGraded.objectiveScore}/32) + 8 درجات تقديرية للتعبير.
                </div>
              </div>
              <div className="text-center shrink-0 tabular-nums">
                <div className="text-4xl font-extrabold text-amber-300">
                  {examGraded.finalScore}
                </div>
                <div className="text-xs text-blue-100">من 40</div>
              </div>
            </div>
          )}

          {/* Reading Section */}
          <div className="rounded-xl bg-white dark:bg-[#111c1a] border border-[#dce4e1] dark:border-[#213430] p-5 sm:p-6 space-y-4">
            <div className="flex items-center justify-between border-b border-[#eef2f0] dark:border-[#1c2e2a] pb-3">
              <h3 className="font-extrabold text-[#102420] dark:text-[#eaf1ef]">
                1. استيعاب المقروء (Reading Comprehension)
              </h3>
              <span className="text-xs font-bold text-[#1e3a8a] dark:text-[#93c5fd]">
                9 درجات
              </span>
            </div>
            <p className="en-block text-sm leading-7 bg-[#f5f7f6] dark:bg-[#162421] p-4 rounded-lg text-[#223531] dark:text-[#dce7e4] whitespace-pre-line">
              {examBundle.reading.text}
            </p>
            <div className="space-y-3">
              {examBundle.reading.questions.slice(0, 4).map((q, i) => {
                const key = `rd-${i}`;
                const options =
                  q.type === 'mcq' ? q.options || [] : ['True', 'False'];
                const correctIdx =
                  q.type === 'mcq' ? (q.answer as number) : q.answer ? 0 : 1;
                const chosen = examSelections[key];
                const isCorrect = chosen === correctIdx;
                return (
                  <div
                    key={key}
                    className={`print-avoid-break p-4 rounded-lg border ${
                      examGraded
                        ? isCorrect
                          ? 'border-emerald-500 bg-emerald-50/40 dark:bg-emerald-950/30'
                          : 'border-rose-400 bg-rose-50/40 dark:bg-rose-950/30'
                        : 'border-[#dce4e1] dark:border-[#213430]'
                    }`}
                  >
                    <p className="en-block font-semibold text-sm text-[#102420] dark:text-[#eaf1ef] mb-2.5">
                      {i + 1}. {q.q}
                    </p>
                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-2 en-block">
                      {options.map((opt, oi) => (
                        <label
                          key={oi}
                          className="flex items-center gap-2 p-2.5 rounded-lg border border-[#dce4e1] dark:border-[#213430] bg-white dark:bg-[#0e1816] text-sm cursor-pointer"
                        >
                          <input
                            type="radio"
                            name={key}
                            checked={chosen === oi}
                            onChange={() =>
                              setExamSelections((prev) => ({
                                ...prev,
                                [key]: oi,
                              }))
                            }
                            className="accent-[#1e3a8a]"
                          />
                          <span>{opt}</span>
                        </label>
                      ))}
                    </div>
                    {examGraded && (
                      <div
                        className={`mt-2 text-xs font-bold ${
                          isCorrect
                            ? 'text-emerald-700 dark:text-emerald-300'
                            : 'text-rose-700 dark:text-rose-300'
                        }`}
                      >
                        {isCorrect
                          ? 'إجابة صحيحة'
                          : `إجابة خاطئة — الصحيح: ${options[correctIdx]}`}
                      </div>
                    )}
                    {showAnswerKey && !examGraded && (
                      <div className="mt-2 text-xs font-bold text-emerald-700 dark:text-emerald-300">
                        Key: {options[correctIdx]}
                      </div>
                    )}
                  </div>
                );
              })}
            </div>
          </div>

          {/* Grammar / Vocab / Orthography sections */}
          {[
            { title: '2. القواعد اللغوية (Grammar)', marks: '9 درجات', prefix: 'gr', items: examBundle.grammars },
            { title: '3. المفردات (Vocabulary)', marks: '9 درجات', prefix: 'vc', items: examBundle.vocabs },
            { title: '4. الإملاء (Orthography)', marks: '5 درجات', prefix: 'or', items: examBundle.orthos },
          ].map((group) => (
            <div
              key={group.prefix}
              className="rounded-xl bg-white dark:bg-[#111c1a] border border-[#dce4e1] dark:border-[#213430] p-5 sm:p-6 space-y-4"
            >
              <div className="flex items-center justify-between border-b border-[#eef2f0] dark:border-[#1c2e2a] pb-3">
                <h3 className="font-extrabold text-[#102420] dark:text-[#eaf1ef]">
                  {group.title}
                </h3>
                <span className="text-xs font-bold text-[#1e3a8a] dark:text-[#93c5fd]">
                  {group.marks}
                </span>
              </div>
              <div className="space-y-3">
                {group.items.map((q, i) => {
                  const key = `${group.prefix}-${i}`;
                  const chosen = examSelections[key];
                  const isCorrect = chosen === q.answer;
                  return (
                    <div
                      key={key}
                      className={`print-avoid-break p-4 rounded-lg border ${
                        examGraded
                          ? isCorrect
                            ? 'border-emerald-500 bg-emerald-50/40 dark:bg-emerald-950/30'
                            : 'border-rose-400 bg-rose-50/40 dark:bg-rose-950/30'
                          : 'border-[#dce4e1] dark:border-[#213430]'
                      }`}
                    >
                      <p className="en-block font-semibold text-sm text-[#102420] dark:text-[#eaf1ef] mb-2.5">
                        {i + 1}. {q.q}
                      </p>
                      <div className="grid grid-cols-1 sm:grid-cols-2 gap-2 en-block">
                        {q.options.map((opt, oi) => (
                          <label
                            key={oi}
                            className="flex items-center gap-2 p-2.5 rounded-lg border border-[#dce4e1] dark:border-[#213430] bg-white dark:bg-[#0e1816] text-sm cursor-pointer"
                          >
                            <input
                              type="radio"
                              name={key}
                              checked={chosen === oi}
                              onChange={() =>
                                setExamSelections((prev) => ({
                                  ...prev,
                                  [key]: oi,
                                }))
                              }
                              className="accent-[#1e3a8a]"
                            />
                            <span>{opt}</span>
                          </label>
                        ))}
                      </div>
                      {examGraded && (
                        <div
                          className={`mt-2 text-xs font-bold ${
                            isCorrect
                              ? 'text-emerald-700 dark:text-emerald-300'
                              : 'text-rose-700 dark:text-rose-300'
                          }`}
                        >
                          {isCorrect
                            ? 'إجابة صحيحة'
                            : `إجابة خاطئة — الصحيح: ${q.options[q.answer]}`}
                        </div>
                      )}
                      {showAnswerKey && !examGraded && (
                        <div className="mt-2 text-xs font-bold text-emerald-700 dark:text-emerald-300">
                          Key: {q.options[q.answer]}
                        </div>
                      )}
                    </div>
                  );
                })}
              </div>
            </div>
          ))}
        </div>
      )}

      {/* TAB: GRAMMAR */}
      {activeTab === 'grammar' && (
        <div className="space-y-4">
          <div className="rounded-xl bg-white dark:bg-[#111c1a] border border-[#dce4e1] dark:border-[#213430] p-5 flex flex-col sm:flex-row sm:items-center justify-between gap-3">
            <div>
              <h2 className="font-extrabold text-lg text-[#102420] dark:text-[#eaf1ef]">
                بنك أسئلة القواعد (Grammar)
              </h2>
              <p className="text-sm text-[#4b615c] dark:text-[#9eb3ae]">
                اختر الإجابة الصحيحة للحصول على تغذية راجعة فورية مع شرح القاعدة.
              </p>
            </div>
            <button
              type="button"
              onClick={() => {
                const next = { ...practiceAnswers };
                ENGLISH_GRAMMAR_QUESTIONS.forEach((q) => delete next[`gr-${q.id}`]);
                setPracticeAnswers(next);
              }}
              className="inline-flex items-center gap-1.5 self-start sm:self-auto px-3.5 py-2 rounded-lg border border-[#dce4e1] dark:border-[#213430] text-xs font-bold cursor-pointer hover:bg-[#eef2f0] dark:hover:bg-[#182724]"
            >
              <RotateCcw className="w-3.5 h-3.5" />
              <span>إعادة التدريب</span>
            </button>
          </div>
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            {ENGLISH_GRAMMAR_QUESTIONS.map((q, i) => (
              <EngMCQCard
                key={q.id}
                item={q}
                index={i}
                showAnswerKey={showAnswerKey}
                selected={practiceAnswers[`gr-${q.id}`]}
                onSelect={(idx) => handlePracticeSelect(`gr-${q.id}`, idx)}
              />
            ))}
          </div>
        </div>
      )}

      {/* TAB: VOCABULARY */}
      {activeTab === 'vocab' && (
        <div className="space-y-6">
          {/* Matching Game */}
          <section className="rounded-xl bg-white dark:bg-[#111c1a] border border-[#dce4e1] dark:border-[#213430] p-5 sm:p-6 space-y-4">
            <div className="flex flex-wrap items-center justify-between gap-3">
              <div>
                <h2 className="font-extrabold text-lg text-[#102420] dark:text-[#eaf1ef]">
                  لعبة توصيل الكلمات بمعانيها
                </h2>
                <p className="text-xs text-[#4b615c] dark:text-[#9eb3ae] mt-0.5">
                  انقر على الكلمة من العمود الأيسر ثم المعنى المناسب لها من العمود الأيمن.
                </p>
              </div>
              <div className="flex items-center gap-2">
                <select
                  aria-label="اختر مجموعة التوصيل"
                  value={matchSetIdx}
                  onChange={(e) => resetMatchingSet(Number(e.target.value))}
                  className="rounded-lg border border-[#dce4e1] dark:border-[#213430] bg-[#f5f7f6] dark:bg-[#162421] px-3 py-1.5 text-xs font-bold"
                >
                  {ENGLISH_MATCH_SETS.map((s, idx) => (
                    <option key={idx} value={idx}>
                      {s.title}
                    </option>
                  ))}
                </select>
                <button
                  type="button"
                  onClick={() => resetMatchingSet(matchSetIdx)}
                  className="px-3 py-1.5 rounded-lg bg-[#1e3a8a] text-white text-xs font-bold cursor-pointer hover:bg-[#172f6e]"
                >
                  إعادة
                </button>
              </div>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 en-block">
              <div className="space-y-2">
                <div className="text-xs font-bold text-[#4b615c] dark:text-[#9eb3ae]">
                  Words
                </div>
                {ENGLISH_MATCH_SETS[matchSetIdx].pairs.map((p) => {
                  const matched = matchedWords.includes(p.word);
                  const active = selectedWord === p.word;
                  return (
                    <button
                      key={p.word}
                      type="button"
                      disabled={matched}
                      onClick={() => setSelectedWord(p.word)}
                      className={`w-full text-left p-3 rounded-lg border text-sm font-bold transition-colors cursor-pointer ${
                        matched
                          ? 'border-emerald-500 bg-emerald-50 dark:bg-emerald-950/40 text-emerald-800 dark:text-emerald-300 opacity-85'
                          : active
                          ? 'border-amber-500 bg-amber-50 dark:bg-amber-950/40 text-[#102420] dark:text-[#eaf1ef]'
                          : 'border-[#dce4e1] dark:border-[#213430] bg-[#f5f7f6] dark:bg-[#162421] text-[#102420] dark:text-[#eaf1ef] hover:border-[#1e3a8a]'
                      }`}
                    >
                      {p.word}
                    </button>
                  );
                })}
              </div>

              <div className="space-y-2">
                <div className="text-xs font-bold text-[#4b615c] dark:text-[#9eb3ae]">
                  Meanings
                </div>
                {shuffledDefs.map((p) => {
                  const matched = matchedWords.includes(p.word);
                  const isWrong = wrongDef === p.word;
                  return (
                    <button
                      key={p.word}
                      type="button"
                      disabled={matched}
                      onClick={() => handleDefClick(p.word)}
                      className={`w-full text-left p-3 rounded-lg border text-sm transition-colors cursor-pointer ${
                        matched
                          ? 'border-emerald-500 bg-emerald-50 dark:bg-emerald-950/40 text-emerald-800 dark:text-emerald-300 opacity-85'
                          : isWrong
                          ? 'shake-error border-rose-500 bg-rose-50 dark:bg-rose-950/40 text-rose-800 dark:text-rose-200'
                          : 'border-[#dce4e1] dark:border-[#213430] bg-white dark:bg-[#111c1a] text-[#334843] dark:text-[#c7d6d2] hover:border-amber-500'
                      }`}
                    >
                      {p.def}
                    </button>
                  );
                })}
              </div>
            </div>

            {matchedWords.length ===
              ENGLISH_MATCH_SETS[matchSetIdx].pairs.length && (
              <div className="rounded-lg bg-emerald-50 dark:bg-emerald-950/40 border border-emerald-200 dark:border-emerald-800 p-3 text-center text-sm font-bold text-emerald-800 dark:text-emerald-200">
                ممتاز! لقد قمت بتوصيل جميع الكلمات بشكل صحيح.
              </div>
            )}
          </section>

          {/* Vocab MCQ */}
          <section className="space-y-4">
            <h2 className="font-extrabold text-lg text-[#102420] dark:text-[#eaf1ef]">
              أسئلة اختيار من متعدد (المفردات)
            </h2>
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              {ENGLISH_VOCAB_QUESTIONS.map((q, i) => (
                <EngMCQCard
                  key={q.id}
                  item={q}
                  index={i}
                  showAnswerKey={showAnswerKey}
                  selected={practiceAnswers[`vc-${q.id}`]}
                  onSelect={(idx) => handlePracticeSelect(`vc-${q.id}`, idx)}
                />
              ))}
            </div>
          </section>
        </div>
      )}

      {/* TAB: READING */}
      {activeTab === 'reading' && (
        <div className="space-y-5">
          <div className="rounded-xl bg-white dark:bg-[#111c1a] border border-[#dce4e1] dark:border-[#213430] p-5 space-y-3">
            <h2 className="font-extrabold text-lg text-[#102420] dark:text-[#eaf1ef]">
              قطع استيعاب المقروء (Reading Comprehension)
            </h2>
            <div className="flex flex-wrap gap-2">
              {ENGLISH_READING_PASSAGES.map((p) => {
                const active = p.id === readingId;
                return (
                  <button
                    key={p.id}
                    type="button"
                    onClick={() => setReadingId(p.id)}
                    className={`px-3 py-1.5 rounded-lg text-xs font-bold border transition-colors cursor-pointer whitespace-nowrap shrink-0 ${
                      active
                        ? 'bg-[#1e3a8a] text-white border-[#1e3a8a]'
                        : 'bg-[#f5f7f6] dark:bg-[#162421] text-[#334843] dark:text-[#c7d6d2] border-[#dce4e1] dark:border-[#213430] hover:border-[#1e3a8a]'
                    }`}
                  >
                    {p.region}: <span className="en-inline">{p.title}</span>
                  </button>
                );
              })}
            </div>
          </div>

          <article className="rounded-xl bg-white dark:bg-[#111c1a] border border-[#dce4e1] dark:border-[#213430] p-5 sm:p-6 space-y-3">
            <div className="flex items-center justify-between gap-2">
              <h3 className="en-block text-lg font-extrabold text-[#102420] dark:text-[#eaf1ef]">
                {currentReading.title}
              </h3>
              <span className="text-xs font-semibold text-[#4b615c] dark:text-[#9eb3ae]">
                {currentReading.region}
              </span>
            </div>
            <p className="en-block text-sm sm:text-base leading-8 text-[#223531] dark:text-[#dce7e4] bg-[#f5f7f6] dark:bg-[#162421] p-5 rounded-lg whitespace-pre-line">
              {currentReading.text}
            </p>
          </article>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            {currentReading.questions.map((q, i) => {
              const item: EngMCQ =
                q.type === 'mcq'
                  ? {
                      id: `${currentReading.id}-${i}`,
                      q: q.q,
                      options: q.options || [],
                      answer: q.answer as number,
                      source: 'اختيار من متعدد',
                    }
                  : {
                      id: `${currentReading.id}-${i}`,
                      q: `${q.q} (True / False)`,
                      options: ['True (T)', 'False (F)'],
                      answer: q.answer ? 0 : 1,
                      source: 'صح / خطأ',
                    };
              return (
                <EngMCQCard
                  key={item.id}
                  item={item}
                  index={i}
                  showAnswerKey={showAnswerKey}
                  selected={practiceAnswers[`rd-${item.id}`]}
                  onSelect={(idx) => handlePracticeSelect(`rd-${item.id}`, idx)}
                />
              );
            })}
          </div>
        </div>
      )}

      {/* TAB: ORTHOGRAPHY */}
      {activeTab === 'orthography' && (
        <div className="space-y-4">
          <div className="rounded-xl bg-white dark:bg-[#111c1a] border border-[#dce4e1] dark:border-[#213430] p-5 flex flex-col sm:flex-row sm:items-center justify-between gap-3">
            <div>
              <h2 className="font-extrabold text-lg text-[#102420] dark:text-[#eaf1ef]">
                الإملاء (Orthography)
              </h2>
              <p className="text-sm text-[#4b615c] dark:text-[#9eb3ae]">
                اختر التهجئة الصحيحة أو الحرف الناقص لإكمال الكلمة.
              </p>
            </div>
            <button
              type="button"
              onClick={() => {
                const next = { ...practiceAnswers };
                ENGLISH_ORTHOGRAPHY_QUESTIONS.forEach(
                  (q) => delete next[`or-${q.id}`]
                );
                setPracticeAnswers(next);
              }}
              className="inline-flex items-center gap-1.5 self-start sm:self-auto px-3.5 py-2 rounded-lg border border-[#dce4e1] dark:border-[#213430] text-xs font-bold cursor-pointer hover:bg-[#eef2f0] dark:hover:bg-[#182724]"
            >
              <RotateCcw className="w-3.5 h-3.5" />
              <span>إعادة المحاولة</span>
            </button>
          </div>
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            {ENGLISH_ORTHOGRAPHY_QUESTIONS.map((q, i) => (
              <EngMCQCard
                key={q.id}
                item={q}
                index={i}
                showAnswerKey={showAnswerKey}
                selected={practiceAnswers[`or-${q.id}`]}
                onSelect={(idx) => handlePracticeSelect(`or-${q.id}`, idx)}
              />
            ))}
          </div>
        </div>
      )}

      {/* TAB: COMPOSITION */}
      {activeTab === 'composition' && (
        <div className="space-y-5">
          <div className="rounded-xl bg-white dark:bg-[#111c1a] border border-[#dce4e1] dark:border-[#213430] p-5 space-y-3">
            <h2 className="font-extrabold text-lg text-[#102420] dark:text-[#eaf1ef]">
              التعبير الموجه (Guided Composition)
            </h2>
            <p className="text-sm text-[#4b615c] dark:text-[#9eb3ae]">
              اختر أحد مواضيع التعبير وتدرب على الكتابة باستخدام الكلمات المساعدة ومعايير التصحيح.
            </p>
            <div className="flex flex-wrap gap-2">
              {ENGLISH_COMPOSITION_TOPICS.map((c) => {
                const active = c.id === compId;
                return (
                  <button
                    key={c.id}
                    type="button"
                    onClick={() => {
                      setCompId(c.id);
                      setCompText('');
                    }}
                    className={`px-3 py-1.5 rounded-lg text-xs font-bold border transition-colors cursor-pointer whitespace-nowrap shrink-0 ${
                      active
                        ? 'bg-[#1e3a8a] text-white border-[#1e3a8a]'
                        : 'bg-[#f5f7f6] dark:bg-[#162421] text-[#334843] dark:text-[#c7d6d2] border-[#dce4e1] dark:border-[#213430] hover:border-[#1e3a8a]'
                    }`}
                  >
                    {c.region}: <span className="en-inline">{c.title}</span>
                  </button>
                );
              })}
            </div>
          </div>

          <div className="grid grid-cols-1 lg:grid-cols-3 gap-5">
            <div className="lg:col-span-2 rounded-xl bg-white dark:bg-[#111c1a] border border-[#dce4e1] dark:border-[#213430] p-5 sm:p-6 space-y-4">
              <div className="flex items-center justify-between">
                <h3 className="en-block text-lg font-extrabold text-[#102420] dark:text-[#eaf1ef]">
                  {currentComp.title}
                </h3>
                <span className="text-xs font-semibold text-[#4b615c] dark:text-[#9eb3ae]">
                  {currentComp.region}
                </span>
              </div>
              <p className="en-block text-sm text-[#223531] dark:text-[#dce7e4] bg-[#f5f7f6] dark:bg-[#162421] p-4 rounded-lg">
                {currentComp.prompt}
              </p>
              <div>
                <div className="text-xs font-bold text-[#4b615c] dark:text-[#9eb3ae] mb-2">
                  الكلمات المساعدة (Guide Words):
                </div>
                <p className="en-block text-sm font-semibold text-[#1e3a8a] dark:text-[#93c5fd] leading-relaxed">
                  {currentComp.words.join(' · ')}
                </p>
              </div>
              <div>
                <textarea
                  rows={7}
                  value={compText}
                  onChange={(e) => setCompText(e.target.value)}
                  placeholder="Start writing your paragraph here in English..."
                  className="en-block w-full p-4 rounded-lg border border-[#dce4e1] dark:border-[#213430] bg-white dark:bg-[#0e1816] text-[#102420] dark:text-[#eaf1ef] text-sm leading-relaxed focus:outline-none focus:ring-2 focus:ring-[#1e3a8a]"
                />
                <div className="flex items-center justify-between mt-2 text-xs tabular-nums">
                  <span
                    className={`font-bold ${
                      compWordCount >= currentComp.minWords
                        ? 'text-emerald-700 dark:text-emerald-400'
                        : 'text-[#4b615c] dark:text-[#9eb3ae]'
                    }`}
                  >
                    عدد الكلمات: {compWordCount} / {currentComp.minWords}
                  </span>
                  <button
                    type="button"
                    onClick={() => setCompText('')}
                    className="text-rose-700 dark:text-rose-400 font-bold hover:underline cursor-pointer"
                  >
                    مسح النص
                  </button>
                </div>
              </div>
            </div>

            <div className="rounded-xl bg-white dark:bg-[#111c1a] border border-[#dce4e1] dark:border-[#213430] p-5 sm:p-6 space-y-3">
              <h4 className="font-extrabold text-[#102420] dark:text-[#eaf1ef] text-sm">
                معايير التصحيح (8 درجات)
              </h4>
              {[
                {
                  title: 'الأفكار (Ideas) — 3-4 درجات',
                  desc: 'تغطية الموضوع واستخدام الكلمات المساعدة بشكل واضح.',
                },
                {
                  title: 'ترابط الجمل والقواعد (Structure) — 2-3 درجات',
                  desc: 'سلامة الأزمنة وبناء الجمل الإنجليزية.',
                },
                {
                  title: 'الإملاء (Spelling) — 1 درجة',
                  desc: 'خلو الفقرة من الأخطاء الإملائية.',
                },
                {
                  title: 'علامات الترقيم (Punctuation) — 1 درجة',
                  desc: 'بدء الجمل بحرف كبير وإنهاؤها بنقطة.',
                },
              ].map((crit) => (
                <label
                  key={crit.title}
                  className="flex items-start gap-2.5 p-3 rounded-lg bg-[#f5f7f6] dark:bg-[#162421] text-xs cursor-pointer"
                >
                  <input
                    type="checkbox"
                    className="mt-0.5 accent-[#1e3a8a]"
                  />
                  <div>
                    <div className="font-bold text-[#102420] dark:text-[#eaf1ef]">
                      {crit.title}
                    </div>
                    <div className="text-[#4b615c] dark:text-[#9eb3ae] mt-0.5 leading-relaxed">
                      {crit.desc}
                    </div>
                  </div>
                </label>
              ))}
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
