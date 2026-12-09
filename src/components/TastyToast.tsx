import React from 'react';

export type ToastType = 'success' | 'info' | 'warning' | 'error';

export interface ToastData {
  id: number;
  message: string;
  type: ToastType;
}

const TOAST_STYLES: Record<
  ToastType,
  { badgeBg: string; ringColor: string }
> = {
  success: {
    badgeBg: '#E8F1EC',
    ringColor: '#2E6B4E',
  },
  info: {
    badgeBg: '#F3F4F6',
    ringColor: '#1B1B1B',
  },
  warning: {
    badgeBg: '#FFF7ED',
    ringColor: '#D97706',
  },
  error: {
    badgeBg: '#FEF2F2',
    ringColor: '#E53935',
  },
};

export const TastyToast: React.FC<{ toast: ToastData | null }> = ({ toast }) => {
  if (!toast) return null;

  const { badgeBg, ringColor } = TOAST_STYLES[toast.type];

  return (
    <div
      key={toast.id}
      role="status"
      aria-live="polite"
      className="fixed top-5 left-1/2 z-[70] max-w-[calc(100vw-32px)] bg-white border border-[#E6E6E6] text-[#1B1B1B] rounded-full pl-2 pr-4 py-1.5 shadow-[0_10px_28px_rgba(0,0,0,0.12)] flex items-center gap-2.5 pointer-events-none animate-tasty-toast"
    >
      <span
        className="relative w-8 h-8 rounded-full flex items-center justify-center shrink-0"
        style={{ backgroundColor: badgeBg }}
      >
        <img
          src="/assets/aistudio/20261204_152352_eed6f56b.png"
          alt="Menuless"
          className="w-5 h-5 object-contain"
        />
        <span
          className="absolute -bottom-0.5 -right-0.5 w-2.5 h-2.5 rounded-full border-[1.5px] border-white"
          style={{ backgroundColor: ringColor }}
        />
      </span>
      <span className="text-[13px] font-medium text-[#1B1B1B] leading-snug truncate">
        {toast.message}
      </span>
    </div>
  );
};
