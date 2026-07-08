-- Saved properties (wishlist)
create table public.saved_properties (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references public.profiles(id) on delete cascade,
  property_id uuid not null references public.properties(id) on delete cascade,
  created_at timestamptz default now(),
  unique (user_id, property_id)
);

alter table public.saved_properties enable row level security;
create policy "select_own_saved" on public.saved_properties for select to authenticated using (auth.uid() = user_id);
create policy "insert_own_saved" on public.saved_properties for insert to authenticated with check (auth.uid() = user_id);
create policy "delete_own_saved" on public.saved_properties for delete to authenticated using (auth.uid() = user_id);

-- Inquiries (viewing/contact requests)
create table public.inquiries (
  id uuid primary key default gen_random_uuid(),
  property_id uuid not null references public.properties(id) on delete cascade,
  user_id uuid references public.profiles(id) on delete set null,
  agent_id uuid references public.profiles(id) on delete set null,
  name text not null,
  email text not null,
  phone text,
  message text,
  visit_date date,
  status text not null default 'pending' check (status in ('pending','replied','closed')),
  created_at timestamptz default now()
);

create index on public.inquiries (user_id);
create index on public.inquiries (agent_id);

alter table public.inquiries enable row level security;
create policy "select_own_inquiries" on public.inquiries for select to authenticated using (auth.uid() = user_id or auth.uid() = agent_id);
create policy "insert_inquiries_any_auth" on public.inquiries for insert to authenticated with check (true);
create policy "update_inquiries_agent" on public.inquiries for update to authenticated using (auth.uid() = agent_id or auth.uid() = user_id);

-- Agent reviews
create table public.reviews (
  id uuid primary key default gen_random_uuid(),
  agent_id uuid not null references public.profiles(id) on delete cascade,
  user_id uuid references public.profiles(id) on delete set null,
  user_name text not null,
  rating int not null check (rating between 1 and 5),
  comment text,
  created_at timestamptz default now()
);

create index on public.reviews (agent_id);

alter table public.reviews enable row level security;
create policy "select_reviews_public" on public.reviews for select to anon, authenticated using (true);
create policy "insert_own_reviews" on public.reviews for insert to authenticated with check (auth.uid() = user_id);

-- Newsletter
create table public.newsletter (
  id uuid primary key default gen_random_uuid(),
  email text not null unique,
  subscribed_at timestamptz default now()
);

alter table public.newsletter enable row level security;
create policy "insert_newsletter_any" on public.newsletter for insert to anon, authenticated with check (true);
create policy "select_newsletter_any" on public.newsletter for select to anon, authenticated using (true);
