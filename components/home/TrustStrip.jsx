import {
  HandCoins,
  Package,
  Truck,
  ShieldCheck,
  Trash2,
  Sparkles,
} from 'lucide-react';

/**
 * Beige ticker under the hero. COD is a launch decision in docs/PLAN.md;
 * the rest come from BRAND_CLAIMS / the discreet-shipping promise.
 */
const ITEMS = [
  { icon: HandCoins, label: 'Cash on Delivery' },
  { icon: Package, label: 'Discreet Packaging' },
  { icon: Truck, label: '100% Discreet Delivery' },
  { icon: Trash2, label: 'Disposal Bag in Every Pack' },
  { icon: Sparkles, label: 'Easy Peel Packaging' },
  { icon: ShieldCheck, label: '5X Quality Checked' },
];

export default function TrustStrip() {
  return (
    <section
      aria-label="Why shop with Baesafe"
      className="enter border-y border-[#e6d9c8] bg-cream text-midnight"
      style={{ '--enter-delay': '350ms' }}
    >
      <div className="marquee py-3">
        <div className="marquee-track [animation-duration:30s]">
          {[0, 1].map((copy) => (
            <ul
              key={copy}
              aria-hidden={copy === 1 ? 'true' : undefined}
              className="flex shrink-0"
            >
              {/* Listed twice per copy so one copy is always wider than the screen. */}
              {[...ITEMS, ...ITEMS].map(({ icon: Icon, label }, i) => (
                <li
                  key={`${label}-${i}`}
                  className="flex items-center gap-2 px-6 text-sm font-medium whitespace-nowrap md:px-8"
                >
                  <Icon className="size-4 text-coral-800" aria-hidden />
                  {label}
                </li>
              ))}
            </ul>
          ))}
        </div>
      </div>
    </section>
  );
}
