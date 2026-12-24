const hits = new Map();

// Best-effort limit per server instance. Use Redis for a strict global limit.
export function limited(req) {
  const ip = req.headers.get("x-forwarded-for")?.split(",")[0] || "local";
  const now = Date.now();
  const recent = (hits.get(ip) || []).filter(t => now - t < 60000);
  recent.push(now);
  hits.set(ip, recent);
  return recent.length > 20;
}

export const fail = (error, status = 400) => Response.json({ error }, { status });
export const validSession = s => typeof s === "string" && /^[a-f0-9-]{36}$/.test(s);
