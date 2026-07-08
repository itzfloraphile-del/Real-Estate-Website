import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import {
  ShieldCheck,
  BadgeDollarSign,
  Headphones,
  Search as SearchIcon,
  CalendarCheck,
  Home as HomeIcon,
  Quote,
  Send,
} from 'lucide-react';
import SearchBar from '../components/SearchBar';
import PropertyCard from '../components/PropertyCard';
import { PropertyCardSkeleton } from '../components/Skeleton';
import Reveal from '../components/Reveal';
import { Stars } from '../components/Stars';
import { useCountUp, useInView } from '../lib/hooks';
import { fetchProperties, fetchAgents, subscribeNewsletter } from '../lib/data';
import type { Property, Profile } from '../lib/types';

const HERO_BG = 'https://images.pexels.com/photos/106399/pexels-photo-106399.jpeg?auto=compress&cs=tinysrgb&w=1600';

export default function Home() {
  const [featured, setFeatured] = useState<Property[] | null>(null);
  const [filter, setFilter] = useState('all');
  const [agents, setAgents] = useState<Profile[]>([]);
  const [newsletter, setNewsletter] = useState<{ done: boolean; error: string | null }>({ done: false, error: null });
  const [email, setEmail] = useState('');

  useEffect(() => {
    fetchProperties({ featuredOnly: true, limit: 12 }).then(setFeatured);
    fetchAgents().then(setAgents);
  }, []);

  const visible = featured
    ? featured.filter((p) => filter === 'all' || (filter === 'new' ? p.is_new : p.status === filter))
    : null;

  const subscribe = async (e: React.FormEvent) => {
    e.preventDefault();
    const { error } = await subscribeNewsletter(email);
    if (error) setNewsletter({ done: false, error: error.includes('duplicate') ? 'You are already subscribed.' : error });
    else { setNewsletter({ done: true, error: null }); setEmail(''); }
  };

  return (
    <div>
      <Hero/>

      <section className="container-x py-20" id="featured">
        <div className="text-center">
          <p className="text-sm font-semibold uppercase tracking-widest text-gold-600">Handpicked For You</p>
          <h2 className="section-title mt-2">Featured Properties</h2>
          <p className="section-sub mx-auto max-w-xl">Explore our curated selection of premium homes, verified listings, and the most sought-after addresses.</p>
        </div>

        <Reveal className="mt-8 flex justify-center">
          <div className="inline-flex flex-wrap justify-center gap-2 rounded-full bg-white p-1.5 shadow-card">
            {[
              { v: 'all', l: 'All' },
              { v: 'sale', l: 'For Sale' },
              { v: 'rent', l: 'For Rent' },
              { v: 'new', l: 'New' },
            ].map((t) => (
              <button
                key={t.v}
                onClick={() => setFilter(t.v)}
                className={`rounded-full px-5 py-2 text-sm font-medium transition ${filter === t.v ? 'bg-navy-600 text-white' : 'text-charcoal hover:bg-bluegray'}`}
              >
                {t.l}
              </button>
            ))}
          </div>
        </Reveal>

        <div className="mt-10 grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
          {!visible
            ? Array.from({ length: 6 }).map((_, i) => <PropertyCardSkeleton key={i} />)
            : visible.slice(0, 6).map((p, i) => (
                <Reveal key={p.id} delay={i * 80}>
                  <PropertyCard property={p} index={i} />
                </Reveal>
              ))}
        </div>
        {visible && visible.length === 0 && (
          <p className="mt-10 text-center text-coolgray">No properties match this filter. Check back soon.</p>
        )}
        <div className="mt-12 text-center">
          <Link to="/properties" className="btn-outline">View All Properties</Link>
        </div>
      </section>

      <WhyChooseUs/>
      <StatsBar/>
      <HowItWorks/>
      <Agents agents={agents}/>
      <Testimonials/>
      <Newsletter email={email} setEmail={setEmail} subscribe={subscribe} state={newsletter}/>
    </div>
  );
}

