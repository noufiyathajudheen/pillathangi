import Image from "next/image";
import { Suspense, type ReactNode } from "react";
import { requireAdmin } from "@/lib/auth";
import { AdminNavLink } from "@/components/admin/admin-nav-link";
import { IconOut } from "@/components/icons";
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
      <p className="mb-4 text-right text-sm text-muted">
        Signed in as {admin.email} · <SignOutButton />
      </p>
      {children}
    </>
  );
}

export default function PanelLayout({ children }: LayoutProps<"/admin">) {
  return (
    <div className="md:grid md:min-h-dvh md:grid-cols-[232px_1fr]">
      <aside className="border-rule-2 bg-paper-2 max-md:border-b md:sticky md:top-0 md:h-dvh md:border-r">
        <div className="flex items-center gap-3 px-5 py-4 text-ink">
          <Image src="/brand/mark.png" alt="" width={34} height={34} />
          <span className="pt-1 font-display text-xl font-bold">Pillathaangi</span>
        </div>
        <span className="mx-5 rule-hair" aria-hidden />
        <nav className="flex gap-1 overflow-x-auto p-3 md:flex-col md:pt-5" aria-label="Admin">
          {NAV.map((n) => (
            <Suspense key={n.href} fallback={<span className="flex min-h-11 items-center px-4 pt-1 whitespace-nowrap">{n.label}</span>}>
              <AdminNavLink {...n} />
            </Suspense>
          ))}
          <a href="/ml" target="_blank" className="flex min-h-10 items-center gap-2 border-l-2 border-transparent px-4 pt-1 whitespace-nowrap text-accent hover:bg-paper-3 active:bg-paper-3 active:text-accent-2 md:mt-5">
            View site <IconOut />
          </a>
        </nav>
      </aside>
      <div className="min-w-0 px-5 py-6 lg:px-12 lg:py-8">
        <Suspense fallback={<p className="text-muted">Loading…</p>}>
          <Guard>{children}</Guard>
        </Suspense>
      </div>
    </div>
  );
}
