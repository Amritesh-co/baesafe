'use client';

import { useEffect, useRef, useState } from 'react';
import { motion, useReducedMotion } from 'motion/react';
import Button from '@/components/ui/Button';

const COOKIE_NAME = 'bs_age_ok';
const COOKIE_DAYS = 90;

function getCookie(name) {
  if (typeof document === 'undefined') return null;
  const escaped = name.replace(/([.$?*|{}()[\]\\/+^])/g, '\\$1');
  const match = document.cookie.match(
    new RegExp('(?:^|; )' + escaped + '=([^;]*)')
  );
  return match ? decodeURIComponent(match[1]) : null;
}

function setAgeCookie() {
  const maxAge = COOKIE_DAYS * 24 * 60 * 60;
  document.cookie = `${COOKIE_NAME}=1; path=/; max-age=${maxAge}; SameSite=Lax`;
}

export default function AgeGate() {
  const [mounted, setMounted] = useState(false);
  const [ageOk, setAgeOk] = useState(false);
  const [view, setView] = useState('gate');
  const cardRef = useRef(null);
  const reduced = useReducedMotion();

  useEffect(() => {
    setMounted(true);
    if (getCookie(COOKIE_NAME)) setAgeOk(true);
  }, []);

  useEffect(() => {
    if (!mounted || ageOk) return;
    document.body.style.overflow = 'hidden';
    return () => {
      document.body.style.overflow = '';
    };
  }, [mounted, ageOk]);

  useEffect(() => {
    if (!mounted || ageOk) return;
    const node = cardRef.current;
    if (!node) return;
    const focusables = Array.from(
      node.querySelectorAll(
        'a[href], button:not([disabled]), [tabindex]:not([tabindex="-1"])'
      )
    ).filter((el) => el.offsetParent !== null);
    if (focusables.length > 0) {
      focusables[0].focus();
    } else {
      node.focus();
    }

    const onKey = (e) => {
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
    return () => document.removeEventListener('keydown', onKey);
  }, [mounted, ageOk, view]);

  if (!mounted || ageOk) return null;

  const confirm = () => {
    setAgeCookie();
    setAgeOk(true);
  };

  const cardMotion = reduced
    ? {}
    : { initial: { opacity: 0, y: 16 }, animate: { opacity: 1, y: 0 } };

  return (
    <div className="fixed inset-0 z-[70] flex items-center justify-center p-4 bg-midnight/70 backdrop-blur-sm">
      <motion.div
        ref={cardRef}
        role="dialog"
        aria-modal="true"
        aria-labelledby="agegate-title"
        tabIndex={-1}
        {...cardMotion}
        className="w-full max-w-md rounded-[var(--radius-lg)] bg-[var(--surface)] p-8 shadow-lift text-[var(--text)]"
      >
        {view === 'gate' ? (
          <>
            <h2 id="agegate-title" className="font-display text-2xl mb-3">
              Are you 18 or older?
            </h2>
            <p className="text-[var(--text-muted)] mb-8">
              Baesafe is for adults. We keep it warm, judgement-free, and
              private — just confirm you&apos;re 18+ to enter.
            </p>
            <div className="flex flex-col sm:flex-row gap-3">
              <Button
                variant="primary"
                size="md"
                onClick={confirm}
                className="flex-1"
              >
                Yes, I&apos;m 18+
              </Button>
              <Button
                variant="outline"
                size="md"
                onClick={() => setView('underage')}
                className="flex-1"
              >
                Not yet
              </Button>
            </div>
          </>
        ) : (
          <>
            <h2 id="agegate-title" className="font-display text-2xl mb-3">
              That&apos;s completely okay
            </h2>
            <p className="text-[var(--text-muted)] mb-6">
              Come back when you&apos;re 18. In the meantime, trusted
              sexual-health resources can help you learn safely and at your own
              pace.
            </p>
            <Button variant="primary" size="md" onClick={confirm}>
              I&apos;m 18+ — enter Baesafe
            </Button>
          </>
        )}
      </motion.div>
    </div>
  );
}
