import iciciBankLogo from '@/assets/banks/icici-bank.png?inline';
import axisBankLogo from '@/assets/banks/axis-bank.png?inline';
import idfcFirstBankLogo from '@/assets/banks/idfc-first-bank.png?inline';
import indusIndBankLogo from '@/assets/banks/indusind-bank-ref.png?inline';
import federalBankLogo from '@/assets/banks/federal-bank-ref.png?inline';
import yesBankLogo from '@/assets/banks/yes-bank-ref.png?inline';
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

interface BankBrandTheme {
  primary: string;
  secondary: string;
  washStart: string;
  washEnd: string;
  pillBg: string;
  pillBorder: string;
  textColor: string;
  dotColor: string;
  logoSvg: string;
}

const BANK_BRAND_THEMES: Record<string, BankBrandTheme> = {
  'hdfc-bank': {
    primary: '#004C8F',
    secondary: '#ED232A',
    washStart: '#FFFFFF',
    washEnd: '#EAF2FB',
    pillBg: 'rgba(0, 76, 143, 0.08)',
    pillBorder: 'rgba(0, 76, 143, 0.22)',
    textColor: '#00386B',
    dotColor: '#ED232A',
    // Official HDFC Bank geometric square emblem
    logoSvg: `
      <g transform="translate(34, 126)">
        <rect x="0" y="0" width="96" height="96" fill="#ED232A" />
        <rect x="20" y="20" width="56" height="56" fill="#FFFFFF" />
        <rect x="33" y="33" width="30" height="30" fill="#004C8F" />
        <rect x="42" y="0" width="12" height="24" fill="#FFFFFF" />
        <rect x="42" y="72" width="12" height="24" fill="#FFFFFF" />
        <rect x="0" y="42" width="24" height="12" fill="#FFFFFF" />
        <rect x="72" y="42" width="24" height="12" fill="#FFFFFF" />
        <text x="116" y="46" fill="#004C8F" font-family="Manrope, system-ui, sans-serif" font-size="38" font-weight="900" letter-spacing="-1">HDFC</text>
        <text x="116" y="80" fill="#ED232A" font-family="Manrope, system-ui, sans-serif" font-size="28" font-weight="800" letter-spacing="1">BANK</text>
      </g>`,
  },
  'icici-bank': {
    primary: '#F37E20',
    secondary: '#B02A30',
    washStart: '#FFFDF9',
    washEnd: '#FCEFE6',
    pillBg: 'rgba(243, 126, 32, 0.1)',
    pillBorder: 'rgba(176, 42, 48, 0.24)',
    textColor: '#7C1D22',
    dotColor: '#F37E20',
    // Official ICICI Bank logo asset (Wikimedia Commons)
    logoSvg: `<image href="${iciciBankLogo}" x="34" y="140" width="372" height="75" preserveAspectRatio="xMinYMid meet" />`,
  },
  'sbi-card': {
    primary: '#00B5EF',
    secondary: '#004B8D',
    washStart: '#FFFFFF',
    washEnd: '#E7F6FD',
    pillBg: 'rgba(0, 181, 239, 0.1)',
    pillBorder: 'rgba(0, 75, 141, 0.22)',
    textColor: '#003B73',
    dotColor: '#00B5EF',
    // Official SBI keyhole circle emblem
    logoSvg: `
      <g transform="translate(34, 126)">
        <circle cx="46" cy="48" r="46" fill="#00B5EF" />
        <circle cx="46" cy="48" r="14" fill="#FFFFFF" />
        <rect x="41" y="56" width="10" height="39" fill="#FFFFFF" />
        <text x="112" y="56" fill="#004B8D" font-family="Manrope, system-ui, sans-serif" font-size="46" font-weight="900" letter-spacing="-1">SBI</text>
        <text x="112" y="82" fill="#008CC9" font-family="Manrope, system-ui, sans-serif" font-size="22" font-weight="700" letter-spacing="1.5">CARD</text>
      </g>`,
  },
  'axis-bank': {
    primary: '#97144D',
    secondary: '#ED1164',
    washStart: '#FFFDFE',
    washEnd: '#F8E9F0',
    pillBg: 'rgba(151, 20, 77, 0.09)',
    pillBorder: 'rgba(151, 20, 77, 0.24)',
    textColor: '#6D0E38',
    dotColor: '#ED1164',
    // Uploaded transparent Axis Bank logo (424x367, exact aspect ratio)
    logoSvg: `<image href="${axisBankLogo}" x="34" y="106" width="160" height="138" preserveAspectRatio="xMinYMid meet" />`,
  },
  'kotak-mahindra-bank': {
    primary: '#ED1C24',
    secondary: '#003874',
    washStart: '#FFFFFF',
    washEnd: '#FCEBEC',
    pillBg: 'rgba(237, 28, 36, 0.08)',
    pillBorder: 'rgba(237, 28, 36, 0.24)',
    textColor: '#002C5C',
    dotColor: '#ED1C24',
    // Official Kotak Mahindra Group vector logo (viewBox 0 0 300 90.192)
    logoSvg: `
      <g transform="translate(34, 124) scale(1.2)" fill-rule="evenodd">
        <path d="M0 45.096C0 20.192 23.474 0 52.434 0s52.432 20.192 52.432 45.096-23.474 45.096-52.432 45.096S0 70.003 0 45.096" fill="#003874" />
        <g fill="#ED1C24">
          <path d="M46.067 14.483l12.182-4.025.06 65.853-12.285 4.116.044-65.944m126.716 56.682c11.707 0 20.623-6.808 20.623-18.524 0-11.78-8.916-18.6-20.623-18.6-11.7 0-20.617 6.8-20.617 18.6 0 11.717 8.916 18.524 20.617 18.524zm0-8.578c-5.646 0-7.957-4.7-7.957-9.946 0-5.315 2.3-10 7.957-10s7.963 4.694 7.963 10c0 5.246-2.3 9.946-7.963 9.946m19.498-19.14h7v14.44c0 8.44 2.654 13.278 13.606 13.278 3.063 0 5.38-.4 7.7-.68l-.4-7.966c-1.224.203-2.517.475-3.74.475-3.88 0-4.903-2.18-4.903-6.47V43.447h8.575v-8.58h-8.575l-.003-12.27-12.038 4.3v7.97h-7.214v8.58m70.7 26.903h12.25V52.78h.134l9.802 17.57H300l-13.34-19.205 12.316-16.276h-13.403l-10.208 14.914h-.134v-27.14L262.98 26.9v43.46" />
          <path d="M119.55 70.35h12.254V52.78h.134l9.802 17.57h14.833l-13.34-19.205L155.55 34.87h-13.403L131.94 49.784h-.134v-27.14l-12.254 4.04V70.35m139.08.165c-.553-2.823-.7-5.65-.7-8.478v-13.37c0-10.96-7.923-14.9-17.082-14.9-5.302 0-9.918.756-14.324 2.55l.2 8.407c3.438-1.927 7.435-2.7 11.43-2.7 4.478 0 8.125 1.312 8.194 6.205a36.35 36.35 0 0 0-5.783-.481c-6.6 0-18.524 1.312-18.524 12.27 0 7.788 6.336 11.3 13.428 11.3 5.096 0 8.538-2 11.364-6.477H247c0 1.86.206 3.722.275 5.65h11.367zm-25.004-11.37c0-3.448 3.307-4.756 7.507-4.756 1.86 0 3.654.137 5.234.206 0 4.206-2.96 8.475-7.64 8.475-2.895 0-5.1-1.446-5.1-3.925" />
        </g>
        <path d="M91.866 49.636c-1.143 9.42-6.427 18.937-17.965 18.955-6.736.012-11.998-4.6-15.642-10.243v-6.536c4.56 2.264 8.822 4.694 13.993 4.768 6.37.094 12.13-2.355 14.512-6.945h5.103zm-38.57 5.915c-5.293 6.38-10.408 12.897-19.992 12.897-13.537 0-19.958-13.088-19.958-24.03 0-10.514 5.018-22.96 18.206-22.96 5.72 0 11.226 3.498 14.508 7.198l-.01 8.925c-2.742-1.846-8.884-3.657-12.894-3.722-8.363-.14-15.736 3.485-15.608 11.74.087 5.683 5.718 9.546 11.32 9.546 8.58 0 13.778-7.838 18.122-13.787a490.38 490.38 0 0 0 5.165-6.858c4.825-6.742 10.408-12.897 19.992-12.897 11.29 0 17.628 9.1 19.42 18.468h-5.1c-2.05-3.038-5.993-4.897-9.877-4.897-8.87 0-14.17 8.16-18.606 14.168l-4.7 6.208" fill="#FFFFFF" />
      </g>`,
  },
  'idfc-first-bank': {
    primary: '#9D1D27',
    secondary: '#18181B',
    washStart: '#FFFFFF',
    washEnd: '#F5EAEB',
    pillBg: 'rgba(157, 29, 39, 0.09)',
    pillBorder: 'rgba(157, 29, 39, 0.26)',
    textColor: '#18181B',
    dotColor: '#9D1D27',
    // Uploaded transparent IDFC FIRST Bank logo (345x138, exact aspect ratio)
    logoSvg: `<image href="${idfcFirstBankLogo}" x="34" y="114" width="305" height="122" preserveAspectRatio="xMinYMid meet" />`,
  },
  'indusind-bank': {
    primary: '#8D2426',
    secondary: '#C99A3A',
    washStart: '#FFFFFF',
    washEnd: '#F6ECE9',
    pillBg: 'rgba(141, 36, 38, 0.09)',
    pillBorder: 'rgba(141, 36, 38, 0.24)',
    textColor: '#5F1618',
    dotColor: '#C99A3A',
    // IndusInd Bank logo (bull emblem + IndusInd Bank wordmark, INDIE removed, 166x83, transparent)
    logoSvg: `<image href="${indusIndBankLogo}" x="34" y="116" width="240" height="120" preserveAspectRatio="xMinYMid meet" />`,
  },
  hsbc: {
    primary: '#DB0011',
    secondary: '#1A1A1A',
    washStart: '#FFFFFF',
    washEnd: '#FAE9EA',
    pillBg: 'rgba(219, 0, 17, 0.08)',
    pillBorder: 'rgba(219, 0, 17, 0.24)',
    textColor: '#1A1A1A',
    dotColor: '#DB0011',
    // Official HSBC red hexagon bowtie emblem
    logoSvg: `
      <g transform="translate(34, 126)">
        <rect x="0" y="18" width="112" height="60" fill="#FFFFFF" />
        <polygon points="0,48 28,18 28,78" fill="#DB0011" />
        <polygon points="112,48 84,18 84,78" fill="#DB0011" />
        <polygon points="28,18 84,18 56,48" fill="#DB0011" />
        <polygon points="28,78 84,78 56,48" fill="#DB0011" />
        <text x="132" y="62" fill="#1A1A1A" font-family="Manrope, system-ui, sans-serif" font-size="44" font-weight="900" letter-spacing="1.5">HSBC</text>
      </g>`,
  },
  'american-express': {
    primary: '#006FCF',
    secondary: '#002663',
    washStart: '#FFFFFF',
    washEnd: '#E7F2FC',
    pillBg: 'rgba(0, 111, 207, 0.09)',
    pillBorder: 'rgba(0, 111, 207, 0.24)',
    textColor: '#002663',
    dotColor: '#006FCF',
    // Official American Express blue square badge
    logoSvg: `
      <g transform="translate(34, 126)">
        <rect x="0" y="4" width="96" height="88" rx="8" fill="#006FCF" />
        <text x="48" y="44" text-anchor="middle" fill="#FFFFFF" font-family="Manrope, system-ui, sans-serif" font-size="18" font-weight="900" letter-spacing="1.2">AMER</text>
        <text x="48" y="64" text-anchor="middle" fill="#FFFFFF" font-family="Manrope, system-ui, sans-serif" font-size="18" font-weight="900" letter-spacing="1.2">EX</text>
        <text x="114" y="48" fill="#006FCF" font-family="Manrope, system-ui, sans-serif" font-size="30" font-weight="900" letter-spacing="-0.6">AMERICAN</text>
        <text x="114" y="76" fill="#002663" font-family="Manrope, system-ui, sans-serif" font-size="30" font-weight="900" letter-spacing="-0.6">EXPRESS</text>
      </g>`,
  },
  'au-small-finance-bank': {
    primary: '#5C2D91',
    secondary: '#F37021',
    washStart: '#FFFFFF',
    washEnd: '#F2ECF9',
    pillBg: 'rgba(92, 45, 145, 0.09)',
    pillBorder: 'rgba(92, 45, 145, 0.24)',
    textColor: '#441D72',
    dotColor: '#F37021',
    logoSvg: `
      <g transform="translate(34, 126)">
        <rect x="0" y="4" width="96" height="88" rx="18" fill="#5C2D91" />
        <text x="48" y="64" text-anchor="middle" fill="#FFFFFF" font-family="Manrope, system-ui, sans-serif" font-size="44" font-weight="900" letter-spacing="-1">AU</text>
        <rect x="20" y="74" width="56" height="6" rx="3" fill="#F37021" />
        <text x="114" y="48" fill="#5C2D91" font-family="Manrope, system-ui, sans-serif" font-size="28" font-weight="900" letter-spacing="-0.4">SMALL</text>
        <text x="114" y="74" fill="#F37021" font-family="Manrope, system-ui, sans-serif" font-size="20" font-weight="800" letter-spacing="0.8">FINANCE BANK</text>
      </g>`,
  },
  'yes-bank': {
    primary: '#005A9C',
    secondary: '#E31837',
    washStart: '#FFFFFF',
    washEnd: '#E9F2FA',
    pillBg: 'rgba(0, 90, 156, 0.09)',
    pillBorder: 'rgba(0, 90, 156, 0.24)',
    textColor: '#003E6E',
    dotColor: '#E31837',
    // Uploaded transparent YES BANK logo (416x97, exact aspect ratio)
    logoSvg: `<image href="${yesBankLogo}" x="34" y="134" width="372" height="87" preserveAspectRatio="xMinYMid meet" />`,
  },
  'federal-bank': {
    primary: '#004B8D',
    secondary: '#FDB913',
    washStart: '#FFFFFF',
    washEnd: '#EBF2FA',
    pillBg: 'rgba(0, 75, 141, 0.09)',
    pillBorder: 'rgba(0, 75, 141, 0.24)',
    textColor: '#003566',
    dotColor: '#FDB913',
    // Uploaded Federal Bank logo reference (348x275, exact aspect ratio)
    logoSvg: `<image href="${federalBankLogo}" x="34" y="98" width="190" height="150" preserveAspectRatio="xMinYMid meet" style="mix-blend-mode:multiply" />`,
  },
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

  const theme: BankBrandTheme = BANK_BRAND_THEMES[bank.id] ?? {
    primary: bank.tone,
    secondary: '#103B82',
    washStart: '#FFFFFF',
    washEnd: '#EAF2FB',
    pillBg: 'rgba(16, 59, 130, 0.08)',
    pillBorder: 'rgba(16, 59, 130, 0.2)',
    textColor: '#0F234B',
    dotColor: '#FFB900',
    logoSvg: `<text x="34" y="216" fill="#0F234B" font-family="Manrope, system-ui, -apple-system, sans-serif" font-size="40" font-weight="800" letter-spacing="-1.2">${mark}</text>`,
  };

  const svg = `
<svg xmlns="http://www.w3.org/2000/svg" width="440" height="440" viewBox="0 0 440 440">
  <defs>
    <linearGradient id="bankWash" x1="0%" y1="0%" x2="100%" y2="100%">
      <stop offset="0%" stop-color="${theme.washStart}" />
      <stop offset="100%" stop-color="${theme.washEnd}" />
    </linearGradient>
    <linearGradient id="topStrip" x1="0%" y1="0%" x2="100%" y2="0%">
      <stop offset="0%" stop-color="${theme.primary}" />
      <stop offset="100%" stop-color="${theme.secondary}" />
    </linearGradient>
    <linearGradient id="glassSheen" x1="0%" y1="0%" x2="100%" y2="100%">
      <stop offset="0%" stop-color="#FFFFFF" stop-opacity="0.34" />
      <stop offset="48%" stop-color="#FFFFFF" stop-opacity="0.02" />
      <stop offset="100%" stop-color="${theme.primary}" stop-opacity="0.08" />
    </linearGradient>
    <radialGradient id="cornerGlow" cx="92%" cy="10%" r="48%">
      <stop offset="0%" stop-color="${theme.secondary}" stop-opacity="0.16" />
      <stop offset="100%" stop-color="${theme.secondary}" stop-opacity="0" />
    </radialGradient>
  </defs>

  <rect width="440" height="440" rx="24" fill="url(#bankWash)" />
  <rect width="440" height="440" rx="24" fill="url(#cornerGlow)" />
  <rect width="440" height="440" rx="24" fill="url(#glassSheen)" />
  <rect x="0" y="0" width="440" height="10" fill="url(#topStrip)" />

  <rect x="34" y="36" width="${pillW}" height="34" rx="17" fill="${theme.pillBg}" stroke="${theme.pillBorder}" stroke-width="1.5" />
  <text x="${34 + pillW / 2}" y="58" text-anchor="middle" fill="${theme.textColor}" font-family="ui-monospace, SFMono-Regular, Menlo, monospace" font-size="14" font-weight="700" letter-spacing="2">${mark}</text>

  <circle cx="394" cy="53" r="7" fill="${theme.dotColor}" opacity="0.98" />

  ${theme.logoSvg}

  <rect x="34" y="258" width="96" height="5" rx="2.5" fill="url(#topStrip)" />

  <text x="34" y="348" fill="${theme.textColor}" font-family="Manrope, system-ui, -apple-system, sans-serif" font-size="25" font-weight="800" letter-spacing="-0.6">${title}</text>
  <text x="34" y="382" fill="${theme.textColor}" fill-opacity="0.7" font-family="Manrope, system-ui, -apple-system, sans-serif" font-size="16" font-weight="600">${meta}</text>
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
<svg xmlns="http://www.w3.org/2000/svg" width="372" height="212" viewBox="0 0 372 212">
  <defs>
    <linearGradient id="glassSheen" x1="0%" y1="0%" x2="100%" y2="100%">
      <stop offset="0%" stop-color="#FFFFFF" stop-opacity="0.22" />
      <stop offset="48%" stop-color="#FFFFFF" stop-opacity="0.04" />
      <stop offset="100%" stop-color="#FFFFFF" stop-opacity="0.12" />
    </linearGradient>
    <linearGradient id="miniFace" x1="0%" y1="0%" x2="100%" y2="100%">
      <stop offset="0%" stop-color="${accent}" />
      <stop offset="100%" stop-color="${accentSoft}" />
    </linearGradient>
  </defs>

  <rect width="372" height="212" rx="18" fill="url(#miniFace)" />
  <rect width="372" height="212" rx="18" fill="url(#glassSheen)" />
  <rect x="24" y="24" width="44" height="32" rx="6" fill="rgba(255,255,255,0.28)" stroke="rgba(255,255,255,0.48)" stroke-width="1" />
  <text x="348" y="46" text-anchor="end" fill="rgba(255,255,255,0.9)" font-family="ui-monospace, SFMono-Regular, Menlo, monospace" font-size="12" font-weight="700" letter-spacing="1.5">${network}</text>
  <text x="342" y="168" text-anchor="end" fill="rgba(255,255,255,0.24)" font-family="Manrope, system-ui, sans-serif" font-size="88" font-weight="800">${initial}</text>
  <text x="24" y="160" fill="#ffffff" font-family="Manrope, system-ui, sans-serif" font-size="22" font-weight="800" letter-spacing="-0.5">${name}</text>
  <text x="24" y="186" fill="rgba(255,255,255,0.88)" font-family="Manrope, system-ui, sans-serif" font-size="13" font-weight="600">${bank}</text>
</svg>`.trim();

  return `data:image/svg+xml;utf8,${encodeURIComponent(svg)}`;
}
