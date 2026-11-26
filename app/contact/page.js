import { Mail, MapPin, Phone } from 'lucide-react';
import { company } from '@/data/products';
import Reveal, { RevealGroup, RevealItem } from '@/components/ui/Reveal';

export const metadata = {
  alternates: { canonical: '/contact' },
  title: 'Contact',
  description: 'Get in touch with Baesafe — phone, email and address.',
};

export default function ContactPage() {
  return (
    <section className="container-page py-16 md:py-24">
      <Reveal>
      <h1 className="font-display text-4xl text-[var(--text)] md:text-5xl">Contact us</h1>
      <p className="mt-4 max-w-2xl text-lg text-[var(--text-muted)]">
        Questions about an order or a product? Reach us on any of these.
      </p>
      </Reveal>

      <RevealGroup as="ul" className="mt-10 grid gap-6 md:grid-cols-3" stagger={0.1}>
        <RevealItem as="li" className="rounded-[var(--radius-lg)] bg-[var(--surface)] p-6 shadow-card">
          <Phone className="size-6 text-[var(--accent)]" aria-hidden />
          <h2 className="mt-4 font-display text-lg text-[var(--text)]">Phone</h2>
          {company.phones.map((p) => (
            <a key={p} href={`tel:+91${p}`} className="mt-1 block text-[var(--text-muted)] hover:text-[var(--accent)]">
              +91 {p}
            </a>
          ))}
        </RevealItem>
        <RevealItem as="li" className="rounded-[var(--radius-lg)] bg-[var(--surface)] p-6 shadow-card">
          <Mail className="size-6 text-[var(--accent)]" aria-hidden />
          <h2 className="mt-4 font-display text-lg text-[var(--text)]">Email</h2>
          <a href={`mailto:${company.email}`} className="mt-1 block break-all text-[var(--text-muted)] hover:text-[var(--accent)]">
            {company.email}
          </a>
        </RevealItem>
        <RevealItem as="li" className="rounded-[var(--radius-lg)] bg-[var(--surface)] p-6 shadow-card">
          <MapPin className="size-6 text-[var(--accent)]" aria-hidden />
          <h2 className="mt-4 font-display text-lg text-[var(--text)]">Address</h2>
          <p className="mt-1 text-[var(--text-muted)]">
            {company.legalName}
            <br />
            {company.address}
          </p>
        </RevealItem>
      </RevealGroup>
    </section>
  );
}
