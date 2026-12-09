-- FIXA database schema (Supabase / Postgres). Phase 2: replaces localStorage in src/lib/store.ts.
-- Run in the Supabase SQL editor. Row Level Security keeps each customer's data private.

create table if not exists device_profiles (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references auth.users(id) on delete cascade,
  nickname text not null,
  brand text not null,
  model text not null,
  storage text,
  purchase_year int,
  owner_age_range text not null,
  usage_type text not null check (usage_type in ('everyday','gamer','work','creator','elder','student')),
  tech_comfort text not null check (tech_comfort in ('beginner','average','expert')),
  battery_health int,
  daily_screen_hours int,
  charging_habits text,
  case_and_protector text,
  known_issues text,
  repair_history jsonb not null default '[]',
  created_at timestamptz not null default now()
);

create table if not exists engineers (
  id text primary key,
  user_id uuid references auth.users(id),
  name text not null,
  tier text not null check (tier in ('id-verified','skills-tested','fixa-certified')),
  rating numeric(2,1) not null default 0,
  reviews int not null default 0,
  jobs_completed int not null default 0,
  years_experience int not null default 0,
  specialties text[] not null default '{}',
  brands text[] not null default '{}',
  area text not null,
  hub_id text,
  languages text[] not null default '{}',
  bio text,
  starting_price_ngn int not null,
  offers_pickup boolean not null default false
);

create table if not exists hubs (
  id text primary key,
  name text not null,
  area text not null,
  address text not null,
  hours text not null,
  phone text not null,
  services text[] not null default '{}'
);

create table if not exists handoffs (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references auth.users(id) on delete cascade,
  device_profile_id uuid references device_profiles(id) on delete set null,
  summary jsonb not null,
  transcript jsonb not null default '[]',
  share_full_transcript boolean not null default true,
  created_at timestamptz not null default now()
);

create table if not exists bookings (
  id text primary key,
  user_id uuid not null references auth.users(id) on delete cascade,
  engineer_id text not null references engineers(id),
  device_profile_id uuid references device_profiles(id) on delete set null,
  device_label text not null,
  issue text not null,
  handoff_id uuid references handoffs(id) on delete set null,
  mode text not null check (mode in ('pickup','hub-dropoff','home-visit')),
  hub_id text references hubs(id),
  address text,
  name text not null,
  phone text not null,
  slot text not null,
  estimate_min_ngn int not null,
  estimate_max_ngn int not null,
  escrow_held_ngn int not null,
  escrow_status text not null default 'held' check (escrow_status in ('held','released','refunded','disputed')),
  payment_reference text, -- e.g. Paystack reference
  status text not null default 'booked',
  pickup_imei text,
  pickup_photos text[] default '{}',  -- storage paths
  return_imei text,
  return_photos text[] default '{}',
  warranty_ends_at timestamptz,
  created_at timestamptz not null default now()
);

create table if not exists booking_events (
  id bigserial primary key,
  booking_id text not null references bookings(id) on delete cascade,
  status text not null,
  note text,
  at timestamptz not null default now()
);

alter table device_profiles enable row level security;
alter table handoffs enable row level security;
alter table bookings enable row level security;
alter table booking_events enable row level security;
alter table engineers enable row level security;
alter table hubs enable row level security;

create policy "own profiles" on device_profiles for all using (auth.uid() = user_id) with check (auth.uid() = user_id);
create policy "own handoffs" on handoffs for all using (auth.uid() = user_id) with check (auth.uid() = user_id);
create policy "own bookings" on bookings for all using (auth.uid() = user_id) with check (auth.uid() = user_id);
create policy "engineer sees assigned bookings" on bookings for select
  using (exists (select 1 from engineers e where e.id = bookings.engineer_id and e.user_id = auth.uid()));
create policy "engineer sees handoffs for assigned bookings" on handoffs for select
  using (exists (select 1 from bookings b join engineers e on e.id = b.engineer_id
                 where b.handoff_id = handoffs.id and e.user_id = auth.uid()));
create policy "events visible to booking owner or engineer" on booking_events for select
  using (exists (select 1 from bookings b left join engineers e on e.id = b.engineer_id
                 where b.id = booking_events.booking_id and (b.user_id = auth.uid() or e.user_id = auth.uid())));
create policy "public engineers" on engineers for select using (true);
create policy "public hubs" on hubs for select using (true);
