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
import { useCallback, useEffect, useLayoutEffect, useRef, useState } from 'react';
import type { CreditCard } from '@/types';
import './ThoughtCloudModal.css';

export interface ThoughtBubbleProps {
  size: number;
  left: number;
  top: number;
  enterDelay: number;
  exitDelay: number;
  reducedMotion: boolean;
}

export function ThoughtBubble({
  size,
  left,
  top,
  enterDelay,
  exitDelay,
  reducedMotion,
}: ThoughtBubbleProps) {
  return (
    <motion.div
      className="tc-bubble"
      style={{
        width: `${size}px`,
        height: `${size}px`,
        left: `${left - size / 2}px`,
        top: `${top - size / 2}px`,
      }}
      initial={reducedMotion ? { opacity: 0 } : { scale: 0, opacity: 0 }}
      animate={
        reducedMotion
          ? { opacity: 1 }
          : {
              scale: 1,
              opacity: 1,
              transition: {
                delay: enterDelay,
                duration: 0.3,
                ease: [0.22, 1, 0.36, 1],
              },
            }
      }
      exit={
        reducedMotion
          ? { opacity: 0 }
          : {
              scale: 0,
              opacity: 0,
              transition: {
                delay: exitDelay,
                duration: 0.22,
                ease: [0.4, 0, 0.2, 1],
              },
            }
      }
      aria-hidden="true"
    />
  );
}

export interface ThoughtCloudModalProps {
  card: CreditCard;
  anchorEl?: HTMLElement | null;
  onClose: () => void;
  onCompare: () => void;
  isCompared: boolean;
}

interface AnchorBox {
  left: number;
  top: number;
  right: number;
  bottom: number;
  width: number;
  height: number;
}

