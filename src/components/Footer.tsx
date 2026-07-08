import { Link } from 'react-router-dom';
import { Instagram, Facebook, Youtube, MessageCircle, Mail, Phone, MapPin } from 'lucide-react';
import Logo from './Logo';

export default function Footer() {
  return (
    <footer className="bg-navy-800 text-ivory/80">
      <div className="container-x grid gap-10 py-14 md:grid-cols-2 lg:grid-cols-4">
        <div>
          <Logo className="text-white" />
          <p className="mt-4 text-sm leading-relaxed text-ivory/70">
            NestFinder connects you with thousands of verified properties across Pakistan's finest cities. Your dream home is just a search away.
          </p>
          <div className="mt-5 flex gap-3">
            {[Instagram, Facebook, Youtube, MessageCircle].map((Icon, i) => (
              <a key={i} href="#" className="grid h-9 w-9 place-items-center rounded-full bg-white/10 text-white transition hover:bg-gold-500 hover:text-navy-800">
                <Icon size={16} />
              </a>
            ))}
          </div>
        </div>

        <div>
          <h4 className="font-serif text-lg text-white">Quick Links</h4>
          <ul className="mt-4 space-y-2 text-sm">
            {[
              { to: '/properties', label: 'All Properties' },
              { to: '/agents', label: 'Our Agents' },
              { to: '/about', label: 'About Us' },
              { to: '/contact', label: 'Contact' },
              { to: '/register', label: 'List Your Property' },
            ].map((l) => (
              <li key={l.to}>
                <Link to={l.to} className="transition hover:text-gold-400">{l.label}</Link>
              </li>
            ))}
          </ul>
        </div>

        <div>
          <h4 className="font-serif text-lg text-white">Property Types</h4>
          <ul className="mt-4 space-y-2 text-sm">
            {['Houses', 'Apartments', 'Villas', 'Commercial', 'Plots & Land'].map((t) => (
              <li key={t}>
                <Link to="/properties" className="transition hover:text-gold-400">{t}</Link>
              </li>
            ))}
          </ul>
        </div>

        <div>
          <h4 className="font-serif text-lg text-white">Contact</h4>
          <ul className="mt-4 space-y-3 text-sm">
            <li className="flex items-start gap-2"><MapPin size={16} className="mt-0.5 text-gold-400 shrink-0" /> F-7 Markaz, Islamabad, Pakistan</li>
            <li className="flex items-center gap-2"><Phone size={16} className="text-gold-400" /> +92 300 1234567</li>
            <li className="flex items-center gap-2"><Mail size={16} className="text-gold-400" /> hello@nestfinder.pk</li>
          </ul>
          <a href="https://wa.me/923001234567" className="btn-gold mt-4 !px-4 !py-2 text-xs">
            <MessageCircle size={14} /> WhatsApp Us
          </a>
        </div>
      </div>
      <div className="border-t border-white/10 py-5">
        <p className="container-x text-center text-xs text-ivory/60">
          © {new Date().getFullYear()} NestFinder. All rights reserved. Crafted with care in Pakistan.
        </p>
      </div>
    </footer>
  );
}
