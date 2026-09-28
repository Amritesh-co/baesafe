'use client';

import { useEffect, useRef, useState } from 'react';
import Link from 'next/link';
import Image from 'next/image';
import { usePathname } from 'next/navigation';
import { motion, AnimatePresence, useReducedMotion } from 'motion/react';
import { Menu, X, ShoppingBag } from 'lucide-react';
import clsx from 'clsx';
import Button from '@/components/ui/Button';
import { routeLogo } from '@/lib/routeTheme';
import { useCheckout } from '@/lib/useCart';

const NAV = [
  { label: 'Shop', href: '/shop' },
  { label: 'Kits', href: '/shop#kits' },
  { label: 'Discreet Delivery', href: '/discreet-shipping' },
  { label: 'About', href: '/about' },
];

export default function Header() {
  const pathname = usePathname();
  const [scrolled, setScrolled] = useState(false);
  const [mobileOpen, setMobileOpen] = useState(false);
  const { checkout, pending: checkoutPending } = useCheckout();
  const overlayRef = useRef(null);
  const reduced = useReducedMotion();

  useEffect(() => {
    const onScroll = () => setScrolled(window.scrollY > 40);
    onScroll();
    window.addEventListener('scroll', onScroll, { passive: true });
    return () => window.removeEventListener('scroll', onScroll);
  }, []);

  useEffect(() => {
    if (mobileOpen) setMobileOpen(false);
  }, [pathname]);

  useEffect(() => {
    if (!mobileOpen) {
      document.body.style.overflow = '';
      return;
    }
    document.body.style.overflow = 'hidden';
    const node = overlayRef.current;
    if (!node) return;
    const focusables = Array.from(
      node.querySelectorAll(
        'a[href], button:not([disabled]), [tabindex]:not([tabindex="-1"])'
      )
    ).filter((el) => el.offsetParent !== null);
    if (focusables.length > 0) {
      focusables[0].focus();
    }

    const onKey = (e) => {
      if (e.key === 'Escape') {
        setMobileOpen(false);
        return;
      }
      if (e.key !== 'Tab' || focusables.length === 0) return;
      const first = focusables[0];
      const last = focusables[focusables.length - 1];
      if (e.shiftKey && document.activeElement === first) {
        e.preventDefault();
        last.focus();
      } else if (!e.shiftKey && document.activeElement === last) {
        e.preventDefault();
        first.focus();
      }
    };

    document.addEventListener('keydown', onKey);
    return () => {
      document.removeEventListener('keydown', onKey);
      document.body.style.overflow = '';
    };
  }, [mobileOpen]);

  const headerMotion = reduced
    ? {}
    : { initial: { y: -16, opacity: 0 }, animate: { y: 0, opacity: 1 } };
  const backdropMotion = reduced
    ? {}
    : { initial: { opacity: 0 }, animate: { opacity: scrolled ? 1 : 0 } };

  return (
    <motion.header
      {...headerMotion}
      className={clsx(
        'sticky top-0 z-50 transition-colors duration-200',
        scrolled ? 'py-2' : 'py-4'
      )}
    >
      <motion.div
        {...backdropMotion}
        aria-hidden="true"
        className="absolute inset-0 -z-10 border-b border-[var(--border)] bg-[var(--surface)]/85 backdrop-blur-md"
      />
      <div className="container-page relative flex items-center justify-between gap-4">
        <Link
          href="/"
          className="group flex items-center gap-3 focus-visible:rounded-sm"
        >
          <Image
            src={
              // Themed PDPs swap in the logo colour printed on their box.
              routeLogo(pathname) ?? '/logos/logo-dark-pink.webp'
            }
            alt="Baesafe"
            width={133}
            height={36}
            priority
            className="h-9 w-auto"
          />
          <span className="hidden md:inline-block text-2xs uppercase tracking-widest text-[var(--text)] font-medium">
            Be Safe With Baesafe
          </span>
        </Link>

        <nav className="hidden md:flex items-center gap-8" aria-label="Primary">
          {NAV.map((item) => {
            const isActive = pathname === item.href;
            return (
              <Link
                key={item.href}
                href={item.href}
                className={clsx(
                  'text-sm font-medium transition-colors focus-visible:rounded-sm',
                  isActive
                    ? 'text-[var(--accent)]'
                    : 'text-[var(--text)] hover:text-[var(--accent)]'
                )}
                aria-current={isActive ? 'page' : undefined}
              >
                {item.label}
              </Link>
            );
          })}
        </nav>

        <div className="flex items-center gap-1">
          <Button
            variant="ghost"
            size="sm"
            aria-label="Cart"
            aria-busy={checkoutPending}
            onClick={checkout}
            className="text-[var(--text)] hover:text-[var(--accent)]"
          >
            <ShoppingBag className="h-5 w-5" aria-hidden="true" />
          </Button>

          <button
            type="button"
            onClick={() => setMobileOpen((o) => !o)}
            aria-expanded={mobileOpen}
            aria-controls="mobile-nav"
            aria-label={mobileOpen ? 'Close menu' : 'Open menu'}
            className="md:hidden p-3 -mr-3 rounded-full text-[var(--text)] hover:bg-[var(--bg-subtle)] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[var(--focus-ring)]"
          >
            {mobileOpen ? (
              <X className="h-6 w-6" aria-hidden="true" />
            ) : (
              <Menu className="h-6 w-6" aria-hidden="true" />
            )}
          </button>
        </div>
      </div>

      <AnimatePresence>
        {mobileOpen && (
          <motion.div
            ref={overlayRef}
            id="mobile-nav"
            role="dialog"
            aria-modal="true"
            aria-label="Mobile navigation"
            initial={reduced ? false : { opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={reduced ? false : { opacity: 0 }}
            className="fixed inset-0 z-[60] bg-[var(--bg)]"
          >
            <div className="container-page flex h-full flex-col py-6">
              <div className="flex items-center justify-end">
                <button
                  type="button"
                  onClick={() => setMobileOpen(false)}
                  aria-label="Close menu"
                  className="p-3 -mr-3 rounded-full text-[var(--text)] hover:bg-[var(--bg-subtle)] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[var(--focus-ring)]"
                >
                  <X className="h-6 w-6" aria-hidden="true" />
                </button>
              </div>
              <nav
                className="flex-1 flex flex-col items-start justify-center gap-6"
                aria-label="Mobile"
              >
                {NAV.map((item, i) => {
                  const isActive = pathname === item.href;
                  return (
                    <motion.div
                      key={item.href}
                      initial={reduced ? false : { opacity: 0, x: 20 }}
                      animate={{ opacity: 1, x: 0 }}
                      transition={{ delay: reduced ? 0 : i * 0.05 }}
                    >
                      <Link
                        href={item.href}
                        onClick={() => setMobileOpen(false)}
                        className={clsx(
                          'block font-display text-3xl leading-tight focus-visible:rounded-sm',
                          isActive
                            ? 'text-[var(--accent)]'
                            : 'text-[var(--text)] hover:text-[var(--accent)]'
                        )}
                        aria-current={isActive ? 'page' : undefined}
                      >
                        {item.label}
                      </Link>
                    </motion.div>
                  );
                })}
              </nav>
              <div className="pt-6">
                <p className="text-sm text-[var(--text-muted)]">
                  Be Safe With Baesafe
                </p>
              </div>
            </div>
          </motion.div>
        )}
      </AnimatePresence>
    </motion.header>
  );
}