function Hero() {
  const [offset, setOffset] = useState(0);
  useEffect(() => {
    const onScroll = () => setOffset(window.scrollY);
    window.addEventListener('scroll', onScroll, { passive: true });
    return () => window.removeEventListener('scroll', onScroll);
  }, []);

  return (
    <section className="relative flex min-h-screen items-center justify-center overflow-hidden">
      <div
        className="absolute inset-0 bg-cover bg-center"
        style={{ transform: `translate3d(0, ${offset * 0.4}px, 0) scale(1.1)`, backgroundImage: `url(${HERO_BG})` }}
      />
      <div className="absolute inset-0 bg-gradient-to-br from-navy-900/85 via-navy-800/70 to-navy-900/85" />
      <div className="absolute inset-0 animate-gradient-shift" style={{ background: 'radial-gradient(ellipse at center, transparent 0%, rgba(11,23,38,0.4) 100%)', backgroundSize: '200% 200%' }} />

      <div className="container-x relative z-10 pb-12 pt-28 text-center">
        <p className="animate-fade-up text-sm font-semibold uppercase tracking-[0.3em] text-gold-400" style={{ animationDelay: '0.1s', animationFillMode: 'forwards' }}>Pakistan's #1 Property Portal</p>
        <h1 className="mt-4 font-serif text-4xl font-bold leading-tight text-white sm:text-5xl lg:text-7xl" style={{ animation: 'fadeUp 0.9s ease-out 0.25s forwards', opacity: 0 }}>
          Find Your <span className="text-gold-400">Dream Home</span>
        </h1>
        <p className="mx-auto mt-5 max-w-2xl text-base text-white/90 sm:text-lg" style={{ animation: 'fadeUp 0.9s ease-out 0.45s forwards', opacity: 0 }}>
          Thousands of premium properties across Pakistan's finest cities. Verified listings, expert agents, and a seamless home-buying experience.
        </p>
        <div className="mx-auto mt-10 max-w-4xl" style={{ animation: 'fadeUp 0.9s ease-out 0.65s forwards', opacity: 0 }}>
          <SearchBar/>
        </div>
        <div className="mt-10 flex flex-wrap items-center justify-center gap-4 text-sm text-white/80">
          {['12,000+ Listings', '500+ Expert Agents', '8,500+ Happy Clients'].map((s) => (
            <span key={s} className="flex items-center gap-2 rounded-full border border-white/20 bg-white/5 px-4 py-2 backdrop-blur">
              <ShieldCheck size={14} className="text-gold-400" /> {s}
            </span>
          ))}
        </div>
      </div>

      <a href="#featured" className="absolute bottom-6 left-1/2 -translate-x-1/2 text-white/70 animate-float">
        <div className="grid h-10 w-6 place-items-start rounded-full border-2 border-white/40 p-1.5">
          <div className="h-2 w-1 animate-bounce rounded-full bg-gold-400" />
        </div>
      </a>
    </section>
  );
}

function WhyChooseUs() {
  const items = [
    { icon: ShieldCheck, title: 'Trusted Agents', desc: 'Every agent is verified, rated, and reviewed by real clients.' },
    { icon: BadgeCheck, title: 'Verified Listings', desc: 'All properties are checked for authenticity and legal clarity.' },
    { icon: BadgeDollarSign, title: 'Best Price Guarantee', desc: 'Transparent pricing with no hidden fees — find your perfect match.' },
    { icon: Headphones, title: '24/7 Support', desc: 'Our team is available around the clock for any questions.' },
  ];
  return (
    <section className="bg-white py-20">
      <div className="container-x">
        <div className="text-center">
          <p className="text-sm font-semibold uppercase tracking-widest text-gold-600">Why NestFinder</p>
          <h2 className="section-title mt-2">A Smarter Way To Find A Home</h2>
        </div>
        <div className="mt-12 grid gap-6 sm:grid-cols-2 lg:grid-cols-4">
          {items.map((it, i) => (
            <Reveal key={it.title} delay={i * 100}>
              <div className="card-3d h-full rounded-xl border border-navy-100 bg-ivory p-7 text-center">
                <div className="mx-auto grid h-14 w-14 place-items-center rounded-full bg-navy-600 text-gold-400">
                  <it.icon size={26} />
                </div>
                <h3 className="mt-5 font-serif text-xl text-navy-700">{it.title}</h3>
                <p className="mt-2 text-sm text-coolgray">{it.desc}</p>
              </div>
            </Reveal>
          ))}
        </div>
      </div>
    </section>
  );
}

