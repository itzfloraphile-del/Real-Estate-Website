create table public.properties (
  id uuid primary key default gen_random_uuid(),
  title text not null,
  description text,
  price numeric(14,2) not null,
  status text not null check (status in ('sale','rent','sold')),
  type text not null check (type in ('house','apartment','villa','plot','commercial')),
  city text not null,
  address text,
  lat double precision,
  lng double precision,
  bedrooms int default 0,
  bathrooms int default 0,
  area numeric(10,2),
  garage int default 0,
  year_built int,
  floors int default 1,
  furnished boolean default false,
  features text[] default '{}',
  images text[] default '{}',
  agent_id uuid references public.profiles(id) on delete set null,
  views int default 0,
  is_verified boolean default false,
  is_featured boolean default false,
  is_new boolean default false,
  created_at timestamptz default now(),
  updated_at timestamptz default now()
);

create index on public.properties (status);
create index on public.properties (city);
create index on public.properties (type);
create index on public.properties (agent_id);
create index on public.properties (is_featured);
create index on public.properties (created_at desc);

alter table public.properties enable row level security;

create policy "select_properties_public" on public.properties for select to anon, authenticated using (true);
create policy "insert_properties_agent" on public.properties for insert to authenticated with check (auth.uid() = agent_id);
create policy "update_properties_owner" on public.properties for update to authenticated using (auth.uid() = agent_id) with check (auth.uid() = agent_id);
create policy "delete_properties_owner" on public.properties for delete to authenticated using (auth.uid() = agent_id);
