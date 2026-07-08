import { useEffect, useMemo, useState } from 'react';
import { useSearchParams } from 'react-router-dom';
import { MapContainer, TileLayer, Popup } from 'react-leaflet';
import L from 'leaflet';
import { LayoutGrid, List, Map as MapIcon, SlidersHorizontal, X, Search, MapPin, BedDouble, Bath, Maximize2 } from 'lucide-react';
import PropertyCard from '../components/PropertyCard';
import { PropertyCardSkeleton } from '../components/Skeleton';
import Reveal from '../components/Reveal';
import { fetchProperties, type PropertyFilters } from '../lib/data';
import { formatPKR, statusLabel, statusColor, CITIES, PROPERTY_TYPES } from '../lib/types';
import type { Property } from '../lib/types';

delete (L.Icon.Default.prototype as any)._getIconUrl;
L.Icon.Default.mergeOptions({
  iconRetinaUrl: 'https://unpkg.com/leaflet@1.9.4/dist/images/marker-icon-2x.png',
  iconUrl: 'https://unpkg.com/leaflet@1.9.4/dist/images/marker-icon.png',
  shadowUrl: 'https://unpkg.com/leaflet@1.9.4/dist/images/marker-shadow.png',
});

const SORTS = [
  { v: 'newest', l: 'Newest' },
  { v: 'price-asc', l: 'Price: Low to High' },
  { v: 'price-desc', l: 'Price: High to Low' },
  { v: 'popular', l: 'Most Popular' },
];

