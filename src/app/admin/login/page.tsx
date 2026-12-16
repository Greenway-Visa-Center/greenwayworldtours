import type { Metadata } from "next";
import { Suspense } from "react";
import { redirect } from "next/navigation";
import { hasDb } from "@/lib/db";
import { getStaff } from "@/lib/auth/guard";
import { authSecretOk } from "@/lib/auth/ready";
import { LogoMark } from "@/components/layout/Logo";
import { LocalSetupForm, LoginForm } from "@/components/admin/LoginForm";
import { Notice, mono } from "@/components/admin/ui";
import { localFirstAdminAllowed } from "./actions";

export const metadata: Metadata = { title: "Sign in" };

export default async function LoginPage() {
  if (await getStaff()) redirect("/admin");
  const setup = hasDb && authSecretOk && (await localFirstAdminAllowed());

  return (
    <main id="main" className="grid min-h-dvh place-items-center bg-[radial-gradient(90%_80%_at_50%_110%,#1F4537_0%,#0B1A15_65%)] px-4 py-10">
      <div className="w-full max-w-[440px]">
        <div className="mb-6 flex items-center justify-center gap-3 text-ivory">
          <LogoMark size={44} />
          <span className="flex flex-col leading-none">
            <strong className="font-sans text-[17px] font-extrabold tracking-[.1em]">GREENWAY</strong>
            <span className={`${mono} mt-1.5 text-lime`}>Staff console</span>
          </span>
        </div>
        <div className="overflow-hidden rounded-[26px] bg-paper shadow-[0_40px_80px_-30px_rgba(0,0,0,.6)]">
          <div className={`${mono} flex items-center justify-between bg-board px-6 py-3 text-ivory`}>
            <span>GREENWAY · CREW ACCESS</span>
            <span className="text-amber">STAFF ONLY</span>
          </div>
          <div className="flex flex-col gap-8 p-6 min-[480px]:p-8">
            {!hasDb ? (
              <Notice tone="warn">
                The staff console isn&apos;t connected to a database yet. Set <code>DATABASE_URL</code> on the server (see docs/BACKEND.md), then redeploy.
              </Notice>
            ) : !authSecretOk ? (
              <Notice tone="warn">
                Staff sign-in isn&apos;t set up on this server yet. Set <code>BETTER_AUTH_SECRET</code> (at least 32 characters) in the hosting environment
                variables, then redeploy.
              </Notice>
            ) : (
              <>
                {setup && <LocalSetupForm />}
                <Suspense>
                  <LoginForm turnstileSiteKey={process.env.NEXT_PUBLIC_TURNSTILE_SITE_KEY || undefined} />
                </Suspense>
              </>
            )}
          </div>
        </div>
        <p className="mt-5 text-center text-[13px] text-ivory/60">Forgot your password? Ask an admin to reset it.</p>
      </div>
    </main>
  );
}
