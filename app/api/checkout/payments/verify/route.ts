import { checkoutApiRequest } from "@/lib/checkout-api";

export async function POST(request: Request) {
  const body = await request.json().catch(() => null) as { razorpayPaymentId?: string; razorpayOrderId?: string; razorpaySignature?: string } | null;
  if (!body?.razorpayPaymentId?.trim() || !body.razorpayOrderId?.trim() || !body.razorpaySignature?.trim()) {
    return Response.json({ message: "Payment verification details are incomplete." }, { status: 400 });
  }
  return checkoutApiRequest("/api/payments/verify", {
    method: "POST",
    body: JSON.stringify(body),
  });
}
