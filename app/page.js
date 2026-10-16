import { brandImages } from '@/data/products';
import Hero from '@/components/home/Hero';
import CategoryCircles from '@/components/home/CategoryCircles';
import TrustStrip from '@/components/home/TrustStrip';
import ReviewsMarquee from '@/components/home/ReviewsMarquee';
import { REVIEWS } from '@/data/reviews';
import LineRail from '@/components/home/LineRail';
import VideoShowcase from '@/components/home/VideoShowcase';
import MatchQuiz from '@/components/home/MatchQuiz';
import QualityVideos from '@/components/home/QualityVideos';
import { VIDEO_REVIEWS, BRAND_VIDEOS, QUALITY_VIDEOS } from '@/data/videos';
import FoundersNote from '@/components/home/FoundersNote';
import DisposalBag from '@/components/home/DisposalBag';
import DiscreetTeaser from '@/components/home/DiscreetTeaser';

export const metadata = {
  title: 'Baesafe — Be Safe With Baesafe',
  description:
    'Ultra-thin, flavoured and delay condoms designed for couples who carry their own confidence. Easy-peel packaging, a hygienic disposal bag in every pack, and 100% discreet delivery across India.',
};

export default function HomePage() {
  return (
    <>
      <CategoryCircles />
      <Hero />
      <TrustStrip />
      <ReviewsMarquee reviews={REVIEWS} />
      <LineRail />
      <VideoShowcase reviews={VIDEO_REVIEWS} brandVideos={BRAND_VIDEOS} />
      <MatchQuiz />
      <QualityVideos videos={QUALITY_VIDEOS} />
      <FoundersNote />
      <DisposalBag image={brandImages.disposal} />
      <DiscreetTeaser image={brandImages.discreetPromise} />
    </>
  );
}
