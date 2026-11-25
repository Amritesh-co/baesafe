import { brandImages } from '@/data/products';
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
  title: 'Baesafe — Be Safe With Baesafe',
  description:
    'Ultra-thin, flavoured and delay condoms designed for couples who carry their own confidence. Easy-peel packaging, a hygienic disposal bag in every pack, and 100% discreet delivery across India.',
};

// Banners, reviews, videos and the founders note are edited in Shopify
// (metaobjects); each getter falls back to the local data/*.js values.
export default async function HomePage() {
  const [heroSlides, reviews, videos, founders] = await Promise.all([
    getHeroBanners(),
    getReviews(),
    getHomeVideos(),
    getFoundersNote(),
  ]);

  return (
    <>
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
