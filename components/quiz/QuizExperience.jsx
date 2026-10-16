'use client';

import { useCallback, useEffect, useRef, useState } from 'react';
import Image from 'next/image';
import Link from 'next/link';
import clsx from 'clsx';
import { AnimatePresence, motion, useReducedMotion } from 'motion/react';
import { ArrowLeft, ArrowRight, Check, RotateCcw, ShieldCheck, Sparkles, Truck, Trash2 } from 'lucide-react';
import { getProduct, fromPrice } from '@/data/products';
import { QUIZ_QUESTIONS, QUIZ_START, scoreQuiz } from '@/data/quiz';
import Button from '@/components/ui/Button';
import Sparkle from '@/components/ui/Sparkle';
import Feather from '@/components/ui/Feather';
import { chocShard, gumBubble } from '@/lib/decor';

// Every path is two questions deep.
const TOTAL_STEPS = 2;

/** How long the chosen tile celebrates before the next question slides in. */
const PICK_MS = 380;
/** "Finding your match…" beat before the result. */
const REVEAL_MS = 1500;

/** Claims already used site-wide (TrustStrip / BRAND_CLAIMS). */
const TRUST = [
  { icon: ShieldCheck, label: '5X quality checked' },
  { icon: Truck, label: '100% discreet delivery' },
  { icon: Sparkles, label: 'Easy-peel packaging' },
  { icon: Trash2, label: 'Disposal bag in every pack' },
];

/** Product-card ground per line, matching each box. */
const LINE_TINT = {
  bubblegum: 'bg-blush-100',
  chocolate: 'bg-butter-100',
  sky: 'bg-cobalt-50',
};

/** The three boxes that float around the intro. */
const INTRO_BOXES = [
  { handle: 'bubblebae', className: 'left-[2%] top-[14%] w-32 -rotate-12 md:w-44', delay: 0 },
  { handle: 'dark-desire', className: 'right-[3%] top-[8%] w-28 rotate-12 md:w-40', delay: 0.8 },
  { handle: 'ultrathin-extratime', className: 'right-[10%] bottom-[6%] w-28 -rotate-6 md:w-36', delay: 1.6 },
];

/* ------------------------------------------------------------------ */
/* Background                                                          */
/* ------------------------------------------------------------------ */

/**
 * Pieces of the three boxes drifting up the page: Bubblebae gum bubbles,
 * Dark Desire chocolate and the Ultrathin feather. [kind, left %, size px,
 * rise seconds, start offset 0–1]. Negative delays mean the page is
 * already populated on first paint. Hidden under reduced motion.
 */
const FLOATERS = [
  ['bubble', 4, 90, 26, 0.1],
  ['feather', 14, 46, 30, 0.55],
  ['choc', 26, 44, 24, 0.8],
  ['bubble', 40, 34, 22, 0.35],
  ['feather', 58, 38, 28, 0.15],
  ['choc', 70, 56, 27, 0.6],
  ['bubble', 84, 120, 32, 0.4],
  ['feather', 92, 52, 25, 0.9],
  ['choc', 50, 30, 21, 0.05],
  ['bubble', 64, 50, 24, 0.75],
  ['feather', 34, 44, 29, 0.25],
];

function Floater({ kind, size, i }) {
  if (kind === 'feather') return <Feather variant={i} size={size * 2.6} />;
  if (kind === 'choc') return <div className={chocShard} style={{ width: size, height: size }} />;
  return <div className={gumBubble} style={{ width: size, height: size }} />;
}

function Backdrop() {
  return (
    <div aria-hidden className="pointer-events-none absolute inset-0 overflow-hidden">
      <span className="absolute -top-32 -left-24 size-[28rem] rounded-full bg-blush opacity-50 blur-3xl" />
      <span className="absolute top-1/3 -right-32 size-[26rem] rounded-full bg-butter opacity-40 blur-3xl" />
      <span className="absolute -bottom-40 left-1/4 size-[30rem] rounded-full bg-cobalt-200 opacity-50 blur-3xl" />
      {FLOATERS.map(([kind, left, size, rise, offset], i) => (
        <span
          key={i}
          className={clsx('quiz-float absolute top-full', size > 80 && 'max-md:hidden')}
          style={{
            left: `${left}%`,
            animationDuration: `${rise}s`,
            animationDelay: `${-offset * rise}s`,
          }}
        >
          <Floater kind={kind} size={size} i={i} />
        </span>
      ))}
    </div>
  );
}

