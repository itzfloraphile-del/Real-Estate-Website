import { useEffect, useState } from 'react';
import { useSearchParams, Link, useNavigate } from 'react-router-dom';
import { LayoutDashboard, Heart, Mail, User, LogOut, Trash2, Clock, MapPin } from 'lucide-react';
import { useAuth } from '../lib/auth';
import { fetchSavedProperties, fetchUserInquiries, toggleSavedProperty } from '../lib/data';
import { formatPKR, statusLabel, statusColor } from '../lib/types';
import type { Property, Inquiry } from '../lib/types';
import { supabase } from '../lib/supabase';

const TABS = [
  { v: 'overview', l: 'Overview', icon: LayoutDashboard },
  { v: 'saved', l: 'Saved Properties', icon: Heart },
  { v: 'inquiries', l: 'My Inquiries', icon: Mail },
  { v: 'profile', l: 'Profile', icon: User },
];

export default function Dashboard() {
  const { profile, signOut, refreshProfile } = useAuth();
  const [params, setParams] = useSearchParams();
  const navigate = useNavigate();
  const tab = params.get('tab') || 'overview';

  const [saved, setSaved] = useState<Property[]>([]);
  const [inquiries, setInquiries] = useState<Inquiry[]>([]);

  useEffect(() => {
    if (!profile) return;
    (async () => {
      const ids = await fetchSavedProperties(profile.id);
      if (ids.length) {
        const { data } = await supabase.from('properties').select('*, agent:profiles(*)').in('id', ids);
        setSaved((data as unknown as Property[]) || []);
      } else setSaved([]);
      setInquiries(await fetchUserInquiries(profile.id));
    })();
  }, [profile]);

  if (!profile) return null;

  const remove = async (id: string) => {
    await toggleSavedProperty(profile.id, id, true);
    setSaved((p) => p.filter((x) => x.id !== id));
  };

  return (
    <div className="min-h-screen bg-ivory pt-16 lg:pt-20">
      <div className="container-x py-8">
        <div className="mb-6 flex items-center gap-4">
          {profile.avatar_url ? (
            <img src={profile.avatar_url} alt="" className="h-16 w-16 rounded-full object-cover ring-2 ring-gold-400" />
          ) : (
            <div className="grid h-16 w-16 place-items-center rounded-full bg-navy-600 text-xl font-bold text-white">
              {profile.name.charAt(0).toUpperCase()}
            </div>
          )}
          <div>
            <h1 className="font-serif text-2xl font-bold text-navy-700">{profile.name}</h1>
            <p className="text-sm capitalize text-coolgray">{profile.role} • {profile.email}</p>
          </div>
        </div>

        <div className="grid gap-6 lg:grid-cols-[240px_1fr]">
          {/* sidebar */}
          <aside>
            <div className="rounded-xl bg-white p-3 shadow-card">
              {TABS.map((t) => (
                <button
                  key={t.v}
                  onClick={() => setParams({ tab: t.v }, { replace: true })}
                  className={`flex w-full items-center gap-3 rounded-md px-4 py-3 text-sm font-medium transition ${tab === t.v ? 'bg-navy-600 text-white' : 'text-charcoal hover:bg-bluegray'}`}
                >
                  <t.icon size={16} /> {t.l}
                </button>
              ))}
              <button onClick={async () => { await signOut(); navigate('/'); }} className="flex w-full items-center gap-3 rounded-md px-4 py-3 text-sm font-medium text-red-600 transition hover:bg-red-50">
                <LogOut size={16} /> Sign Out
              </button>
            </div>
          </aside>

          <div>
            {tab === 'overview' && (
              <div className="grid gap-4 sm:grid-cols-3">
                {[
                  { label: 'Saved Properties', value: saved.length, icon: Heart, color: 'text-gold-500' },
                  { label: 'Inquiries Sent', value: inquiries.length, icon: Mail, color: 'text-navy-600' },
                  { label: 'Member Since', value: new Date(profile.created_at || Date.now()).getFullYear(), icon: Clock, color: 'text-green-600' },
                ].map((s) => (
                  <div key={s.label} className="rounded-xl bg-white p-6 shadow-card">
                    <s.icon className={s.color} size={24} />
                    <p className="mt-2 text-3xl font-bold text-navy-700">{s.value}</p>
                    <p className="text-xs uppercase tracking-wide text-coolgray">{s.label}</p>
                  </div>
                ))}
                <div className="sm:col-span-3">
                  <div className="rounded-xl bg-gradient-to-br from-navy-700 to-navy-800 p-8 text-white">
                    <h3 className="font-serif text-2xl">Welcome back, {profile.name.split(' ')[0]}!</h3>
                    <p className="mt-2 text-white/80">Find your next home from our latest verified listings.</p>
                    <Link to="/properties" className="btn-gold mt-4 inline-flex">Browse Properties</Link>
                  </div>
                </div>
              </div>
            )}

            {tab === 'saved' && (
              <div>
                <h2 className="font-serif text-2xl text-navy-700">Saved Properties</h2>
                {saved.length === 0 ? (
                  <div className="mt-6 rounded-xl bg-white p-12 text-center shadow-card">
                    <Heart className="mx-auto text-navy-200" size={36} />
                    <p className="mt-3 text-coolgray">You haven't saved any properties yet.</p>
                    <Link to="/properties" className="btn-gold mt-4 inline-flex">Browse Properties</Link>
                  </div>
                ) : (
                  <div className="mt-6 space-y-4">
                    {saved.map((p) => (
                      <div key={p.id} className="flex overflow-hidden rounded-xl bg-white shadow-card">
                        <Link to={`/properties/${p.id}`} className="h-32 w-44 shrink-0 sm:w-56">
                          <img src={p.images?.[0]} alt={p.title} className="h-full w-full object-cover" />
                        </Link>
                        <div className="flex flex-1 flex-col p-4">
                          <div className="flex items-start justify-between">
                            <div>
                              <Link to={`/properties/${p.id}`} className="font-serif text-lg text-navy-700 hover:underline">{p.title}</Link>
                              <p className="mt-1 flex items-center gap-1 text-xs text-coolgray"><MapPin size={12} /> {p.city}</p>
                            </div>
                            <button onClick={() => remove(p.id)} className="text-coolgray hover:text-red-600" aria-label="Remove"><Trash2 size={18} /></button>
                          </div>
                          <div className="mt-auto flex items-center justify-between pt-2">
                            <span className={`badge ${statusColor(p.status)}`}>{statusLabel(p.status)}</span>
                            <span className="font-mono text-xl font-bold text-gold-600">{formatPKR(p.price)}</span>
                          </div>
                        </div>
                      </div>
                    ))}
                  </div>
                )}
              </div>
            )}

            {tab === 'inquiries' && (
              <div>
                <h2 className="font-serif text-2xl text-navy-700">My Inquiries</h2>
                {inquiries.length === 0 ? (
                  <div className="mt-6 rounded-xl bg-white p-12 text-center shadow-card">
                    <Mail className="mx-auto text-navy-200" size={36} />
                    <p className="mt-3 text-coolgray">You haven't submitted any inquiries yet.</p>
                  </div>
                ) : (
                  <div className="mt-6 space-y-3">
                    {inquiries.map((inquiry) => (
                      <div key={inquiry.id} className="rounded-xl bg-white p-5 shadow-card">
                        <div className="flex items-start justify-between gap-4">
                          <div>
                            <Link to={`/properties/${inquiry.property_id}`} className="font-serif text-lg text-navy-700 hover:underline">
                              {inquiry.property?.title || 'Property Inquiry'}
                            </Link>
                            <p className="mt-1 text-sm text-coolgray">{inquiry.message}</p>
                            <p className="mt-2 text-xs text-coolgray">Submitted {new Date(inquiry.created_at || Date.now()).toLocaleDateString()}</p>
                          </div>
                          <span className={`badge ${inquiry.status === 'pending' ? 'bg-gold-100 text-gold-700' : inquiry.status === 'replied' ? 'bg-blue-100 text-blue-700' : 'bg-coolgray/20 text-charcoal'}`}>
                            {inquiry.status}
                          </span>
                        </div>
                      </div>
                    ))}
                  </div>
                )}
              </div>
            )}

            {tab === 'profile' && <ProfileSettings onUpdated={refreshProfile} />}
          </div>
        </div>
      </div>
    </div>
  );
}

