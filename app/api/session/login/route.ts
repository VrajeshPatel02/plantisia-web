import { postAuth } from "@/lib/auth-session";

export async function POST(request: Request) {
  const body = await request.json().catch(() => null) as { email?: string; password?: string } | null;
  if (!body?.email || !body.password) return Response.json({ message: "Email and password are required." }, { status: 400 });
  return postAuth("/api/auth/login", { email: body.email.trim(), password: body.password }, true);
}
