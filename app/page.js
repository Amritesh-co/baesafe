import { brandImages, products as localProducts, bundles as localBundles } from '@/data/products';
import { getCatalogue } from '@/lib/shopify/catalogue';
import { productListSchema } from '@/lib/schema';
import { jsonLd } from '@/lib/format';
import Hero from '@/components/home/Hero';
import CategoryCircles from '@/components/home/CategoryCircles';
import TrustStrip from '@/components/home/TrustStrip';
import ReviewsMarquee from '@/components/home/ReviewsMarquee';
import LineRail from '@/components/home/LineRail';
import VideoShowcase from '@/components/home/VideoShowcase';
import MatchQuiz from '@/components/home/MatchQuiz';
import QualityVideos from '@/components/home/QualityVideos';
import FoundersNote from '@/components/home/FoundersNote';
import DisposalBag from '@/components/home/DisposalBag';
import DiscreetTeaser from '@/components/home/DiscreetTeaser';
import {
  getHeroBanners,
  getReviews,
  getHomeVideos,
  getFoundersNote,
} from '@/lib/shopify/content';

export const metadata = {
  alternates: { canonical: '/' },
  title: 'Baesafe — Be Safe With Baesafe',
  description:
    'Ultra-thin, flavoured and delay condoms designed for couples who carry their own confidence. Easy-peel packaging, a hygienic disposal bag in every pack, and 100% discreet delivery across India.',
};

// Banners, reviews, videos and the founders note are edited in Shopify
// (metaobjects); each getter falls back to the local data/*.js values.
export default async function HomePage() {
  const [heroSlides, reviews, videos, founders, catalogue] = await Promise.all([
    getHeroBanners(),
    getReviews(),
    getHomeVideos(),
    getFoundersNote(),
    getCatalogue().catch(() => ({ products: localProducts, bundles: localBundles })),
  ]);
  const allProducts = [...catalogue.products, ...catalogue.bundles];

  return (
    <>
      {/* Every product with its packs and INR prices, readable without JS. */}
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{
          __html: jsonLd(productListSchema(allProducts, 'Baesafe condoms and kits')),
        }}
      />
      <CategoryCircles />
      <Hero slides={heroSlides} />
      <TrustStrip />
      <ReviewsMarquee reviews={reviews} />
      <LineRail />
      <VideoShowcase reviews={videos.reviews} brandVideos={videos.brandVideos} />
      <MatchQuiz />
      <QualityVideos videos={videos.qualityVideos} />
      <FoundersNote founders={founders} />
      <DisposalBag image={brandImages.disposal} />
      <DiscreetTeaser image={brandImages.discreetPromise} />
    </>
  );
}
