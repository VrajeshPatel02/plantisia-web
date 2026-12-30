"use client";

import { useState } from "react";
import type { HomeCategory } from "@/lib/home-data";
import type { CatalogProduct } from "@/components/product/product-card";
import type { ShopQuery } from "@/lib/shop-data";
import { ProductCard15 } from "@/components/shop/product-card15";
import { Pagination, PaginationContent, PaginationEllipsis, PaginationItem, PaginationLink, PaginationNext, PaginationPrevious } from "@/components/ui/pagination";

export function ShopFilters({ categories, query }: { categories: HomeCategory[]; query: ShopQuery }) {
  const [open, setOpen] = useState(false);
  const activeCount = Number(Boolean(query.categoryId)) + Number(Boolean(query.search));
  return (
    <>
      <button type="button" onClick={() => setOpen(true)} className="inline-flex h-10 items-center gap-2 rounded-full border border-border bg-surface px-4 text-sm font-semibold text-text-primary transition hover:bg-surface-variant" aria-haspopup="dialog">
        <span aria-hidden="true">☷</span> Filter{activeCount > 0 && <span className="grid size-5 place-items-center rounded-full bg-primary text-xs text-white">{activeCount}</span>}
      </button>
      {open && <div className="fixed inset-0 z-[80] bg-black/40" onMouseDown={(event) => { if (event.target === event.currentTarget) setOpen(false); }}>
        <section role="dialog" aria-modal="true" aria-labelledby="shop-filter-title" className="ml-auto flex h-full w-full max-w-md flex-col bg-background shadow-2xl">
          <header className="flex items-center justify-between border-b border-border px-5 py-4"><h2 id="shop-filter-title" className="text-lg font-bold text-text-primary">Filters</h2><button type="button" onClick={() => setOpen(false)} aria-label="Close filters" className="grid size-9 place-items-center rounded-full hover:bg-surface-variant">×</button></header>
          <form action="/shop" className="flex min-h-0 flex-1 flex-col">
            <div className="flex-1 space-y-5 overflow-y-auto p-5">
              <label className="block text-sm font-semibold text-text-primary">Search plants<input type="search" name="search" defaultValue={query.search} placeholder="Plant, pot, seed..." className="mt-2 h-11 w-full rounded-xl border border-border bg-surface px-3 text-sm font-normal outline-none focus:border-primary" /></label>
              <details open className="border-t border-border pt-4"><summary className="cursor-pointer text-sm font-semibold text-text-primary">Category</summary><select name="categoryId" defaultValue={query.categoryId} className="mt-3 h-11 w-full rounded-xl border border-border bg-surface px-3 text-sm outline-none focus:border-primary"><option value="">All categories</option>{categories.map((category) => <option key={category.id} value={category.id}>{category.name}</option>)}</select></details>
              <input type="hidden" name="sort" value={`${query.sortBy}:${query.direction}`} />
            </div>
            <footer className="flex gap-3 border-t border-border p-5"><a href="/shop" className="inline-flex h-11 flex-1 items-center justify-center rounded-full border border-border text-sm font-semibold">Clear all</a><button type="submit" onClick={() => setOpen(false)} className="h-11 flex-1 rounded-full bg-primary text-sm font-bold text-white">Show products</button></footer>
          </form>
        </section>
      </div>}
    </>
  );
}

export function ShopProductGrid({ products }: { products: CatalogProduct[] }) {
  if (!products.length) return <div className="rounded-3xl border border-border bg-surface px-5 py-16 text-center"><h2 className="text-lg font-bold text-text-primary">No plants found</h2><p className="mt-2 text-sm text-text-secondary">Try another search or category.</p></div>;
  return <div className="grid grid-cols-2 gap-x-4 gap-y-9 sm:grid-cols-3 sm:gap-x-6 sm:gap-y-12 lg:grid-cols-4">{products.map((product) => <ProductCard15 key={product.id} product={product} />)}</div>;
}

export function ShopPagination({ query, currentPage, totalPages }: { query: ShopQuery; currentPage: number; totalPages: number }) {
  if (totalPages < 2) return null;
  const windowStart = Math.max(0, Math.min(currentPage - 2, totalPages - 5));
  const pages = Array.from({ length: Math.min(totalPages, 5) }, (_, index) => windowStart + index);
  function href(page: number) {
    const params = new URLSearchParams();
    if (page > 0) params.set("page", String(page + 1));
    if (query.categoryId) params.set("categoryId", query.categoryId);
    if (query.search) params.set("search", query.search);
    if (query.sortBy !== "createdAt" || query.direction !== "DESC") {
      params.set("sort", `${query.sortBy}:${query.direction}`);
    }
    const search = params.toString();
    return search ? `/shop?${search}` : "/shop";
  }
  return (
    <Pagination className="pt-10">
      <PaginationContent>
        <PaginationItem><PaginationPrevious href={href(Math.max(0, currentPage - 1))} aria-disabled={currentPage === 0} tabIndex={currentPage === 0 ? -1 : undefined} className={currentPage === 0 ? "pointer-events-none opacity-40" : undefined} /></PaginationItem>
        {windowStart > 0 && <><PaginationItem><PaginationLink href={href(0)}>1</PaginationLink></PaginationItem><PaginationItem><PaginationEllipsis /></PaginationItem></>}
        {pages.map((page) => <PaginationItem key={page}><PaginationLink href={href(page)} isActive={page === currentPage}>{page + 1}</PaginationLink></PaginationItem>)}
        {windowStart + pages.length < totalPages && <><PaginationItem><PaginationEllipsis /></PaginationItem><PaginationItem><PaginationLink href={href(totalPages - 1)}>{totalPages}</PaginationLink></PaginationItem></>}
        <PaginationItem><PaginationNext href={href(Math.min(totalPages - 1, currentPage + 1))} aria-disabled={currentPage >= totalPages - 1} tabIndex={currentPage >= totalPages - 1 ? -1 : undefined} className={currentPage >= totalPages - 1 ? "pointer-events-none opacity-40" : undefined} /></PaginationItem>
      </PaginationContent>
    </Pagination>
  );
}
