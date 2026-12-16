import { AnimatePresence, motion } from 'framer-motion';
import { ArrowLeft, ArrowRight, Check, CircleHelp, CreditCard, FileCheck2, Globe2, Menu, Minus, Plus, Search, ShieldCheck, Sparkles, X } from 'lucide-react';
import { useMemo, useState } from 'react';
import { ArrowFinLogo } from '@/components/ArrowFinLogo';
import CircularCarousel, { type CircularCarouselItem } from '@/components/CircularCarousel';
import { ThoughtCloudModal } from '@/components/ThoughtCloudModal';
import { createBankCardSvg, createCreditCardSvg } from '@/data/bankVisuals';
import { CardScene } from '@/components/CardScene';
import { allCards, banks } from '@/data/creditCards';
import type { CreditCard as CreditCardType } from '@/types';

const faqs = [
  ['Which banks can I explore?', 'ArrowFin currently features a discovery carousel for HDFC Bank, ICICI Bank, SBI Card, Axis Bank, Kotak Mahindra Bank, IDFC FIRST Bank, IndusInd Bank, HSBC, American Express, AU Small Finance Bank, Yes Bank, and Federal Bank.'],
  ['Can I apply for a card on ArrowFin?', 'ArrowFin is a discovery and comparison experience. Use it to shortlist cards, then confirm current terms directly with the issuing bank before applying.'],
  ['Why does a card show “Information not available”?', 'We do not fill in fees, rewards, or eligibility details unless they have been verified. This keeps the discovery experience clear and avoids presenting outdated financial information as fact.'],
  ['How does comparison work?', 'Add up to three cards to your comparison tray. You can remove cards at any time and review the selected cards side by side.'],
];

const scrollTo = (id: string) => document.getElementById(id)?.scrollIntoView({ behavior: 'smooth', block: 'start' });

