import { useEffect, useMemo, useState } from 'react';
import { useParams, Link, useNavigate } from 'react-router-dom';
import { MapContainer, TileLayer, Popup } from 'react-leaflet';
import { MapPin, BedDouble, Bath, Maximize2, Car, Calendar, Building, Check, Phone, MessageCircle, CalendarCheck, ChevronLeft, ChevronRight, X, ZoomIn, ShieldCheck, Eye, Heart } from 'lucide-react';
import { fetchProperty, fetchSimilarProperties, submitInquiry, fetchSavedProperties, toggleSavedProperty } from '../lib/data';
import { formatPKR, statusLabel, statusColor } from '../lib/types';
import type { Property } from '../lib/types';
import { useAuth } from '../lib/auth';
import PropertyCard from '../components/PropertyCard';
import { Stars } from '../components/Stars';
import Reveal from '../components/Reveal';
import { Pie } from 'react-chartjs-2';
import { Chart as ChartJS, ArcElement, Tooltip, Legend } from 'chart.js';

ChartJS.register(ArcElement, Tooltip, Legend);

export default function PropertyDetail() {
  const { id } = useParams();
  const { profile } = useAuth();
  const navigate = useNavigate();
  const [property, setProperty] = useState<Property | null>(null);
  const [similar, setSimilar] = useState<Property[]>([]);
  const [loading, setLoading] = useState(true);
  const [galleryIdx, setGalleryIdx] = useState(0);
  const [lightbox, setLightbox] = useState(false);
  const [saved, setSaved] = useState(false);

  useEffect(() => {
    setLoading(true);
    setProperty(null);
    (async () => {
      const p = await fetchProperty(id!);
      setProperty(p);
      if (p) setSimilar(await fetchSimilarProperties(p));
      setLoading(false);
      if (profile) {
        const s = await fetchSavedProperties(profile.id);
        setSaved(s.includes(id!));
      }
    })();
    window.scrollTo(0, 0);
  }, [id, profile]);

  const imgs = property?.images?.length ? property.images : ['https://images.pexels.com/photos/323780/pexels-photo-323780.jpeg'];

  if (loading) {
    return (
      <div className="pt-24">
        <div className="container-x py-10">
          <div className="h-[480px] animate-pulse rounded-xl bg-navy-100/60" />
        </div>
      </div>
    );
  }
  if (!property) {
    return (
      <div className="container-x py-32 text-center">
        <h2 className="font-serif text-2xl text-navy-700">Property not found</h2>
        <Link to="/properties" className="btn-gold mt-4 inline-flex">Back to Listings</Link>
      </div>
    );
  }

  const onHeart = async () => {
    if (!profile) { navigate('/login'); return; }
    const next = await toggleSavedProperty(profile.id, property.id, saved);
    setSaved(next);
  };

  return (
    <div className="bg-ivory pt-16 lg:pt-20">
      {/* Gallery */}
      <section className="container-x py-8">
        <div className="mb-3 flex items-center gap-2 text-xs text-coolgray">
          <Link to="/">Home</Link> / <Link to="/properties">Properties</Link> / <span className="text-navy-700">{property.title}</span>
        </div>

        <div className="grid gap-3 lg:grid-cols-[70%_30%]">
          <div className="relative overflow-hidden rounded-xl">
            <img src={imgs[galleryIdx]} alt={property.title} className="h-[360px] w-full object-cover sm:h-[520px]" />
            <div className="absolute inset-0 bg-gradient-to-t from-navy-900/40 to-transparent" />
            <div className="absolute left-4 top-4 flex gap-2">
              <span className={`badge ${statusColor(property.status)}`}>{statusLabel(property.status)}</span>
              {property.is_verified && <span className="badge bg-navy-600 text-white"><ShieldCheck size={12} /> Verified</span>}
            </div>
            <button onClick={onHeart} className={`absolute right-4 top-4 grid h-10 w-10 place-items-center rounded-full backdrop-blur transition ${saved ? 'bg-gold-500 text-white' : 'bg-white/80 text-navy-700 hover:bg-white'}`}>
              <Heart size={18} className={saved ? 'fill-white' : ''} />
            </button>
            <button onClick={() => setLightbox(true)} className="absolute right-4 bottom-4 grid h-10 w-10 place-items-center rounded-full bg-navy-700/80 text-white backdrop-blur hover:bg-navy-700">
              <ZoomIn size={18} />
            </button>
            {imgs.length > 1 && (
              <>
                <button onClick={() => setGalleryIdx((i) => (i - 1 + imgs.length) % imgs.length)} className="absolute left-4 top-1/2 grid h-10 w-10 -translate-y-1/2 place-items-center rounded-full bg-white/80 text-navy-700 backdrop-blur hover:bg-white">
                  <ChevronLeft size={20} />
                </button>
                <button onClick={() => setGalleryIdx((i) => (i + 1) % imgs.length)} className="absolute right-4 top-1/2 grid h-10 w-10 -translate-y-1/2 place-items-center rounded-full bg-white/80 text-navy-700 backdrop-blur hover:bg-white">
                  <ChevronRight size={20} />
                </button>
              </>
            )}
          </div>
          <div className="grid grid-cols-3 gap-3 lg:grid-cols-2">
            {imgs.slice(0, 6).map((src, i) => (
              <button
                key={i}
                onClick={() => setGalleryIdx(i)}
                className={`overflow-hidden rounded-lg border-2 transition ${galleryIdx === i ? 'border-gold-500' : 'border-transparent opacity-80 hover:opacity-100'}`}
              >
                <img src={src} alt="" className="h-24 w-full object-cover sm:h-[125px]" loading="lazy" />
              </button>
            ))}
          </div>
        </div>
      </section>

      <section className="container-x grid gap-8 py-6 lg:grid-cols-[60%_40%]">
        {/* Left */}
        <div className="space-y-8">
          <div>
            <h1 className="font-serif text-3xl font-bold text-navy-700 sm:text-4xl">{property.title}</h1>
            <p className="mt-2 flex items-center gap-1 text-coolgray"><MapPin size={16} className="text-gold-500" /> {property.address || property.city}</p>
            <p className="mt-4 font-mono text-3xl font-bold text-gold-600 sm:text-4xl">{formatPKR(property.price)}</p>
          </div>

          <div className="grid grid-cols-2 gap-4 sm:grid-cols-3">
            {[
              { icon: BedDouble, label: 'Bedrooms', value: property.bedrooms },
              { icon: Bath, label: 'Bathrooms', value: property.bathrooms },
              { icon: Maximize2, label: 'Area', value: `${property.area?.toLocaleString()} sqft` },
              { icon: Car, label: 'Garage', value: property.garage },
              { icon: Calendar, label: 'Year Built', value: property.year_built },
              { icon: Building, label: 'Floors', value: property.floors },
            ].map((s) => (
              <div key={s.label} className="rounded-xl bg-white p-4 text-center shadow-card">
                <s.icon className="mx-auto text-gold-500" size={22} />
                <p className="mt-2 text-lg font-bold text-navy-700">{s.value}</p>
                <p className="text-xs uppercase tracking-wide text-coolgray">{s.label}</p>
              </div>
            ))}
          </div>

          <div>
            <h2 className="font-serif text-2xl text-navy-700">Description</h2>
            <p className="mt-3 whitespace-pre-line leading-relaxed text-coolgray">{property.description}</p>
          </div>

          {property.features && property.features.length > 0 && (
            <div>
              <h2 className="font-serif text-2xl text-navy-700">Features & Amenities</h2>
              <div className="mt-4 grid grid-cols-2 gap-3 sm:grid-cols-3">
                {property.features.map((f) => (
                  <div key={f} className="flex items-center gap-2 text-sm text-charcoal">
                    <span className="grid h-7 w-7 place-items-center rounded-full bg-gold-100 text-gold-600"><Check size={14} /></span>
                    {f}
                  </div>
                ))}
              </div>
            </div>
          )}

          {property.lat && property.lng && (
            <div>
              <h2 className="font-serif text-2xl text-navy-700">Location</h2>
              <div className="mt-4 h-72 overflow-hidden rounded-xl shadow-card">
                <MapContainer center={[property.lat, property.lng]} zoom={13} className="h-full w-full">
                  <TileLayer url="https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png" attribution="&copy; OpenStreetMap contributors" />
                  <Popup position={[property.lat, property.lng]}>
                    <div className="w-40">
                      <p className="font-semibold text-navy-700">{property.title}</p>
                      <p className="text-xs text-coolgray">{property.city}</p>
                    </div>
                  </Popup>
                </MapContainer>
              </div>
            </div>
          )}
        </div>

        {/* Right sticky */}
        <div className="space-y-6">
          <div className="lg:sticky lg:top-24">
            {property.agent && (
              <div className="rounded-xl bg-white p-6 shadow-card">
                <div className="flex items-center gap-4">
                  <img src={property.agent.avatar_url} alt={property.agent.name} className="h-16 w-16 rounded-full object-cover ring-2 ring-gold-400" />
                  <div>
                    <h3 className="font-serif text-lg text-navy-700">{property.agent.name}</h3>
                    <p className="text-xs text-coolgray">{property.agent.specialization}</p>
                    <div className="mt-1 flex items-center gap-1">
                      <Stars rating={property.agent.rating ?? 0} size={12} />
                      <span className="text-xs text-coolgray">({property.agent.rating?.toFixed(1)})</span>
                    </div>
                  </div>
                </div>
                <div className="mt-4 grid grid-cols-2 gap-3">
                  <a href={`tel:${property.agent.phone}`} className="btn-navy text-xs"><Phone size={14} /> Call</a>
                  <a href={`https://wa.me/${(property.agent.phone || '').replace(/[^0-9]/g, '')}`} className="btn-outline text-xs"><MessageCircle size={14} /> WhatsApp</a>
                </div>
              </div>
            )}

            <InquiryForm propertyId={property.id} agentId={property.agent_id} />

            <MortgageCalculator price={property.price} />

            <div className="rounded-xl bg-navy-700 p-6 text-center text-white">
              <Eye className="mx-auto text-gold-400" size={24} />
              <p className="mt-2 text-2xl font-bold">{property.views ?? 0}</p>
              <p className="text-xs text-white/70">Total Views</p>
            </div>
          </div>
        </div>
      </section>

      {similar.length > 0 && (
        <section className="container-x py-12">
          <h2 className="section-title text-center">Similar Properties</h2>
          <div className="mt-8 grid gap-6 sm:grid-cols-2 lg:grid-cols-4">
            {similar.map((p, i) => <Reveal key={p.id} delay={i * 80}><PropertyCard property={p} /></Reveal>)}
          </div>
        </section>
      )}

      {lightbox && (
        <div className="fixed inset-0 z-[60] flex items-center justify-center bg-navy-900/95 p-4" onClick={() => setLightbox(false)}>
          <button className="absolute right-4 top-4 text-white/80 hover:text-white"><X /></button>
          <img src={imgs[galleryIdx]} alt="" className="max-h-[85vh] max-w-[90vw] rounded-lg" onClick={(e) => e.stopPropagation()} />
        </div>
      )}
    </div>
  );
}

