// ===========================================================================
// STEP 3 — Embeddings (free, local). Same model on both sides of RAG.
// ---------------------------------------------------------------------------
// We embed documents at ingest time AND the question at query time with the
// SAME model, so their vectors live in the same space and cosine distance is
// meaningful. Transformers.js runs it locally — no key, no per-call cost.
// ===========================================================================

import { pipeline, type FeatureExtractionPipeline } from "@xenova/transformers";

let extractorPromise: Promise<FeatureExtractionPipeline> | null = null;
function getExtractor() {
  if (!extractorPromise)
    extractorPromise = pipeline("feature-extraction", "Xenova/all-MiniLM-L6-v2");
  return extractorPromise;
}

export async function embed(text: string): Promise<number[]> {
  const extractor = await getExtractor();
  const out = await extractor(text, { pooling: "mean", normalize: true });
  return Array.from(out.data as Float32Array); // 384 numbers
}
