import { cookies } from "next/headers";

const apiBaseUrl = (
  process.env.PLANTISIA_API_BASE_URL ??
  process.env.NEXT_PUBLIC_API_BASE_URL ??
  "http://localhost:8080"
).replace(/\/$/, "");

type AuthResponse = {
  token: string;
  refreshToken: string;
  tokenType?: string;
  userId: number;
  name: string;
  email: string;
  phoneNumber?: string | null;
  role: string;
  expiresAt: string;
  refreshExpiresAt: string;
};

function maxAge(expiresAt: string) {
  const seconds = Math.floor((new Date(expiresAt).getTime() - Date.now()) / 1000);
  return Number.isFinite(seconds) ? Math.max(0, seconds) : undefined;
}

export async function postAuth(path: string, body: unknown, saveSession = false) {
  let upstream: Response;
  try {
    upstream = await fetch(`${apiBaseUrl}${path}`, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(body),
      cache: "no-store",
      signal: AbortSignal.timeout(15_000),
    });
  } catch {
    return Response.json({ message: "Authentication service is unavailable. Please try again." }, { status: 503 });
  }

  if (!upstream.ok) {
    const error = await upstream.json().catch(() => null) as { message?: string; fieldErrors?: Record<string, string> } | null;
    return Response.json({ message: error?.message ?? "Unable to complete this request.", fieldErrors: error?.fieldErrors }, { status: upstream.status });
  }

  if (!saveSession) return Response.json({ success: true }, { status: 200 });

  const session = await upstream.json() as AuthResponse;
  if (!session.token || !session.refreshToken) return Response.json({ message: "The authentication service returned an incomplete session." }, { status: 502 });

  const cookieStore = await cookies();
  const common = { httpOnly: true, secure: process.env.NODE_ENV === "production", sameSite: "lax" as const, path: "/" };
  cookieStore.set("plantisia_access_token", session.token, { ...common, maxAge: maxAge(session.expiresAt) });
  cookieStore.set("plantisia_refresh_token", session.refreshToken, { ...common, maxAge: maxAge(session.refreshExpiresAt) });
  cookieStore.set("plantisia_token_type", session.tokenType || "Bearer", { ...common, maxAge: maxAge(session.refreshExpiresAt) });
  cookieStore.set("plantisia_user", JSON.stringify({ id: session.userId, name: session.name, email: session.email, phoneNumber: session.phoneNumber, role: session.role }), { ...common, maxAge: maxAge(session.refreshExpiresAt) });

  return Response.json({ user: { id: session.userId, name: session.name, email: session.email, phoneNumber: session.phoneNumber, role: session.role } });
}

export async function clearSession() {
  const cookieStore = await cookies();
  const refreshToken = cookieStore.get("plantisia_refresh_token")?.value;
  if (refreshToken) {
    await fetch(`${apiBaseUrl}/api/auth/logout`, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ refreshToken }),
      cache: "no-store",
      signal: AbortSignal.timeout(10_000),
    }).catch(() => undefined);
  }
  for (const name of ["plantisia_access_token", "plantisia_refresh_token", "plantisia_token_type", "plantisia_user"]) cookieStore.delete(name);
  return Response.json({ success: true });
}
