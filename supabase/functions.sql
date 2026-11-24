-- Run this AFTER schema.sql, in the same SQL Editor.
-- These power the "Discovery results" (TM) and "Terminology" panels.

-- Fuzzy match against translation memory using trigram similarity
create or replace function match_tm_entries(query text, match_count int default 5)
returns table (
  id uuid,
  source_text text,
  target_text text,
  source_document text,
  source_reference text,
  score real
)
language sql stable
as $$
  select id, source_text, target_text, source_document, source_reference,
         round((similarity(source_text, query) * 100)::numeric, 0)::real as score
  from tm_entries
  where source_text % query
  order by score desc
  limit match_count;
$$;

-- Glossary terms that appear in a segment's source text
create or replace function match_glossary(query text, match_count int default 10)
returns table (
  id uuid,
  term text,
  translation text,
  kind text,
  preferred boolean
)
language sql stable
as $$
  select id, term, translation, kind, preferred
  from glossary
  where query ilike '%' || term || '%'
  limit match_count;
$$;

-- Lower the trigram similarity threshold a little so partial sentence
-- matches still surface (default is 0.3)
select set_limit(0.2);
