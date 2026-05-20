import { useState, useCallback } from "react";

let toastFn = null;

export const toast = {
  success: (msg) => toastFn?.("success", msg),
  error: (msg) => toastFn?.("error", msg),
};

export default function ToastContainer() {
  const [toasts, setToasts] = useState([]);

  toastFn = useCallback((type, message) => {
    const id = Date.now();
    setToasts((p) => [...p, { id, type, message }]);
    setTimeout(() => setToasts((p) => p.filter((t) => t.id !== id)), 3000);
  }, []);

  return (
    <div className="toast-container">
      {toasts.map((t) => (
        <div key={t.id} className={`toast toast-${t.type}`}>
          {t.type === "success" ? "✅" : "❌"} {t.message}
        </div>
      ))}
    </div>
  );
}
