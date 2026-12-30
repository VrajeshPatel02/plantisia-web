import { checkoutApiRequest } from "@/lib/checkout-api";
import { addOrderProductImages } from "@/lib/order-images";
type Order = { items?: Array<{ productId: number }> };

export async function GET(_request: Request, { params }: { params: Promise<{ id: string }> }) {
  const { id } = await params;
  if (!/^\d+$/.test(id) || Number(id) <= 0) return Response.json({ message: "Order not found." }, { status: 404 });
  const response = await checkoutApiRequest(`/api/orders/${id}`);
  if (!response.ok) return response;
  const order = await response.json().catch(() => null) as Order | null;
  return Response.json(order ? await addOrderProductImages(order) : order, { status: response.status });
}