function Progress({ step, done }) {
  return (
    <div className="flex items-center gap-1.5" aria-hidden>
      {Array.from({ length: TOTAL_STEPS + 1 }, (_, i) => {
        const filled = done || i < step;
        const active = !done && i === step;
        return (
          <span key={i} className="relative h-2 w-12 overflow-hidden rounded-full bg-midnight/10 md:w-16">
            <span
              className={clsx(
                'absolute inset-y-0 left-0 rounded-full bg-cobalt transition-[width] duration-500 ease-[var(--ease-out-soft)]',
                filled ? 'w-full' : active ? 'w-1/3' : 'w-0'
              )}
            />
          </span>
        );
      })}
    </div>
  );
}

/* ------------------------------------------------------------------ */
/* Stages                                                              */
/* ------------------------------------------------------------------ */

/** Product boxes bobbing around the intro, wide screens only. */
function IntroBoxes() {
  const reduced = useReducedMotion();

  return (
    <div aria-hidden className="pointer-events-none absolute inset-0 hidden xl:block">
      {INTRO_BOXES.map(({ handle, className, delay }) => {
        const p = getProduct(handle);
        if (!p) return null;
        return (
          <motion.span
            key={handle}
            className={clsx(
              'absolute aspect-square overflow-hidden rounded-[var(--radius-lg)] shadow-card',
              LINE_TINT[p.theme],
              className
            )}
            initial={reduced ? false : { opacity: 0, scale: 0.8 }}
            animate={reduced ? undefined : { opacity: 1, scale: 1, y: [0, -12, 0] }}
            transition={{
              opacity: { delay: 0.2 + delay / 4 },
              scale: { delay: 0.2 + delay / 4, type: 'spring', bounce: 0.4 },
              y: { duration: 5, repeat: Infinity, ease: 'easeInOut', delay },
            }}
          >
            <Image src={p.images.hero} alt="" fill sizes="176px" className="object-cover" />
          </motion.span>
        );
      })}
    </div>
  );
}

function Intro({ onStart }) {
  return (
    <div className="relative mx-auto flex max-w-3xl flex-col items-center text-center">
      <span className="inline-flex items-center gap-2 rounded-[var(--radius-pill)] bg-white/70 px-4 py-1.5 text-xs font-semibold uppercase tracking-widest text-midnight shadow-card backdrop-blur">
        <Sparkle className="size-3 text-coral-600" /> Find your match
      </span>

      <h1 className="mt-6 font-display text-4xl leading-[1.05] text-midnight md:text-6xl">
        Which Baesafe
        <br />
        is <span className="relative inline-block text-cobalt">
          your type?
          <svg
            aria-hidden
            viewBox="0 0 200 12"
            preserveAspectRatio="none"
            className="absolute -bottom-2 left-0 h-3 w-full text-coral"
          >
            <path d="M2 9 Q 50 1 100 7 T 198 4" fill="none" stroke="currentColor" strokeWidth="4" strokeLinecap="round" />
          </svg>
        </span>
      </h1>

      {/* Newly written supporting line — needs brand sign-off before launch. */}
      <p className="mt-6 max-w-md text-lg text-midnight/75">
        Two quick taps and we’ll find your perfect fit. Takes less time than a reel. No sign-up, no
        judgement.
      </p>

      <Button variant="primary" size="lg" onClick={onStart} className="mt-9 group">
        Let’s go <ArrowRight className="size-5 transition-transform group-hover:translate-x-1" aria-hidden />
      </Button>
      <p className="mt-3 text-xs text-midnight/60">2 questions · about 10 seconds</p>

      <ul className="mt-12 flex flex-wrap justify-center gap-2">
        {TRUST.map(({ icon: Icon, label }) => (
          <li
            key={label}
            className="flex items-center gap-2 rounded-[var(--radius-pill)] bg-white/70 px-3.5 py-2 text-sm text-midnight backdrop-blur"
          >
            <Icon className="size-4 shrink-0 text-cobalt" aria-hidden />
            {label}
          </li>
        ))}
      </ul>
    </div>
  );
}

