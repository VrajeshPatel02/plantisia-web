const apiBaseUrl = (process.env.PLANTISIA_API_BASE_URL ?? process.env.NEXT_PUBLIC_API_BASE_URL ?? "http://localhost:8080").replace(/\/$/, "");

export async function GET() {
  try {
    const response = await fetch(`${apiBaseUrl}/api/legal`, { cache: "no-store", signal: AbortSignal.timeout(12_000) });
    const payload = await response.json().catch(() => null);
    if (!response.ok) return Response.json({ message: payload?.message ?? "Policy documents are unavailable." }, { status: response.status });
    return Response.json(payload, { status: response.status });
  } catch {
    return Response.json({ message: "Policy documents are unavailable right now." }, { status: 503 });
  }
}
