import { cartApiRequest } from "@/lib/cart-api";

export async function GET() {
  return cartApiRequest("/api/me/cart");
}

export async function DELETE() {
  return cartApiRequest("/api/me/cart", { method: "DELETE" });
}
