import { useState } from 'react'
import { 
  FileText, Users, Package, Shield, Cloud, Search, 
  ArrowRight, Check, ChevronDown, ChevronUp, Star,
  Lock, Server, Zap, Mail, Phone, MapPin
} from 'lucide-react'
import './Landing.css'

export default function Landing() {
  const [openFaq, setOpenFaq] = useState<number | null>(null)
  
  const faqs = [
    {
      q: "Is storing client IDs digitally safe?",
      a: "Yes. We use bank-level encryption (AES-256) and secure cloud storage. It's safer than a photocopy in a file cabinet."
    },
    {
      q: "Do you offer client self-scheduling?",
      a: "Not currently. We are laser-focused on perfecting the in-studio workflow, intake, and inventory visibility first."
    },
    {
      q: "How does the Excel sync work?",
      a: "You map your current spreadsheet columns to our system once. After that, just upload your updated sheet whenever you do stocktake, and Pierces updates your dashboard views."
    },
    {
      q: "Can I use this on multiple devices?",
      a: "Yes, Pierces works on any tablet (iPad/Android) for intake and any desktop/laptop for management."
    }
  ]

  return (
    <div className="landing">
      {/* Navigation */}
      <nav className="landing-nav">
        <div className="landing-nav-container">
          <div className="landing-logo">
            <div className="landing-logo-icon">P</div>
            <span>Pierces</span>
          </div>
          <div className="landing-nav-links">
            <a href="#features">Features</a>
            <a href="#pricing">Pricing</a>
            <a href="#faq">FAQ</a>
            <a href="/app" className="btn-nav">Login</a>
          </div>
        </div>
      </nav>

      {/* Hero Section */}
      <section className="hero">
        <div className="hero-bg"></div>
        <div className="hero-content">
          <div className="hero-badge">
            <Shield size={14} />
            Designed in collaboration with APP members and studio owners
          </div>
          <h1>Ditch the Filing Cabinets.<br/>Run a Modern, Professional<br/>Piercing Studio.</h1>
          <p className="hero-subtitle">
            Pierces is the all-in-one platform for digital consent waivers, secure client ID storage, 
            and simplified inventory tracking—built specifically for professional piercers.
          </p>
          <div className="hero-cta">
            <button className="btn-primary btn-lg">
              Start Your 14-Day Free Trial
              <ArrowRight size={20} />
            </button>
            <span className="hero-cta-note">No credit card required. Setup takes minutes.</span>
          </div>
          <div className="hero-visual">
            <div className="device-mockup tablet">
              <div className="device-screen">
                <div className="mockup-header">Digital Consent Form</div>
                <div className="mockup-form-line"></div>
                <div className="mockup-form-line short"></div>
                <div className="mockup-form-line"></div>
                <div className="mockup-signature">
                  <span>Signature</span>
                </div>
              </div>
            </div>
            <div className="device-connector"></div>
            <div className="device-mockup desktop">
              <div className="device-screen">
                <div className="mockup-header">Client Database</div>
                <div className="mockup-table">
                  <div className="mockup-row"></div>
                  <div className="mockup-row"></div>
                  <div className="mockup-row"></div>
                </div>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* Pain Points Section */}
      <section className="pain-points">
        <div className="container">
          <h2>Is paperwork buried in your studio keeping you from piercing?</h2>
          <p className="section-subtitle">
            Generic salon software doesn't understand gauges and threading, and paper forms are a liability waiting to happen. 
            It's time to stop managing chaos.
          </p>
          <div className="pain-grid">
            <div className="pain-card">
              <div className="pain-icon">
                <FileText size={32} />
              </div>
              <h3>The Paper Chase</h3>
              <p>Overflowing filing cabinets, lost waivers, and illegible handwriting threaten your compliance and waste hours every week.</p>
            </div>
            <div className="pain-card">
              <div className="pain-icon">
                <Package size={32} />
              </div>
              <h3>The Inventory Guessing Game</h3>
              <p>Trying to track thousands of jewelry combinations (gauge, length, material, gems) in a messy Excel sheet leads to overordering and lost revenue.</p>
            </div>
            <div className="pain-card">
              <div className="pain-icon">
                <Zap size={32} />
              </div>
              <h3>The Generic Software Trap</h3>
              <p>Hair salon software is built for shampoo bottles, not body jewelry. You're tired of trying to force square pegs into round holes.</p>
            </div>
          </div>
        </div>
      </section>

      {/* How It Works Section */}
      <section className="how-it-works">
        <div className="container">
          <h2>The Professional Standard for Studio Workflow</h2>
          <p className="section-subtitle">
            Pierces streamlines your entire client flow from the moment they walk in, 
            digitizing the boring stuff so you can focus on the art and safety of the procedure.
          </p>
          <div className="steps">
            <div className="step">
              <div className="step-number">1</div>
              <div className="step-icon"><FileText size={28} /></div>
              <h3>Client Intake</h3>
              <p>Clients fill out secure digital waivers and upload IDs via an iPad at the counter or on their phone before arriving.</p>
            </div>
            <div className="step-arrow"><ArrowRight size={24} /></div>
            <div className="step">
              <div className="step-number">2</div>
              <div className="step-icon"><Cloud size={28} /></div>
              <h3>Secure Storage</h3>
              <p>All data is encrypted and stored securely in the client's digital profile, instantly retrievable for repeat visits or audits.</p>
            </div>
            <div className="step-arrow"><ArrowRight size={24} /></div>
            <div className="step">
              <div className="step-number">3</div>
              <div className="step-icon"><Search size={28} /></div>
              <h3>Inventory Visibility</h3>
              <p>See exactly what you have in stock before the procedure. Our bridge seamlessly reads your existing Excel inventory sheets.</p>
            </div>
          </div>
        </div>
      </section>

      {/* Features Section */}
      <section id="features" className="features">
        <div className="container">
          <div className="feature-block">
            <div className="feature-visual">
              <div className="feature-screen">
                <div className="screen-header">
                  <div className="screen-dot"></div>
                  <div className="screen-dot"></div>
                  <div className="screen-dot"></div>
                </div>
                <div className="screen-content consent-preview">
                  <h4>Consent Form</h4>
                  <div className="consent-field"></div>
                  <div className="consent-field short"></div>
                  <div className="consent-checkbox">
                    <Check size={12} /> I understand the risks...
                  </div>
                  <div className="consent-signature">
                    <span>✍️ Signature Captured</span>
                  </div>
                </div>
              </div>
            </div>
            <div className="feature-text">
              <h3>Ironclad Digital Consent & ID Capture</h3>
              <p>Protect your business with legally binding digital waivers. Securely capture and encrypt government IDs directly into the client record—no photocopying required.</p>
              <ul className="feature-list">
                <li><Check size={16} /> Legally binding e-signatures</li>
                <li><Check size={16} /> Secure ID photo upload</li>
                <li><Check size={16} /> Instant PDF generation</li>
              </ul>
            </div>
          </div>

          <div className="feature-block reverse">
            <div className="feature-visual">
              <div className="feature-screen">
                <div className="screen-header">
                  <div className="screen-dot"></div>
                  <div className="screen-dot"></div>
                  <div className="screen-dot"></div>
                </div>
                <div className="screen-content client-preview">
                  <div className="client-avatar">SJ</div>
                  <h4>Sarah Johnson</h4>
                  <div className="client-stats">
                    <span>12 visits</span>
                    <span>Helix, Tragus, Septum</span>
                  </div>
                  <div className="client-notes">
                    Prefers titanium • Keloid-prone • VIP
                  </div>
                </div>
              </div>
            </div>
            <div className="feature-text">
              <h3>A CRM Built for Repeat Business</h3>
              <p>Know your clients better. Track their piercing history, anatomy notes, and favorite jewelry styles. Use this data for targeted promotions or check-up reminders.</p>
              <ul className="feature-list">
                <li><Check size={16} /> Complete piercing history</li>
                <li><Check size={16} /> Custom anatomy notes</li>
                <li><Check size={16} /> Jewelry preferences tracking</li>
              </ul>
            </div>
          </div>

          <div className="feature-block">
            <div className="feature-visual">
              <div className="feature-screen">
                <div className="screen-header">
                  <div className="screen-dot"></div>
                  <div className="screen-dot"></div>
                  <div className="screen-dot"></div>
                </div>
                <div className="screen-content inventory-preview">
                  <div className="inventory-header">
                    <h4>Inventory</h4>
                    <span className="sync-badge">Excel Sync Active ✓</span>
                  </div>
                  <div className="inventory-item">
                    <span>16g Titanium Labret</span>
                    <span className="stock-good">42 in stock</span>
                  </div>
                  <div className="inventory-item">
                    <span>14g Gold Septum Ring</span>
                    <span className="stock-low">3 in stock</span>
                  </div>
                </div>
              </div>
            </div>
            <div className="feature-text">
              <h3>The Excel Inventory Bridge</h3>
              <p>You don't have to rebuild your inventory from scratch. Pierces reads your current Excel stock list and presents it in a clean, searchable dashboard for daily use.</p>
              <ul className="feature-list">
                <li><Check size={16} /> One-time column mapping</li>
                <li><Check size={16} /> Automatic sync on upload</li>
                <li><Check size={16} /> Low stock alerts</li>
              </ul>
            </div>
          </div>
        </div>
      </section>

      {/* Social Proof Section */}
      <section className="social-proof">
        <div className="container">
          <h2>Trusted by studios upgrading their professionalism</h2>
          <div className="testimonials">
            <div className="testimonial">
              <div className="testimonial-stars">
                {[1,2,3,4,5].map(i => <Star key={i} size={16} fill="currentColor" />)}
              </div>
              <blockquote>
                "We used paper for 10 years. Switching to Pierces for digital waivers saved us physical space and made check-in 50% faster. The ID upload feature is a game-changer for security."
              </blockquote>
              <div className="testimonial-author">
                <div className="author-avatar">SJ</div>
                <div>
                  <strong>Sarah J.</strong>
                  <span>Owner, Adorned Studio, Seattle</span>
                </div>
              </div>
            </div>
            <div className="testimonial">
              <div className="testimonial-stars">
                {[1,2,3,4,5].map(i => <Star key={i} size={16} fill="currentColor" />)}
              </div>
              <blockquote>
                "Finally, software that understands what 16g titanium internally threaded means. The inventory bridge saved us from rebuilding our entire stock system."
              </blockquote>
              <div className="testimonial-author">
                <div className="author-avatar">MR</div>
                <div>
                  <strong>Mike R.</strong>
                  <span>Lead Piercer, Steel & Ink, Austin</span>
                </div>
              </div>
            </div>
          </div>
          <div className="trust-badges">
            <div className="trust-badge">
              <Lock size={20} />
              <span>256-bit SSL Encryption</span>
            </div>
            <div className="trust-badge">
              <Shield size={20} />
              <span>HIPAA Compliant Standards</span>
            </div>
            <div className="trust-badge">
              <Server size={20} />
              <span>Secure AWS Hosting</span>
            </div>
          </div>
        </div>
      </section>

      {/* Pricing Section */}
      <section id="pricing" className="pricing">
        <div className="container">
          <h2>Simple pricing for growing studios</h2>
          <div className="pricing-grid">
            <div className="pricing-card">
              <h3>The Solo Artist</h3>
              <div className="pricing-price">
                <span className="price-amount">$49</span>
                <span className="price-period">/month</span>
              </div>
              <p className="pricing-desc">Perfect for independent piercers</p>
              <ul className="pricing-features">
                <li><Check size={16} /> Digital Consent Waivers</li>
                <li><Check size={16} /> Secure ID Storage</li>
                <li><Check size={16} /> Basic Client Database</li>
                <li><Check size={16} /> Up to 500 clients</li>
                <li><Check size={16} /> Email support</li>
              </ul>
              <button className="btn-secondary">Get Started</button>
            </div>
            <div className="pricing-card featured">
              <div className="pricing-badge">Most Popular</div>
              <h3>The Studio Pro</h3>
              <div className="pricing-price">
                <span className="price-amount">$99</span>
                <span className="price-period">/month</span>
              </div>
              <p className="pricing-desc">For professional multi-artist studios</p>
              <ul className="pricing-features">
                <li><Check size={16} /> Everything in Solo Artist</li>
                <li><Check size={16} /> Excel Inventory Bridge</li>
                <li><Check size={16} /> Mass Communication Tools</li>
                <li><Check size={16} /> Unlimited clients</li>
                <li><Check size={16} /> Multiple user accounts</li>
                <li><Check size={16} /> Priority support</li>
              </ul>
              <button className="btn-primary">Start Free Trial</button>
            </div>
          </div>
          <div className="pricing-demo">
            <p>Not ready to commit?</p>
            <button className="btn-outline">Book a Live Demo</button>
          </div>
        </div>
      </section>

      {/* FAQ Section */}
      <section id="faq" className="faq">
        <div className="container">
          <h2>Frequently Asked Questions</h2>
          <div className="faq-list">
            {faqs.map((faq, index) => (
              <div 
                key={index} 
                className={`faq-item ${openFaq === index ? 'open' : ''}`}
              >
                <button 
                  className="faq-question"
                  onClick={() => setOpenFaq(openFaq === index ? null : index)}
                >
                  <span>{faq.q}</span>
                  {openFaq === index ? <ChevronUp size={20} /> : <ChevronDown size={20} />}
                </button>
                {openFaq === index && (
                  <div className="faq-answer">{faq.a}</div>
                )}
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* Final CTA Section */}
      <section className="final-cta">
        <div className="container">
          <h2>Ready to modernize your studio's workflow?</h2>
          <p>Stop drowning in paper and start focusing on your clients.</p>
          <button className="btn-primary btn-lg">
            Start Your 14-Day Free Trial
            <ArrowRight size={20} />
          </button>
        </div>
      </section>

      {/* Footer */}
      <footer className="landing-footer">
        <div className="container">
          <div className="footer-grid">
            <div className="footer-brand">
              <div className="landing-logo">
                <div className="landing-logo-icon">P</div>
                <span>Pierces</span>
              </div>
              <p>The professional standard for piercing studio workflow.</p>
            </div>
            <div className="footer-links">
              <h4>Product</h4>
              <a href="#features">Features</a>
              <a href="#pricing">Pricing</a>
              <a href="#">Request Demo</a>
            </div>
            <div className="footer-links">
              <h4>Company</h4>
              <a href="#">About Us</a>
              <a href="#">Contact</a>
              <a href="#">Blog</a>
            </div>
            <div className="footer-links">
              <h4>Legal</h4>
              <a href="#">Privacy Policy</a>
              <a href="#">Terms of Service</a>
              <a href="#">Security Statement</a>
            </div>
          </div>
          <div className="footer-bottom">
            <p>© 2024 Pierces Software. All rights reserved.</p>
          </div>
        </div>
      </footer>
    </div>
  )
}
