import Image from 'next/image';
import Link from 'next/link';
import clsx from 'clsx';
import CategoryIcon from '@/components/home/CategoryIcon';
import { categories } from '@/data/categories';

/**
 * Round category shortcuts that sit between the header and the hero.
 * Scrolls sideways on small screens, spread edge to edge once everything fits.
 * The circles rise in one after another on first paint.
 */
export default function CategoryCircles() {
  return (
    <nav aria-label="Categories" className="bg-white">
      <ul className="container-page flex gap-4 overflow-x-auto py-5 [scrollbar-width:none] md:justify-between md:gap-8 [&::-webkit-scrollbar]:hidden">
        {categories.map((c, i) => (
          <li key={c.slug} className="enter shrink-0" style={{ '--i': i, '--enter-delay': '120ms' }}>
            <Link
              href={`/category/${c.slug}`}
              className="group flex w-20 flex-col items-center gap-2 focus-visible:outline-none md:w-28"
            >
              <span
                className={clsx(
                  'relative flex size-20 items-center justify-center overflow-hidden rounded-full border border-[#e6d9c8] md:size-28',
                  'transition-[transform,box-shadow] duration-300 ease-[var(--ease-out-soft)] group-hover:-translate-y-0.5 group-hover:shadow-card-hover',
                  'group-focus-visible:ring-2 group-focus-visible:ring-[var(--accent)] group-focus-visible:ring-offset-2',
                  c.wash
                )}
              >
                {c.image ? (
                  <Image
                    src={c.image}
                    alt=""
                    fill
                    sizes="(min-width: 768px) 112px, 80px"
                    className="object-cover transition-transform duration-300 ease-[var(--ease-out-soft)] group-hover:scale-105"
                  />
                ) : (
                  <CategoryIcon
                    name={c.icon}
                    className="size-8 text-midnight/70 md:size-10"
                  />
                )}
              </span>
              <span className="text-center text-sm font-medium text-midnight group-hover:text-cobalt md:text-base">
                {c.label}
              </span>
            </Link>
          </li>
        ))}
      </ul>
    </nav>
  );
}
