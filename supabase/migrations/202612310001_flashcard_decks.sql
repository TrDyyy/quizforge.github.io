-- Separate private decks from quizzes. Null payloads are deletion markers.
create table if not exists public.flashcard_decks (
  user_id uuid not null references auth.users(id) on delete cascade,
  id uuid not null,
  version uuid not null,
  payload jsonb,
  primary key (user_id, id),
  constraint flashcard_payload_object check (payload is null or jsonb_typeof(payload) = 'object')
);

alter table public.flashcard_decks enable row level security;
revoke all on public.flashcard_decks from public, anon, authenticated;
grant select, insert on public.flashcard_decks to authenticated;
grant update (version, payload) on public.flashcard_decks to authenticated;

drop policy if exists "own private decks" on public.flashcard_decks;
create policy "own private decks" on public.flashcard_decks
  for all to authenticated
  using ((select auth.uid()) = user_id)
  with check ((select auth.uid()) = user_id);
