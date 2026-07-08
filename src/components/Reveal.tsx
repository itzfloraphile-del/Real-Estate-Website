import { ReactNode } from 'react';
import { useInView } from '../lib/hooks';

export default function Reveal({ children, delay = 0, className = '', as: As = 'div' }: { children: ReactNode; delay?: number; className?: string; as?: any }) {
  const { ref, inView } = useInView<HTMLDivElement>();
  return (
    <As
      ref={ref}
      style={{ animationDelay: `${delay}ms`, transitionDelay: `${delay}ms` }}
      className={`transition-all duration-700 ease-out ${inView ? 'translate-y-0 opacity-100' : 'translate-y-8 opacity-0'} ${className}`}
    >
      {children}
    </As>
  );
}
