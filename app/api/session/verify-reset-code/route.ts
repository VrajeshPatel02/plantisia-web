import { postAuth } from "@/lib/auth-session";

export async function POST(request: Request) {
  const body = await request.json().catch(() => null) as { email?: string; code?: string } | null;
  if (!body?.email?.trim() || !body.code?.trim()) return Response.json({ message: "Email and reset code are required." }, { status: 400 });
  return postAuth("/api/auth/verify-reset-code", { email: body.email.trim(), code: body.code.trim() });
}