function Question({ question, step, picked, onPick, onBack }) {
  const reduced = useReducedMotion();
  const many = question.options.length > 4;

  return (
    <div className={clsx('mx-auto', many ? 'max-w-5xl' : 'max-w-3xl')}>
      <p className="text-sm font-semibold uppercase tracking-widest text-cobalt">
        Question {step + 1} of {TOTAL_STEPS}
      </p>
      <h1 id="quiz-question" className="mt-3 max-w-3xl font-display text-3xl leading-tight text-midnight md:text-4xl">
        {question.question}
      </h1>
      <p className="mt-3 text-midnight/70 md:text-lg">{question.vibe}</p>

      <ul
        aria-labelledby="quiz-question"
        className={clsx('mt-8 grid gap-3 md:gap-4', many ? 'grid-cols-2 md:grid-cols-3 lg:grid-cols-5' : 'grid-cols-2')}
      >
        {question.options.map((o, i) => {
          const isPicked = picked === o.key;
          const dimmed = picked && !isPicked;
          return (
            <motion.li
              key={o.key}
              initial={reduced ? false : { opacity: 0, y: 24 }}
              animate={{ opacity: dimmed ? 0.4 : 1, y: 0, scale: isPicked && !reduced ? 1.04 : 1 }}
              transition={{ delay: picked ? 0 : 0.08 * i, type: 'spring', bounce: 0.35, duration: 0.5 }}
              className={clsx(many && i === question.options.length - 1 && question.options.length % 2 && 'col-span-2 md:col-span-1')}
            >
              <button
                type="button"
                disabled={Boolean(picked)}
                onClick={() => onPick(o)}
                className={clsx(
                  'group relative flex h-full w-full flex-col items-start gap-4 rounded-[var(--radius-lg)] border-2 p-5 text-left md:p-6',
                  'transition-[transform,border-color,background-color,box-shadow] duration-200 ease-[var(--ease-out-soft)]',
                  'focus-visible:outline-none focus-visible:ring-4 focus-visible:ring-cobalt/30',
                  isPicked
                    ? 'border-cobalt bg-cobalt text-cream shadow-card-hover'
                    : 'border-white/0 bg-white/80 text-midnight shadow-card backdrop-blur hover:-translate-y-1 hover:border-cobalt hover:shadow-card-hover'
                )}
              >
                <span
                  aria-hidden
                  className={clsx(
                    'absolute top-4 right-4 hidden size-6 items-center justify-center rounded-md text-xs font-semibold md:flex',
                    isPicked ? 'bg-cream text-cobalt' : 'bg-midnight/5 text-midnight/50'
                  )}
                >
                  {isPicked ? <Check className="size-4" /> : i + 1}
                </span>
                <span
                  aria-hidden
                  className="text-4xl transition-transform duration-300 ease-[var(--ease-out-soft)] group-hover:scale-125 group-hover:-rotate-6 md:text-5xl"
                >
                  {o.emoji}
                </span>
                <span className="font-display text-base font-semibold leading-snug md:text-lg">{o.label}</span>
              </button>
            </motion.li>
          );
        })}
      </ul>

      <div className="mt-8 flex items-center justify-between text-sm">
        {step > 0 ? (
          <button
            type="button"
            onClick={onBack}
            className="inline-flex items-center gap-1.5 font-medium text-midnight/70 hover:text-cobalt"
          >
            <ArrowLeft className="size-4" aria-hidden /> Back
          </button>
        ) : (
          <span />
        )}
        <span className="hidden text-midnight/50 md:inline">
          Tip: press 1–{question.options.length} on your keyboard
        </span>
      </div>
    </div>
  );
}