export default function Properties() {
  const [params, setParams] = useSearchParams();
  const [properties, setProperties] = useState<Property[] | null>(null);
  const [view, setView] = useState<'grid' | 'list' | 'map'>('grid');
  const [filtersOpen, setFiltersOpen] = useState(false);

  const [filters, setFilters] = useState<PropertyFilters>({
    city: params.get('city') || '',
    type: params.get('type') || '',
    status: params.get('status') || '',
    minPrice: params.get('minPrice') ? Number(params.get('minPrice')) : undefined,
    maxPrice: params.get('maxPrice') ? Number(params.get('maxPrice')) : undefined,
    search: params.get('search') || '',
    sort: params.get('sort') || 'newest',
  });

  const load = useMemo(() => () => {
    setProperties(null);
    fetchProperties(filters).then(setProperties);
  }, [filters]);

  useEffect(() => {
    load();
    const next = new URLSearchParams();
    Object.entries(filters).forEach(([k, v]) => { if (v) next.set(k, String(v)); });
    setParams(next, { replace: true });
  }, [filters, load, setParams]);

  const setF = (patch: Partial<PropertyFilters>) => setFilters((f) => ({ ...f, ...patch }));
  const clear = () => setFilters({ sort: 'newest', status: '', city: '', type: '', minPrice: undefined, maxPrice: undefined, search: '', bedrooms: undefined, bathrooms: undefined, furnished: '' });

  const count = properties?.length ?? 0;

  return (
    <div className="bg-ivory pt-16 lg:pt-20">
      <header className="bg-navy-700 py-12 text-center text-white">
        <h1 className="font-serif text-3xl font-bold sm:text-4xl">Browse Properties</h1>
        <p className="mt-2 text-white/80">Find your next home from our verified listings</p>
      </header>

      <div className="container-x py-10">
        <div className="flex flex-col gap-6 lg:flex-row">
          {/* Sidebar filters */}
          <aside className={`lg:w-72 lg:shrink-0 ${filtersOpen ? 'fixed inset-0 z-40 overflow-y-auto bg-white p-6' : 'hidden lg:block'}`}>
            {filtersOpen && (
              <div className="mb-4 flex items-center justify-between lg:hidden">
                <h2 className="font-serif text-xl text-navy-700">Filters</h2>
                <button onClick={() => setFiltersOpen(false)}><X /></button>
              </div>
            )}
            <div className="lg:sticky lg:top-24">
              <div className="rounded-xl bg-white p-5 shadow-card">
                <div className="mb-4 flex items-center justify-between">
                  <h3 className="font-serif text-lg text-navy-700">Filters</h3>
                  <button onClick={clear} className="text-xs text-gold-600 hover:underline">Clear All</button>
                </div>
                <div className="space-y-4">
                  <Field label="Search">
                    <div className="relative">
                      <Search size={15} className="absolute left-3 top-1/2 -translate-y-1/2 text-coolgray" />
                      <input
                        value={filters.search || ''}
                        onChange={(e) => setF({ search: e.target.value })}
                        placeholder="Keyword, area..."
                        className="input pl-9"
                      />
                    </div>
                  </Field>
                  <Field label="City">
                    <Select value={filters.city || ''} onChange={(v) => setF({ city: v })} placeholder="All Cities" options={CITIES.map((c) => ({ value: c, label: c }))} />
                  </Field>
                  <Field label="Property Type">
                    <Select value={filters.type || ''} onChange={(v) => setF({ type: v })} placeholder="All Types" options={PROPERTY_TYPES.map((p) => ({ value: p.value, label: p.label }))} />
                  </Field>
                  <Field label="Status">
                    <Select value={filters.status || ''} onChange={(v) => setF({ status: v })} placeholder="Any" options={[{ value: 'sale', label: 'For Sale' }, { value: 'rent', label: 'For Rent' }, { value: 'sold', label: 'Sold' }]} />
                  </Field>
                  <div className="grid grid-cols-2 gap-3">
                    <Field label="Min Price">
                      <NumberInput value={filters.minPrice} onChange={(v) => setF({ minPrice: v })} placeholder="0" />
                    </Field>
                    <Field label="Max Price">
                      <NumberInput value={filters.maxPrice} onChange={(v) => setF({ maxPrice: v })} placeholder="∞" />
                    </Field>
                  </div>
                  <div className="grid grid-cols-2 gap-3">
                    <Field label="Min Beds">
                      <NumberInput value={filters.bedrooms} onChange={(v) => setF({ bedrooms: v })} placeholder="0" />
                    </Field>
                    <Field label="Min Baths">
                      <NumberInput value={filters.bathrooms} onChange={(v) => setF({ bathrooms: v })} placeholder="0" />
                    </Field>
                  </div>
                  <Field label="Furnished">
                    <div className="grid grid-cols-3 gap-2">
                      {['yes', 'no', ''].map((f) => (
                        <button
                          key={f}
                          onClick={() => setF({ furnished: f })}
                          className={`rounded-md border py-2 text-xs font-medium transition ${filters.furnished === f ? 'border-navy-600 bg-navy-600 text-white' : 'border-navy-100 text-charcoal hover:bg-bluegray'}`}
                        >
                          {f === 'yes' ? 'Yes' : f === 'no' ? 'No' : 'Any'}
                        </button>
                      ))}
                    </div>
                  </Field>
                </div>
              </div>
            </div>
          </aside>

          {/* Results */}
          <div className="flex-1">
            <div className="mb-5 flex flex-wrap items-center justify-between gap-3 rounded-xl bg-white p-4 shadow-card">
              <p className="text-sm text-coolgray"><span className="font-semibold text-navy-700">{count}</span> properties found</p>
              <div className="flex items-center gap-2">
                <button onClick={() => setFiltersOpen(true)} className="btn-outline !px-3 !py-2 text-xs lg:hidden">
                  <SlidersHorizontal size={14} /> Filters
                </button>
                <select
                  value={filters.sort}
                  onChange={(e) => setF({ sort: e.target.value })}
                  className="input !w-auto !py-2 text-xs"
                >
                  {SORTS.map((s) => <option key={s.v} value={s.v}>{s.l}</option>)}
                </select>
                <div className="flex overflow-hidden rounded-md border border-navy-100">
                  {([['grid', LayoutGrid], ['list', List], ['map', MapIcon]] as const).map(([v, Icon]) => (
                    <button
                      key={v}
                      onClick={() => setView(v)}
                      aria-label={v}
                      className={`grid h-9 w-9 place-items-center transition ${view === v ? 'bg-navy-600 text-white' : 'bg-white text-charcoal hover:bg-bluegray'}`}
                    >
                      <Icon size={16} />
                    </button>
                  ))}
                </div>
              </div>
            </div>

            {!properties ? (
              <div className="grid gap-6 sm:grid-cols-2 xl:grid-cols-3">
                {Array.from({ length: 6 }).map((_, i) => <PropertyCardSkeleton key={i} />)}
              </div>
            ) : properties.length === 0 ? (
              <EmptyState onClear={clear} />
            ) : view === 'grid' ? (
              <div className="grid gap-6 sm:grid-cols-2 xl:grid-cols-3">
                {properties.map((p, i) => <Reveal key={p.id} delay={(i % 3) * 80}><PropertyCard property={p} index={i} /></Reveal>)}
              </div>
            ) : view === 'list' ? (
              <div className="space-y-4">
                {properties.map((p) => <ListItem key={p.id} property={p} />)}
              </div>
            ) : (
              <MapView properties={properties} />
            )}
          </div>
        </div>
      </div>
    </div>
  );
}

