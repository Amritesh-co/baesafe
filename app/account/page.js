import Link from 'next/link';
import { cookies } from 'next/headers';
import { redirect } from 'next/navigation';
import {
  HelpCircle,
  Mail,
  MessageCircle,
  Package,
  Phone,
  RotateCcw,
  ShieldCheck,
  Truck,
  User,
} from 'lucide-react';
import { company } from '@/data/products';
import { ACCOUNT_URL } from '@/lib/account';
import {
  SESSION_COOKIE,
  SessionExpiredError,
  decodeSession,
  fetchCustomerOrders,
} from '@/lib/customerAccount';

export const dynamic = 'force-dynamic';

export const metadata = {
  title: 'My account',
  description: 'Your Baesafe orders, delivery tracking and help.',
  robots: { index: false, follow: false },
  alternates: { canonical: '/account' },
};

const ERRORS = {
  cancelled: 'Sign-in was cancelled. Try again when you are ready.',
  expired: 'Your sign-in expired. Please sign in again.',
  signin: 'We could not sign you in just now. Please try again.',
};

const inr = (n) =>
  new Intl.NumberFormat('en-IN', { style: 'currency', currency: 'INR', maximumFractionDigits: 2 }).format(n);

const date = (iso) =>
  new Intl.DateTimeFormat('en-IN', { day: 'numeric', month: 'short', year: 'numeric', timeZone: 'Asia/Kolkata' }).format(
    new Date(iso)
  );

const SHIPMENT = {
  LABEL_PRINTED: 'Packed',
  LABEL_PURCHASED: 'Packed',
  CONFIRMED: 'Shipped',
  CARRIER_PICKED_UP: 'Picked up by courier',
  PICKED_UP: 'Picked up by courier',
  IN_TRANSIT: 'In transit',
  OUT_FOR_DELIVERY: 'Out for delivery',
  ATTEMPTED_DELIVERY: 'Delivery attempted',
  DELAYED: 'Delayed',
  DELIVERED: 'Delivered',
  FAILURE: 'Delivery problem',
  READY_FOR_PICKUP: 'Ready for pickup',
};

/** One plain-language status per order, most specific first. */
function orderStatus(o) {
  if (o.cancelled) return { label: 'Cancelled', tone: 'muted' };
  if (o.financialStatus === 'REFUNDED') return { label: 'Refunded', tone: 'muted' };
  if (o.shipmentStatus && SHIPMENT[o.shipmentStatus])
    return { label: SHIPMENT[o.shipmentStatus], tone: o.shipmentStatus === 'DELIVERED' ? 'good' : 'info' };
  if (o.fulfillmentStatus === 'FULFILLED') return { label: 'Shipped', tone: 'info' };
  if (o.fulfillmentStatus === 'PARTIALLY_FULFILLED') return { label: 'Partly shipped', tone: 'info' };
  if (o.fulfillmentStatus === 'ON_HOLD') return { label: 'On hold', tone: 'warn' };
  return { label: 'Order placed, preparing to ship', tone: 'info' };
}

function payment(o) {
  switch (o.financialStatus) {
    case 'PAID':
      return 'Paid online';
    case 'PENDING':
      return 'Cash on Delivery';
    case 'PARTIALLY_REFUNDED':
      return 'Partly refunded';
    case 'REFUNDED':
      return 'Refunded';
    case 'AUTHORIZED':
      return 'Payment authorised';
    default:
      return null;
  }
}

const TONE = {
  good: 'bg-green-100 text-green-800',
  info: 'bg-[var(--bg-subtle)] text-[var(--accent)]',
  warn: 'bg-amber-100 text-amber-800',
  muted: 'bg-[var(--bg-subtle)] text-[var(--text-muted)]',
};

