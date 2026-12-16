export type BenefitKey = 'cashback' | 'rewards' | 'travel' | 'fees' | 'eligibility';

export interface CreditCard {
  id: string;
  name: string;
  bank: string;
  accent: string;
  accentSoft: string;
  network: string;
  annualFee: string;
  joiningFee: string;
  tagline: string;
  status: 'Verified name' | 'Information pending';
  benefits: Record<BenefitKey, string>;
}

export interface Bank {
  id: string;
  name: string;
  mark: string;
  tone: string;
  cards: CreditCard[];
}