function Matching() {
  return (
    <div className="mx-auto flex max-w-md flex-col items-center py-16 text-center" role="status">
      <div className="relative size-28">
        <span className="absolute inset-0 animate-ping rounded-full bg-coral/40" />
        <span className="relative flex size-full items-center justify-center rounded-full bg-white text-6xl shadow-card">
          <motion.span
            animate={{ scale: [1, 1.2, 1] }}
            transition={{ duration: 0.7, repeat: Infinity, ease: 'easeInOut' }}
          >
            💘
          </motion.span>
        </span>
      </div>
      <p className="mt-8 font-display text-2xl text-midnight md:text-3xl">Swiping through the range…</p>
      <p className="mt-2 text-midnight/60">Matching your vibe to the right box.</p>
    </div>
  );
}

/** Hearts that burst out from behind the top match. */
function HeartBurst() {
  const reduced = useReducedMotion();
  if (reduced) return null;
  return (
    <div aria-hidden className="pointer-events-none absolute inset-0 flex items-center justify-center">
      {Array.from({ length: 14 }, (_, i) => {
        const angle = (i / 14) * Math.PI * 2;
        const dist = 180 + (i % 3) * 50;
        return (
          <motion.span
            key={i}
            className="absolute text-2xl"
            initial={{ opacity: 1, x: 0, y: 0, scale: 0.4 }}
            animate={{
              opacity: 0,
              x: Math.cos(angle) * dist,
              y: Math.sin(angle) * dist,
              scale: 1.2,
              rotate: (i % 2 ? 1 : -1) * 40,
            }}
            transition={{ duration: 1.3, ease: [0.16, 1, 0.3, 1], delay: 0.15 }}
          >
            {['💘', '💖', '✨', '💕'][i % 4]}
          </motion.span>
        );
      })}
    </div>
  );
}

function TopMatch({ result }) {
  const reduced = useReducedMotion();
  const product = getProduct(result.handle);
  if (!product) return null;
  const price = fromPrice(product);

  return (
    <motion.div
      initial={reduced ? false : { opacity: 0, y: 30, scale: 0.96 }}
      animate={{ opacity: 1, y: 0, scale: 1 }}
      transition={{ type: 'spring', bounce: 0.3, duration: 0.7 }}
      className="relative grid overflow-hidden rounded-[var(--radius-xl)] bg-white shadow-card-hover md:grid-cols-2"
    >
      <div className={clsx('relative aspect-square md:aspect-auto md:min-h-[26rem]', LINE_TINT[product.theme] ?? 'bg-cream')}>
        <Image
          src={product.images.hero}
          alt={product.name}
          fill
          priority
          sizes="(max-width: 768px) 100vw, 40vw"
          className="object-cover"
        />
        <span className="absolute top-4 left-4 rounded-[var(--radius-pill)] bg-cobalt px-4 py-1.5 font-display text-sm font-semibold text-cream shadow-card">
          💘 {result.match}% match
        </span>
      </div>

      <div className="flex flex-col p-6 md:p-10">
        <p className="text-xs font-semibold uppercase tracking-widest text-coral-800">Your top match</p>
        <h2 className="mt-2 font-display text-4xl leading-none text-midnight md:text-5xl">{product.name}</h2>
        <p className="mt-2 text-midnight/70">{product.subtitle}</p>
        {product.hero && <p className="mt-5 font-display text-lg italic text-midnight">“{product.hero}”</p>}

        {product.pillars?.length > 0 && (
          <ul className="mt-5 space-y-2.5">
            {product.pillars.map((p) => (
              <li key={p} className="flex items-start gap-2.5 text-sm text-midnight">
                <span className="mt-0.5 flex size-5 shrink-0 items-center justify-center rounded-full bg-cobalt text-cream">
                  <Check className="size-3" aria-hidden />
                </span>
                {p}
              </li>
            ))}
          </ul>
        )}

        <div className="mt-auto flex flex-wrap items-center gap-4 pt-8">
          <Button href={`/shop/${product.handle}`} size="lg" className="group">
            Shop {product.shortName ?? product.name}
            <ArrowRight className="size-5 transition-transform group-hover:translate-x-1" aria-hidden />
          </Button>
          {price != null && (
            <span className="text-midnight/70">
              from <span className="font-display text-xl font-semibold text-midnight">₹{price}</span>
            </span>
          )}
        </div>
      </div>
    </motion.div>
  );
}

