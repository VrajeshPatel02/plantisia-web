"use client";

import Image from "next/image";
import Link from "next/link";
import { Dialog } from "@base-ui/react/dialog";
import { HugeiconsIcon } from "@hugeicons/react";
import { Cancel01Icon } from "@hugeicons/core-free-icons";
import { Button } from "@/components/ui/button";
import type { CatalogProduct } from "@/components/product/product-card";

/** Reusable product quick view with a centered grow/shrink dialog transition. */
export function QuickViewDialog({ product, triggerClassName = "" }: { product: CatalogProduct; triggerClassName?: string }) {
  const images = [product.primaryImageUrl, product.secondaryImageUrl].filter((image): image is string => Boolean(image));
  const price = product.discountedPrice != null && product.discountedPrice < product.basePrice ? product.discountedPrice : product.basePrice;

  return (
    <Dialog.Root>
      <Dialog.Trigger render={<button type="button" aria-label={`Quick view ${product.name}`} className={triggerClassName} />}>
        Quick view
      </Dialog.Trigger>
      <Dialog.Portal>
        <Dialog.Backdrop className="fixed inset-0 z-[100] bg-black/10 backdrop-blur-[3px] transition-opacity duration-300 data-ending-style:opacity-0 data-starting-style:opacity-0" />
        <Dialog.Popup className="fixed left-1/2 top-1/2 z-[101] max-h-[92dvh] w-[calc(100%-2rem)] max-w-[560px] -translate-x-1/2 -translate-y-1/2 overflow-y-auto rounded-2xl border border-border bg-surface text-text-primary shadow-2xl transition-[opacity,scale] duration-300 ease-out data-ending-style:scale-90 data-ending-style:opacity-0 data-starting-style:scale-90 data-starting-style:opacity-0">
          <div className="relative aspect-[1.2] bg-surface-variant">
            {images[0] && <Image src={images[0]} alt={product.name} fill sizes="(max-width: 600px) 100vw, 560px" unoptimized className="object-cover" />}
            <Dialog.Close aria-label="Close quick view" className="absolute right-3 top-3 grid size-9 place-items-center rounded-full bg-surface/90 text-text-primary shadow transition hover:bg-surface"><HugeiconsIcon icon={Cancel01Icon} size={20} /></Dialog.Close>
          </div>
          {images.length > 1 && <div className="flex gap-2 overflow-x-auto px-5 pt-4">{images.map((src, index) => <div key={src} className="relative size-16 shrink-0 overflow-hidden rounded-lg border border-border bg-surface-variant"><Image src={src} alt={`${product.name} view ${index + 1}`} fill sizes="64px" unoptimized className="object-cover" /></div>)}</div>}
          <div className="px-5 pb-5 pt-4 sm:px-6">
            <div className="flex items-start justify-between gap-4"><Dialog.Title className="text-lg font-semibold leading-snug">{product.name}</Dialog.Title><p className="shrink-0 text-base font-semibold tabular-nums">₹{price.toFixed(0)}</p></div>
            {product.shortDescription && <Dialog.Description className="mt-2 text-sm leading-relaxed text-text-secondary">{product.shortDescription}</Dialog.Description>}
          </div>
          <div className="border-t border-border px-5 py-4 sm:px-6">
            <Button nativeButton={false} render={<Link href={`/product/${encodeURIComponent(product.slug)}`} />} className="h-11 w-full rounded-lg bg-text-primary text-white hover:bg-primary-dark">View product</Button>
            <p className="mt-3 text-center text-xs text-text-secondary">Plant care and delivery details on the product page</p>
          </div>
        </Dialog.Popup>
      </Dialog.Portal>
    </Dialog.Root>
  );
}
