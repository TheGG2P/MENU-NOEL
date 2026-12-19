create table if not exists rooms (
  id uuid primary key default gen_random_uuid(),
  code text unique not null,
  created_at timestamptz default now(),
  revealed boolean default false
);
create table if not exists players (
  id uuid primary key default gen_random_uuid(),
  room_id uuid references rooms(id) on delete cascade,
  name text not null,
  joined_at timestamptz default now(),
  unique(room_id,name)
);
create table if not exists ratings (
  id uuid primary key default gen_random_uuid(),
  room_id uuid references rooms(id) on delete cascade,
  player_id uuid references players(id) on delete cascade,
  item_id text not null,
  tier text not null check (tier in ('ideal','overrated','underrated','meh','nope')),
  unique(player_id,item_id)
);
alter table rooms enable row level security;
alter table players enable row level security;
alter table ratings enable row level security;
create policy "rooms public access" on rooms for all using (true) with check (true);
create policy "players public access" on players for all using (true) with check (true);
create policy "ratings public access" on ratings for all using (true) with check (true);
alter publication supabase_realtime add table rooms;
alter publication supabase_realtime add table players;
alter publication supabase_realtime add table ratings;