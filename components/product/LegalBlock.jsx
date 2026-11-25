import { company } from '@/data/products';

/** Shopify-only variants may have no pack count; they carry a label instead. */
const packLabel = (variant) =>
  variant.count ? `Pack of ${variant.count}` : variant.label;

export default function LegalBlock({ item }) {
  const isBundle = item.type === 'bundle';

  const quantities = isBundle
    ? [
        `${item.condomCount} condoms`,
        ...item.contents
          .filter((line) => line.productId === null)
          .map((line) => line.label),
      ]
    : item.variants.map(packLabel);

  const mrps = isBundle
    ? `₹${item.mrp}`
    : item.variants
        .map((variant) => `${packLabel(variant)}: ₹${variant.mrp}`)
        .join(' · ');

  return (
    <div className="rounded-[var(--radius-lg)] border border-[var(--border)] bg-[var(--bg-subtle)] p-5 md:p-8">
      <h2 className="font-display text-xl text-[var(--text)] md:text-2xl">
        Legal Metrology & Product Information
      </h2>

      <dl className="mt-5 grid gap-4 text-sm md:text-base">
        <div className="grid gap-1 sm:grid-cols-[160px_1fr]">
          <dt className="text-[var(--text-muted)]">Net quantity</dt>
          <dd className="text-[var(--text)]">{quantities.join(isBundle ? ' · ' : ' / ')}</dd>
        </div>

        <div className="grid gap-1 sm:grid-cols-[160px_1fr]">
          <dt className="text-[var(--text-muted)]">MRP</dt>
          <dd className="text-[var(--text)]">
            {mrps} — inclusive of all taxes
          </dd>
        </div>

        <div className="grid gap-1 sm:grid-cols-[160px_1fr]">
          <dt className="text-[var(--text-muted)]">Manufacturer</dt>
          <dd className="text-[var(--text)]">{company.manufacturer}</dd>
        </div>

        <div className="grid gap-1 sm:grid-cols-[160px_1fr]">
          <dt className="text-[var(--text-muted)]">Packer</dt>
          <dd className="text-[var(--text)]">
            {company.legalName}, {company.address}
          </dd>
        </div>

        <div className="grid gap-1 sm:grid-cols-[160px_1fr]">
          <dt className="text-[var(--text-muted)]">Country of origin</dt>
          <dd className="text-[var(--text)]">{company.countryOfOrigin}</dd>
        </div>

        <div className="grid gap-1 sm:grid-cols-[160px_1fr]">
          <dt className="text-[var(--text-muted)]">Consumer care</dt>
          <dd className="text-[var(--text)]">
            <a
              href={`mailto:${company.email}`}
              className="underline underline-offset-2 hover:text-[var(--line)]"
            >
              {company.email}
            </a>
            {company.phones.map((phone, i) => (
              <span key={phone}>
                {i === 0 ? ' · ' : ', '}
                <a
                  href={`tel:+91${phone}`}
                  className="underline underline-offset-2 hover:text-[var(--line)]"
                >
                  +91 {phone}
                </a>
              </span>
            ))}
          </dd>
        </div>
      </dl>

      {/* BLOCKED: CDSCO medical-device licence number is null and must not be rendered */}
      {/* BLOCKED: GSTIN is null and must not be rendered */}
      {/* BLOCKED: CIN is null and must not be rendered */}
      {/* BLOCKED: Grievance officer name/email/phone is null and must not be rendered */}
    </div>
  );
}
