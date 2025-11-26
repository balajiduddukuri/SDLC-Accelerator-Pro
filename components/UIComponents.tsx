import React, { ReactNode, useEffect } from 'react';
import { XIcon } from './Icons';

interface ButtonProps extends React.ButtonHTMLAttributes<HTMLButtonElement> {
  variant?: 'primary' | 'secondary' | 'ghost' | 'outline' | 'danger';
  size?: 'sm' | 'md' | 'lg';
  children: ReactNode;
}

export const Button: React.FC<ButtonProps> = ({ variant = 'primary', size = 'md', className = '', children, ...props }) => {
  const baseStyles = "inline-flex items-center justify-center font-medium transition-all focus:outline-none focus:ring-2 focus:ring-offset-1 disabled:opacity-50 disabled:cursor-not-allowed rounded-lg active:scale-95";
  
  const variants = {
    primary: "bg-primary-600 text-white hover:bg-primary-700 focus:ring-primary-500 shadow-sm hover:shadow-md border border-transparent",
    secondary: "bg-white text-gray-700 border border-gray-200 hover:bg-gray-50 hover:border-gray-300 focus:ring-gray-200 shadow-sm",
    ghost: "bg-transparent text-gray-600 hover:bg-gray-100 hover:text-gray-900 border border-transparent",
    outline: "bg-transparent text-primary-600 border border-primary-600 hover:bg-primary-50 focus:ring-primary-500",
    danger: "bg-white text-red-600 border border-red-200 hover:bg-red-50 hover:border-red-300 focus:ring-red-500",
  };

  const sizes = {
    sm: "text-xs px-3 py-1.5 gap-1.5",
    md: "text-sm px-4 py-2 gap-2",
    lg: "text-base px-6 py-3 gap-3",
  };

  return (
    <button className={`${baseStyles} ${variants[variant]} ${sizes[size]} ${className}`} {...props}>
      {children}
    </button>
  );
};

export const Card: React.FC<{ children: ReactNode; className?: string; noPadding?: boolean }> = ({ children, className = '', noPadding = false }) => (
  <div className={`bg-white rounded-xl border border-gray-200/75 shadow-sm hover:shadow-md transition-shadow duration-300 ${className}`}>
    {children}
  </div>
);

export const Badge: React.FC<{ children: ReactNode; color?: 'blue' | 'green' | 'yellow' | 'red' | 'gray' | 'purple' }> = ({ children, color = 'gray' }) => {
  const colors = {
    blue: "bg-blue-50 text-blue-700 ring-1 ring-inset ring-blue-700/10",
    green: "bg-green-50 text-green-700 ring-1 ring-inset ring-green-600/20",
    yellow: "bg-yellow-50 text-yellow-800 ring-1 ring-inset ring-yellow-600/20",
    red: "bg-red-50 text-red-700 ring-1 ring-inset ring-red-600/10",
    gray: "bg-gray-50 text-gray-600 ring-1 ring-inset ring-gray-500/10",
    purple: "bg-purple-50 text-purple-700 ring-1 ring-inset ring-purple-700/10",
  };

  return (
    <span className={`inline-flex items-center px-2 py-1 rounded-md text-xs font-medium ${colors[color]}`}>
      {children}
    </span>
  );
};

// --- Toast System ---

export interface ToastMessage {
  id: string;
  type: 'success' | 'error' | 'info';
  message: string;
}

export const ToastContainer: React.FC<{ toasts: ToastMessage[]; removeToast: (id: string) => void }> = ({ toasts, removeToast }) => {
  return (
    <div className="fixed bottom-4 right-4 z-50 flex flex-col gap-2 pointer-events-none">
      {toasts.map((toast) => (
        <Toast key={toast.id} toast={toast} onClose={() => removeToast(toast.id)} />
      ))}
    </div>
  );
};

const Toast: React.FC<{ toast: ToastMessage; onClose: () => void }> = ({ toast, onClose }) => {
  useEffect(() => {
    const timer = setTimeout(() => {
      onClose();
    }, 4000);
    return () => clearTimeout(timer);
  }, [onClose]);

  const styles = {
    success: "bg-white border-l-4 border-green-500 text-gray-800",
    error: "bg-white border-l-4 border-red-500 text-gray-800",
    info: "bg-slate-800 border-l-4 border-blue-500 text-white",
  };

  const icons = {
    success: <span className="text-green-500">✓</span>,
    error: <span className="text-red-500">!</span>,
    info: <span className="text-blue-400">ℹ</span>,
  };

  return (
    <div className={`pointer-events-auto min-w-[300px] max-w-md p-4 rounded-lg shadow-lg flex items-start gap-3 transform transition-all animate-slide-in ${styles[toast.type]}`}>
      <div className="mt-0.5">{icons[toast.type]}</div>
      <p className="text-sm font-medium flex-1">{toast.message}</p>
      <button onClick={onClose} className="text-gray-400 hover:text-gray-600">
        <XIcon />
      </button>
    </div>
  );
};