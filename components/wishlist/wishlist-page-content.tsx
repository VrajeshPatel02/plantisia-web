"use client";

import Image from "next/image";
import Link from "next/link";
import { useEffect, useState } from "react";
import { Button } from "@/components/ui/button";

type WishlistItem = {
  id: number;
  productId: number;
  productName: string;
  productSlug: string;
  primaryImageUrl: string | null;
  createdAt: string;
};

type LoadState = "loading" | "ready" | "signed-out" | "error";

export function WishlistPageContent() {
  const [items, setItems] = useState<WishlistItem[]>([]);
  const [state, setState] = useState<LoadState>("loading");
  const [removingId, setRemovingId] = useState<number | null>(null);
  const [error, setError] = useState("");

  async function loadWishlist() {
    setState("loading");
    setError("");
    try {
      const response = await fetch("/api/wishlist", { cache: "no-store" });
      if (response.status === 401) {
        setState("signed-out");
        return;
      }
      const result = await response.json().catch(() => null);
      if (!response.ok || !Array.isArray(result)) throw new Error(result?.message || "Your saved plants couldn’t be loaded.");
      setItems(result);
      setState("ready");
    } catch (reason) {
      setError(reason instanceof Error ? reason.message : "Your saved plants couldn’t be loaded.");
      setState("error");
    }
  }

  useEffect(() => {
    void loadWishlist();
  }, []);

  async function removeItem(item: WishlistItem) {
    setRemovingId(item.id);
    setError("");
    try {
      const response = await fetch(`/api/wishlist/${item.id}`, { method: "DELETE" });
      if (!response.ok) {
        const result = await response.json().catch(() => ({}));
        throw new Error(result.message || "This plant couldn’t be removed from your saved plants.");
      }
      setItems((current) => current.filter(({ id }) => id !== item.id));
      window.dispatchEvent(new Event("plantisia-wishlist-change"));
    } catch (reason) {
      setError(reason instanceof Error ? reason.message : "This plant couldn’t be removed from your saved plants.");
    } finally {
      setRemovingId(null);
    }
  }

  return (
    <main className="mx-auto min-h-[60vh] w-full max-w-[1280px] px-5 py-10 sm:py-14 lg:px-10">
      <header className="mb-8 flex flex-wrap items-end justify-between gap-4 sm:mb-10">
        <div>
          <h1 className="text-3xl font-extrabold tracking-tight text-text-primary sm:text-4xl">Saved for later</h1>
      <p className="mt-2 max-w-xl text-sm leading-relaxed text-text-secondary">Keep the plants you love close by, ready when you are.</p>
        </div>
        {state === "ready" && <p className="text-sm text-text-secondary">{items.length} {items.length === 1 ? "plant" : "plants"}</p>}
      </header>

      {state === "loading" && <div className="grid grid-cols-2 gap-4 sm:grid-cols-3 lg:grid-cols-4" aria-label="Loading saved plants">{Array.from({ length: 4 }, (_, index) => <div key={index} className="aspect-[4/5] animate-pulse rounded-3xl bg-surface-variant" />)}</div>}

      {state === "signed-out" && <div className="rounded-3xl border border-border bg-surface px-6 py-14 text-center sm:py-20">
        <h2 className="text-xl font-bold text-text-primary">Sign in to see your saved plants</h2>
        <p className="mx-auto mt-2 max-w-md text-sm leading-relaxed text-text-secondary">Your saved plants are connected to your Plantisia account.</p>
        <Button nativeButton={false} render={<Link href="/login?returnTo=%2Fwishlist" />} className="mt-6 rounded-full">Sign in</Button>
      </div>}

      {state === "error" && <div className="rounded-3xl border border-border bg-surface px-6 py-14 text-center">
        <h2 className="text-xl font-bold text-text-primary">Saved plants unavailable</h2>
        <p role="alert" className="mt-2 text-sm text-text-secondary">{error}</p>
        <Button type="button" onClick={() => void loadWishlist()} className="mt-6 rounded-full">Try again</Button>
      </div>}

      {state === "ready" && items.length === 0 && <div className="rounded-3xl border border-border bg-surface px-6 py-14 text-center sm:py-20">
        <h2 className="text-xl font-bold text-text-primary">No saved plants yet</h2>
        <p className="mx-auto mt-2 max-w-md text-sm leading-relaxed text-text-secondary">Tap the heart on a plant to add it here. We’ll keep your favourites together.</p>
        <Button nativeButton={false} render={<Link href="/shop" />} className="mt-6 rounded-full">Explore plants</Button>
      </div>}

      {state === "ready" && items.length > 0 && <>
        {error && <p role="alert" className="mb-4 text-sm text-red-700">{error}</p>}
        <div className="grid grid-cols-2 gap-x-4 gap-y-8 sm:grid-cols-3 sm:gap-x-6 lg:grid-cols-4">
          {items.map((item) => <article key={item.id} className={`group min-w-0 transition-opacity ${removingId === item.id ? "opacity-50" : "opacity-100"}`}>
            <Link href={`/product/${encodeURIComponent(item.productSlug)}`} className="block">
              <div className="relative aspect-[4/5] overflow-hidden rounded-3xl bg-surface-variant">
                {item.primaryImageUrl ? <Image src={item.primaryImageUrl} alt={item.productName} fill sizes="(max-width: 640px) 45vw, (max-width: 1024px) 30vw, 260px" unoptimized className="object-cover transition-transform duration-500 group-hover:scale-[1.03]" /> : <span className="grid h-full place-items-center text-5xl text-primary-dark" aria-hidden="true">✿</span>}
              </div>
              <h2 className="mt-3 line-clamp-2 text-sm font-semibold leading-snug text-text-primary sm:text-base">{item.productName}</h2>
            </Link>
            <div className="mt-3 flex items-center gap-2">
              <Button nativeButton={false} render={<Link href={`/product/${encodeURIComponent(item.productSlug)}`} />} className="min-w-0 flex-1 rounded-full px-3 text-xs font-semibold sm:text-sm">View plant</Button>
              <Button type="button" variant="outline" disabled={removingId === item.id} onClick={() => void removeItem(item)} className="shrink-0 rounded-full px-3 text-xs font-semibold text-text-secondary hover:text-favorite sm:text-sm">
                {removingId === item.id ? "Removing…" : "Remove"}
              </Button>
            </div>
          </article>)}
        </div>
      </>}
    </main>
  );
}
