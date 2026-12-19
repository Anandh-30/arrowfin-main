export interface HelpFaqItem {
  question: string;
  answer: string;
  /** Flagged when factual confirmation from the business is still pending */
  needsConfirmation?: boolean;
}

/**
 * Shared configurable FAQ list for ArrowFin Home and Help & FAQs pages.
 * Answers reuse verified details already present on the ArrowFin website;
 * items without confirmed details are flagged with `needsConfirmation: true`.
 */
export const HELP_FAQS: HelpFaqItem[] = [
  {
    question: 'Is it safe to pay my bills through ArrowFin?',
    answer:
      'ArrowFin will never ask for your OTP, PIN or CVV over phone, SMS, email or WhatsApp, and every charge is explained in writing.',
  },
  {
    question: "Which banks' credit cards can you pay?",
    answer:
      'ArrowFin currently features HDFC Bank, ICICI Bank, SBI Card, Axis Bank, Kotak Mahindra Bank, IDFC FIRST Bank, IndusInd Bank, HSBC, American Express, AU Small Finance Bank, Yes Bank, and Federal Bank. Please confirm specific card support with our Saidapet counter.',
  },
  {
    question: 'Which bills can you pay for me?',
    answer:
      'We handle Credit Card, EB Bill, Water Bill, Gas, Mobile, DTH, Broadband, Insurance, EMI, FASTag, Rent, Education Fees, and Property Tax.',
  },
  {
    question: 'How long does a payment take?',
    answer:
      'Confirmation pending — please contact our Saidapet team on +91 93458 52029 or WhatsApp for processing timelines.',
    needsConfirmation: true,
  },
  {
    question: 'Are there any charges?',
    answer:
      'Every charge is explained in writing before you proceed. For exact service-wise charges, please confirm with our Saidapet counter on +91 93458 52029 or WhatsApp.',
    needsConfirmation: true,
  },
  {
    question: 'What if a payment fails?',
    answer:
      'Confirmation pending — please contact our Saidapet team on +91 93458 52029 or arrowfin.chennai@gmail.com for assistance.',
    needsConfirmation: true,
  },
  {
    question: 'How do I get a receipt?',
    answer:
      'Confirmation pending — please ask our Saidapet counter on +91 93458 52029 or WhatsApp about receipt delivery.',
    needsConfirmation: true,
  },
  {
    question: 'Do I have to visit the branch?',
    answer:
      'You can call (+91 93458 52029), WhatsApp, email (arrowfin.chennai@gmail.com), or visit our Saidapet branch at 2nd Floor, Jeenis Road, Saidapet, Chennai – 600 015. Confirmation pending on which services require an in-person visit.',
    needsConfirmation: true,
  },
  {
    question: 'What details should I keep ready?',
    answer:
      'Confirmation pending — please check with our team on +91 93458 52029 or WhatsApp for the exact details needed for your bill. Remember: ArrowFin will never ask for your OTP, PIN or CVV.',
    needsConfirmation: true,
  },
  {
    question: 'When are you open?',
    answer: 'Mon – Sat: 11:00 AM – 8:00 PM. Sunday: Closed.',
  },
];
