import { createContext, useContext, useState, useCallback } from 'react';
import { AnimatePresence, motion } from 'framer-motion';
import { CheckCircle2, AlertCircle, Award, X } from 'lucide-react';

const ToastContext = createContext(null);

export function ToastProvider({ children }) {
  const [toasts, setToasts] = useState([]);

  const removeToast = useCallback((id) => {
    setToasts((prev) => prev.filter((t) => t.id !== id));
  }, []);

  const addToast = useCallback(
    ({ title, description = '', type = 'success', duration = 4000 }) => {
      const id = `${Date.now()}-${Math.random().toString(36).slice(2, 7)}`;
      setToasts((prev) => [...prev, { id, title, description, type }]);
      setTimeout(() => removeToast(id), duration);
    },
    [removeToast]
  );

  const showBadgesUnlocked = useCallback(
    (badges) => {
      if (!Array.isArray(badges) || badges.length === 0) return;
      badges.forEach((b) => {
        addToast({
          title: `Badge Unlocked: ${b.name}!`,
          description: b.description,
          type: 'badge',
          duration: 5500,
        });
      });
    },
    [addToast]
  );

  return (
    <ToastContext.Provider value={{ addToast, showBadgesUnlocked }}>
      {children}
      <div className="fixed bottom-4 right-4 z-50 flex flex-col gap-2.5 max-w-sm w-full pointer-events-none px-4 sm:px-0">
        <AnimatePresence>
          {toasts.map((t) => (
            <motion.div
              key={t.id}
              initial={{ opacity: 0, y: 16, scale: 0.96 }}
              animate={{ opacity: 1, y: 0, scale: 1 }}
              exit={{ opacity: 0, y: 8, scale: 0.96 }}
              className={`pointer-events-auto flex items-start gap-3 rounded-2xl border p-4 shadow-lg backdrop-blur-md ${
                t.type === 'error'
                  ? 'bg-rose-50/95 border-rose-200 text-rose-900'
                  : t.type === 'badge'
                    ? 'bg-slate-900 text-white border-emerald-500/40'
                    : 'bg-white/95 border-emerald-200 text-slate-900'
              }`}
            >
              <div className="mt-0.5 shrink-0">
                {t.type === 'error' ? (
                  <AlertCircle className="w-5 h-5 text-rose-500" />
                ) : t.type === 'badge' ? (
                  <Award className="w-5 h-5 text-emerald-400" />
                ) : (
                  <CheckCircle2 className="w-5 h-5 text-emerald-500" />
                )}
              </div>
              <div className="flex-1 min-w-0">
                <p className="text-sm font-semibold leading-snug">{t.title}</p>
                {t.description && (
                  <p
                    className={`text-xs mt-0.5 leading-relaxed ${
                      t.type === 'badge' ? 'text-slate-300' : 'text-slate-600'
                    }`}
                  >
                    {t.description}
                  </p>
                )}
              </div>
              <button
                onClick={() => removeToast(t.id)}
                className="shrink-0 opacity-60 hover:opacity-100 transition-opacity"
                aria-label="Close notification"
              >
                <X className="w-4 h-4" />
              </button>
            </motion.div>
          ))}
        </AnimatePresence>
      </div>
    </ToastContext.Provider>
  );
}

export function useToast() {
  const ctx = useContext(ToastContext);
  if (!ctx) throw new Error('useToast must be used inside ToastProvider');
  return ctx;
}
