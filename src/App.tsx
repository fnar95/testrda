import { useCallback, useEffect, useState } from 'react';
import { Moon, Printer, Sun } from 'lucide-react';
import {
  PortalProgress,
  SciencePrintMode,
  SubjectId,
} from './types/portal';
import { OverviewHome } from './components/OverviewHome';
import { ScienceSection } from './components/ScienceSection';
import { EnglishSection } from './components/EnglishSection';
import { MathSection } from './components/MathSection';
import { LughatiSection } from './components/LughatiSection';
import { PrintModal } from './components/PrintModal';
import { Toast, ToastMessage } from './components/Toast';

const STORAGE_KEY = 'rida_qattan_unified_portal_1447_v1';

const DEFAULT_PROGRESS: PortalProgress = {
  scienceAnswers: {},
  englishCompletedExams: {},
  englishAnsweredCount: 0,
  mathAnswers: {},
  lughatiAnswers: {},
  darkMode: false,
  fontScale: 1,
};

function loadProgress(): PortalProgress {
  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    if (!raw) return DEFAULT_PROGRESS;
    const parsed = JSON.parse(raw) as Partial<PortalProgress>;
    return {
      ...DEFAULT_PROGRESS,
      ...parsed,
      scienceAnswers: parsed.scienceAnswers || {},
      englishCompletedExams: parsed.englishCompletedExams || {},
      mathAnswers: parsed.mathAnswers || {},
      lughatiAnswers: parsed.lughatiAnswers || {},
    };
  } catch {
    return DEFAULT_PROGRESS;
  }
}

