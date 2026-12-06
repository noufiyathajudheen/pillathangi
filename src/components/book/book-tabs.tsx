"use client";
import { useRef, useState, type KeyboardEvent, type ReactNode } from "react";

/** About / Contents tabs on the book page. Both panels are in the HTML for search engines. */
export function BookTabs({ tabs }: { tabs: { id: string; label: string; content: ReactNode }[] }) {
  const [active, setActive] = useState(tabs[0]?.id);
  const list = useRef<HTMLDivElement>(null);

  const onKey = (e: KeyboardEvent) => {
    const step = e.key === "ArrowRight" ? 1 : e.key === "ArrowLeft" ? -1 : 0;
    if (!step) return;
    e.preventDefault();
    const i = tabs.findIndex((x) => x.id === active);
    const next = tabs[(i + step + tabs.length) % tabs.length].id;
    setActive(next);
    list.current?.querySelector<HTMLElement>(`#tab-${next}`)?.focus();
  };

  return (
    <div>
      <div ref={list} role="tablist" className="flex gap-9 border-b border-line" onKeyDown={onKey}>
        {tabs.map((tab) => (
          <button
            key={tab.id}
            id={`tab-${tab.id}`}
            role="tab"
            type="button"
            tabIndex={active === tab.id ? 0 : -1}
            aria-selected={active === tab.id}
            aria-controls={`panel-${tab.id}`}
            onClick={() => setActive(tab.id)}
            className={`-mb-px min-h-12 border-b-[3px] pt-1 text-lg transition-colors ${active === tab.id ? "border-gold text-forest" : "border-transparent text-muted hover:text-ink"}`}
          >
            {tab.label}
          </button>
        ))}
      </div>
      {tabs.map((tab) => (
        <div key={tab.id} id={`panel-${tab.id}`} role="tabpanel" aria-labelledby={`tab-${tab.id}`} hidden={active !== tab.id} className="pt-8">
          {tab.content}
        </div>
      ))}
    </div>
  );
}
