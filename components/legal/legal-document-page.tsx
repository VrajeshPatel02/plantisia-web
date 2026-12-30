"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { Button } from "@/components/ui/button";

type LegalDocument = { documentKey?: string; title: string; slug: string; contentHtml: string; version?: number; effectiveDate?: string | null; publishedAt?: string | null };

const matchTerms: Record<string, string[]> = {
  "privacy-policy": ["privacy", "personal data"],
  "terms-and-condition": ["terms", "conditions", "terms-and-condition"],
  "refund-and-cancellation": ["refund", "cancellation", "returns-and-refunds"],
  "shipping-and-delivery-policy": ["shipping", "delivery", "shipping-policy"],
};

export function LegalDocumentPage({ slug, fallbackTitle }: { slug: string; fallbackTitle: string }) {
  const [document, setDocument] = useState<LegalDocument | null>(null);
  const [state, setState] = useState<"loading" | "ready" | "missing" | "error">("loading");
  useEffect(() => {
    let active = true;
    fetch("/api/legal", { cache: "no-store" }).then(async (response) => {
      const body = await response.json().catch(() => null);
      if (!response.ok) throw new Error(body?.message || "Unable to load this page.");
      return body as LegalDocument[];
    }).then((documents) => {
      if (!active) return;
      const keys = matchTerms[slug] ?? [slug];
      const found = (Array.isArray(documents) ? documents : []).find((item) => {
        const haystack = `${item.slug} ${item.documentKey ?? ""} ${item.title}`.toLowerCase().replaceAll("_", "-");
        return keys.some((key) => haystack.includes(key));
      });
      setDocument(found ?? null); setState(found ? "ready" : "missing");
    }).catch(() => { if (active) setState("error"); });
    return () => { active = false; };
  }, [slug]);

  return <main className="mx-auto min-h-[55vh] w-full max-w-[960px] flex-1 px-5 py-10 sm:px-8 lg:py-16">
    <div className="mb-8 border-b border-border pb-6"><p className="text-sm font-medium text-primary">Plantisia</p><h1 className="mt-2 text-3xl font-semibold tracking-tight text-text-primary sm:text-4xl">{document?.title ?? fallbackTitle}</h1>{document?.effectiveDate && <p className="mt-2 text-sm text-text-secondary">Effective {document.effectiveDate}</p>}</div>
    {state === "loading" ? <div className="space-y-3" aria-label="Loading policy"><div className="h-4 w-full animate-pulse rounded bg-surface-variant" /><div className="h-4 w-11/12 animate-pulse rounded bg-surface-variant" /><div className="h-4 w-8/12 animate-pulse rounded bg-surface-variant" /></div>
      : state === "ready" && document ? <article className="space-y-4 text-[15px] leading-7 text-text-secondary [&_a]:text-primary [&_a]:underline [&_h2]:mt-8 [&_h2]:text-xl [&_h2]:font-semibold [&_h2]:text-text-primary [&_h3]:mt-6 [&_h3]:text-lg [&_h3]:font-semibold [&_h3]:text-text-primary [&_li]:ml-5 [&_li]:list-disc [&_ol]:list-decimal [&_p]:mb-4 [&_strong]:font-semibold [&_strong]:text-text-primary" dangerouslySetInnerHTML={{ __html: document.contentHtml }} />
      : <section className="rounded-3xl border border-border bg-card p-6 sm:p-8"><h2 className="text-lg font-semibold text-text-primary">{state === "missing" ? "This policy is not available yet" : "We couldn’t load this policy"}</h2><p className="mt-2 max-w-xl text-sm leading-relaxed text-text-secondary">{state === "missing" ? `The ${fallbackTitle.toLowerCase()} has not been published yet.` : "Please try again in a moment or contact our support team."}</p><Button nativeButton={false} render={<Link href="/" />} variant="outline" className="mt-5 rounded-full">Back to home</Button></section>}
  </main>;
}
