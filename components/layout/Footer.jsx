import Link from 'next/link';
import Reveal, { RevealGroup, RevealItem } from '@/components/ui/Reveal';
import { allSellables, company } from '@/data/products';

const LEGAL = [
  { slug: 'terms', label: 'Terms' },
  { slug: 'privacy', label: 'Privacy' },
  { slug: 'refunds', label: 'Refunds & Returns' },
  { slug: 'shipping', label: 'Shipping' },
  { slug: 'grievance', label: 'Grievance Redressal' },
];

export default function Footer() {
  const year = new Date().getFullYear();

  return (
    <Reveal as="footer" amount={0.1} className="bg-[var(--footer-bg)] text-[var(--footer-fg)]">
      <div className="container-page py-16 md:py-20">
        <RevealGroup
          className="grid gap-10 sm:grid-cols-2 md:grid-cols-4"
          stagger={0.08}
        >
          <RevealItem>
            <h3 className="font-display text-lg text-[var(--footer-accent)] mb-4">Shop</h3>
            <ul className="space-y-3">
              {allSellables.map((item) => (
                <li key={item.handle}>
                  <Link
                    href={`/shop/${item.handle}`}
                    className="text-sm text-[var(--footer-muted)] hover:text-[var(--footer-accent)] transition-colors"
                  >
                    {item.name}
                  </Link>
                </li>
              ))}
            </ul>
          </RevealItem>

          <RevealItem>
            <h3 className="font-display text-lg text-[var(--footer-accent)] mb-4">Learn</h3>
            <ul className="space-y-3">
              <li>
                <Link
                  href="/learn"
                  className="text-sm text-[var(--footer-muted)] hover:text-[var(--footer-accent)] transition-colors"
                >
                  Sexual wellness hub
                </Link>
              </li>
            </ul>
          </RevealItem>

          <RevealItem>
            <h3 className="font-display text-lg text-[var(--footer-accent)] mb-4">Company</h3>
            <ul className="space-y-3">
              <li>
                <Link
                  href="/about"
                  className="text-sm text-[var(--footer-muted)] hover:text-[var(--footer-accent)] transition-colors"
                >
                  About
                </Link>
              </li>
              <li>
                <Link
                  href="/discreet-shipping"
                  className="text-sm text-[var(--footer-muted)] hover:text-[var(--footer-accent)] transition-colors"
                >
                  Discreet Delivery
                </Link>
              </li>
              <li>
                <Link
                  href="/authenticity"
                  className="text-sm text-[var(--footer-muted)] hover:text-[var(--footer-accent)] transition-colors"
                >
                  Authenticity
                </Link>
              </li>
              <li>
                <a
                  href="/account"
                  className="text-sm text-[var(--footer-muted)] hover:text-[var(--footer-accent)] transition-colors"
                >
                  My orders
                </a>
              </li>
              <li>
                <Link
                  href="/contact"
                  className="text-sm text-[var(--footer-muted)] hover:text-[var(--footer-accent)] transition-colors"
                >
                  Help &amp; support
                </Link>
              </li>
            </ul>
          </RevealItem>

          <RevealItem>
            <h3 className="font-display text-lg text-[var(--footer-accent)] mb-4">Legal</h3>
            <ul className="space-y-3">
              {LEGAL.map((item) => (
                <li key={item.slug}>
                  <Link
                    href={`/legal/${item.slug}`}
                    className="text-sm text-[var(--footer-muted)] hover:text-[var(--footer-accent)] transition-colors"
                  >
                    {item.label}
                  </Link>
                </li>
              ))}
            </ul>
          </RevealItem>
        </RevealGroup>

        <div className="mt-14 grid gap-10 md:grid-cols-2">
          <Reveal>
            {/* BLOCKED: cdscoLicence is null pending brand input */}
            {/* BLOCKED: gstin is null pending brand input */}
            {/* BLOCKED: cin is null pending brand input */}
            {/* BLOCKED: grievanceOfficer is null pending brand input */}
            <address className="not-italic text-sm text-[var(--footer-muted)] leading-relaxed">
              <strong className="block text-[var(--footer-fg)] font-display text-base mb-2">
                {company.legalName}
              </strong>
              <span className="block mb-3">{company.address}</span>
              <div className="space-y-1">
                {company.phones.map((phone) => (
                  <a
                    key={phone}
                    href={`tel:+91${phone}`}
                    className="block hover:text-[var(--footer-accent)] transition-colors"
                  >
                    +91 {phone}
                  </a>
                ))}
                <a
                  href={`mailto:${company.email}`}
                  className="block hover:text-[var(--footer-accent)] transition-colors"
                >
                  {company.email}
                </a>
              </div>
              <p className="mt-3">Country of origin: {company.countryOfOrigin}</p>
              <p>Manufacturer: {company.manufacturer}</p>
            </address>
          </Reveal>

          <Reveal>
            <div className="space-y-3 text-sm text-[var(--footer-muted)]">
              <p className="text-[var(--footer-accent)] font-medium">
                Plain packaging, no brand name on the shipping label. Your
                business stays your business.
              </p>
              <p>18+ only. This site is intended for adults.</p>
            </div>
          </Reveal>
        </div>

        <div className="mt-14 pt-6 border-t border-[var(--footer-rule)] flex flex-col md:flex-row justify-between items-center gap-4 text-xs text-[var(--footer-muted)]">
          <p>
            © {year} {company.legalName}. All rights reserved.{' '}
            {company.trademark}
          </p>
          <p>Be Safe With Baesafe</p>
        </div>
      </div>
    </Reveal>
  );
}
