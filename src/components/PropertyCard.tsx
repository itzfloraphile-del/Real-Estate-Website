import { Link, useNavigate } from 'react-router-dom';
import { BedDouble, Bath, Maximize2, MapPin, Heart, Eye } from 'lucide-react';
import type { Property } from '../lib/types';
import { formatPKR, statusLabel, statusColor } from '../lib/types';
import { useCountUp, useInView, useTilt } from '../lib/hooks';
import { useAuth } from '../lib/auth';
import { useState } from 'react';
import { toggleSavedProperty } from '../lib/data';

export default function PropertyCard({ property, saved = false }: { property: Property; saved?: boolean; index?: number }) {
  const { profile } = useAuth();
  const navigate = useNavigate();
  const { ref: viewRef, inView } = useInView<HTMLDivElement>({ threshold: 0.4 });
  const price = useCountUp(property.price, 1400, inView);
  const tilt = useTilt<HTMLAnchorElement>(6);
  const [isSaved, setIsSaved] = useState(saved);
  const [imgLoaded, setImgLoaded] = useState(false);

  const onHeart = async (e: React.MouseEvent) => {
    e.preventDefault();
    e.stopPropagation();
    if (!profile) {
      navigate('/login');
      return;
    }
    const next = await toggleSavedProperty(profile.id, property.id, isSaved);
    setIsSaved(next);
  };

  const placeholder = 'https://images.pexels.com/photos/323780/pexels-photo-323780.jpeg?auto=compress&cs=tinysrgb&w=800';
  const img = property.images?.[0] || placeholder;

  return (
    <div ref={viewRef}>
      <Link
        to={`/properties/${property.id}`}
        {...tilt}
        className="card-3d group block overflow-hidden rounded-xl bg-white shadow-card"
      >
        <div className="relative h-56 overflow-hidden">
          {!imgLoaded && <div className="absolute inset-0 animate-pulse bg-navy-100/60" />}
          <img
            src={img}
            alt={property.title}
            loading="lazy"
            onLoad={() => setImgLoaded(true)}
            className="h-full w-full object-cover transition-transform duration-700 group-hover:scale-[1.06]"
          />
          <div className="absolute inset-0 bg-gradient-to-t from-navy-900/70 via-transparent to-transparent opacity-80" />
          <div className="absolute left-3 top-3 flex gap-2">
            <span className={`badge ${statusColor(property.status)}`}>{statusLabel(property.status)}</span>
            {property.is_new && <span className="badge animate-pulse-badge bg-gold-500 text-white">New Listing</span>}
            {property.is_featured && <span className="badge bg-navy-600 text-white">Featured</span>}
          </div>
          <button
            onClick={onHeart}
            aria-label="Save property"
            className={`absolute right-3 top-3 grid h-9 w-9 place-items-center rounded-full backdrop-blur transition ${
              isSaved ? 'bg-gold-500 text-white' : 'bg-white/80 text-navy-700 hover:bg-white'
            }`}
          >
            <Heart size={16} className={isSaved ? 'fill-white' : ''} />
          </button>
          <div className="absolute bottom-3 left-3 right-3 flex items-center justify-between">
            <span className="font-mono text-2xl font-bold text-gold-400 drop-shadow">{formatPKR(price)}</span>
            <span className="flex items-center gap-1 text-xs text-white/90">
              <Eye size={12} /> {property.views ?? 0}
            </span>
          </div>
        </div>
        <div className="space-y-3 p-4">
          <div>
            <h3 className="font-serif text-lg font-semibold text-navy-700 line-clamp-1">{property.title}</h3>
            <p className="mt-1 flex items-center gap-1 text-xs text-coolgray">
              <MapPin size={12} /> {property.address || property.city}
            </p>
          </div>
          <div className="flex items-center gap-4 border-y border-navy-100 py-3 text-sm text-charcoal">
            <span className="flex items-center gap-1"><BedDouble size={14} className="text-gold-500" /> {property.bedrooms}</span>
            <span className="flex items-center gap-1"><Bath size={14} className="text-gold-500" /> {property.bathrooms}</span>
            <span className="flex items-center gap-1"><Maximize2 size={14} className="text-gold-500" /> {property.area?.toLocaleString()} sqft</span>
          </div>
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-2">
              {property.agent?.avatar_url && (
                <img src={property.agent.avatar_url} alt={property.agent.name} className="h-8 w-8 rounded-full object-cover" />
              )}
              <span className="text-xs text-coolgray">{property.agent?.name || 'NestFinder'}</span>
            </div>
            <span className="text-xs font-semibold uppercase tracking-wide text-gold-600 group-hover:text-gold-700">View Details →</span>
          </div>
        </div>
      </Link>
    </div>
  );
}
