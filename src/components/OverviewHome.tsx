import {
  ArrowLeft,
  BookOpen,
  Calculator,
  FlaskConical,
  Languages,
  RotateCcw,
} from 'lucide-react';
import { PortalProgress, SubjectId } from '../types/portal';
import { SCIENCE_QUIZ_DATA } from '../data/scienceData';
import { ENGLISH_CENTRAL_EXAMS } from '../data/englishData';
import { MATH_EXAMS_DATA } from '../data/mathData';
import { LUGHATI_EXAMS_DATA } from '../data/lughatiData';

interface OverviewHomeProps {
  progress: PortalProgress;
  onSelectSubject: (subject: SubjectId) => void;
  onResetAll: () => void;
}

export function OverviewHome({
  progress,
  onSelectSubject,
  onResetAll,
}: OverviewHomeProps) {
  const scienceAnswered = Object.keys(progress.scienceAnswers).length;
  const scienceCorrect = SCIENCE_QUIZ_DATA.filter(
    (q) => progress.scienceAnswers[q.id] === q.answer
  ).length;

  const englishCompleted = Object.keys(progress.englishCompletedExams).length;
  const englishScores = Object.values(progress.englishCompletedExams);
  const englishBest = englishScores.length ? Math.max(...englishScores) : 0;

  const mathTotalQuestions = MATH_EXAMS_DATA.reduce(
    (sum, e) => sum + e.questions.length,
    0
  );
  const mathAnswered = Object.keys(progress.mathAnswers).length;
  const mathCorrect = MATH_EXAMS_DATA.flatMap((e) => e.questions).filter(
    (q) => progress.mathAnswers[q.id] === q.answer
  ).length;

  const lughatiTotalGradable = LUGHATI_EXAMS_DATA.reduce((sum, exam) => {
    return (
      sum +
      exam.sections.reduce(
        (s, sec) => s + (sec.mcq?.length || 0) + (sec.tf?.length || 0),
        0
      )
    );
  }, 0);
  const lughatiAnswered = Object.keys(progress.lughatiAnswers).length;

  const totalActionsCompleted =
    scienceAnswered +
    progress.englishAnsweredCount +
    mathAnswered +
    lughatiAnswered;

  const subjects = [
    {
      id: SubjectId.SCIENCE,
      index: '01',
      title: 'العلوم',
      meta: '25 سؤالاً · 10 بطاقات تصويب · 9 مقارنات · أداتان تفاعليتان',
      desc: 'بنك أسئلة جدة وتبوك والشرقية والأحساء وحائل، بطاقات تصويب الخطأ القابلة للقلب، جداول المقارنة، حاسبة عمر النصف، ومربع بانيت للوراثة.',
      statLabel: 'تقدم بنك الأسئلة',
      statValue: `${scienceCorrect} صحيح · ${scienceAnswered} / ${SCIENCE_QUIZ_DATA.length}`,
      pct: Math.round((scienceAnswered / SCIENCE_QUIZ_DATA.length) * 100),
      icon: FlaskConical,
      accentText: 'text-[#0d6e63] dark:text-[#2dd4bf]',
      barColor: 'bg-[#0d6e63] dark:bg-[#2dd4bf]',
      cta: 'فتح مراجعة العلوم',
    },
    {
      id: SubjectId.ENGLISH,
      index: '02',
      title: 'اللغة الإنجليزية',
      meta: '9 اختبارات مركزية · 24 قاعدة · 9 قطع قراءة · 6 مواضيع تعبير',
      desc: 'محاكي اختبارات من 40 درجة، بنك القواعد مع الشرح، لعبة توصيل المفردات، قطع استيعاب المقروء، الإملاء، والتعبير الموجه بعداد الكلمات.',
      statLabel: 'النماذج المنجزة',
      statValue: `أعلى درجة ${englishBest}/40 · ${englishCompleted} / ${ENGLISH_CENTRAL_EXAMS.length}`,
      pct: Math.round((englishCompleted / ENGLISH_CENTRAL_EXAMS.length) * 100),
      icon: Languages,
      accentText: 'text-[#1e3a8a] dark:text-[#93c5fd]',
      barColor: 'bg-[#1e3a8a] dark:bg-[#60a5fa]',
      cta: 'فتح مراجعة الإنجليزية',
    },
    {
      id: SubjectId.MATH,
      index: '03',
      title: 'الرياضيات',
      meta: '10 مناطق تعليمية · 27 سؤالاً تفاعلياً · نماذج الإجابة',
      desc: 'تجميعات جدة وتبوك وعسير والباحة ونجران والطائف والحدود الشمالية والجوف وحائل والشرقية مع البحث الفوري ووضع الاختبار والطباعة.',
      statLabel: 'تقدم التدريب',
      statValue: `${mathCorrect} صحيح · ${mathAnswered} / ${mathTotalQuestions}`,
      pct: Math.round((mathAnswered / mathTotalQuestions) * 100),
      icon: Calculator,
      accentText: 'text-[#047857] dark:text-[#34d399]',
      barColor: 'bg-[#047857] dark:bg-[#34d399]',
      cta: 'فتح مراجعة الرياضيات',
    },
    {
      id: SubjectId.LUGHATI,
      index: '04',
      title: 'لغتي الخالدة',
      meta: '8 نماذج وزارية · نصوص قرائية · تراكيب لغوية · إملاء',
      desc: 'نماذج جدة ونجران والباحة والقصيم ومفتاح الإكسبو 2030 وتبوك والحدود الشمالية وحائل المدمج مع وضع التدريب ونماذج الإجابة.',
      statLabel: 'الأسئلة المجابة',
      statValue: `${lughatiAnswered} / ${lughatiTotalGradable} سؤال موضوعي`,
      pct: Math.round((lughatiAnswered / lughatiTotalGradable) * 100),
      icon: BookOpen,
      accentText: 'text-[#155e75] dark:text-[#67e8f9]',
      barColor: 'bg-[#155e75] dark:bg-[#22d3ee]',
      cta: 'فتح مراجعة لغتي',
    },
  ];

  return (
    <div className="panel-enter space-y-10">
      {/* Editorial Hero Section */}
      <section className="rounded-xl bg-white dark:bg-[#111c1a] border border-[#dce4e1] dark:border-[#213430] p-6 sm:p-10">
        <div className="max-w-3xl">
          <p className="text-xs sm:text-sm font-semibold text-[#0d6e63] dark:text-[#2dd4bf] mb-3">
            الصف الثالث المتوسط · الفصل الدراسي الأول ١٤٤٧هـ · إعداد المعلم رضا القطان
          </p>
          <h1
            className="text-2xl sm:text-4xl font-extrabold text-[#102420] dark:text-[#eaf1ef] leading-tight tracking-tight"
            style={{ textWrap: 'balance' }}
          >
            منصة موحدة لمراجعة الاختبارات المركزية في أربع مواد دراسية
          </h1>
          <p className="font-body text-sm sm:text-base text-[#4b615c] dark:text-[#9eb3ae] mt-4 leading-relaxed max-w-2xl">
            تم جمع صفحات المراجعة التفاعلية لمواد العلوم، واللغة الإنجليزية، والرياضيات، ولغتي الخالدة في بوابة واحدة متكاملة مع حفظ تلقائي لتقدمك داخل المتصفح وتنسيق جاهز للطباعة على ورق A4.
          </p>

          <div className="mt-6 flex flex-wrap items-center gap-3">
            <button
              type="button"
              onClick={() => onSelectSubject(SubjectId.SCIENCE)}
              className="inline-flex items-center gap-2 px-5 py-2.5 rounded-lg bg-[#0d6e63] hover:bg-[#0a574f] text-white text-sm font-bold transition-colors cursor-pointer whitespace-nowrap shrink-0"
            >
              <span>ابدأ المراجعة الآن</span>
              <ArrowLeft className="w-4 h-4" />
            </button>
            <button
              type="button"
              onClick={onResetAll}
              className="inline-flex items-center gap-2 px-4 py-2.5 rounded-lg border border-[#dce4e1] dark:border-[#213430] text-[#4b615c] dark:text-[#9eb3ae] hover:bg-[#eef2f0] dark:hover:bg-[#182724] text-sm font-semibold transition-colors cursor-pointer whitespace-nowrap shrink-0"
            >
              <RotateCcw className="w-4 h-4" />
              <span>تصفير التقدم المحفوظ</span>
            </button>
          </div>
        </div>

        {/* Clean single-row summary strip */}
        <div className="mt-8 pt-6 border-t border-[#dce4e1] dark:border-[#213430] grid grid-cols-2 sm:grid-cols-4 gap-6">
          <div>
            <div className="text-xs text-[#4b615c] dark:text-[#9eb3ae]">المواد المشمولة</div>
            <div className="text-2xl font-extrabold text-[#102420] dark:text-[#eaf1ef] tabular-nums mt-1">
              4 مواد
            </div>
          </div>
          <div>
            <div className="text-xs text-[#4b615c] dark:text-[#9eb3ae]">إدارات تعليمية</div>
            <div className="text-2xl font-extrabold text-[#102420] dark:text-[#eaf1ef] tabular-nums mt-1">
              12 منطقة
            </div>
          </div>
          <div>
            <div className="text-xs text-[#4b615c] dark:text-[#9eb3ae]">أدوات تفاعلية</div>
            <div className="text-2xl font-extrabold text-[#102420] dark:text-[#eaf1ef] tabular-nums mt-1">
              4 أدوات
            </div>
          </div>
          <div>
            <div className="text-xs text-[#4b615c] dark:text-[#9eb3ae]">إجمالي المحاولات المحفوظة</div>
            <div className="text-2xl font-extrabold text-[#0d6e63] dark:text-[#2dd4bf] tabular-nums mt-1">
              {totalActionsCompleted}
            </div>
          </div>
        </div>
      </section>

      {/* Four Subjects Grid */}
      <section aria-labelledby="subjects-heading">
        <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-2 mb-5">
          <div>
            <h2
              id="subjects-heading"
              className="text-xl font-extrabold text-[#102420] dark:text-[#eaf1ef]"
            >
              اختر المادة الدراسية
            </h2>
            <p className="text-sm text-[#4b615c] dark:text-[#9eb3ae] mt-0.5">
              يمكنك التنقل بين المواد في أي وقت من الشريط العلوي مع بقاء إجاباتك محفوظة.
            </p>
          </div>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
          {subjects.map((subject) => {
            const Icon = subject.icon;
            return (
              <article
                key={subject.id}
                onClick={() => onSelectSubject(subject.id)}
                className="group cursor-pointer rounded-xl bg-white dark:bg-[#111c1a] border border-[#dce4e1] dark:border-[#213430] hover:border-[#0d6e63]/60 dark:hover:border-[#2dd4bf]/50 p-6 flex flex-col justify-between gap-5 transition-colors"
              >
                <div>
                  <div className="flex items-start justify-between gap-4 mb-3">
                    <div className="flex items-center gap-3">
                      <Icon className={`w-6 h-6 shrink-0 ${subject.accentText}`} />
                      <div>
                        <span className="text-xs font-code tabular-nums text-[#4b615c] dark:text-[#9eb3ae]">
                          {subject.index}.
                        </span>{' '}
                        <h3 className="inline text-xl font-extrabold text-[#102420] dark:text-[#eaf1ef]">
                          {subject.title}
                        </h3>
                      </div>
                    </div>
                  </div>

                  <p className="text-xs font-semibold text-[#4b615c] dark:text-[#9eb3ae] mb-2.5">
                    {subject.meta}
                  </p>

                  <p className="font-body text-sm text-[#334843] dark:text-[#c7d6d2] leading-relaxed">
                    {subject.desc}
                  </p>
                </div>

                <div className="pt-4 border-t border-[#eef2f0] dark:border-[#1c2e2a] space-y-3">
                  <div>
                    <div className="flex items-center justify-between text-xs mb-1.5">
                      <span className="text-[#4b615c] dark:text-[#9eb3ae]">
                        {subject.statLabel}
                      </span>
                      <span className="font-semibold text-[#102420] dark:text-[#eaf1ef] tabular-nums">
                        {subject.statValue}
                      </span>
                    </div>
                    <div className="w-full h-1.5 rounded-full bg-[#eef2f0] dark:bg-[#182724] overflow-hidden">
                      <div
                        className={`h-full rounded-full transition-all duration-300 ${subject.barColor}`}
                        style={{ width: `${Math.min(100, subject.pct)}%` }}
                      />
                    </div>
                  </div>

                  <div className="flex items-center justify-between">
                    <span
                      className={`text-sm font-bold inline-flex items-center gap-1.5 ${subject.accentText}`}
                    >
                      {subject.cta}
                      <ArrowLeft className="w-4 h-4 transition-transform group-hover:-translate-x-1" />
                    </span>
                    <span className="text-xs tabular-nums text-[#4b615c] dark:text-[#9eb3ae]">
                      {subject.pct}%
                    </span>
                  </div>
                </div>
              </article>
            );
          })}
        </div>
      </section>

      {/* Compact Guide / Quick Links Table */}
      <section className="rounded-xl bg-white dark:bg-[#111c1a] border border-[#dce4e1] dark:border-[#213430] overflow-hidden">
        <div className="px-6 py-4 border-b border-[#dce4e1] dark:border-[#213430]">
          <h2 className="text-base font-extrabold text-[#102420] dark:text-[#eaf1ef]">
            ملخص محتويات البوابة الموحدة
          </h2>
        </div>
        <div className="overflow-x-auto">
          <table className="w-full text-sm text-right">
            <thead className="bg-[#f5f7f6] dark:bg-[#162421] text-[#4b615c] dark:text-[#9eb3ae] border-b border-[#dce4e1] dark:border-[#213430]">
              <tr>
                <th className="px-6 py-3 font-bold">المادة</th>
                <th className="px-6 py-3 font-bold">الأقسام والمزايا التفاعلية</th>
                <th className="px-6 py-3 font-bold">حالة الطباعة (A4)</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-[#eef2f0] dark:divide-[#1c2e2a]">
              <tr>
                <td className="px-6 py-3.5 font-bold text-[#102420] dark:text-[#eaf1ef] whitespace-nowrap">
                  العلوم
                </td>
                <td className="px-6 py-3.5 text-[#334843] dark:text-[#c7d6d2]">
                  بنك أسئلة (25) · بطاقات تصويب الخطأ (10) · جداول المقارنات (9) · حاسبة عمر النصف · مربع بانيت
                </td>
                <td className="px-6 py-3.5 text-[#4b615c] dark:text-[#9eb3ae] whitespace-nowrap">
                  خيارات طباعة كاملة / أسئلة فقط / تبويب حالي
                </td>
              </tr>
              <tr>
                <td className="px-6 py-3.5 font-bold text-[#102420] dark:text-[#eaf1ef] whitespace-nowrap">
                  اللغة الإنجليزية
                </td>
                <td className="px-6 py-3.5 text-[#334843] dark:text-[#c7d6d2]">
                  محاكي 9 اختبارات من 40 · القواعد · لعبة توصيل المفردات · 9 قطع قراءة · الإملاء · التعبير الموجه
                </td>
                <td className="px-6 py-3.5 text-[#4b615c] dark:text-[#9eb3ae] whitespace-nowrap">
                  إظهار/إخفاء مفتاح الإجابة والطباعة
                </td>
              </tr>
              <tr>
                <td className="px-6 py-3.5 font-bold text-[#102420] dark:text-[#eaf1ef] whitespace-nowrap">
                  الرياضيات
                </td>
                <td className="px-6 py-3.5 text-[#334843] dark:text-[#c7d6d2]">
                  10 إدارات تعليمية · بحث فوري · وضع الاختبار مع النسبة · ملاحظات الحل النموذجي
                </td>
                <td className="px-6 py-3.5 text-[#4b615c] dark:text-[#9eb3ae] whitespace-nowrap">
                  طباعة الكل أو منطقة محددة
                </td>
              </tr>
              <tr>
                <td className="px-6 py-3.5 font-bold text-[#102420] dark:text-[#eaf1ef] whitespace-nowrap">
                  لغتي الخالدة
                </td>
                <td className="px-6 py-3.5 text-[#334843] dark:text-[#c7d6d2]">
                  8 نماذج وزارية · الفهم القرائي · التراكيب · صح/خطأ · الأسئلة المقالية ونماذج الإجابة
                </td>
                <td className="px-6 py-3.5 text-[#4b615c] dark:text-[#9eb3ae] whitespace-nowrap">
                  طباعة النموذج المحدد
                </td>
              </tr>
            </tbody>
          </table>
        </div>
      </section>
    </div>
  );
}
