import type { ReactNode } from "react";

export function Field({ label, hint, children, className = "" }: { label: string; hint?: string; children: ReactNode; className?: string }) {
  return (
    <label className={`block ${className}`}>
      <span className="mb-1 block text-sm">{label}</span>
      {children}
      {hint && <span className="mt-1 block text-sm text-muted">{hint}</span>}
    </label>
  );
}

export function Card({ title, children, actions }: { title: string; children: ReactNode; actions?: ReactNode }) {
  return (
    <section className="border border-rule bg-paper">
      <div className="flex items-center justify-between border-b border-rule px-5 pt-4 pb-3 lg:px-7">
        <h2 className="text-[1.25rem]">{title}</h2>
        {actions}
      </div>
      <div className="space-y-5 p-5 lg:p-7">{children}</div>
    </section>
  );
}

export function PageTitle({ children, actions }: { children: ReactNode; actions?: ReactNode }) {
  return (
    <div className="mb-8 flex flex-wrap items-center justify-between gap-3">
      <h1 className="text-[2.25rem] leading-tight">{children}</h1>
      {actions}
    </div>
  );
}

export function Badge({ tone = "muted", children }: { tone?: "green" | "amber" | "muted" | "red"; children: ReactNode }) {
  const cls = {
    green: "bg-accent-tint text-accent-2",
    amber: "bg-paper-3 text-ink",
    muted: "bg-rule text-ink",
    red: "bg-paper-2 text-error",
  }[tone];
  return <span className={`inline-block px-2.5 pt-1 pb-0.5 text-sm whitespace-nowrap ${cls}`}>{children}</span>;
}