export default async function AccountPage({ searchParams }) {
  const { error } = (await searchParams) ?? {};
  const session = decodeSession((await cookies()).get(SESSION_COOKIE)?.value);

  if (!session) return <SignedOut error={ERRORS[error]} />;
  if (session.expiresAt && Date.now() > session.expiresAt) redirect('/account/refresh');

  let data = null;
  let loadError = false;
  let expired = false;
  try {
    data = await fetchCustomerOrders(session.accessToken);
  } catch (err) {
    if (err instanceof SessionExpiredError) expired = true;
    else {
      console.error('[account] ORDERS_FAILED', err);
      loadError = true;
    }
  }
  if (expired) redirect('/account/refresh');

  return (
    <section className="container-page py-12 md:py-20">
      <div className="flex flex-wrap items-end justify-between gap-4">
        <div>
          <h1 className="font-display text-4xl text-[var(--text)] md:text-5xl">
            {data?.name ? `Hi, ${data.name}` : 'My account'}
          </h1>
          {data?.email && <p className="mt-2 text-[var(--text-muted)]">{data.email}</p>}
        </div>
        <div className="flex flex-wrap gap-3 text-sm">
          <a
            href={`${ACCOUNT_URL}/profile`}
            className="inline-flex items-center gap-2 rounded-[var(--radius-pill)] border border-[var(--border)] px-4 py-2 text-[var(--text)] hover:border-[var(--accent)] hover:text-[var(--accent)]"
          >
            <User className="size-4" aria-hidden /> Profile &amp; addresses
          </a>
          <a
            href="/account/logout"
            className="inline-flex items-center rounded-[var(--radius-pill)] border border-[var(--border)] px-4 py-2 text-[var(--text)] hover:border-[var(--accent)] hover:text-[var(--accent)]"
          >
            Sign out
          </a>
        </div>
      </div>

      <div className="mt-10 grid gap-10 lg:grid-cols-[1fr_340px]">
        <div>
          <h2 className="font-display text-2xl text-[var(--text)]">Your orders</h2>
          {loadError ? (
            <p className="mt-4 rounded-[var(--radius-lg)] bg-[var(--surface)] p-6 text-[var(--text-muted)] shadow-card">
              We couldn&rsquo;t load your orders right now. Please refresh in a minute, or{' '}
              <a href={ACCOUNT_URL} className="text-[var(--accent)] underline">
                view them on our order portal
              </a>
              .
            </p>
          ) : data.orders.length === 0 ? (
            <div className="mt-4 rounded-[var(--radius-lg)] bg-[var(--surface)] p-6 shadow-card">
              <p className="text-[var(--text-muted)]">No orders yet.</p>
              <Link
                href="/shop"
                className="mt-4 inline-flex rounded-[var(--radius-pill)] bg-cobalt px-5 py-2 text-sm font-display font-semibold text-cream hover:bg-cobalt-800"
              >
                Shop all
              </Link>
            </div>
          ) : (
            <ul className="mt-4 space-y-4">
              {data.orders.map((o) => (
                <OrderCard key={o.id} order={o} />
              ))}
            </ul>
          )}
        </div>

        <HelpPanel />
      </div>
    </section>
  );
}

function OrderCard({ order: o }) {
  const status = orderStatus(o);
  const pay = payment(o);
  const track = o.tracking.find((t) => t.url || t.number);
  return (
    <li className="rounded-[var(--radius-lg)] bg-[var(--surface)] p-5 shadow-card md:p-6">
      <div className="flex flex-wrap items-start justify-between gap-3">
        <div>
          <p className="font-display text-lg text-[var(--text)]">Order {o.name}</p>
          <p className="text-sm text-[var(--text-muted)]">
            {date(o.processedAt)}
            {pay ? ` · ${pay}` : ''}
          </p>
        </div>
        <span className={`rounded-[var(--radius-pill)] px-3 py-1 text-xs font-semibold ${TONE[status.tone]}`}>
          {status.label}
        </span>
      </div>

      <ul className="mt-4 space-y-2">
        {o.items.map((it, i) => (
          <li key={i} className="flex items-center gap-3 text-sm">
            {it.image ? (
              // Shopify CDN image; small thumbnail, no optimisation needed.
              // eslint-disable-next-line @next/next/no-img-element
              <img src={it.image} alt="" width={40} height={40} className="size-10 rounded-md object-cover" />
            ) : (
              <span className="grid size-10 place-items-center rounded-md bg-[var(--bg-subtle)]">
                <Package className="size-4 text-[var(--text-muted)]" aria-hidden />
              </span>
            )}
            <span className="text-[var(--text)]">
              {it.name}
              {it.variant ? ` · ${it.variant}` : ''}
            </span>
            <span className="ml-auto text-[var(--text-muted)]">× {it.quantity}</span>
          </li>
        ))}
      </ul>

      <div className="mt-4 flex flex-wrap items-center justify-between gap-3 border-t border-[var(--border)] pt-4">
        <p className="text-sm text-[var(--text-muted)]">
          Total <span className="font-display text-lg text-[var(--text)]">{inr(o.total)}</span>
        </p>
        <div className="flex flex-wrap gap-2 text-sm">
          {track?.url && (
            <a
              href={track.url}
              target="_blank"
              rel="noopener noreferrer"
              className="inline-flex items-center gap-1.5 rounded-[var(--radius-pill)] bg-cobalt px-4 py-2 font-display font-semibold text-cream hover:bg-cobalt-800"
            >
              <Truck className="size-4" aria-hidden /> Track parcel
            </a>
          )}
          <a
            href={o.statusPageUrl}
            className="inline-flex items-center rounded-[var(--radius-pill)] border border-[var(--border)] px-4 py-2 text-[var(--text)] hover:border-[var(--accent)] hover:text-[var(--accent)]"
          >
            Order details
          </a>
          <a
            href={`mailto:${company.email}?subject=${encodeURIComponent(`Help with order ${o.name}`)}`}
            className="inline-flex items-center rounded-[var(--radius-pill)] border border-[var(--border)] px-4 py-2 text-[var(--text)] hover:border-[var(--accent)] hover:text-[var(--accent)]"
          >
            Get help
          </a>
        </div>
      </div>
      {track?.number && !track.url && (
        <p className="mt-2 text-xs text-[var(--text-muted)]">
          {track.company ? `${track.company} ` : ''}tracking no. {track.number}
        </p>
      )}
    </li>
  );
}

