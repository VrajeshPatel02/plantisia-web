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

function validId(id: string) {
  return /^\d+$/.test(id) && Number(id) > 0;
}

function validate(body: AddressRequest | null) {
  return Boolean(body?.fullName?.trim() && /^\d{10}$/.test(body.phone ?? "") && body.line1?.trim() && body.city?.trim() && body.state?.trim() && /^\d{5,6}$/.test(body.postalCode ?? ""));
}

function normalize(body: AddressRequest) {
  return {
    fullName: body.fullName!.trim(), phone: body.phone, line1: body.line1!.trim(),
    line2: body.line2?.trim() || undefined, city: body.city!.trim(), state: body.state!.trim(),
    postalCode: body.postalCode, isDefault: Boolean(body.isDefault),
  };
}

export async function PUT(request: Request, { params }: { params: Promise<{ id: string }> }) {
  const { id } = await params;
  if (!validId(id)) return Response.json({ message: "Address not found." }, { status: 404 });
  const body = await request.json().catch(() => null) as AddressRequest | null;
  if (!validate(body)) return Response.json({ message: "Enter a name, 10-digit phone number, street address, city, state and valid postal code." }, { status: 400 });
  return checkoutApiRequest(`/api/addresses/${id}`, { method: "PUT", body: JSON.stringify(normalize(body!)) });
}

export async function DELETE(_request: Request, { params }: { params: Promise<{ id: string }> }) {
  const { id } = await params;
  if (!validId(id)) return Response.json({ message: "Address not found." }, { status: 404 });
  return checkoutApiRequest(`/api/addresses/${id}`, { method: "DELETE" });
}