function ProfileSettings({ onUpdated }: { onUpdated: () => Promise<void> }) {
  const { profile } = useAuth();
  const [form, setForm] = useState({ name: profile?.name || '', phone: profile?.phone || '', avatar_url: profile?.avatar_url || '' });
  const [state, setState] = useState<{ loading: boolean; done: boolean; error: string | null }>({ loading: false, done: false, error: null });

  const submit = async (e: React.FormEvent) => {
    e.preventDefault();
    setState({ loading: true, done: false, error: null });
    const { error } = await supabase.from('profiles').update({ name: form.name, phone: form.phone, avatar_url: form.avatar_url }).eq('id', profile!.id);
    if (error) setState({ loading: false, done: false, error: error.message });
    else {
      await onUpdated();
      setState({ loading: false, done: true, error: null });
    }
  };

  return (
    <div>
      <h2 className="font-serif text-2xl text-navy-700">Profile Settings</h2>
      <form onSubmit={submit} className="mt-6 max-w-lg space-y-4 rounded-xl bg-white p-6 shadow-card">
        <label className="block">
          <span className="label">Full Name</span>
          <input value={form.name} onChange={(e) => setForm({ ...form, name: e.target.value })} className="input" />
        </label>
        <label className="block">
          <span className="label">Phone</span>
          <input value={form.phone} onChange={(e) => setForm({ ...form, phone: e.target.value })} className="input" />
        </label>
        <label className="block">
          <span className="label">Avatar URL</span>
          <input value={form.avatar_url} onChange={(e) => setForm({ ...form, avatar_url: e.target.value })} className="input" placeholder="https://..." />
        </label>
        {state.done && <p className="rounded-md bg-green-50 px-3 py-2 text-xs text-green-700">Profile updated successfully!</p>}
        {state.error && <p className="rounded-md bg-red-50 px-3 py-2 text-xs text-red-600">{state.error}</p>}
        <button type="submit" disabled={state.loading} className="btn-gold">{state.loading ? 'Saving...' : 'Save Changes'}</button>
      </form>
    </div>
  );
}
