-- ===========================================================================
-- STEP 1 (run once in the Supabase SQL editor)
-- ---------------------------------------------------------------------------
-- Supabase IS Postgres, so pgvector is one click away. This turns it on, makes
-- a table to hold document chunks + their embeddings, and adds an RPC function
-- so the app can do nearest-neighbour search with a single supabase.rpc() call.
-- ===========================================================================

create extension if not exists vector;

create table if not exists documents (
  id        bigserial primary key,
  content   text not null,
  embedding vector(384) not null      -- 384 = all-MiniLM-L6-v2 output size
);

-- Approximate-nearest-neighbour index for fast cosine search at scale.
create index if not exists documents_embedding_idx
  on documents using hnsw (embedding vector_cosine_ops);

-- One RPC the client calls to retrieve the closest chunks to a query vector.
create or replace function match_documents(query_embedding vector(384), match_count int)
returns table (id bigint, content text, similarity float)
language sql stable
as $$
  select d.id, d.content,
         1 - (d.embedding <=> query_embedding) as similarity
  from documents d
  order by d.embedding <=> query_embedding   -- <=> = cosine distance
  limit match_count;
$$;
