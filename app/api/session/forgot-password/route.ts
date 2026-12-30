import { postAuth } from "@/lib/auth-session";

export async function POST(request: Request) {
  const body = await request.json().catch(() => null) as { email?: string } | null;
  if (!body?.email?.trim()) return Response.json({ message: "Email is required." }, { status: 400 });
  return postAuth("/api/auth/forgot-password", { email: body.email.trim() });
}
