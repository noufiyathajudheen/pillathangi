import Image from "next/image";
import { Suspense } from "react";
import { hasSupabase } from "@/lib/supabase/env";
import { LoginForm } from "./login-form";

export const metadata = { title: "Sign in" };

export default function LoginPage() {
  return (
    <div className="grid min-h-dvh place-items-center px-4">
      <div className="w-full max-w-md bg-paper">
        <span className="rule-double" aria-hidden />
        <div className="border-b border-rule-2 p-8 sm:p-10">
        <div className="mb-8 flex items-center gap-4">
          <Image src="/brand/mark.png" alt="" width={52} height={52} />
          <div>
            <p className="font-display text-2xl leading-tight font-bold">Pillathaangi</p>
            <p className="text-muted">Admin</p>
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
    </div>
  );
}
