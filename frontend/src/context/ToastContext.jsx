import { createContext, useContext, useState, useCallback } from "react";
import { Icon } from "@iconify/react";

const ToastContext = createContext(null);

let idSeq = 0;

export function ToastProvider({ children }) {
  const [toasts, setToasts] = useState([]);

  const dismiss = useCallback((id) => {
    setToasts((t) => t.filter((x) => x.id !== id));
  }, []);

  const push = useCallback(
    (message, kind = "success") => {
      const id = ++idSeq;
      setToasts((t) => [...t, { id, message, kind }]);
      setTimeout(() => dismiss(id), 4000);
    },
    [dismiss]
  );

  const toast = {
    success: (m) => push(m, "success"),
    error: (m) => push(m, "error"),
    info: (m) => push(m, "info"),
  };

  const icons = {
    success: "lucide:check-circle-2",
    error: "lucide:alert-triangle",
    info: "lucide:info",
  };
  const colors = {
    success: "var(--success, #166534)",
    error: "var(--error, #b91c1c)",
    info: "var(--brand)",
  };

  return (
    <ToastContext.Provider value={toast}>
      {children}
      <div className="fixed bottom-6 right-6 z-[100] flex flex-col gap-3 max-w-[calc(100vw-3rem)]">
        {toasts.map((t) => (
          <div
            key={t.id}
            role="status"
            className="card flex items-start gap-3 px-4 py-3 min-w-[260px] shadow-lg"
            style={{ borderLeft: `3px solid ${colors[t.kind]}` }}
          >
            <Icon icon={icons[t.kind]} className="w-5 h-5 mt-0.5 shrink-0" style={{ color: colors[t.kind] }} />
            <p className="text-sm leading-relaxed" style={{ color: "var(--text-1)" }}>{t.message}</p>
            <button
              onClick={() => dismiss(t.id)}
              className="ml-auto shrink-0 opacity-50 hover:opacity-100"
              aria-label="Dismiss"
            >
              <Icon icon="lucide:x" className="w-4 h-4" />
            </button>
          </div>
        ))}
      </div>
    </ToastContext.Provider>
  );
}

export function useToast() {
  const ctx = useContext(ToastContext);
  if (!ctx) throw new Error("useToast must be used within ToastProvider");
  return ctx;
}