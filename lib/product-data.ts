import { getBackendJson } from "@/lib/backend-api";
import type { CatalogProduct } from "@/components/product/product-card";

export type Product = {
  id: number;
  name: string;
  slug: string;
  shortDescription: string | null;
  description: string | null;
  basePrice: number;
  discountedPrice: number | null;
  avgRating: number | null;
  reviewCount: number | null;
  categoryName: string | null;
  categoryId?: number | null;
  primaryImageUrl: string | null;
};

export type ProductVariant = {
  id: number;
  variantLabel: string;
  size: string | null;
  colour: string | null;
  price: number;
  discountedPrice: number | null;
  stockQuantity: number;
  isDefault: boolean;
  isActive: boolean;
};

export type ProductImage = {
  id: number;
  imageUrl: string;
  altText: string | null;
  sortOrder: number;
  isPrimary: boolean;
  variantId: number | null;
};

export type ProductAttribute = {
  id: number;
  attributeName: string;
  attributeOptionValue: string | null;
  valueText: string | null;
};

export type ProductReview = {
  id: number;
  userName: string;
  rating: number;
  title: string | null;
  comment: string | null;
  isVerifiedPurchase: boolean;
  createdAt: string | null;
  reviewImageId?: number | null;
  reviewImageUrl?: string | null;
  media?: Array<{ id: number; mediaType: string; mediaUrl: string; thumbnailUrl: string | null; sortOrder: number }> | null;
};

export async function getProductBySlug(slug: string) {
  return getBackendJson<Product>(`/api/products/slug/${encodeURIComponent(slug)}`);
}

export async function getProductDetails(product: Product) {
  const [variants, images, attributes, reviews] = await Promise.all([
    getBackendJson<ProductVariant[]>(`/api/products/${product.id}/variants`),
    getBackendJson<ProductImage[]>(`/api/products/${product.id}/images`),
    getBackendJson<ProductAttribute[]>(`/api/products/${product.id}/attribute-values`),
    getBackendJson<ProductReview[]>(`/api/products/${product.id}/reviews`),
  ]);

  return {
    variants: Array.isArray(variants.data) ? variants.data : [],
    images: Array.isArray(images.data) ? images.data : [],
    attributes: Array.isArray(attributes.data) ? attributes.data : [],
    reviews: Array.isArray(reviews.data) ? reviews.data : [],
  };
}

export async function getRecommendedProducts(product: Product): Promise<CatalogProduct[]> {
  const params = new URLSearchParams({ page: "0", size: "8", sortBy: "avgRating", direction: "DESC" });
  if (product.categoryId) params.set("categoryId", String(product.categoryId));
  const result = await getBackendJson<{ content?: Product[] }>(`/api/products?${params.toString()}`);
  const related = (result.data?.content ?? []).filter((item) => item.id !== product.id).slice(0, 4);

  return Promise.all(related.map(async (item) => {
    const imageResult = await getBackendJson<ProductImage[]>(`/api/products/${item.id}/images`);
    const secondaryImageUrl = imageResult.data
      ?.filter((image) => image.imageUrl && image.imageUrl !== item.primaryImageUrl)
      .sort((a, b) => a.sortOrder - b.sortOrder)[0]?.imageUrl ?? null;
    return {
      ...item,
      avgRating: item.avgRating ?? 0,
      reviewCount: item.reviewCount ?? 0,
      secondaryImageUrl,
    };
  }));
}
