import { getBackendJson } from "@/lib/backend-api";
import type { ProductVariant } from "@/lib/product-data";

export async function GET(_request: Request, { params }: RouteContext<"/api/products/[productId]/variants">) {
  const { productId } = await params;
  if (!/^\d+$/.test(productId) || Number(productId) <= 0) {
    return Response.json({ message: "A valid product is required." }, { status: 400 });
  }
  const result = await getBackendJson<ProductVariant[]>(`/api/products/${productId}/variants`);
  if (!result.data) return Response.json({ message: "Product options could not be loaded." }, { status: result.status ?? 503 });
  return Response.json(result.data);
}
