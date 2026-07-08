import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { Phone, MessageCircle, Mail, Search, BadgeCheck } from 'lucide-react';
import { fetchAgents } from '../lib/data';
import type { Profile } from '../lib/types';
import { CITIES } from '../lib/types';
import { Stars } from '../components/Stars';
import Reveal from '../components/Reveal';

export default function Agents() {
  const [agents, setAgents] = useState<Profile[] | null>(null);
  const [search, setSearch] = useState('');
  const [city, setCity] = useState('');

  useEffect(() => { fetchAgents().then(setAgents); }, []);

  const filtered = (agents ?? []).filter((a) =>
    (a.name.toLowerCase().includes(search.toLowerCase()) || a.specialization?.toLowerCase().includes(search.toLowerCase())) &&
    (!city || a.city === city)
  );

  return (
    <div className="bg-ivory pt-16 lg:pt-20">
      <header className="relative overflow-hidden bg-navy-700 py-16 text-center text-white">
        <div className="absolute inset-0 bg-[radial-gradient(circle_at_50%_0%,rgba(201,168,76,0.2),transparent_60%)]" />
        <div className="container-x relative">
          <h1 className="font-serif text-3xl font-bold sm:text-4xl">Meet Our Expert Agents</h1>
          <p className="mt-2 text-white/80">Verified professionals dedicated to finding your perfect property</p>
          <div className="mx-auto mt-6 flex max-w-lg flex-col gap-3 sm:flex-row">
            <div className="relative flex-1">
              <Search size={16} className="absolute left-3 top-1/2 -translate-y-1/2 text-coolgray" />
              <input value={search} onChange={(e) => setSearch(e.target.value)} placeholder="Search by name or specialization" className="input pl-9" />
            </div>
            <select value={city} onChange={(e) => setCity(e.target.value)} className="input !w-auto sm:w-48">
              <option value="">All Cities</option>
              {CITIES.map((c) => <option key={c} value={c}>{c}</option>)}
            </select>
          </div>
        </div>
      </header>

      <div className="container-x py-12">
        {!agents ? (
          <div className="grid gap-6 sm:grid-cols-2 lg:grid-cols-4">
            {Array.from({ length: 4 }).map((_, i) => <div key={i} className="h-80 animate-pulse rounded-xl bg-navy-100/60" />)}
          </div>
        ) : filtered.length === 0 ? (
          <p className="py-20 text-center text-coolgray">No agents match your search.</p>
        ) : (
          <div className="grid gap-6 sm:grid-cols-2 lg:grid-cols-4">
            {filtered.map((a, i) => (
              <Reveal key={a.id} delay={i * 80}>
                <div className="card-3d overflow-hidden rounded-xl bg-white shadow-card">
                  <div className="relative h-40 bg-gradient-to-br from-navy-600 to-navy-800">
                    <img src={a.avatar_url} alt={a.name} className="absolute inset-0 h-full w-full object-cover opacity-90" />
                  </div>
                  <div className="-mt-10 px-5 pb-5">
                    <div className="relative inline-block">
                      <img src={a.avatar_url} alt={a.name} className="h-20 w-20 rounded-full object-cover ring-4 ring-white" />
                      {a.verified && (
                        <span className="absolute -bottom-1 -right-1 grid h-7 w-7 place-items-center rounded-full bg-gold-500 text-white ring-2 ring-white">
                          <BadgeCheck size={14} />
                        </span>
                      )}
                    </div>
                    <h3 className="mt-3 font-serif text-lg text-navy-700">{a.name}</h3>
                    <p className="text-xs text-gold-600">{a.specialization}</p>
                    <div className="mt-2 flex items-center gap-1">
                      <Stars rating={a.rating ?? 0} size={12} />
                      <span className="text-xs text-coolgray">({a.rating?.toFixed(1)})</span>
                    </div>
                    <div className="mt-3 flex items-center gap-3 text-xs text-coolgray">
                      <span>{a.properties_sold}+ sold</span>
                      <span>•</span>
                      <span>{a.years_experience} yrs exp</span>
                    </div>
                    <div className="mt-4 grid grid-cols-3 gap-2">
                      <a href={`tel:${a.phone}`} className="grid place-items-center rounded-md bg-navy-50 py-2 text-navy-700 transition hover:bg-navy-100" aria-label="Call"><Phone size={15} /></a>
                      <a href={`https://wa.me/${(a.phone || '').replace(/[^0-9]/g, '')}`} className="grid place-items-center rounded-md bg-green-50 py-2 text-green-600 transition hover:bg-green-100" aria-label="WhatsApp"><MessageCircle size={15} /></a>
                      <a href={`mailto:${a.email}`} className="grid place-items-center rounded-md bg-blue-50 py-2 text-navy-700 transition hover:bg-blue-100" aria-label="Email"><Mail size={15} /></a>
                    </div>
                    <Link to={`/agents/${a.id}`} className="mt-3 block w-full rounded-md border border-navy-200 py-2 text-center text-xs font-semibold uppercase text-navy-700 transition hover:bg-navy-700 hover:text-white">
                      View Profile
                    </Link>
                  </div>
                </div>
              </Reveal>
            ))}
          </div>
        )}
      </div>
    </div>
  );
}
