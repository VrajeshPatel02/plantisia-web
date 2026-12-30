import { postAuth } from "@/lib/auth-session";

export async function POST(request: Request) {
  const body = await request.json().catch(() => null) as { code?: string } | null;
  if (!body?.code?.trim()) return Response.json({ message: "Google sign-in code is missing." }, { status: 400 });
  return postAuth("/api/auth/google/exchange", { code: body.code.trim() }, true);
}
