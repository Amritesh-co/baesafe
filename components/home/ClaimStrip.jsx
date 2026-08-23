'use client';

import {
  Sparkles,
  PackageOpen,
  Trash2,
  Heart,
  ShieldCheck,
  Users,
} from 'lucide-react';
import { RevealGroup, RevealItem } from '@/components/ui/Reveal';

const ICONS = {
  'candy-box': Sparkles,
  'easy-peel': PackageOpen,
  'disposal-bag': Trash2,
  'no-vulgar': Heart,
  'quality-5x': ShieldCheck,
  'confidence': Users,
};

export default function ClaimStrip({ claims }) {
  return (
    <section className="border-y border-[var(--border)] bg-[var(--bg)]">
      <div className="container-page py-10 md:py-14">
        <RevealGroup
          className="flex snap-x snap-mandatory gap-4 overflow-x-auto pb-3 md:grid md:grid-cols-3 lg:grid-cols-6 md:overflow-visible md:pb-0"
          stagger={0.06}
          amount={0.25}
        >
          {claims.map((claim) => {
            const Icon = ICONS[claim.id] ?? Sparkles;
            return (
              <RevealItem
                key={claim.id}
                className="flex min-w-[16rem] snap-start flex-col gap-3 rounded-[var(--radius-md)] bg-[var(--bg-subtle)] p-5 md:min-w-0"
              >
                <Icon
                  className="h-6 w-6 text-[var(--accent)]"
                  aria-hidden="true"
                />
                <p className="text-sm font-semibold leading-snug text-[var(--text)]">
                  {claim.label}
                </p>
              </RevealItem>
            );
          })}
        </RevealGroup>
      </div>
    </section>
  );
}
