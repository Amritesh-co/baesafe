'use client';

import { useCallback, useEffect, useRef, useState } from 'react';
import Link from 'next/link';
import Image from 'next/image';
import { usePathname } from 'next/navigation';
import { motion, AnimatePresence, useReducedMotion } from 'motion/react';
import {
  Menu,
  X,
  ShoppingBag,
  Search,
  User,
} from 'lucide-react';
import clsx from 'clsx';
import { routeLogo } from '@/lib/routeTheme';
import { useCartCount } from '@/lib/useCart';
import CartDrawer from '@/components/layout/CartDrawer';
import { categories } from '@/data/categories';

const NAV = [
  { label: 'Home', href: '/' },
  { label: 'Shop All', href: '/shop', menu: true },
  { label: 'Find Your Match', href: '/quiz' },
  { label: 'About', href: '/about' },
  { label: 'Contact', href: '/contact' },
  { label: 'FAQs', href: '/faqs' },
  { label: 'Blogs', href: '/blogs' },
];

const iconBtn =
  'inline-flex h-10 w-10 items-center justify-center rounded-full text-[var(--text)] ' +
  'hover:bg-[var(--bg-subtle)] hover:text-[var(--accent)] transition-colors ' +
  'focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[var(--focus-ring)]';

export default function Header() {
  const pathname = usePathname();
  const [scrolled, setScrolled] = useState(false);
  const [mobileOpen, setMobileOpen] = useState(false);
  const [bagOpen, setBagOpen] = useState(false);
  const bagCount = useCartCount();
  const closeBag = useCallback(() => setBagOpen(false), []);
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

  return (
    <>
    <motion.header {...headerMotion} className="sticky top-0 z-50">
      <div
        className={clsx(
          'border-b border-[var(--border)] bg-[var(--surface)] transition-shadow duration-200',
          scrolled && 'shadow-card'
        )}
      >
        {/* Logo left; links and icons grouped on the right. */}
        <div className="container-page grid h-16 grid-cols-[auto_1fr_auto] items-center gap-4">
          <div className="flex items-center gap-1">
            <button
              type="button"
              onClick={() => setMobileOpen((o) => !o)}
              aria-expanded={mobileOpen}
              aria-controls="mobile-nav"
              aria-label={mobileOpen ? 'Close menu' : 'Open menu'}
              className={clsx(iconBtn, 'md:hidden -ml-2')}
            >
              {mobileOpen ? (
                <X className="h-6 w-6" aria-hidden="true" />
              ) : (
                <Menu className="h-6 w-6" aria-hidden="true" />
              )}
            </button>

            <Link
              href="/"
              aria-label="Baesafe home"
              className="flex items-center focus-visible:rounded-sm"
            >
              <Image
                src={
                  // Themed PDPs swap in the logo colour printed on their box.
                  routeLogo(pathname) ?? '/logos/logo-dark-pink.webp'
                }
                alt="Baesafe"
                width={222}
                height={60}
                priority
                className="h-10 w-auto md:h-14"
              />
            </Link>
          </div>

          <nav
            className="hidden md:flex items-center justify-end gap-8"
            aria-label="Primary"
          >
            {NAV.map((item) => {
              const isActive =
                item.href === '/'
                  ? pathname === '/'
                  : pathname === item.href ||
                    pathname?.startsWith(`${item.href}/`) ||
                    (item.menu && pathname?.startsWith('/category'));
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

          <div className="flex items-center justify-end gap-1 md:ml-4">
            <Link href="/shop" aria-label="Search products" className={iconBtn}>
              <Search className="h-5 w-5" aria-hidden="true" />
            </Link>
            {/* Plain <a>: /account sets cookies via route handlers, so skip
                client-side prefetching of a signed-in page. */}
            <a href="/account" aria-label="My account and orders" className={iconBtn}>
              <User className="h-5 w-5" aria-hidden="true" />
            </a>
            <button
              type="button"
              aria-label={bagCount ? `Bag, ${bagCount} item${bagCount === 1 ? '' : 's'}` : 'Bag'}
              aria-haspopup="dialog"
              aria-expanded={bagOpen}
              onClick={() => setBagOpen(true)}
              className={clsx(iconBtn, 'relative -mr-2')}
            >
              <ShoppingBag className="h-5 w-5" aria-hidden="true" />
              {bagCount > 0 && (
                <span className="absolute right-0.5 top-0.5 inline-flex h-4 min-w-4 items-center justify-center rounded-full bg-[var(--accent)] px-1 text-[10px] font-bold leading-none text-white">
                  {bagCount > 9 ? '9+' : bagCount}
                </span>
              )}
            </button>
          </div>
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
            className="fixed inset-0 z-[60] overflow-y-auto bg-[var(--bg)]"
          >
            <div className="container-page flex min-h-full flex-col py-6">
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
                      {item.menu && (
                        <div className="mt-3 flex flex-wrap gap-2">
                          {categories.map((c) => (
                            <Link
                              key={c.slug}
                              href={`/category/${c.slug}`}
                              onClick={() => setMobileOpen(false)}
                              className="rounded-[var(--radius-pill)] border border-[var(--border)] px-3 py-1 text-sm text-[var(--text)] hover:border-[var(--accent)] hover:text-[var(--accent)]"
                            >
                              {c.label}
                            </Link>
                          ))}
                        </div>
                      )}
                    </motion.div>
                  );
                })}
              </nav>
              <div className="pt-6">
                <a
                  href="/account"
                  className="mb-4 inline-flex items-center gap-2 text-lg text-[var(--text)] hover:text-[var(--accent)]"
                >
                  <User className="h-5 w-5" aria-hidden="true" /> My account &amp; orders
                </a>
                <p className="text-sm text-[var(--text-muted)]">
                  Be Safe With Baesafe
                </p>
              </div>
            </div>
          </motion.div>
        )}
      </AnimatePresence>
    </motion.header>
    <CartDrawer open={bagOpen} onClose={closeBag} />
    </>
  );
}