function StatsBar() {
  const { ref, inView } = useInView<HTMLDivElement>({ threshold: 0.3 });
  const stats = [
    { label: 'Properties', target: 12000, suffix: '+' },
    { label: 'Happy Clients', target: 8500, suffix: '+' },
    { label: 'Expert Agents', target: 500, suffix: '+' },
    { label: 'Years Experience', target: 15, suffix: '' },
  ];
  return (
    <section ref={ref} className="relative overflow-hidden bg-navy-700 py-16">
      <div className="absolute inset-0 bg-[radial-gradient(circle_at_20%_50%,rgba(201,168,76,0.15),transparent_40%)]" />
      <div className="container-x relative grid grid-cols-2 gap-8 lg:grid-cols-4">
        {stats.map((s, i) => <StatItem key={i} {...s} inView={inView} />)}
      </div>
    </section>
  );
}

function StatItem({ target, label, suffix, inView }: { target: number; label: string; suffix: string; inView: boolean }) {
  const value = useCountUp(target, 1800, inView);
  return (
    <div className="text-center">
      <p className="font-mono text-4xl font-bold text-gold-400 sm:text-5xl">{value.toLocaleString('en-US')}{suffix}</p>
      <p className="mt-2 text-sm uppercase tracking-wide text-white/70">{label}</p>
    </div>
  );
}

function HowItWorks() {
  const steps = [
    { icon: SearchIcon, title: 'Search & Discover', desc: 'Browse thousands of verified listings and filter by your needs.' },
    { icon: CalendarCheck, title: 'Schedule a Visit', desc: 'Connect with agents and book a viewing at your convenience.' },
    { icon: HomeIcon, title: 'Move In', desc: 'Close the deal with confidence and start your new chapter.' },
  ];
  return (
    <section className="bg-ivory py-20">
      <div className="container-x">
        <div className="text-center">
          <p className="text-sm font-semibold uppercase tracking-widest text-gold-600">Simple Process</p>
          <h2 className="section-title mt-2">How It Works</h2>
        </div>
        <div className="relative mt-14">
          <div className="absolute left-0 right-0 top-10 hidden h-0.5 bg-gradient-to-r from-transparent via-gold-400 to-transparent lg:block" />
          <div className="grid gap-10 lg:grid-cols-3">
            {steps.map((s, i) => (
              <Reveal key={s.title} delay={i * 200}>
                <div className="relative text-center">
                  <div className="relative z-10 mx-auto grid h-20 w-20 place-items-center rounded-full bg-white shadow-navy-glow">
                    <s.icon size={32} className="text-navy-600" />
                    <span className="absolute -right-1 -top-1 grid h-7 w-7 place-items-center rounded-full bg-gold-500 text-xs font-bold text-white">{i + 1}</span>
                  </div>
                  <h3 className="mt-5 font-serif text-xl text-navy-700">{s.title}</h3>
                  <p className="mx-auto mt-2 max-w-xs text-sm text-coolgray">{s.desc}</p>
                </div>
              </Reveal>
            ))}
          </div>
        </div>
      </div>
    </section>
  );
}

