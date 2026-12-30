import { postAuth } from "@/lib/auth-session";

export async function POST(request: Request) {
  const body = await request.json().catch(() => null) as { email?: string; code?: string; newPassword?: string } | null;
  if (!body?.email?.trim() || !body.code?.trim() || !body.newPassword) {
    return Response.json({ message: "Email, reset code, and new password are required." }, { status: 400 });
  }
  if (body.newPassword.length < 8 || body.newPassword.length > 100) {
    return Response.json({ message: "Password must be between 8 and 100 characters." }, { status: 400 });
  }
  return postAuth("/api/auth/reset-password", {
    email: body.email.trim(),
    code: body.code.trim(),
    newPassword: body.newPassword,
  });
}