interface PopupPosition {
  cloudLeft: number;
  cloudTop: number;
  cloudWidth: number;
  placement: 'above' | 'below';
  bubbles: Array<{ size: number; left: number; top: number }>;
  originX: number;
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

function clamp(val: number, min: number, max: number): number {
  return Math.min(max, Math.max(min, val));
}

function getCardScreenRect(el: HTMLElement): AnchorBox {
  const frames = el.querySelectorAll('.circular-carousel__frame');
  if (frames.length > 0) {
    let minX = Infinity;
    let minY = Infinity;
    let maxX = -Infinity;
    let maxY = -Infinity;
    // First half of frames are front-facing tiles
    const frontCount = Math.min(frames.length, 8);
    for (let i = 0; i < frontCount; i++) {
      const r = frames[i].getBoundingClientRect();
      if (r.width === 0 && r.height === 0) continue;
      minX = Math.min(minX, r.left);
      minY = Math.min(minY, r.top);
      maxX = Math.max(maxX, r.right);
      maxY = Math.max(maxY, r.bottom);
    }
    if (Number.isFinite(minX) && maxX > minX && maxY > minY) {
      return {
        left: minX,
        top: minY,
        right: maxX,
        bottom: maxY,
        width: maxX - minX,
        height: maxY - minY,
      };
    }
  }
  const rect = el.getBoundingClientRect();
  return {
    left: rect.left,
    top: rect.top,
    right: rect.right,
    bottom: rect.bottom,
    width: rect.width,
    height: rect.height,
  };
}

export function ThoughtCloudModal({
  card,
  anchorEl,
  onClose,
  onCompare,
  isCompared,
}: ThoughtCloudModalProps) {
  const prefersReducedMotion = Boolean(useReducedMotion());
  const cloudRef = useRef<HTMLDivElement | null>(null);
  const [pos, setPos] = useState<PopupPosition | null>(null);

  const computePosition = useCallback(() => {
    const vw = window.innerWidth;
    const vh = window.innerHeight;
    const margin = 12;
    const cloudWidth = vw < 640 ? Math.min(370, vw - margin * 2) : Math.min(600, vw - margin * 2);
    const measuredH = cloudRef.current?.offsetHeight || (vw < 640 ? 370 : 320);
    const gap = 52;

    if (!anchorEl || !document.contains(anchorEl)) {
      const left = (vw - cloudWidth) / 2;
      const top = clamp((vh - measuredH) / 2, margin, vh - measuredH - margin);
      setPos({
        cloudLeft: left,
        cloudTop: top,
        cloudWidth,
        placement: 'above',
        originX: cloudWidth / 2,
        bubbles: [
          { size: 14, left: vw / 2 - 22, top: top + measuredH + 34 },
          { size: 22, left: vw / 2 - 10, top: top + measuredH + 18 },
          { size: 32, left: vw / 2 + 4, top: top + measuredH + 2 },
        ],
      });
      return;
    }

    const rect = getCardScreenRect(anchorEl);
    const cardCenterX = rect.left + rect.width / 2;
    const cloudLeft = clamp(cardCenterX - cloudWidth / 2, margin, vw - cloudWidth - margin);

    const spaceAbove = rect.top - margin;
    const spaceBelow = vh - rect.bottom - margin;
    const placement: 'above' | 'below' =
      spaceAbove >= measuredH + gap || spaceAbove >= spaceBelow ? 'above' : 'below';

    const cloudTop =
      placement === 'above'
        ? clamp(rect.top - gap - measuredH, margin, vh - measuredH - margin)
        : clamp(rect.bottom + gap, margin, vh - measuredH - margin);

    const cloudCenterX = cloudLeft + cloudWidth / 2;
    const originX = clamp(cardCenterX - cloudLeft, 60, cloudWidth - 60);

    const bubbles =
      placement === 'above'
        ? [
            {
              size: 14,
              left: cardCenterX,
              top: rect.top - 10,
            },
            {
              size: 22,
              left: cardCenterX + (cloudCenterX - cardCenterX) * 0.25,
              top: rect.top - 26,
            },
            {
              size: 32,
              left: cardCenterX + (cloudCenterX - cardCenterX) * 0.5,
              top: cloudTop + measuredH - 4,
            },
          ]
        : [
            {
              size: 14,
              left: cardCenterX,
              top: rect.bottom + 10,
            },
            {
              size: 22,
              left: cardCenterX + (cloudCenterX - cardCenterX) * 0.25,
              top: rect.bottom + 26,
            },
            {
              size: 32,
              left: cardCenterX + (cloudCenterX - cardCenterX) * 0.5,
              top: cloudTop + 4,
            },
          ];

    setPos({
      cloudLeft,
      cloudTop,
      cloudWidth,
      placement,
      bubbles,
      originX,
    });
  }, [anchorEl]);

  useLayoutEffect(() => {
    computePosition();
  }, [computePosition]);

  useEffect(() => {
    const onUpdate = () => computePosition();
    window.addEventListener('resize', onUpdate);
    window.addEventListener('scroll', onUpdate, true);

    const handleKeyDown = (event: KeyboardEvent) => {
      if (event.key === 'Escape') {
        onClose();
      }
    };
    window.addEventListener('keydown', handleKeyDown);

    return () => {
      window.removeEventListener('resize', onUpdate);
      window.removeEventListener('scroll', onUpdate, true);
      window.removeEventListener('keydown', handleKeyDown);
    };
  }, [computePosition, onClose]);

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
      className="tc-backdrop"
      initial={{ opacity: 0 }}
      animate={{ opacity: 1, transition: { duration: 0.2 } }}
      exit={{ opacity: 0, transition: { delay: 0.25, duration: 0.25 } }}
      onClick={onClose}
      role="dialog"
      aria-modal="true"
      aria-labelledby="tc-modal-title"
    >
      {/* 3 progressive thought bubbles connecting the selected card to the cloud */}
      {pos &&
        pos.bubbles.map((b, i) => (
          <ThoughtBubble
            key={i}
            size={b.size}
            left={b.left}
            top={b.top}
            enterDelay={i * 0.12}
            exitDelay={(2 - i) * 0.09 + 0.1}
            reducedMotion={prefersReducedMotion}
          />
        ))}

      {/* Card-anchored fluffy thought-cloud popup */}
      <motion.div
        ref={cloudRef}
        className="tc-cloud-wrapper"
        style={{
          left: pos ? `${pos.cloudLeft}px` : '50%',
          top: pos ? `${pos.cloudTop}px` : '20%',
          width: pos ? `${pos.cloudWidth}px` : 'min(600px, calc(100vw - 24px))',
          transformOrigin: pos
            ? `${pos.originX}px ${pos.placement === 'above' ? '100%' : '0%'}`
            : '50% 100%',
        }}
        initial={
          prefersReducedMotion
            ? { opacity: 0 }
            : { opacity: 0, scale: 0.34, y: pos?.placement === 'below' ? -24 : 24 }
        }
        animate={
          prefersReducedMotion
            ? { opacity: 1 }
            : {
                opacity: 1,
                scale: 1,
                y: [0, -5, 0],
                transition: {
                  opacity: { delay: 0.28, duration: 0.38, ease: 'easeOut' },
                  scale: {
                    delay: 0.28,
                    duration: 0.56,
                    ease: [0.22, 1, 0.36, 1],
                  },
                  y: {
                    delay: 0.9,
                    duration: 5,
                    repeat: Infinity,
                    ease: 'easeInOut',
                  },
                },
              }
        }
        exit={
          prefersReducedMotion
            ? { opacity: 0 }
            : {
                opacity: 0,
                scale: 0.36,
                y: pos?.placement === 'below' ? -20 : 20,
                transition: { duration: 0.32, ease: [0.4, 0, 0.2, 1] },
              }
        }
        onClick={(event) => event.stopPropagation()}
      >
        <svg
          className="tc-cloud-svg"
          viewBox="0 0 980 620"
          preserveAspectRatio="none"
          aria-hidden="true"
        >
          <defs>
            <linearGradient id="tcCloudFill" x1="20%" y1="0%" x2="80%" y2="100%">
              <stop offset="0%" stopColor="rgba(255, 255, 255, 0.96)" />
              <stop offset="55%" stopColor="rgba(255, 249, 233, 0.94)" />
              <stop offset="100%" stopColor="rgba(248, 239, 207, 0.92)" />
            </linearGradient>
            <linearGradient id="tcCloudRim" x1="0%" y1="0%" x2="100%" y2="100%">
              <stop offset="0%" stopColor="rgba(255, 255, 255, 0.98)" />
              <stop offset="50%" stopColor="rgba(232, 201, 121, 0.72)" />
              <stop offset="100%" stopColor="rgba(198, 155, 69, 0.5)" />
            </linearGradient>
          </defs>
          <path
            d="M 190 508
               C 118 516 56 468 58 398
               C 22 362 18 290 58 248
               C 48 182 96 122 162 122
               C 192 64 268 38 336 66
               C 386 24 472 22 528 60
               C 586 22 674 28 724 72
               C 796 52 874 96 882 168
               C 944 192 966 268 928 326
               C 960 388 922 464 852 474
               C 824 538 746 566 676 540
               C 618 576 534 576 478 544
               C 418 578 330 572 282 534
               C 246 544 212 532 190 508 Z"
            fill="url(#tcCloudFill)"
            stroke="url(#tcCloudRim)"
            strokeWidth="3.5"
          />
        </svg>

        <motion.div
          className="tc-cloud-content"
          initial={prefersReducedMotion ? { opacity: 0 } : { opacity: 0, y: 8 }}
          animate={
            prefersReducedMotion
              ? { opacity: 1 }
              : {
                  opacity: 1,
                  y: 0,
                  transition: { delay: 0.62, duration: 0.32, ease: 'easeOut' },
                }
          }
          exit={
            prefersReducedMotion
              ? { opacity: 0 }
              : { opacity: 0, transition: { duration: 0.14 } }
          }
        >
          <button
            type="button"
            className="tc-close-btn"
            onClick={onClose}
            aria-label="Close card benefits"
          >
            <X size={14} />
          </button>

          <div className="tc-header-row">
            <div
              className="tc-mini-chip-card"
              style={{
                background: `linear-gradient(135deg, ${card.accent}, ${card.accentSoft})`,
              }}
            >
              <span>{card.network}</span>
              <strong>{card.name.slice(0, 1)}</strong>
            </div>
            <div className="tc-header-copy">
              <span className="eyebrow">
                <CreditCardIcon size={11} /> {card.bank}
              </span>
              <h2 id="tc-modal-title">{card.name}</h2>
              <p className="tc-desc">{card.tagline}</p>
            </div>
          </div>

          <div className="tc-fees-strip">
            <div>
              <span>Joining fee</span>
              <strong>{card.joiningFee || UNAVAILABLE}</strong>
            </div>
            <div>
              <span>Annual fee</span>
              <strong>{card.annualFee || UNAVAILABLE}</strong>
            </div>
          </div>

          <section className="tc-section">
            <h3 className="tc-section-title">
              <Sparkles size={11} /> Key Benefits
            </h3>

            {verifiedBenefits.length > 0 ? (
              <div className="tc-benefits-grid">
                {verifiedBenefits.map(({ key, label, value, Icon }) => (
                  <div className="tc-benefit-card" key={key}>
                    <div className="tc-benefit-head">
                      <Icon size={12} />
                      <span>{label}</span>
                    </div>
                    <strong>{value}</strong>
                  </div>
                ))}
              </div>
            ) : (
              <div className="tc-unavailable-note">
                <Info size={14} />
                <span>
                  Verified benefit details not yet available. Confirm current terms
                  with {card.bank}.
                </span>
              </div>
            )}
          </section>

          <div className="tc-actions-row">
            <button
              type="button"
              className={`secondary-button ${isCompared ? 'is-added' : ''}`}
              onClick={onCompare}
            >
              {isCompared ? 'Added to compare' : 'Add to compare'}
            </button>
            <button type="button" className="primary-button" onClick={onClose}>
              Done
            </button>
          </div>
        </motion.div>
      </motion.div>
    </motion.div>
  );
}

export default ThoughtCloudModal;
