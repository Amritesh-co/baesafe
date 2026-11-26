import Image from 'next/image';
import { Quote } from 'lucide-react';
import { brandImages, company } from '@/data/products';
import { FOUNDERS } from '@/data/founders';
import Reveal, { RevealGroup, RevealItem } from '@/components/ui/Reveal';
import Button from '@/components/ui/Button';

export const metadata = {
  alternates: { canonical: '/about' },
  title: 'About Baesafe',
  description:
    'An Indian condom brand built for couples. Confidence is for everyone, protection is shared, and carrying a condom is just normal.',
};

export default function AboutPage() {
  return (
    <>
      {/*---------------------------------------------------------------------*/}
      {/* HERO                                                                */}
      {/*---------------------------------------------------------------------*/}
      <section className="relative overflow-hidden bg-blush">
        <div className="container-page grid gap-8 py-14 md:grid-cols-2 md:items-center md:py-20">
          <Reveal className="order-2 md:order-1">
            <span className="mb-3 inline-block rounded-full bg-cobalt/10 px-3 py-1 text-xs font-semibold uppercase tracking-wider text-cobalt">
              About Baesafe
            </span>
            <h1 className="font-display text-4xl md:text-5xl lg:text-6xl text-midnight">
              Confidence is for everyone.
            </h1>
            <p className="mt-5 max-w-xl text-lg text-midnight/85">
              Baesafe is an Indian condom brand built for couples who want
              protection that feels easy, honest and a little bit fun. No
              lectures. No shame. No performance.
            </p>
          </Reveal>

          <Reveal className="order-1 md:order-2" delay={0.1}>
            <div className="relative aspect-[4/3] w-full overflow-hidden rounded-[var(--radius-xl)] shadow-lift">
              <Image
                src={brandImages.rangeHero}
                alt="Baesafe condom range"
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
      {/* OUR STORY — placeholder founder copy, see data/founders.js          */}
      {/*---------------------------------------------------------------------*/}
      <section id="founders" className="scroll-mt-24 bg-[var(--bg-subtle)]">
        <div className="container-page grid gap-10 py-16 md:py-24 lg:grid-cols-[1.2fr_1fr] lg:items-center lg:gap-16">
          <Reveal>
            <span className="mb-3 inline-block rounded-full bg-coral/15 px-3 py-1 text-xs font-semibold uppercase tracking-wider text-coral-800">
              Our story
            </span>
            <h2 className="font-display text-3xl md:text-4xl text-[var(--text)]">
              {FOUNDERS.headline}
            </h2>
            <div className="mt-6 space-y-4 text-lg text-[var(--text-muted)] leading-relaxed">
              <p className="text-[var(--text)]">{FOUNDERS.intro}</p>
              {FOUNDERS.story.map((para) => (
                <p key={para}>{para}</p>
              ))}
            </div>
          </Reveal>

          <Reveal delay={0.1}>
            <figure className="flex flex-col gap-6 rounded-[var(--radius-xl)] bg-blush p-8 shadow-card md:p-10">
              <Quote className="size-10 fill-coral text-coral md:size-12" aria-hidden />
              <blockquote className="font-display text-2xl leading-snug text-midnight md:text-3xl">
                {FOUNDERS.quote}
              </blockquote>
              <figcaption className="text-sm font-semibold uppercase tracking-wider text-coral-800">
                — {FOUNDERS.signature}
              </figcaption>
            </figure>
          </Reveal>
        </div>
      </section>

      {/*---------------------------------------------------------------------*/}
      {/* WHO WE ARE                                                          */}
      {/*---------------------------------------------------------------------*/}
      <section className="container-page py-16 md:py-24">
        <div className="mx-auto max-w-3xl">
          <Reveal>
            <h2 className="font-display text-3xl md:text-4xl text-[var(--text)]">
              Who we are
            </h2>
            <div className="mt-6 space-y-4 text-lg text-[var(--text-muted)] leading-relaxed">
              <p className="text-[var(--text)]">
                {company.legalName} is an Indian direct-to-consumer wellness
                brand based in {company.address.split(',')[4]?.trim() || 'Raipur'},
                Chhattisgarh.
              </p>
              <p>
                Our products are manufactured by {company.manufacturer}. Every
                pack is made for real Indian bedrooms — not for a male-gaze
                billboard.
              </p>
              <p>
                We sell online because it lets us speak to you directly: about
                what you want, what worries you, and what better protection
                actually looks like.
              </p>
            </div>
          </Reveal>
        </div>
      </section>

      {/*---------------------------------------------------------------------*/}
      {/* POSITIONING CARDS                                                   */}
      {/*---------------------------------------------------------------------*/}
      <section className="bg-[var(--bg-subtle)]">
        <div className="container-page py-16 md:py-24">
          <RevealGroup
            className="mx-auto grid max-w-4xl gap-6 md:grid-cols-2"
            stagger={0.1}
            amount={0.2}
          >
            <RevealItem className="rounded-[var(--radius-lg)] bg-[var(--surface)] p-6 md:p-8 shadow-card">
              <h2 className="font-display text-2xl md:text-3xl text-[var(--text)]">
                Confidence is for Everyone
              </h2>
              <p className="mt-4 text-[var(--text-muted)] leading-relaxed">
                Good protection is not about gender roles. It is about two
                people taking care of each other. Confidence belongs to whoever
                is carrying the pack, asking the question or buying the box.
              </p>
            </RevealItem>

            <RevealItem className="rounded-[var(--radius-lg)] bg-[var(--surface)] p-6 md:p-8 shadow-card">
              <h2 className="font-display text-2xl md:text-3xl text-[var(--text)]">
                Shared responsibility
              </h2>
              <p className="mt-4 text-[var(--text-muted)] leading-relaxed">
                Protection is not one person’s job. We design for the moment
                before the moment — when one of you reaches for the pack, when
                the conversation happens, when the decision is made together.
              </p>
            </RevealItem>
          </RevealGroup>
        </div>
      </section>

      {/*---------------------------------------------------------------------*/}
      {/* QUEENS CARRY                                                        */}
      {/*---------------------------------------------------------------------*/}
      <section className="container-page py-16 md:py-24">
        <div className="mx-auto grid max-w-5xl gap-10 md:grid-cols-2 md:items-center">
          <Reveal>
            <div className="relative aspect-square w-full overflow-hidden rounded-[var(--radius-xl)] shadow-lift">
              <Image
                src={brandImages.duoBoxes}
                alt="Baesafe Ultrathin and Dark Desire boxes"
                fill
                sizes="(max-width: 768px) 100vw, 50vw"
                className="object-cover"
              />
            </div>
          </Reveal>

          <Reveal delay={0.1}>
            <span className="mb-3 inline-block rounded-full bg-butter/40 px-3 py-1 text-xs font-semibold uppercase tracking-wider text-butter-700">
              Queens carry
            </span>
            <h2 className="font-display text-3xl md:text-4xl text-[var(--text)]">
              A woman carrying a condom is normal.
            </h2>
            <div className="mt-6 space-y-4 text-lg text-[var(--text-muted)] leading-relaxed">
              <p className="text-[var(--text)]">
                Not remarkable. Not rebellious. Just normal.
              </p>
              <p>
                “Queens don't wait. Queens carry.” is not about being loud. It is
                about the quiet confidence of being prepared — in your bag, in
                your bedside drawer, in the conversation before things heat up.
              </p>
              <p>
                We make products that are worth carrying.
              </p>
            </div>
          </Reveal>
        </div>
      </section>

      {/*---------------------------------------------------------------------*/}
      {/* CLOSING CTA                                                         */}
      {/*---------------------------------------------------------------------*/}
      <section className="bg-cobalt text-cream">
        <div className="container-page py-16 md:py-24">
          <Reveal className="mx-auto max-w-2xl text-center">
            <h2 className="font-display text-3xl md:text-4xl text-cream">
              Be safe with Baesafe
            </h2>
            <p className="mt-4 text-lg text-cream/90">
              Explore the range, read the specs, and choose what works for you.
            </p>
            <div className="mt-8 flex flex-col items-center gap-4 sm:flex-row sm:justify-center">
              <Button href="/shop" variant="butter" size="lg">
                Shop the range
              </Button>
              <Button
                href="/discreet-shipping"
                variant="outline"
                size="lg"
                className="border-cream text-cream hover:bg-cream hover:text-midnight"
              >
                How we ship discreetly
              </Button>
            </div>
          </Reveal>
        </div>
      </section>
    </>
  );
}