function InquiryForm({ propertyId, agentId }: { propertyId: string; agentId?: string }) {
  const { profile } = useAuth();
  const [form, setForm] = useState({ name: profile?.name || '', email: profile?.email || '', phone: '', visit_date: '', message: '' });
  const [state, setState] = useState<{ loading: boolean; done: boolean; error: string | null }>({ loading: false, done: false, error: null });

  const submit = async (e: React.FormEvent) => {
    e.preventDefault();
    setState({ loading: true, done: false, error: null });
    const { error } = await submitInquiry({
      property_id: propertyId,
      agent_id: agentId,
      user_id: profile?.id,
      name: form.name,
      email: form.email,
      phone: form.phone,
      message: form.message,
      visit_date: form.visit_date || undefined,
    });
    if (error) setState({ loading: false, done: false, error });
    else setState({ loading: false, done: true, error: null });
  };

  if (state.done) {
    return (
      <div className="rounded-xl bg-white p-6 text-center shadow-card">
        <CalendarCheck className="mx-auto text-gold-500" size={32} />
        <h3 className="mt-3 font-serif text-xl text-navy-700">Request Sent!</h3>
        <p className="mt-2 text-sm text-coolgray">The agent will contact you shortly.</p>
        <button onClick={() => setState({ loading: false, done: false, error: null })} className="btn-outline mt-4 text-xs">Send Another</button>
      </div>
    );
  }

  return (
    <form onSubmit={submit} className="mt-6 rounded-xl bg-white p-6 shadow-card">
      <h3 className="font-serif text-xl text-navy-700">Schedule a Viewing</h3>
      <div className="mt-4 space-y-3">
        <input required value={form.name} onChange={(e) => setForm({ ...form, name: e.target.value })} placeholder="Your Name" className="input" />
        <input required type="email" value={form.email} onChange={(e) => setForm({ ...form, email: e.target.value })} placeholder="Email Address" className="input" />
        <input value={form.phone} onChange={(e) => setForm({ ...form, phone: e.target.value })} placeholder="Phone Number" className="input" />
        <input type="date" value={form.visit_date} onChange={(e) => setForm({ ...form, visit_date: e.target.value })} className="input" />
        <textarea value={form.message} onChange={(e) => setForm({ ...form, message: e.target.value })} placeholder="Your message..." rows={3} className="input resize-none" />
      </div>
      {state.error && <p className="mt-2 text-xs text-red-600">{state.error}</p>}
      <button type="submit" disabled={state.loading} className="btn-gold mt-4 w-full">
        <CalendarCheck size={16} /> {state.loading ? 'Sending...' : 'Schedule Viewing'}
      </button>
    </form>
  );
}

