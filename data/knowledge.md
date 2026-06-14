# TechFromZero knowledge base (sample docs to chat with)

TechFromZero is a 50-day learning series where a new technology is built from scratch every single day. Each day ships a real working project with step-by-step git commits, not a hello world.

Day 45 was pgvector: a semantic Wikipedia search engine that matches on meaning instead of keywords, using Postgres, the pgvector extension, and free local embeddings from Transformers.js.

Day 46 is Supabase RAG: chatting with your own documents. It combines retrieval (find the relevant chunks with vector search) and generation (an LLM writes the answer using only those chunks).

Retrieval-Augmented Generation, or RAG, works in three steps. First, documents are split into chunks and each chunk is embedded into a vector and stored. Second, the user's question is embedded and the closest chunks are retrieved by cosine similarity. Third, those chunks are pasted into a prompt and an LLM is asked to answer using only that context.

The embedding model used here is all-MiniLM-L6-v2. It turns any text into 384 numbers that capture its meaning. It runs locally through Transformers.js, so it needs no API key and costs nothing.

Supabase is a hosted Postgres database with an auto-generated API. Because Supabase is just Postgres, the pgvector extension can be enabled with a single SQL command, giving you a real vector column type and nearest-neighbour search without a separate vector database.

The answer step uses Google Gemini on its free tier. The model is told to answer strictly from the provided context, and to say "I don't know" when the answer is not present — this is what prevents hallucinations.

Chunk size matters in RAG. Chunks that are too large bury the relevant sentence in noise; chunks that are too small lose the surrounding meaning. A few hundred characters per chunk is a good starting point.

The cosine distance operator in pgvector is written as the three characters less-than, equals, greater-than. Smaller distance means more similar, so results are ordered ascending by that distance.
