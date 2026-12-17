import { AnimatePresence, motion } from 'framer-motion';
import {
  ArrowRight,
  ChevronRight,
  MessageCircle,
  Minus,
  Phone,
  Plus,
  ShieldAlert,
} from 'lucide-react';
import { useState } from 'react';
import type { SitePage } from '@/components/Footer';
import './HelpPage.css';

export interface HelpPageProps {
  onNavigate: (page: SitePage, sectionId?: string, preselectService?: string) => void;
}

export interface HelpFaqItem {
  question: string;
  answer: string;
  /** Flagged when factual confirmation from the business is still pending */
  needsConfirmation?: boolean;
}

/**
 * Configurable FAQ list for the Help & FAQs page.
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
      'Confirmation pending — please contact our Saidapet team on +91 93458 52029 or Sakthiksfeb12@gmail.com for assistance.',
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
      'You can call (+91 93458 52029), WhatsApp, email (Sakthiksfeb12@gmail.com), or visit our Saidapet branch at 2nd Floor, Jeenis Road, Saidapet, Chennai – 600 015. Confirmation pending on which services require an in-person visit.',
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

const SERVICE_LINKS = [
  'Credit Card',
  'EB Bill',
  'Water Bill',
  'Gas',
  'Mobile',
  'DTH',
  'Broadband',
  'Insurance',
  'EMI',
  'FASTag',
  'Rent',
  'Education Fees',
  'Property Tax',
];

export function HelpPage({ onNavigate }: HelpPageProps) {
  const [openIndex, setOpenIndex] = useState<number | null>(0);

  const toggleFaq = (index: number) => {
    setOpenIndex((current) => (current === index ? null : index));
  };

  return (
    <div className="help-page">
      {/* 1. Help Page Hero Section */}
      <section className="hp-hero">
        <div className="hp-hero-inner">
          <div className="hp-hero-copy">
            <nav className="hp-breadcrumb" aria-label="Breadcrumb">
              <button type="button" onClick={() => onNavigate('home', 'top')}>
                Home
              </button>
              <ChevronRight size={14} aria-hidden="true" />
              <span>Help</span>
            </nav>

            <span className="hp-eyebrow">HELP</span>
            <h1>Help &amp; FAQs</h1>
            <p className="hp-hero-lead">
              Answers to the questions we hear most. Can&apos;t find yours? Ask us on WhatsApp or
              give us a call.
            </p>

            <div className="hp-hero-actions">
              <a
                href="https://wa.me/919345852029"
                target="_blank"
                rel="noopener noreferrer"
                className="primary-button hp-whatsapp-btn"
              >
                <MessageCircle size={16} aria-hidden="true" />
                Ask on WhatsApp
              </a>
              <a href="tel:+919345852029" className="hp-phone-btn">
                <Phone size={15} aria-hidden="true" />
                +91 93458 52029
              </a>
            </div>
          </div>

          <div className="hp-hero-illustration" aria-hidden="true">
            <svg viewBox="0 0 320 320" fill="none" className="hp-lifebuoy-svg">
              <circle cx="160" cy="160" r="142" fill="rgba(255,255,255,0.06)" stroke="rgba(255,255,255,0.14)" />
              <circle cx="160" cy="160" r="108" stroke="#FFFFFF" strokeWidth="36" strokeOpacity="0.94" />
              {/* 4 Golden Yellow lifebuoy bands */}
              <path d="M132 55 A108 108 0 0 1 188 55" stroke="#FFB900" strokeWidth="36" />
              <path d="M265 132 A108 108 0 0 1 265 188" stroke="#FFB900" strokeWidth="36" />
              <path d="M188 265 A108 108 0 0 1 132 265" stroke="#FFB900" strokeWidth="36" />
              <path d="M55 188 A108 108 0 0 1 55 132" stroke="#FFB900" strokeWidth="36" />
              <circle cx="160" cy="160" r="68" fill="#08265C" stroke="rgba(255,185,0,0.45)" strokeWidth="2" />
              <text
                x="160"
                y="174"
                textAnchor="middle"
                fill="#FFB900"
                fontFamily="Manrope, system-ui, sans-serif"
                fontSize="44"
                fontWeight="800"
              >
                ?
              </text>
            </svg>
          </div>
        </div>
      </section>

      {/* 2 & 3. FAQ Accordion + Right-Side Service Information Card */}
      <section className="hp-content-section">
        <div className="hp-container hp-main-grid">
          {/* 2. Frequently Asked Questions */}
          <div className="hp-faq-column">
            <h2>Frequently asked questions</h2>
            <div className="hp-faq-list">
              {HELP_FAQS.map((item, index) => {
                const isOpen = openIndex === index;
                const panelId = `hp-faq-panel-${index}`;
                const buttonId = `hp-faq-btn-${index}`;
                return (
                  <div
                    key={item.question}
                    className={`hp-faq-item ${isOpen ? 'is-open' : ''}`}
                  >
                    <button
                      id={buttonId}
                      type="button"
                      className="hp-faq-trigger"
                      aria-expanded={isOpen}
                      aria-controls={panelId}
                      onClick={() => toggleFaq(index)}
                    >
                      <span>{item.question}</span>
                      <span className="hp-faq-icon" aria-hidden="true">
                        {isOpen ? <Minus size={17} /> : <Plus size={17} />}
                      </span>
                    </button>

                    <AnimatePresence initial={false}>
                      {isOpen && (
                        <motion.div
                          id={panelId}
                          role="region"
                          aria-labelledby={buttonId}
                          className="hp-faq-answer"
                          initial={{ height: 0, opacity: 0 }}
                          animate={{ height: 'auto', opacity: 1 }}
                          exit={{ height: 0, opacity: 0 }}
                          transition={{ duration: 0.22 }}
                        >
                          <div className="hp-faq-answer-inner">
                            <p>{item.answer}</p>
                            {item.needsConfirmation && (
                              <span className="hp-confirm-tag">
                                Pending content confirmation
                              </span>
                            )}
                          </div>
                        </motion.div>
                      )}
                    </AnimatePresence>
                  </div>
                );
              })}
            </div>
          </div>

          {/* 3. Right-Side Service Information Card */}
          <aside className="hp-side-column">
            <div className="hp-service-card">
              <h3>Questions about a specific bill?</h3>
              <p className="hp-service-desc">
                Each service page answers the questions we hear most about it.
              </p>

              <div className="hp-service-grid">
                {SERVICE_LINKS.map((service) => (
                  <button
                    key={service}
                    type="button"
                    className="hp-service-link"
                    onClick={() => onNavigate('contact', 'callback-form', service)}
                  >
                    <span>{service}</span>
                    <ArrowRight size={13} aria-hidden="true" />
                  </button>
                ))}
              </div>

              <div className="hp-safety-box" role="note">
                <ShieldAlert size={17} aria-hidden="true" />
                <p>
                  <strong>Stay safe:</strong> ArrowFin will never ask for your OTP, PIN or CVV.
                </p>
              </div>

              <div className="hp-see-also">
                <span>See also:</span>
                <button type="button" onClick={() => onNavigate('contact')}>
                  Refund &amp; Cancellation
                </button>
                <span aria-hidden="true">·</span>
                <button type="button" onClick={() => onNavigate('contact', 'branch-card')}>
                  Grievance Redressal
                </button>
              </div>
            </div>
          </aside>
        </div>
      </section>

      {/* 4. Bottom CTA Banner */}
      <section className="hp-cta-banner">
        <div className="hp-cta-inner">
          <h2>
            Your bills, handled. <span>Your time, yours.</span>
          </h2>
          <p>
            Tell us what you need and we will take care of it, carefully and on time. Mon – Sat:
            11:00 AM – 8:00 PM.
          </p>
          <div className="hp-cta-actions">
            <button
              type="button"
              className="primary-button hp-cta-primary"
              onClick={() => onNavigate('contact', 'callback-form')}
            >
              Pay My Bill
              <ArrowRight size={16} aria-hidden="true" />
            </button>
            <a
              href="https://wa.me/919345852029"
              target="_blank"
              rel="noopener noreferrer"
              className="hp-cta-secondary"
            >
              <MessageCircle size={15} aria-hidden="true" />
              WhatsApp us
            </a>
            <a href="tel:+919345852029" className="hp-cta-secondary">
              <Phone size={15} aria-hidden="true" />
              +91 93458 52029
            </a>
          </div>
        </div>
      </section>
    </div>
  );
}
