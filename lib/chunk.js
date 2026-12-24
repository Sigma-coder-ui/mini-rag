// About 1000 tokens per chunk with 12% overlap (1 token is roughly 4 characters).
export const SIZE = 4000, OVERLAP = 480;

export function chunkText(text) {
  const chunks = [];
  let start = 0;
  while (start < text.length) {
    let end = Math.min(start + SIZE, text.length);
    if (end < text.length) {
      // Prefer to cut at a paragraph, sentence or word boundary.
      for (const sep of ["\n\n", ". ", " "]) {
        const i = text.lastIndexOf(sep, end);
        if (i > start + SIZE / 2) { end = i + sep.length; break; }
      }
    }
    chunks.push({ text: text.slice(start, end).trim(), position: chunks.length });
    if (end === text.length) break;
    start = end - OVERLAP;
  }
  return chunks.filter(c => c.text);
}
