"use client";

import Link from "next/link";
import { useRouter, useSearchParams } from "next/navigation";
import { useEffect, useRef, useState } from "react";
import { HugeiconsIcon } from "@hugeicons/react";
import { Leaf01Icon } from "@hugeicons/core-free-icons";

export function GoogleAuthCallback() {
  const router = useRouter();
  const searchParams = useSearchParams();
  const started = useRef(false);
  const [error, setError] = useState("");

  useEffect(() => {
    if (started.current) return;
    started.current = true;

    const code = searchParams.get("code");
    const providerError = searchParams.get("error");
    const requested = searchParams.get("returnTo") || "/";
    const destination = requested.startsWith("/") && !requested.startsWith("//") ? requested : "/";

    // The handoff code is single-use, so remove it from the address bar immediately.
    window.history.replaceState(window.history.state, "", window.location.pathname);

    if (providerError) {
      setError(providerError);
      return;
    }
    if (!code) {
      setError("The sign-in link is missing or expired. Please try again.");
      return;
    }

    void fetch("/api/session/google-exchange", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ code }),
    }).then(async (response) => {
      const result = await response.json().catch(() => ({}));
      if (!response.ok) throw new Error(result.message || "Google sign-in could not be completed. Please try again.");
      router.replace(destination);
      router.refresh();
    }).catch((reason: unknown) => {
      setError(reason instanceof Error ? reason.message : "Google sign-in could not be completed. Please try again.");
    });
  }, [router, searchParams]);

  return (
    <main className="flex min-h-screen items-center justify-center bg-background px-4 py-10 text-foreground">
      <section className="w-full max-w-md rounded-2xl border border-border bg-surface p-8 text-center shadow-sm">
        <Link href="/" className="mx-auto mb-7 flex w-fit items-center gap-2 text-2xl font-extrabold tracking-tight text-text-primary">
          <HugeiconsIcon icon={Leaf01Icon} size={32} className="text-primary" /> Plantisia
        </Link>
        {error ? <>
          <h1 className="text-xl font-bold text-text-primary">Couldn’t sign you in</h1>
          <p role="alert" className="mt-3 text-sm leading-relaxed text-text-secondary">{error}</p>
          <Link href="/login" className="mt-6 inline-flex h-11 items-center justify-center rounded-lg bg-[#1F3A2E] px-5 text-sm font-semibold text-white transition-colors hover:bg-[#2D7A50]">Back to sign in</Link>
        </> : <>
          <span className="mx-auto mb-4 block size-6 animate-spin rounded-full border-2 border-primary/25 border-t-primary motion-reduce:animate-none" aria-hidden="true" />
          <h1 className="text-xl font-bold text-text-primary">Signing you in…</h1>
          <p role="status" className="mt-2 text-sm text-text-secondary">One moment while we securely finish your Google sign-in.</p>
        </>}
      </section>
    </main>
  );
}
