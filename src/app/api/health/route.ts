// For uptime checks. Says nothing about configuration, keys or data.
export function GET() {
  return Response.json({ ok: true }, { headers: { "cache-control": "no-store" } });
}
