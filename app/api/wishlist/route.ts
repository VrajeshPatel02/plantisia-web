import { wishlistApiRequest } from "@/lib/wishlist-api";

export async function GET() {
  return wishlistApiRequest("/api/me/wishlist");
}

export async function POST(request: Request) {
  const body = await request.json().catch(() => null) as { productId?: number } | null;
  if (!Number.isInteger(body?.productId) || Number(body?.productId) <= 0) {
    return Response.json({ message: "A valid product is required." }, { status: 400 });
  }
  return wishlistApiRequest("/api/me/wishlist", {
    method: "POST",
    body: JSON.stringify({ productId: body!.productId }),
  });
}
