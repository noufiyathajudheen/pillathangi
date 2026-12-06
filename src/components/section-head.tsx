import Link from "next/link";
import { IconArrow } from "./icons";

/** A centred heading with a short foil rule; the link to the full list sits under it. */
export function SectionHead({ title, href, more }: { title: string; href?: string; more?: string }) {
  return (
    <div className="flex flex-col items-center text-center">
      <h2 className="section-title">{title}</h2>
      <span className="foil-rule mt-5" aria-hidden />
      {href && more && (
        <Link href={href} className="group mt-3 inline-flex min-h-11 items-center gap-2 text-forest">
          <span className="link-underline">{more}</span>
          <IconArrow className="transition-transform duration-300 ease-weave group-hover:translate-x-1" />
        </Link>
      )}
    </div>
  );
}
