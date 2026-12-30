import { getBackendJson } from "@/lib/backend-api";
import type { HomeCategory } from "@/lib/home-data";
import type { CatalogProduct } from "@/components/product/product-card";

const PAGE_SIZE = 20;

export type ShopQuery = {
  page: number;
  categoryId: string;
  search: string;
  sortBy: string;
  direction: string;
};

const sortOptions = new Set([
  "createdAt:DESC",
  "basePrice:ASC",
  "basePrice:DESC",
  "name:ASC",
  "name:DESC",
  "avgRating:DESC",
]);

export async function getShopData(query: ShopQuery) {
  const sort = `${query.sortBy}:${query.direction}`;
  const validSort = sortOptions.has(sort) ? sort : "createdAt:DESC";
  const [categoryResult, productResult] = await Promise.all([
    getBackendJson<unknown>("/api/categories"),
    fetchShopPage(query, validSort),
  ]);

  const categories: HomeCategory[] = Array.isArray(categoryResult.data)
    ? (categoryResult.data as Record<string, unknown>[])
        .map((category) => ({
          id: Number(category.id),
          name: String(category.name ?? ""),
          slug: String(category.slug ?? ""),
          imageUrl: (category.imageUrl ?? category.categoryImageUrl ?? category.image ?? null) as string | null,
          sortOrder: Number(category.sortOrder ?? 0),
          parentId: (category.parentId ?? category.parentCategoryId ?? null) as number | null,
          isActive: category.isActive !== false,
        }))
        .filter((category) => category.isActive)
        .sort((a, b) => a.sortOrder - b.sortOrder)
    : [];

  let result = productResult;
  if (result.data?.totalPages && query.page >= result.data.totalPages) {
    result = await fetchShopPage({ ...query, page: result.data.totalPages - 1 }, validSort);
  }
  const page = result.data;
  const products = await Promise.all((page?.content ?? []).map(async (product) => {
    const images = await getBackendJson<{ imageUrl: string; isPrimary?: boolean; sortOrder?: number }[]>(`/api/products/${product.id}/images`);
    const alternate = images.data?.filter((image) => image.imageUrl && image.imageUrl !== product.primaryImageUrl)
      .sort((a, b) => Number(a.sortOrder ?? 0) - Number(b.sortOrder ?? 0))[0];
    return { ...product, secondaryImageUrl: alternate?.imageUrl ?? null };
  }));

  return {
    categories,
    products,
    totalElements: page?.totalElements ?? 0,
    totalPages: page?.totalPages ?? 0,
    currentPage: page?.number ?? query.page,
    hasError: page == null,
    apiSort: validSort,
  };
}

type BackendProductPage = {
  content: CatalogProduct[];
  totalElements: number;
  totalPages: number;
  number: number;
  size: number;
};

function fetchShopPage(query: ShopQuery, sort: string) {
  const [sortBy, direction] = sort.split(":");
  const params = new URLSearchParams({
    page: String(query.page),
    size: String(PAGE_SIZE),
    sortBy,
    direction,
  });
  if (/^\d+$/.test(query.categoryId)) params.set("categoryId", query.categoryId);
  if (query.search.trim()) params.set("search", query.search.trim());
  return getBackendJson<BackendProductPage>(`/api/products?${params.toString()}`);
}
