import React from 'react';
import { Loader2 } from 'lucide-react';

export interface AdminLoadingStateProps {
  label?: string;
  compact?: boolean;
  className?: string;
}

export const AdminLoadingState: React.FC<AdminLoadingStateProps> = ({
  label = 'Carregando informações...',
  compact = false,
  className = '',
}) => {
  return (
    <div
      className={`flex flex-col items-center justify-center gap-3 px-4 text-center text-slate-500 ${
        compact ? 'py-10' : 'min-h-[320px] py-16'
      } ${className}`}
      role="status"
      aria-live="polite"
    >
      <Loader2 className="h-7 w-7 animate-spin text-[#2563EB]" />
      {label && <p className="text-xs font-medium text-slate-500">{label}</p>}
    </div>
  );
};
