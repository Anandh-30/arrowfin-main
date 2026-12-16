import { AnimatePresence, motion } from 'framer-motion';
import { ArrowLeft, ArrowRight, Award, BadgeCheck, Check, Compass, CreditCard, FileCheck2, Globe2, Menu, Minus, Plus, Search, ShieldCheck, SlidersHorizontal, Sparkles, X } from 'lucide-react';
import { useMemo, useState } from 'react';
import { ArrowFinLogo } from '@/components/ArrowFinLogo';
import CircularCarousel, { type CircularCarouselItem } from '@/components/CircularCarousel';
import { ThoughtCloudModal } from '@/components/ThoughtCloudModal';
import { createBankCardSvg, createCreditCardSvg } from '@/data/bankVisuals';
import { banks } from '@/data/creditCards';
import type { CreditCard as CreditCardType } from '@/types';

const faqs = [
  ['Which banks can I explore?', 'ArrowFin currently features a discovery carousel for HDFC Bank, ICICI Bank, SBI Card, Axis Bank, Kotak Mahindra Bank, IDFC FIRST Bank, IndusInd Bank, HSBC, American Express, AU Small Finance Bank, Yes Bank, and Federal Bank.'],
  ['Can I apply for a card on ArrowFin?', 'ArrowFin is a card discovery experience. Use it to explore cards, then confirm current terms directly with the issuing bank before applying.'],
  ['Why does a card show “Information not available”?', 'We do not fill in fees, rewards, or eligibility details unless they have been verified. This keeps the discovery experience clear and avoids presenting outdated financial information as fact.'],
  ['How does card discovery work?', 'Select a bank from the carousel to browse its featured cards, then open any card to inspect its verified fees, rewards, and eligibility details.'],
];

const scrollTo = (id: string) => document.getElementById(id)?.scrollIntoView({ behavior: 'smooth', block: 'start' });

