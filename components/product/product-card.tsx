import Image from "next/image";
import Link from "next/link";
import { Button } from "@/components/ui/button";

export type CatalogProduct = {
  id: number;
  name: string;
  slug: string;
  shortDescription?: string | null;
  basePrice: number;
  discountedPrice: number | null;
  primaryImageUrl: string | null;
  secondaryImageUrl?: string | null;
  avgRating: number;
  reviewCount: number;
};

export function ProductCard({ product }: { product: CatalogProduct }) {
  const discounted = product.discountedPrice != null && product.discountedPrice < product.basePrice;
  const shownPrice = discounted ? product.discountedPrice! : product.basePrice;
  const discount = discounted ? Math.round((1 - shownPrice / product.basePrice) * 100) : 0;
  return (
    <article className="group overflow-hidden bg-transparent">
      <Link href={`/product/${encodeURIComponent(product.slug)}`} className="block">
        <div className="relative aspect-square overflow-hidden rounded-2xl bg-surface-variant">
          {product.primaryImageUrl ? <Image src={product.primaryImageUrl} alt={product.name} fill sizes="(max-width: 640px) 45vw, (max-width: 1024px) 30vw, 260px" unoptimized className="object-cover transition-opacity duration-300 group-hover:opacity-0" /> : <div className="grid h-full place-items-center text-5xl text-primary-dark" aria-hidden="true">✿</div>}
          {product.secondaryImageUrl && <Image src={product.secondaryImageUrl} alt="" fill sizes="(max-width: 640px) 45vw, (max-width: 1024px) 30vw, 260px" unoptimized className="object-cover opacity-0 transition-opacity duration-300 group-hover:opacity-100" />}
          {discounted && <span className="absolute left-3 top-3 rounded-lg bg-accent px-2 py-1 text-[11px] font-bold text-white">-{discount}%</span>}
          {product.reviewCount > 0 && <span className="absolute bottom-3 left-3 rounded-md bg-white/95 px-2 py-1 text-xs font-semibold text-text-primary">★ {Number(product.avgRating || 0).toFixed(1)} <span className="text-text-muted">({product.reviewCount})</span></span>}
          <span className="absolute inset-x-3 bottom-3 translate-y-3 rounded-lg bg-primary px-3 py-2.5 text-center text-xs font-bold text-white opacity-0 transition duration-200 group-hover:translate-y-0 group-hover:opacity-100 group-focus-within:translate-y-0 group-focus-within:opacity-100">View details</span>
        </div>
        <h3 className="pt-3 line-clamp-2 min-h-10 text-sm font-medium leading-snug text-text-primary sm:text-base">{product.name}</h3>
      </Link>
      <div className="mt-1 flex items-center justify-between gap-2">
        <div className="flex min-w-0 flex-wrap items-baseline gap-x-2">
          <span className="text-base font-bold text-text-primary sm:text-lg">₹{shownPrice.toFixed(0)}</span>
          {discounted && <span className="text-sm text-text-muted line-through">₹{product.basePrice.toFixed(0)}</span>}
        </div>
        <Button size="default" className="shrink-0 rounded-full px-4 text-sm font-semibold">Add to Cart</Button>
      </div>
    </article>
  );
}
