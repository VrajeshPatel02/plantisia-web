import { clearSession } from "@/lib/auth-session";

export async function POST() {
  return clearSession();
}
