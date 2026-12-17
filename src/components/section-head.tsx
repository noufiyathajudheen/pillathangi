import Link from "next/link";
import { IconArrow } from "./icons";

/** A section's head: set left at section size, the link to the full list at the right edge, a hairline under both. */
export function SectionHead({ title, intro, href, more }: { title: string; intro?: string; href?: string; more?: string }) {
  return (
    <div className="border-b border-rule pb-6">
      <div className="flex flex-wrap items-end justify-between gap-x-8 gap-y-3">
        <h2 className="section-title">{title}</h2>
        {href && more && (
          <Link href={href} className="group inline-flex min-h-11 items-center gap-2 text-accent">
            <span className="link-underline pt-1">{more}</span>
            <IconArrow className="transition-transform duration-[220ms] ease-out group-hover:translate-x-1" />
          </Link>
        )}
      </div>
      {intro && <p className="lead mt-4 text-ink-2">{intro}</p>}
    </div>
  );
}
