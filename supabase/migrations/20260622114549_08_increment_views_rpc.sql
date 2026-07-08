create or replace function public.increment_property_views(property_id uuid)
returns void
language sql
security definer
as $$
  update public.properties set views = coalesce(views, 0) + 1 where id = property_id;
$$;