function MortgageCalculator({ price }: { price: number }) {
  const [downPct, setDownPct] = useState(20);
  const [rate, setRate] = useState(13);
  const [term, setTerm] = useState(20);

  const monthly = useMemo(() => {
    const principal = price * (1 - downPct / 100);
    const r = rate / 100 / 12;
    const n = term * 12;
    if (r === 0) return principal / n;
    return (principal * r) / (1 - Math.pow(1 + r, -n));
  }, [price, downPct, rate, term]);

  const totalInterest = monthly * term * 12 - price * (1 - downPct / 100);
  const totalAmount = monthly * term * 12;

  return (
    <div className="mt-6 rounded-xl bg-white p-6 shadow-card">
      <h3 className="font-serif text-xl text-navy-700">Mortgage Calculator</h3>
      <div className="mt-4 space-y-4">
        <div className="text-center">
          <p className="text-xs uppercase text-coolgray">Monthly Payment</p>
          <p className="font-mono text-3xl font-bold text-gold-600">{formatPKR(Math.round(monthly))}</p>
        </div>
        <Slider label="Down Payment" value={downPct} min={0} max={90} step={5} suffix="%" onChange={setDownPct} />
        <Slider label="Interest Rate" value={rate} min={1} max={25} step={0.5} suffix="%" onChange={setRate} />
        <Slider label="Loan Term" value={term} min={5} max={30} step={1} suffix=" yrs" onChange={setTerm} />
        <div className="grid grid-cols-2 gap-3">
          <div className="rounded-lg bg-ivory p-3 text-center">
            <p className="text-xs text-coolgray">Total Interest</p>
            <p className="text-sm font-semibold text-charcoal">{formatPKR(Math.round(totalInterest))}</p>
          </div>
          <div className="rounded-lg bg-ivory p-3 text-center">
            <p className="text-xs text-coolgray">Total Amount</p>
            <p className="text-sm font-semibold text-charcoal">{formatPKR(Math.round(totalAmount))}</p>
          </div>
        </div>
        <Pie
          data={{
            labels: ['Principal', 'Interest'],
            datasets: [{
              data: [Math.round(price * (1 - downPct / 100)), Math.round(totalInterest)],
              backgroundColor: ['#1B3A5C', '#C9A84C'],
              borderWidth: 0,
            }],
          }}
          options={{ plugins: { legend: { position: 'bottom' } }, cutout: '60%' }}
        />
      </div>
    </div>
  );
}

function Slider({ label, value, min, max, step, suffix, onChange }: { label: string; value: number; min: number; max: number; step: number; suffix: string; onChange: (v: number) => void }) {
  return (
    <div>
      <div className="mb-1 flex items-center justify-between">
        <span className="text-xs text-coolgray">{label}</span>
        <span className="text-sm font-semibold text-navy-700">{value}{suffix}</span>
      </div>
      <input type="range" min={min} max={max} step={step} value={value} onChange={(e) => onChange(Number(e.target.value))} className="w-full accent-gold-500" />
    </div>
  );
}
