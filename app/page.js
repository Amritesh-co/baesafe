import {
  products,
  bundles,
  BRAND_CLAIMS,
  QUALITY_TESTS,
  brandImages,
} from '@/data/products';
import Hero from '@/components/home/Hero';
import ClaimStrip from '@/components/home/ClaimStrip';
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
  const honeymoonKit = bundles.find((b) => b.handle === 'honeymoon-kit');

  return (
    <>
      <Hero />
      <ClaimStrip claims={BRAND_CLAIMS} />
      <LineRail products={products} featureBundle={honeymoonKit} />
      <QueensCarry />
      <QualityCheck tests={QUALITY_TESTS} image={brandImages.quality} />
      <DisposalBag image={brandImages.disposal} />
      <DiscreetTeaser image={brandImages.discreetPromise} />
    </>
  );
}
