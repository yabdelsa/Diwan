-- Diwan database schema
-- Run this in Supabase: Project → SQL Editor → New query → paste → Run

-- Enable trigram search, used for translation-memory fuzzy matching
create extension if not exists pg_trgm;

-- Documents (uploaded files / jobs)
create table documents (
  id uuid primary key default gen_random_uuid(),
  job_number text not null,
  symbol text not null,
  file_name text not null,
  source_lang text not null default 'EN',
  target_lang text not null default 'AR',
  created_at timestamptz not null default now(),
  expires_at timestamptz
);

-- Segments (numbered source/target blocks within a document)
create table segments (
  id uuid primary key default gen_random_uuid(),
  document_id uuid not null references documents(id) on delete cascade,
  number integer not null,
  speaker text,
  source_text text not null,
  target_text text not null default '',
  status text not null default 'empty'
    check (status in ('empty', 'draft', 'tentative', 'confirmed', 'flagged')),
  comment text,
  last_edited_by text,
  last_edited_at timestamptz
);

create index segments_document_id_idx on segments(document_id);
create index segments_source_trgm_idx on segments using gin (source_text gin_trgm_ops);

-- Translation memory (confirmed source/target pairs, reusable across documents)
create table tm_entries (
  id uuid primary key default gen_random_uuid(),
  source_text text not null,
  target_text text not null,
  source_document text,
  source_reference text,
  created_at timestamptz not null default now()
);

create index tm_entries_source_trgm_idx on tm_entries using gin (source_text gin_trgm_ops);

-- Glossary (terminology pairs)
create table glossary (
  id uuid primary key default gen_random_uuid(),
  term text not null,
  translation text not null,
  kind text not null default 'term'
    check (kind in ('term', 'synonym', 'short form')),
  preferred boolean not null default false,
  created_at timestamptz not null default now()
);

create index glossary_term_trgm_idx on glossary using gin (term gin_trgm_ops);
