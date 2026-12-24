import { answer, embed, rerank, search } from "../../../lib/services.js";
import { mmr } from "../../../lib/mmr.js";
import { fail, limited, validSession } from "../../../lib/http.js";

export const maxDuration = 60;

export async function POST(req) {
  if (limited(req)) return fail("Too many requests. Wait a minute.", 429);
  const { question, sessionId } = await req.json().catch(() => ({}));
  if (!validSession(sessionId)) return fail("Invalid session. Reload the page.");
  if (typeof question !== "string" || !question.trim() || question.length > 1000)
    return fail("Enter a question (up to 1,000 characters).");

  const started = Date.now();
  try {
    const [vector] = await embed([question], "RETRIEVAL_QUERY");
    const matches = await search(sessionId, vector, 20);
    if (!matches.length)
      return Response.json({ answer: "No saved text found. Save some text, wait a few seconds, then ask again.", sources: [], ms: Date.now() - started });

    const candidates = mmr(matches, 10);
    const ranked = await rerank(question, candidates.map(m => m.metadata.text), 4);
    const sources = ranked.map(r => ({ ...candidates[r.index].metadata, score: r.relevance_score }));
    const { text, usage } = await answer(question, sources);

    const input = usage.promptTokenCount || 0;
    const output = (usage.candidatesTokenCount || 0) + (usage.thoughtsTokenCount || 0);
    // Rough paid-tier LLM price in USD per 1M tokens: 0.75 input, 3.75 output.
    const cost = (input * 0.75 + output * 3.75) / 1e6;
    return Response.json({ answer: text, sources, tokens: { input, output }, cost, ms: Date.now() - started });
  } catch (e) {
    console.error(e);
    return fail(e.message, 502);
  }
}
