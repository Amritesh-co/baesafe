'use client';

import { useLayoutEffect } from 'react';
import { usePathname } from 'next/navigation';
import { isLightOnly, routePdpTheme } from '@/lib/routeTheme';

// The requested theme. A transition applies its change a frame later, so a
// quick second navigation must resolve to the latest request, not whichever
// callback happens to run last.
let target = 'null|null'; // `${data-theme}|${data-pdp}`
let latest;

/**
 * Switch data-theme (and data-pdp) with a soft cross-fade, not a hard cut.
 *
 * Runs in a layout effect, so the new route is already in the DOM (still
 * in the old theme) when the View Transition snapshots it: the fade is the
 * same page easing from one theme to the other. Falls back to an instant
 * switch where the API is missing or the visitor prefers reduced motion.
 */
function setTheme(value, pdp, instant = false) {
  const root = document.documentElement;
  const key = `${value}|${pdp}`;
  if (target === key) return;
  target = key;
  latest = { value, pdp };

  const apply = () => {
    // html[data-pdp] themes the footer, which lives outside the page.
    for (const [attr, v] of [['theme', latest.value], ['pdp', latest.pdp]]) {
      if (v) root.dataset[attr] = v;
      else delete root.dataset[attr];
    }
  };

  const reduced = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  // First run matches what CSS already painted from the server HTML, so no fade.
  if (instant || !document.startViewTransition || reduced) {
    apply();
    return;
  }

  root.classList.add('theme-fade');
  const t = document.startViewTransition(apply);
  // A newer navigation can skip this transition; that's expected, not an error.
  t.ready.catch(() => {});
  t.finished.catch(() => {}).finally(() => root.classList.remove('theme-fade'));
}

/** Keeps light-only pages light across client-side navigation. */
export default function RouteTheme() {
  const pathname = usePathname();

  // Lives in the root layout, so it never unmounts: set the theme for each
  // route directly rather than resetting in a cleanup. That way PDP → PDP
  // is a no-op instead of two competing transitions.
  useLayoutEffect(() => {
    const root = document.documentElement;
    const first = !('js' in root.dataset);
    setTheme(isLightOnly(pathname) ? 'light' : null, routePdpTheme(pathname), first);
    // Hand over from the CSS :has() fallback (see globals.css) to attributes.
    if (first) root.dataset.js = '';
  }, [pathname]);

  return null;
}
