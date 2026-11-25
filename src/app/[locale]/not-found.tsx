import Link from "next/link";

// not-found has no params; show both languages.
export default function NotFound() {
  return (
    <div className="container-page py-24 text-center">
      <h1 className="font-serif text-5xl">Page not found</h1>
      <p lang="ml" className="mt-2 font-ml-serif text-xl text-muted">പേജ് കണ്ടെത്തിയില്ല</p>
      <div className="mt-8 flex justify-center gap-4">
        <Link href="/ml" className="btn btn-primary">ഹോം</Link>
        <Link href="/en" className="btn btn-outline">Home</Link>
      </div>
    </div>
  );
}
