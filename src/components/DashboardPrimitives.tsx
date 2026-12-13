import type { ReactNode } from 'react';

export function Icon({ name, className = '' }: { name: string; className?: string }) {
  const paths: Record<string, ReactNode> = {
    activity: <path d="M2 12h5l3-8 4 16 3-8h5" />,
    reset: (
      <>
        <path d="M3 10a9 9 0 1 1 2 8M3 4v6h6" />
      </>
    ),
    down: (
      <>
        <path d="M12 3v16m-5-5 5 5 5-5M4 4h3m10 0h3" />
      </>
    ),
    calendar: (
      <>
        <rect x="3" y="5" width="18" height="16" rx="2" />
        <path d="M7 3v4m10-4v4M3 11h18m-11 5h4" />
      </>
    ),
    globe: (
      <>
        <circle cx="12" cy="12" r="9" />
        <ellipse cx="12" cy="12" rx="4" ry="9" />
        <path d="M3 12h18" />
      </>
    ),
    info: (
      <>
        <circle cx="12" cy="12" r="9" />
        <path d="M12 11v6m0-10v1" />
      </>
    ),
    arrow: <path d="m8 4 8 8-8 8" />,
    layers: (
      <>
        <path d="m12 3 10 5-10 5L2 8Zm-9 9 9 5 9-5m-18 5 9 5 9-5" />
      </>
    ),
  };

  return (
    <svg
      className={`h-5 w-5 shrink-0 ${className}`}
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth="1.75"
      strokeLinecap="round"
      strokeLinejoin="round"
      aria-hidden="true"
    >
      {paths[name] || paths.activity}
    </svg>
  );
}

export function Panel({
  title,
  subtitle,
  children,
  extra,
  className = '',
}: {
  title: string;
  subtitle: string;
  children: ReactNode;
  extra?: ReactNode;
  className?: string;
}) {
  return (
    <section
      className={`min-w-0 rounded-xl border border-slate-200/90 bg-white shadow-[0_1px_3px_rgba(20,45,78,0.04)] ${className}`}
    >
      <div className="flex items-start justify-between gap-3 px-4 pt-3.5 pb-1.5">
        <div className="min-w-0">
          <h2 className="text-[15.5px] font-semibold tracking-tight text-[#142D4E]">
            {title}
          </h2>
          <p className="mt-0.5 text-[13px] leading-snug text-slate-600">{subtitle}</p>
        </div>
        {extra && <div className="shrink-0">{extra}</div>}
      </div>
      {children}
    </section>
  );
}
