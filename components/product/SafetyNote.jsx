export default function SafetyNote({ note }) {
  if (!note) return null;

  return (
    <div className="rounded-[var(--radius-lg)] border border-[var(--line)]/30 bg-[var(--line-wash)] p-4 md:p-6">
      <h2 className="font-display text-lg text-[var(--line-ink)] md:text-xl">
        Care note
      </h2>
      <p className="mt-2 text-sm leading-relaxed text-[var(--line-ink)] md:text-base">
        {note}
      </p>
    </div>
  );
}
