"use client";

import React, { createContext, useContext, useState, useCallback, ReactNode } from "react";
import { CheckCircle2, AlertTriangle, XCircle, Info, Zap, X } from "lucide-react";

type ToastType = "success" | "error" | "warning" | "info" | "spark";

interface Toast {
  id: string;
  type: ToastType;
  title?: string;
  message: string;
}

interface ConfirmModalState {
  isOpen: boolean;
  title: string;
  message: string;
  confirmText?: string;
  cancelText?: string;
  variant?: "danger" | "lime" | "violet";
  onConfirm: () => void;
  onCancel?: () => void;
}

interface ToastContextType {
  toast: {
    success: (msg: string, title?: string) => void;
    error: (msg: string, title?: string) => void;
    warning: (msg: string, title?: string) => void;
    info: (msg: string, title?: string) => void;
    spark: (msg: string, title?: string) => void;
  };
  confirmDialog: (options: {
    title: string;
    message: string;
    confirmText?: string;
    cancelText?: string;
    variant?: "danger" | "lime" | "violet";
    onConfirm: () => void;
  }) => void;
}

const ToastContext = createContext<ToastContextType | undefined>(undefined);

export function ToastProvider({ children }: { children: ReactNode }) {
  const [toasts, setToasts] = useState<Toast[]>([]);
  const [confirmModal, setConfirmModal] = useState<ConfirmModalState | null>(null);

  const addToast = useCallback((type: ToastType, message: string, title?: string) => {
    const id = Math.random().toString(36).substring(2, 9);
    setToasts((prev) => [...prev, { id, type, message, title }]);
    setTimeout(() => {
      setToasts((prev) => prev.filter((t) => t.id !== id));
    }, 4500);
  }, []);

  const removeToast = useCallback((id: string) => {
    setToasts((prev) => prev.filter((t) => t.id !== id));
  }, []);

  const confirmDialog = useCallback((options: {
    title: string;
    message: string;
    confirmText?: string;
    cancelText?: string;
    variant?: "danger" | "lime" | "violet";
    onConfirm: () => void;
  }) => {
    setConfirmModal({
      isOpen: true,
      title: options.title,
      message: options.message,
      confirmText: options.confirmText || "Confirm",
      cancelText: options.cancelText || "Cancel",
      variant: options.variant || "lime",
      onConfirm: () => {
        options.onConfirm();
        setConfirmModal(null);
      },
      onCancel: () => setConfirmModal(null),
    });
  }, []);

  const toastMethods = {
    success: (msg: string, title?: string) => addToast("success", msg, title || "Success!"),
    error: (msg: string, title?: string) => addToast("error", msg, title || "Action Failed"),
    warning: (msg: string, title?: string) => addToast("warning", msg, title || "Caution"),
    info: (msg: string, title?: string) => addToast("info", msg, title || "GrowVia Notice"),
    spark: (msg: string, title?: string) => addToast("spark", msg, title || "⚡ Sparks Update"),
  };

  return (
    <ToastContext.Provider value={{ toast: toastMethods, confirmDialog }}>
      {children}

      {/* Tactile Neo-Bento Floating Toasts */}
      <div className="fixed bottom-6 right-6 z-50 flex flex-col gap-3 max-w-sm w-full pointer-events-none">
        {toasts.map((t) => {
          let bgAccent = "bg-white";
          let borderAccent = "border-[#18181B]";
          let Icon = Info;
          let iconColor = "text-[#18181B]";

          if (t.type === "success") {
            Icon = CheckCircle2;
            iconColor = "text-[#18181B]";
            bgAccent = "bg-[#A3E635]";
          } else if (t.type === "spark") {
            Icon = Zap;
            iconColor = "text-[#18181B]";
            bgAccent = "bg-[#A3E635]";
          } else if (t.type === "warning") {
            Icon = AlertTriangle;
            iconColor = "text-[#18181B]";
            bgAccent = "bg-[#F59E0B]";
          } else if (t.type === "error") {
            Icon = XCircle;
            iconColor = "text-white";
            bgAccent = "bg-[#EF4444]";
          } else if (t.type === "info") {
            Icon = Info;
            iconColor = "text-white";
            bgAccent = "bg-[#8B5CF6]";
          }

          return (
            <div
              key={t.id}
              className={`pointer-events-auto flex items-start gap-3 p-4 rounded-2xl bg-white border-[1.5px] border-[#18181B] shadow-[4px_4px_0px_#18181B] transition-all transform animate-in slide-in-from-bottom-3 duration-200`}
            >
              <div className={`p-2 rounded-xl border-[1.5px] border-[#18181B] shadow-[2px_2px_0px_#18181B] ${bgAccent} ${iconColor}`}>
                <Icon className="w-5 h-5" />
              </div>
              <div className="flex-1 min-w-0 pt-0.5">
                {t.title && <div className="font-heading font-bold text-sm text-[#18181B]">{t.title}</div>}
                <div className="font-body text-xs text-[#18181B]/80 font-medium leading-relaxed mt-0.5">{t.message}</div>
              </div>
              <button
                onClick={() => removeToast(t.id)}
                className="text-[#18181B]/60 hover:text-[#18181B] p-1 rounded-lg hover:bg-black/5"
              >
                <X className="w-4 h-4" />
              </button>
            </div>
          );
        })}
      </div>

      {/* Tactile Neo-Bento Confirmation Modal (Strictly replacing browser confirm) */}
      {confirmModal && confirmModal.isOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-[#18181B]/60 backdrop-blur-sm animate-in fade-in duration-150">
          <div className="bg-white border-[2px] border-[#18181B] rounded-2xl shadow-[6px_6px_0px_#18181B] max-w-md w-full p-6 animate-in zoom-in-95 duration-150">
            <h3 className="font-heading font-extrabold text-xl text-[#18181B] mb-2">{confirmModal.title}</h3>
            <p className="font-body text-sm text-[#18181B]/80 mb-6 leading-relaxed">{confirmModal.message}</p>
            <div className="flex justify-end gap-3">
              <button
                onClick={confirmModal.onCancel}
                className="px-4 py-2 rounded-xl border-[1.5px] border-[#18181B] bg-white font-heading font-bold text-sm text-[#18181B] shadow-[2px_2px_0px_#18181B] hover:translate-x-[-1px] hover:translate-y-[-1px] hover:shadow-[4px_4px_0px_#18181B] transition-all"
              >
                {confirmModal.cancelText}
              </button>
              <button
                onClick={confirmModal.onConfirm}
                className={`px-5 py-2 rounded-xl border-[1.5px] border-[#18181B] font-heading font-bold text-sm shadow-[3px_3px_0px_#18181B] hover:translate-x-[-1px] hover:translate-y-[-1px] hover:shadow-[5px_5px_0px_#18181B] transition-all ${
                  confirmModal.variant === "danger"
                    ? "bg-[#EF4444] text-white"
                    : confirmModal.variant === "violet"
                    ? "bg-[#8B5CF6] text-white"
                    : "bg-[#A3E635] text-[#18181B]"
                }`}
              >
                {confirmModal.confirmText}
              </button>
            </div>
          </div>
        </div>
      )}
    </ToastContext.Provider>
  );
}

export function useToast() {
  const context = useContext(ToastContext);
  if (!context) {
    throw new Error("useToast must be used within a ToastProvider");
  }
  return context;
}
