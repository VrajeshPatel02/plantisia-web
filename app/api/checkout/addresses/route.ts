import { checkoutApiRequest } from "@/lib/checkout-api";

type AddressRequest = {
  fullName?: string;
  phone?: string;
  line1?: string;
  line2?: string;
  city?: string;
  state?: string;
  postalCode?: string;
  isDefault?: boolean;
};

export async function GET() {
  return checkoutApiRequest("/api/addresses/me");
}

export async function POST(request: Request) {
  const body = await request.json().catch(() => null) as AddressRequest | null;
  if (!body?.fullName?.trim() || !/^\d{10}$/.test(body.phone ?? "") || !body.line1?.trim() || !body.city?.trim() || !body.state?.trim() || !/^\d{5,6}$/.test(body.postalCode ?? "")) {
    return Response.json({ message: "Enter a name, 10-digit phone number, street address, city, state and valid postal code." }, { status: 400 });
  }
  const address: AddressRequest = {
    fullName: body.fullName.trim(),
    phone: body.phone,
    line1: body.line1.trim(),
    line2: body.line2?.trim() || undefined,
    city: body.city.trim(),
    state: body.state.trim(),
    postalCode: body.postalCode,
    isDefault: Boolean(body.isDefault),
  };
  return checkoutApiRequest("/api/addresses", { method: "POST", body: JSON.stringify(address) });
}
