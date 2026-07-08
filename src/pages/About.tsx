import { Link } from 'react-router-dom';
import { Target, Eye, Users, Building2, Trophy, Calendar } from 'lucide-react';
import Reveal from '../components/Reveal';

export default function About() {
  return (
    <div className="bg-ivory pt-16 lg:pt-20">
      <header className="relative h-[400px] overflow-hidden">
        <img src="https://images.pexels.com/photos/323780/pexels-photo-323780.jpeg?auto=compress&cs=tinysrgb&w=1600" alt="" className="absolute inset-0 h-full w-full object-cover" />
        <div className="absolute inset-0 bg-gradient-to-br from-navy-900/90 to-navy-700/70" />
        <div className="container-x relative flex h-full flex-col items-center justify-center text-center text-white">
          <p className="text-sm font-semibold uppercase tracking-widest text-gold-400">About NestFinder</p>
          <h1 className="mt-2 font-serif text-4xl font-bold sm:text-5xl">Building Trust Since 2009</h1>
          <p className="mt-4 max-w-2xl text-white/80">We are on a mission to make property buying and selling in Pakistan transparent, simple, and stress-free.</p>
        </div>
      </header>

      <section className="container-x py-20">
        <div className="grid gap-12 lg:grid-cols-2 lg:items-center">
          <Reveal>
            <img src="https://images.pexels.com/photos/3184292/pexels-photo-3184292.jpeg?auto=compress&cs=tinysrgb&w=900" alt="Our team" className="rounded-2xl shadow-navy-glow" />
          </Reveal>
          <Reveal delay={200}>
            <p className="text-sm font-semibold uppercase tracking-widest text-gold-600">Our Story</p>
            <h2 className="section-title mt-2">More Than A Property Portal</h2>
            <p className="mt-4 leading-relaxed text-coolgray">
              NestFinder was founded in 2009 with a simple belief: real estate should be transparent. Over the past 15 years, we have grown from a small family business into Pakistan's most trusted property platform — but our values have never changed.
            </p>
            <p className="mt-3 leading-relaxed text-coolgray">
              We connect families with verified homes, businesses with the right commercial spaces, and investors with high-potential opportunities. Every listing is checked, every agent is vetted, and every transaction is built on trust.
            </p>
            <Link to="/properties" className="btn-gold mt-6">Explore Properties</Link>
          </Reveal>
        </div>
      </section>

      <section className="bg-white py-20">
        <div className="container-x grid gap-6 md:grid-cols-2">
          <Reveal>
            <div className="h-full rounded-2xl bg-navy-50 p-8">
              <Target className="text-gold-500" size={32} />
              <h3 className="mt-4 font-serif text-2xl text-navy-700">Our Mission</h3>
              <p className="mt-3 leading-relaxed text-coolgray">To empower every Pakistani family with the knowledge and tools to find a place they love calling home — without the stress, hidden fees, or guesswork.</p>
            </div>
          </Reveal>
          <Reveal delay={150}>
            <div className="h-full rounded-2xl bg-navy-50 p-8">
              <Eye className="text-gold-500" size={32} />
              <h3 className="mt-4 font-serif text-2xl text-navy-700">Our Vision</h3>
              <p className="mt-3 leading-relaxed text-coolgray">To be the most trusted real estate platform in South Asia — known for honesty, innovation, and a relentless focus on customer happiness.</p>
            </div>
          </Reveal>
        </div>
      </section>

      {/* Timeline */}
      <section className="bg-ivory py-20">
        <div className="container-x">
          <div className="text-center">
            <p className="text-sm font-semibold uppercase tracking-widest text-gold-600">Our Journey</p>
            <h2 className="section-title mt-2">Milestones Over The Years</h2>
          </div>
          <div className="relative mt-12 max-w-3xl">
            <div className="absolute left-4 top-0 h-full w-0.5 bg-navy-100 md:left-1/2 md:-translate-x-1/2" />
            {[
              { year: '2009', title: 'NestFinder Founded', desc: 'Started as a one-room office in Islamabad with three agents.' },
              { year: '2014', title: 'Launched Online Portal', desc: 'Reached 1,000 verified listings and 5,000 monthly visitors.' },
              { year: '2019', title: 'Expanded To Karachi & Lahore', desc: 'Opened regional offices and grew our agent network to 200+.' },
              { year: '2024', title: '10,000+ Properties', desc: 'Crossed 10,000 active listings with 500+ verified agents nationwide.' },
            ].map((m, i) => (
              <Reveal key={m.year} delay={i * 100}>
                <div className={`relative mb-10 pl-12 md:w-1/2 md:pl-0 ${i % 2 ? 'md:ml-auto md:pl-12' : 'md:pr-12 md:text-right'}`}>
                  <div className={`absolute left-2 top-1 h-4 w-4 rounded-full border-4 border-ivory bg-gold-500 md:left-auto ${i % 2 ? 'md:-left-2' : 'md:-right-2 md:left-auto'}`} />
                  <Calendar className="text-gold-500" size={18} />
                  <p className="mt-1 font-mono text-sm font-bold text-gold-600">{m.year}</p>
                  <h3 className="font-serif text-lg text-navy-700">{m.title}</h3>
                  <p className="mt-1 text-sm text-coolgray">{m.desc}</p>
                </div>
              </Reveal>
            ))}
          </div>
        </div>
      </section>

      <section className="bg-white py-20">
        <div className="container-x">
          <div className="text-center">
            <p className="text-sm font-semibold uppercase tracking-widest text-gold-600">Our Achievements</p>
            <h2 className="section-title mt-2">Awards & Recognition</h2>
          </div>
          <div className="mt-12 grid gap-6 sm:grid-cols-3">
            {[
              { icon: Trophy, title: 'Best Property Portal 2023', org: 'Pakistan Real Estate Awards' },
              { icon: Users, title: 'Customer Excellence', org: 'FPCCI Recognition' },
              { icon: Building2, title: 'Top 10 Startups', org: 'Forbes Pakistan 2022' },
            ].map((a, i) => (
              <Reveal key={a.title} delay={i * 100}>
                <div className="card-3d h-full rounded-xl border border-navy-100 bg-ivory p-7 text-center">
                  <div className="mx-auto grid h-14 w-14 place-items-center rounded-full bg-gold-100 text-gold-600">
                    <a.icon size={26} />
                  </div>
                  <h3 className="mt-4 font-serif text-lg text-navy-700">{a.title}</h3>
                  <p className="mt-1 text-xs text-coolgray">{a.org}</p>
                </div>
              </Reveal>
            ))}
          </div>
        </div>
      </section>
    </div>
  );
}
