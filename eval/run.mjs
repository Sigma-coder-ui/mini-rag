// Usage: npm run eval   (or: BASE_URL=https://your-app.vercel.app npm run eval)
import { readFile } from "node:fs/promises";
const base = process.env.BASE_URL || "http://localhost:3000";
const sessionId = crypto.randomUUID();
const post = async (path, body) =>
  (await fetch(base + path, { method: "POST", body: JSON.stringify({ ...body, sessionId }) })).json();

const gold = [
  ["When did the library open?", "2019"],
  ["What is the yearly membership fee?", "500"],
  ["How many books can a member borrow?", "3"],
  ["What is the late fee?", "5 rupees"],
  ["How many seats are in the reading hall?", "60"],
];

console.log(await post("/api/ingest", { title: "Library", text: await readFile(new URL("sample.txt", import.meta.url), "utf8") }));
await new Promise(r => setTimeout(r, 10000));
let passed = 0;
for (const [question, expected] of gold) {
  const res = await post("/api/query", { question });
  const ok = Boolean(res.answer?.includes(expected) && /\[\d+\]/.test(res.answer));
  passed += ok;
  console.log(ok ? "PASS" : "FAIL", question, "->", res.answer || res.error);
}
console.log(`Success rate: ${passed}/${gold.length}`);
