"use client";
import { useRef, useState } from "react";

export default function Home() {
  const session = useRef(null);
  const [title, setTitle] = useState("");
  const [text, setText] = useState("");
  const [question, setQuestion] = useState("");
  const [status, setStatus] = useState("");
  const [result, setResult] = useState(null);
  const [error, setError] = useState("");
  const [busy, setBusy] = useState(false);

  async function call(path, body) {
    session.current ||= crypto.randomUUID();
    setBusy(true); setError("");
    try {
      const res = await fetch(path, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ ...body, sessionId: session.current }),
      });
      const data = await res.json();
      if (!res.ok) throw new Error(data.error);
      return data;
    } catch (e) {
      setError(e.message || "Something went wrong. Try again.");
    } finally {
      setBusy(false);
    }
  }

  async function save() {
    const data = await call("/api/ingest", { text, title });
    if (data) setStatus(`Saved ${data.chunks} chunk(s) in ${data.ms} ms.`);
  }

  async function ask() {
    setResult(null);
    const data = await call("/api/query", { question });
    if (data) setResult(data);
  }

  return (
    <main>
      <h1>Ask your text</h1>
      <p>Save some text, then ask a question. Every answer points to its source.</p>

      <label>Title <input value={title} onChange={e => setTitle(e.target.value)} placeholder="Optional" /></label>
      <label>Your text
        <textarea rows={10} value={text} maxLength={100000} onChange={e => setText(e.target.value)} />
      </label>
      <button onClick={save} disabled={busy || !text.trim()}>Save text</button>
      <span role="status"> {status}</span>

      <label>Question
        <input value={question} maxLength={1000} onChange={e => setQuestion(e.target.value)}
          onKeyDown={e => e.key === "Enter" && !busy && question.trim() && ask()} />
      </label>
      <button onClick={ask} disabled={busy || !question.trim()}>Ask</button>

      {busy && <p>Working…</p>}
      {error && <p role="alert">{error}</p>}
      {result && (
        <section>
          <h2>Answer</h2>
          <p className="answer">{result.answer}</p>
          <small>
            {result.ms} ms
            {result.tokens && `, ${result.tokens.input} input and ${result.tokens.output} output tokens, about $${result.cost.toFixed(5)} (LLM only)`}
          </small>
          {result.sources.length > 0 && <h2>Sources</h2>}
          <ol>
            {result.sources.map((s, i) => (
              <li key={i}>
                <details>
                  <summary>[{i + 1}] {s.title}, {s.section}</summary>
                  <p className="answer">{s.text}</p>
                </details>
              </li>
            ))}
          </ol>
        </section>
      )}
    </main>
  );
}
