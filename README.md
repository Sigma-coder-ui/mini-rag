# Mini RAG
Paste text, ask a question, get an answer with citations.

Live URL:  https://mini-rag-eosin.vercel.app | Resume: https://drive.google.com/file/d/1vEIE_wYELlckCf3ZEkdiPVk-IKmVITBp/view?usp=sharing

## Architecture
```mermaid
flowchart LR
    UI --> I["/api/ingest"] --> C[Chunk] --> E[Gemini embeddings] --> P[(Pinecone)]
  UI --> Q["/api/query"] --> E2[Embed question] --> P
  P --> M[MMR top 10] --> R[Cohere rerank top 4] --> L[Gemini LLM] --> UI
```

## Quick start
1. Create a Pinecone dense index: name `mini-rag`, dimension `768`, metric `cosine`.
2. `cp .env.example .env.local` and fill in the keys.
3. `npm install && npm run dev`
4. In a second terminal: `npm run eval`

## Index config and chunking
- Index `mini-rag`, 768 dimensions, cosine, one namespace per browser session.
- Upsert: id `<documentId>#<position>`; metadata: text, source, title, section, position.
- Chunks: about 4,000 characters (~1,000 tokens) with 480 overlap (12%).
- Retrieval: top 20, MMR (lambda 0.7) to 10, rerank to 4.

## Providers
Pinecone, Gemini (embeddings and LLM), Cohere Rerank, Vercel.

## Deploy
Import the repo in Vercel and add the variables from `.env.example`.

## Evaluation
5 question/answer pairs are in `eval/run.mjs`. A pass needs the expected fact and a citation.
This is a small smoke test, not a full precision/recall study.
Result:  5/5 passed (answer had the expected fact and a citation).

## Remarks and trade-offs
- Rate limiting is in memory, so it is per server instance.
- Stored vectors are not deleted automatically; add a cleanup job before real use.
- No file upload (optional in the brief).
- Token counts come from Gemini; cost is a rough LLM-only estimate.
- Free tiers have rate limits, and Gemini free-tier data may be used by Google, so do not paste private text.
- LLM: gemini-3.5-flash-lite. The cost estimate uses 3.8 Flash rates, so it is only indicative.

## Credits
Built with AI assistance.
