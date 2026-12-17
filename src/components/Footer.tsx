import { motion } from 'framer-motion';
import { MapPin, Mail, MessageCircle, Phone, ShieldAlert, Star } from 'lucide-react';
import { ArrowFinLogo } from '@/components/ArrowFinLogo';
import { sectionRevealVariants, VIEWPORT_ONCE } from '@/lib/motion';
import './Footer.css';

export type SitePage = 'home' | 'contact' | 'help';

export interface FooterProps {
  onNavigate: (page: SitePage, sectionId?: string, preselectService?: string) => void;
}

const BILL_SERVICES = [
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

const MORE_SERVICES = [
  'Gold Loan',
  'Spot Cash',
  'Consultation',
  'Travel & Darshan',
];

const GOOGLE_MAPS_URL =
  'https://www.google.com/maps/search/?api=1&query=2nd+Floor,+Jeenis+Road,+Saidapet,+Chennai+600015';

export function Footer({ onNavigate }: FooterProps) {
  return (
    <motion.footer
      className="site-footer"
      variants={sectionRevealVariants}
      initial="hidden"
      whileInView="visible"
      viewport={VIEWPORT_ONCE}
    >
      <div className="footer-inner">
        <div className="footer-grid">
          {/* Column 1 - ArrowFin */}
          <div className="footer-col footer-col--brand">
            <button
              type="button"
              className="footer-logo-btn"
              onClick={() => onNavigate('home', 'top')}
              aria-label="ARROW FIN Home"
            >
              <ArrowFinLogo compact />
            </button>
            <p className="footer-tagline">Your bills, handled with care.</p>
            <p className="footer-about">
              ArrowFin is a friendly bill-payment and financial-services counter on Jeenis Road, Saidapet.
              We take care of your bills, carefully and on time, with every charge explained in writing.
            </p>
            <div className="footer-meta-list">
              <p><strong>Proprietor:</strong> R. Sakthivel</p>
              <p className="footer-rating">
                <strong>Google rating:</strong> 5.0
                <Star size={13} fill="currentColor" aria-hidden="true" />
                <span>(69 Google reviews)</span>
              </p>
            </div>
            <button
              type="button"
              className="footer-text-link"
              onClick={() => onNavigate('contact', 'areas-we-serve')}
            >
              Areas we serve
            </button>
          </div>

          {/* Column 2 - Pay Your Bills */}
          <div className="footer-col">
            <h3 className="footer-heading">Pay Your Bills</h3>
            <ul className="footer-list">
              {BILL_SERVICES.map((service) => (
                <li key={service}>
                  <button
                    type="button"
                    onClick={() => onNavigate('contact', 'callback-form', service)}
                  >
                    {service}
                  </button>
                </li>
              ))}
            </ul>
          </div>

          {/* Column 3 - More Services */}
          <div className="footer-col">
            <h3 className="footer-heading">More Services</h3>
            <ul className="footer-list">
              {MORE_SERVICES.map((service) => (
                <li key={service}>
                  <button
                    type="button"
                    onClick={() => onNavigate('contact', 'callback-form', service)}
                  >
                    {service}
                  </button>
                </li>
              ))}
            </ul>
          </div>

          {/* Column 4 - Company */}
          <div className="footer-col">
            <h3 className="footer-heading">Company</h3>
            <ul className="footer-list">
              <li>
                <button type="button" onClick={() => onNavigate('home', 'why-arrowfin')}>
                  About Us
                </button>
              </li>
              <li>
                <button type="button" onClick={() => onNavigate('home', 'features')}>
                  All Services
                </button>
              </li>
              <li>
                <button type="button" onClick={() => onNavigate('home', 'how-it-works')}>
                  How It Works
                </button>
              </li>
              <li>
                <button type="button" onClick={() => onNavigate('help')}>
                  Help &amp; FAQs
                </button>
              </li>
              <li>
                <button type="button" onClick={() => onNavigate('contact')}>
                  Contact Us
                </button>
              </li>
            </ul>
          </div>

          {/* Column 5 - Contact Us */}
          <div className="footer-col footer-col--contact">
            <h3 className="footer-heading">Contact Us</h3>
            <div className="footer-contact-items">
              <p className="footer-address">
                <MapPin size={14} aria-hidden="true" />
                <span>2nd Floor, Jeenis Road, Saidapet, Chennai – 600 015, Tamil Nadu</span>
              </p>
              <a href="tel:+919345852029" className="footer-contact-link">
                <Phone size={14} aria-hidden="true" />
                <span>+91 93458 52029</span>
              </a>
              <a
                href="https://wa.me/919345852029"
                target="_blank"
                rel="noopener noreferrer"
                className="footer-contact-link"
              >
                <MessageCircle size={14} aria-hidden="true" />
                <span>WhatsApp</span>
              </a>
              <a href="mailto:Sakthiksfeb12@gmail.com" className="footer-contact-link">
                <Mail size={14} aria-hidden="true" />
                <span>Sakthiksfeb12@gmail.com</span>
              </a>
              <div className="footer-hours">
                <p>Mon – Sat: 11:00 AM – 8:00 PM</p>
                <p>Sunday: Closed</p>
              </div>
              <a
                href={GOOGLE_MAPS_URL}
                target="_blank"
                rel="noopener noreferrer"
                className="footer-directions-link"
              >
                Get directions on Google Maps →
              </a>
            </div>
          </div>
        </div>

        {/* Safety Notice */}
        <div className="footer-safety-notice" role="note">
          <ShieldAlert size={16} aria-hidden="true" />
          <p>
            <strong>Stay safe:</strong> ArrowFin will never ask for your CVV, PIN or OTP over phone,
            SMS, email or WhatsApp. Never share these details with anyone.
          </p>
        </div>

        {/* Bottom Legal & Grievance Row */}
        <div className="footer-bottom-bar">
          <div className="footer-legal-links">
            <button type="button" onClick={() => onNavigate('contact', 'callback-form')}>
              Privacy Policy
            </button>
            <button type="button" onClick={() => onNavigate('home', 'faq')}>
              Terms &amp; Conditions
            </button>
            <button type="button" onClick={() => onNavigate('contact')}>
              Refund &amp; Cancellation
            </button>
            <button type="button" onClick={() => onNavigate('contact', 'branch-card')}>
              Grievance Redressal
            </button>
          </div>
          <div className="footer-grievance">
            <span>
              <strong>Grievance contact:</strong> R. Sakthivel (Proprietor) ·{' '}
              <a href="tel:+919345852029">+91 93458 52029</a> ·{' '}
              <a href="mailto:Sakthiksfeb12@gmail.com">Sakthiksfeb12@gmail.com</a>
            </span>
          </div>
        </div>

        <div className="footer-copyright">
          <span>© 2026 ArrowFin. All rights reserved.</span>
          <span>Designed &amp; developed by Vkomak Technologies.</span>
        </div>
      </div>
    </motion.footer>
  );
}
