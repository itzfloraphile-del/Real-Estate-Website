export type PropertyStatus = 'sale' | 'rent' | 'sold';
export type PropertyType = 'house' | 'apartment' | 'villa' | 'plot' | 'commercial';
export type UserRole = 'buyer' | 'agent' | 'admin';

export interface Profile {
  id: string;
  name: string;
  email: string;
  phone?: string;
  role: UserRole;
  avatar_url?: string;
  bio?: string;
  specialization?: string;
  city?: string;
  languages?: string[];
  years_experience?: number;
  properties_sold?: number;
  rating?: number;
  verified?: boolean;
  created_at?: string;
}

export interface Property {
  id: string;
  title: string;
  description?: string;
  price: number;
  status: PropertyStatus;
  type: PropertyType;
  city: string;
  address?: string;
  lat?: number;
  lng?: number;
  bedrooms: number;
  bathrooms: number;
  area?: number;
  garage?: number;
  year_built?: number;
  floors?: number;
  furnished?: boolean;
  features?: string[];
  images?: string[];
  agent_id?: string;
  agent?: Profile;
  views?: number;
  is_verified?: boolean;
  is_featured?: boolean;
  is_new?: boolean;
  created_at?: string;
}

export interface Review {
  id: string;
  agent_id: string;
  user_id?: string;
  user_name: string;
  rating: number;
  comment?: string;
  created_at?: string;
}

export interface Inquiry {
  id: string;
  property_id: string;
  user_id?: string;
  agent_id?: string;
  name: string;
  email: string;
  phone?: string;
  message?: string;
  visit_date?: string;
  status: 'pending' | 'replied' | 'closed';
  created_at?: string;
  property?: Property;
}

export const CITIES = ['Islamabad', 'Lahore', 'Karachi', 'Rawalpindi'];
export const PROPERTY_TYPES: { value: PropertyType; label: string }[] = [
  { value: 'house', label: 'House' },
  { value: 'apartment', label: 'Apartment' },
  { value: 'villa', label: 'Villa' },
  { value: 'plot', label: 'Plot' },
  { value: 'commercial', label: 'Commercial' },
];
export const PRICE_BANDS = [5000000, 10000000, 25000000, 50000000, 100000000, 150000000];

export function formatPKR(value: number): string {
  if (value >= 10000000) return `Rs ${(value / 10000000).toFixed(2)} Cr`;
  if (value >= 100000) return `Rs ${(value / 100000).toFixed(value % 100000 === 0 ? 0 : 1)} Lac`;
  return `Rs ${value.toLocaleString('en-PK')}`;
}

export function statusLabel(s: PropertyStatus): string {
  return s === 'sale' ? 'For Sale' : s === 'rent' ? 'For Rent' : 'Sold';
}

export function statusColor(s: PropertyStatus): string {
  return s === 'sale' ? 'bg-green-100 text-green-800' : s === 'rent' ? 'bg-blue-100 text-blue-800' : 'bg-charcoal text-white';
}
