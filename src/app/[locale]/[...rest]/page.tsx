import { notFound } from "next/navigation";

export function generateStaticParams() {
  // Cache Components needs at least one param set; every address here is a 404.
  return [{ locale: "ml", rest: ["_"] }];
}

/** Unknown addresses show the site's own not-found page instead of the framework's. */
export default function UnknownPage() {
  notFound();
}
