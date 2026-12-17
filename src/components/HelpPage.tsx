import { AnimatePresence, motion } from 'framer-motion';
import {
  ArrowRight,
  Check,
  ChevronRight,
  HelpCircle,
  MessageCircle,
  Minus,
  Phone,
  Plus,
  ShieldAlert,
} from 'lucide-react';
import { useEffect, useState } from 'react';
import type { SitePage } from '@/components/Footer';
import { HELP_FAQS } from '@/data/faqs';
import {
  sectionRevealVariants,
  staggerContainerVariants,
  staggerItemVariants,
  VIEWPORT_ONCE,
} from '@/lib/motion';
import './HelpPage.css';

export interface HelpPageProps {
  onNavigate: (page: SitePage, sectionId?: string, preselectService?: string) => void;
}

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

const HUB_CARDS = [
  { label: 'Payment Help', pos: 'hp-hub-card--1' },
  { label: 'Transaction Status', pos: 'hp-hub-card--2' },
  { label: 'Service Charges', pos: 'hp-hub-card--3' },
  { label: 'Refund Support', pos: 'hp-hub-card--4' },
  { label: 'Payment Receipt', pos: 'hp-hub-card--5' },
];

export function HelpPage({ onNavigate }: HelpPageProps) {
  const [openIndex, setOpenIndex] = useState<number | null>(0);
  const [activeHubIndex, setActiveHubIndex] = useState(0);
  const [hubResolved, setHubResolved] = useState(false);

  useEffect(() => {
    const prefersReducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    if (prefersReducedMotion) return;

    let resolveTimer: number | null = null;
    const cycleTimer = window.setInterval(() => {
      setHubResolved(true);
      resolveTimer = window.setTimeout(() => {
        setHubResolved(false);
        setActiveHubIndex((prev) => (prev + 1) % HUB_CARDS.length);
      }, 1800);
    }, 4400);

    return () => {
      window.clearInterval(cycleTimer);
      if (resolveTimer !== null) window.clearTimeout(resolveTimer);
    };
  }, []);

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

          <div className="hp-hero-illustration">
            <div className="hp-support-hub">
              <div className="hp-hub-glow" aria-hidden="true" />
              <span className="hp-hub-particle hp-hub-particle--1" aria-hidden="true" />
              <span className="hp-hub-particle hp-hub-particle--2" aria-hidden="true" />
              <span className="hp-hub-particle hp-hub-particle--3" aria-hidden="true" />
              <span className="hp-hub-particle hp-hub-particle--4" aria-hidden="true" />

              <div className="hp-hub-ring hp-hub-ring--outer" aria-hidden="true" />
              <div className="hp-hub-ring hp-hub-ring--mid" aria-hidden="true" />
              <div className="hp-hub-ring hp-hub-ring--inner" aria-hidden="true" />

              <div className={`hp-hub-core ${hubResolved ? 'is-resolved' : ''}`} aria-hidden="true">
                <AnimatePresence mode="wait">
                  {hubResolved ? (
                    <motion.span
                      key="hub-check"
                      className="hp-hub-symbol hp-hub-symbol--check"
                      initial={{ scale: 0.4, opacity: 0, rotate: -20 }}
                      animate={{ scale: 1, opacity: 1, rotate: 0 }}
                      exit={{ scale: 0.6, opacity: 0 }}
                      transition={{ duration: 0.28 }}
                    >
                      <Check size={34} strokeWidth={3} />
                    </motion.span>
                  ) : (
                    <motion.span
                      key="hub-q"
                      className="hp-hub-symbol"
                      initial={{ scale: 0.6, opacity: 0 }}
                      animate={{ scale: 1, opacity: 1 }}
                      exit={{ scale: 0.4, opacity: 0 }}
                      transition={{ duration: 0.25 }}
                    >
                      ?
                    </motion.span>
                  )}
                </AnimatePresence>
              </div>

              {HUB_CARDS.map((card, idx) => {
                const isSelected = idx === activeHubIndex && hubResolved;
                return (
                  <motion.div
                    key={card.label}
                    className={`hp-hub-card ${card.pos} ${isSelected ? 'is-selected' : ''}`}
                    initial={{ opacity: 0, scale: 0.84, y: 12 }}
                    animate={{ opacity: isSelected ? 0 : 1, scale: isSelected ? 0.72 : 1, y: 0 }}
                    whileHover={{ scale: 1.06, y: -4, rotateX: 5, rotateY: -5 }}
                    transition={{
                      duration: 0.45,
                      delay: isSelected ? 0.25 : 0.18 + idx * 0.16,
                    }}
                  >
                    <HelpCircle size={13} aria-hidden="true" />
                    <span>{card.label}</span>
                  </motion.div>
                );
              })}
            </div>
          </div>
        </div>
      </section>

      {/* 2 & 3. FAQ Accordion + Right-Side Service Information Card */}
      <section className="hp-content-section">
        <div className="hp-container hp-main-grid">
          {/* 2. Frequently Asked Questions */}
          <div className="hp-faq-column">
            <h2>Frequently asked questions</h2>
            <motion.div
              className="hp-faq-list"
              variants={staggerContainerVariants}
              initial="hidden"
              whileInView="visible"
              viewport={VIEWPORT_ONCE}
            >
              {HELP_FAQS.map((item, index) => {
                const isOpen = openIndex === index;
                const panelId = `hp-faq-panel-${index}`;
                const buttonId = `hp-faq-btn-${index}`;
                return (
                  <motion.div
                    key={item.question}
                    variants={staggerItemVariants}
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
                  </motion.div>
                );
              })}
            </motion.div>
          </div>

          {/* 3. Right-Side Service Information Card */}
          <motion.aside
            className="hp-side-column"
            variants={sectionRevealVariants}
            initial="hidden"
            whileInView="visible"
            viewport={VIEWPORT_ONCE}
          >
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
          </motion.aside>
        </div>
      </section>

      {/* 4. Bottom CTA Banner */}
      <motion.section
        className="hp-cta-banner"
        variants={sectionRevealVariants}
        initial="hidden"
        whileInView="visible"
        viewport={VIEWPORT_ONCE}
      >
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
      </motion.section>
    </div>
  );
}
