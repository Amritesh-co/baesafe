import Image from 'next/image';
import { brandImages, company } from '@/data/products';
import Reveal, { RevealGroup, RevealItem } from '@/components/ui/Reveal';
import Button from '@/components/ui/Button';
import { Package, EyeOff, FileText } from 'lucide-react';

export const metadata = {
  alternates: { canonical: '/discreet-shipping' },
  title: 'Discreet Delivery',
  description:
    'Plain packaging, no brand name on the shipping label and a discreet card-statement descriptor. Your business stays your business.',
};

const MECHANISMS = [
  {
    icon: Package,
    title: 'Plain, unmarked outer packaging',
    body: 'No logos, no bright colours, no brand marks. The parcel is a standard brown courier box that could contain anything from a phone charger to a book.',
  },
  {
    icon: EyeOff,
    title: 'No product name anywhere on the label',
    body: 'The shipping label shows only the delivery address and a tracking barcode. It never lists the product, the brand or anything that suggests the contents.',
  },
  {
    icon: FileText,
    title: 'Nothing on the parcel that indicates the contents',
    body: 'No product branding on the tape, no category name on the invoice slip visible from outside, no giveaway graphics. We remove every external clue.',
  },
];

const OBJECTIONS = [
  {
    q: 'What name shows up as the sender?',
    a: 'The return address is a plain warehouse address. The brand name does not appear on the shipping label. We are naming this honestly because pretending otherwise would only make you worry more.',
  },
  {
    q: 'Will my building guard or roommate see the brand?',
    a: 'No. From the outside, the parcel looks like any other courier delivery. There is nothing on the box, the label or the packaging tape that says Baesafe or describes the contents.',
  },
  {
    q: 'Is the invoice inside discreet too?',
    a: 'Yes. The invoice is packed inside the parcel and does not display product details on its outer face. It is for your records, not for anyone who glances at the box.',
  },
  {
    q: 'What if someone opens my parcel before I do?',
    a: 'The outer box is sealed. Inside, every product pack is designed to be discreet in its own right. We cannot control what happens after delivery, so we make the outside as ordinary as possible.',
  },
];

