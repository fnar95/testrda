import { CheckCircle2, Info, AlertCircle } from 'lucide-react';

export interface ToastMessage {
  id: number;
  text: string;
  tone: 'success' | 'info' | 'error';
}

interface ToastProps {
  messages: ToastMessage[];
}

export function Toast({ messages }: ToastProps) {
  if (messages.length === 0) return null;

  return (
    <div
      className="no-print fixed bottom-5 left-5 z-50 flex flex-col gap-2 pointer-events-none"
      aria-live="polite"
    >
      {messages.map((msg) => {
        const icon =
          msg.tone === 'success' ? (
            <CheckCircle2 className="w-4 h-4 text-emerald-400 shrink-0" />
          ) : msg.tone === 'error' ? (
            <AlertCircle className="w-4 h-4 text-rose-400 shrink-0" />
          ) : (
            <Info className="w-4 h-4 text-amber-300 shrink-0" />
          );

        return (
          <div
            key={msg.id}
            className="panel-enter pointer-events-auto flex items-center gap-2.5 rounded-lg bg-[#102420] text-[#f3f7f6] dark:bg-[#eef4f2] dark:text-[#0b1312] px-4 py-2.5 text-sm font-semibold shadow-lg border border-white/10 dark:border-slate-300"
          >
            {icon}
            <span>{msg.text}</span>
          </div>
        );
      })}
    </div>
  );
}
