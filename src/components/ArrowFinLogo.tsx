import { ArrowUpRight } from 'lucide-react';

interface ArrowFinLogoProps {
  compact?: boolean;
}

export function ArrowFinLogo({ compact = false }: ArrowFinLogoProps) {
  return (
    <div className={`brand-lockup ${compact ? 'brand-lockup--compact' : ''}`} aria-label="ArrowFin home">
      <span className="brand-mark"><ArrowUpRight size={compact ? 16 : 20} strokeWidth={3} /></span>
      <span className="brand-name">ARROW<span>FIN</span></span>
    </div>
  );
}
