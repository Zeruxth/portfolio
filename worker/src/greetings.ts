/**
 * The live gallery of Strena (akiwip.work/strena).
 *
 * GET  /greetings?before=<id>  the newest greetings, a page at a time
 * POST /greetings              adds one: { text, from, to }
 *
 * A greeting shows up at once, as it was written. The card is drawn in the
 * browser from the words alone, so words are all that is kept.
 */
export const PAGE = 200;
// the same limits as the fields on the page
const LIMITS = { text: 90, from: 24, to: 24 };
// the cards already on the page, 001 to 012; the first one added is 013
const EXAMPLES = 12;
const MAX_PER_WINDOW = 10;
const WINDOW_MINUTES = 10;

interface Row { id: number; text: string; from: string; to: string; no: number; created_at: string }

type Reply = (data: unknown, status: number) => Response;

export async function handleGreetings(
  request: Request, env: Env, url: URL, reply: Reply, hashIp: (ip: string) => Promise<string>,
): Promise<Response> {
  if (request.method === "GET") {
    const before = Number(url.searchParams.get("before")) || Number.MAX_SAFE_INTEGER;
    const { results } = await env.DB.prepare(
      `SELECT id, text, sender AS "from", recipient AS "to", no, created_at
       FROM greetings WHERE id < ?1 ORDER BY id DESC LIMIT ?2`,
    ).bind(before, PAGE + 1).all<Row>();
    const page = { greetings: results.slice(0, PAGE), more: results.length > PAGE };
    // the number the next card will get
    return reply(url.searchParams.get("before") ? page : { ...page, next: (results[0]?.no ?? EXAMPLES) + 1 }, 200);
  }
  if (request.method !== "POST") return reply({ error: "method_not_allowed" }, 405);

  let body: Record<string, unknown> | null;
  try {
    body = await request.json();
  } catch {
    return reply({ error: "invalid_json" }, 400);
  }
  const text = clean(body?.text, LIMITS.text);
  const from = clean(body?.from, LIMITS.from);
  const to = clean(body?.to, LIMITS.to);
  if (!text) return reply({ error: "invalid", field: "text" }, 400);
  if (from === undefined) return reply({ error: "invalid", field: "from" }, 400);
  if (to === undefined) return reply({ error: "invalid", field: "to" }, 400);

  const ip = request.headers.get("CF-Connecting-IP") ?? "";
  const ipHash = ip ? await hashIp(ip) : null;
  if (ipHash) {
    const { results } = await env.DB.prepare(
      `SELECT id, text, sender AS "from", recipient AS "to", no, created_at FROM greetings
       WHERE ip_hash = ?1 AND created_at > strftime('%Y-%m-%dT%H:%M:%fZ', 'now', ?2)`,
    ).bind(ipHash, `-${WINDOW_MINUTES} minutes`).all<Row>();
    // a second press on the same card adds nothing
    const same = results.find((r) => r.text === text && r.from === from && r.to === to);
    if (same) return reply({ greeting: same }, 200);
    if (results.length >= MAX_PER_WINDOW) return reply({ error: "rate_limited" }, 429);
  }

  const greeting = await env.DB.prepare(
    `INSERT INTO greetings (text, sender, recipient, ip_hash, no)
     SELECT ?1, ?2, ?3, ?4, COALESCE(MAX(no), ?5) + 1 FROM greetings
     RETURNING id, text, sender AS "from", recipient AS "to", no, created_at`,
  ).bind(text, from, to, ipHash, EXAMPLES).first<Row>();
  return reply({ greeting }, 201);
}

/** one line of text without control characters; undefined when it isn't text or is too long */
function clean(value: unknown, max: number): string | undefined {
  if (value === undefined || value === null) return "";
  if (typeof value !== "string") return undefined;
  const text = value.replace(/[\u0000-\u001f\u007f]+/g, " ").trim();
  return text.length > max ? undefined : text;
}
