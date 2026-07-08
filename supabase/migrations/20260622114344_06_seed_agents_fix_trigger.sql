insert into public.profiles (id, name, email, role, phone, avatar_url, bio, specialization, city, languages, years_experience, properties_sold, rating, verified) values
('11111111-1111-1111-1111-111111111111', 'Ahsan Khan', 'ahsan@nestfinder.pk', 'agent', '+923001234567', 'https://images.pexels.com/photos/2379004/pexels-photo-2379004.jpeg?auto=compress&cs=tinysrgb&w=400', 'With over a decade of experience in Karachi''s luxury real estate market, Ahsan helps families find their perfect home in the city''s most sought-after neighborhoods.', 'Luxury Villas & Apartments', 'Karachi', ARRAY['English','Urdu'], 12, 240, 4.9, true),
('22222222-2222-2222-2222-222222222222', 'Fatima Raza', 'fatima@nestfinder.pk', 'agent', '+923012345678', 'https://images.pexels.com/photos/3760263/pexels-photo-3760263.jpeg?auto=compress&cs=tinysrgb&w=400', 'Fatima specializes in modern apartments and family homes in Lahore''s DHA and Bahria Town communities, known for her honest advice and deep local knowledge.', 'Modern Apartments', 'Lahore', ARRAY['English','Urdu','Punjabi'], 8, 180, 4.8, true),
('33333333-3333-3333-3333-333333333333', 'Bilal Ahmed', 'bilal@nestfinder.pk', 'agent', '+923023456789', 'https://images.pexels.com/photos/1222271/pexels-photo-1222271.jpeg?auto=compress&cs=tinysrgb&w=400', 'A commercial property expert helping businesses find the right space in Islamabad''s F-sectors and business districts.', 'Commercial Properties', 'Islamabad', ARRAY['English','Urdu'], 10, 95, 4.7, true),
('44444444-4444-4444-4444-444444444444', 'Zainab Malik', 'zainab@nestfinder.pk', 'agent', '+923034567890', 'https://images.pexels.com/photos/733872/pexels-photo-733872.jpeg?auto=compress&cs=tinysrgb&w=400', 'Zainab has helped 300+ families find their dream home in Islamabad and Rawalpindi with a focus on family-friendly gated communities.', 'Family Homes & Plots', 'Islamabad', ARRAY['English','Urdu'], 9, 210, 4.9, true)
on conflict (id) do nothing;

-- update the trigger so it works for newly registered auth users (inserts a profile with the new user's id)
create or replace function public.handle_new_user()
returns trigger
language plpgsql
security definer set search_path = public
as $$
begin
  insert into public.profiles (id, name, email, role)
  values (new.id, coalesce(new.raw_user_meta_data->>'name', split_part(new.email,'@',1)), new.email, coalesce(new.raw_user_meta_data->>'role','buyer'))
  on conflict (id) do nothing;
  return new;
end;
$$;