function Field({ label, children }: { label: string; children: React.ReactNode }) {
  return (
    <label className="block">
      <span className="label">{label}</span>
      {children}
    </label>
  );
}

function Select({ value, onChange, options, placeholder }: { value: string; onChange: (v: string) => void; options: { value: string; label: string }[]; placeholder: string }) {
  return (
    <select value={value} onChange={(e) => onChange(e.target.value)} className="input cursor-pointer appearance-none bg-white">
      <option value="">{placeholder}</option>
      {options.map((o) => <option key={o.value} value={o.value}>{o.label}</option>)}
    </select>
  );
}

function NumberInput({ value, onChange, placeholder }: { value?: number; onChange: (v: number | undefined) => void; placeholder?: string }) {
  return (
    <input
      type="number"
      value={value ?? ''}
      onChange={(e) => onChange(e.target.value ? Number(e.target.value) : undefined)}
      placeholder={placeholder}
      className="input"
    />
  );
}

function ListItem({ property }: { property: Property }) {
  const img = property.images?.[0] || 'https://images.pexels.com/photos/323780/pexels-photo-323780.jpeg?auto=compress&cs=tinysrgb&w=800';
  return (
    <a href={`/properties/${property.id}`} className="card-3d flex overflow-hidden rounded-xl bg-white shadow-card">
      <div className="relative h-44 w-56 shrink-0 sm:w-72">
        <img src={img} alt={property.title} loading="lazy" className="h-full w-full object-cover" />
        <span className={`badge absolute left-3 top-3 ${statusColor(property.status)}`}>{statusLabel(property.status)}</span>
      </div>
      <div className="flex flex-1 flex-col p-5">
        <h3 className="font-serif text-lg text-navy-700">{property.title}</h3>
        <p className="mt-1 flex items-center gap-1 text-xs text-coolgray"><MapPin size={12} /> {property.address || property.city}</p>
        <div className="mt-3 flex flex-wrap gap-4 text-sm text-charcoal">
          <span className="flex items-center gap-1"><BedDouble size={14} className="text-gold-500" /> {property.bedrooms} Beds</span>
          <span className="flex items-center gap-1"><Bath size={14} className="text-gold-500" /> {property.bathrooms} Baths</span>
          <span className="flex items-center gap-1"><Maximize2 size={14} className="text-gold-500" /> {property.area?.toLocaleString()} sqft</span>
        </div>
        <p className="mt-auto pt-3 font-mono text-2xl font-bold text-gold-600">{formatPKR(property.price)}</p>
      </div>
    </a>
  );
}

function MapView({ properties }: { properties: Property[] }) {
  const center: [number, number] = properties[0]?.lat ? [properties[0].lat, properties[0].lng!] : [33.6844, 73.0479];
  return (
    <div className="h-[600px] overflow-hidden rounded-xl shadow-card">
      <MapContainer center={center} zoom={6} className="h-full w-full">
        <TileLayer url="https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png" attribution="&copy; OpenStreetMap contributors" />
        {properties.filter((p) => p.lat && p.lng).map((p) => (
          <Popup key={p.id} position={[p.lat!, p.lng!]}>
            <div className="w-48">
              <img src={p.images?.[0]} alt={p.title} className="h-24 w-full rounded" />
              <p className="mt-2 font-semibold text-navy-700">{p.title}</p>
              <p className="text-xs text-coolgray">{p.city}</p>
              <p className="mt-1 font-mono font-bold text-gold-600">{formatPKR(p.price)}</p>
              <a href={`/properties/${p.id}`} className="mt-2 block text-center text-xs text-gold-600 underline">View Details</a>
            </div>
          </Popup>
        ))}
      </MapContainer>
    </div>
  );
}

function EmptyState({ onClear }: { onClear: () => void }) {
  return (
    <div className="rounded-xl bg-white py-16 text-center shadow-card">
      <MapIcon className="mx-auto text-navy-200" size={48} />
      <h3 className="mt-4 font-serif text-xl text-navy-700">No properties found</h3>
      <p className="mt-2 text-sm text-coolgray">Try adjusting your filters to see more results.</p>
      <button onClick={onClear} className="btn-outline mt-4">Clear Filters</button>
    </div>
  );
}
