"use client";

import Image from "next/image";
import Link from "next/link";
import { useCallback, useEffect, useRef, useState } from "react";
import { AnimatePresence, MotionConfig, motion, useReducedMotion, type Transition } from "motion/react";
import { ArrowRight01Icon, Delete02Icon, FavouriteIcon, MinusSignIcon, PlusSignIcon, ShoppingCart01Icon } from "@hugeicons/core-free-icons";
import { HugeiconsIcon } from "@hugeicons/react";
import { Button } from "@/components/ui/button";
import type { ProductVariant } from "@/lib/product-data";

type CartItem = {
  id: number;
  productVariantId: number;
  sku: string | null;
  variantLabel: string | null;
  productId: number;
  productName: string;
  primaryImageUrl: string | null;
  originalPrice: number | null;
  unitPrice: number;
  quantity: number;
  lineTotal: number;
  availableStock: number;
  stockInsufficient: boolean;
  addedAt: string;
};

type Cart = { items: CartItem[]; totalItemCount: number; totalPrice: number };
type SavedItem = { id: number; productId: number; productName: string; productSlug: string; primaryImageUrl: string | null };
type PageState = "loading" | "ready" | "signed-out" | "error";

const cartChangedEvent = "plantisia-cart-change";
const money = (value: number) => `₹${Number(value || 0).toLocaleString("en-IN", { maximumFractionDigits: 0 })}`;
const emptyCart: Cart = { items: [], totalItemCount: 0, totalPrice: 0 };

async function readJson<T>(response: Response): Promise<T> {
  const result = await response.json().catch(() => null);
  if (!response.ok) throw new Error(result?.message || "That action couldn’t be completed. Please try again.");
  return result as T;
}

