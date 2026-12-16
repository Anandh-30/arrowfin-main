import arrowFinLogo from '@/assets/arrow-fin-logo.png';

interface ArrowFinLogoProps {
  compact?: boolean;
}

export function ArrowFinLogo({ compact = false }: ArrowFinLogoProps) {
  return (
    <div
      className={`brand-lockup ${compact ? 'brand-lockup--compact' : ''}`}
      aria-label="ARROW FIN home"
    >
      <img
        src={arrowFinLogo}
        alt="ARROW FIN"
        className="brand-logo-img"
      />
    </div>
  );
}
