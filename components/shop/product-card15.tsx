"use client";

import Image from "next/image";
import Link from "next/link";
import { useState } from "react";
import { Check, LoaderCircle, Plus, Star } from "lucide-react";
import { Button } from "@/components/ui/button";
import type { CatalogProduct } from "@/components/product/product-card";
import { QuickViewDialog } from "@/components/shop/quick-view-dialog";
import type { ProductVariant } from "@/lib/product-data";

/** Implementation matching the Product Card 15 reference with inverted corner cutouts */
export function ProductCard15({ product }: { product: CatalogProduct }) {
  const [cartState, setCartState] = useState<"idle" | "adding" | "added" | "error">("idle");
  const [feedback, setFeedback] = useState("");
  const discounted =
    product.discountedPrice != null &&
    product.discountedPrice < product.basePrice;
  const price = discounted ? product.discountedPrice! : product.basePrice;

  async function addToCart() {
    if (cartState === "adding") return;
    setCartState("adding");
    setFeedback("");
    try {
      const variantsResponse = await fetch(`/api/products/${product.id}/variants`, { cache: "no-store" });
      const variantsPayload = await variantsResponse.json().catch(() => null);
      if (!variantsResponse.ok || !Array.isArray(variantsPayload)) {
        throw new Error(variantsPayload?.message || "Product options couldn’t be loaded.");
      }
      const variants = variantsPayload as ProductVariant[];
      const available = variants.filter((variant) => variant.isActive && variant.stockQuantity > 0);
      const variant = available.find((candidate) => candidate.isDefault) ?? available[0];
      if (!variant) throw new Error("This plant is currently out of stock.");

      const response = await fetch("/api/cart/items", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ productVariantId: variant.id, quantity: 1 }),
      });
      const result = await response.json().catch(() => null);
      if (response.status === 401) {
        const returnTo = `${window.location.pathname}${window.location.search}`;
        window.location.assign(`/login?returnTo=${encodeURIComponent(returnTo)}`);
        return;
      }
      if (!response.ok) throw new Error(result?.message || "Couldn’t add this plant to your cart.");

      setCartState("added");
      setFeedback(`${product.name} added to cart`);
      window.dispatchEvent(new CustomEvent("plantisia-cart-change", { detail: { totalItemCount: result?.totalItemCount } }));
      window.setTimeout(() => {
        setCartState("idle");
        setFeedback("");
      }, 2200);
    } catch (reason) {
      setCartState("error");
      setFeedback(reason instanceof Error ? reason.message : "Couldn’t add this plant to your cart.");
      window.setTimeout(() => {
        setCartState("idle");
        setFeedback("");
      }, 3500);
    }
  }

  return (
    <article className="group min-w-0">
      <div className="relative mb-3">
        <Link
          href={`/product/${encodeURIComponent(product.slug)}`}
          aria-label={`Quick view ${product.name}`}
          className="relative block aspect-square overflow-hidden rounded-3xl bg-surface-variant"
        >
          {product.primaryImageUrl ? (
            <Image
              src={product.primaryImageUrl}
              alt={product.name}
              fill
              sizes="(max-width: 640px) 50vw, (max-width: 1024px) 33vw, 25vw"
              unoptimized
              className="object-cover transition-opacity duration-300 group-hover:opacity-0"
            />
          ) : (
            <span
              className="grid h-full place-items-center text-4xl text-primary-dark"
              aria-hidden="true"
            >
              ✿
            </span>
          )}

          {product.secondaryImageUrl && (
            <Image
              src={product.secondaryImageUrl}
              alt=""
              fill
              sizes="(max-width: 640px) 50vw, (max-width: 1024px) 33vw, 25vw"
              unoptimized
              className="object-cover opacity-0 transition-opacity duration-300 group-hover:opacity-100"
            />
          )}

          {/* Rating pill */}
          {product.reviewCount > 0 && <span className="absolute right-3 top-3 inline-flex items-center gap-1 rounded-full bg-surface/95 px-2.5 py-1 text-xs font-semibold text-text-primary shadow-sm">
            <Star className="size-3.5 fill-rating text-rating" />
            {Number(product.avgRating || 0).toFixed(1)}
          </span>}

        </Link>
        <QuickViewDialog product={product} triggerClassName="absolute bottom-3 left-3 z-10 rounded-full border border-white/70 bg-surface/90 px-3 py-1.5 text-xs font-medium text-text-primary opacity-0 shadow transition-opacity hover:bg-surface group-hover:opacity-100 group-focus-within:opacity-100 focus-visible:opacity-100 focus-visible:outline-2 focus-visible:outline-primary" />

        {/* Bottom-right cutout wrapper */}
        <div className="absolute bottom-0 right-0 grid size-[4.75rem] place-items-center rounded-tl-[2.25rem] bg-background pl-2 pt-2">
          {/* Top inverted corner */}
          <span
            aria-hidden="true"
            className="pointer-events-none absolute -top-5 right-0 size-5"
            style={{
              background:
                "radial-gradient(circle at 0 0, transparent 20px, var(--background) 20.5px)",
            }}
          />
          {/* Left inverted corner */}
          <span
            aria-hidden="true"
            className="pointer-events-none absolute -left-5 bottom-0 size-5"
            style={{
              background:
                "radial-gradient(circle at 0 0, transparent 20px, var(--background) 20.5px)",
            }}
          />

          <Button
            type="button"
            size="icon-lg"
            aria-label={cartState === "added" ? `${product.name} added to cart` : `Add ${product.name} to cart`}
            disabled={cartState === "adding"}
            onClick={() => void addToCart()}
            className={`size-14 rounded-full shadow-md transition-colors ${cartState === "added" ? "bg-primary-dark text-white" : "bg-primary text-primary-foreground hover:bg-primary-dark"}`}
          >
            {cartState === "added" ? (
              <Check className="size-5" />
            ) : cartState === "adding" ? (
              <LoaderCircle className="size-5 animate-spin" />
            ) : (
              <Plus className="size-5" />
            )}
          </Button>
        </div>

      </div>

      <div aria-live="polite" className={`pointer-events-none fixed inset-x-4 bottom-4 z-[200] mx-auto w-fit max-w-[calc(100vw-2rem)] rounded-xl border px-4 py-3 text-sm font-semibold shadow-lg transition-[opacity,transform] duration-200 sm:bottom-6 sm:right-6 sm:left-auto sm:mx-0 ${feedback ? "translate-y-0 opacity-100" : "translate-y-2 opacity-0"} ${cartState === "error" ? "border-error/30 bg-surface text-error" : "border-primary/20 bg-surface text-text-primary"}`}>
        {feedback && <span className="inline-flex items-center gap-2">{cartState === "added" && <Check className="size-4 text-primary-dark" />}{feedback}</span>}
      </div>

      {/* Product info */}
      <Link
        href={`/product/${encodeURIComponent(product.slug)}`}
        className="block rounded-sm focus-visible:outline-2 focus-visible:outline-primary"
      >
        <h3 className="line-clamp-2 text-sm font-medium leading-snug text-text-primary sm:text-base">
          {product.name}
        </h3>
        <div className="mt-1 flex flex-wrap items-baseline gap-x-2">
          <span
            className={`font-semibold ${
              discounted ? "text-accent" : "text-text-primary"
            }`}
          >
            ₹{price.toFixed(0)}
          </span>
          {discounted && (
            <span className="text-sm text-text-muted line-through">
              ₹{product.basePrice.toFixed(0)}
            </span>
          )}
        </div>
      </Link>

      {/* Bottom tags */}
      <div className="mt-2.5 flex flex-wrap gap-1.5">
        <span className="rounded-full border border-border px-2.5 py-0.5 text-[11px] font-medium text-text-secondary">
          {discounted ? "Sale" : "Plant"}
        </span>
        {product.reviewCount > 0 && (
          <span className="rounded-full border border-border px-2.5 py-0.5 text-[11px] font-medium text-text-secondary">
            Best Seller
          </span>
        )}
      </div>
    </article>
  );
}