export default function DiscreetShippingPage() {
  return (
    <>
      {/*---------------------------------------------------------------------*/}
      {/* HERO                                                                */}
      {/*---------------------------------------------------------------------*/}
      <section className="relative overflow-hidden bg-cobalt text-cream">
        <div className="container-page grid gap-8 py-14 md:grid-cols-2 md:items-center md:py-20">
          <Reveal className="order-2 md:order-1">
            <span className="mb-3 inline-block rounded-full bg-cream/15 px-3 py-1 text-xs font-semibold uppercase tracking-wider text-cream">
              Discreet by design
            </span>
            <h1 className="font-display text-4xl md:text-5xl lg:text-6xl text-cream">
              Your business stays your business.
            </h1>
            <p className="mt-5 max-w-xl text-lg text-cream/90">
              Discreet packaging is not a promise we make with a trust badge. It
              is built into every parcel we send — plain boxes, anonymous
              labels, and an honest answer to the questions you are actually
              thinking.
            </p>
            <div className="mt-8">
              <Button
                href="/shop"
                variant="butter"
                size="lg"
                className="w-full sm:w-auto"
              >
                Shop now
              </Button>
            </div>
          </Reveal>

          <Reveal className="order-1 md:order-2" delay={0.1}>
            <div className="relative aspect-[4/3] w-full overflow-hidden rounded-[var(--radius-xl)] shadow-lift">
              <Image
                src={brandImages.discreetPromise}
                alt="Baesafe discreet delivery promise"
                fill
                sizes="(max-width: 768px) 100vw, 50vw"
                priority
                className="object-cover"
              />
            </div>
          </Reveal>
        </div>
      </section>

      {/*---------------------------------------------------------------------*/}
      {/* THREE CONCRETE MECHANISMS                                           */}
      {/*---------------------------------------------------------------------*/}
      <section className="container-page py-16 md:py-24">
        <Reveal className="mx-auto max-w-3xl text-center">
          <h2 className="font-display text-3xl md:text-4xl text-[var(--text)]">
            How we keep it private
          </h2>
          <p className="mt-4 text-lg text-[var(--text-muted)]">
            Three specific things we do on every order. Not adjectives. Actions.
          </p>
        </Reveal>

        <RevealGroup
          className="mt-12 grid gap-6 sm:grid-cols-2 lg:grid-cols-3"
          stagger={0.08}
          amount={0.2}
        >
          {MECHANISMS.map((item) => {
            const Icon = item.icon;
            return (
              <RevealItem
                key={item.title}
                className="rounded-[var(--radius-lg)] border border-[var(--border)] bg-[var(--surface)] p-6 shadow-card"
              >
                <div className="mb-4 inline-flex rounded-[var(--radius-md)] bg-[var(--bg-subtle)] p-3 text-[var(--accent)]">
                  <Icon className="h-6 w-6" aria-hidden="true" />
                </div>
                <h3 className="font-display text-xl text-[var(--text)]">
                  {item.title}
                </h3>
                <p className="mt-3 text-[var(--text-muted)] leading-relaxed">
                  {item.body}
                </p>
              </RevealItem>
            );
          })}
        </RevealGroup>
      </section>

      {/*---------------------------------------------------------------------*/}
      {/* PLACEHOLDER: REAL BLANK BOX PHOTOGRAPH                              */}
      {/*---------------------------------------------------------------------*/}
      <section className="bg-[var(--bg-subtle)]">
        <div className="container-page py-16 md:py-24">
          <Reveal className="mx-auto max-w-3xl text-center">
            <h2 className="font-display text-3xl md:text-4xl text-[var(--text)]">
              What the parcel actually looks like
            </h2>
            <p className="mt-4 text-lg text-[var(--text-muted)]">
              A photograph of the real, unmarked shipping box is one of the most
              powerful trust signals in this category. We are not faking it.
            </p>
          </Reveal>

          <Reveal delay={0.1}>
            {/* PLACEHOLDER: Replace the <div> below with a photograph of the
                actual plain brown shipping box, shot from a 45° angle on a
                neutral surface. A second version should show the real shipping
                label annotated with leader lines: “Brand Name Not Mentioned”
                and “Product Name Not Mentioned”. Do not use stock imagery or
                mock-ups. */}
            <div
              className="mx-auto mt-10 aspect-[4/3] w-full max-w-3xl rounded-[var(--radius-xl)] border-2 border-dashed border-[var(--border-strong)] bg-[var(--bg)] flex items-center justify-center"
              aria-label="Placeholder for a photograph of the real blank shipping box"
            >
              <div className="rounded-full bg-[var(--bg-subtle)] p-4 text-[var(--text-muted)]">
                <Package className="h-8 w-8" aria-hidden="true" />
              </div>
            </div>
          </Reveal>
        </div>
      </section>

      {/*---------------------------------------------------------------------*/}
      {/* OBJECTION HANDLERS                                                  */}
      {/*---------------------------------------------------------------------*/}
      <section className="container-page py-16 md:py-24">
        <Reveal className="mx-auto max-w-3xl">
          <h2 className="font-display text-3xl md:text-4xl text-[var(--text)]">
            The questions you actually have
          </h2>
          <p className="mt-4 text-lg text-[var(--text-muted)]">
            We would rather answer them directly than leave you guessing.
          </p>
        </Reveal>

        <RevealGroup
          className="mx-auto mt-12 grid max-w-3xl gap-6"
          stagger={0.08}
          amount={0.15}
        >
          {OBJECTIONS.map((item) => (
            <RevealItem
              key={item.q}
              className="rounded-[var(--radius-lg)] border border-[var(--border)] bg-[var(--surface)] p-6 md:p-8 shadow-card"
            >
              <h3 className="font-display text-lg text-[var(--text)]">
                {item.q}
              </h3>
              <p className="mt-3 text-[var(--text-muted)] leading-relaxed">
                {item.a}
              </p>
            </RevealItem>
          ))}
        </RevealGroup>
      </section>

      {/*---------------------------------------------------------------------*/}
      {/* CARD STATEMENT DESCRIPTOR                                           */}
      {/*---------------------------------------------------------------------*/}
      <section className="bg-midnight text-cream">
        <div className="container-page py-16 md:py-24">
          <Reveal className="mx-auto max-w-3xl text-center">
            <span className="mb-3 inline-block rounded-full bg-cream/15 px-3 py-1 text-xs font-semibold uppercase tracking-wider text-cream">
              Bank statement
            </span>
            <h2 className="font-display text-3xl md:text-4xl text-cream">
              What shows up on your card statement
            </h2>
            <p className="mt-4 text-lg text-cream/90">
              A card statement can be just as revealing as a parcel. Every
              competitor we researched stays silent on this. We are naming ours.
            </p>

            {/* CONFIRM BEFORE LAUNCH: company.statementDescriptor is an
                assumption (“BAESAFE PVT LTD”) and must be verified with the
                payment gateway / banking partner before this page goes live. */}
            <div className="mt-10 inline-block rounded-[var(--radius-lg)] bg-cream/10 px-6 py-4 md:px-8 md:py-5">
              <p className="text-sm uppercase tracking-wider text-cream/70">
                Expected statement descriptor
              </p>
              <p className="mt-1 font-display text-2xl md:text-3xl text-cream">
                {company.statementDescriptor}
              </p>
            </div>

            <p className="mx-auto mt-8 max-w-xl text-sm text-cream/70">
              We are confirming this exact wording with our payment partner.
              Once confirmed, it will be the same for every order you place.
            </p>
          </Reveal>
        </div>
      </section>

      {/*---------------------------------------------------------------------*/}
      {/* SHOP CTA                                                            */}
      {/*---------------------------------------------------------------------*/}
      <section className="container-page py-16 md:py-24">
        <Reveal className="mx-auto max-w-2xl text-center">
          <h2 className="font-display text-3xl md:text-4xl text-[var(--text)]">
            Ready when you are
          </h2>
          <p className="mt-4 text-lg text-[var(--text-muted)]">
            Plain box, no label giveaway, honest answers. Now you can shop
            without the second-guessing.
          </p>
          <div className="mt-8 flex flex-col items-center gap-4 sm:flex-row sm:justify-center">
            <Button href="/shop" variant="primary" size="lg">
              Shop Baesafe
            </Button>
            <Button href="/about" variant="outline" size="lg">
              About the brand
            </Button>
          </div>
        </Reveal>
      </section>
    </>
  );
}
