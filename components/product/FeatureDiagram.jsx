import Image from 'next/image';
import Reveal from '@/components/ui/Reveal';

export default function FeatureDiagram({ item }) {
  const src = item.images.diagram || item.images.callouts;
  if (!src) return null;

  const callouts = [
    item.specs?.thickness_mm &&
      item.ultraThin && {
        label: 'Thickness',
        value: `${item.specs.thickness_mm} mm`,
      },
    item.specs?.length_min_mm && {
      label: 'Minimum length',
      value: `${item.specs.length_min_mm} mm`,
    },
    item.specs?.lateralWidth_mm && {
      label: 'Lateral width',
      value: item.specs.lateralWidth_mm,
    },
    item.specs?.active && {
      label: 'Active ingredient',
      value: item.specs.active,
    },
  ].filter(Boolean);

  return (
    <Reveal>
      <div className="grid items-center gap-8 lg:grid-cols-2 lg:gap-14">
        <div className="relative aspect-square w-full overflow-hidden rounded-[var(--radius-xl)] bg-[var(--bg-subtle)] shadow-card">
          <Image
            src={src}
            alt={`${item.name} diagram`}
            fill
            sizes="(min-width: 1024px) 50vw, 100vw"
            className="object-contain"
          />
        </div>

        <div className="space-y-5">
          <h2 className="font-display text-2xl text-[var(--text)] md:text-3xl">
            The numbers that matter
          </h2>
          <p className="text-base text-[var(--text-muted)]">
            No marketing fluff. These are the published specs for {item.name}.
          </p>

          {callouts.length > 0 && (
            <dl className="grid gap-3">
              {callouts.map((c) => (
                <div
                  key={c.label}
                  className="flex items-baseline justify-between gap-4 rounded-[var(--radius-md)] bg-[var(--bg-subtle)] p-4"
                >
                  <dt className="text-sm text-[var(--text-muted)]">{c.label}</dt>
                  <dd className="font-display text-right text-lg text-[var(--text)]">
                    {c.value}
                  </dd>
                </div>
              ))}
            </dl>
          )}
        </div>
      </div>
    </Reveal>
  );
}
