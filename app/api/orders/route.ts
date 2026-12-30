import { checkoutApiRequest } from "@/lib/checkout-api";
import { addOrderProductImages } from "@/lib/order-images";
type Order = { items?: Array<{ productId: number }> };

export async function GET(request: Request) {
  const url = new URL(request.url);
  const page = Math.max(0, Number.parseInt(url.searchParams.get("page") || "0", 10) || 0);
  const size = Math.min(50, Math.max(1, Number.parseInt(url.searchParams.get("size") || "10", 10) || 10));
  const response = await checkoutApiRequest(`/api/orders/me?page=${page}&size=${size}&sort=createdAt,desc`);
  if (!response.ok) return response;
  const payload = await response.json().catch(() => null) as { content?: Order[] } | null;
  if (!payload || !Array.isArray(payload.content)) return Response.json(payload);
  const content = await Promise.all(payload.content.map(addOrderProductImages));
  return Response.json({ ...payload, content }, { status: response.status });
}
