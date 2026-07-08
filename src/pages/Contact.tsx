import { useState } from 'react';
import { MapPin, Phone, Mail, Clock, MessageCircle, Send, CheckCircle2 } from 'lucide-react';
import { submitContactMessage } from '../lib/data';
import Reveal from '../components/Reveal';

export default function Contact() {
  const [form, setForm] = useState({ name: '', email: '', phone: '', interest: '', message: '' });
  const [state, setState] = useState<{ loading: boolean; done: boolean; error: string | null }>({ loading: false, done: false, error: null });

  const submit = async (e: React.FormEvent) => {
    e.preventDefault();
    setState({ loading: true, done: false, error: null });
    const { error } = await submitContactMessage(form);
    if (error) setState({ loading: false, done: false, error });
    else { setState({ loading: false, done: true, error: null }); setForm({ name: '', email: '', phone: '', interest: '', message: '' }); }
  };

  return (
    <div className="bg-ivory pt-16 lg:pt-20">
      <header className="bg-navy-700 py-14 text-center text-white">
        <h1 className="font-serif text-3xl font-bold sm:text-4xl">Get In Touch</h1>
        <p className="mt-2 text-white/80">We would love to hear from you. Reach out anytime.</p>
      </header>

      <section className="container-x py-12">
        <div className="grid gap-8 lg:grid-cols-2">
          <Reveal>
            <div className="rounded-xl bg-white p-8 shadow-card">
              <h2 className="font-serif text-2xl text-navy-700">Send Us A Message</h2>
              {state.done ? (
                <div className="mt-6 rounded-lg bg-green-50 p-6 text-center">
                  <CheckCircle2 className="mx-auto text-green-600" size={36} />
                  <p className="mt-2 font-semibold text-navy-700">Message Sent!</p>
                  <p className="mt-1 text-sm text-coolgray">We will get back to you within 24 hours.</p>
                </div>
              ) : (
                <form onSubmit={submit} className="mt-5 space-y-4">
                  <div className="grid gap-4 sm:grid-cols-2">
                    <label>
                      <span className="label">Full Name</span>
                      <input required value={form.name} onChange={(e) => setForm({ ...form, name: e.target.value })} className="input" placeholder="Your name" />
                    </label>
                    <label>
                      <span className="label">Phone</span>
                      <input value={form.phone} onChange={(e) => setForm({ ...form, phone: e.target.value })} className="input" placeholder="+92 3xx xxxxxxx" />
                    </label>
                  </div>
                  <label className="block">
                    <span className="label">Email</span>
                    <input required type="email" value={form.email} onChange={(e) => setForm({ ...form, email: e.target.value })} className="input" placeholder="you@example.com" />
                  </label>
                  <label className="block">
                    <span className="label">Property Interest</span>
                    <select value={form.interest} onChange={(e) => setForm({ ...form, interest: e.target.value })} className="input">
                      <option value="">Select an option</option>
                      {['Buying a Home', 'Renting', 'Selling a Property', 'Investment', 'General Inquiry'].map((o) => <option key={o} value={o}>{o}</option>)}
                    </select>
                  </label>
                  <label className="block">
                    <span className="label">Message</span>
                    <textarea required value={form.message} onChange={(e) => setForm({ ...form, message: e.target.value })} rows={5} className="input resize-none" placeholder="How can we help?" />
                  </label>
                  {state.error && <p className="text-xs text-red-600">{state.error}</p>}
                  <button type="submit" disabled={state.loading} className="btn-gold w-full"><Send size={16} /> {state.loading ? 'Sending...' : 'Send Message'}</button>
                </form>
              )}
            </div>
          </Reveal>

          <Reveal delay={150}>
            <div className="space-y-4">
              {[
                { icon: MapPin, title: 'Visit Us', lines: ['F-7 Markaz, Islamabad', 'Pakistan, 44000'] },
                { icon: Phone, title: 'Call Us', lines: ['+92 300 1234567', 'Mon-Sat, 9am-8pm'] },
                { icon: Mail, title: 'Email Us', lines: ['hello@nestfinder.pk', 'support@nestfinder.pk'] },
                { icon: Clock, title: 'Working Hours', lines: ['Mon - Sat: 9:00 AM - 8:00 PM', 'Sunday: Closed'] },
              ].map((c) => (
                <div key={c.title} className="flex items-start gap-4 rounded-xl bg-white p-6 shadow-card">
                  <div className="grid h-12 w-12 place-items-center rounded-full bg-navy-600 text-gold-400"><c.icon size={22} /></div>
                  <div>
                    <h3 className="font-serif text-lg text-navy-700">{c.title}</h3>
                    {c.lines.map((l) => <p key={l} className="text-sm text-coolgray">{l}</p>)}
                  </div>
                </div>
              ))}
              <a href="https://wa.me/923001234567" className="flex items-center justify-center gap-2 rounded-xl bg-green-500 p-6 text-white shadow-card transition hover:bg-green-600">
                <MessageCircle size={22} /> Chat With Us On WhatsApp
              </a>
            </div>
          </Reveal>
        </div>
      </section>

      <section className="mb-0">
        <div className="h-[400px]">
          <iframe
            title="map"
            src="https://www.openstreetmap.org/export/embed.html?bbox=73.0300%2C33.7100%2C73.1100%2C33.7400&layer=mapnik&marker=33.7215%2C73.0732"
            className="h-full w-full border-0"
          />
        </div>
      </section>
    </div>
  );
}
