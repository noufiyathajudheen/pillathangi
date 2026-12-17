import type { ReactNode } from "react";

/** The opening of an inner page: the title set large at the left, its one line beside it, a double rule beneath. */
export function PageHead({ title, intro, children }: { title: string; intro?: ReactNode; children?: ReactNode }) {
  return (
    <div className="container-page pt-12 lg:pt-16">
      <div className="grid gap-x-8 gap-y-4 pb-10 lg:grid-cols-12 lg:items-end lg:pb-12">
        <h1 className="page-title lg:col-span-7">{title}</h1>
        {intro && <p className="lead text-ink-2 lg:col-span-5 lg:pb-2">{intro}</p>}
        {children}
      </div>
      <span className="rule-double" aria-hidden />
    </div>
  );
}
