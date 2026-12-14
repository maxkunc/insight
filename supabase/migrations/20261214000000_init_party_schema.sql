create table public.games (
  id uuid primary key default gen_random_uuid(),
  created_at timestamptz not null default now(),
  finished_at timestamptz,
  players text[] not null check (cardinality(players) between 2 and 30),
  categories text[] not null default '{}'
);

create table public.picks (
  id bigint generated always as identity primary key,
  game_id uuid not null references public.games(id) on delete cascade,
  round int not null check (round between 1 and 10000),
  question_id text not null check (char_length(question_id) <= 40),
  question text not null check (char_length(question) <= 400),
  category text not null check (char_length(category) <= 40),
  asker text not null check (char_length(asker) between 1 and 40),
  picked text not null check (char_length(picked) between 1 and 40),
  revealed boolean not null default false,
  decide_ms int check (decide_ms between 0 and 3600000),
  created_at timestamptz not null default now(),
  unique (game_id, round)
);
create index picks_game_id_idx on public.picks(game_id);
create index games_created_at_idx on public.games(created_at desc);

alter table public.games enable row level security;
alter table public.picks enable row level security;

-- No accounts: anyone with the app can start games, record picks and read stats.
create policy "games readable" on public.games for select to anon, authenticated using (true);
create policy "games insertable" on public.games for insert to anon, authenticated with check (finished_at is null);
create policy "games finishable" on public.games for update to anon, authenticated
  using (finished_at is null) with check (finished_at is not null);

create policy "picks readable" on public.picks for select to anon, authenticated using (true);
create policy "picks insertable" on public.picks for insert to anon, authenticated
  with check (exists (select 1 from public.games g where g.id = game_id and g.finished_at is null));
create policy "picks reveal" on public.picks for update to anon, authenticated using (true) with check (true);

revoke update on public.games from anon, authenticated;
grant update (finished_at) on public.games to anon, authenticated;
revoke update on public.picks from anon, authenticated;
grant update (revealed) on public.picks to anon, authenticated;
revoke delete on public.games, public.picks from anon, authenticated;
