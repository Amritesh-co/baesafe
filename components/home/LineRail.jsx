import Reveal, { RevealGroup, RevealItem } from '@/components/ui/Reveal';
import CategoryPicker from '@/components/home/CategoryPicker';
import ProductCard from '@/components/product/ProductCard';
import { categories } from '@/data/categories';
import { getCategoryItems } from '@/lib/shopify/catalogue';

// Only the categories that have stock today.
const SHOWN = ['best-sellers', 'condoms', 'kits', 'combos'];

/**
 * Category cards with the chosen category's products listed right below,
 * so customers pick a product without leaving the home page.
 *
 * Product grids are rendered here on the server (with live Shopify prices)
 * and handed to the client picker as ready-made panels.
 */
export default async function LineRail() {
  const shown = categories.filter((c) => SHOWN.includes(c.slug));

  const tabs = await Promise.all(
    shown.map(async (category) => {
      const items = await getCategoryItems(category);
      return {
        slug: category.slug,
        label: category.label,
        blurb: category.blurb,
        image: category.image,
        alt: category.alt,
        wash: category.wash,
        panel: (
          <RevealGroup
            className="grid grid-cols-1 gap-6 sm:grid-cols-2 lg:grid-cols-3"
            stagger={0.08}
            amount={0.1}
          >
            {items.map((item) => (
              <RevealItem key={item.id}>
                <ProductCard item={item} />
              </RevealItem>
            ))}
          </RevealGroup>
        ),
      };
    }),
  );

  return (
    <section className="bg-[var(--bg)] py-16 md:py-24">
      <div className="container-page">
        <Reveal>
          <h2 className="text-3xl text-[var(--text)] md:text-4xl">Shop by category</h2>
          {/* Newly written supporting line — needs brand sign-off before launch. */}
          <p className="mt-3 max-w-2xl text-[var(--text-muted)]">
            Pick what you're in the mood for. Everything ships in the same discreet box.
          </p>
        </Reveal>

        <CategoryPicker tabs={tabs} />
      </div>
    </section>
  );
}