function App() {
  const [activeBankIndex, setActiveBankIndex] = useState(0);
  const [currentView, setCurrentView] = useState<'banks' | 'cards'>('banks');
  const [activeCard, setActiveCard] = useState<CreditCardType | null>(null);
  const [cardAnchorEl, setCardAnchorEl] = useState<HTMLElement | null>(null);
  const [focusedCardIndex, setFocusedCardIndex] = useState(0);
  const [openFaq, setOpenFaq] = useState<number | null>(0);
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const activeBank = banks[activeBankIndex];

  const carouselBanks = useMemo<CircularCarouselItem[]>(
    () =>
      banks.map((bank) => ({
        id: bank.id,
        src: createBankCardSvg(bank),
        alt: `${bank.id === 'yes-bank' ? 'YES BANK' : bank.name} card discovery`,
        title: bank.id === 'yes-bank' ? 'YES BANK' : bank.name,
        subtitle: bank.cards.length ? `${bank.cards.length} featured cards` : 'Discovery preview',
      })),
    []
  );

  const carouselCards = useMemo<CircularCarouselItem[]>(
    () =>
      activeBank.cards.map((card) => ({
        id: card.id,
        src: createCreditCardSvg(card),
        alt: `${card.name} by ${card.bank}`,
        title: card.name,
        subtitle: card.bank,
      })),
    [activeBank]
  );

  const handleSelectBank = (index: number) => {
    setActiveBankIndex(index);
    setActiveCard(null);
    setCardAnchorEl(null);
    setFocusedCardIndex(0);
    setCurrentView('cards');
  };

  const handleBackToBanks = () => {
    setActiveCard(null);
    setCardAnchorEl(null);
    setCurrentView('banks');
  };

  const handleSelectCard = (index: number, anchorEl?: HTMLElement | null) => {
    const card = activeBank.cards[index];
    if (!card) return;
    setFocusedCardIndex(index);
    setCardAnchorEl(anchorEl ?? null);
    setActiveCard(card);
  };

  return (
    <div className="app-shell">
      <div className="noise-layer" />
      <header className="site-nav">
        <button className="nav-logo-button" onClick={() => scrollTo('top')}><ArrowFinLogo /></button>
        <nav className={`nav-links ${mobileMenuOpen ? 'is-open' : ''}`}>
          <button onClick={() => { scrollTo('top'); setMobileMenuOpen(false); }}>Discover</button>
          <button onClick={() => { scrollTo('top'); setMobileMenuOpen(false); }}>Cards</button>
          <button onClick={() => { scrollTo('how-it-works'); setMobileMenuOpen(false); }}>How it works</button>
          <button onClick={() => { scrollTo('why-arrowfin'); setMobileMenuOpen(false); }}>Why ArrowFin</button>
          <button onClick={() => { scrollTo('faq'); setMobileMenuOpen(false); }}>Help</button>
          <button onClick={() => { scrollTo('contact'); setMobileMenuOpen(false); }}>Contact</button>
        </nav>
        <div className="nav-actions"><button className="nav-search" onClick={() => scrollTo('top')} aria-label="Search cards"><Search size={18} /></button><button className="nav-cta" onClick={() => scrollTo('top')}>Start exploring <ArrowRight size={15} className="nav-cta-arrow" /></button><button className="mobile-menu-button" onClick={() => setMobileMenuOpen(!mobileMenuOpen)} aria-label="Toggle menu">{mobileMenuOpen ? <X size={20} /> : <Menu size={20} />}</button></div>
      </header>

      <main id="top">
        <section className="hero-section">
          <div className="hero-orbit hero-orbit--one" /><div className="hero-orbit hero-orbit--two" />
          <svg className="hero-arrow-accents" viewBox="0 0 1440 760" fill="none" aria-hidden="true">
            <path d="M-40 620 C 320 560, 620 390, 980 150" stroke="url(#heroGoldLine)" strokeWidth="2" strokeDasharray="6 8" opacity="0.55" />
            <path d="M956 144 L986 146 L976 175" stroke="#FFB900" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round" opacity="0.7" />
            <path d="M120 740 C 520 660, 880 480, 1340 190" stroke="url(#heroGoldLine)" strokeWidth="1.5" opacity="0.35" />
            <defs>
              <linearGradient id="heroGoldLine" x1="0%" y1="100%" x2="100%" y2="0%">
                <stop offset="0%" stopColor="#FFB900" stopOpacity="0" />
                <stop offset="55%" stopColor="#FFB900" stopOpacity="0.65" />
                <stop offset="100%" stopColor="#FFB900" stopOpacity="0.95" />
              </linearGradient>
            </defs>
          </svg>
          <div className="hero-copy">
            <motion.div className="eyebrow eyebrow-pill" initial={{ opacity: 0, y: 12 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.1 }}><span className="eyebrow-dot" /> A clearer way to choose credit</motion.div>
            <motion.h1 initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.18 }}>Find the card<br /><span>that moves you.</span></motion.h1>
            <motion.p className="hero-lead" initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.26 }}>Explore premium cards. Unlock exclusive benefits. Find the card that fits your lifestyle.</motion.p>
            <motion.div className="hero-actions" initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.34 }}><button className="primary-button hero-primary-btn" onClick={() => scrollTo('top')}>Explore cards <ArrowRight size={16} /></button><button className="text-button" onClick={() => scrollTo('how-it-works')}>How it works <span>↓</span></button></motion.div>
            <div className="hero-proof"><span><ShieldCheck size={15} /> No hidden claims</span><span><FileCheck2 size={15} /> Verified card details</span></div>
          </div>
          <div className="hero-carousel-wrap">
            <div className="carousel-label">
              {currentView === 'banks' ? (
                <>
                  <span>{String(activeBankIndex + 1).padStart(2, '0')} / {String(banks.length).padStart(2, '0')}</span>
                  <span>Choose your bank</span>
                </>
              ) : (
                <>
                  <button type="button" className="carousel-back-button" onClick={handleBackToBanks}>
                    <ArrowLeft size={13} /> Back to Banks
                  </button>
                  <span className="carousel-bank-heading">{activeBank.name} · {activeBank.cards.length} cards</span>
                </>
              )}
            </div>

            <AnimatePresence mode="wait">
              {currentView === 'banks' ? (
                <motion.div
                  key="bank-level"
                  initial={{ opacity: 0, scale: 0.97 }}
                  animate={{ opacity: 1, scale: 1 }}
                  exit={{ opacity: 0, scale: 0.97 }}
                  transition={{ duration: 0.28 }}
                >
                  <CircularCarousel
                    items={carouselBanks}
                    preset="cylinder"
                    intro="rise"
                    cardWidth={200}
                    aspectRatio={1}
                    speed={14}
                    captions={false}
                    gap={15}
                    tilt={-5}
                    curve={1}
                    perspective={2500}
                    autoplay="drift"
                    interval={3}
                    direction="left"
                    momentum={0.6}
                    snap
                    pauseOnHover
                    focusOnClick
                    draggable
                    parallax={0.3}
                    stretch={0.5}
                    fadeColor="#0B3274"
                    depthFade={0.28}
                    innerShade={0.12}
                    cornerRadius={12}
                    selectedIndex={activeBankIndex}
                    onItemClick={(_, index) => handleSelectBank(index)}
                  />
                </motion.div>
              ) : activeBank.cards.length > 0 ? (
                <motion.div
                  key={`card-level-${activeBank.id}`}
                  initial={{ opacity: 0, scale: 0.97 }}
                  animate={{ opacity: 1, scale: 1 }}
                  exit={{ opacity: 0, scale: 0.97 }}
                  transition={{ duration: 0.28 }}
                >
                  <CircularCarousel
                    items={carouselCards}
                    preset="cylinder"
                    intro="rise"
                    cardWidth={200}
                    aspectRatio={1}
                    speed={14}
                    captions={false}
                    gap={15}
                    tilt={-5}
                    curve={1}
                    perspective={2500}
                    autoplay="drift"
                    interval={3}
                    direction="left"
                    momentum={0.6}
                    snap
                    pauseOnHover
                    focusOnClick
                    draggable
                    parallax={0.3}
                    stretch={0.5}
                    fadeColor="#0B3274"
                    depthFade={0.28}
                    innerShade={0.12}
                    cornerRadius={12}
                    selectedIndex={focusedCardIndex}
                    onItemClick={(_, index, anchorEl) => handleSelectCard(index, anchorEl)}
                  />
                </motion.div>
              ) : (
                <motion.div
                  key={`card-empty-${activeBank.id}`}
                  className="carousel-empty-state"
                  initial={{ opacity: 0, y: 12 }}
                  animate={{ opacity: 1, y: 0 }}
                  exit={{ opacity: 0, y: -12 }}
                  transition={{ duration: 0.25 }}
                >
                  <CreditCard size={28} />
                  <strong>{activeBank.name}</strong>
                  <p>This bank is ready for discovery. Named card details will appear here when verified.</p>
                  <button type="button" className="outline-button" onClick={handleBackToBanks}>
                    <ArrowLeft size={14} /> Back to Banks
                  </button>
                </motion.div>
              )}
            </AnimatePresence>

            <div className="carousel-caption">
              <div>
                <span className="eyebrow">{currentView === 'banks' ? 'Selected bank' : `${activeBank.name} cards`}</span>
                <strong>{currentView === 'banks' ? activeBank.name : activeBank.cards[focusedCardIndex]?.name ?? activeBank.name}</strong>
              </div>
              <p>
                {currentView === 'banks'
                  ? activeBank.cards.length
                    ? `Click to explore ${activeBank.cards.length} named card options`
                    : 'More card details coming into focus'
                  : activeBank.cards.length
                    ? 'Click any card to view full benefits, fees & eligibility'
                    : 'Return to banks to explore other issuers'}
              </p>
            </div>
          </div>
          <div className="hero-bottomline"><span>ArrowFin / Card discovery platform</span><span>Scroll to explore <ArrowRight size={14} /></span></div>
        </section>

        <section className="signal-strip"><div className="signal-item"><span className="signal-number">12</span><span>banks in view</span></div><div className="signal-item"><span className="signal-number">04</span><span>collections to start</span></div><div className="signal-item"><span className="signal-number">100%</span><span>verified terms</span></div><div className="signal-message"><Sparkles size={16} /> Built for better financial decisions</div></section>

        <section className="features-section section-pad" id="features">
          <div className="center-heading">
            <span className="eyebrow"><span className="eyebrow-line" /> Platform highlights</span>
            <h2>Built for modern<br /><em>financial clarity.</em></h2>
            <p>Everything you need to discover, evaluate, and shortlist the right credit card with confidence.</p>
          </div>
          <div className="features-grid">
            <div className="feature-card">
              <div className="feature-icon-wrap"><Compass size={22} /><span className="feature-gold-dot" /></div>
              <h3>Smart Card Discovery</h3>
              <p>Navigate leading banks and curated card portfolios through an intuitive 3D discovery stage.</p>
            </div>
            <div className="feature-card">
              <div className="feature-icon-wrap"><Award size={22} /><span className="feature-gold-dot" /></div>
              <h3>Exclusive Benefits</h3>
              <p>Surface cashback, travel lounge access, and reward structures clearly before you apply.</p>
            </div>
            <div className="feature-card">
              <div className="feature-icon-wrap"><SlidersHorizontal size={22} /><span className="feature-gold-dot" /></div>
              <h3>Lifestyle Matching</h3>
              <p>Explore cards organized around everyday spending, travel privileges, and financial goals.</p>
            </div>
            <div className="feature-card">
              <div className="feature-icon-wrap"><BadgeCheck size={22} /><span className="feature-gold-dot" /></div>
              <h3>Verified Card Information</h3>
              <p>Only verified terms are presented; unconfirmed details are transparently labelled.</p>
            </div>
          </div>
        </section>

        <section className="how-section section-pad" id="how-it-works"><div className="center-heading"><span className="eyebrow"><span className="eyebrow-line" /> A calmer process</span><h2>Three moves.<br /><em>More confidence.</em></h2><p>No noise, no endless tabs. ArrowFin brings the right questions into focus before you choose.</p></div><div className="steps-grid"><div className="step-card"><span className="step-number">01</span><Globe2 size={22} /><h3>Choose your bank</h3><p>Browse the carousel and select the bank you want to explore.</p></div><div className="step-card step-card--active"><span className="step-number">02</span><CreditCard size={22} /><h3>Discover cards</h3><p>Move through a focused collection of named cards from that bank.</p></div><div className="step-card"><span className="step-number">03</span><Sparkles size={22} /><h3>Make it clear</h3><p>Open the thought cloud, review benefits, and verify before applying.</p></div></div></section>

        <section className="why-section section-pad" id="why-arrowfin"><div className="why-intro"><span className="eyebrow"><span className="eyebrow-line" /> Why ArrowFin</span><h2>Clarity is a<br /><em>premium benefit.</em></h2><p>ArrowFin is designed to help you look closer. Every card gets a clear status, every unknown is labelled, and every next step keeps you in control.</p></div><div className="why-grid"><div className="why-card"><span className="why-icon"><ShieldCheck size={19} /></span><h3>Secure by design</h3><p>We never ask for your OTP, PIN, CVV, or other sensitive payment details.</p></div><div className="why-card"><span className="why-icon"><FileCheck2 size={19} /></span><h3>Transparent details</h3><p>Important card information stays visible instead of hiding behind a bold claim.</p></div><div className="why-card"><span className="why-icon"><Check size={19} /></span><h3>Human-first guidance</h3><p>Explore at your own pace with a simpler way to frame your questions.</p></div><div className="why-card"><span className="why-icon"><Search size={19} /></span><h3>Less searching</h3><p>Keep your shortlist close, so you can make a more considered next move.</p></div></div></section>

        <section className="faq-section section-pad" id="faq"><div className="faq-intro"><span className="eyebrow"><span className="eyebrow-line" /> Questions, made clearer</span><h2>Good questions,<br /><em>honest answers.</em></h2><p>Everything you might want to know before you hand over your attention.</p></div><div className="faq-list">{faqs.map(([question, answer], index) => <div className={`faq-item ${openFaq === index ? 'is-open' : ''}`} key={question}><button onClick={() => setOpenFaq(openFaq === index ? null : index)}><span>{question}</span><span className="faq-toggle">{openFaq === index ? <Minus size={17} /> : <Plus size={17} />}</span></button><AnimatePresence>{openFaq === index && <motion.div className="faq-answer" initial={{ height: 0, opacity: 0 }} animate={{ height: 'auto', opacity: 1 }} exit={{ height: 0, opacity: 0 }}><p>{answer}</p></motion.div>}</AnimatePresence></div>)}</div></section>

        <section className="contact-section section-pad" id="contact"><div><span className="eyebrow"><span className="eyebrow-line" /> Keep exploring</span><h2>Your next card<br /><em>starts with a question.</em></h2></div><div className="contact-right"><p>ArrowFin helps you explore with care. If you need verified terms, confirm them directly with the issuing bank before applying.</p><button className="primary-button" onClick={() => scrollTo('top')}>Return to discovery <ArrowRight size={16} /></button></div></section>
      </main>

      <footer className="site-footer"><div className="footer-top"><ArrowFinLogo compact /><div className="footer-links"><div><span>Explore</span><button onClick={() => scrollTo('top')}>Discover banks</button><button onClick={() => scrollTo('top')}>Credit cards</button><button onClick={() => scrollTo('how-it-works')}>How it works</button></div><div><span>ArrowFin</span><button onClick={() => scrollTo('why-arrowfin')}>Why ArrowFin</button><button onClick={() => scrollTo('faq')}>Help & FAQs</button><p>Credit card bills · Insurance · EMI · FASTag</p><p className="footer-legal">Privacy policy · Terms & conditions</p></div><div><span>Contact us</span><p>2nd Floor, Jeenis Road, Saidapet, Chennai - 600 015, Tamil Nadu</p><p>+91 93458 52029<br />Sakthiksfeb12@gmail.com<br />Mon - Sat: 11:00 AM - 8:00 PM</p><button onClick={() => scrollTo('contact')}>Contact the team <ArrowRight size={13} /></button></div></div></div><div className="footer-bottom"><span>© 2026 ArrowFin. Card discovery, with care.</span><span>Private by default / Clear by design</span></div></footer>
      <AnimatePresence>
        {activeCard && (
          <ThoughtCloudModal
            card={activeCard}
            anchorEl={cardAnchorEl}
            onClose={() => {
              setActiveCard(null);
              setCardAnchorEl(null);
            }}
          />
        )}
      </AnimatePresence>
    </div>
  );
}

export default App;