function HelpPanel() {
  const phone = company.phones[0];
  const links = [
    { href: '/faqs', icon: HelpCircle, label: 'FAQs' },
    { href: '/legal/refunds', icon: RotateCcw, label: 'Returns & refunds' },
    { href: '/legal/shipping', icon: Truck, label: 'Shipping & delivery' },
    { href: '/discreet-shipping', icon: ShieldCheck, label: 'Discreet packaging' },
  ];
  return (
    <aside className="h-fit rounded-[var(--radius-lg)] bg-[var(--surface)] p-6 shadow-card">
      <h2 className="font-display text-xl text-[var(--text)]">Help &amp; support</h2>
      <p className="mt-1 text-sm text-[var(--text-muted)]">
        Questions about an order? Mention your order number and we&rsquo;ll sort it out.
      </p>
      <ul className="mt-4 space-y-3 text-sm">
        <li>
          <a href={`https://wa.me/91${phone}`} target="_blank" rel="noopener noreferrer" className="flex items-center gap-2 text-[var(--text)] hover:text-[var(--accent)]">
            <MessageCircle className="size-4 text-[var(--accent)]" aria-hidden /> WhatsApp +91 {phone}
          </a>
        </li>
        <li>
          <a href={`tel:+91${phone}`} className="flex items-center gap-2 text-[var(--text)] hover:text-[var(--accent)]">
            <Phone className="size-4 text-[var(--accent)]" aria-hidden /> Call +91 {phone}
          </a>
        </li>
        <li>
          <a href={`mailto:${company.email}`} className="flex items-center gap-2 break-all text-[var(--text)] hover:text-[var(--accent)]">
            <Mail className="size-4 text-[var(--accent)]" aria-hidden /> {company.email}
          </a>
        </li>
      </ul>
      <ul className="mt-5 space-y-3 border-t border-[var(--border)] pt-5 text-sm">
        {links.map(({ href, icon: Icon, label }) => (
          <li key={href}>
            <Link href={href} className="flex items-center gap-2 text-[var(--text)] hover:text-[var(--accent)]">
              <Icon className="size-4 text-[var(--accent)]" aria-hidden /> {label}
            </Link>
          </li>
        ))}
      </ul>
    </aside>
  );
}

function SignedOut({ error }) {
  return (
    <section className="container-page py-16 md:py-24">
      <div className="mx-auto max-w-xl rounded-[var(--radius-lg)] bg-[var(--surface)] p-8 text-center shadow-card md:p-10">
        <User className="mx-auto size-10 text-[var(--accent)]" aria-hidden />
        <h1 className="mt-4 font-display text-3xl text-[var(--text)] md:text-4xl">My account</h1>
        <p className="mt-3 text-[var(--text-muted)]">
          Sign in to see your orders, track deliveries and get help. Use the email you ordered with, or
          continue with Google.
        </p>
        {error && (
          <p role="alert" className="mt-4 rounded-md bg-amber-50 px-4 py-2 text-sm text-amber-800">
            {error}
          </p>
        )}
        <a
          href="/account/login"
          className="mt-6 inline-flex rounded-[var(--radius-pill)] bg-cobalt px-6 py-3 font-display font-semibold text-cream hover:bg-cobalt-800"
        >
          Sign in
        </a>
        <p className="mt-6 text-sm text-[var(--text-muted)]">
          Need help without signing in?{' '}
          <Link href="/contact" className="text-[var(--accent)] underline">
            Contact us
          </Link>
        </p>
      </div>
    </section>
  );
}
