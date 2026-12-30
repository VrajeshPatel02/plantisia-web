import { getBackendJson } from "@/lib/backend-api";

export type HomeCategory = {
  id: number;
  name: string;
  slug: string;
  imageUrl: string | null;
  sortOrder: number;
  parentId: number | null;
  isActive?: boolean;
};

export type HomeProduct = {
  id: number;
  name: string;
  slug: string;
  basePrice: number;
  discountedPrice: number | null;
  primaryImageUrl: string | null;
  avgRating: number;
  reviewCount: number;
};

export type HomeBanner = {
  id: number;
  name: string;
  title: string | null;
  subtitle: string | null;
  mediaType: string;
  mediaUrl: string;
  mobileMediaUrl: string | null;
  ctaText: string | null;
  actionType: string;
  actionTarget: string | null;
};

async function getJson<T>(path: string): Promise<T | null> {
  return (await getBackendJson<T>(path)).data;
}

export async function getHomeData() {
  const [rawCategories, rawPopular, rawTopRated, rawBanners] = await Promise.all([
    getJson<unknown>("/api/categories"),
    getJson<unknown>("/api/products?page=0&size=8&sortBy=createdAt&direction=DESC"),
    getJson<unknown>("/api/products?page=0&size=8&sortBy=avgRating&direction=DESC"),
    getJson<unknown>("/api/app/banners"),
  ]);

  const categories = Array.isArray(rawCategories)
    ? (rawCategories as Record<string, unknown>[])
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
  const toProducts = (value: unknown): HomeProduct[] => {
    if (!value || typeof value !== "object" || !("content" in value)) return [];
    const content = (value as { content?: unknown }).content;
    return Array.isArray(content) ? (content as HomeProduct[]) : [];
  };
  const banners = Array.isArray(rawBanners)
    ? (rawBanners as HomeBanner[]).filter(
        (banner) => typeof banner.mediaUrl === "string" && banner.mediaUrl.length > 0,
      )
    : [];

  return {
    categories,
    popularProducts: toProducts(rawPopular),
    topRatedProducts: toProducts(rawTopRated),
    banners,
  };
}
