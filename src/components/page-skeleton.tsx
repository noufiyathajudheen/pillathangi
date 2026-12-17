/**
 * Shown for the moment a slug page reads its URL. Mirrors the page's own opening
 * (a green stage for a book, a green head for everything else) so nothing jumps when it lands.
 */
export function PageSkeleton({ variant = "page" }: { variant?: "book" | "page" }) {
  const bar = "block h-4 bg-line";
  if (variant === "book") {
    return (
      <div className="container-page pt-6 pb-24" aria-busy="true">
        <span className={`${bar} mt-4 mb-10 w-56`} />
        <div className="grid gap-x-16 gap-y-10 lg:grid-cols-[minmax(0,5fr)_minmax(0,7fr)] xl:gap-x-20">
          <div className="showroom flex justify-center px-10 py-10 sm:py-14 lg:py-20">
            <span className="aspect-[2/3] w-full max-w-52 bg-forest sm:max-w-64 lg:max-w-72" />
          </div>
          <div className="space-y-5 pt-2">
            <span className="block h-12 w-3/4 bg-line" />
            <span className={`${bar} w-1/2`} />
            <span className={`${bar} w-1/3`} />
            <span className="block h-12 w-full bg-panel" />
          </div>
        </div>
      </div>
    );
  }
  return (
    <div aria-busy="true">
      <div className="showroom">
        <div className="container-page flex flex-col items-center pt-14 pb-16 lg:pt-20 lg:pb-20">
          <span className="block h-12 w-72 max-w-full bg-forest" />
          <span className="foil-rule mt-6 bg-gold-light" />
        </div>
      </div>
      <div className="container-page space-y-4 pt-12">
        <span className={`${bar} w-2/3`} />
        <span className={`${bar} w-1/2`} />
      </div>
    </div>
  );
}
