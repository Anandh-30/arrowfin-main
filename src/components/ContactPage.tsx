import { AnimatePresence, motion } from 'framer-motion';
import {
  AlertCircle,
  ArrowRight,
  CheckCircle2,
  ChevronRight,
  Clock,
  ExternalLink,
  Mail,
  MapPin,
  MessageCircle,
  Navigation,
  Phone,
  ShieldAlert,
  Star,
  User,
} from 'lucide-react';
import { useEffect, useState, type FormEvent } from 'react';
import {
  feedbackVariants,
  sectionRevealVariants,
  staggerContainerVariants,
  staggerItemVariants,
  VIEWPORT_ONCE,
} from '@/lib/motion';
import './ContactPage.css';

export interface ContactPageProps {
  onGoHome: () => void;
  initialService?: string;
}

const SERVICE_OPTIONS = [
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
  'Gold Loan',
  'Spot Cash',
  'Consultation',
  'Travel & Darshan',
];

const AREAS_WE_SERVE = [
  'Saidapet',
  'Guindy',
  'T. Nagar',
  'Little Mount',
  'Nandanam',
  'Kotturpuram',
  'West Mambalam',
  'Ashok Nagar',
  'K.K. Nagar',
  'Jafferkhanpet',
];

const MAX_MESSAGE_LENGTH = 500;
const GOOGLE_MAPS_URL =
  'https://www.google.com/maps/search/?api=1&query=2nd+Floor,+Jeenis+Road,+Saidapet,+Chennai+600015';
const GOOGLE_MAPS_EMBED_URL =
  'https://maps.google.com/maps?q=2nd+Floor,+Jeenis+Road,+Saidapet,+Chennai+600015&t=&z=16&ie=UTF8&iwloc=&output=embed';

interface FormErrors {
  fullName?: string;
  mobile?: string;
  email?: string;
  service?: string;
  consent?: string;
}

