import { Suspense } from "react";
import Link from "next/link";
import { HomeFooter } from "@/components/home/home-sections";
import { Navigation } from "@/components/home/navigation";
import { ShopFilters, ShopPagination, ShopProductGrid } from "@/components/shop/shop-catalog";
import { getShopData, type ShopQuery } from "@/lib/shop-data";

type QueryParams = Record<string, string | string[] | undefined>;

function first(value: string | string[] | undefined) {
  return Array.isArray(value) ? value[0] : value;
}

function parseQuery(params: QueryParams): ShopQuery {
  const sort = first(params.sort);
  const [sortBy, direction] = sort?.split(":") ?? [];
  const parsedPage = Number.parseInt(first(params.page) ?? "1", 10);
  return {
    page: Number.isFinite(parsedPage) ? Math.max(0, parsedPage - 1) : 0,
    categoryId: /^\d+$/.test(first(params.categoryId) ?? "") ? first(params.categoryId)! : "",
    search: first(params.search)?.trim() ?? "",
    sortBy: sortBy ?? first(params.sortBy) ?? "createdAt",
    direction: direction ?? first(params.direction) ?? "DESC",
  };
}

async function ShopContent({ params }: { params: QueryParams }) {
  const query = parseQuery(params);
  const { categories, products, totalElements, totalPages, currentPage, hasError } = await getShopData(query);

  return (
    <main className="mx-auto min-h-[55vh] w-full max-w-[1536px] px-5 pb-4 pt-8 lg:px-8 lg:pb-5 lg:pt-10">
      <div className="mb-6">
        <p className="text-xs font-bold uppercase tracking-[0.14em] text-primary-dark">Plantisia store</p>
        <h1 className="mt-2 text-3xl font-extrabold tracking-tight text-text-primary sm:text-4xl">Shop plants & essentials</h1>
        <p className="mt-2 text-sm text-text-secondary">Find something green for every corner.</p>
      </div>
      {hasError ? (
        <div className="mt-8 rounded-3xl border border-border bg-surface px-5 py-14 text-center">
          <h2 className="text-lg font-bold text-text-primary">The shop couldn’t load</h2>
          <p className="mt-2 text-sm text-text-secondary">Check your connection and try again.</p>
          <Link href="/shop" className="mt-5 inline-flex rounded-full bg-primary px-5 py-2.5 text-sm font-bold text-white">Retry</Link>
        </div>
      ) : (
        <section aria-label="Products" className="mt-8 min-w-0">
            <div className="mb-6 flex flex-wrap items-center justify-between gap-3 border-b border-border pb-4">
              <p className="text-sm text-text-secondary" aria-live="polite"><span className="font-semibold text-text-primary">{totalElements}</span> {totalElements === 1 ? "product" : "products"}</p>
              <div className="flex items-center gap-3"><ShopFilters categories={categories} query={query} /><form action="/shop" className="flex items-center gap-2"><input type="hidden" name="categoryId" value={query.categoryId} /><input type="hidden" name="search" value={query.search} /><label htmlFor="shop-sort" className="hidden text-sm text-text-secondary sm:block">Sort by</label><select id="shop-sort" name="sort" defaultValue={`${query.sortBy}:${query.direction}`} className="h-10 rounded-full border border-border bg-surface px-4 text-sm text-text-primary outline-none focus:border-primary"><option value="createdAt:DESC">Newest</option><option value="basePrice:ASC">Price: low to high</option><option value="basePrice:DESC">Price: high to low</option><option value="name:ASC">Name: A to Z</option><option value="name:DESC">Name: Z to A</option><option value="avgRating:DESC">Top rated</option></select></form></div>
            </div>
            <div className="mb-4 text-sm font-semibold text-text-primary">{query.search ? `Results for “${query.search}”` : "All plants & essentials"}</div>
            <ShopProductGrid products={products} />
            <div className="mt-10 text-center text-xs text-text-secondary" aria-live="polite">
              {products.length > 0 && `Showing ${currentPage * 20 + 1}–${currentPage * 20 + products.length} of ${totalElements}`}
            </div>
            <ShopPagination query={query} currentPage={currentPage} totalPages={totalPages} />
          </section>
      )}
    </main>
  );
}

function ShopLoading() {
  return <main className="mx-auto min-h-[70vh] max-w-[1536px] px-5 py-10 lg:px-8"><div className="h-10 w-72 animate-pulse rounded bg-primary-light" /><div className="mt-6 h-20 animate-pulse rounded-3xl bg-surface-variant" /><div className="mt-8 grid grid-cols-2 gap-3 sm:grid-cols-3 sm:gap-5 lg:grid-cols-4">{Array.from({ length: 8 }, (_, i) => <div key={i} className="aspect-[4/5] animate-pulse rounded-3xl bg-surface-variant" />)}</div></main>;
}

export default function ShopPage({ searchParams }: PageProps<"/shop">) {
  return (
    <>
      <Navigation />
      <Suspense fallback={<ShopLoading />}>
        {searchParams.then((params) => <ShopContent params={params} />)}
      </Suspense>
      <HomeFooter />
    </>
  );
}

