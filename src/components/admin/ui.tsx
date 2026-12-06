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
    <section className="border border-line bg-white">
      <div className="flex items-center justify-between border-b border-line px-5 pt-4 pb-3 lg:px-7">
        <h2 className="text-xl">{title}</h2>
        {actions}
      </div>
      <div className="space-y-5 p-5 lg:p-7">{children}</div>
    </section>
  );
}

export function PageTitle({ children, actions }: { children: ReactNode; actions?: ReactNode }) {
  return (
    <div className="mb-8 flex flex-wrap items-center justify-between gap-3">
      <h1 className="text-4xl leading-tight">{children}</h1>
      {actions}
    </div>
  );
}

export function Badge({ tone = "muted", children }: { tone?: "green" | "amber" | "muted" | "red"; children: ReactNode }) {
  const cls = {
    green: "bg-forest/10 text-forest-deep",
    amber: "bg-gold/20 text-ink",
    muted: "bg-line text-ink",
    red: "bg-red-50 text-danger",
  }[tone];
  return <span className={`inline-block px-2.5 pt-1 pb-0.5 text-sm whitespace-nowrap ${cls}`}>{children}</span>;
}
