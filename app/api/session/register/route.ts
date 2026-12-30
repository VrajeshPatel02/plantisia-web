import { postAuth } from "@/lib/auth-session";

export async function POST(request: Request) {
  const body = await request.json().catch(() => null) as { name?: string; email?: string; phoneNumber?: string; password?: string } | null;
  if (!body?.name?.trim() || !body.email?.trim() || !body.password) return Response.json({ message: "Name, email, and password are required." }, { status: 400 });
  if (body.password.length < 8 || body.password.length > 100) return Response.json({ message: "Password must be between 8 and 100 characters." }, { status: 400 });
  return postAuth("/api/auth/register", { name: body.name.trim(), email: body.email.trim(), phoneNumber: body.phoneNumber?.trim() || undefined, password: body.password });
}
