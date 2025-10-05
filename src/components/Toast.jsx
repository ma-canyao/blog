import React, { useState, useEffect } from 'react';
import { createPortal } from 'react-dom';
import { CheckCircle, XCircle, AlertCircle, X } from 'lucide-react';

const toastTypes = {
  success: {
    icon: CheckCircle,
    bgColor: 'bg-green-50 dark:bg-green-900/30',
    borderColor: 'border-green-200 dark:border-green-800',
    textColor: 'text-green-800 dark:text-green-200',
    iconColor: 'text-green-600 dark:text-green-400'
  },
  error: {
    icon: XCircle,
    bgColor: 'bg-red-50 dark:bg-red-900/30',
    borderColor: 'border-red-200 dark:border-red-800',
    textColor: 'text-red-800 dark:text-red-200',
    iconColor: 'text-red-600 dark:text-red-400'
  },
  warning: {
    icon: AlertCircle,
    bgColor: 'bg-yellow-50 dark:bg-yellow-900/30',
    borderColor: 'border-yellow-200 dark:border-yellow-800',
    textColor: 'text-yellow-800 dark:text-yellow-200',
    iconColor: 'text-yellow-600 dark:text-yellow-400'
  },
  info: {
    icon: AlertCircle,
    bgColor: 'bg-blue-50 dark:bg-blue-900/30',
    borderColor: 'border-blue-200 dark:border-blue-800',
    textColor: 'text-blue-800 dark:text-blue-200',
    iconColor: 'text-blue-600 dark:text-blue-400'
  }
};

let toastId = 0;
const toastCallbacks = new Set();

export const toast = {
  show: (message, type = 'info', duration = 3000) => {
    const id = toastId++;
    toastCallbacks.forEach(callback => callback({ id, message, type, duration }));
    return id;
  },
  success: (message, duration) => toast.show(message, 'success', duration),
  error: (message, duration) => toast.show(message, 'error', duration),
  warning: (message, duration) => toast.show(message, 'warning', duration),
  info: (message, duration) => toast.show(message, 'info', duration),
};

export function ToastContainer() {
  const [toasts, setToasts] = useState([]);

  useEffect(() => {
    const handleToast = (toastData) => {
      setToasts(prev => [...prev, toastData]);

      if (toastData.duration > 0) {
        setTimeout(() => {
          setToasts(prev => prev.filter(t => t.id !== toastData.id));
        }, toastData.duration);
      }
    };

    toastCallbacks.add(handleToast);

    return () => {
      toastCallbacks.delete(handleToast);
    };
  }, []);

  const removeToast = (id) => {
    setToasts(prev => prev.filter(t => t.id !== id));
  };

  if (toasts.length === 0) return null;

  return createPortal(
    <div className="fixed top-24 right-4 z-[9999] space-y-2 max-w-md">
      {toasts.map((toast) => {
        const config = toastTypes[toast.type];
        const Icon = config.icon;

        return (
          <div
            key={toast.id}
            className={`${config.bgColor} ${config.borderColor} border rounded-lg p-4 shadow-lg animate-slide-in-right`}
          >
            <div className="flex items-start justify-between gap-3">
              <div className="flex items-center gap-3 flex-1">
                <Icon className={`w-5 h-5 ${config.iconColor} flex-shrink-0`} />
                <p className={`text-sm ${config.textColor} flex-1`}>{toast.message}</p>
              </div>
              <button
                onClick={() => removeToast(toast.id)}
                className={`${config.textColor} hover:opacity-70 transition-opacity`}
              >
                <X className="w-4 h-4" />
              </button>
            </div>
          </div>
        );
      })}
    </div>,
    document.body
  );
}

