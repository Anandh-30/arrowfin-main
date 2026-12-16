import type { Bank, CreditCard } from '@/types';

function escapeXml(value: string): string {
  return value
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;')
    .replace(/'/g, '&apos;');
}

const BANK_DISPLAY_TITLES: Record<string, string> = {
  'yes-bank': 'YES BANK',
};

export function createBankCardSvg(bank: Bank): string {
  const displayName = BANK_DISPLAY_TITLES[bank.id] ?? bank.name;
  const subtitle = bank.cards.length
    ? `${bank.cards.length} featured cards`
    : 'Discovery preview';
  const mark = escapeXml(bank.mark);
  const title = escapeXml(displayName);
  const meta = escapeXml(subtitle);
  const pillW = Math.max(84, mark.length * 15 + 34);

  const svg = `
<svg xmlns="http://www.w3.org/2000/svg" width="440" height="440" viewBox="0 0 440 440">
  <defs>
    <linearGradient id="glassSurface" x1="0%" y1="0%" x2="100%" y2="100%">
      <stop offset="0%" stop-color="#FFFFFF" stop-opacity="0.78" />
      <stop offset="55%" stop-color="#FFF9E9" stop-opacity="0.68" />
      <stop offset="100%" stop-color="#FFF5D9" stop-opacity="0.74" />
    </linearGradient>
    <linearGradient id="glassSheen" x1="0%" y1="0%" x2="100%" y2="100%">
      <stop offset="0%" stop-color="#FFFFFF" stop-opacity="0.58" />
      <stop offset="42%" stop-color="#E8C979" stop-opacity="0.14" />
      <stop offset="100%" stop-color="#FFFFFF" stop-opacity="0.22" />
    </linearGradient>
    <radialGradient id="glow" cx="86%" cy="16%" r="55%">
      <stop offset="0%" stop-color="#E8C979" stop-opacity="0.26" />
      <stop offset="60%" stop-color="#C69B45" stop-opacity="0.08" />
      <stop offset="100%" stop-color="#FFFFFF" stop-opacity="0" />
    </radialGradient>
    <linearGradient id="accentBar" x1="0%" y1="0%" x2="100%" y2="0%">
      <stop offset="0%" stop-color="#C69B45" />
      <stop offset="100%" stop-color="#E8C979" />
    </linearGradient>
  </defs>

  <rect width="440" height="440" rx="24" fill="url(#glassSurface)" />
  <rect width="440" height="440" rx="24" fill="url(#glassSheen)" />
  <rect width="440" height="440" rx="24" fill="url(#glow)" />
  <rect x="1.5" y="1.5" width="437" height="437" rx="22.5" fill="none" stroke="rgba(255,255,255,0.88)" stroke-width="2" />
  <rect x="3" y="3" width="434" height="434" rx="21" fill="none" stroke="rgba(198,155,69,0.28)" stroke-width="1" />

  <rect x="34" y="34" width="${pillW}" height="36" rx="18" fill="rgba(255,255,255,0.72)" stroke="rgba(198,155,69,0.32)" stroke-width="1.5" />
  <text x="${34 + pillW / 2}" y="57" text-anchor="middle" fill="#B58A36" font-family="ui-monospace, SFMono-Regular, Menlo, monospace" font-size="15" font-weight="700" letter-spacing="2.2">${mark}</text>

  <circle cx="394" cy="52" r="7" fill="#C69B45" opacity="0.88" />

  <text x="34" y="216" fill="#292719" font-family="Manrope, system-ui, -apple-system, sans-serif" font-size="40" font-weight="800" letter-spacing="-1.2">${mark}</text>
  <rect x="34" y="238" width="64" height="4" rx="2" fill="url(#accentBar)" />

  <text x="34" y="348" fill="#292719" font-family="Manrope, system-ui, -apple-system, sans-serif" font-size="25" font-weight="700" letter-spacing="-0.6">${title}</text>
  <text x="34" y="382" fill="#77715F" font-family="Manrope, system-ui, -apple-system, sans-serif" font-size="16" font-weight="600">${meta}</text>
</svg>`.trim();

  return `data:image/svg+xml;utf8,${encodeURIComponent(svg)}`;
}

export function createCreditCardSvg(card: CreditCard): string {
  const name = escapeXml(card.name);
  const bank = escapeXml(card.bank);
  const network = escapeXml(card.network);
  const accent = escapeXml(card.accent);
  const accentSoft = escapeXml(card.accentSoft);
  const initial = escapeXml(card.name.slice(0, 1).toUpperCase());

  const svg = `
<svg xmlns="http://www.w3.org/2000/svg" width="440" height="440" viewBox="0 0 440 440">
  <defs>
    <linearGradient id="glassSurface" x1="0%" y1="0%" x2="100%" y2="100%">
      <stop offset="0%" stop-color="#FFFFFF" stop-opacity="0.78" />
      <stop offset="55%" stop-color="#FFF9E9" stop-opacity="0.68" />
      <stop offset="100%" stop-color="#FFF5D9" stop-opacity="0.74" />
    </linearGradient>
    <linearGradient id="glassSheen" x1="0%" y1="0%" x2="100%" y2="100%">
      <stop offset="0%" stop-color="#FFFFFF" stop-opacity="0.58" />
      <stop offset="42%" stop-color="#E8C979" stop-opacity="0.14" />
      <stop offset="100%" stop-color="#FFFFFF" stop-opacity="0.22" />
    </linearGradient>
    <linearGradient id="miniFace" x1="0%" y1="0%" x2="100%" y2="100%">
      <stop offset="0%" stop-color="${accent}" />
      <stop offset="100%" stop-color="${accentSoft}" />
    </linearGradient>
    <radialGradient id="cardGlow" cx="84%" cy="16%" r="55%">
      <stop offset="0%" stop-color="#E8C979" stop-opacity="0.24" />
      <stop offset="60%" stop-color="#C69B45" stop-opacity="0.08" />
      <stop offset="100%" stop-color="#FFFFFF" stop-opacity="0" />
    </radialGradient>
  </defs>

  <rect width="440" height="440" rx="24" fill="url(#glassSurface)" />
  <rect width="440" height="440" rx="24" fill="url(#glassSheen)" />
  <rect width="440" height="440" rx="24" fill="url(#cardGlow)" />
  <rect x="1.5" y="1.5" width="437" height="437" rx="22.5" fill="none" stroke="rgba(255,255,255,0.88)" stroke-width="2" />
  <rect x="3" y="3" width="434" height="434" rx="21" fill="none" stroke="rgba(198,155,69,0.28)" stroke-width="1" />

  <rect x="34" y="32" width="132" height="32" rx="16" fill="rgba(255,255,255,0.72)" stroke="rgba(198,155,69,0.32)" stroke-width="1.5" />
  <text x="100" y="53" text-anchor="middle" fill="#B58A36" font-family="ui-monospace, SFMono-Regular, Menlo, monospace" font-size="13" font-weight="700" letter-spacing="1.6">${network}</text>
  <circle cx="394" cy="48" r="6" fill="#C69B45" opacity="0.88" />

  <g transform="translate(34, 88)">
    <rect width="372" height="212" rx="18" fill="url(#miniFace)" opacity="0.96" />
    <rect x="1" y="1" width="370" height="210" rx="17" fill="none" stroke="rgba(255,255,255,0.52)" stroke-width="1.5" />
    <rect x="24" y="24" width="44" height="32" rx="6" fill="rgba(255,255,255,0.28)" stroke="rgba(255,255,255,0.48)" stroke-width="1" />
    <text x="348" y="46" text-anchor="end" fill="rgba(255,255,255,0.9)" font-family="ui-monospace, SFMono-Regular, Menlo, monospace" font-size="12" font-weight="700" letter-spacing="1.5">${network}</text>
    <text x="342" y="168" text-anchor="end" fill="rgba(255,255,255,0.24)" font-family="Manrope, system-ui, sans-serif" font-size="88" font-weight="800">${initial}</text>
    <text x="24" y="160" fill="#ffffff" font-family="Manrope, system-ui, sans-serif" font-size="22" font-weight="800" letter-spacing="-0.5">${name}</text>
    <text x="24" y="186" fill="rgba(255,255,255,0.88)" font-family="Manrope, system-ui, sans-serif" font-size="13" font-weight="600">${bank}</text>
  </g>

  <text x="34" y="356" fill="#292719" font-family="Manrope, system-ui, -apple-system, sans-serif" font-size="22" font-weight="700" letter-spacing="-0.4">${name}</text>
  <text x="34" y="388" fill="#77715F" font-family="Manrope, system-ui, -apple-system, sans-serif" font-size="14" font-weight="600">${bank} · Click for benefits</text>
</svg>`.trim();

  return `data:image/svg+xml;utf8,${encodeURIComponent(svg)}`;
}
