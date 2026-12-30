import Link from "next/link";
import { ProductCard15 } from "@/components/shop/product-card15";
import type { CatalogProduct } from "@/components/product/product-card";

export function ProductRecommendations({ products }: { products: CatalogProduct[] }) {
  if (!products.length) return null;

  return (
    <section aria-labelledby="recommendations-title" className="border-t border-divider py-9 sm:py-12">
      <div className="mb-5 flex items-end justify-between gap-4">
        <div>
          <h2 id="recommendations-title" className="text-2xl font-semibold tracking-tight text-text-primary sm:text-3xl">You may also like</h2>
          <p className="mt-1 text-sm text-text-secondary">More plants from this collection</p>
        </div>
        <Link href="/shop" className="shrink-0 text-sm font-semibold text-primary-dark hover:underline">Shop all</Link>
      </div>
      <div className="grid grid-cols-2 gap-x-4 gap-y-7 sm:grid-cols-3 lg:grid-cols-4 lg:gap-x-6">
        {products.map((product) => <ProductCard15 key={product.id} product={product} />)}
      </div>
    </section>
  );
}
