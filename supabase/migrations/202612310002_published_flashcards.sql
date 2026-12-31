-- Requires public.is_admin() from the QuizForge base schema.
create table if not exists public.published_flashcards (
  id uuid primary key,
  publisher_id uuid not null references auth.users(id) on delete cascade,
  version uuid not null default gen_random_uuid(),
  payload jsonb not null check (
    jsonb_typeof(payload) = 'object'
    and payload ?& array['title','chapters','cards']
    and payload - array['title','chapters','cards'] = '{}'::jsonb
    and jsonb_typeof(payload->'title') = 'string'
    and length(trim(payload->>'title')) > 0
    and jsonb_array_length(payload->'cards') > 0
    and jsonb_array_length(payload->'chapters') > 0
  )
);

alter table public.published_flashcards enable row level security;
revoke all on public.published_flashcards from public, anon, authenticated;
grant select, insert, delete on public.published_flashcards to authenticated;
grant update (payload, version) on public.published_flashcards to authenticated;
drop policy if exists "admins manage own publications" on public.published_flashcards;
create policy "admins manage own publications" on public.published_flashcards
  for all to authenticated
  using (publisher_id = (select auth.uid()) and (select public.is_admin()))
  with check (publisher_id = (select auth.uid()) and (select public.is_admin()));

-- Only published content is public. Never return publisher IDs or private decks.
create or replace function public.browse_flashcards(deck_id uuid default null)
returns table (id uuid, version uuid, title text, card_count integer, chapter_count integer, content jsonb)
language sql stable security definer set search_path = ''
as $$
  select p.id, p.version, p.payload->>'title',
    jsonb_array_length(p.payload->'cards'), jsonb_array_length(p.payload->'chapters'),
    case when deck_id is not null then p.payload end
  from public.published_flashcards p
  where deck_id is null or p.id = deck_id
  order by p.id
$$;
revoke all on function public.browse_flashcards(uuid) from public;
grant execute on function public.browse_flashcards(uuid) to anon, authenticated;