export function CartPageContent() {
  const [cart, setCart] = useState<Cart>(emptyCart);
  const [saved, setSaved] = useState<SavedItem[]>([]);
  const [state, setState] = useState<PageState>("loading");
  const [busy, setBusy] = useState<number | null>(null);
  const [notice, setNotice] = useState("");
  const [error, setError] = useState("");
  const [undoItem, setUndoItem] = useState<CartItem | null>(null);
  const headingRef = useRef<HTMLHeadingElement>(null);
  const reducedMotion = useReducedMotion() ?? false;
  const move: Transition = { type: "spring", stiffness: 500, damping: 40 };
  const fade: Transition = { duration: 0.18, ease: "easeOut" };

  const load = useCallback(async () => {
    setState("loading");
    setError("");
    try {
      const [cartResponse, savedResponse] = await Promise.all([
        fetch("/api/cart", { cache: "no-store" }),
        fetch("/api/wishlist", { cache: "no-store" }),
      ]);
      if (cartResponse.status === 401 || savedResponse.status === 401) {
        setState("signed-out");
        return;
      }
      const [cartResult, savedResult] = await Promise.all([
        readJson<Cart>(cartResponse),
        readJson<SavedItem[]>(savedResponse),
      ]);
      setCart({ ...emptyCart, ...cartResult, items: Array.isArray(cartResult.items) ? cartResult.items : [] });
      setSaved(Array.isArray(savedResult) ? savedResult : []);
      setState("ready");
    } catch (reason) {
      setError(reason instanceof Error ? reason.message : "Your cart couldn’t be loaded.");
      setState("error");
    }
  }, []);

  useEffect(() => { void load(); }, [load]);

  function updateCart(next: Cart) {
    const normalized = { ...emptyCart, ...next, items: Array.isArray(next.items) ? next.items : [] };
    setCart(normalized);
    window.dispatchEvent(new CustomEvent(cartChangedEvent, { detail: { totalItemCount: normalized.totalItemCount } }));
  }

  function handoffFocus(node: HTMLElement) {
    const row = node.closest("li");
    if (!row) return;
    const next = row.nextElementSibling ?? row.previousElementSibling;
    if (row.contains(document.activeElement)) {
      (next?.querySelector<HTMLElement>("button, a, input") ?? headingRef.current)?.focus();
    }
    row.inert = true;
  }

  async function changeQuantity(item: CartItem, quantity: number) {
    if (quantity < 1 || quantity > item.availableStock) return;
    setBusy(item.id);
    setError("");
    try {
      const response = await fetch(`/api/cart/items/${item.id}`, {
        method: "PUT", headers: { "Content-Type": "application/json" }, body: JSON.stringify({ quantity }),
      });
      updateCart(await readJson<Cart>(response));
    } catch (reason) {
      setError(reason instanceof Error ? reason.message : "Quantity couldn’t be updated.");
    } finally { setBusy(null); }
  }

  async function removeItem(item: CartItem, source: HTMLElement) {
    handoffFocus(source);
    setBusy(item.id);
    setError("");
    try {
      const response = await fetch(`/api/cart/items/${item.id}`, { method: "DELETE" });
      updateCart(await readJson<Cart>(response));
      setUndoItem(item);
      setNotice(`${item.productName} was removed from your bag.`);
      window.setTimeout(() => setNotice(""), 6000);
    } catch (reason) {
      source.closest("li")?.removeAttribute("inert");
      setError(reason instanceof Error ? reason.message : "This item couldn’t be removed.");
    } finally { setBusy(null); }
  }

  async function saveForLater(item: CartItem, source: HTMLElement) {
    handoffFocus(source);
    setBusy(item.id);
    setError("");
    try {
      let savedItem = saved.find((entry) => entry.productId === item.productId);
      if (!savedItem) {
        const response = await fetch("/api/wishlist", {
          method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify({ productId: item.productId }),
        });
        savedItem = await readJson<SavedItem>(response);
      }
      const response = await fetch(`/api/cart/items/${item.id}`, { method: "DELETE" });
      const nextCart = await readJson<Cart>(response);
      updateCart(nextCart);
      setSaved((current) => current.some((entry) => entry.id === savedItem!.id) ? current : [savedItem!, ...current]);
      window.dispatchEvent(new Event("plantisia-wishlist-change"));
      setUndoItem(null);
      setNotice(`${item.productName} saved for later.`);
      window.setTimeout(() => setNotice(""), 4000);
    } catch (reason) {
      source.closest("li")?.removeAttribute("inert");
      setError(reason instanceof Error ? reason.message : "This item couldn’t be saved for later.");
    } finally { setBusy(null); }
  }

  async function undoRemove() {
    if (!undoItem) return;
    const item = undoItem;
    setBusy(item.id);
    setError("");
    try {
      const response = await fetch("/api/cart/items", {
        method: "POST", headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ productVariantId: item.productVariantId, quantity: item.quantity }),
      });
      updateCart(await readJson<Cart>(response));
      setUndoItem(null);
      setNotice(`${item.productName} returned to your bag.`);
      window.setTimeout(() => setNotice(""), 4000);
    } catch (reason) {
      setError(reason instanceof Error ? reason.message : "This item couldn’t be restored.");
    } finally { setBusy(null); }
  }

  async function moveToBag(item: SavedItem) {
    setBusy(item.id);
    setError("");
    try {
      const variantsResponse = await fetch(`/api/products/${item.productId}/variants`, { cache: "no-store" });
      const variants = await readJson<ProductVariant[]>(variantsResponse);
      const available = variants.filter((variant) => variant.isActive && variant.stockQuantity > 0);
      const variant = available.find((candidate) => candidate.isDefault) ?? available[0];
      if (!variant) throw new Error("This plant is currently out of stock.");
      const cartResponse = await fetch("/api/cart/items", {
        method: "POST", headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ productVariantId: variant.id, quantity: 1 }),
      });
      const nextCart = await readJson<Cart>(cartResponse);
      const savedResponse = await fetch(`/api/wishlist/${item.id}`, { method: "DELETE" });
      await readJson<unknown>(savedResponse);
      updateCart(nextCart);
      setSaved((current) => current.filter((entry) => entry.id !== item.id));
      window.dispatchEvent(new Event("plantisia-wishlist-change"));
      setNotice(`${item.productName} moved to your bag.`);
      window.setTimeout(() => setNotice(""), 4000);
    } catch (reason) {
      setError(reason instanceof Error ? reason.message : "This item couldn’t be moved to your bag.");
      void load();
    } finally { setBusy(null); }
  }

  async function removeSaved(item: SavedItem) {
    setBusy(item.id);
    setError("");
    try {
      const response = await fetch(`/api/wishlist/${item.id}`, { method: "DELETE" });
      await readJson<unknown>(response);
      setSaved((current) => current.filter((entry) => entry.id !== item.id));
      window.dispatchEvent(new Event("plantisia-wishlist-change"));
    } catch (reason) {
      setError(reason instanceof Error ? reason.message : "This saved plant couldn’t be removed.");
    } finally { setBusy(null); }
  }

  const goToSignIn = <Link href="/login?returnTo=%2Fcart" />;

  return <MotionConfig reducedMotion="user"><main className="mx-auto min-h-[60vh] w-full max-w-[1280px] px-5 pb-20 pt-8 sm:px-6 sm:pt-12 lg:px-10">
    <header className="mb-8 flex flex-wrap items-end justify-between gap-3 border-b border-divider pb-5 sm:mb-10">
      <div>
        <h1 ref={headingRef} tabIndex={-1} className="text-3xl font-bold tracking-tight text-text-primary sm:text-4xl">Your bag</h1>
      </div>
      {state === "ready" && <p className="text-sm text-text-secondary">{cart.totalItemCount} {cart.totalItemCount === 1 ? "item" : "items"}</p>}
    </header>

    {state === "loading" && <div className="grid gap-10 lg:grid-cols-[minmax(0,1.5fr)_minmax(290px,0.8fr)]"><div className="space-y-4">{[0, 1, 2].map((n) => <div key={n} className="h-36 animate-pulse rounded-2xl bg-surface-variant" />)}</div><div className="h-80 animate-pulse rounded-3xl bg-surface-variant" /></div>}
    {state === "signed-out" && <section className="rounded-3xl border border-border bg-surface px-6 py-14 text-center sm:py-20">
      <span className="mx-auto grid size-14 place-items-center rounded-full bg-primary-light text-primary-dark"><HugeiconsIcon icon={ShoppingCart01Icon} size={28} /></span>
      <h2 className="mt-5 text-xl font-bold text-text-primary">Sign in to view your bag</h2>
      <p className="mx-auto mt-2 max-w-md text-sm leading-relaxed text-text-secondary">Your cart and saved plants are connected to your Plantisia account.</p>
      <Button nativeButton={false} render={goToSignIn} className="mt-6 rounded-full">Sign in</Button>
    </section>}
    {state === "error" && <section className="rounded-3xl border border-border bg-surface px-6 py-14 text-center">
      <h2 className="text-xl font-bold text-text-primary">Your bag is unavailable</h2>
      <p role="alert" className="mt-2 text-sm text-text-secondary">{error}</p>
      <Button type="button" onClick={() => void load()} className="mt-6 rounded-full">Try again</Button>
    </section>}

    {state === "ready" && <>
      <div className="grid items-start gap-10 lg:grid-cols-[minmax(0,1.5fr)_minmax(290px,0.8fr)] lg:gap-12">
        <section aria-labelledby="bag-items-heading" className="min-w-0">
          <h2 id="bag-items-heading" className="sr-only">Items in your bag</h2>
          {error && <p role="alert" className="mb-4 rounded-xl border border-error/30 bg-error/5 px-4 py-3 text-sm text-error">{error}</p>}
          <AnimatePresence initial={false}>
            {notice && <motion.p key="cart-notice" role="status" initial={{ opacity: 0, y: 8 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0, transition: fade }} transition={fade} className="mb-4 flex flex-wrap items-center justify-between gap-3 rounded-xl bg-primary-light px-4 py-3 text-sm text-text-primary">
              <span>{notice}</span>{undoItem && <button type="button" onClick={() => void undoRemove()} className="font-semibold text-primary-dark underline underline-offset-4">Undo</button>}
            </motion.p>}
          </AnimatePresence>
          {cart.items.length > 0 ? <>
            <ul className="flex flex-col gap-3">
              <AnimatePresence mode="popLayout" initial={false}>
                {cart.items.map((item) => <motion.li key={item.id} layout="position" initial={{ opacity: 0, y: reducedMotion ? 0 : 8 }} animate={{ opacity: 1, y: 0, transition: { ...move, opacity: fade } }} exit={{ opacity: 0, scale: reducedMotion ? 1 : 0.96, transition: fade }} transition={move} className="grid grid-cols-[96px_minmax(0,1fr)] gap-4 rounded-2xl border border-border bg-surface p-3 sm:grid-cols-[120px_minmax(0,1fr)_auto] sm:items-center sm:gap-5 sm:p-4">
                  <div className="relative aspect-[4/5] overflow-hidden rounded-xl bg-surface-variant sm:row-span-2">
                    {item.primaryImageUrl ? <Image src={item.primaryImageUrl} alt={item.productName} fill unoptimized sizes="120px" className="object-cover" /> : <span aria-hidden="true" className="grid h-full place-items-center text-4xl text-primary-dark">✿</span>}
                  </div>
                  <div className="min-w-0 self-start sm:self-center">
                    <h3 className="line-clamp-2 font-semibold text-text-primary">{item.productName}</h3>
                    {item.variantLabel && <p className="mt-1 text-sm text-text-secondary">{item.variantLabel}</p>}
                    <p className="mt-2 text-sm font-semibold text-text-primary sm:hidden">{money(item.lineTotal)}</p>
                    {item.stockInsufficient && <p className="mt-2 text-xs font-medium text-error">Only {item.availableStock} available</p>}
                    <div className="mt-3 flex flex-wrap items-center gap-x-4 gap-y-2 text-xs sm:mt-4">
                      <div className="flex h-8 items-center rounded-full border border-border" aria-label={`Quantity: ${item.quantity}`}>
                        <button type="button" aria-label={`Decrease ${item.productName} quantity`} disabled={busy === item.id || item.quantity <= 1} onClick={() => void changeQuantity(item, item.quantity - 1)} className="grid size-8 place-items-center rounded-full text-text-secondary hover:text-text-primary disabled:opacity-40"><HugeiconsIcon icon={MinusSignIcon} size={15} /></button>
                        <span className="min-w-6 text-center tabular-nums">{item.quantity}</span>
                        <button type="button" aria-label={`Increase ${item.productName} quantity`} disabled={busy === item.id || item.quantity >= item.availableStock} onClick={() => void changeQuantity(item, item.quantity + 1)} className="grid size-8 place-items-center rounded-full text-text-secondary hover:text-text-primary disabled:opacity-40"><HugeiconsIcon icon={PlusSignIcon} size={15} /></button>
                      </div>
                      <button type="button" disabled={busy === item.id} onClick={(event) => void saveForLater(item, event.currentTarget)} className="font-medium text-text-secondary underline-offset-4 hover:text-primary-dark hover:underline">Save for later</button>
                      <button type="button" disabled={busy === item.id} onClick={(event) => void removeItem(item, event.currentTarget)} aria-label={`Remove ${item.productName}`} className="inline-flex items-center gap-1 font-medium text-text-secondary underline-offset-4 hover:text-accent hover:underline"><HugeiconsIcon icon={Delete02Icon} size={14} />Remove</button>
                    </div>
                  </div>
                  <div className="col-span-2 flex items-center justify-between border-t border-divider pt-3 sm:col-span-1 sm:block sm:self-start sm:border-0 sm:pt-0 sm:text-right">
                    <span className="text-xs text-text-secondary sm:hidden">Item total</span>
                    <span className="hidden text-sm font-semibold text-text-primary sm:inline">{money(item.lineTotal)}</span>
                    {item.originalPrice != null && item.originalPrice > item.unitPrice && <p className="hidden text-xs text-text-muted line-through sm:block">{money(item.originalPrice * item.quantity)}</p>}
                  </div>
                </motion.li>)}
              </AnimatePresence>
            </ul>
          </> : <div className="rounded-2xl border border-border bg-surface px-6 py-10 text-center sm:py-14">
            <span className="mx-auto grid size-12 place-items-center rounded-full bg-primary-light text-primary-dark"><HugeiconsIcon icon={ShoppingCart01Icon} size={24} /></span>
            <h2 className="mt-4 text-lg font-semibold text-text-primary">Your bag is empty</h2>
            <p className="mt-1 text-sm text-text-secondary">Your next favourite plant is just a browse away.</p>
            <Button nativeButton={false} render={<Link href="/shop" />} className="mt-5 rounded-full">Explore plants</Button>
          </div>}
        </section>

        <aside className="rounded-3xl border border-border bg-surface p-5 sm:p-6 lg:sticky lg:top-24">
          <h2 className="text-lg font-semibold text-text-primary">Order summary</h2>
          <dl className="mt-5 space-y-4 text-sm">
            <div className="flex justify-between gap-3 text-text-secondary"><dt>Subtotal ({cart.totalItemCount} {cart.totalItemCount === 1 ? "item" : "items"})</dt><dd className="font-medium text-text-primary">{money(cart.totalPrice)}</dd></div>
            <div className="flex justify-between gap-3 text-text-secondary"><dt>Delivery</dt><dd className="text-right">Calculated at checkout</dd></div>
            <div className="border-t border-divider pt-4"><div className="flex justify-between gap-3 text-base font-semibold text-text-primary"><dt>Total</dt><dd>{money(cart.totalPrice)}</dd></div><p className="mt-1 text-xs text-text-secondary">Delivery and applicable taxes are confirmed at checkout.</p></div>
          </dl>
          <Button nativeButton={false} render={<Link href="/checkout" />} disabled={cart.items.length === 0 || cart.items.some((item) => item.stockInsufficient)} className="mt-6 h-12 w-full rounded-xl text-base font-semibold">Continue to checkout <HugeiconsIcon icon={ArrowRight01Icon} size={18} /></Button>
          <p className="mt-3 text-center text-xs text-text-secondary">Secure checkout · Carefully packed for delivery</p>
        </aside>
      </div>

      <section aria-labelledby="saved-heading" className="mt-14 border-t border-divider pt-8 sm:mt-16 sm:pt-10">
        <div className="mb-5 flex items-baseline justify-between gap-4"><div><h2 id="saved-heading" className="text-xl font-semibold text-text-primary">Saved for later</h2><p className="mt-1 text-sm text-text-secondary">Your favourites are waiting when you are ready.</p></div><span className="text-sm text-text-secondary">{saved.length} {saved.length === 1 ? "plant" : "plants"}</span></div>
        {saved.length ? <ul className="grid grid-cols-2 gap-4 sm:grid-cols-3 sm:gap-5 lg:grid-cols-4">
          <AnimatePresence mode="popLayout" initial={false}>
            {saved.map((item) => <motion.li key={item.id} layout="position" initial={{ opacity: 0, y: reducedMotion ? 0 : 8 }} animate={{ opacity: 1, y: 0, transition: { ...move, opacity: fade } }} exit={{ opacity: 0, scale: reducedMotion ? 1 : 0.96, transition: fade }} transition={move} className="group min-w-0 overflow-hidden rounded-2xl border border-border bg-surface">
              <Link href={`/product/${encodeURIComponent(item.productSlug)}`} className="relative block aspect-square overflow-hidden bg-surface-variant">
                {item.primaryImageUrl ? <Image src={item.primaryImageUrl} alt={item.productName} fill unoptimized sizes="(max-width: 640px) 48vw, 260px" className="object-cover transition-transform duration-500 group-hover:scale-[1.03]" /> : <span aria-hidden="true" className="grid h-full place-items-center text-5xl text-primary-dark">✿</span>}
              </Link>
              <div className="p-3 sm:p-4"><Link href={`/product/${encodeURIComponent(item.productSlug)}`} className="line-clamp-2 min-h-10 text-sm font-semibold text-text-primary hover:text-primary-dark">{item.productName}</Link>
                <div className="mt-3 grid gap-2"><Button type="button" disabled={busy === item.id} onClick={() => void moveToBag(item)} className="w-full rounded-full text-xs sm:text-sm">Move to bag</Button><button type="button" disabled={busy === item.id} onClick={() => void removeSaved(item)} className="text-xs text-text-secondary underline-offset-4 hover:text-accent hover:underline">Remove from saved</button></div>
              </div>
            </motion.li>)}
          </AnimatePresence>
        </ul> : <div className="rounded-2xl border border-dashed border-border bg-surface/60 px-5 py-8 text-sm text-text-secondary">Plants you save for later will show up here.</div>}
      </section>
    </>}
  </main></MotionConfig>;
}
