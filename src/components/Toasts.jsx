import { useCallback, useMemo, useState } from "react";
import "./toasts.css";

function uid() {
  return Math.random().toString(16).slice(2) + Date.now().toString(16);
}

export function useToasts() {
  const [toasts, setToasts] = useState([]);

  const removeToast = useCallback((id) => {
    setToasts((t) => t.filter((x) => x.id !== id));
  }, []);

  const pushToast = useCallback((t) => {
    const toast = {
      id: uid(),
      type: t.type || "info",
      title: t.title || "Notice",
      message: t.message || "",
      createdAt: Date.now(),
    };
    setToasts((prev) => [...prev, toast]);
    setTimeout(() => removeToast(toast.id), 3200);
  }, [removeToast]);

  return useMemo(() => ({ toasts, pushToast, removeToast }), [toasts, pushToast, removeToast]);
}

export function ToastViewport({ toasts, onDismiss }) {
  return (
    <div className="toasts" aria-live="assertive" aria-relevant="additions">
      {toasts.map((t) => (
        <div key={t.id} className={`toast toast--${t.type}`} role="status">
          <div className="toastIcon" aria-hidden="true">
            <i className={`fa-solid ${t.type === "error" ? "fa-triangle-exclamation" : "fa-circle-info"}`} />
          </div>
          <div className="toastBody">
            <div className="toastTitle">{t.title}</div>
            <div className="toastMsg">{t.message}</div>
          </div>
          <button className="toastClose" type="button" aria-label="Dismiss" onClick={() => onDismiss?.(t.id)}>
            <i className="fa-solid fa-xmark" />
          </button>
        </div>
      ))}
    </div>
  );
}

