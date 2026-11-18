import { createContext, useCallback, useContext, useMemo, useRef, useState } from "react";
import "./Feedback.css";

const FeedbackContext = createContext(null);

export function FeedbackProvider({ children }) {
  const [toasts, setToasts] = useState([]);
  const [confirmState, setConfirmState] = useState(null);
  const toastId = useRef(0);

  const removeToast = useCallback((id) => {
    setToasts((prev) => prev.filter((toast) => toast.id !== id));
  }, []);

  const showToast = useCallback((type, message) => {
    if (!message) return;
    const id = ++toastId.current;
    setToasts((prev) => [...prev, { id, type, message }]);
    window.setTimeout(() => removeToast(id), 3500);
  }, [removeToast]);

  const toast = useMemo(() => ({
    success: (message) => showToast("success", message),
    error: (message) => showToast("error", message),
    info: (message) => showToast("info", message),
    warning: (message) => showToast("warning", message),
  }), [showToast]);

  const confirm = useCallback((options) => {
    const config = typeof options === "string" ? { message: options } : (options || {});
    return new Promise((resolve) => {
      setConfirmState({
        title: config.title || "Please confirm",
        message: config.message || "Are you sure you want to continue?",
        confirmText: config.confirmText || "Confirm",
        cancelText: config.cancelText || "Cancel",
        danger: Boolean(config.danger),
        resolve,
      });
    });
  }, []);

  const closeConfirm = (result) => {
    if (confirmState?.resolve) confirmState.resolve(result);
    setConfirmState(null);
  };

  return (
    <FeedbackContext.Provider value={{ toast, confirm }}>
      {children}

      <div className="toast-stack" aria-live="polite">
        {toasts.map((item) => (
          <div key={item.id} className={`toast-item toast-${item.type}`} role="status">
            <span className="toast-dot" />
            <p>{item.message}</p>
            <button type="button" className="toast-close" onClick={() => removeToast(item.id)} aria-label="Close">
              ×
            </button>
          </div>
        ))}
      </div>

      {confirmState && (
        <div className="confirm-overlay" onClick={() => closeConfirm(false)}>
          <div className="confirm-dialog" onClick={(event) => event.stopPropagation()} role="dialog" aria-modal="true">
            <h3>{confirmState.title}</h3>
            <p>{confirmState.message}</p>
            <div className="confirm-actions">
              <button type="button" className="confirm-cancel" onClick={() => closeConfirm(false)}>
                {confirmState.cancelText}
              </button>
              <button
                type="button"
                className={confirmState.danger ? "confirm-ok confirm-danger" : "confirm-ok"}
                onClick={() => closeConfirm(true)}
              >
                {confirmState.confirmText}
              </button>
            </div>
          </div>
        </div>
      )}
    </FeedbackContext.Provider>
  );
}

export function useFeedback() {
  const context = useContext(FeedbackContext);
  if (!context) {
    throw new Error("useFeedback must be used inside FeedbackProvider");
  }
  return context;
}