function App() {
  const [activeBankIndex, setActiveBankIndex] = useState(0);
  const [currentView, setCurrentView] = useState<'banks' | 'cards'>('banks');
  const [activeCard, setActiveCard] = useState<CreditCardType | null>(null);
  const [cardAnchorEl, setCardAnchorEl] = useState<HTMLElement | null>(null);
  const [focusedCardIndex, setFocusedCardIndex] = useState(0);
  const [compareCards, setCompareCards] = useState<CreditCardType[]>([]);
  const [openFaq, setOpenFaq] = useState<number | null>(0);
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const activeBank = banks[activeBankIndex];
  const featuredCard = activeBank.cards[0] ?? allCards[0];
  const compareReady = compareCards.length > 0;

  const toggleCompare = (card: CreditCardType) => {
    setCompareCards((current) => current.some((item) => item.id === card.id) ? current.filter((item) => item.id !== card.id) : current.length < 3 ? [...current, card] : current);
  };

  const selectedIds = useMemo(() => new Set(compareCards.map((card) => card.id)), [compareCards]);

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
          <button onClick={() => { scrollTo('showcase'); setMobileMenuOpen(false); }}>Cards</button>
          <button onClick={() => { scrollTo('compare'); setMobileMenuOpen(false); }}>Compare</button>
          <button onClick={() => { scrollTo('why-arrowfin'); setMobileMenuOpen(false); }}>Why ArrowFin</button>
          <button onClick={() => { scrollTo('faq'); setMobileMenuOpen(false); }}>Help</button>
        </nav>
        <div className="nav-actions"><button className="nav-search" onClick={() => scrollTo('showcase')} aria-label="Search cards"><Search size={18} /></button><button className="nav-cta" onClick={() => scrollTo('showcase')}>Start exploring <ArrowRight size={15} /></button><button className="mobile-menu-button" onClick={() => setMobileMenuOpen(!mobileMenuOpen)} aria-label="Toggle menu">{mobileMenuOpen ? <X size={20} /> : <Menu size={20} />}</button></div>
      </header>

      <main id="top">
        <section className="hero-section">
          <div className="hero-orbit hero-orbit--one" /><div className="hero-orbit hero-orbit--two" />
          <div className="hero-copy">
            <motion.div className="eyebrow eyebrow-pill" initial={{ opacity: 0, y: 12 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.1 }}><span className="eyebrow-dot" /> A clearer way to choose credit</motion.div>
            <motion.h1 initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.18 }}>Find the card<br /><span>that moves you.</span></motion.h1>
            <motion.p className="hero-lead" initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.26 }}>Explore premium cards. Unlock exclusive benefits. Find the card that fits your lifestyle.</motion.p>
            <motion.div className="hero-actions" initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.34 }}><button className="primary-button" onClick={() => scrollTo('showcase')}>Explore cards <ArrowRight size={16} /></button><button className="text-button" onClick={() => scrollTo('how-it-works')}>How it works <span>↓</span></button></motion.div>
            <div className="hero-proof"><span><ShieldCheck size={15} /> No hidden claims</span><span><FileCheck2 size={15} /> Compare with clarity</span></div>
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
                    fadeColor="#F8EFCF"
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
                    fadeColor="#F8EFCF"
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

        <section className="signal-strip"><div className="signal-item"><span className="signal-number">12</span><span>banks in view</span></div><div className="signal-item"><span className="signal-number">04</span><span>collections to start</span></div><div className="signal-item"><span className="signal-number">03</span><span>cards to compare</span></div><div className="signal-message"><Sparkles size={16} /> Built for better financial decisions</div></section>

        <section className="showcase-section section-pad" id="showcase">
          <div className="section-heading-row"><div><span className="eyebrow"><span className="eyebrow-line" /> Selected collection</span><h2>See what fits<br /><em>{activeBank.name}.</em></h2></div><div className="section-heading-side"><p>Move through a focused collection, then open any card to reveal its intelligence layer.</p><button className="outline-button" onClick={() => scrollTo('compare')}>Compare cards <ArrowRight size={15} /></button></div></div>
          <div className="showcase-layout">
            <motion.div className="showcase-stage" key={activeBank.id} initial={{ opacity: 0, x: -18 }} animate={{ opacity: 1, x: 0 }} transition={{ duration: 0.45 }}><div className="stage-kicker"><span className="stage-pulse" /> Live card preview <span>/{activeBank.mark}</span></div><CardScene card={featuredCard} /><div className="stage-footer"><span>Hover the collection to choose a different point of view</span><span>{String(activeBank.cards.length).padStart(2, '0')} cards</span></div></motion.div>
            <div className="card-collection"><div className="collection-header"><div><span className="eyebrow">The collection</span><h3>{activeBank.name}</h3></div><span className="collection-count">{String(activeBank.cards.length).padStart(2, '0')} / {String(activeBank.cards.length).padStart(2, '0')}</span></div><div className="card-list">{activeBank.cards.length ? activeBank.cards.map((card, index) => <motion.button className={`collection-card ${index === 0 ? 'is-featured' : ''}`} key={card.id} onClick={() => setActiveCard(card)} whileHover={{ x: 6 }}><span className="card-index">0{index + 1}</span><span className="mini-card" style={{ background: `linear-gradient(135deg, ${card.accent}, ${card.accentSoft})` }}><span>{card.network}</span><b>{card.name.slice(0, 1)}</b></span><span className="collection-card-copy"><strong>{card.name}</strong><span>{card.tagline}</span></span><ArrowRight size={16} className="card-arrow" /></motion.button>) : <div className="empty-collection"><CreditCard size={24} /><p>This bank is ready for discovery.</p><span>Named card details will appear here when verified.</span></div>}</div><div className="collection-footer"><span>Not sure where to begin?</span><button onClick={() => setActiveCard(featuredCard)}>Open the first card <ArrowRight size={14} /></button></div></div>
          </div>
        </section>

        <section className="cloud-teaser section-pad"><div className="cloud-teaser-art"><div className="cloud-dot cloud-dot--a" /><div className="cloud-dot cloud-dot--b" /><div className="teaser-card"><span>{featuredCard.network}</span><strong>{featuredCard.name}</strong><small>{featuredCard.bank}</small></div><div className="teaser-orbit" /><div className="teaser-orbit teaser-orbit--inner" /></div><div className="cloud-teaser-copy"><span className="eyebrow"><span className="eyebrow-line" /> The intelligence layer</span><h2>Don’t just see a card.<br /><em>Think with it.</em></h2><p>Open any card to enter a cinematic thought cloud: a calmer way to surface fees, rewards, travel details and the questions worth asking next.</p><button className="primary-button" onClick={() => setActiveCard(featuredCard)}>Try the card cloud <ArrowRight size={16} /></button></div></section>

        <section className="compare-section section-pad" id="compare"><div className="section-heading-row"><div><span className="eyebrow"><span className="eyebrow-line" /> Shortlist with intent</span><h2>Your cards,<br /><em>side by side.</em></h2></div><div className="section-heading-side"><p>Keep up to three cards in view. We’ll highlight what is available and leave unknowns clearly marked.</p></div></div><div className="compare-board">{compareCards.length === 0 ? <div className="compare-empty"><div className="empty-ring"><Plus size={28} /></div><h3>Build your shortlist</h3><p>Add cards from a collection to start a focused comparison.</p><button className="outline-button" onClick={() => scrollTo('showcase')}>Browse card collections <ArrowRight size={15} /></button></div> : <div className="compare-grid">{compareCards.map((card) => <div className="compare-card" key={card.id}><button className="remove-card" onClick={() => toggleCompare(card)} aria-label={`Remove ${card.name}`}><X size={14} /></button><div className="compare-card-face" style={{ background: `linear-gradient(135deg, ${card.accent}, ${card.accentSoft})` }}><span>{card.network}</span><strong>{card.name}</strong></div><span className="compare-bank">{card.bank}</span><div className="compare-row"><span>Joining fee</span><strong>{card.joiningFee}</strong></div><div className="compare-row"><span>Annual fee</span><strong>{card.annualFee}</strong></div><div className="compare-row"><span>Cashback</span><strong>{card.benefits.cashback}</strong></div><div className="compare-row"><span>Lounge access</span><strong>{card.benefits.travel}</strong></div></div>)}{compareCards.length < 3 && <button className="add-compare" onClick={() => scrollTo('showcase')}><Plus size={18} /><span>Add another card</span></button>}</div>}<div className="compare-footnote"><CircleHelp size={14} /> Fees and benefits should be checked with the issuer before applying.</div></div></section>

        <section className="how-section section-pad" id="how-it-works"><div className="center-heading"><span className="eyebrow"><span className="eyebrow-line" /> A calmer process</span><h2>Three moves.<br /><em>More confidence.</em></h2><p>No noise, no endless tabs. ArrowFin brings the right questions into focus before you choose.</p></div><div className="steps-grid"><div className="step-card"><span className="step-number">01</span><Globe2 size={22} /><h3>Choose your bank</h3><p>Browse the carousel and select the bank you want to explore.</p></div><div className="step-card step-card--active"><span className="step-number">02</span><CreditCard size={22} /><h3>Discover cards</h3><p>Move through a focused collection of named cards from that bank.</p></div><div className="step-card"><span className="step-number">03</span><Sparkles size={22} /><h3>Make it clear</h3><p>Open the thought cloud, compare cards, and verify before applying.</p></div></div></section>

        <section className="why-section section-pad" id="why-arrowfin"><div className="why-intro"><span className="eyebrow"><span className="eyebrow-line" /> Why ArrowFin</span><h2>Clarity is a<br /><em>premium benefit.</em></h2><p>ArrowFin is designed to help you look closer. Every card gets a clear status, every unknown is labelled, and every next step keeps you in control.</p></div><div className="why-grid"><div className="why-card"><span className="why-icon"><ShieldCheck size={19} /></span><h3>Secure by design</h3><p>We never ask for your OTP, PIN, CVV, or other sensitive payment details.</p></div><div className="why-card"><span className="why-icon"><FileCheck2 size={19} /></span><h3>Transparent details</h3><p>Important card information stays visible instead of hiding behind a bold claim.</p></div><div className="why-card"><span className="why-icon"><Check size={19} /></span><h3>Human-first guidance</h3><p>Explore at your own pace with a simpler way to frame your questions.</p></div><div className="why-card"><span className="why-icon"><Search size={19} /></span><h3>Less searching</h3><p>Keep your shortlist close, so you can make a more considered next move.</p></div></div></section>

        <section className="faq-section section-pad" id="faq"><div className="faq-intro"><span className="eyebrow"><span className="eyebrow-line" /> Questions, made clearer</span><h2>Good questions,<br /><em>honest answers.</em></h2><p>Everything you might want to know before you hand over your attention.</p></div><div className="faq-list">{faqs.map(([question, answer], index) => <div className={`faq-item ${openFaq === index ? 'is-open' : ''}`} key={question}><button onClick={() => setOpenFaq(openFaq === index ? null : index)}><span>{question}</span><span className="faq-toggle">{openFaq === index ? <Minus size={17} /> : <Plus size={17} />}</span></button><AnimatePresence>{openFaq === index && <motion.div className="faq-answer" initial={{ height: 0, opacity: 0 }} animate={{ height: 'auto', opacity: 1 }} exit={{ height: 0, opacity: 0 }}><p>{answer}</p></motion.div>}</AnimatePresence></div>)}</div></section>

        <section className="contact-section section-pad" id="contact"><div><span className="eyebrow"><span className="eyebrow-line" /> Keep exploring</span><h2>Your next card<br /><em>starts with a question.</em></h2></div><div className="contact-right"><p>ArrowFin helps you explore with care. If you need verified terms, confirm them directly with the issuing bank before applying.</p><button className="primary-button" onClick={() => scrollTo('showcase')}>Return to discovery <ArrowRight size={16} /></button></div></section>
      </main>

      <footer className="site-footer"><div className="footer-top"><ArrowFinLogo compact /><div className="footer-links"><div><span>Explore</span><button onClick={() => scrollTo('top')}>Discover banks</button><button onClick={() => scrollTo('showcase')}>Credit cards</button><button onClick={() => scrollTo('compare')}>Compare cards</button></div><div><span>ArrowFin</span><button onClick={() => scrollTo('why-arrowfin')}>Why ArrowFin</button><button onClick={() => scrollTo('how-it-works')}>How it works</button><button onClick={() => scrollTo('faq')}>Help & FAQs</button><p>Credit card bills · Insurance · EMI · FASTag</p><p className="footer-legal">Privacy policy · Terms & conditions</p></div><div><span>Contact us</span><p>2nd Floor, Jeenis Road, Saidapet, Chennai - 600 015, Tamil Nadu</p><p>+91 93458 52029<br />Sakthiksfeb12@gmail.com<br />Mon - Sat: 11:00 AM - 8:00 PM</p><button onClick={() => scrollTo('contact')}>Contact the team <ArrowRight size={13} /></button></div></div></div><div className="footer-bottom"><span>© 2026 ArrowFin. Card discovery, with care.</span><span>Private by default / Clear by design</span></div></footer>
      <AnimatePresence>
        {activeCard && (
          <ThoughtCloudModal
            card={activeCard}
            anchorEl={cardAnchorEl}
            onClose={() => {
              setActiveCard(null);
              setCardAnchorEl(null);
            }}
            onCompare={() => toggleCompare(activeCard)}
            isCompared={selectedIds.has(activeCard.id)}
          />
        )}
      </AnimatePresence>
      {compareReady && <motion.button className="compare-tray" initial={{ y: 80 }} animate={{ y: 0 }} onClick={() => scrollTo('compare')}><span className="tray-count">{compareCards.length}</span><span>Cards ready to compare</span><ArrowRight size={15} /></motion.button>}
    </div>
  );
}

export default App;
