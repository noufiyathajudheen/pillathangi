import Link from "next/link";

// not-found has no params; show both languages.
export default function NotFound() {
  return (
    <div className="container-page py-28">
      <h1 lang="ml" className="page-title">പേജ് കണ്ടെത്തിയില്ല</h1>
      <p lang="en" className="mt-3 text-2xl text-muted">Page not found</p>
      <div className="mt-10 flex flex-wrap gap-4">
        <Link href="/ml" lang="ml" className="btn btn-primary">ഹോം പേജിലേക്ക് പോകുക</Link>
        <Link href="/en" lang="en" className="btn btn-outline">Go to the home page</Link>
      </div>
    </div>
  );
}
