import { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { Search } from 'lucide-react';
import { CITIES, PROPERTY_TYPES, PRICE_BANDS } from '../lib/types';

export default function SearchBar({ variant = 'hero' }: { variant?: 'hero' | 'solid' }) {
  const navigate = useNavigate();
  const [city, setCity] = useState('');
  const [type, setType] = useState('');
  const [min, setMin] = useState('');
  const [max, setMax] = useState('');

  const submit = () => {
    const params = new URLSearchParams();
    if (city) params.set('city', city);
    if (type) params.set('type', type);
    if (min) params.set('minPrice', min);
    if (max) params.set('maxPrice', max);
    navigate(`/properties?${params.toString()}`);
  };

  const wrap = variant === 'hero'
    ? 'bg-white/95 rounded-xl shadow-navy-glow backdrop-blur'
    : 'bg-white rounded-xl border border-navy-100 shadow-card';

  return (
    <div className={`${wrap} p-3 animate-rise`}>
      <div className="grid gap-3 md:grid-cols-[1.2fr_1.2fr_1fr_1fr_auto]">
        <Select label="Location" value={city} onChange={setCity} options={CITIES.map((c) => ({ value: c, label: c }))} placeholder="All Cities" />
        <Select label="Property Type" value={type} onChange={setType} options={PROPERTY_TYPES} placeholder="All Types" />
        <Select label="Min Price" value={min} onChange={setMin} options={PRICE_BANDS.slice(0, -1).map((p) => ({ value: String(p), label: `Rs ${(p / 100000).toFixed(0)} Lac` }))} placeholder="No Min" />
        <Select label="Max Price" value={max} onChange={setMax} options={PRICE_BANDS.slice(1).map((p) => ({ value: String(p), label: `Rs ${(p / 10000000).toFixed(p < 10000000 ? 1 : 0)} Cr` }))} placeholder="No Max" />
        <button onClick={submit} className="btn-gold h-full self-end !px-5">
          <Search size={16} /> Search
        </button>
      </div>
    </div>
  );
}

function Select({ label, value, onChange, options, placeholder }: {
  label: string;
  value: string;
  onChange: (v: string) => void;
  options: { value: string; label: string }[];
  placeholder: string;
}) {
  return (
    <label className="block">
      <span className="label">{label}</span>
      <select value={value} onChange={(e) => onChange(e.target.value)} className="input cursor-pointer appearance-none bg-white pr-8">
        <option value="">{placeholder}</option>
        {options.map((o) => (
          <option key={o.value} value={o.value}>{o.label}</option>
        ))}
      </select>
    </label>
  );
}
