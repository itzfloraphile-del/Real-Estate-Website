export default function Logo({ className = '' }: { className?: string }) {
  return (
    <span className={`flex items-center gap-2 font-serif text-xl font-bold ${className}`}>
      <span className="grid h-9 w-9 place-items-center rounded-md bg-gold-500 text-white">N</span>
      <span><span className="text-navy-700">Nest</span><span className="text-gold-500">Finder</span></span>
    </span>
  );
}