export default function App() {
  const [activeSubject, setActiveSubject] = useState<SubjectId>(
    SubjectId.OVERVIEW
  );
  const [progress, setProgress] = useState<PortalProgress>(loadProgress);
  const [toasts, setToasts] = useState<ToastMessage[]>([]);
  const [printModalOpen, setPrintModalOpen] = useState(false);
  const [sciencePrintMode, setSciencePrintMode] =
    useState<SciencePrintMode | null>(null);

  const notify = useCallback(
    (text: string, tone: 'success' | 'info' | 'error' = 'success') => {
      const id = Date.now() + Math.floor(Math.random() * 1000);
      setToasts((prev) => [...prev.slice(-2), { id, text, tone }]);
      setTimeout(() => {
        setToasts((prev) => prev.filter((t) => t.id !== id));
      }, 2600);
    },
    []
  );

  // Sync dark mode and font scale with <html>
  useEffect(() => {
    document.documentElement.classList.toggle('dark', progress.darkMode);
    document.documentElement.style.setProperty(
      '--font-scale',
      String(progress.fontScale)
    );
    try {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(progress));
    } catch {
      // Ignore storage quota errors
    }
  }, [progress]);

  const switchSubject = (subject: SubjectId) => {
    setActiveSubject(subject);
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  const handleHeaderPrint = () => {
    if (activeSubject === SubjectId.SCIENCE) {
      setPrintModalOpen(true);
    } else {
      window.print();
    }
  };

  const handleSciencePrintConfirm = (mode: SciencePrintMode) => {
    setSciencePrintMode(mode);
    setPrintModalOpen(false);
    setTimeout(() => {
      window.print();
    }, 100);
  };

  const handleResetAll = () => {
    setProgress((prev) => ({
      ...DEFAULT_PROGRESS,
      darkMode: prev.darkMode,
      fontScale: prev.fontScale,
    }));
    notify('تم تصفير جميع الإجابات والتقدم المحفوظ', 'info');
  };

  const navItems: { id: SubjectId; label: string }[] = [
    { id: SubjectId.OVERVIEW, label: 'الرئيسية' },
    { id: SubjectId.SCIENCE, label: 'العلوم' },
    { id: SubjectId.ENGLISH, label: 'الإنجليزية' },
    { id: SubjectId.MATH, label: 'الرياضيات' },
    { id: SubjectId.LUGHATI, label: 'لغتي' },
  ];

  return (
    <div className="min-h-screen flex flex-col">
      {/* Unified 3-Zone Top Navigation Bar */}
      <header className="no-print sticky top-0 z-40 bg-white/95 dark:bg-[#111c1a]/95 backdrop-blur border-b border-[#dce4e1] dark:border-[#213430]">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 h-16 flex items-center justify-between gap-6 sm:gap-8">
          {/* Zone 1: Single-line Brand Wordmark */}
          <button
            type="button"
            onClick={() => switchSubject(SubjectId.OVERVIEW)}
            className="text-base sm:text-lg font-extrabold tracking-tight text-[#102420] dark:text-[#eaf1ef] whitespace-nowrap shrink-0 cursor-pointer hover:text-[#0d6e63] dark:hover:text-[#2dd4bf] transition-colors"
          >
            بوابة الاختبارات المركزية
          </button>

          {/* Zone 2: 5 concise single-line text nav links (Desktop) */}
          <nav
            className="hidden md:flex items-center gap-6 text-sm font-semibold"
            aria-label="المواد الدراسية"
          >
            {navItems.map((item) => {
              const active = activeSubject === item.id;
              return (
                <button
                  key={item.id}
                  type="button"
                  onClick={() => switchSubject(item.id)}
                  className={`py-1 whitespace-nowrap shrink-0 transition-colors cursor-pointer border-b-2 ${
                    active
                      ? 'border-[#0d6e63] dark:border-[#2dd4bf] text-[#0d6e63] dark:text-[#2dd4bf] font-bold'
                      : 'border-transparent text-[#4b615c] dark:text-[#9eb3ae] hover:text-[#102420] dark:hover:text-[#eaf1ef]'
                  }`}
                >
                  {item.label}
                </button>
              );
            })}
          </nav>

          {/* Zone 3: 1 Primary Action */}
          <div className="flex items-center shrink-0">
            <button
              type="button"
              onClick={handleHeaderPrint}
              className="inline-flex items-center gap-2 px-4 py-2 rounded-lg bg-[#0d6e63] hover:bg-[#0a574f] text-white text-xs sm:text-sm font-bold transition-colors cursor-pointer whitespace-nowrap shrink-0"
            >
              <Printer className="w-4 h-4" />
              <span>طباعة / PDF</span>
            </button>
          </div>
        </div>

        {/* Mobile Subject Strip (compact, single line, horizontal scroll) */}
        <nav
          className="md:hidden border-t border-[#eef2f0] dark:border-[#1c2e2a] px-4 py-1.5 flex items-center gap-4 overflow-x-auto no-scrollbar text-xs font-bold"
          aria-label="المواد الدراسية للجوال"
        >
          {navItems.map((item) => {
            const active = activeSubject === item.id;
            return (
              <button
                key={item.id}
                type="button"
                onClick={() => switchSubject(item.id)}
                className={`py-1 whitespace-nowrap shrink-0 border-b-2 transition-colors ${
                  active
                    ? 'border-[#0d6e63] dark:border-[#2dd4bf] text-[#0d6e63] dark:text-[#2dd4bf]'
                    : 'border-transparent text-[#4b615c] dark:text-[#9eb3ae]'
                }`}
              >
                {item.label}
              </button>
            );
          })}
        </nav>
      </header>

      {/* Main Workspace */}
      <main className="flex-1 max-w-7xl w-full mx-auto px-4 sm:px-6 lg:px-8 py-6 sm:py-8 space-y-6">
        {/* Compact Display Controls Toolbar (below header, outside top bar contract) */}
        <div className="no-print flex items-center justify-between gap-4 text-xs text-[#4b615c] dark:text-[#9eb3ae]">
          <div className="truncate">
            الصف الثالث المتوسط · الفصل الدراسي الأول ١٤٤٧هـ
          </div>
          <div className="flex items-center gap-1.5 shrink-0">
            <button
              type="button"
              onClick={() => {
                setProgress((prev) => ({
                  ...prev,
                  fontScale: Math.max(
                    0.85,
                    Number((prev.fontScale - 0.05).toFixed(2))
                  ),
                }));
                notify('تم تصغير حجم الخط', 'info');
              }}
              aria-label="تصغير الخط"
              className="px-2.5 py-1.5 rounded-lg border border-[#dce4e1] dark:border-[#213430] bg-white dark:bg-[#111c1a] text-[#102420] dark:text-[#eaf1ef] font-bold hover:bg-[#eef2f0] dark:hover:bg-[#182724] transition-colors cursor-pointer"
            >
              أ-
            </button>
            <button
              type="button"
              onClick={() => {
                setProgress((prev) => ({
                  ...prev,
                  fontScale: Math.min(
                    1.2,
                    Number((prev.fontScale + 0.05).toFixed(2))
                  ),
                }));
                notify('تم تكبير حجم الخط', 'info');
              }}
              aria-label="تكبير الخط"
              className="px-2.5 py-1.5 rounded-lg border border-[#dce4e1] dark:border-[#213430] bg-white dark:bg-[#111c1a] text-[#102420] dark:text-[#eaf1ef] font-bold hover:bg-[#eef2f0] dark:hover:bg-[#182724] transition-colors cursor-pointer"
            >
              أ+
            </button>
            <button
              type="button"
              onClick={() =>
                setProgress((prev) => ({ ...prev, darkMode: !prev.darkMode }))
              }
              aria-label={progress.darkMode ? 'الوضع النهاري' : 'الوضع الليلي'}
              className="inline-flex items-center gap-1.5 px-2.5 py-1.5 rounded-lg border border-[#dce4e1] dark:border-[#213430] bg-white dark:bg-[#111c1a] text-[#102420] dark:text-[#eaf1ef] font-bold hover:bg-[#eef2f0] dark:hover:bg-[#182724] transition-colors cursor-pointer whitespace-nowrap"
            >
              {progress.darkMode ? (
                <Sun className="w-3.5 h-3.5 text-amber-300" />
              ) : (
                <Moon className="w-3.5 h-3.5 text-[#0d6e63]" />
              )}
              <span className="hidden sm:inline">
                {progress.darkMode ? 'نهاري' : 'ليلي'}
              </span>
            </button>
          </div>
        </div>

        {/* Active Subject View */}
        {activeSubject === SubjectId.OVERVIEW && (
          <OverviewHome
            progress={progress}
            onSelectSubject={switchSubject}
            onResetAll={handleResetAll}
          />
        )}

        {activeSubject === SubjectId.SCIENCE && (
          <ScienceSection
            answers={progress.scienceAnswers}
            onSelectAnswer={(qId, optIdx) =>
              setProgress((prev) => ({
                ...prev,
                scienceAnswers:
                  prev.scienceAnswers[qId] !== undefined
                    ? prev.scienceAnswers
                    : { ...prev.scienceAnswers, [qId]: optIdx },
              }))
            }
            onResetAnswers={() => {
              setProgress((prev) => ({ ...prev, scienceAnswers: {} }));
              notify('تمت إعادة تعيين أسئلة العلوم', 'info');
            }}
            onOpenPrintModal={() => setPrintModalOpen(true)}
            printMode={sciencePrintMode}
          />
        )}

        {activeSubject === SubjectId.ENGLISH && (
          <EnglishSection
            completedExams={progress.englishCompletedExams}
            answeredCount={progress.englishAnsweredCount}
            onRecordAnswer={(inc = 1) =>
              setProgress((prev) => ({
                ...prev,
                englishAnsweredCount: prev.englishAnsweredCount + inc,
              }))
            }
            onRecordExamScore={(examId, score, answered) =>
              setProgress((prev) => ({
                ...prev,
                englishCompletedExams: {
                  ...prev.englishCompletedExams,
                  [examId]: Math.max(
                    prev.englishCompletedExams[examId] || 0,
                    score
                  ),
                },
                englishAnsweredCount: prev.englishAnsweredCount + answered,
              }))
            }
            onResetProgress={() => {
              setProgress((prev) => ({
                ...prev,
                englishCompletedExams: {},
                englishAnsweredCount: 0,
              }));
              notify('تم تصفير تقدم اللغة الإنجليزية', 'info');
            }}
            onNotify={notify}
          />
        )}

        {activeSubject === SubjectId.MATH && (
          <MathSection
            answers={progress.mathAnswers}
            onSelectAnswer={(qId, val) =>
              setProgress((prev) => ({
                ...prev,
                mathAnswers: { ...prev.mathAnswers, [qId]: val },
              }))
            }
            onResetAnswers={() =>
              setProgress((prev) => ({ ...prev, mathAnswers: {} }))
            }
            onNotify={notify}
          />
        )}

        {activeSubject === SubjectId.LUGHATI && (
          <LughatiSection
            answers={progress.lughatiAnswers}
            onSelectAnswer={(key, val) =>
              setProgress((prev) => ({
                ...prev,
                lughatiAnswers: { ...prev.lughatiAnswers, [key]: val },
              }))
            }
            onResetExamAnswers={(examId) => {
              setProgress((prev) => {
                const next = { ...prev.lughatiAnswers };
                const prefix = `${examId}_`;
                Object.keys(next).forEach((k) => {
                  if (k.startsWith(prefix)) delete next[k];
                });
                return { ...prev, lughatiAnswers: next };
              });
            }}
            onNotify={notify}
          />
        )}
      </main>

      {/* Quiet Footer */}
      <footer className="no-print border-t border-[#dce4e1] dark:border-[#213430] bg-white dark:bg-[#111c1a] mt-12">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-6 flex flex-col sm:flex-row items-center justify-between gap-3 text-xs sm:text-sm text-[#4b615c] dark:text-[#9eb3ae]">
          <div className="font-bold text-[#102420] dark:text-[#eaf1ef]">
            جميع الحقوق محفوظة © ١٤٤٧هـ · إعداد وتصميم: المعلم رضا القطان
          </div>
          <div>
            تجميعات الاختبارات المركزية — الصف الثالث المتوسط (الفصل الدراسي الأول)
          </div>
        </div>
      </footer>

      <PrintModal
        open={printModalOpen}
        onClose={() => setPrintModalOpen(false)}
        onConfirm={handleSciencePrintConfirm}
      />

      <Toast messages={toasts} />
    </div>
  );
}
