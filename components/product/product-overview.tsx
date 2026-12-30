"use client";

import { useEffect, useState } from "react";
import { Check, Copy, Leaf, Minus, PackageCheck, Plus, ShieldCheck, Star } from "lucide-react";
import { HugeiconsIcon } from "@hugeicons/react";
import { FavouriteIcon, Share01Icon } from "@hugeicons/core-free-icons";
import { Button } from "@/components/ui/button";
import { Dialog, DialogContent, DialogDescription, DialogHeader, DialogTitle } from "@/components/ui/dialog";
import { BuyNowButton } from "@/components/product/buy-now-button";
import type { Product, ProductVariant } from "@/lib/product-data";

const money = (value: number) => `₹${value.toLocaleString("en-IN", { maximumFractionDigits: 0 })}`;
const wishlistEvent = "plantisia-wishlist-change";

export function ProductOverview({ product, variants }: { product: Product; variants: ProductVariant[] }) {
  const activeVariants = variants.filter((variant) => variant.isActive);
  const initial = activeVariants.find((variant) => variant.isDefault && variant.stockQuantity > 0)
    ?? activeVariants.find((variant) => variant.stockQuantity > 0)
    ?? activeVariants[0];
  const [selectedId, setSelectedId] = useState(initial?.id);
  const [quantity, setQuantity] = useState(1);
  const [added, setAdded] = useState(false);
  const [buyNowMessage, setBuyNowMessage] = useState(false);
  const [actionMessage, setActionMessage] = useState("");
  const [shareOpen, setShareOpen] = useState(false);
  const [linkCopied, setLinkCopied] = useState(false);
  const [shareLink, setShareLink] = useState("");
  const [wishlisted, setWishlisted] = useState(false);
  const [wishlistItemId, setWishlistItemId] = useState<number | null>(null);
  const [wishlistPending, setWishlistPending] = useState(true);
  useEffect(() => {
    let active = true;
    fetch("/api/wishlist", { cache: "no-store" })
      .then(async (response) => response.ok ? response.json() : [])
      .then((items: Array<{ id: number; productId: number }>) => {
        const saved = Array.isArray(items) ? items.find((item) => item.productId === product.id) : undefined;
        if (!active) return;
        setWishlistItemId(saved?.id ?? null);
        setWishlisted(Boolean(saved));
      })
      .catch(() => {
        if (active) {
          setWishlistItemId(null);
          setWishlisted(false);
        }
      })
      .finally(() => { if (active) setWishlistPending(false); });
    return () => { active = false; };
  }, [product.id]);
  const selected = activeVariants.find((variant) => variant.id === selectedId) ?? initial;
  const colours = [...new Set(activeVariants.map((variant) => variant.colour).filter((colour): colour is string => Boolean(colour)))];
  const sizes = [...new Set(activeVariants.map((variant) => variant.size).filter((size): size is string => Boolean(size)))];
  const selectedColour = selected?.colour ?? colours[0];
  const selectedSize = selected?.size ?? sizes[0];
  const price = selected?.discountedPrice ?? selected?.price ?? product.discountedPrice ?? product.basePrice;
  const originalPrice = selected
    ? (selected.discountedPrice != null && selected.discountedPrice < selected.price ? selected.price : null)
    : (product.discountedPrice != null && product.discountedPrice < product.basePrice ? product.basePrice : null);
  const inStock = selected ? selected.stockQuantity > 0 : false;
  const discount = originalPrice ? Math.round((originalPrice - price) / originalPrice * 100) : 0;
  const maxQuantity = Math.min(selected?.stockQuantity ?? 10, 10);
  const singleChoices = [colours.length === 1 ? `Colour: ${selectedColour}` : null, sizes.length === 1 ? `Size: ${selectedSize}` : null].filter(Boolean);

  async function toggleWishlist() {
    if (wishlistPending) return;
    setWishlistPending(true);
    setActionMessage("");
    try {
      const response = wishlisted && wishlistItemId
        ? await fetch(`/api/wishlist/${wishlistItemId}`, { method: "DELETE" })
        : await fetch("/api/wishlist", {
            method: "POST",
            headers: { "Content-Type": "application/json" },
            body: JSON.stringify({ productId: product.id }),
          });

      if (response.status === 401) {
        const returnTo = `${window.location.pathname}${window.location.search}`;
        window.location.assign(`/login?returnTo=${encodeURIComponent(returnTo)}`);
        return;
      }
      if (!response.ok) {
        const result = await response.json().catch(() => ({}));
        throw new Error(result.message || "Couldn’t update your saved plants.");
      }

      if (wishlisted) {
        setWishlisted(false);
        setWishlistItemId(null);
        setActionMessage("Removed from saved plants");
      } else {
        const saved = await response.json() as { id: number };
        setWishlisted(true);
        setWishlistItemId(saved.id);
        setActionMessage("Saved for later");
      }
      window.dispatchEvent(new Event(wishlistEvent));
      window.setTimeout(() => setActionMessage(""), 1800);
    } catch (reason) {
      setActionMessage(reason instanceof Error ? reason.message : "Couldn’t update your saved plants.");
    } finally {
      setWishlistPending(false);
    }
  }

  async function addToCart() {
    if (!selected || !inStock) return;
    setActionMessage("");
    setAdded(false);
    try {
      const response = await fetch("/api/cart/items", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ productVariantId: selected.id, quantity }),
      });
      if (response.status === 401) {
        const returnTo = `${window.location.pathname}${window.location.search}`;
        window.location.assign(`/login?returnTo=${encodeURIComponent(returnTo)}`);
        return;
      }
      const result = await response.json().catch(() => ({}));
      if (!response.ok) throw new Error(result.message || "Couldn’t add this plant to your bag.");
      setAdded(true);
      setActionMessage("Added to cart");
      window.dispatchEvent(new CustomEvent("plantisia-cart-change", { detail: { totalItemCount: result.totalItemCount } }));
      window.setTimeout(() => { setAdded(false); setActionMessage(""); }, 1800);
    } catch (reason) {
      setActionMessage(reason instanceof Error ? reason.message : "Couldn’t add this plant to your bag.");
    }
  }

  async function copyProductLink() {
    try {
      await navigator.clipboard.writeText(shareLink);
      setLinkCopied(true);
      window.setTimeout(() => setLinkCopied(false), 2000);
    } catch {
      setActionMessage("Unable to copy link. Please copy it from the field above.");
    }
  }

  return (
    <section className="min-w-0 rounded-3xl border border-border bg-surface p-5 shadow-sm sm:p-6 lg:p-7">
      <div className="flex items-start justify-between gap-4">
        <div className="min-w-0">
          {inStock && <span className="inline-flex items-center gap-2 text-xs font-semibold text-primary-dark"><span className="size-2 rounded-full bg-primary" />In stock</span>}
          <h1 className="mt-2 text-2xl font-bold tracking-tight text-text-primary sm:text-3xl lg:text-4xl">{product.name}</h1>
        </div>
        <div className="flex shrink-0 items-center gap-2">
          <Button type="button" variant="outline" size="icon" disabled={wishlistPending} aria-label={wishlisted ? "Remove from saved for later" : "Save for later"} aria-pressed={wishlisted} onClick={toggleWishlist} className={`transition-colors hover:text-favorite ${wishlisted ? "text-favorite" : "text-text-primary"}`}>
            <HugeiconsIcon icon={FavouriteIcon} size={20} className={wishlisted ? "fill-current" : ""} />
          </Button>
          <Button type="button" variant="outline" size="icon" aria-label="Share product" onClick={() => { setShareLink(window.location.href); setShareOpen(true); setLinkCopied(false); setActionMessage(""); }} className="text-text-primary">
            <HugeiconsIcon icon={Share01Icon} size={20} />
          </Button>
        </div>
      </div>
      {actionMessage && <p role="status" className="sr-only">{actionMessage}</p>}
      <Dialog open={shareOpen} onOpenChange={setShareOpen}>
        <DialogContent>
          <DialogHeader>
            <DialogTitle>Share this product</DialogTitle>
            <DialogDescription>Copy the product link and share it with someone.</DialogDescription>
          </DialogHeader>
          <div className="flex items-center gap-2">
            <input aria-label="Product link" readOnly value={shareLink} className="h-10 min-w-0 flex-1 rounded-lg border border-border bg-background px-3 text-sm text-text-primary outline-none focus-visible:ring-2 focus-visible:ring-ring" />
            <Button type="button" onClick={copyProductLink} className="shrink-0 gap-2">
              {linkCopied ? <Check className="size-4" /> : <Copy className="size-4" />}
              {linkCopied ? "Copied" : "Copy link"}
            </Button>
          </div>
        </DialogContent>
      </Dialog>
      <a href="#reviews" className="mt-2 inline-flex items-center gap-2 rounded-sm text-sm text-text-secondary hover:text-primary-dark focus-visible:outline-2 focus-visible:outline-primary">
        {(product.reviewCount ?? 0) > 0 ? <><span className="inline-flex items-center gap-1 text-rating"><Star className="size-4 fill-current" /><span className="font-semibold text-text-primary">{Number(product.avgRating ?? 0).toFixed(1)}</span></span><span>({product.reviewCount} {product.reviewCount === 1 ? "review" : "reviews"})</span></> : <><Star className="size-4 text-rating" /><span>Be the first to review</span></>}
      </a>

      <div className="mt-5 flex flex-wrap items-baseline gap-3 border-b border-divider pb-5">
        <span className="text-3xl font-extrabold text-text-primary">{money(price)}</span>
        {originalPrice != null && <span className="text-lg text-text-muted line-through">{money(originalPrice)}</span>}
        {discount > 0 && <span className="rounded-full bg-blush-peach px-2.5 py-1 text-xs font-bold text-accent">Save {discount}%</span>}
      </div>

      {product.shortDescription && <p className="mt-4 text-sm leading-relaxed text-text-secondary">{product.shortDescription}</p>}

      {singleChoices.length > 0 && <p className="mt-5 text-sm text-text-secondary">{singleChoices.join(" · ")}</p>}

      {colours.length > 1 && <fieldset className="mt-5">
        <legend className="text-sm text-text-secondary">Colour <span className="font-semibold text-text-primary">{selectedColour}</span></legend>
        <div className="mt-3 flex flex-wrap gap-2">{colours.map((colour) => {
          const matching = activeVariants.filter((variant) => variant.colour === colour);
          const available = matching.some((variant) => variant.stockQuantity > 0);
          const chosen = colour === selectedColour;
          const swatch = ({ green: "#3f7c51", white: "#f7f5ed", black: "#242424", pink: "#d98f9b", red: "#b7473f", yellow: "#d4b743" } as Record<string, string>)[colour.toLowerCase()] ?? "#b7c7b0";
          return <button key={colour} type="button" disabled={!available} aria-label={colour} aria-pressed={chosen} onClick={() => { const next = matching.find((variant) => variant.size === selectedSize && variant.stockQuantity > 0) ?? matching.find((variant) => variant.stockQuantity > 0) ?? matching[0]; if (next) setSelectedId(next.id); setQuantity(1); setAdded(false); }} className={`grid size-10 place-items-center rounded-full border-2 transition ${chosen ? "border-primary" : "border-transparent hover:border-border"} disabled:opacity-35`}><span className="size-7 rounded-full border border-black/10" style={{ backgroundColor: swatch }} /></button>;
        })}</div>
      </fieldset>}

      {sizes.length > 1 && <fieldset className="mt-5">
        <legend className="text-sm text-text-secondary">Size <span className="font-semibold text-text-primary">{selectedSize}</span></legend>
        <div className="mt-3 flex flex-wrap gap-2">{sizes.map((size) => {
          const matching = activeVariants.filter((variant) => variant.size === size && (!selectedColour || variant.colour === selectedColour));
          const available = matching.some((variant) => variant.stockQuantity > 0);
          const chosen = size === selectedSize;
          return <button key={size} type="button" disabled={!available} aria-pressed={chosen} onClick={() => { const next = matching.find((variant) => variant.stockQuantity > 0); if (next) setSelectedId(next.id); setQuantity(1); setAdded(false); }} className={`min-w-14 rounded-lg border px-4 py-2.5 text-sm font-medium transition ${chosen ? "border-text-primary text-text-primary" : "border-border text-text-secondary hover:border-text-primary"} disabled:cursor-not-allowed disabled:opacity-35`}>{size}</button>;
        })}</div>
      </fieldset>}

      {activeVariants.length > 0 && colours.length === 0 && sizes.length === 0 && activeVariants.length > 1 && <fieldset className="mt-5"><legend className="text-sm font-semibold text-text-primary">Choose an option</legend><div className="mt-3 flex flex-wrap gap-2">{activeVariants.map((variant) => <button key={variant.id} type="button" disabled={!variant.stockQuantity} aria-pressed={selected?.id === variant.id} onClick={() => setSelectedId(variant.id)} className={`rounded-xl border px-4 py-2.5 text-sm ${selected?.id === variant.id ? "border-primary bg-primary-light" : "border-border"} disabled:opacity-40`}>{variant.variantLabel || "Option"}</button>)}</div></fieldset>}

      <div className="mt-6 grid grid-cols-[auto_minmax(0,1fr)] items-center gap-3">
        <div aria-label="Quantity" className="flex h-12 items-center rounded-xl border border-border bg-background">
          <Button type="button" variant="ghost" size="icon" aria-label="Decrease quantity" disabled={quantity <= 1} onClick={() => setQuantity((value) => Math.max(1, value - 1))} className="size-11 rounded-l-xl"><Minus className="size-4" /></Button>
          <span className="min-w-8 text-center text-sm tabular-nums">{quantity}</span>
          <Button type="button" variant="ghost" size="icon" aria-label="Increase quantity" disabled={quantity >= maxQuantity} onClick={() => setQuantity((value) => Math.min(maxQuantity, value + 1))} className="size-11 rounded-r-xl"><Plus className="size-4" /></Button>
        </div>
        <Button type="button" variant="outline" size="lg" disabled={!selected || !inStock} onClick={() => void addToCart()} className="h-12 w-full rounded-xl border-2 border-text-primary bg-transparent text-base font-semibold text-text-primary hover:bg-text-primary/5">{added ? "Added to Cart" : "Add to Cart"}</Button>
      </div>
      {selected && <p className="mt-2 text-[13px] text-text-secondary">Max {maxQuantity} per order</p>}

      <div className="mt-3 grid gap-3">
        <BuyNowButton disabled={selected ? !inStock : false} onBuyNow={() => { setBuyNowMessage(true); window.setTimeout(() => setBuyNowMessage(false), 1800); }} className="rounded-lg bg-text-primary text-white hover:bg-primary-dark" />
        {buyNowMessage && <p role="status" className="text-center text-xs text-primary-dark">Select this option at checkout to continue.</p>}
      </div>
      <ul className="mt-5 grid grid-cols-3 gap-3 border-t border-divider pt-4 text-xs text-text-secondary">
        <li className="flex flex-col items-center gap-1.5 text-center"><PackageCheck className="size-5 text-primary-dark" /><span>Carefully packed</span></li><li className="flex flex-col items-center gap-1.5 text-center"><Leaf className="size-5 text-primary-dark" /><span>Plant care guidance</span></li><li className="flex flex-col items-center gap-1.5 text-center"><ShieldCheck className="size-5 text-primary-dark" /><span>Secure checkout</span></li>
      </ul>
    </section>
  );
}
