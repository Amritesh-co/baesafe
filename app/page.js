import { QUALITY_TESTS, brandImages } from '@/data/products';
import Hero from '@/components/home/Hero';
import CategoryCircles from '@/components/home/CategoryCircles';
import TrustStrip from '@/components/home/TrustStrip';
import ReviewsMarquee from '@/components/home/ReviewsMarquee';
import { REVIEWS } from '@/data/reviews';
import LineRail from '@/components/home/LineRail';
import QueensCarry from '@/components/home/QueensCarry';
import QualityCheck from '@/components/home/QualityCheck';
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
      <QueensCarry />
      <QualityCheck tests={QUALITY_TESTS} image={brandImages.quality} />
      <DisposalBag image={brandImages.disposal} />
      <DiscreetTeaser image={brandImages.discreetPromise} />
    </>
  );
}
