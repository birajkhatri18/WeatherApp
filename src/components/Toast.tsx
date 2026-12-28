import { useEffect } from "react";
import { AnimatePresence, motion } from "motion/react";
import { AlertTriangle, CheckCircle2, Info, X } from "lucide-react";
import { useAppStore, type ToastTone } from "../store/useAppStore";

const ICONS: Record<ToastTone, typeof Info> = {
  info: Info,
  success: CheckCircle2,
  error: AlertTriangle,
};

const TONE_CLASS: Record<ToastTone, string> = {
  info: "text-accent",
  success: "text-emerald-500",
  error: "text-rose-500",
};

export function Toast() {
  const toast = useAppStore((s) => s.toast);
  const dismiss = useAppStore((s) => s.dismissToast);

  useEffect(() => {
    if (!toast) return;
    const id = toast.id;
    const timer = window.setTimeout(() => dismiss(id), 3800);
    return () => window.clearTimeout(timer);
  }, [toast, dismiss]);

  const Icon = toast ? ICONS[toast.tone] : Info;

  return (
    <div
      className="pointer-events-none fixed inset-x-0 bottom-5 z-[70] flex justify-center px-4"
      role="status"
      aria-live="polite"
    >
      <AnimatePresence>
        {toast && (
          <motion.div
            key={toast.id}
            initial={{ opacity: 0, y: 18, scale: 0.96 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            exit={{ opacity: 0, y: 10, scale: 0.97 }}
            transition={{ duration: 0.22, ease: "easeOut" }}
            className="glass-strong pointer-events-auto flex max-w-md items-center gap-2.5 rounded-full px-4 py-2.5 text-sm font-medium text-ink"
          >
            <Icon size={17} className={`shrink-0 ${TONE_CLASS[toast.tone]}`} />
            <span className="min-w-0">{toast.message}</span>
            <button
              type="button"
              onClick={() => dismiss(toast.id)}
              aria-label="Dismiss notification"
              className="ml-1 grid size-6 shrink-0 place-items-center rounded-full text-faint transition hover:bg-chip hover:text-ink"
            >
              <X size={14} />
            </button>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
}
