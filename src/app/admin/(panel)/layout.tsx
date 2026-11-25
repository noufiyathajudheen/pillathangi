import Image from "next/image";
import Link from "next/link";
import { Suspense, type ReactNode } from "react";
import { requireAdmin } from "@/lib/auth";
import { SignOutButton } from "./sign-out-button";

const NAV = [
  { href: "/admin", label: "Dashboard" },
  { href: "/admin/books", label: "Books" },
  { href: "/admin/collections", label: "Collections" },
  { href: "/admin/events", label: "Events" },
  { href: "/admin/reviews", label: "Reviews" },
  { href: "/admin/settings", label: "Settings" },
];

async function Guard({ children }: { children: ReactNode }) {
  const { admin } = await requireAdmin();
  return (
    <>
      <p className="mb-6 text-right text-xs text-muted">
        Signed in as {admin.email} · <SignOutButton />
      </p>
      {children}
    </>
  );
}

export default function PanelLayout({ children }: LayoutProps<"/admin">) {
  return (
    <div className="md:grid md:min-h-dvh md:grid-cols-[220px_1fr]">
      <aside className="border-b border-line bg-white md:border-r md:border-b-0">
        <div className="flex items-center gap-2 px-5 py-4">
          <Image src="/brand/mark.png" alt="" width={28} height={28} />
          <span className="font-serif text-xl">Pillathaangi</span>
        </div>
        <nav className="flex gap-1 overflow-x-auto px-3 pb-3 md:flex-col md:pb-0" aria-label="Admin">
          {NAV.map((n) => (
            <Link key={n.href} href={n.href} className="rounded px-3 py-2 text-sm whitespace-nowrap hover:bg-panel">
              {n.label}
            </Link>
          ))}
          <a href="/ml" target="_blank" className="rounded px-3 py-2 text-sm whitespace-nowrap text-muted hover:bg-panel">
            View site ↗
          </a>
        </nav>
      </aside>
      <div className="min-w-0 px-4 py-6 md:px-10">
        <Suspense fallback={<p className="text-sm text-muted">Loading…</p>}>
          <Guard>{children}</Guard>
        </Suspense>
      </div>
    </div>
  );
}