export function ContactPage({ onGoHome, initialService = '' }: ContactPageProps) {
  const [fullName, setFullName] = useState('');
  const [mobile, setMobile] = useState('');
  const [email, setEmail] = useState('');
  const [service, setService] = useState(initialService);
  const [message, setMessage] = useState('');
  const [consent, setConsent] = useState(false);
  const [errors, setErrors] = useState<FormErrors>({});
  const [submitting, setSubmitting] = useState(false);
  const [submitState, setSubmitState] = useState<{
    type: 'success' | 'error';
    text: string;
  } | null>(null);

  useEffect(() => {
    if (initialService) {
      setService(initialService);
    }
  }, [initialService]);

  const validate = (): FormErrors => {
    const nextErrors: FormErrors = {};
    const trimmedName = fullName.trim();
    const digitsOnly = mobile.replace(/[\s-]/g, '');
    const trimmedEmail = email.trim();

    if (!trimmedName) {
      nextErrors.fullName = 'Please enter your full name.';
    } else if (trimmedName.length < 2) {
      nextErrors.fullName = 'Full name must be at least 2 characters.';
    }

    if (!digitsOnly) {
      nextErrors.mobile = 'Please enter your 10-digit Indian mobile number.';
    } else if (!/^[6-9]\d{9}$/.test(digitsOnly)) {
      nextErrors.mobile = 'Enter a valid 10-digit Indian mobile number starting with 6–9.';
    }

    if (trimmedEmail && !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(trimmedEmail)) {
      nextErrors.email = 'Please enter a valid email address.';
    }

    if (!service) {
      nextErrors.service = 'Please select a service.';
    }

    if (!consent) {
      nextErrors.consent = 'Please agree to the contact consent before sending your enquiry.';
    }

    return nextErrors;
  };

  const handleSubmit = async (event: FormEvent) => {
    event.preventDefault();
    setSubmitState(null);

    const validationErrors = validate();
    setErrors(validationErrors);
    if (Object.keys(validationErrors).length > 0) {
      return;
    }

    const endpoint = import.meta.env.VITE_ENQUIRY_API_URL as string | undefined;
    if (!endpoint) {
      setSubmitState({
        type: 'error',
        text: 'Online enquiry submission is not connected to a backend service yet. Please call +91 93458 52029, message us on WhatsApp, or email arrowfin.chennai@gmail.com directly.',
      });
      return;
    }

    setSubmitting(true);
    try {
      const response = await fetch(endpoint, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          fullName: fullName.trim(),
          mobile: `+91${mobile.replace(/[\s-]/g, '')}`,
          email: email.trim() || undefined,
          service,
          message: message.trim() || undefined,
          consent: true,
        }),
      });

      if (!response.ok) {
        throw new Error(`Server responded with status ${response.status}`);
      }

      setSubmitState({
        type: 'success',
        text: 'Thank you. Your enquiry has been received and our Saidapet team will call you back during working hours.',
      });
      setFullName('');
      setMobile('');
      setEmail('');
      setService('');
      setMessage('');
      setConsent(false);
      setErrors({});
    } catch {
      setSubmitState({
        type: 'error',
        text: 'We could not send your enquiry right now. Please call +91 93458 52029 or reach us on WhatsApp.',
      });
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div className="contact-page">
      {/* 1. Contact Page Hero Section */}
      <section className="cp-hero">
        <div className="cp-hero-inner">
          <div className="cp-hero-copy">
            <nav className="cp-breadcrumb" aria-label="Breadcrumb">
              <button type="button" onClick={onGoHome}>
                Home
              </button>
              <ChevronRight size={14} aria-hidden="true" />
              <span>Contact Us</span>
            </nav>

            <span className="cp-eyebrow">GET IN TOUCH</span>
            <h1>A Real Person. A Quick Response.</h1>
            <p className="cp-hero-lead">
              Have a question or need help with a payment? Reach out to us. Our team is always
              ready to help.
            </p>
          </div>

          <div className="cp-hero-illustration" aria-hidden="true">
            <div className="cp-support-stage">
              <div className="cp-support-glow" />
              <div className="cp-support-ring" />

              {/* Orbiting 3D Communication Icons */}
              <div className="cp-orbit-track">
                <div className="cp-orbit-node cp-orbit-node--phone">
                  <div className="cp-3d-icon-card">
                    <Phone size={18} />
                  </div>
                </div>
                <div className="cp-orbit-node cp-orbit-node--whatsapp">
                  <div className="cp-3d-icon-card">
                    <MessageCircle size={18} />
                  </div>
                </div>
                <div className="cp-orbit-node cp-orbit-node--email">
                  <div className="cp-3d-icon-card">
                    <Mail size={18} />
                  </div>
                </div>
              </div>

              {/* Central Floating Glassmorphism Message Panel */}
              <div className="cp-glass-panel">
                <div className="cp-glass-header">
                  <div className="cp-glass-agent">
                    <span className="cp-agent-dot" />
                    <span>ArrowFin Support</span>
                  </div>
                  <span className="cp-glass-badge">LIVE</span>
                </div>

                <div className="cp-glass-thread">
                  <div className="cp-msg cp-msg--incoming">
                    <span>Need help with my bill payment</span>
                  </div>

                  <div className="cp-typing-row">
                    <span className="cp-typing-dot" />
                    <span className="cp-typing-dot" />
                    <span className="cp-typing-dot" />
                  </div>

                  <div className="cp-msg cp-msg--reply">
                    <span>We&apos;re on it! Let&apos;s take care of this for you.</span>
                    <span className="cp-reply-check">
                      <CheckCircle2 size={14} />
                    </span>
                  </div>
                </div>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* 2. Contact Information Cards */}
      <section className="cp-section cp-cards-section">
        <div className="cp-container">
          <motion.div
            className="cp-info-grid"
            variants={staggerContainerVariants}
            initial="hidden"
            whileInView="visible"
            viewport={VIEWPORT_ONCE}
          >
            <motion.div className="cp-info-card" variants={staggerItemVariants} whileHover={{ y: -3 }}>
              <div className="cp-info-icon">
                <Phone size={20} />
              </div>
              <h2>Call Us</h2>
              <p className="cp-info-value">+91 93458 52029</p>
              <a href="tel:+919345852029" className="cp-info-link">
                Call now <ArrowRight size={14} />
              </a>
            </motion.div>

            <motion.div className="cp-info-card" variants={staggerItemVariants} whileHover={{ y: -3 }}>
              <div className="cp-info-icon">
                <MessageCircle size={20} />
              </div>
              <h2>WhatsApp</h2>
              <p className="cp-info-value">Chat with our team</p>
              <a
                href="https://wa.me/919345852029"
                target="_blank"
                rel="noopener noreferrer"
                className="cp-info-link"
              >
                Open WhatsApp <ExternalLink size={14} />
              </a>
            </motion.div>

            <motion.div className="cp-info-card" variants={staggerItemVariants} whileHover={{ y: -3 }}>
              <div className="cp-info-icon">
                <Mail size={20} />
              </div>
              <h2>Email</h2>
              <p className="cp-info-value">arrowfin.chennai@gmail.com</p>
              <a href="mailto:arrowfin.chennai@gmail.com" className="cp-info-link">
                Send an email <ArrowRight size={14} />
              </a>
            </motion.div>

            <motion.div className="cp-info-card" variants={staggerItemVariants} whileHover={{ y: -3 }}>
              <div className="cp-info-icon">
                <Clock size={20} />
              </div>
              <h2>Working Hours</h2>
              <p className="cp-info-value">Mon – Sat: 11:00 AM – 8:00 PM</p>
              <span className="cp-info-muted">Sunday: Closed</span>
            </motion.div>
          </motion.div>
        </div>
      </section>

      {/* 3 & 4. Request a Callback Form + Visit Our Branch Card */}
      <section className="cp-section cp-main-section">
        <div className="cp-container cp-main-grid">
          {/* 3. Request a Callback Form */}
          <motion.div
            className="cp-form-card"
            id="callback-form"
            variants={sectionRevealVariants}
            initial="hidden"
            whileInView="visible"
            viewport={VIEWPORT_ONCE}
          >
            <h2>Request a callback</h2>
            <p className="cp-form-desc">
              Share a few details and our team will call you back during working hours.
            </p>

            <form onSubmit={handleSubmit} noValidate className="cp-form">
              <div className="cp-field">
                <label htmlFor="cp-full-name">
                  Full Name <span className="cp-req">*</span>
                </label>
                <input
                  id="cp-full-name"
                  type="text"
                  value={fullName}
                  onChange={(e) => setFullName(e.target.value)}
                  placeholder="Enter your full name"
                  aria-invalid={Boolean(errors.fullName)}
                />
                <AnimatePresence>
                  {errors.fullName && (
                    <motion.span className="cp-error" variants={feedbackVariants} initial="initial" animate="animate" exit="exit">
                      {errors.fullName}
                    </motion.span>
                  )}
                </AnimatePresence>
              </div>

              <div className="cp-field">
                <label htmlFor="cp-mobile">
                  Mobile Number <span className="cp-req">*</span>
                </label>
                <div className="cp-phone-input">
                  <span className="cp-phone-prefix">+91</span>
                  <input
                    id="cp-mobile"
                    type="tel"
                    inputMode="numeric"
                    maxLength={10}
                    value={mobile}
                    onChange={(e) => setMobile(e.target.value.replace(/[^\d]/g, '').slice(0, 10))}
                    placeholder="93458 52029"
                    aria-invalid={Boolean(errors.mobile)}
                  />
                </div>
                <AnimatePresence>
                  {errors.mobile && (
                    <motion.span className="cp-error" variants={feedbackVariants} initial="initial" animate="animate" exit="exit">
                      {errors.mobile}
                    </motion.span>
                  )}
                </AnimatePresence>
              </div>

              <div className="cp-field">
                <label htmlFor="cp-email">
                  Email <span className="cp-opt">(Optional)</span>
                </label>
                <input
                  id="cp-email"
                  type="email"
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  placeholder="you@example.com"
                  aria-invalid={Boolean(errors.email)}
                />
                <AnimatePresence>
                  {errors.email && (
                    <motion.span className="cp-error" variants={feedbackVariants} initial="initial" animate="animate" exit="exit">
                      {errors.email}
                    </motion.span>
                  )}
                </AnimatePresence>
              </div>

              <div className="cp-field">
                <label htmlFor="cp-service">
                  Service <span className="cp-req">*</span>
                </label>
                <select
                  id="cp-service"
                  value={service}
                  onChange={(e) => setService(e.target.value)}
                  aria-invalid={Boolean(errors.service)}
                >
                  <option value="">Select a service</option>
                  {SERVICE_OPTIONS.map((opt) => (
                    <option key={opt} value={opt}>
                      {opt}
                    </option>
                  ))}
                </select>
                <AnimatePresence>
                  {errors.service && (
                    <motion.span className="cp-error" variants={feedbackVariants} initial="initial" animate="animate" exit="exit">
                      {errors.service}
                    </motion.span>
                  )}
                </AnimatePresence>
              </div>

              <div className="cp-field">
                <div className="cp-label-row">
                  <label htmlFor="cp-message">
                    Message <span className="cp-opt">(Optional)</span>
                  </label>
                  <span className="cp-char-count">
                    {message.length} / {MAX_MESSAGE_LENGTH}
                  </span>
                </div>
                <textarea
                  id="cp-message"
                  rows={4}
                  maxLength={MAX_MESSAGE_LENGTH}
                  value={message}
                  onChange={(e) => setMessage(e.target.value.slice(0, MAX_MESSAGE_LENGTH))}
                  placeholder="How can we help you?"
                />
              </div>

              <div className="cp-consent">
                <label className="cp-checkbox-label">
                  <input
                    type="checkbox"
                    checked={consent}
                    onChange={(e) => setConsent(e.target.checked)}
                  />
                  <span>
                    I agree to be contacted by ArrowFin about this enquiry by phone, WhatsApp or
                    email, as described in the Privacy Policy.
                  </span>
                </label>
                <AnimatePresence>
                  {errors.consent && (
                    <motion.span className="cp-error" variants={feedbackVariants} initial="initial" animate="animate" exit="exit">
                      {errors.consent}
                    </motion.span>
                  )}
                </AnimatePresence>
              </div>

              <AnimatePresence>
              {submitState && (
                <motion.div
                  className={`cp-status-banner ${
                    submitState.type === 'success' ? 'is-success' : 'is-error'
                  }`}
                  role="alert"
                  variants={feedbackVariants}
                  initial="initial"
                  animate="animate"
                  exit="exit"
                >
                  {submitState.type === 'success' ? (
                    <CheckCircle2 size={18} aria-hidden="true" />
                  ) : (
                    <AlertCircle size={18} aria-hidden="true" />
                  )}
                  <span>{submitState.text}</span>
                </motion.div>
              )}
              </AnimatePresence>

              <button type="submit" className="primary-button cp-submit-btn" disabled={submitting}>
                {submitting ? 'Sending...' : 'Send enquiry'}
                <ArrowRight size={16} />
              </button>
            </form>
          </motion.div>

          {/* 4, 5, 6. Visit Our Branch Card + Areas We Serve + Safety Notice */}
          <motion.div
            className="cp-side-stack"
            variants={sectionRevealVariants}
            initial="hidden"
            whileInView="visible"
            viewport={VIEWPORT_ONCE}
          >
            <div className="cp-branch-card" id="branch-card">
              <span className="cp-branch-kicker">Visit our branch</span>
              <h2>ArrowFin, Saidapet</h2>

              <div className="cp-branch-rows">
                <div className="cp-branch-row">
                  <MapPin size={17} aria-hidden="true" />
                  <div>
                    <strong>Address</strong>
                    <p>2nd Floor, Jeenis Road, Saidapet, Chennai – 600 015, Tamil Nadu</p>
                  </div>
                </div>

                <div className="cp-branch-row">
                  <Navigation size={17} aria-hidden="true" />
                  <div>
                    <strong>Plus Code</strong>
                    <p>26FF+4Q Chennai</p>
                  </div>
                </div>

                <div className="cp-branch-row">
                  <Clock size={17} aria-hidden="true" />
                  <div>
                    <strong>Working Hours</strong>
                    <p>Mon – Sat: 11:00 AM – 8:00 PM</p>
                    <p>Sunday: Closed</p>
                  </div>
                </div>

                <div className="cp-branch-row">
                  <User size={17} aria-hidden="true" />
                  <div>
                    <strong>Proprietor</strong>
                    <p>R. Sakthivel</p>
                  </div>
                </div>

                <div className="cp-branch-row">
                  <Star size={17} fill="currentColor" className="cp-star-icon" aria-hidden="true" />
                  <div>
                    <strong>Google Rating</strong>
                    <p>5.0 · 69 Google reviews</p>
                  </div>
                </div>
              </div>

              <a
                href={GOOGLE_MAPS_URL}
                target="_blank"
                rel="noopener noreferrer"
                className="primary-button cp-directions-btn"
              >
                Get directions <ExternalLink size={15} />
              </a>
            </div>

            {/* 5. Areas We Serve */}
            <div className="cp-areas-card" id="areas-we-serve">
              <h3>Areas We Serve</h3>
              <div className="cp-areas-list">
                {AREAS_WE_SERVE.map((area) => (
                  <span key={area} className="cp-area-pill">
                    {area}
                  </span>
                ))}
              </div>
            </div>

            {/* 6. Safety Notice */}
            <div className="cp-safety-card" role="note">
              <ShieldAlert size={18} aria-hidden="true" />
              <p>
                <strong>Stay safe:</strong> ArrowFin will never ask for your CVV, PIN or OTP.
              </p>
            </div>
          </motion.div>
        </div>
      </section>

      {/* 7. Google Map Section */}
      <section className="cp-section cp-map-section">
        <div className="cp-container">
          <motion.div
            className="cp-map-card"
            variants={sectionRevealVariants}
            initial="hidden"
            whileInView="visible"
            viewport={VIEWPORT_ONCE}
          >
            <div className="cp-map-frame-wrap">
              <iframe
                title="ArrowFin Saidapet Branch Location"
                src={GOOGLE_MAPS_EMBED_URL}
                loading="lazy"
                referrerPolicy="no-referrer-when-downgrade"
                allowFullScreen
              />
            </div>
            <div className="cp-map-footer">
              <div className="cp-map-address">
                <MapPin size={17} aria-hidden="true" />
                <span>2nd Floor, Jeenis Road, Saidapet, Chennai – 600 015, Tamil Nadu</span>
              </div>
              <a
                href={GOOGLE_MAPS_URL}
                target="_blank"
                rel="noopener noreferrer"
                className="cp-map-link"
              >
                Get directions <ExternalLink size={14} />
              </a>
            </div>
          </motion.div>
        </div>
      </section>
    </div>
  );
}
