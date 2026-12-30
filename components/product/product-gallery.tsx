"use client";

import Image from "next/image";
import { useState } from "react";
import type { Product, ProductImage } from "@/lib/product-data";

export function ProductGallery({ product, images }: { product: Product; images: ProductImage[] }) {
  const gallery = [
    ...images.filter((image) => image.variantId == null),
    ...images.filter((image) => image.variantId != null),
  ].filter((image) => image.imageUrl.trim()).sort((a, b) => {
    const order = a.sortOrder - b.sortOrder;
    return order || Number(b.isPrimary) - Number(a.isPrimary);
  });
  const primary = gallery.findIndex((image) => image.isPrimary);
  const [selected, setSelected] = useState(Math.max(0, primary));
  const imageUrl = gallery[selected]?.imageUrl || product.primaryImageUrl;

  return (
    <section aria-label="Product images" className="min-w-0">
      <div className="flex flex-col-reverse gap-3 sm:grid sm:grid-cols-[76px_minmax(0,1fr)] sm:gap-4">
      {gallery.length > 1 && (
        <div className="flex gap-2 overflow-x-auto pb-1 sm:flex-col sm:overflow-y-auto sm:overflow-x-hidden sm:pb-0" aria-label="Choose product image">
          {gallery.map((image, index) => (
            <button key={image.id} type="button" onClick={() => setSelected(index)} aria-label={`Show product image ${index + 1}`} aria-pressed={selected === index} className={`relative size-[68px] shrink-0 overflow-hidden rounded-xl border-2 bg-surface-variant sm:size-[76px] ${selected === index ? "border-primary" : "border-transparent opacity-75 hover:opacity-100"}`}>
              <Image src={image.imageUrl} alt="" fill sizes="76px" unoptimized className="object-cover" />
            </button>
          ))}
        </div>
      )}
      <div className="relative aspect-[4/5] max-h-[calc(100vh-140px)] overflow-hidden rounded-3xl bg-surface-variant sm:rounded-[28px]">
        {imageUrl ? (
          <Image src={imageUrl} alt={gallery[selected]?.altText || product.name} fill preload sizes="(max-width: 1024px) 100vw, 55vw" unoptimized className="object-cover" />
        ) : (
          <div className="grid h-full place-items-center text-7xl text-primary-dark" aria-hidden="true">✿</div>
        )}
      </div>
      </div>
    </section>
  );
}