function Agents({ agents }: { agents: Profile[] }) {
  return (
    <section className="bg-white py-20">
      <div className="container-x">
        <div className="flex flex-col items-center justify-between gap-4 sm:flex-row">
          <div>
            <p className="text-sm font-semibold uppercase tracking-widest text-gold-600">Meet The Team</p>
            <h2 className="section-title mt-2">Top Agents</h2>
          </div>
          <Link to="/agents" className="text-sm font-semibold text-gold-600 hover:text-gold-700">View all agents →</Link>
        </div>
        <div className="mt-12 grid gap-6 sm:grid-cols-2 lg:grid-cols-4">
          {(agents.length ? agents.slice(0, 4) : Array.from({ length: 4 })).map((a, i) =>
            a ? <Reveal key={(a as Profile).id} delay={i * 100}><FlipAgentCard agent={a as Profile} /></Reveal>
              : <div key={i} className="h-80 animate-pulse rounded-xl bg-navy-100/60" />
          )}
        </div>
      </div>
    </section>
  );
}

function FlipAgentCard({ agent }: { agent: Profile }) {
  const [flipped, setFlipped] = useState(false);
  return (
    <div className="group h-80 [perspective:1200px]" onMouseEnter={() => setFlipped(true)} onMouseLeave={() => setFlipped(false)}>
      <div className={`relative h-full w-full transition-transform duration-700 [transform-style:preserve-3d] ${flipped ? '[transform:rotateY(180deg)]' : ''}`}>
        <div className="absolute inset-0 overflow-hidden rounded-xl bg-navy-700 text-white [backface-visibility:hidden]">
          <img src={agent.avatar_url} alt={agent.name} className="h-40 w-full object-cover" />
          <div className="p-5">
            <h3 className="font-serif text-lg">{agent.name}</h3>
            <p className="text-xs text-gold-400">{agent.specialization}</p>
            <div className="mt-3 flex items-center gap-2">
              <Stars rating={agent.rating ?? 0} />
              <span className="text-xs text-white/70">({agent.rating?.toFixed(1)})</span>
            </div>
            <p className="mt-2 text-xs text-white/70">{agent.properties_sold}+ properties sold</p>
          </div>
        </div>
        <div className="absolute inset-0 flex flex-col items-center justify-center gap-3 rounded-xl bg-gold-500 p-5 text-center text-navy-800 [backface-visibility:hidden] [transform:rotateY(180deg)]">
          <h3 className="font-serif text-xl">Get In Touch</h3>
          <p className="text-sm">Specialist in {agent.city}'s top neighborhoods</p>
          <div className="flex flex-col gap-2">
            <a href={`tel:${agent.phone}`} className="btn-navy !py-2 text-xs">Call Agent</a>
            <a href={`https://wa.me/${(agent.phone || '').replace(/[^0-9]/g, '')}`} className="btn-outline !border-navy-700 !text-navy-700 !py-2 text-xs">WhatsApp</a>
            <Link to={`/agents/${agent.id}`} className="text-xs font-semibold underline">View profile →</Link>
          </div>
        </div>
      </div>
    </div>
  );
}

const TESTIMONIALS = [
  { name: 'Sara Ahmed', city: 'Islamabad', avatar: 'https://images.pexels.com/photos/415829/pexels-photo-415829.jpeg?auto=compress&cs=tinysrgb&w=120', text: 'NestFinder made finding our family home effortless. The agent was professional and the listing was exactly as described. Highly recommended!' },
  { name: 'Ahmed Rizvi', city: 'Karachi', avatar: 'https://images.pexels.com/photos/220453/pexels-photo-220453.jpeg?auto=compress&cs=tinysrgb&w=120', text: 'I sold my apartment within two weeks of listing. The platform reached the right buyers and the whole process was transparent.' },
  { name: 'Ayesha Noor', city: 'Lahore', avatar: 'https://images.pexels.com/photos/3756679/pexels-photo-3756679.jpeg?auto=compress&cs=tinysrgb&w=120', text: 'As a first-time buyer, I was nervous, but my agent patiently walked me through every step. Found a dream home in DHA Lahore.' },
  { name: 'Usman Tanveer', city: 'Rawalpindi', avatar: 'https://images.pexels.com/photos/697509/pexels-photo-697509.jpeg?auto=compress&cs=tinysrgb&w=120', text: 'The map view saved me so much time. I could see exactly where every property was and compare neighborhoods easily.' },
  { name: 'Maria Khan', city: 'Islamabad', avatar: 'https://images.pexels.com/photos/1239291/pexels-photo-1239291.jpeg?auto=compress&cs=tinysrgb&w=120', text: 'Best real estate experience I have had. Verified listings, honest agents, and a beautiful interface. Five stars from me!' },
];

