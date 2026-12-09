import React from 'react';
import { AlertCircle, AlertTriangle, Check, Info, LucideIcon } from 'lucide-react';

export type ToastType = 'success' | 'info' | 'warning' | 'error';

export interface ToastData {
  id: number;
  message: string;
  type: ToastType;
}

const TOAST_STYLES: Record<
  ToastType,
  { iconBg: string; iconColor: string; Icon: LucideIcon }
> = {
  success: {
    iconBg: '#E8F1EC',
    iconColor: '#2E6B4E',
    Icon: Check,
  },
  info: {
    iconBg: '#F3F4F6',
    iconColor: '#1B1B1B',
    Icon: Info,
  },
  warning: {
    iconBg: '#FFF7ED',
    iconColor: '#D97706',
    Icon: AlertTriangle,
  },
  error: {
    iconBg: '#FEF2F2',
    iconColor: '#E53935',
    Icon: AlertCircle,
  },
};

export const TastyToast: React.FC<{ toast: ToastData | null }> = ({ toast }) => {
  if (!toast) return null;

  const { iconBg, iconColor, Icon } = TOAST_STYLES[toast.type];

  return (
    <div
      key={toast.id}
      role="status"
      aria-live="polite"
      className="fixed top-5 left-1/2 z-[70] max-w-[calc(100vw-32px)] bg-white border border-[#E6E6E6] text-[#1B1B1B] rounded-full pl-2 pr-4 py-2 shadow-[0_10px_28px_rgba(0,0,0,0.12)] flex items-center gap-2.5 pointer-events-none animate-tasty-toast"
    >
      <span
        className="w-7 h-7 rounded-full flex items-center justify-center shrink-0"
        style={{ backgroundColor: iconBg, color: iconColor }}
      >
        <Icon size={15} strokeWidth={2.4} />
      </span>
      <span className="text-[13px] font-medium text-[#1B1B1B] leading-snug truncate">
        {toast.message}
      </span>
    </div>
  );
};
