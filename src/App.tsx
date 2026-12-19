import { AnimatePresence, MotionConfig, motion } from 'framer-motion';
import { ArrowLeft, ArrowRight, ClipboardList, Compass, CreditCard, FileText, HeartHandshake, LayoutGrid, Menu, MessageCircle, Minus, MousePointerClick, Plus, Receipt, Search, ShieldCheck, Smile, Sparkles, X } from 'lucide-react';
import { useEffect, useMemo, useState } from 'react';
import { ArrowFinIntroLogo } from '@/components/ArrowFinIntroLogo';
import { ArrowFinLogo } from '@/components/ArrowFinLogo';
import CircularCarousel, { type CircularCarouselItem } from '@/components/CircularCarousel';
import { ContactPage } from '@/components/ContactPage';
import { Footer, type SitePage } from '@/components/Footer';
import { ThoughtCloudModal } from '@/components/ThoughtCloudModal';
import { createBankCardSvg, createCreditCardSvg } from '@/data/bankVisuals';
import { banks } from '@/data/creditCards';
import { HELP_FAQS } from '@/data/faqs';
import {
  EASE_PREMIUM,
  pageTransitionVariants,
  sectionRevealVariants,
  staggerContainerVariants,
  staggerItemVariants,
  VIEWPORT_ONCE,
} from '@/lib/motion';
import type { CreditCard as CreditCardType } from '@/types';

const homeFaqs = HELP_FAQS.slice(0, 8);

