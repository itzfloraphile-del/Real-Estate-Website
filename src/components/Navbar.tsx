import { useEffect, useState } from 'react';
import { Link, NavLink, useLocation, useNavigate } from 'react-router-dom';
import { Menu, X, Heart, LayoutDashboard, LogOut, Building2 } from 'lucide-react';
import Logo from './Logo';
import { useAuth } from '../lib/auth';

const links = [
  { to: '/', label: 'Home' },
  { to: '/properties', label: 'Properties' },
  { to: '/agents', label: 'Agents' },
  { to: '/about', label: 'About' },
  { to: '/contact', label: 'Contact' },
];

export default function Navbar() {
  const [scrolled, setScrolled] = useState(false);
  const [drawer, setDrawer] = useState(false);
  const [menu, setMenu] = useState(false);
  const { profile, signOut } = useAuth();
  const loc = useLocation();
  const navigate = useNavigate();
  const isHome = loc.pathname === '/';

  useEffect(() => {
    const onScroll = () => setScrolled(window.scrollY > 30);
    onScroll();
    window.addEventListener('scroll', onScroll, { passive: true });
    return () => window.removeEventListener('scroll', onScroll);
  }, []);

  useEffect(() => { setDrawer(false); setMenu(false); }, [loc.pathname]);

  const solid = scrolled || !isHome;

  return (
    <header className={`fixed inset-x-0 top-0 z-50 transition-all duration-500 ${solid ? 'bg-navy-700 shadow-navy-glow' : 'bg-gradient-to-b from-navy-900/80 to-transparent'}`}>
      <nav className="container-x flex h-16 items-center justify-between lg:h-20">
        <Link to="/"><Logo className="text-white" /></Link>

        <div className="hidden items-center gap-8 lg:flex">
          {links.map((l) => (
            <NavLink
              key={l.to}
              to={l.to}
              end={l.to === '/'}
              className="group relative text-sm font-medium text-white/90 transition hover:text-white"
            >
              {({ isActive }) => (
                <>
                  {l.label}
                  <span className={`absolute -bottom-1 left-1/2 h-0.5 -translate-x-1/2 bg-gold-500 transition-all duration-300 group-hover:w-full ${isActive ? 'w-full' : 'w-0'}`} />
                </>
              )}
            </NavLink>
          ))}
        </div>

        <div className="hidden items-center gap-3 lg:flex">
          {profile ? (
            <div className="relative">
              <button onClick={() => setMenu((m) => !m)} className="flex items-center gap-2 rounded-full bg-white/10 py-1.5 pl-1.5 pr-3 text-white transition hover:bg-white/20">
                {profile.avatar_url ? (
                  <img src={profile.avatar_url} alt={profile.name} className="h-7 w-7 rounded-full object-cover" />
                ) : (
                  <span className="grid h-7 w-7 place-items-center rounded-full bg-gold-500 text-xs font-bold text-white">
                    {profile.name.charAt(0).toUpperCase()}
                  </span>
                )}
                <span className="text-sm">{profile.name.split(' ')[0]}</span>
              </button>
              {menu && (
                <div className="absolute right-0 mt-2 w-52 overflow-hidden rounded-lg bg-white shadow-navy-glow">
                  <Link to="/dashboard" className="flex items-center gap-2 px-4 py-3 text-sm text-charcoal hover:bg-bluegray">
                    <LayoutDashboard size={15} /> Dashboard
                  </Link>
                  <Link to="/dashboard?tab=saved" className="flex items-center gap-2 px-4 py-3 text-sm text-charcoal hover:bg-bluegray">
                    <Heart size={15} className="text-gold-500" /> Saved Properties
                  </Link>
                  <button
                    onClick={async () => { await signOut(); navigate('/'); }}
                    className="flex w-full items-center gap-2 px-4 py-3 text-sm text-red-600 hover:bg-red-50"
                  >
                    <LogOut size={15} /> Sign Out
                  </button>
                </div>
              )}
            </div>
          ) : (
            <>
              <Link to="/login" className="text-sm font-medium text-white/90 transition hover:text-gold-400">Login</Link>
              <Link to="/register" className="btn-gold !px-5 !py-2 text-xs">Register</Link>
            </>
          )}
          <Link to="/properties" className="btn-outline !border-white/60 !text-white !px-4 !py-2 text-xs hover:!bg-white hover:!text-navy-700">
            <Building2 size={14} /> List Property
          </Link>
        </div>

        <button className="text-white lg:hidden" onClick={() => setDrawer(true)} aria-label="Open menu">
          <Menu />
        </button>
      </nav>

      {/* Mobile drawer */}
      <div className={`fixed inset-0 z-50 transition lg:hidden ${drawer ? 'pointer-events-auto' : 'pointer-events-none'}`}>
        <div className={`absolute inset-0 bg-navy-900/60 transition-opacity ${drawer ? 'opacity-100' : 'opacity-0'}`} onClick={() => setDrawer(false)} />
        <aside className={`absolute right-0 top-0 h-full w-72 bg-navy-700 p-6 shadow-navy-glow transition-transform duration-300 ${drawer ? 'translate-x-0' : 'translate-x-full'}`}>
          <div className="flex items-center justify-between">
            <Logo className="text-white text-base" />
            <button onClick={() => setDrawer(false)} className="text-white"><X /></button>
          </div>
          <div className="mt-8 flex flex-col gap-1">
            {links.map((l, i) => (
              <NavLink
                key={l.to}
                to={l.to}
                end={l.to === '/'}
                style={{ animationDelay: `${i * 60}ms` }}
                className={`rounded-md px-4 py-3 text-sm font-medium text-white/90 transition hover:bg-white/10 ${drawer ? 'animate-fade-up' : ''}`}
              >
                {l.label}
              </NavLink>
            ))}
          </div>
          <div className="mt-6 space-y-2 border-t border-white/10 pt-6">
            {profile ? (
              <>
                <Link to="/dashboard" className="btn-navy w-full">Dashboard</Link>
                <button onClick={async () => { await signOut(); navigate('/'); }} className="btn-outline w-full !border-white/60 !text-white">Sign Out</button>
              </>
            ) : (
              <>
                <Link to="/login" className="btn-outline w-full !border-white/60 !text-white">Login</Link>
                <Link to="/register" className="btn-gold w-full">Register</Link>
              </>
            )}
          </div>
        </aside>
      </div>
    </header>
  );
}
