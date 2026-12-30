import { cookies } from "next/headers";
import { postAuth } from "@/lib/auth-session";

export async function POST() {
  const refreshToken = (await cookies()).get("plantisia_refresh_token")?.value;
  if (!refreshToken) return Response.json({ message: "Your session has expired. Please sign in again." }, { status: 401 });
  return postAuth("/api/auth/refresh", { refreshToken }, true);
}
