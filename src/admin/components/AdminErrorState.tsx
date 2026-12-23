import React from 'react';
import { AlertCircle, RefreshCw, X } from 'lucide-react';

export interface AdminErrorStateProps {
  title?: string;
  message: string;
  onRetry?: () => void;
  retryLabel?: string;
  onDismiss?: () => void;
  className?: string;
}

export const AdminErrorState: React.FC<AdminErrorStateProps> = ({
  title,
  message,
  onRetry,
  retryLabel = 'Tentar novamente',
  onDismiss,
  className = '',
}) => {
  return (
    <div
      role="alert"
      className={`flex items-start justify-between gap-3 rounded-xl border border-rose-200 bg-rose-50 px-4 py-3 text-rose-800 ${className}`}
    >
      <div className="flex items-start gap-2.5 min-w-0">
        <AlertCircle className="mt-0.5 h-4 w-4 shrink-0 text-rose-600" />
        <div className="space-y-0.5 text-sm min-w-0">
          {title && <p className="break-words font-semibold text-rose-900">{title}</p>}
          <p className="break-words text-xs leading-relaxed text-rose-800">{message}</p>
          {onRetry && (
            <button
              type="button"
              onClick={onRetry}
              className="mt-2 inline-flex min-h-[38px] items-center gap-1.5 rounded-lg border border-rose-300 bg-white px-3 py-1.5 text-xs font-semibold text-rose-700 transition-colors hover:bg-rose-100/60 sm:min-h-0 sm:px-2.5 sm:py-1"
            >
              <RefreshCw className="h-3.5 w-3.5 shrink-0" />
              {retryLabel}
            </button>
          )}
        </div>
      </div>
      {onDismiss && (
        <button
          type="button"
          onClick={onDismiss}
          aria-label="Fechar aviso"
          className="inline-flex min-h-[36px] min-w-[36px] shrink-0 items-center justify-center rounded-md p-1.5 text-rose-500 transition-colors hover:bg-rose-100 hover:text-rose-800 sm:min-h-0 sm:min-w-0 sm:p-1"
        >
          <X className="h-4 w-4" />
        </button>
      )}
    </div>
  );
};
