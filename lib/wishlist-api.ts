import { cookies } from "next/headers";

const apiBaseUrl = (
  process.env.PLANTISIA_API_BASE_URL ??
  process.env.NEXT_PUBLIC_API_BASE_URL ??
  "http://localhost:8080"
).replace(/\/$/, "");

export async function wishlistApiRequest(path: string, init: RequestInit = {}) {
  const cookieStore = await cookies();
  const token = cookieStore.get("plantisia_access_token")?.value;
  if (!token) return Response.json({ message: "Sign in to access your wishlist." }, { status: 401 });

  const headers = new Headers(init.headers);
  headers.set("Authorization", `${cookieStore.get("plantisia_token_type")?.value || "Bearer"} ${token}`);
  if (init.body) headers.set("Content-Type", "application/json");

  let upstream: Response;
  try {
    upstream = await fetch(`${apiBaseUrl}${path}`, {
      ...init,
      headers,
      cache: "no-store",
      signal: AbortSignal.timeout(15_000),
    });
  } catch {
    return Response.json({ message: "The wishlist service is unavailable. Please try again." }, { status: 503 });
  }

  if (upstream.status === 204) return new Response(null, { status: 204 });
  const payload = await upstream.json().catch(() => null);
  if (!upstream.ok) {
    return Response.json({ message: payload?.message ?? "Unable to update your wishlist." }, { status: upstream.status });
  }
  return Response.json(payload, { status: upstream.status });
}
