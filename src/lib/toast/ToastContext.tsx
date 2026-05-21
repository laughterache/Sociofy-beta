import { createContext, useContext, useState, useCallback, useRef } from "react";
import { motion, AnimatePresence } from "motion/react";
import { IconCheck, IconClose, IconAlertCircle, IconZap } from "@/app/components/ui/Icons";

type ToastType = "success" | "error" | "warning" | "info";

interface Toast {
  id: string;
  message: string;
  type: ToastType;
}

interface ToastContextValue {
  toast: (message: string, type?: ToastType) => void;
  success: (message: string) => void;
  error: (message: string) => void;
  warning: (message: string) => void;
  info: (message: string) => void;
}

const ToastContext = createContext<ToastContextValue | null>(null);

export function useToast(): ToastContextValue {
  const ctx = useContext(ToastContext);
  if (!ctx) throw new Error("useToast must be used within ToastProvider");
  return ctx;
}

const ICONS: Record<ToastType, React.ReactNode> = {
  success: <IconCheck size={14} color="#16a34a" />,
  error: <IconClose size={14} color="#dc2626" />,
  warning: <IconAlertCircle size={14} color="#d97706" />,
  info: <IconZap size={14} color="#2563eb" />,
};

const STYLES: Record<ToastType, string> = {
  success: "bg-white border-emerald-200 shadow-emerald-100",
  error: "bg-white border-red-200 shadow-red-100",
  warning: "bg-white border-amber-200 shadow-amber-100",
  info: "bg-white border-blue-200 shadow-blue-100",
};

export function ToastProvider({ children }: { children: React.ReactNode }) {
  const [toasts, setToasts] = useState<Toast[]>([]);
  const idRef = useRef(0);

  const remove = useCallback((id: string) => {
    setToasts((prev) => prev.filter((t) => t.id !== id));
  }, []);

  const toast = useCallback((message: string, type: ToastType = "info") => {
    const id = `toast-${++idRef.current}`;
    setToasts((prev) => [...prev, { id, message, type }]);
    setTimeout(() => remove(id), 4000);
  }, [remove]);

  const success = useCallback((m: string) => toast(m, "success"), [toast]);
  const error = useCallback((m: string) => toast(m, "error"), [toast]);
  const warning = useCallback((m: string) => toast(m, "warning"), [toast]);
  const info = useCallback((m: string) => toast(m, "info"), [toast]);

  return (
    <ToastContext.Provider value={{ toast, success, error, warning, info }}>
      {children}
      <div className="fixed top-4 right-4 z-[100] flex flex-col gap-2 max-w-sm w-full pointer-events-none">
        <AnimatePresence mode="popLayout">
          {toasts.map((t) => (
            <motion.div
              key={t.id}
              layout
              initial={{ opacity: 0, x: 40, scale: 0.9 }}
              animate={{ opacity: 1, x: 0, scale: 1 }}
              exit={{ opacity: 0, x: 40, scale: 0.9 }}
              transition={{ type: "spring", stiffness: 400, damping: 30 }}
              className={`pointer-events-auto flex items-center gap-3 px-4 py-3 rounded-xl border shadow-lg backdrop-blur-sm ${STYLES[t.type]}`}
            >
              <div className="flex-shrink-0 w-6 h-6 rounded-full bg-gray-50 flex items-center justify-center">
                {ICONS[t.type]}
              </div>
              <p className="text-[13px] font-medium text-[#1e2330] leading-snug">{t.message}</p>
              <button
                onClick={() => remove(t.id)}
                className="flex-shrink-0 ml-auto p-1 rounded-md hover:bg-gray-100 transition-colors"
              >
                <IconClose size={12} color="#9ca3af" />
              </button>
            </motion.div>
          ))}
        </AnimatePresence>
      </div>
    </ToastContext.Provider>
  );
}
