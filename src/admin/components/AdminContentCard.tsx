import React from 'react';

export interface AdminContentCardProps {
  children: React.ReactNode;
  interactive?: boolean;
  padding?: 'none' | 'sm' | 'md' | 'lg';
  className?: string;
  onClick?: () => void;
}

const paddingClasses: Record<NonNullable<AdminContentCardProps['padding']>, string> = {
  none: '',
  sm: 'p-4',
  md: 'p-5 sm:p-6',
  lg: 'p-6 sm:p-8',
};

export const AdminContentCard: React.FC<AdminContentCardProps> = ({
  children,
  interactive = false,
  padding = 'md',
  className = '',
  onClick,
}) => {
  return (
    <div
      onClick={onClick}
      className={`rounded-2xl border border-slate-200/90 bg-white shadow-[0_1px_2px_rgba(15,23,42,0.04)] ${
        interactive
          ? 'transition-all hover:border-[#2563EB]/35 hover:shadow-[0_6px_18px_rgba(15,23,42,0.06)]'
          : ''
      } ${paddingClasses[padding]} ${className}`}
    >
      {children}
    </div>
  );
};
