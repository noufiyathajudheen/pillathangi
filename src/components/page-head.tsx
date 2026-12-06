import type { ReactNode } from "react";

/** The opening of an inner page: the showroom continues under the masthead, title centred over a foil rule. */
export function PageHead({ title, intro, children }: { title: string; intro?: ReactNode; children?: ReactNode }) {
  return (
    <div className="showroom on-cloth">
      <div className="container-page flex flex-col items-center pt-14 pb-16 text-center lg:pt-20 lg:pb-20">
        <h1 className="page-title">{title}</h1>
        <span className="foil-rule mt-6 bg-gold-light" aria-hidden />
        {intro && <p className="mt-6 max-w-[40rem] text-lg leading-relaxed text-mist lg:text-xl">{intro}</p>}
        {children}
      </div>
    </div>
  );
}
