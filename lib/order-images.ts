import { getBackendJson } from "@/lib/backend-api";

type OrderItem = { productId: number; [key: string]: unknown };
type OrderWithItems = { items?: OrderItem[]; [key: string]: unknown };
type ProductImage = { imageUrl: string; isPrimary?: boolean; sortOrder?: number };

export async function addOrderProductImages<T extends OrderWithItems>(order: T): Promise<T> {
  const ids = [...new Set((order.items ?? []).map((item) => item.productId).filter(Number.isInteger))];
  const images = await Promise.all(ids.map(async (id) => {
    const result = await getBackendJson<ProductImage[]>(`/api/products/${id}/images`);
    const primary = result.data?.find((image) => image.isPrimary) ?? result.data?.slice().sort((a, b) => (a.sortOrder ?? 0) - (b.sortOrder ?? 0))[0];
    return [id, primary?.imageUrl ?? null] as const;
  }));
  const byProductId = new Map(images);
  return { ...order, items: (order.items ?? []).map((item) => ({ ...item, productImageUrl: byProductId.get(item.productId) ?? null })) };
}
