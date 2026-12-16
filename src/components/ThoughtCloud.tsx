import { AnimatePresence, motion } from 'framer-motion';
import { ArrowLeft, Check, ChevronDown, X } from 'lucide-react';
import { useState } from 'react';
import type { BenefitKey, CreditCard } from '@/types';

const benefitLabels: { key: BenefitKey; label: string }[] = [
  { key: 'cashback', label: 'Cashback' },
  { key: 'rewards', label: 'Rewards' },
  { key: 'travel', label: 'Travel' },
  { key: 'fees', label: 'Fees' },
  { key: 'eligibility', label: 'Eligibility' },
];

export function ThoughtCloud({ card, onClose, onCompare, isCompared }: { card: CreditCard; onClose: () => void; onCompare: () => void; isCompared: boolean }) {
  const [activeBenefit, setActiveBenefit] = useState<BenefitKey>('cashback');
  const [showTerms, setShowTerms] = useState(false);
  return (
    <motion.div className="detail-backdrop" initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }} onClick={onClose}>
      <motion.div className="thought-cloud" initial={{ opacity: 0, scale: 0.78, y: 32 }} animate={{ opacity: 1, scale: 1, y: 0 }} exit={{ opacity: 0, scale: 0.9, y: 20 }} transition={{ type: 'spring', stiffness: 170, damping: 22 }} onClick={(event) => event.stopPropagation()}>
        <div className="cloud-glow cloud-glow--one" /><div className="cloud-glow cloud-glow--two" />
        <div className="cloud-header">
          <button className="icon-button" onClick={onClose} aria-label="Close card details"><ArrowLeft size={17} /></button>
          <span className="cloud-kicker">Card intelligence / {card.bank}</span>
          <button className="icon-button" onClick={onClose} aria-label="Close"><X size={17} /></button>
        </div>
        <div className="cloud-main">
          <div className="cloud-card-chip" style={{ background: `linear-gradient(135deg, ${card.accent}, ${card.accentSoft})` }}>
            <span className="cloud-chip-top">{card.network}</span><span className="cloud-chip-name">{card.name}</span><span className="cloud-chip-bank">{card.bank}</span>
          </div>
          <div><p className="eyebrow">You are looking at</p><h2>{card.name}</h2><p className="cloud-description">{card.tagline}</p></div>
        </div>
        <div className="benefit-tabs">{benefitLabels.map(({ key, label }) => <button key={key} className={activeBenefit === key ? 'is-active' : ''} onClick={() => setActiveBenefit(key)}>{label}</button>)}</div>
        <AnimatePresence mode="wait"><motion.div key={activeBenefit} className="benefit-panel" initial={{ opacity: 0, y: 8 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0, y: -8 }} transition={{ duration: 0.2 }}><span className="benefit-mark"><Check size={15} /></span><div><p className="eyebrow">{benefitLabels.find((benefit) => benefit.key === activeBenefit)?.label}</p><p>{card.benefits[activeBenefit]}</p></div></motion.div></AnimatePresence>
        <div className="fee-grid"><div><span>Joining fee</span><strong>{card.joiningFee}</strong></div><div><span>Annual fee</span><strong>{card.annualFee}</strong></div><div><span>Data status</span><strong>{card.status}</strong></div></div>
        <button className="terms-toggle" onClick={() => setShowTerms(!showTerms)}>Important terms <ChevronDown size={15} className={showTerms ? 'rotate' : ''} /></button>
        <AnimatePresence>{showTerms && <motion.p className="terms-copy" initial={{ height: 0, opacity: 0 }} animate={{ height: 'auto', opacity: 1 }} exit={{ height: 0, opacity: 0 }}>Card information is shown for discovery only. Confirm current fees, eligibility, rewards, and terms with the issuing bank before applying.</motion.p>}</AnimatePresence>
        <div className="cloud-actions"><button className={`secondary-button ${isCompared ? 'is-added' : ''}`} onClick={onCompare}>{isCompared ? 'Added to compare' : 'Add to compare'}</button><button className="primary-button" onClick={onClose}>Keep exploring <span>↗</span></button></div>
      </motion.div>
    </motion.div>
  );
}
