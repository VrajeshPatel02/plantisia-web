import { cookies } from "next/headers";
import { checkoutApiRequest } from "@/lib/checkout-api";

type Profile = { id?: number; name?: string; email?: string; phoneNumber?: string | null; role?: string };

export async function GET() {
  const response = await checkoutApiRequest("/api/users/me");
  if (!response.ok) return response;
  const profile = await response.clone().json() as Profile;
  const cookieStore = await cookies();
  cookieStore.set("plantisia_user", JSON.stringify(profile), {
    httpOnly: true,
    secure: process.env.NODE_ENV === "production",
    sameSite: "lax",
    path: "/",
  });
  return response;
}

export async function PUT(request: Request) {
  const body = await request.json().catch(() => null) as Profile | null;
  if (!body?.name?.trim() || !body.email?.trim()) {
    return Response.json({ message: "Name and email are required." }, { status: 400 });
  }
  const response = await checkoutApiRequest("/api/users/me", {
    method: "PUT",
    body: JSON.stringify({ name: body.name.trim(), email: body.email.trim(), phoneNumber: body.phoneNumber?.trim() || undefined }),
  });
  if (!response.ok) return response;
  const profile = await response.clone().json() as Profile;
  const cookieStore = await cookies();
  cookieStore.set("plantisia_user", JSON.stringify(profile), {
    httpOnly: true,
    secure: process.env.NODE_ENV === "production",
    sameSite: "lax",
    path: "/",
  });
  return response;
}
