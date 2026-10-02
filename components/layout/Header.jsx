'use client';

import { useEffect, useRef, useState } from 'react';
import Link from 'next/link';
import Image from 'next/image';
import { usePathname } from 'next/navigation';
import { motion, AnimatePresence, useReducedMotion } from 'motion/react';
import {
  Menu,
  X,
  ShoppingBag,
  Search,
  ChevronDown,
} from 'lucide-react';
import clsx from 'clsx';
import { routeLogo } from '@/lib/routeTheme';
import { useCheckout } from '@/lib/useCart';
import { categories } from '@/data/categories';

const NAV = [
  { label: 'Shop', href: '/shop', menu: true },
  { label: 'Kits', href: '/shop#kits' },
  { label: 'Discreet Delivery', href: '/discreet-shipping' },
  { label: 'About', href: '/about' },
];

const iconBtn =
  'inline-flex h-10 w-10 items-center justify-center rounded-full text-[var(--text)] ' +
  'hover:bg-[var(--bg-subtle)] hover:text-[var(--accent)] transition-colors ' +
  'focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[var(--focus-ring)]';

/** "Shop" link with a category dropdown, opened on hover or click. */
function ShopMenu({ item, isActive }) {
  const [open, setOpen] = useState(false);
  const reduced = useReducedMotion();
  const wrapRef = useRef(null);
  const pathname = usePathname();

  useEffect(() => setOpen(false), [pathname]);

  useEffect(() => {
    if (!open) return;
    const onKey = (e) => e.key === 'Escape' && setOpen(false);
    const onClick = (e) => {
      if (!wrapRef.current?.contains(e.target)) setOpen(false);
    };
    document.addEventListener('keydown', onKey);
    document.addEventListener('mousedown', onClick);
    return () => {
      document.removeEventListener('keydown', onKey);
      document.removeEventListener('mousedown', onClick);
    };
  }, [open]);

  return (
    <div
      ref={wrapRef}
      className="relative"
      onMouseEnter={() => setOpen(true)}
      onMouseLeave={() => setOpen(false)}
    >
      <button
        type="button"
        onClick={() => setOpen((o) => !o)}
        aria-expanded={open}
        aria-controls="shop-menu"
        className={clsx(
          'flex items-center gap-1 text-sm font-medium transition-colors focus-visible:rounded-sm',
          isActive || open
            ? 'text-[var(--accent)]'
            : 'text-[var(--text)] hover:text-[var(--accent)]'
        )}
      >
        {item.label}
        <ChevronDown
          className={clsx('h-4 w-4 transition-transform', open && 'rotate-180')}
          aria-hidden="true"
        />
      </button>

      <AnimatePresence>
        {open && (
          <motion.div
            id="shop-menu"
            initial={reduced ? false : { opacity: 0, y: -6 }}
            animate={{ opacity: 1, y: 0 }}
            exit={reduced ? undefined : { opacity: 0, y: -6 }}
            transition={{ duration: 0.15 }}
            className="absolute left-0 top-full z-50 pt-4"
          >
            <ul className="w-60 rounded-[var(--radius-md)] border border-[var(--border)] bg-[var(--surface)] p-2 shadow-lift">
              {categories.map((c) => (
                <li key={c.slug}>
                  <Link
                    href={`/category/${c.slug}`}
                    className="flex items-center justify-between rounded-[var(--radius-sm)] px-3 py-2 text-sm text-[var(--text)] hover:bg-[var(--bg-subtle)] hover:text-[var(--accent)]"
                  >
                    {c.label}
                    {c.items.length === 0 && (
                      <span className="text-2xs uppercase tracking-wider text-[var(--text-muted)]">
                        Soon
                      </span>
                    )}
                  </Link>
                </li>
              ))}
              <li className="mt-1 border-t border-[var(--border)] pt-1">
                <Link
                  href={item.href}
                  className="block rounded-[var(--radius-sm)] px-3 py-2 text-sm font-semibold text-[var(--accent)] hover:bg-[var(--bg-subtle)]"
                >
                  Shop all
                </Link>
              </li>
            </ul>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
}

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

  return (
    <motion.header {...headerMotion} className="sticky top-0 z-50">
      <div
        className={clsx(
          'border-b border-[var(--border)] bg-[var(--surface)] transition-shadow duration-200',
          scrolled && 'shadow-card'
        )}
      >
        {/* Leezu's-style row: links left, logo centred, icons right. */}
        <div className="container-page grid h-20 grid-cols-[1fr_auto_1fr] items-center gap-4">
          <div className="flex items-center">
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

            <nav
              className="hidden md:flex items-center gap-8"
              aria-label="Primary"
            >
              {NAV.map((item) => {
                const isActive = pathname === item.href;
                if (item.menu) {
                  return (
                    <ShopMenu
                      key={item.href}
                      item={item}
                      isActive={
                        isActive || pathname?.startsWith('/category')
                      }
                    />
                  );
                }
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
          </div>

          <Link
            href="/"
            aria-label="Baesafe home"
            className="flex items-center justify-center focus-visible:rounded-sm"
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

          <div className="flex items-center justify-end gap-1">
            <Link href="/shop" aria-label="Search products" className={iconBtn}>
              <Search className="h-5 w-5" aria-hidden="true" />
            </Link>
            <button
              type="button"
              aria-label="Cart"
              aria-busy={checkoutPending}
              onClick={checkout}
              className={clsx(iconBtn, '-mr-2')}
            >
              <ShoppingBag className="h-5 w-5" aria-hidden="true" />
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
