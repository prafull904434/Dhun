import { createContext, useCallback, useContext, useMemo, useRef, useState } from 'react';
import { FiAlertCircle, FiCheckCircle, FiInfo } from 'react-icons/fi';

const ToastContext = createContext(null);

const STYLES = {
  error: { icon: FiAlertCircle, color: 'text-red-400' },
  success: { icon: FiCheckCircle, color: 'text-emerald-400' },
  info: { icon: FiInfo, color: 'text-brand-hover' },
};

export function ToastProvider({ children }) {
  const [toasts, setToasts] = useState([]);
  const nextId = useRef(0);

  const dismiss = useCallback((id) => setToasts((list) => list.filter((t) => t.id !== id)), []);

  const show = useCallback((message, type = 'info') => {
    const id = ++nextId.current;
    setToasts((list) => [...list.slice(-2), { id, message, type }]); // at most 3 on screen
    setTimeout(() => dismiss(id), 3500);
  }, [dismiss]);

  const value = useMemo(() => ({
    show,
    error: (message) => show(message, 'error'),
    success: (message) => show(message, 'success'),
  }), [show]);

  return (
    <ToastContext.Provider value={value}>
      {children}
      <div className="pointer-events-none fixed inset-x-0 bottom-28 z-50 flex flex-col items-center gap-2 px-4" aria-live="polite">
        {toasts.map((toast) => {
          const { icon: Icon, color } = STYLES[toast.type];
          return (
            <div key={toast.id} role="status"
              className="pointer-events-auto flex max-w-md items-center gap-3 rounded-xl border border-line bg-raised px-4 py-3 text-sm shadow-2xl">
              <Icon className={`shrink-0 text-lg ${color}`} />
              <span>{toast.message}</span>
            </div>
          );
        })}
      </div>
    </ToastContext.Provider>
  );
}

export const useToast = () => useContext(ToastContext);
