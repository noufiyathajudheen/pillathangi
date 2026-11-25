import Image from "next/image";
import { Suspense } from "react";
import { hasSupabase } from "@/lib/supabase/env";
import { LoginForm } from "./login-form";

export const metadata = { title: "Sign in" };

export default function LoginPage() {
  return (
    <div className="grid min-h-dvh place-items-center px-4">
      <div className="w-full max-w-sm border border-line bg-white p-8">
        <div className="mb-6 flex items-center gap-3">
          <Image src="/brand/mark.png" alt="" width={36} height={36} />
          <div>
            <p className="font-serif text-2xl leading-none">Pillathaangi</p>
            <p className="text-xs text-muted">Admin</p>
          </div>
        </div>
        {hasSupabase ? (
          <Suspense>
            <LoginForm />
          </Suspense>
        ) : (
          <p className="text-sm text-muted">
            The database is not connected yet. Add the Supabase keys to <code>.env.local</code> (see README) and restart.
          </p>
        )}
      </div>
    </div>
  );
}
