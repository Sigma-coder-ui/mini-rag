import { chunkText } from "../../../lib/chunk.js";
import { embed, upsert } from "../../../lib/services.js";
import { fail, limited, validSession } from "../../../lib/http.js";

export const maxDuration = 60;

export async function POST(req) {
  if (limited(req)) return fail("Too many requests. Wait a minute.", 429);
  const { text, title, sessionId } = await req.json().catch(() => ({}));
  if (!validSession(sessionId)) return fail("Invalid session. Reload the page.");
  if (typeof text !== "string" || !text.trim()) return fail("Paste some text first.");
  if (text.length > 100000) return fail("Text is too long (limit 100,000 characters).");

  const started = Date.now();
  try {
    const chunks = chunkText(text);
    const vectors = await embed(chunks.map(c => c.text), "RETRIEVAL_DOCUMENT");
    const docId = crypto.randomUUID();
    const name = String(title || "Pasted text").slice(0, 100);
    await upsert(sessionId, chunks.map((c, i) => ({
      id: `${docId}#${c.position}`,
      values: vectors[i],
      metadata: { text: c.text, source: "user-input", title: name, section: `Part ${c.position + 1}`, position: c.position },
    })));
    return Response.json({ chunks: chunks.length, ms: Date.now() - started });
  } catch (e) {
    console.error(e);
    return fail(e.message, 502);
  }
}
