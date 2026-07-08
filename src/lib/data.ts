import { supabase } from './supabase';
import type { Property, Profile, Review, Inquiry } from './types';

export interface PropertyFilters {
  city?: string;
  type?: string;
  status?: string;
  minPrice?: number;
  maxPrice?: number;
  bedrooms?: number;
  bathrooms?: number;
  furnished?: string;
  search?: string;
  sort?: string;
  limit?: number;
  featuredOnly?: boolean;
}

export async function fetchProperties(filters: PropertyFilters = {}): Promise<Property[]> {
  let q = supabase
    .from('properties')
    .select('*, agent:profiles(*)');

  if (filters.featuredOnly) q = q.eq('is_featured', true);
  if (filters.city) q = q.eq('city', filters.city);
  if (filters.type) q = q.eq('type', filters.type);
  if (filters.status) q = q.eq('status', filters.status);
  if (filters.minPrice != null) q = q.gte('price', filters.minPrice);
  if (filters.maxPrice != null) q = q.lte('price', filters.maxPrice);
  if (filters.bedrooms != null) q = q.gte('bedrooms', filters.bedrooms);
  if (filters.bathrooms != null) q = q.gte('bathrooms', filters.bathrooms);
  if (filters.furnished === 'yes') q = q.eq('furnished', true);
  if (filters.furnished === 'no') q = q.eq('furnished', false);
  if (filters.search) q = q.or(`title.ilike.%${filters.search}%,description.ilike.%${filters.search}%,city.ilike.%${filters.search}%,address.ilike.%${filters.search}%`);

  switch (filters.sort) {
    case 'price-asc': q = q.order('price', { ascending: true }); break;
    case 'price-desc': q = q.order('price', { ascending: false }); break;
    case 'popular': q = q.order('views', { ascending: false }); break;
    default: q = q.order('created_at', { ascending: false });
  }

  const { data, error } = await q.limit(filters.limit ?? 50);
  if (error) {
    console.error('fetchProperties error', error);
    return [];
  }
  return data as unknown as Property[];
}

export async function fetchProperty(id: string): Promise<Property | null> {
  const { data, error } = await supabase
    .from('properties')
    .select('*, agent:profiles(*)')
    .eq('id', id)
    .maybeSingle();
  if (error) {
    console.error('fetchProperty error', error);
    return null;
  }
  // increment views (best-effort, no auth check needed for reads)
  if (data) {
    await supabase.rpc('increment_property_views', { property_id: id }).then(() => undefined, () => undefined);
  }
  return data as unknown as Property;
}

export async function fetchSimilarProperties(property: Property): Promise<Property[]> {
  const { data } = await supabase
    .from('properties')
    .select('*, agent:profiles(*)')
    .neq('id', property.id)
    .or(`type.eq.${property.type},city.eq.${property.city}`)
    .order('is_featured', { ascending: false })
    .limit(4);
  return (data as unknown as Property[]) ?? [];
}

export async function fetchAgents(): Promise<Profile[]> {
  const { data } = await supabase
    .from('profiles')
    .select('*')
    .eq('role', 'agent')
    .order('rating', { ascending: false });
  return (data as Profile[]) ?? [];
}

export async function fetchAgent(id: string): Promise<Profile | null> {
  const { data } = await supabase.from('profiles').select('*').eq('id', id).maybeSingle();
  return data as Profile | null;
}

export async function fetchAgentProperties(agentId: string): Promise<Property[]> {
  const { data } = await supabase
    .from('properties')
    .select('*, agent:profiles(*)')
    .eq('agent_id', agentId)
    .order('created_at', { ascending: false });
  return (data as unknown as Property[]) ?? [];
}

export async function fetchAgentReviews(agentId: string): Promise<Review[]> {
  const { data } = await supabase
    .from('reviews')
    .select('*')
    .eq('agent_id', agentId)
    .order('created_at', { ascending: false });
  return (data as Review[]) ?? [];
}

export async function fetchSavedProperties(userId: string): Promise<string[]> {
  const { data } = await supabase.from('saved_properties').select('property_id').eq('user_id', userId);
  return (data?.map((r) => r.property_id as string)) ?? [];
}

export async function toggleSavedProperty(userId: string, propertyId: string, isSaved: boolean): Promise<boolean> {
  if (isSaved) {
    const { error } = await supabase.from('saved_properties').delete().eq('user_id', userId).eq('property_id', propertyId);
    if (error) return false;
    return false;
  }
  const { error } = await supabase.from('saved_properties').insert({ user_id: userId, property_id: propertyId });
  if (error) return true;
  return false;
}

export async function fetchUserInquiries(userId: string): Promise<Inquiry[]> {
  const { data } = await supabase
    .from('inquiries')
    .select('*, property:properties(*)')
    .eq('user_id', userId)
    .order('created_at', { ascending: false });
  return (data as unknown as Inquiry[]) ?? [];
}

export async function submitInquiry(payload: Omit<Inquiry, 'id' | 'created_at' | 'status'>): Promise<{ error: string | null }> {
  const { error } = await supabase.from('inquiries').insert({ ...payload, status: 'pending' });
  return { error: error?.message ?? null };
}

export async function subscribeNewsletter(email: string): Promise<{ error: string | null }> {
  const { error } = await supabase.from('newsletter').insert({ email });
  return { error: error?.message ?? null };
}

export async function submitReview(payload: { agent_id: string; user_id?: string; user_name: string; rating: number; comment?: string }): Promise<{ error: string | null }> {
  const { error } = await supabase.from('reviews').insert(payload);
  return { error: error?.message ?? null };
}

export async function submitContactMessage(payload: { name: string; email: string; phone?: string; interest?: string; message: string }): Promise<{ error: string | null }> {
  // store contact messages as inquiries with no property
  const { error } = await supabase.from('inquiries').insert({
    name: payload.name,
    email: payload.email,
    phone: payload.phone,
    message: `${payload.interest ? `[Interest: ${payload.interest}] ` : ''}${payload.message}`,
    status: 'pending',
  });
  return { error: error?.message ?? null };
}
