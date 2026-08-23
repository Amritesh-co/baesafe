const LABELS = {
  thickness_mm: 'Thickness',
  length_min_mm: 'Minimum length',
  lateralWidth_mm: 'Lateral width',
  material: 'Material',
  lubricant: 'Lubricant',
  active: 'Active ingredient',
};

const FORMAT = {
  thickness_mm: (v) => `${v} mm`,
  length_min_mm: (v) => `${v} mm`,
};

export default function SpecTable({ specs, ultraThin }) {
  const entries = Object.entries(specs || {}).filter(([key, value]) => {
    if (value === null || value === undefined || value === '') return false;
    if (key === 'thickness_mm' && !ultraThin) return false;
    return true;
  });

  if (!entries.length) return null;

  return (
    <div>
      <h2 className="font-display text-2xl text-[var(--text)] md:text-3xl">
        Specifications
      </h2>
      <div className="mt-4 overflow-x-auto rounded-[var(--radius-lg)] border border-[var(--border)]">
        <table className="w-full min-w-[18rem] text-left text-sm md:text-base">
          <tbody>
            {entries.map(([key, value], i) => (
              <tr
                key={key}
                className={
                  i % 2
                    ? 'bg-[var(--bg-subtle)]'
                    : 'bg-[var(--surface)]'
                }
              >
                <th
                  scope="row"
                  className="px-4 py-3 font-medium text-[var(--text-muted)] md:px-6 md:py-4"
                >
                  {LABELS[key] || key}
                </th>
                <td className="px-4 py-3 text-[var(--text)] md:px-6 md:py-4">
                  {FORMAT[key] ? FORMAT[key](value) : value}
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  );
}
