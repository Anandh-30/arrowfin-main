import { AnimatePresence, MotionConfig, motion } from 'framer-motion';
import { ArrowLeft, ArrowRight, Award, BadgeCheck, CheckCircle2, ChevronLeft, ChevronRight, ClipboardList, Compass, CreditCard, FileText, HeartHandshake, LayoutGrid, Menu, MessageCircle, Minus, MousePointerClick, Plus, Receipt, Search, ShieldCheck, SlidersHorizontal, Smile, Sparkles, Wifi, X } from 'lucide-react';
import { useEffect, useMemo, useRef, useState } from 'react';
import { ArrowFinLogo } from '@/components/ArrowFinLogo';
import CircularCarousel, { type CircularCarouselItem } from '@/components/CircularCarousel';
import { ContactPage } from '@/components/ContactPage';
import { Footer, type SitePage } from '@/components/Footer';
import { HelpPage } from '@/components/HelpPage';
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
    if (window.location.pathname === '/help' || window.location.hash === '#help') {
      return 'help';
    }
    return 'home';
  });
  const [preselectedService, setPreselectedService] = useState('');
  const [discoveryPhase, setDiscoveryPhase] = useState<'idle' | 'transitioning' | 'carousel'>('idle');
  const transitionTimerRef = useRef<number | null>(null);
  const activeBank = banks[activeBankIndex];

  const clearTransitionTimer = () => {
    if (transitionTimerRef.current !== null) {
      window.clearTimeout(transitionTimerRef.current);
      transitionTimerRef.current = null;
    }
  };

  useEffect(() => {
    const syncRouteFromLocation = () => {
      const hash = window.location.hash;
      if (hash === '#contact-us' || window.location.pathname === '/contact') {
        clearTransitionTimer();
        setDiscoveryPhase('idle');
        setActivePage('contact');
      } else if (hash === '#help' || window.location.pathname === '/help') {
        clearTransitionTimer();
        setDiscoveryPhase('idle');
        setActivePage('help');
      } else {
        setActivePage('home');
        if (hash === '#credit-card-discovery') {
          setCurrentView('banks');
          setActiveBankIndex(0);
          setFocusedCardIndex(0);
          setActiveCard(null);
          setCardAnchorEl(null);
          setDiscoveryPhase('carousel');
        } else {
          clearTransitionTimer();
          setDiscoveryPhase('idle');
          const targetId = hash.replace(/^#/, '');
          if (targetId && targetId !== 'top') {
            requestAnimationFrame(() => {
              setTimeout(() => {
                document.getElementById(targetId)?.scrollIntoView({ behavior: 'smooth', block: 'start' });
              }, 60);
            });
          }
        }
      }
    };

    syncRouteFromLocation();
    window.addEventListener('hashchange', syncRouteFromLocation);
    window.addEventListener('popstate', syncRouteFromLocation);
    return () => {
      clearTransitionTimer();
      window.removeEventListener('hashchange', syncRouteFromLocation);
      window.removeEventListener('popstate', syncRouteFromLocation);
    };
  }, []);

  const openCarousel = () => {
    clearTransitionTimer();
    setActivePage('home');
    setCurrentView('banks');
    setActiveBankIndex(0);
    setFocusedCardIndex(0);
    setActiveCard(null);
    setCardAnchorEl(null);

    const prefersReducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    if (prefersReducedMotion) {
      setDiscoveryPhase('carousel');
      if (window.location.hash !== '#credit-card-discovery') {
        window.history.pushState({ carouselOpen: true }, '', '#credit-card-discovery');
      }
      return;
    }

    setDiscoveryPhase('transitioning');
    if (window.location.hash !== '#credit-card-discovery') {
      window.history.pushState({ carouselOpen: true }, '', '#credit-card-discovery');
    }

    transitionTimerRef.current = window.setTimeout(() => {
      transitionTimerRef.current = null;
      setDiscoveryPhase('carousel');
    }, 2400);
  };

  const closeCarousel = () => {
    clearTransitionTimer();
    setDiscoveryPhase('idle');
    setCurrentView('banks');
    setActiveBankIndex(0);
    setFocusedCardIndex(0);
    setActiveCard(null);
    setCardAnchorEl(null);
    if (window.location.hash === '#credit-card-discovery') {
      window.history.pushState(null, '', '#top');
    }
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  useEffect(() => {
    if (discoveryPhase !== 'carousel' || activeCard !== null) return;

    const startScrollY = window.scrollY;
    const openedAt = Date.now();
    let hasClosed = false;
    const SCROLL_CLOSE_THRESHOLD = 140;

    const handleScroll = () => {
      if (hasClosed) return;
      if (Date.now() - openedAt < 250) return;

      if (window.scrollY - startScrollY >= SCROLL_CLOSE_THRESHOLD) {
        hasClosed = true;
        clearTransitionTimer();
        setDiscoveryPhase('idle');
        setCurrentView('banks');
        setActiveBankIndex(0);
        setFocusedCardIndex(0);
        setActiveCard(null);
        setCardAnchorEl(null);
        if (window.location.hash === '#credit-card-discovery') {
          window.history.replaceState(null, '', '#top');
        }
      }
    };

    window.addEventListener('scroll', handleScroll, { passive: true });
    return () => {
      window.removeEventListener('scroll', handleScroll);
    };
  }, [discoveryPhase, activeCard]);

  const navigateTo = (page: SitePage, sectionId?: string, service?: string) => {
    clearTransitionTimer();
    setMobileMenuOpen(false);
    setDiscoveryPhase('idle');
    if (service !== undefined) {
      setPreselectedService(service);
    }
    setActivePage(page);

    if (page === 'contact') {
      if (window.location.hash !== '#contact-us') {
        window.history.pushState(null, '', '#contact-us');
      }
    } else if (page === 'help') {
      if (window.location.hash !== '#help') {
        window.history.pushState(null, '', '#help');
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

  const handlePrevItem = () => {
    if (currentView === 'banks') {
      setActiveBankIndex((prev) => (prev - 1 + banks.length) % banks.length);
    } else if (activeBank.cards.length > 0) {
      setFocusedCardIndex((prev) => (prev - 1 + activeBank.cards.length) % activeBank.cards.length);
    }
  };

  const handleNextItem = () => {
    if (currentView === 'banks') {
      setActiveBankIndex((prev) => (prev + 1) % banks.length);
    } else if (activeBank.cards.length > 0) {
      setFocusedCardIndex((prev) => (prev + 1) % activeBank.cards.length);
    }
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
          <button className={activePage === 'help' ? 'is-active' : ''} onClick={() => navigateTo('help')}>
            Help
            {activePage === 'help' && <motion.span layoutId="nav-active-pill" className="nav-active-indicator" />}
          </button>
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
      ) : activePage === 'help' ? (
        <motion.main
          id="top"
          key="page-help"
          variants={pageTransitionVariants}
          initial="initial"
          animate="animate"
          exit="exit"
        >
          <HelpPage onNavigate={navigateTo} />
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
        {discoveryPhase === 'idle' ? (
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
            <motion.div className="eyebrow eyebrow-pill" initial={{ opacity: 0, y: 12 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.1 }}><span className="eyebrow-dot" /> CREDIT CARD DISCOVERY</motion.div>
            <motion.h1 initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.18 }}>Find the credit card<br /><span>that fits your lifestyle.</span></motion.h1>
            <motion.p className="hero-lead" initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.26 }}>Compare banks, explore card benefits and discover the right card for your needs.</motion.p>
            <motion.div className="hero-actions" initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.34 }}>
              <button type="button" className="primary-button hero-primary-btn" onClick={openCarousel}>
                Explore Credit Cards <ArrowRight size={16} />
              </button>
              <span className="hero-secondary-note">Discover cards from leading banks.</span>
            </motion.div>
            <div className="hero-proof">
              <span><CheckCircle2 size={15} /> Transparent card details</span>
              <span><ShieldCheck size={15} /> Verified bank information</span>
              <span><Sparkles size={15} /> Explore available benefits</span>
            </div>
          </div>

          <div className="hero-illustration-wrap" aria-hidden="true">
            <div className="hero-card-stage">
              <div className="hero-stage-glow" />
              <div className="hero-stage-ring" />

              {/* Back Frosted Glass Card */}
              <div className="hero-3d-card hero-3d-card--back">
                <div className="hero-card-top">
                  <span className="hero-chip hero-chip--subtle" />
                  <span className="hero-card-tier">TRAVEL</span>
                </div>
                <div className="hero-card-digits">•••• &nbsp;•••• &nbsp;•••• &nbsp;1904</div>
              </div>

              {/* Middle Teal-Navy Card */}
              <div className="hero-3d-card hero-3d-card--mid">
                <div className="hero-card-top">
                  <span className="hero-chip" />
                  <Wifi size={16} className="hero-contactless" />
                </div>
                <div className="hero-card-bottom">
                  <span className="hero-card-tier">REWARDS</span>
                  <div className="hero-card-digits">•••• &nbsp;•••• &nbsp;•••• &nbsp;7310</div>
                </div>
              </div>

              {/* Front Flagship 3D Card */}
              <div className="hero-3d-card hero-3d-card--front">
                <div className="hero-card-sheen" />
                <div className="hero-card-top">
                  <span className="hero-chip" />
                  <Wifi size={18} className="hero-contactless" />
                </div>
                <div className="hero-card-mid">
                  <span className="hero-card-brand">ARROW FIN</span>
                  <div className="hero-card-digits">•••• &nbsp;•••• &nbsp;•••• &nbsp;4829</div>
                </div>
                <div className="hero-card-bottom">
                  <span className="hero-card-tier">SIGNATURE</span>
                  <div className="hero-card-circles">
                    <span className="circle-gold" />
                    <span className="circle-white" />
                  </div>
                </div>
              </div>

              {/* Small Banking Visual Badges */}
              <div className="hero-float-badge hero-float-badge--top">
                <ShieldCheck size={14} />
                <span>Verified</span>
              </div>
              <div className="hero-float-badge hero-float-badge--bottom">
                <Sparkles size={14} />
                <span>Benefits</span>
              </div>
            </div>
          </div>
          <div className="hero-bottomline"><span>ArrowFin / Card discovery platform</span><span>Scroll to explore <ArrowRight size={14} /></span></div>
        </section>
        ) : (
            <section
              className="discovery-stage-section"
              aria-label="Bank discovery carousel"
            >
              <AnimatePresence mode="wait">
                {discoveryPhase === 'transitioning' ? (
                  <motion.div
                    key="orbit-transition"
                    className="cc-orbit-transition"
                    initial={{ opacity: 0 }}
                    animate={{ opacity: 1 }}
                    exit={{ opacity: 0, scale: 1.08 }}
                    transition={{ duration: 0.35, ease: [0.22, 1, 0.36, 1] }}
                  >
                    <div className="cc-orbit-stage" aria-hidden="true">
                      <div className="cc-3d-ambient" />
                      {[
                        { cls: 'cc-3d-card--1', brand: 'ARROW FIN', tier: 'SIGNATURE', num: '•••• 4829' },
                        { cls: 'cc-3d-card--2', brand: 'ARROW FIN', tier: 'PLATINUM', num: '•••• 7310' },
                        { cls: 'cc-3d-card--3', brand: 'ARROW FIN', tier: 'REWARDS', num: '•••• 1904' },
                        { cls: 'cc-3d-card--4', brand: 'ARROW FIN', tier: 'SELECT', num: '•••• 6521' },
                      ].map((c) => (
                        <div key={c.cls} className={`cc-3d-card-slot ${c.cls}`}>
                          <div className="cc-3d-card">
                            <div className="cc-3d-face cc-3d-face--front">
                              <span className="cc-3d-sheen" />
                              <div className="cc-3d-top">
                                <span className="cc-orbit-chip" />
                                <small>{c.tier}</small>
                              </div>
                              <div className="cc-3d-bottom">
                                <span className="cc-3d-brand">{c.brand}</span>
                                <span className="cc-3d-num">{c.num}</span>
                              </div>
                            </div>
                            <div className="cc-3d-face cc-3d-face--back">
                              <div className="cc-3d-magstripe" />
                              <div className="cc-3d-sigstrip">
                                <span>ARROW FIN</span>
                                <small>VERIFIED</small>
                              </div>
                            </div>
                          </div>
                        </div>
                      ))}
                    </div>
                    <p className="cc-orbit-caption">Preparing credit card showcase…</p>
                  </motion.div>
                ) : (
                  <motion.div
                    key="carousel-stage"
                    className="fs-carousel-container"
                    initial={{ opacity: 0, scale: 0.94 }}
                    animate={{ opacity: 1, scale: 1 }}
                    exit={{ opacity: 0 }}
                    transition={{ duration: 0.4, ease: [0.22, 1, 0.36, 1] }}
                  >
                <div className="fs-carousel-topbar">
                  <div className="fs-carousel-nav-group">
                    <button type="button" className="fs-back-button" onClick={closeCarousel}>
                      <ArrowLeft size={15} /> Back to Banner
                    </button>
                    {currentView === 'cards' && (
                      <button type="button" className="carousel-back-button" onClick={handleBackToBanks}>
                        <ArrowLeft size={13} /> Back to Banks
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
                </div>

                <div className="fs-carousel-stage">
                  <button
                    type="button"
                    className="fs-arrow-btn fs-arrow-btn--prev"
                    onClick={handlePrevItem}
                    aria-label="Previous"
                  >
                    <ChevronLeft size={22} />
                  </button>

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
                            items={carouselCards}
                            preset="cylinder"
                            intro="rise"
                            cardWidth={220}
                            aspectRatio={1}
                            speed={14}
                            captions={false}
                            gap={18}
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
                            fadeColor="transparent"
                            depthFade={0}
                            innerShade={0.12}
                            cornerRadius={12}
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

                  <button
                    type="button"
                    className="fs-arrow-btn fs-arrow-btn--next"
                    onClick={handleNextItem}
                    aria-label="Next"
                  >
                    <ChevronRight size={22} />
                  </button>
                </div>

                <div className="carousel-caption fs-carousel-caption">
                  <div>
                    <span className="eyebrow">{currentView === 'banks' ? 'Selected bank' : `${activeBank.name} cards`}</span>
                    <strong>{currentView === 'banks' ? activeBank.name : activeBank.cards[focusedCardIndex]?.name ?? activeBank.name}</strong>
                  </div>
                  {currentView === 'cards' && (
                    <p>
                      {activeBank.cards.length
                        ? 'Click any card to view full benefits, fees & eligibility'
                        : 'Return to banks to explore other issuers'}
                    </p>
                  )}
                </div>
                  </motion.div>
                )}
              </AnimatePresence>
            </section>
        )}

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
            <h2>Built for modern<br /><em>financial clarity.</em></h2>
            <p>Everything you need to discover, evaluate, and shortlist the right credit card with confidence.</p>
          </motion.div>
          <motion.div
            className="features-grid"
            variants={staggerContainerVariants}
            initial="hidden"
            whileInView="visible"
            viewport={VIEWPORT_ONCE}
          >
            <motion.div className="feature-card" variants={staggerItemVariants} whileHover={{ y: -4, rotateX: 1.5, rotateY: -1.5 }}>
              <div className="feature-icon-wrap"><Compass size={22} /><span className="feature-gold-dot" /></div>
              <h3>Smart Card Discovery</h3>
              <p>Navigate leading banks and curated card portfolios through an intuitive 3D discovery stage.</p>
            </motion.div>
            <motion.div className="feature-card" variants={staggerItemVariants} whileHover={{ y: -4, rotateX: 1.5, rotateY: -1.5 }}>
              <div className="feature-icon-wrap"><Award size={22} /><span className="feature-gold-dot" /></div>
              <h3>Exclusive Benefits</h3>
              <p>Surface cashback, travel lounge access, and reward structures clearly before you apply.</p>
            </motion.div>
            <motion.div className="feature-card" variants={staggerItemVariants} whileHover={{ y: -4, rotateX: 1.5, rotateY: -1.5 }}>
              <div className="feature-icon-wrap"><SlidersHorizontal size={22} /><span className="feature-gold-dot" /></div>
              <h3>Lifestyle Matching</h3>
              <p>Explore cards organized around everyday spending, travel privileges, and financial goals.</p>
            </motion.div>
            <motion.div className="feature-card" variants={staggerItemVariants} whileHover={{ y: -4, rotateX: 1.5, rotateY: -1.5 }}>
              <div className="feature-icon-wrap"><BadgeCheck size={22} /><span className="feature-gold-dot" /></div>
              <h3>Verified Card Information</h3>
              <p>Only verified terms are presented; unconfirmed details are transparently labelled.</p>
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
                <button
                  type="button"
                  className="outline-button faq-topics-btn"
                  onClick={() => navigateTo('help')}
                >
                  All help topics <ArrowRight size={14} aria-hidden="true" />
                </button>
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
