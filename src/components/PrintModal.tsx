import { useState } from 'react';
import { Printer, X } from 'lucide-react';
import { SciencePrintMode } from '../types/portal';

interface PrintModalProps {
  open: boolean;
  onClose: () => void;
  onConfirm: (mode: SciencePrintMode) => void;
}

export function PrintModal({ open, onClose, onConfirm }: PrintModalProps) {
  const [mode, setMode] = useState<SciencePrintMode>(SciencePrintMode.FULL);

  if (!open) return null;

  const options: { value: SciencePrintMode; title: string; desc: string }[] = [
    {
      value: SciencePrintMode.FULL,
      title: 'النموذج الكامل مع الإجابات',
      desc: 'يشمل الأسئلة، الإجابات النموذجية، بطاقات التصويب، المقارنات التسع، وملخص الأدوات التفاعلية.',
    },
    {
      value: SciencePrintMode.QUESTIONS,
      title: 'نموذج الأسئلة فقط (للاختبار)',
      desc: 'يعرض الأسئلة وجدول تصويب الخطأ دون إظهار الإجابات النموذجية.',
    },
    {
      value: SciencePrintMode.CURRENT,
      title: 'التبويب الحالي فقط',
      desc: 'يطبع القسم المفتوح أمامك حالياً منسقاً على ورق A4.',
    },
  ];

  return (
    <div
      className="no-print fixed inset-0 z-50 flex items-center justify-center bg-black/55 backdrop-blur-[2px] p-4"
      role="dialog"
      aria-modal="true"
      aria-labelledby="print-modal-title"
      onClick={onClose}
    >
      <div
        className="panel-enter w-full max-w-md rounded-xl bg-white dark:bg-[#111c1a] border border-[#dce4e1] dark:border-[#213430] shadow-xl overflow-hidden"
        onClick={(e) => e.stopPropagation()}
      >
        <div className="flex items-center justify-between px-5 py-4 border-b border-[#dce4e1] dark:border-[#213430]">
          <h3
            id="print-modal-title"
            className="font-bold text-base text-[#102420] dark:text-[#eaf1ef]"
          >
            خيارات طباعة مادة العلوم (PDF)
          </h3>
          <button
            type="button"
            onClick={onClose}
            aria-label="إغلاق"
            className="p-1.5 rounded-lg text-[#4b615c] dark:text-[#9eb3ae] hover:bg-[#eef2f0] dark:hover:bg-[#182724] transition-colors cursor-pointer"
          >
            <X className="w-4 h-4" />
          </button>
        </div>

        <div className="p-5 space-y-2.5">
          <p className="text-xs text-[#4b615c] dark:text-[#9eb3ae] mb-3">
            اختر المحتوى المطلوب تصديره أو طباعته على ورق A4:
          </p>
          {options.map((opt) => {
            const selected = mode === opt.value;
            return (
              <label
                key={opt.value}
                className={`flex items-start gap-3 p-3.5 rounded-lg border cursor-pointer transition-colors ${
                  selected
                    ? 'border-[#0d6e63] dark:border-[#2dd4bf] bg-[#eef7f5] dark:bg-[#162925]'
                    : 'border-[#dce4e1] dark:border-[#213430] hover:bg-[#f5f7f6] dark:hover:bg-[#182724]'
                }`}
              >
                <input
                  type="radio"
                  name="sciencePrintMode"
                  checked={selected}
                  onChange={() => setMode(opt.value)}
                  className="mt-1 accent-[#0d6e63]"
                />
                <div>
                  <div className="text-sm font-bold text-[#102420] dark:text-[#eaf1ef]">
                    {opt.title}
                  </div>
                  <div className="text-xs text-[#4b615c] dark:text-[#9eb3ae] mt-0.5 leading-relaxed">
                    {opt.desc}
                  </div>
                </div>
              </label>
            );
          })}
        </div>

        <div className="flex items-center justify-end gap-2 px-5 py-3.5 bg-[#f5f7f6] dark:bg-[#0e1816] border-t border-[#dce4e1] dark:border-[#213430]">
          <button
            type="button"
            onClick={onClose}
            className="px-4 py-2 rounded-lg text-sm font-semibold text-[#4b615c] dark:text-[#9eb3ae] hover:bg-[#e4ebe8] dark:hover:bg-[#182724] transition-colors cursor-pointer"
          >
            إلغاء
          </button>
          <button
            type="button"
            onClick={() => onConfirm(mode)}
            className="inline-flex items-center gap-2 px-4 py-2 rounded-lg text-sm font-bold bg-[#0d6e63] hover:bg-[#0a574f] text-white transition-colors cursor-pointer whitespace-nowrap shrink-0"
          >
            <Printer className="w-4 h-4" />
            <span>بدء الطباعة / حفظ PDF</span>
          </button>
        </div>
      </div>
    </div>
  );
}