function RunnerUp({ result }) {
  const product = getProduct(result.handle);
  if (!product) return null;
  const price = fromPrice(product);

  return (
    <Link
      href={`/shop/${product.handle}`}
      className="group flex items-center gap-4 rounded-[var(--radius-lg)] bg-white/80 p-3 pr-5 shadow-card backdrop-blur transition-[transform,box-shadow] duration-300 hover:-translate-y-0.5 hover:shadow-card-hover focus-visible:outline-none focus-visible:ring-4 focus-visible:ring-cobalt/30"
    >
      <span className={clsx('relative size-20 shrink-0 overflow-hidden rounded-[var(--radius-md)]', LINE_TINT[product.theme] ?? 'bg-cream')}>
        <Image src={product.images.hero} alt="" fill sizes="80px" className="object-cover" />
      </span>
      <span className="min-w-0 flex-1">
        <span className="text-2xs font-semibold uppercase tracking-wider text-midnight/60">
          Also your type · {result.match}% match
        </span>
        <span className="mt-1 block font-display text-lg leading-tight text-midnight">{product.name}</span>
        <span className="block truncate text-sm text-midnight/60">{product.subtitle}</span>
      </span>
      <span className="flex shrink-0 items-center gap-2">
        {price != null && <span className="font-semibold text-midnight">₹{price}</span>}
        <ArrowRight className="size-5 text-cobalt transition-transform group-hover:translate-x-1" aria-hidden />
      </span>
    </Link>
  );
}

function Result({ results, answers, onRestart }) {
  const [top, ...rest] = results;

  return (
    <div className="mx-auto max-w-5xl">
      <div className="text-center">
        <h1 className="font-display text-4xl text-midnight md:text-6xl">
          {top ? 'It’s a match 💘' : 'Can’t pick just one? Same.'}
        </h1>
        <p className="mt-3 text-midnight/70 md:text-lg">
          {top
            ? 'Based on your vibe, here’s what we’d swipe right on.'
            : 'Browse the whole range and see what speaks to you.'}
        </p>
        <ul className="mt-5 flex flex-wrap justify-center gap-2" aria-label="Your answers">
          {answers.map(([qid, o]) => (
            <li
              key={qid}
              className="rounded-[var(--radius-pill)] bg-white/70 px-3.5 py-1.5 text-sm text-midnight backdrop-blur"
            >
              <span aria-hidden>{o.emoji}</span> {o.label}
            </li>
          ))}
        </ul>
      </div>

      {top && (
        <div className="relative mt-10">
          <HeartBurst />
          <TopMatch result={top} />
        </div>
      )}

      {rest.length > 0 && (
        <div className="mt-5 space-y-3">
          {rest.map((r) => (
            <RunnerUp key={r.key} result={r} />
          ))}
        </div>
      )}

      <div className="mt-10 flex flex-wrap items-center justify-center gap-x-8 gap-y-4">
        <button
          type="button"
          onClick={onRestart}
          className="inline-flex items-center gap-2 font-medium text-midnight/70 hover:text-cobalt"
        >
          <RotateCcw className="size-4" aria-hidden /> Run it back
        </button>
        <Link href="/shop" className="inline-flex items-center gap-1.5 font-semibold text-cobalt hover:underline">
          View all products <ArrowRight className="size-4" aria-hidden />
        </Link>
      </div>
    </div>
  );
}

/* ------------------------------------------------------------------ */
/* Orchestrator                                                        */
/* ------------------------------------------------------------------ */

/**
 * Full-page "Find your match" quiz: intro → two questions → a short
 * matching beat → result. `initialAnswer` (an option key of the first
 * question, from ?a= on the URL) lets the home-page teaser jump straight
 * to question two.
 */
