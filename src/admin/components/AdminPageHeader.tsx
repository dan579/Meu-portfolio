import React from 'react';
import { ChevronRight } from 'lucide-react';
import { Link } from 'react-router-dom';

export interface AdminBreadcrumbItem {
  label: string;
  to?: string;
}

export interface AdminPageHeaderProps {
  title: string;
  description?: string;
  eyebrow?: string;
  icon?: React.ReactNode;
  breadcrumbs?: AdminBreadcrumbItem[];
  actions?: React.ReactNode;
  className?: string;
}

export const AdminPageHeader: React.FC<AdminPageHeaderProps> = ({
  title,
  description,
  eyebrow,
  icon,
  breadcrumbs,
  actions,
  className = '',
}) => {
  return (
    <div className={`space-y-3 ${className}`}>
      {breadcrumbs && breadcrumbs.length > 0 && (
        <nav aria-label="Breadcrumb" className="flex flex-wrap items-center gap-1.5 text-xs text-slate-500">
          {breadcrumbs.map((crumb, idx) => {
            const isLast = idx === breadcrumbs.length - 1;
            return (
              <React.Fragment key={`${crumb.label}-${idx}`}>
                {crumb.to && !isLast ? (
                  <Link
                    to={crumb.to}
                    className="font-medium text-slate-500 transition-colors hover:text-[#2563EB]"
                  >
                    {crumb.label}
                  </Link>
                ) : (
                  <span className={isLast ? 'font-medium text-[#172033]' : 'text-slate-500'}>
                    {crumb.label}
                  </span>
                )}
                {!isLast && <ChevronRight className="h-3.5 w-3.5 text-slate-400" />}
              </React.Fragment>
            );
          })}
        </nav>
      )}

      <div className="flex flex-col gap-4 md:flex-row md:items-end md:justify-between">
        <div className="flex items-start gap-3.5 min-w-0">
          {icon && (
            <div className="flex h-11 w-11 shrink-0 items-center justify-center rounded-xl border border-slate-200 bg-white text-[#2563EB] shadow-xs">
              {icon}
            </div>
          )}
          <div className="space-y-1 min-w-0">
            {eyebrow && (
              <p className="text-[11px] font-semibold uppercase tracking-[0.08em] text-[#2563EB]">
                {eyebrow}
              </p>
            )}
            <h1 className="break-words font-display text-2xl font-bold leading-tight tracking-tight text-[#172033] sm:text-[26px]">
              {title}
            </h1>
            {description && (
              <p className="max-w-3xl break-words text-sm leading-relaxed text-slate-600">
                {description}
              </p>
            )}
          </div>
        </div>

        {actions && (
          <div className="flex w-full flex-wrap items-center gap-2.5 md:w-auto md:shrink-0">
            {actions}
          </div>
        )}
      </div>
    </div>
  );
};
