-- Profiles extend auth.users with role + extra fields
create table public.profiles (
  id uuid primary key references auth.users(id) on delete cascade,
  name text not null,
  email text not null,
  phone text,
  role text not null default 'buyer' check (role in ('buyer','agent','admin')),
  avatar_url text,
  bio text,
  specialization text,
  city text,
  languages text[] default '{}',
  years_experience int default 0,
  properties_sold int default 0,
  rating numeric(2,1) default 0,
  verified boolean default false,
  created_at timestamptz default now()
);

alter table public.profiles enable row level security;

create policy "select_profiles_public" on public.profiles for select to anon, authenticated using (true);
create policy "insert_own_profile" on public.profiles for insert to authenticated with check (auth.uid() = id);
create policy "update_own_profile" on public.profiles for update to authenticated using (auth.uid() = id) with check (auth.uid() = id);

-- Trigger to auto-create a profile row when a new auth user signs up
create or replace function public.handle_new_user()
returns trigger
language plpgsql
security definer set search_path = public
as $$
begin
  insert into public.profiles (id, name, email, role)
  values (new.id, coalesce(new.raw_user_meta_data->>'name', split_part(new.email,'@',1)), new.email, coalesce(new.raw_user_meta_data->>'role','buyer'));
  return new;
end;
$$;

drop trigger if exists on_auth_user_created on auth.users;
create trigger on_auth_user_created
  after insert on auth.users
  for each row execute function public.handle_new_user();