function App() {
  const [activeBankIndex, setActiveBankIndex] = useState(0);
  const [currentView, setCurrentView] = useState<'banks' | 'cards'>('banks');
  const [activeCard, setActiveCard] = useState<CreditCardType | null>(null);
  const [cardAnchorEl, setCardAnchorEl] = useState<HTMLElement | null>(null);
  const [focusedCardIndex, setFocusedCardIndex] = useState(0);
  const [openFaq, setOpenFaq] = useState<number | null>(0);
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const [activePage, setActivePage] = useState<SitePage>(() => {
    if (window.location.pathname === '/contact' || window.location.hash === '#contact-us') {
      return 'contact';
    }
    return 'home';
  });
  const [preselectedService, setPreselectedService] = useState('');
  const [introStage, setIntroStage] = useState<'intro' | 'logo' | 'fadeOut' | 'bankCarousel'>(() =>
    typeof window !== 'undefined' &&
    window.matchMedia('(prefers-reduced-motion: reduce)').matches
      ? 'bankCarousel'
      : 'intro'
  );
  const activeBank = banks[activeBankIndex];

  useEffect(() => {
    if (activePage !== 'home' || introStage === 'bankCarousel') return;

    if (introStage === 'intro') {
      const timer = window.setTimeout(() => setIntroStage('logo'), 2080);
      return () => window.clearTimeout(timer);
    }

    if (introStage === 'logo') {
      const timer = window.setTimeout(() => setIntroStage('fadeOut'), 2020);
      return () => window.clearTimeout(timer);
    }

    const timer = window.setTimeout(() => setIntroStage('bankCarousel'), 720);
    return () => window.clearTimeout(timer);
  }, [activePage, introStage]);

  useEffect(() => {
    const syncRouteFromLocation = () => {
      const hash = window.location.hash;
      if (hash === '#contact-us' || window.location.pathname === '/contact') {
        setActivePage('contact');
      } else {
        setActivePage('home');
        const targetId = hash.replace(/^#/, '');
        if (targetId && targetId !== 'top' && targetId !== 'credit-card-discovery') {
          requestAnimationFrame(() => {
            setTimeout(() => {
              document.getElementById(targetId)?.scrollIntoView({ behavior: 'smooth', block: 'start' });
            }, 60);
          });
        }
      }
    };

    syncRouteFromLocation();
    window.addEventListener('hashchange', syncRouteFromLocation);
    window.addEventListener('popstate', syncRouteFromLocation);
    return () => {
      window.removeEventListener('hashchange', syncRouteFromLocation);
      window.removeEventListener('popstate', syncRouteFromLocation);
    };
  }, []);

  const navigateTo = (page: SitePage, sectionId?: string, service?: string) => {
    setMobileMenuOpen(false);
    if (service !== undefined) {
      setPreselectedService(service);
    }
    setActivePage(page);

    if (page === 'contact') {
      if (window.location.hash !== '#contact-us') {
        window.history.pushState(null, '', '#contact-us');
      }
    } else {
      const targetHash = sectionId ? `#${sectionId}` : '#top';
      if (window.location.hash !== targetHash) {
        window.history.pushState(null, '', targetHash);
      }
    }

    requestAnimationFrame(() => {
      setTimeout(() => {
        if (sectionId) {
          document.getElementById(sectionId)?.scrollIntoView({ behavior: 'smooth', block: 'start' });
        } else {
          window.scrollTo({ top: 0, behavior: 'smooth' });
        }
      }, 40);
    });
  };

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
    <MotionConfig reducedMotion="user">
    <div className="app-shell">
      <div className="noise-layer" />
      <header className="site-nav">
        <button className="nav-logo-button" onClick={() => navigateTo('home', 'top')}><ArrowFinLogo /></button>
        <nav className={`nav-links ${mobileMenuOpen ? 'is-open' : ''}`}>
          <button className={activePage === 'home' ? 'is-active' : ''} onClick={() => navigateTo('home', 'top')}>
            Discover
            {activePage === 'home' && <motion.span layoutId="nav-active-pill" className="nav-active-indicator" />}
          </button>
          <button onClick={() => navigateTo('home', 'top')}>Cards</button>
          <button onClick={() => navigateTo('home', 'how-it-works')}>How it works</button>
          <button onClick={() => navigateTo('home', 'why-arrowfin')}>Why ArrowFin</button>
          <button className={activePage === 'contact' ? 'is-active' : ''} onClick={() => navigateTo('contact')}>
            Contact
            {activePage === 'contact' && <motion.span layoutId="nav-active-pill" className="nav-active-indicator" />}
          </button>
        </nav>
        <div className="nav-actions"><button className="nav-search" onClick={() => navigateTo('home', 'top')} aria-label="Search cards"><Search size={18} /></button><button className="nav-cta" onClick={() => navigateTo('home', 'top')}>Start exploring <ArrowRight size={15} className="nav-cta-arrow" /></button><button className="mobile-menu-button" onClick={() => setMobileMenuOpen(!mobileMenuOpen)} aria-label="Toggle menu">{mobileMenuOpen ? <X size={20} /> : <Menu size={20} />}</button></div>
      </header>

      <AnimatePresence mode="wait">
      {activePage === 'contact' ? (
        <motion.main
          id="top"
          key="page-contact"
          variants={pageTransitionVariants}
          initial="initial"
          animate="animate"
          exit="exit"
        >
          <ContactPage
            onGoHome={() => navigateTo('home', 'top')}
            initialService={preselectedService}
          />
        </motion.main>
      ) : (
      <motion.main
        id="top"
        key="page-home"
        variants={pageTransitionVariants}
        initial="initial"
        animate="animate"
        exit="exit"
      >
        <section
          className="discovery-stage-section"
          aria-label="ArrowFin credit card discovery"
        >
          {introStage !== 'bankCarousel' && (
            <ArrowFinIntroLogo fadingOut={introStage === 'fadeOut'} />
          )}

          {(introStage === 'fadeOut' || introStage === 'bankCarousel') && (
            <motion.div
              key="carousel-stage"
              className={`fs-carousel-container${currentView === 'cards' ? ' fs-carousel-container--cards' : ''}`}
              initial={{ opacity: 0, scale: 0.93, filter: 'blur(10px)' }}
              animate={{ opacity: 1, scale: 1, filter: 'blur(0px)' }}
              transition={{ duration: 0.72, ease: EASE_PREMIUM }}
            >
                <motion.div
                  className="fs-carousel-topbar"
                  initial={{ opacity: 0, y: 12 }}
                  animate={{ opacity: 1, y: 0 }}
                  transition={{ duration: 0.56, delay: 0.16, ease: EASE_PREMIUM }}
                >
                  <div className="fs-carousel-nav-group">
                    {currentView === 'cards' && (
                      <button
                        type="button"
                        className="fs-back-button"
                        onClick={handleBackToBanks}
                      >
                        <ArrowLeft size={13} strokeWidth={1.9} className="fs-back-button__icon" />
                        <span>Switch Bank</span>
                      </button>
                    )}
                  </div>
                  <div className="fs-carousel-status">
                    {currentView === 'banks' ? (
                      <span className="fs-status-label">Choose Your Bank</span>
                    ) : (
                      <>
                        <span className="fs-counter">
                          {activeBank.cards.length > 0
                            ? `${String(focusedCardIndex + 1).padStart(2, '0')} / ${String(activeBank.cards.length).padStart(2, '0')}`
                            : '00 / 00'}
                        </span>
                        <span className="carousel-bank-heading">{activeBank.name} · {activeBank.cards.length} cards</span>
                      </>
                    )}
                  </div>
                </motion.div>

                <div className="fs-carousel-stage">
                  <div className="fs-carousel-inner">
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
                            cardWidth={220}
                            aspectRatio={1}
                            speed={14}
                            captions={false}
                            gap={18}
                            tilt={-5}
                            curve={0}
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
                            fadeColor="transparent"
                            depthFade={0}
                            innerShade={0.12}
                            cornerRadius={12}
                            selectedIndex={activeBankIndex}
                            onChange={(index) => setActiveBankIndex(index)}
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
                            className="circular-carousel--cards-only"
                            items={carouselCards}
                            preset="cylinder"
                            intro="rise"
                            cardWidth={280}
                            aspectRatio={372 / 212}
                            speed={14}
                            captions={false}
                            gap={18}
                            tilt={-5}
                            curve={0}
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
                            fadeColor="transparent"
                            depthFade={0}
                            innerShade={0}
                            cornerRadius={14}
                            selectedIndex={focusedCardIndex}
                            onChange={(index) => setFocusedCardIndex(index)}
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
                  </div>
                </div>

                {currentView === 'cards' && (
                  <motion.div
                    className="carousel-caption fs-carousel-caption"
                    initial={{ opacity: 0, y: 12 }}
                    animate={{ opacity: 1, y: 0 }}
                    transition={{ duration: 0.56, delay: 0.36, ease: EASE_PREMIUM }}
                  >
                    <div>
                      <span className="eyebrow">{`${activeBank.name} cards`}</span>
                      <strong>{activeBank.cards[focusedCardIndex]?.name ?? activeBank.name}</strong>
                    </div>
                    <p>
                      {activeBank.cards.length
                        ? 'Click any card to view full benefits, fees & eligibility'
                        : 'Return to banks to explore other issuers'}
                    </p>
                  </motion.div>
                )}
              </motion.div>
            )}
        </section>

        <motion.section
          className="signal-strip"
          variants={sectionRevealVariants}
          initial="hidden"
          whileInView="visible"
          viewport={VIEWPORT_ONCE}
        >
          <div className="signal-item"><span>Choose Your Bank</span></div><div className="signal-item"><span className="signal-number">04</span><span>collections to start</span></div><div className="signal-item"><span className="signal-number">100%</span><span>verified terms</span></div><div className="signal-message"><Sparkles size={16} /> Built for better financial decisions</div>
        </motion.section>

        <section className="features-section section-pad" id="features">
          <motion.div
            className="center-heading"
            variants={sectionRevealVariants}
            initial="hidden"
            whileInView="visible"
            viewport={VIEWPORT_ONCE}
          >
            <span className="eyebrow"><span className="eyebrow-line" /> Platform highlights</span>
            <h2>Build for Your Own<br /><em>Clarity</em></h2>
            <p>Everything you need to discover, evaluate, and shortlist the right credit card with confidence.</p>
          </motion.div>
          <motion.div
            className="features-grid"
            variants={staggerContainerVariants}
            initial="hidden"
            whileInView="visible"
            viewport={VIEWPORT_ONCE}
          >
            <motion.div
              className="feature-card"
              variants={staggerItemVariants}
              whileHover={{ y: -4, rotateX: 1.5, rotateY: -1.5 }}
              role="button"
              tabIndex={0}
              style={{ cursor: 'pointer' }}
              onClick={() => {
                setIntroStage('bankCarousel');
                setCurrentView('banks');
                setActiveCard(null);
                setCardAnchorEl(null);
                navigateTo('home', 'top');
              }}
              onKeyDown={(e) => {
                if (e.key === 'Enter' || e.key === ' ') {
                  e.preventDefault();
                  setIntroStage('bankCarousel');
                  setCurrentView('banks');
                  setActiveCard(null);
                  setCardAnchorEl(null);
                  navigateTo('home', 'top');
                }
              }}
            >
              <div className="feature-icon-wrap feature-icon-wrap--bulb">
                <svg
                  className="feature-icon feature-icon--bulb"
                  width="22"
                  height="22"
                  viewBox="0 0 24 24"
                  fill="none"
                  stroke="currentColor"
                  strokeWidth="2"
                  strokeLinecap="round"
                  strokeLinejoin="round"
                  aria-hidden="true"
                >
                  <g className="af-bulb-rays">
                    <line x1="12" y1="0.8" x2="12" y2="2.6" />
                    <line x1="4.4" y1="4.2" x2="5.7" y2="5.5" />
                    <line x1="19.6" y1="4.2" x2="18.3" y2="5.5" />
                    <line x1="2.2" y1="10.2" x2="3.9" y2="10.2" />
                    <line x1="20.1" y1="10.2" x2="21.8" y2="10.2" />
                  </g>
                  <path
                    className="af-bulb-glass"
                    d="M15 14c.2-1 .7-1.7 1.5-2.5 1-.9 1.5-2.2 1.5-3.5A6 6 0 0 0 6 8c0 1 .2 2.2 1.5 3.5.7.7 1.3 1.5 1.5 2.5"
                  />
                  <path d="M9 18h6" />
                  <path d="M10 22h4" />
                </svg>
                <span className="feature-gold-dot" />
              </div>
              <h3>Know What Card You Are Using</h3>
              <p>We urge you to go through the card gallery above and understand what credit card you are using.</p>
            </motion.div>
            <motion.div className="feature-card" variants={staggerItemVariants} whileHover={{ y: -4, rotateX: 1.5, rotateY: -1.5 }}>
              <div className="feature-icon-wrap feature-icon-wrap--question">
                <svg
                  className="feature-icon feature-icon--question"
                  width="22"
                  height="22"
                  viewBox="0 0 24 24"
                  fill="none"
                  stroke="currentColor"
                  strokeWidth="2"
                  strokeLinecap="round"
                  strokeLinejoin="round"
                  aria-hidden="true"
                >
                  <circle className="af-q-ring" cx="12" cy="12" r="10" pathLength="1" />
                  <path className="af-q-curve" d="M9.09 9a3 3 0 0 1 5.83 1c0 2-3 3-3 3" pathLength="1" />
                  <path className="af-q-dot" d="M12 17h.01" pathLength="1" />
                </svg>
                <span className="feature-gold-dot" />
              </div>
              <h3>Do You Know?</h3>
              <p>By using your credit card properly, you can avoid the chance of becoming a customer defaulter.</p>
            </motion.div>
            <motion.div className="feature-card" variants={staggerItemVariants} whileHover={{ y: -4, rotateX: 1.5, rotateY: -1.5 }}>
              <div className="feature-icon-wrap feature-icon-wrap--alert">
                <svg
                  className="feature-icon feature-icon--alert"
                  width="22"
                  height="22"
                  viewBox="0 0 24 24"
                  fill="none"
                  stroke="currentColor"
                  strokeWidth="2"
                  strokeLinecap="round"
                  strokeLinejoin="round"
                  aria-hidden="true"
                >
                  <circle className="af-alert-ring" cx="12" cy="12" r="10" pathLength="1" />
                  <line className="af-alert-stem" x1="12" y1="8" x2="12" y2="12" pathLength="1" />
                  <line className="af-alert-dot" x1="12" y1="16" x2="12.01" y2="16" pathLength="1" />
                </svg>
                <span className="feature-gold-dot" />
              </div>
              <h3>Know What You Are Losing</h3>
              <p>Even when you pay the minimum due properly, you may lose up to ₹4,500 in interest on ₹1 lakh outstanding.</p>
            </motion.div>
            <motion.div
              className="feature-card"
              variants={staggerItemVariants}
              whileHover={{ y: -4, rotateX: 1.5, rotateY: -1.5 }}
              role="button"
              tabIndex={0}
              style={{ cursor: 'pointer' }}
              onClick={() => navigateTo('contact')}
              onKeyDown={(e) => {
                if (e.key === 'Enter' || e.key === ' ') {
                  e.preventDefault();
                  navigateTo('contact');
                }
              }}
            >
              <div className="feature-icon-wrap feature-icon-wrap--shield">
                <svg
                  className="feature-icon feature-icon--shield"
                  width="22"
                  height="22"
                  viewBox="0 0 24 24"
                  fill="none"
                  stroke="currentColor"
                  strokeWidth="2"
                  strokeLinecap="round"
                  strokeLinejoin="round"
                  aria-hidden="true"
                >
                  <path
                    className="af-shield-outline"
                    d="M12 2.2c-1.8 1.5-4.3 2.8-6.9 2.8a1 1 0 0 0-1 1v7c0 5 3.5 7.5 7.57 8.94a1 1 0 0 0 .66 0C16.4 20.5 19.9 18 19.9 13V6a1 1 0 0 0-1-1c-2.6 0-5.1-1.3-6.9-2.8Z"
                    pathLength="1"
                  />
                  <path
                    className="af-shield-check"
                    d="m9 12 2 2 4-4"
                    pathLength="1"
                  />
                </svg>
                <span className="feature-gold-dot" />
              </div>
              <h3>What Can You Do to Prevent It?</h3>
              <p>If you need this information now, scroll down for more details.</p>
            </motion.div>
          </motion.div>
        </section>

        <section className="how-section section-pad" id="how-it-works">
          <motion.div
            className="center-heading"
            initial="hidden"
            whileInView="visible"
            viewport={VIEWPORT_ONCE}
          >
            <motion.span
              className="eyebrow"
              variants={{ hidden: { opacity: 0, y: 10 }, visible: { opacity: 1, y: 0, transition: { duration: 0.35, ease: EASE_PREMIUM } } }}
            >
              <span className="eyebrow-line" /> HOW IT WORKS
            </motion.span>
            <motion.h2
              variants={{ hidden: { opacity: 0, y: 16 }, visible: { opacity: 1, y: 0, transition: { duration: 0.42, delay: 0.06, ease: EASE_PREMIUM } } }}
            >
              Three simple steps.<br />
              <motion.em
                className="how-heading-gradient"
                animate={{ backgroundPosition: ['0% 50%', '100% 50%', '0% 50%'] }}
                transition={{ duration: 6, repeat: Infinity, ease: 'easeInOut' }}
              >
                We do the rest.
              </motion.em>
            </motion.h2>
            <motion.p
              variants={{ hidden: { opacity: 0, y: 12 }, visible: { opacity: 1, y: 0, transition: { duration: 0.4, delay: 0.16, ease: EASE_PREMIUM } } }}
            >
              No apps to learn and no forms to fill. Just tell us what you need.
            </motion.p>
          </motion.div>

          <div className="steps-grid">
            <motion.div
              className="how-timeline-track"
              aria-hidden="true"
              initial={{ scaleX: 0, opacity: 0 }}
              whileInView={{ scaleX: 1, opacity: 0.75 }}
              viewport={VIEWPORT_ONCE}
              transition={{ duration: 0.95, delay: 0.25, ease: EASE_PREMIUM }}
              style={{ transformOrigin: 'left center' }}
            >
              <motion.span
                className="how-timeline-pulse"
                animate={{ left: ['0%', '100%'], opacity: [0, 1, 1, 0] }}
                transition={{ duration: 2.8, repeat: Infinity, repeatDelay: 1.4, ease: 'easeInOut' }}
              />
            </motion.div>

            {/* Step 1 */}
            <motion.div
              className="step-card"
              initial={{ opacity: 0, y: 18 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={VIEWPORT_ONCE}
              transition={{ duration: 0.45, delay: 0.2, ease: EASE_PREMIUM }}
            >
              <motion.div
                className="step-icon-box"
                initial={{ opacity: 0, scale: 0.88, rotateX: 16, rotateY: -18 }}
                whileInView={{ opacity: 1, scale: 1, rotateX: 0, rotateY: 0 }}
                whileHover={{ y: -4, rotateX: 6, rotateY: -6, scale: 1.03 }}
                viewport={VIEWPORT_ONCE}
                transition={{ duration: 0.5, delay: 0.22, ease: EASE_PREMIUM }}
              >
                <motion.span
                  className="step-icon-inner"
                  animate={{ x: [0, 2.5, 0], y: [0, -2.5, 0] }}
                  transition={{ duration: 2.6, repeat: Infinity, ease: 'easeInOut' }}
                >
                  <MousePointerClick size={28} aria-hidden="true" />
                </motion.span>
                <motion.span
                  className="step-badge"
                  initial={{ scale: 0 }}
                  whileInView={{ scale: 1 }}
                  viewport={VIEWPORT_ONCE}
                  transition={{ type: 'spring', stiffness: 420, damping: 18, delay: 0.34 }}
                >
                  1
                </motion.span>
              </motion.div>
              <motion.h3
                initial={{ opacity: 0, y: 10 }}
                whileInView={{ opacity: 1, y: 0 }}
                viewport={VIEWPORT_ONCE}
                transition={{ duration: 0.35, delay: 0.3, ease: EASE_PREMIUM }}
              >
                Choose your bill
              </motion.h3>
              <motion.p
                initial={{ opacity: 0, y: 8 }}
                whileInView={{ opacity: 1, y: 0 }}
                viewport={VIEWPORT_ONCE}
                transition={{ duration: 0.35, delay: 0.38, ease: EASE_PREMIUM }}
              >
                Tap a bill above, call us, send a WhatsApp message or walk in to our Saidapet branch.
              </motion.p>
            </motion.div>

            {/* Step 2 */}
            <motion.div
              className="step-card"
              initial={{ opacity: 0, y: 18 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={VIEWPORT_ONCE}
              transition={{ duration: 0.45, delay: 0.45, ease: EASE_PREMIUM }}
            >
              <motion.div
                className="step-icon-box"
                initial={{ opacity: 0, scale: 0.88, rotateX: 16, rotateY: -18 }}
                whileInView={{ opacity: 1, scale: 1, rotateX: 0, rotateY: 0 }}
                whileHover={{ y: -4, rotateX: 6, rotateY: 6, scale: 1.03 }}
                viewport={VIEWPORT_ONCE}
                transition={{ duration: 0.5, delay: 0.47, ease: EASE_PREMIUM }}
              >
                <motion.span
                  className="step-icon-inner"
                  animate={{ y: [0, -3, 0] }}
                  transition={{ duration: 2.8, repeat: Infinity, ease: 'easeInOut', delay: 0.3 }}
                >
                  <ClipboardList size={28} aria-hidden="true" />
                </motion.span>
                <motion.span
                  className="step-badge"
                  initial={{ scale: 0 }}
                  whileInView={{ scale: 1 }}
                  viewport={VIEWPORT_ONCE}
                  transition={{ type: 'spring', stiffness: 420, damping: 18, delay: 0.59 }}
                >
                  2
                </motion.span>
              </motion.div>
              <motion.h3
                initial={{ opacity: 0, y: 10 }}
                whileInView={{ opacity: 1, y: 0 }}
                viewport={VIEWPORT_ONCE}
                transition={{ duration: 0.35, delay: 0.55, ease: EASE_PREMIUM }}
              >
                Share the details
              </motion.h3>
              <motion.p
                initial={{ opacity: 0, y: 8 }}
                whileInView={{ opacity: 1, y: 0 }}
                viewport={VIEWPORT_ONCE}
                transition={{ duration: 0.35, delay: 0.63, ease: EASE_PREMIUM }}
              >
                Give us your bill or account details. We explain our service charge in writing before we pay.
              </motion.p>
            </motion.div>

            {/* Step 3 */}
            <motion.div
              className="step-card"
              initial={{ opacity: 0, y: 18 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={VIEWPORT_ONCE}
              transition={{ duration: 0.45, delay: 0.7, ease: EASE_PREMIUM }}
            >
              <motion.div
                className="step-icon-box"
                initial={{ opacity: 0, scale: 0.88, rotateX: 16, rotateY: -18 }}
                whileInView={{ opacity: 1, scale: 1, rotateX: 0, rotateY: 0 }}
                whileHover={{ y: -4, rotateX: -6, rotateY: 6, scale: 1.03 }}
                viewport={VIEWPORT_ONCE}
                transition={{ duration: 0.5, delay: 0.72, ease: EASE_PREMIUM }}
              >
                <motion.span
                  className="step-icon-inner"
                  animate={{ scale: [1, 1.07, 1], rotate: [0, 5, -4, 0] }}
                  transition={{ duration: 3.2, repeat: Infinity, ease: 'easeInOut', delay: 0.6 }}
                >
                  <Smile size={28} aria-hidden="true" />
                </motion.span>
                <motion.span
                  className="step-badge"
                  initial={{ scale: 0 }}
                  whileInView={{ scale: 1 }}
                  viewport={VIEWPORT_ONCE}
                  transition={{ type: 'spring', stiffness: 420, damping: 18, delay: 0.84 }}
                >
                  3
                </motion.span>
              </motion.div>
              <motion.h3
                initial={{ opacity: 0, y: 10 }}
                whileInView={{ opacity: 1, y: 0 }}
                viewport={VIEWPORT_ONCE}
                transition={{ duration: 0.35, delay: 0.8, ease: EASE_PREMIUM }}
              >
                Relax, we’ve got it
              </motion.h3>
              <motion.p
                initial={{ opacity: 0, y: 8 }}
                whileInView={{ opacity: 1, y: 0 }}
                viewport={VIEWPORT_ONCE}
                transition={{ duration: 0.35, delay: 0.88, ease: EASE_PREMIUM }}
              >
                We make the payment carefully and give you a receipt. Posting times are set by your biller or bank.
              </motion.p>
            </motion.div>
          </div>

          <motion.div
            className="how-cta-wrap"
            initial={{ opacity: 0, y: 14 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={VIEWPORT_ONCE}
            transition={{ duration: 0.4, delay: 0.94, ease: EASE_PREMIUM }}
          >
            <motion.button
              type="button"
              className="teal-button"
              whileHover={{ y: -2, scale: 1.03 }}
              whileTap={{ scale: 0.98 }}
              onClick={() => navigateTo('contact', 'callback-form')}
            >
              Pay My Bill <ArrowRight size={16} className="how-cta-arrow" aria-hidden="true" />
            </motion.button>
          </motion.div>
        </section>

        <section className="why-section section-pad" id="why-arrowfin">
          <motion.div
            className="center-heading"
            variants={sectionRevealVariants}
            initial="hidden"
            whileInView="visible"
            viewport={VIEWPORT_ONCE}
          >
            <span className="eyebrow"><span className="eyebrow-line" /> WHY ARROWFIN</span>
            <h2>We take care of it,<br /><em>so you don’t have to</em></h2>
            <p>Paying a bill should never feel stressful. Here is what you can count on, every single time.</p>
          </motion.div>
          <motion.div
            className="why-grid"
            variants={staggerContainerVariants}
            initial="hidden"
            whileInView="visible"
            viewport={VIEWPORT_ONCE}
          >
            <motion.div className="why-card" variants={staggerItemVariants} whileHover={{ y: -3 }}>
              <span className="why-icon"><Receipt size={20} aria-hidden="true" /></span>
              <h3>A receipt every time</h3>
              <p>Every payment comes with a clear receipt, so you always have proof.</p>
            </motion.div>
            <motion.div className="why-card" variants={staggerItemVariants} whileHover={{ y: -3 }}>
              <span className="why-icon"><ShieldCheck size={20} aria-hidden="true" /></span>
              <h3>Safe, careful handling</h3>
              <p>Your details are handled with care. We never ask for your OTP, PIN or CVV.</p>
            </motion.div>
            <motion.div className="why-card" variants={staggerItemVariants} whileHover={{ y: -3 }}>
              <span className="why-icon"><LayoutGrid size={20} aria-hidden="true" /></span>
              <h3>All bills in one place</h3>
              <p>Cards, utilities, recharges, insurance, EMIs, rent and fees at one friendly counter.</p>
            </motion.div>
            <motion.div className="why-card" variants={staggerItemVariants} whileHover={{ y: -3 }}>
              <span className="why-icon"><FileText size={20} aria-hidden="true" /></span>
              <h3>Charges in writing</h3>
              <p>Our service charge is shown to you in writing before we pay. No surprises.</p>
            </motion.div>
            <motion.div className="why-card" variants={staggerItemVariants} whileHover={{ y: -3 }}>
              <span className="why-icon"><HeartHandshake size={20} aria-hidden="true" /></span>
              <h3>Real people who care</h3>
              <p>Talk to our team in person in Saidapet, by phone or on WhatsApp.</p>
            </motion.div>
          </motion.div>
        </section>

        <motion.section
          className="faq-section section-pad"
          id="faq"
          variants={sectionRevealVariants}
          initial="hidden"
          whileInView="visible"
          viewport={VIEWPORT_ONCE}
        >
          <div className="faq-intro">
            <span className="eyebrow"><span className="eyebrow-line" /> QUESTIONS</span>
            <h2>Good questions,<br /><em>honest answers</em></h2>
            <p>Everything you might want to know before you hand us a bill.</p>

            <div className="faq-support-card">
              <h3>Still have a question?</h3>
              <p>We are happy to explain anything, in person or on the phone.</p>
              <div className="faq-support-actions">
                <a
                  href="https://wa.me/919345852029"
                  target="_blank"
                  rel="noopener noreferrer"
                  className="teal-button faq-wa-btn"
                >
                  <MessageCircle size={15} aria-hidden="true" /> Ask on WhatsApp
                </a>
              </div>
            </div>
          </div>

          <div className="faq-list">
            {homeFaqs.map((item, index) => {
              const isOpen = openFaq === index;
              return (
                <div className={`faq-item ${isOpen ? 'is-open' : ''}`} key={item.question}>
                  <button
                    type="button"
                    aria-expanded={isOpen}
                    onClick={() => setOpenFaq(isOpen ? null : index)}
                  >
                    <span>{item.question}</span>
                    <span className="faq-toggle" aria-hidden="true">
                      {isOpen ? <Minus size={17} /> : <Plus size={17} />}
                    </span>
                  </button>
                  <AnimatePresence initial={false}>
                    {isOpen && (
                      <motion.div
                        className="faq-answer"
                        initial={{ height: 0, opacity: 0 }}
                        animate={{ height: 'auto', opacity: 1 }}
                        exit={{ height: 0, opacity: 0 }}
                        transition={{ duration: 0.22 }}
                      >
                        <p>{item.answer}</p>
                      </motion.div>
                    )}
                  </AnimatePresence>
                </div>
              );
            })}
          </div>
        </motion.section>

        <motion.section
          className="contact-section section-pad"
          id="contact"
          variants={sectionRevealVariants}
          initial="hidden"
          whileInView="visible"
          viewport={VIEWPORT_ONCE}
        >
          <div><span className="eyebrow"><span className="eyebrow-line" /> Keep exploring</span><h2>Your next card<br /><em>starts with a question.</em></h2></div><div className="contact-right"><p>ArrowFin helps you explore with care. If you need verified terms, confirm them directly with the issuing bank before applying.</p><button className="primary-button" onClick={() => navigateTo('contact')}>Contact ArrowFin Saidapet <ArrowRight size={16} /></button></div>
        </motion.section>
      </motion.main>
      )}
      </AnimatePresence>

      <Footer onNavigate={navigateTo} />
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
    </MotionConfig>
  );
}

export default App;
