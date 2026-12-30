const apiBaseUrl = (
  process.env.PLANTISIA_API_BASE_URL ??
  process.env.NEXT_PUBLIC_API_BASE_URL ??
  "http://localhost:8080"
).replace(/\/$/, "");

export async function GET() {
  return Response.redirect(`${apiBaseUrl}/api/auth/google/authorize?platform=web`);
}
