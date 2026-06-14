// ===========================================================================
// STEP 4 — Ingest: chunk -> embed -> store
// ---------------------------------------------------------------------------
// Reads data/knowledge.md, splits it into paragraph-sized chunks, embeds each,
// and inserts the row + vector into Supabase. Run once:  npm run ingest
// Swap in your own .md / .txt to chat with your own docs.
// ===========================================================================

import "dotenv/config";
import { readFileSync } from "node:fs";
import { supabase } from "./db.js";
import { embed } from "./embeddings.js";

// Split on blank lines (paragraphs); drop headings/empties. Simple + effective.
function chunk(text: string): string[] {
  return text
    .split(/\n\s*\n/)
    .map((s) => s.trim())
    .filter((s) => s.length > 40 && !s.startsWith("#"));
}

async function main() {
  const text = readFileSync(new URL("../data/knowledge.md", import.meta.url), "utf8");
  const chunks = chunk(text);
  console.log(`→ ${chunks.length} chunks. Clearing old rows + embedding...`);

  await supabase.from("documents").delete().neq("id", 0); // start clean

  for (let i = 0; i < chunks.length; i++) {
    const embedding = await embed(chunks[i]);
    const { error } = await supabase.from("documents").insert({ content: chunks[i], embedding });
    if (error) throw error;
    console.log(`  stored ${i + 1}/${chunks.length}`);
  }
  console.log("✓ Ingest done. Your docs are now searchable. Run `npm run dev`.");
}

main().catch((e) => { console.error(e); process.exit(1); });
