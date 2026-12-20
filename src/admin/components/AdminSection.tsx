import React from 'react';

export interface AdminSectionProps {
  title?: string;
  description?: string;
  actions?: React.ReactNode;
  children: React.ReactNode;
  id?: string;
  className?: string;
}

export const AdminSection: React.FC<AdminSectionProps> = ({
  title,
  description,
  actions,
  children,
  id,
  className = '',
}) => {
  return (
    <section id={id} className={`space-y-4 ${className}`}>
      {(title || description || actions) && (
        <div className="flex flex-col gap-2 sm:flex-row sm:items-end sm:justify-between">
          <div className="space-y-0.5">
            {title && (
              <h2 className="font-display text-base font-semibold tracking-tight text-[#172033]">
                {title}
              </h2>
            )}
            {description && (
              <p className="text-xs leading-relaxed text-slate-500">
                {description}
              </p>
            )}
          </div>
          {actions && <div className="flex flex-wrap items-center gap-2 shrink-0">{actions}</div>}
        </div>
      )}
      {children}
    </section>
  );
};
