'use client';

import Link from 'next/link';
import Button from '@/components/ui/Button';

/**
 * Shown when a page fails to render, e.g. Shopify is unreachable and the
 * page has no cached copy yet. Cached pages keep serving during an outage,
 * so this is rare. The error itself is logged on the server
 * (instrumentation.js), never shown to the shopper.
 */
export default function Error({ retry }) {
  return (
    <section className="container-page flex min-h-[60vh] flex-col items-center justify-center py-20 text-center">
      <p className="text-sm font-semibold uppercase tracking-wider text-[var(--text-muted)]">
        Something went wrong
      </p>
      <h1 className="mt-3 font-display text-3xl text-[var(--text)] md:text-4xl">
        We couldn’t load this page
      </h1>
      <p className="mt-3 max-w-md text-[var(--text-muted)]">
        It’s on our side, not yours. Give it a moment and try again.
      </p>
      <div className="mt-8 flex flex-wrap justify-center gap-3">
        <Button type="button" onClick={() => retry()}>
          Try again
        </Button>
        <Button href="/" variant="outline">
          Back to home
        </Button>
      </div>
      <Link href="/contact" className="mt-6 text-sm underline underline-offset-2 text-[var(--text-muted)]">
        Still stuck? Contact us
      </Link>
    </section>
  );
}
