import type { Bank, CreditCard } from '@/types';

const unavailable = 'Information not available';

const createCard = (bank: string, name: string, accent: string, accentSoft: string, network: string): CreditCard => ({
  id: name.toLowerCase().replace(/ /g, '-'),
  name,
  bank,
  accent,
  accentSoft,
  network,
  annualFee: unavailable,
  joiningFee: unavailable,
  tagline: 'Explore the details that matter before you decide.',
  status: 'Verified name',
  benefits: {
    cashback: unavailable,
    rewards: unavailable,
    travel: unavailable,
    fees: unavailable,
    eligibility: unavailable,
  },
});

const bankCards: Record<string, CreditCard[]> = {
  'HDFC Bank': [
    createCard('HDFC Bank', 'Regalia Gold', '#d5ae68', '#293f54', 'VISA'),
    createCard('HDFC Bank', 'Millennia', '#31c9b5', '#12394a', 'VISA'),
    createCard('HDFC Bank', 'Diners Club Privilege', '#a7b4c8', '#283044', 'DINERS CLUB'),
    createCard('HDFC Bank', 'Infinia', '#e5c88d', '#222a34', 'VISA INFINITE'),
    createCard('HDFC Bank', 'MoneyBack+', '#62b7d1', '#142d3e', 'VISA'),
  ],
  'ICICI Bank': [
    createCard('ICICI Bank', 'Amazon Pay ICICI', '#e49b5f', '#522f29', 'VISA'),
    createCard('ICICI Bank', 'Coral', '#6bc7c0', '#1a3b45', 'VISA'),
    createCard('ICICI Bank', 'Rubyx', '#e67d83', '#4a2935', 'VISA'),
    createCard('ICICI Bank', 'Sapphiro', '#9cb5e1', '#28365b', 'VISA'),
    createCard('ICICI Bank', 'Emeralde', '#d4bd88', '#24342e', 'VISA INFINITE'),
  ],
  'SBI Card': [
    createCard('SBI Card', 'Cashback SBI Card', '#52c0b4', '#123a40', 'VISA'),
    createCard('SBI Card', 'SimplyCLICK', '#79a9e8', '#1c3760', 'VISA'),
    createCard('SBI Card', 'SimplySAVE', '#efb35e', '#49352a', 'VISA'),
    createCard('SBI Card', 'PRIME', '#d6af69', '#302d37', 'VISA'),
    createCard('SBI Card', 'ELITE', '#cfd7df', '#263342', 'VISA'),
  ],
  'Axis Bank': [
    createCard('Axis Bank', 'ACE', '#e4a653', '#4a3125', 'VISA'),
    createCard('Axis Bank', 'Airtel Axis Bank', '#ef706d', '#4b2636', 'VISA'),
    createCard('Axis Bank', 'Flipkart Axis Bank', '#75b2dd', '#1c3c54', 'VISA'),
    createCard('Axis Bank', 'SELECT', '#d7ad68', '#2e3141', 'VISA'),
    createCard('Axis Bank', 'Magnus', '#b6a6e7', '#393351', 'VISA INFINITE'),
  ],
};

const bankDefinitions = [
  ['HDFC Bank', 'HDFC', '#2fc6b5'],
  ['ICICI Bank', 'ICICI', '#ef8f4c'],
  ['SBI Card', 'SBI', '#4f99e4'],
  ['Axis Bank', 'AXIS', '#e85f68'],
  ['Kotak Mahindra Bank', 'KOTAK', '#d8ad65'],
  ['IDFC FIRST Bank', 'IDFC', '#66b3d5'],
  ['IndusInd Bank', 'INDUS', '#b9a3e2'],
  ['HSBC', 'HSBC', '#dd6d70'],
  ['American Express', 'AMEX', '#6cc6c5'],
  ['AU Small Finance Bank', 'AU', '#e0b46c'],
  ['Yes Bank', 'YES', '#77a8df'],
  ['Federal Bank', 'FED', '#d8a171'],
] as const;

export const banks: Bank[] = bankDefinitions.map(([name, mark, tone]) => ({
  id: name.toLowerCase().replace(/ /g, '-'),
  name,
  mark,
  tone,
  cards: bankCards[name] ?? [],
}));

export const allCards = Object.values(bankCards).flat();
