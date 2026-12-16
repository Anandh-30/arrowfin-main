import { motion, useReducedMotion } from 'framer-motion';
import {
  BadgePercent,
  CreditCard as CreditCardIcon,
  Info,
  Plane,
  ShieldCheck,
  Sparkles,
  X,
  type LucideIcon,
} from 'lucide-react';
import { useEffect } from 'react';
import { CloudLayer } from '@/components/CloudFormation';
import type { CreditCard } from '@/types';
import './CreditCardBenefitsModal.css';

export interface CreditCardBenefitsModalProps {
  card: CreditCard;
  onClose: () => void;
  onCompare: () => void;
  isCompared: boolean;
}

const UNAVAILABLE = 'Information not available';

interface BenefitEntry {
  key: string;
  label: string;
  value: string;
  Icon: LucideIcon;
}

function isAvailable(value: string | undefined): value is string {
  return Boolean(value && value.trim() && value.trim() !== UNAVAILABLE);
}

export function CreditCardBenefitsModal({
  card,
  onClose,
  onCompare,
  isCompared,
}: CreditCardBenefitsModalProps) {
  const prefersReducedMotion = useReducedMotion();

  useEffect(() => {
    const previousOverflow = document.body.style.overflow;
    document.body.style.overflow = 'hidden';

    const handleKeyDown = (event: KeyboardEvent) => {
      if (event.key === 'Escape') {
        onClose();
      }
    };

    window.addEventListener('keydown', handleKeyDown);
    return () => {
      document.body.style.overflow = previousOverflow;
      window.removeEventListener('keydown', handleKeyDown);
    };
  }, [onClose]);

  const candidateBenefits: BenefitEntry[] = [
    {
      key: 'cashback',
      label: 'Cashback',
      value: card.benefits.cashback,
      Icon: BadgePercent,
    },
    {
      key: 'rewards',
      label: 'Reward Points',
      value: card.benefits.rewards,
      Icon: Sparkles,
    },
    {
      key: 'travel',
      label: 'Travel & Lounge',
      value: card.benefits.travel,
      Icon: Plane,
    },
    {
      key: 'eligibility',
      label: 'Eligibility',
      value: card.benefits.eligibility,
      Icon: ShieldCheck,
    },
  ];

  const verifiedBenefits = candidateBenefits
    .filter((item) => isAvailable(item.value))
    .slice(0, 4);

  return (
    <motion.div
      className="cc-modal-backdrop"
      initial={
        prefersReducedMotion
          ? { opacity: 0 }
          : { opacity: 0, backdropFilter: 'blur(0px)' }
      }
      animate={
        prefersReducedMotion
          ? { opacity: 1 }
          : { opacity: 1, backdropFilter: 'blur(14px)' }
      }
      exit={
        prefersReducedMotion
          ? { opacity: 0 }
          : {
              opacity: 0,
              backdropFilter: 'blur(0px)',
              transition: { duration: 0.88, ease: [0.4, 0, 0.2, 1] },
            }
      }
      transition={{
        duration: prefersReducedMotion ? 0.15 : 0.4,
        ease: [0.22, 1, 0.36, 1],
      }}
      onClick={onClose}
      role="dialog"
      aria-modal="true"
      aria-labelledby="cc-modal-title"
    >
      {!prefersReducedMotion && <CloudLayer />}

      <motion.div
        className="cc-modal"
        initial={
          prefersReducedMotion
            ? { opacity: 0 }
            : { opacity: 0, scale: 0.94, y: 18, filter: 'blur(8px)' }
        }
        animate={
          prefersReducedMotion
            ? { opacity: 1 }
            : {
                opacity: 1,
                scale: 1,
                y: 0,
                filter: 'blur(0px)',
                transition: {
                  delay: 1.08,
                  duration: 0.72,
                  ease: [0.22, 1, 0.36, 1],
                },
              }
        }
        exit={
          prefersReducedMotion
            ? { opacity: 0 }
            : {
                opacity: 0,
                scale: 0.94,
                y: 10,
                filter: 'blur(8px)',
                transition: { duration: 0.38, ease: [0.4, 0, 0.2, 1] },
              }
        }
        onClick={(event) => event.stopPropagation()}
      >
        <button
          type="button"
          className="cc-modal-close"
          onClick={onClose}
          aria-label="Close card benefits"
        >
          <X size={16} />
        </button>

        <aside className="cc-modal-left">
          <div
            className="cc-modal-card-visual"
            style={{
              background: `linear-gradient(135deg, ${card.accent}, ${card.accentSoft})`,
            }}
          >
            <div className="cc-modal-card-top">
              <span className="cc-modal-chip" aria-hidden="true" />
              <span className="cc-modal-network">{card.network}</span>
            </div>
            <div className="cc-modal-card-bottom">
              <strong>{card.name}</strong>
              <span>{card.bank}</span>
            </div>
          </div>

          <div className="cc-modal-meta-box">
            <div className="cc-modal-meta-row">
              <span>Joining fee</span>
              <strong>{card.joiningFee || UNAVAILABLE}</strong>
            </div>
            <div className="cc-modal-meta-row">
              <span>Annual fee</span>
              <strong>{card.annualFee || UNAVAILABLE}</strong>
            </div>
            <div className="cc-modal-meta-row">
              <span>Status</span>
              <strong>{card.status}</strong>
            </div>
          </div>

          <div className="cc-modal-left-actions">
            <button
              type="button"
              className={`secondary-button ${isCompared ? 'is-added' : ''}`}
              onClick={onCompare}
            >
              {isCompared ? 'Added to compare' : 'Add to compare'}
            </button>
            <button type="button" className="primary-button" onClick={onClose}>
              Back to cards
            </button>
          </div>
        </aside>

        <div className="cc-modal-right">
          <header className="cc-modal-header">
            <span className="eyebrow">
              <CreditCardIcon size={12} /> {card.bank}
            </span>
            <h2 id="cc-modal-title">{card.name}</h2>
            <p className="cc-modal-desc">{card.tagline}</p>
          </header>

          <section className="cc-modal-section">
            <h3 className="cc-modal-section-title">
              <Sparkles size={12} /> Key Benefits
            </h3>

            {verifiedBenefits.length > 0 ? (
              <div className="cc-modal-grid">
                {verifiedBenefits.map(({ key, label, value, Icon }) => (
                  <div className="cc-modal-field" key={key}>
                    <div className="cc-modal-field-head">
                      <Icon size={13} />
                      <span>{label}</span>
                    </div>
                    <strong>{value}</strong>
                  </div>
                ))}
              </div>
            ) : (
              <div className="cc-modal-unavailable-note">
                <Info size={15} />
                <div>
                  <strong>Verified benefit details not yet available</strong>
                  <p>
                    We only display verified cashback, reward, travel, and fee details.
                    Confirm current terms directly with {card.bank} before applying.
                  </p>
                </div>
              </div>
            )}
          </section>

          <p className="cc-modal-footnote">
            <Info size={12} /> Shown for discovery only. Confirm current fees and eligibility with {card.bank}.
          </p>
        </div>
      </motion.div>
    </motion.div>
  );
}

export default CreditCardBenefitsModal;
