import { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { User, Mail, Lock, Phone, Eye, EyeOff, ArrowRight, Home, Briefcase } from 'lucide-react';
import { useAuth } from '../lib/auth';
import { AuthLayout } from './Login';

export default function Register() {
  const { signUp } = useAuth();
  const navigate = useNavigate();
  const [form, setForm] = useState({ name: '', email: '', phone: '', password: '', role: 'buyer' as 'buyer' | 'agent' });
  const [show, setShow] = useState(false);
  const [state, setState] = useState<{ loading: boolean; error: string | null; done: boolean }>({ loading: false, error: null, done: false });

  const submit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (form.password.length < 6) {
      setState({ loading: false, error: 'Password must be at least 6 characters', done: false });
      return;
    }
    setState({ loading: true, error: null, done: false });
    const { error } = await signUp(form.email, form.password, form.name, form.role);
    if (error) setState({ loading: false, error, done: false });
    else setState({ loading: false, error: null, done: true });
  };

  if (state.done) {
    return (
      <AuthLayout>
        <div className="text-center">
          <div className="mx-auto grid h-16 w-16 place-items-center rounded-full bg-gold-100 text-gold-600"><ArrowRight size={28} /></div>
          <h1 className="mt-4 font-serif text-3xl font-bold text-navy-700">Account Created!</h1>
          <p className="mt-2 text-coolgray">Welcome to NestFinder, {form.name.split(' ')[0]}.</p>
          <button onClick={() => navigate('/dashboard')} className="btn-gold mt-6 w-full">Go To Dashboard</button>
        </div>
      </AuthLayout>
    );
  }

  return (
    <AuthLayout>
      <h1 className="font-serif text-3xl font-bold text-navy-700">Create Your Account</h1>
      <p className="mt-2 text-sm text-coolgray">Join NestFinder and start your property journey today.</p>

      <form onSubmit={submit} className="mt-7 space-y-4">
        <div className="grid gap-4 sm:grid-cols-2">
          <label className="block">
            <span className="label">Full Name</span>
            <div className="relative">
              <User size={16} className="absolute left-3 top-1/2 -translate-y-1/2 text-coolgray" />
              <input required value={form.name} onChange={(e) => setForm({ ...form, name: e.target.value })} className="input pl-10" placeholder="Your name" />
            </div>
          </label>
          <label className="block">
            <span className="label">Phone</span>
            <div className="relative">
              <Phone size={16} className="absolute left-3 top-1/2 -translate-y-1/2 text-coolgray" />
              <input value={form.phone} onChange={(e) => setForm({ ...form, phone: e.target.value })} className="input pl-10" placeholder="+92 3xx" />
            </div>
          </label>
        </div>
        <label className="block">
          <span className="label">Email Address</span>
          <div className="relative">
            <Mail size={16} className="absolute left-3 top-1/2 -translate-y-1/2 text-coolgray" />
            <input required type="email" value={form.email} onChange={(e) => setForm({ ...form, email: e.target.value })} className="input pl-10" placeholder="you@example.com" />
          </div>
        </label>
        <label className="block">
          <span className="label">Password</span>
          <div className="relative">
            <Lock size={16} className="absolute left-3 top-1/2 -translate-y-1/2 text-coolgray" />
            <input required type={show ? 'text' : 'password'} value={form.password} onChange={(e) => setForm({ ...form, password: e.target.value })} className="input px-10" placeholder="Min 6 characters" />
            <button type="button" onClick={() => setShow((s) => !s)} className="absolute right-3 top-1/2 -translate-y-1/2 text-coolgray hover:text-navy-700">
              {show ? <EyeOff size={16} /> : <Eye size={16} />}
            </button>
          </div>
        </label>
        <div>
          <span className="label">I am a</span>
          <div className="grid grid-cols-2 gap-3">
            {([['buyer', Home, 'Buyer'], ['agent', Briefcase, 'Agent']] as const).map(([v, Icon, label]) => (
              <button
                key={v}
                type="button"
                onClick={() => setForm({ ...form, role: v })}
                className={`flex items-center justify-center gap-2 rounded-md border py-3 text-sm font-medium transition ${form.role === v ? 'border-navy-600 bg-navy-600 text-white' : 'border-navy-100 text-charcoal hover:bg-bluegray'}`}
              >
                <Icon size={16} /> {label}
              </button>
            ))}
          </div>
        </div>

        {state.error && <p className="rounded-md bg-red-50 px-3 py-2 text-xs text-red-600">{state.error}</p>}

        <button type="submit" disabled={state.loading} className="btn-gold w-full">
          {state.loading ? 'Creating account...' : 'Create Account'} <ArrowRight size={16} />
        </button>
      </form>

      <p className="mt-6 text-center text-sm text-coolgray">
        Already have an account? <Link to="/login" className="font-semibold text-gold-600 hover:underline">Sign in</Link>
      </p>
    </AuthLayout>
  );
}
