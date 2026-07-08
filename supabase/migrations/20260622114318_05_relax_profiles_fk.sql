-- Make profiles.id NOT require an auth user so we can seed demo agents.
-- Real users still get auto-created by the trigger.
alter table public.profiles drop constraint profiles_id_fkey;
alter table public.profiles add constraint profiles_id_fkey
  foreign key (id) references auth.users(id) on delete cascade deferrable initially deferred;
