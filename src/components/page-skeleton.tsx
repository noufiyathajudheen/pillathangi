/**
 * Shown for the moment a slug page reads its URL. Mirrors the page's own opening
 * (the cover well beside the title for a book, a ruled head for everything else) so nothing jumps when it lands.
 */
export function PageSkeleton({ variant = "page" }: { variant?: "book" | "page" }) {
  const bar = "block h-4 bg-paper-3";
  if (variant === "book") {
    return (
      <div className="container-page pt-6 pb-24" aria-busy="true">
        <span className={`${bar} mt-4 mb-10 w-56`} />
        <div className="grid gap-x-16 gap-y-10 lg:grid-cols-[minmax(0,5fr)_minmax(0,7fr)] xl:gap-x-20">
          <div className="flex justify-center border-y border-rule-2 bg-paper-2 px-10 py-10 sm:py-14 lg:py-16">
            <span className="aspect-[2/3] w-full max-w-52 border border-rule bg-paper sm:max-w-64 lg:max-w-72" />
          </div>
          <div className="space-y-5 pt-2">
            <span className="block h-12 w-3/4 bg-paper-3" />
            <span className={`${bar} w-1/2`} />
            <span className={`${bar} w-1/3`} />
            <span className="block h-12 w-full bg-paper-2" />
          </div>
        </div>
      </div>
    );
  }
  return (
    <div aria-busy="true">
      <div className="container-page pt-12 lg:pt-16">
        <span className="mb-10 block h-14 w-96 max-w-full bg-paper-3 lg:mb-12" />
        <span className="rule-double" />
      </div>
      <div className="container-page space-y-4 pt-12">
        <span className={`${bar} w-2/3`} />
        <span className={`${bar} w-1/2`} />
      </div>
    </div>
  );
}
