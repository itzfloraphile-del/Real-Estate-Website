import { useState } from 'react';
import { Link, useNavigate, useLocation } from 'react-router-dom';
import { Mail, Lock, Eye, EyeOff, ArrowRight } from 'lucide-react';
import { useAuth } from '../lib/auth';
import Logo from '../components/Logo';

export default function Login() {
  const { signIn } = useAuth();
  const navigate = useNavigate();
  const loc = useLocation();
  const from = (loc.state as any)?.from || '/dashboard';
  const [form, setForm] = useState({ email: '', password: '' });
  const [show, setShow] = useState(false);
  const [state, setState] = useState<{ loading: boolean; error: string | null }>({ loading: false, error: null });

  const submit = async (e: React.FormEvent) => {
    e.preventDefault();
    setState({ loading: true, error: null });
    const { error } = await signIn(form.email, form.password);
    if (error) setState({ loading: false, error });
    else navigate(from);
  };

  return (
    <AuthLayout>
      <h1 className="font-serif text-3xl font-bold text-navy-700">Welcome Back</h1>
      <p className="mt-2 text-sm text-coolgray">Sign in to access your dashboard and saved properties.</p>

      <form onSubmit={submit} className="mt-7 space-y-4">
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
            <input required type={show ? 'text' : 'password'} value={form.password} onChange={(e) => setForm({ ...form, password: e.target.value })} className="input px-10" placeholder="••••••••" />
            <button type="button" onClick={() => setShow((s) => !s)} className="absolute right-3 top-1/2 -translate-y-1/2 text-coolgray hover:text-navy-700">
              {show ? <EyeOff size={16} /> : <Eye size={16} />}
            </button>
          </div>
        </label>

        {state.error && <p className="rounded-md bg-red-50 px-3 py-2 text-xs text-red-600">{state.error}</p>}

        <button type="submit" disabled={state.loading} className="btn-gold w-full">
          {state.loading ? 'Signing in...' : 'Sign In'} <ArrowRight size={16} />
        </button>
      </form>

      <p className="mt-6 text-center text-sm text-coolgray">
        Don't have an account? <Link to="/register" className="font-semibold text-gold-600 hover:underline">Create one</Link>
      </p>
    </AuthLayout>
  );
}

export function AuthLayout({ children }: { children: React.ReactNode }) {
  return (
    <div className="grid min-h-screen lg:grid-cols-2">
      <div className="relative hidden lg:block">
        <img src="https://images.pexels.com/photos/106399/pexels-photo-106399.jpeg?auto=compress&cs=tinysrgb&w=1200" alt="" className="absolute inset-0 h-full w-full object-cover" />
        <div className="absolute inset-0 bg-gradient-to-br from-navy-900/90 to-navy-700/70" />
        <div className="absolute inset-0 flex flex-col justify-between p-12 text-white">
          <Link to="/"><Logo className="text-white" /></Link>
          <div>
            <h2 className="font-serif text-4xl font-bold leading-tight">Find Your Dream Home With NestFinder</h2>
            <p className="mt-3 max-w-md text-white/80">Join thousands of happy homeowners who found their perfect property through our verified listings and expert agents.</p>
            <div className="mt-8 flex gap-6">
              {[['12,000+', 'Properties'], ['8,500+', 'Happy Clients'], ['500+', 'Agents']].map(([n, l]) => (
                <div key={l}>
                  <p className="font-mono text-2xl font-bold text-gold-400">{n}</p>
                  <p className="text-xs text-white/70">{l}</p>
                </div>
              ))}
            </div>
          </div>
        </div>
      </div>
      <div className="flex items-center justify-center bg-ivory p-6 sm:p-12">
        <div className="w-full max-w-md">
          <Link to="/" className="lg:hidden mb-8 block"><Logo /></Link>
          {children}
        </div>
      </div>
    </div>
  );
}
