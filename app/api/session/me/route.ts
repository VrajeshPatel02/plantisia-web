import { cookies } from "next/headers";

export async function GET() {
  const cookieStore = await cookies();
  const user = cookieStore.get("plantisia_user")?.value;
  if (!user || !cookieStore.get("plantisia_access_token")) return Response.json({ user: null }, { status: 200 });
  try {
    return Response.json({ user: JSON.parse(user) });
  } catch {
    return Response.json({ user: null }, { status: 200 });
  }
}
