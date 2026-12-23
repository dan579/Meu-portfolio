import React from 'react';

export type AdminStatusVariant =
  | 'published'
  | 'draft'
  | 'archived'
  | 'complete'
  | 'incomplete'
  | 'bilingual'
  | 'info'
  | 'warning'
  | 'neutral';

export interface AdminStatusBadgeProps {
  variant?: AdminStatusVariant;
  label: string;
  dot?: boolean;
  icon?: React.ReactNode;
  className?: string;
}

const variantClasses: Record<AdminStatusVariant, { wrapper: string; dot: string }> = {
  published: {
    wrapper: 'bg-emerald-50 text-emerald-700 border-emerald-200',
    dot: 'bg-emerald-500',
  },
  draft: {
    wrapper: 'bg-amber-50 text-amber-800 border-amber-200',
    dot: 'bg-amber-500',
  },
  archived: {
    wrapper: 'bg-slate-100 text-slate-600 border-slate-200',
    dot: 'bg-slate-400',
  },
  complete: {
    wrapper: 'bg-emerald-50 text-emerald-700 border-emerald-200',
    dot: 'bg-emerald-500',
  },
  incomplete: {
    wrapper: 'bg-amber-50 text-amber-800 border-amber-200',
    dot: 'bg-amber-500',
  },
  bilingual: {
    wrapper: 'bg-cyan-50 text-cyan-800 border-cyan-200',
    dot: 'bg-[#06B6D4]',
  },
  info: {
    wrapper: 'bg-blue-50 text-[#1D4ED8] border-blue-200',
    dot: 'bg-[#2563EB]',
  },
  warning: {
    wrapper: 'bg-rose-50 text-rose-700 border-rose-200',
    dot: 'bg-rose-500',
  },
  neutral: {
    wrapper: 'bg-slate-100 text-slate-700 border-slate-200',
    dot: 'bg-slate-400',
  },
};

export const AdminStatusBadge: React.FC<AdminStatusBadgeProps> = ({
  variant = 'neutral',
  label,
  dot = false,
  icon,
  className = '',
}) => {
  const styles = variantClasses[variant];
  return (
    <span
      className={`inline-flex max-w-full items-center gap-1.5 rounded-md border px-2 py-0.5 text-[11px] font-semibold tracking-tight whitespace-normal break-words sm:whitespace-nowrap ${styles.wrapper} ${className}`}
    >
      {dot && <span className={`h-1.5 w-1.5 shrink-0 rounded-full ${styles.dot}`} />}
      {icon}
      <span>{label}</span>
    </span>
  );
};
