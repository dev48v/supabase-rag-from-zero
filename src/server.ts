// ===========================================================================
// STEP 5 + 6 — Retrieve, then generate (the whole of RAG)
// ---------------------------------------------------------------------------
// GET /api/chat?q=...
//   5. RETRIEVE: embed the question, ask Supabase for the closest chunks.
//   6. GENERATE: paste those chunks into a grounded prompt and let Gemini
//      answer using ONLY them (and say "I don't know" otherwise).
// ===========================================================================

import "dotenv/config";
import express from "express";
import { GoogleGenerativeAI } from "@google/generative-ai";
import { supabase } from "./db.js";
import { embed } from "./embeddings.js";

const app = express();
const PORT = Number(process.env.PORT ?? 3000);
const gemini = new GoogleGenerativeAI(process.env.GEMINI_API_KEY!)
  .getGenerativeModel({ model: "gemini-2.5-flash" });

app.use(express.static("public"));
app.get("/healthz", (_req, res) => res.json({ ok: true }));

app.get("/api/chat", async (req, res) => {
  const q = String(req.query.q ?? "").trim();
  if (!q) return res.status(400).json({ error: "Pass ?q=your+question" });

  try {
    // 5. RETRIEVE — embed the question, get the 4 closest chunks from Supabase.
    const query_embedding = await embed(q);
    const { data: chunks, error } = await supabase.rpc("match_documents", {
      query_embedding,
      match_count: 4,
    });
    if (error) throw error;

    const context = (chunks ?? []).map((c: any) => `- ${c.content}`).join("\n");

    // 6. GENERATE — grounded prompt: answer ONLY from context, else "I don't know".
    const prompt = `Answer the question using ONLY the context below.
If the answer isn't in the context, say "I don't know based on the documents."

Context:
${context}

Question: ${q}`;

    const result = await gemini.generateContent(prompt);
    res.json({ answer: result.response.text(), sources: chunks });
  } catch (err: any) {
    console.error(err);
    res.status(500).json({ error: err.message ?? "chat failed" });
  }
});

app.listen(PORT, () => console.log(`▶ supabase-rag-from-zero on http://localhost:${PORT}`));