function Testimonials() {
  const [idx, setIdx] = useState(0);
  useEffect(() => {
    const t = setInterval(() => setIdx((p) => (p + 1) % TESTIMONIALS.length), 5000);
    return () => clearInterval(t);
  }, []);
  const t = TESTIMONIALS[idx];
  return (
    <section className="relative overflow-hidden bg-navy-900 py-20 text-white">
      <div className="absolute inset-0 bg-[radial-gradient(circle_at_80%_20%,rgba(201,168,76,0.12),transparent_50%)]" />
      <div className="container-x relative">
        <div className="text-center">
          <Quote size={42} className="mx-auto text-gold-400" />
          <h2 className="section-title mt-4 text-white">What Our Clients Say</h2>
        </div>
        <div className="mx-auto mt-10 max-w-3xl text-center">
          <div key={idx} className="animate-fade-up">
            <p className="text-lg italic text-white/90 sm:text-xl">"{t.text}"</p>
            <div className="mt-6 flex items-center justify-center gap-3">
              <img src={t.avatar} alt={t.name} className="h-12 w-12 rounded-full object-cover ring-2 ring-gold-400" />
              <div className="text-left">
                <p className="font-semibold">{t.name}</p>
                <p className="text-xs text-white/60">{t.city}</p>
              </div>
            </div>
            <div className="mt-3 flex justify-center"><Stars rating={5} size={16} /></div>
          </div>
        </div>
        <div className="mt-8 flex justify-center gap-2">
          {TESTIMONIALS.map((_, i) => (
            <button
              key={i}
              onClick={() => setIdx(i)}
              aria-label={`Testimonial ${i + 1}`}
              className={`h-2 rounded-full transition-all ${i === idx ? 'w-8 bg-gold-400' : 'w-2 bg-white/30'}`}
            />
          ))}
        </div>
      </div>
    </section>
  );
}

function Newsletter({ email, setEmail, subscribe, state }: {
  email: string; setEmail: (s: string) => void;
  subscribe: (e: React.FormEvent) => void;
  state: { done: boolean; error: string | null };
}) {
  return (
    <section className="bg-ivory py-20">
      <div className="container-x">
        <div className="overflow-hidden rounded-2xl bg-gradient-to-br from-navy-700 to-navy-800 px-6 py-12 text-center text-white sm:px-12">
          <Send className="mx-auto text-gold-400" size={32} />
          <h2 className="mt-4 font-serif text-3xl font-bold">Get The Latest Listings In Your Inbox</h2>
          <p className="mx-auto mt-3 max-w-xl text-white/80">Join 12,000+ subscribers and never miss a new property in your favorite city.</p>
          <form onSubmit={subscribe} className="mx-auto mt-6 flex max-w-md flex-col gap-3 sm:flex-row">
            <input
              type="email"
              required
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              placeholder="Your email address"
              className="flex-1 rounded-md border border-white/20 bg-white/10 px-4 py-3 text-white placeholder:text-white/50 focus:border-gold-400 focus:outline-none focus:ring-1 focus:ring-gold-400"
            />
            <button type="submit" className="btn-gold shrink-0">Subscribe</button>
          </form>
          {state.done && <p className="mt-3 text-sm text-gold-400">Thank you for subscribing!</p>}
          {state.error && <p className="mt-3 text-sm text-red-300">{state.error}</p>}
        </div>
      </div>
    </section>
  );
}

import { BadgeCheck } from 'lucide-react';
