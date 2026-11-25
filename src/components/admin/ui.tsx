import type { ReactNode } from "react";

export function Field({ label, hint, children, className = "" }: { label: string; hint?: string; children: ReactNode; className?: string }) {
  return (
    <label className={`block text-sm ${className}`}>
      <span className="mb-1 block text-xs text-muted">{label}</span>
      {children}
      {hint && <span className="mt-1 block text-xs text-muted">{hint}</span>}
    </label>
  );
}

export function Card({ title, children, actions }: { title: string; children: ReactNode; actions?: ReactNode }) {
  return (
    <section className="border border-line bg-white">
      <div className="flex items-center justify-between border-b border-line px-5 py-3">
        <h2 className="font-medium">{title}</h2>
        {actions}
      </div>
      <div className="space-y-4 p-5">{children}</div>
    </section>
  );
}

export function PageTitle({ children, actions }: { children: ReactNode; actions?: ReactNode }) {
  return (
    <div className="mb-6 flex flex-wrap items-center justify-between gap-3">
      <h1 className="font-serif text-4xl">{children}</h1>
      {actions}
    </div>
  );
}

export function Badge({ tone = "muted", children }: { tone?: "green" | "amber" | "muted" | "red"; children: ReactNode }) {
  const cls = {
    green: "bg-forest/10 text-forest",
    amber: "bg-sand/40 text-ink",
    muted: "bg-line text-muted",
    red: "bg-red-50 text-red-700",
  }[tone];
  return <span className={`inline-block rounded px-2 py-0.5 text-xs ${cls}`}>{children}</span>;
}
