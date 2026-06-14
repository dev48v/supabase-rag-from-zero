# supabase-rag-from-zero — Chat With Your Docs

Production **RAG** (Retrieval-Augmented Generation) from scratch: ask a question,
the app finds the most relevant chunks of *your* documents with vector search,
then an LLM answers using **only** those chunks — grounded, with sources, no
hallucinations.

```
question ─embed─▶ Supabase: match_documents (cosine) ─▶ top chunks ─▶ LLM answers from context
```

- **Supabase** (hosted Postgres + pgvector) for storage & retrieval
- **Transformers.js** for **free, local** embeddings (no key, 384-dim)
- **Google Gemini** free tier for the answer step

## Quick start

```bash
git clone https://github.com/dev48v/supabase-rag-from-zero.git
cd supabase-rag-from-zero
npm install
cp .env.example .env          # fill SUPABASE_URL, SUPABASE_SERVICE_KEY, GEMINI_API_KEY
# in the Supabase SQL editor, run supabase-schema.sql (enables pgvector + table + RPC)
npm run ingest                # chunk + embed data/knowledge.md into Supabase
npm run dev                   # http://localhost:3000
```

Swap `data/knowledge.md` for your own notes/docs to chat with them.

## The three moves of RAG

1. **Ingest** — split docs into chunks, embed each, store the vector. ([`src/ingest.ts`](src/ingest.ts))
2. **Retrieve** — embed the question, `match_documents` returns the closest chunks by cosine distance. ([`supabase-schema.sql`](supabase-schema.sql))
3. **Generate** — paste chunks into a grounded prompt; the LLM answers from context only. ([`src/server.ts`](src/server.ts))

The grounding instruction — *"answer using ONLY the context; otherwise say I don't know"* — is what kills hallucinations.

## Step-by-step commits

1. Setup (Node, tsx, schema.sql)
2. Supabase client
3. Local embeddings (Transformers.js)
4. Ingest: chunk → embed → store
5. Retrieve via the `match_documents` RPC
6. The RAG chat endpoint (retrieve + Gemini answer)
7. Chat UI
8. Docs

## Why these choices

- **Supabase** = managed Postgres, so pgvector is one `create extension` away — no separate vector DB.
- **Local embeddings** keep ingest free and private; the only paid-ish call is the final answer (Gemini free tier covers it).
- **service_role key stays server-side** — never shipped to the browser.

## License
MIT