export default function QuizExperience({ initialAnswer }) {
  const reduced = useReducedMotion();
  const startOption = QUIZ_QUESTIONS[QUIZ_START].options.find((o) => o.key === initialAnswer);

  const [stage, setStage] = useState(startOption ? 'quiz' : 'intro'); // intro | quiz | matching | result
  // History of [questionId, chosenOption]; the current question is derived.
  const [answers, setAnswers] = useState(startOption ? [[QUIZ_START, startOption]] : []);
  const [current, setCurrent] = useState(startOption ? startOption.next : QUIZ_START);
  const [picked, setPicked] = useState(null);

  const step = answers.length;
  const question = current ? QUIZ_QUESTIONS[current] : null;
  const results = stage === 'result' ? scoreQuiz(answers.flatMap(([, o]) => o.tags ?? [])) : [];

  const pick = useCallback(
    (option) => {
      if (picked) return;
      setPicked(option.key);
      setTimeout(
        () => {
          setPicked(null);
          setAnswers((a) => [...a, [current, option]]);
          setCurrent(option.next ?? null);
          if (!option.next) setStage('matching');
        },
        reduced ? 0 : PICK_MS
      );
    },
    [current, picked, reduced]
  );

  const back = () => {
    const prev = answers[answers.length - 1];
    if (!prev) return;
    setAnswers((a) => a.slice(0, -1));
    setCurrent(prev[0]);
  };

  const restart = () => {
    setAnswers([]);
    setCurrent(QUIZ_START);
    setStage('intro');
  };

  // Matching beat → result.
  useEffect(() => {
    if (stage !== 'matching') return;
    const t = setTimeout(() => setStage('result'), reduced ? 300 : REVEAL_MS);
    return () => clearTimeout(t);
  }, [stage, reduced]);

  // Number keys pick options.
  useEffect(() => {
    if (stage !== 'quiz' || !question) return;
    const onKey = (e) => {
      if (e.repeat || e.metaKey || e.ctrlKey || e.altKey) return;
      const n = Number(e.key);
      const option = question.options[n - 1];
      if (option) pick(option);
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [stage, question, pick]);

  // Scroll to the top whenever the stage or question changes (not on load).
  const mounted = useRef(false);
  useEffect(() => {
    if (!mounted.current) {
      mounted.current = true;
      return;
    }
    window.scrollTo({ top: 0, behavior: reduced ? 'auto' : 'smooth' });
  }, [stage, current, reduced]);

  const slide = reduced
    ? {}
    : {
        initial: { opacity: 0, x: 60 },
        animate: { opacity: 1, x: 0 },
        exit: { opacity: 0, x: -60 },
        transition: { type: 'spring', bounce: 0.15, duration: 0.5 },
      };

  return (
    <section className="relative isolate min-h-[calc(100svh-5rem)] overflow-hidden bg-gradient-to-br from-blush-100 via-cream to-cobalt-50">
      <Backdrop />
      <AnimatePresence>
        {stage === 'intro' && (
          <motion.div key="boxes" exit={reduced ? undefined : { opacity: 0 }}>
            <IntroBoxes />
          </motion.div>
        )}
      </AnimatePresence>

      <div className="container-page relative py-10 md:py-16">
        {stage !== 'intro' && (
          <div className="mb-10 flex justify-center md:mb-12">
            <Progress step={step} done={stage === 'result'} />
          </div>
        )}

        <div aria-live="polite">
          <AnimatePresence mode="wait" initial={false}>
            {stage === 'intro' && (
              <motion.div key="intro" {...slide} className="flex min-h-[70svh] items-center justify-center">
                <Intro onStart={() => setStage('quiz')} />
              </motion.div>
            )}
            {stage === 'quiz' && question && (
              <motion.div key={current} {...slide}>
                <Question question={question} step={step} picked={picked} onPick={pick} onBack={back} />
              </motion.div>
            )}
            {stage === 'matching' && (
              <motion.div key="matching" {...slide}>
                <Matching />
              </motion.div>
            )}
            {stage === 'result' && (
              <motion.div key="result" {...slide}>
                <Result results={results} answers={answers} onRestart={restart} />
              </motion.div>
            )}
          </AnimatePresence>
        </div>
      </div>
    </section>
  );
}
