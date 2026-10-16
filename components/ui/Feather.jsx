import Image from 'next/image';
import clsx from 'clsx';

/**
 * The Ultrathin feather, the floating motif for that line. Four
 * transparent cut-outs in /public/images/feathers, cropped tight.
 *
 * Source: pngwing.com, licensed for non-commercial use only. Replace with
 * owned or commercially licensed artwork before launch.
 */
export const FEATHERS = [
  { src: '/images/feathers/feather-1.webp', w: 471, h: 285 }, // fluffy, sideways
  { src: '/images/feathers/feather-2.webp', w: 199, h: 480 }, // upright, blue-grey
  { src: '/images/feathers/feather-3.webp', w: 480, h: 405 }, // wispy
  { src: '/images/feathers/feather-4.webp', w: 128, h: 480 }, // tall quill
];

/** One decorative feather, `size` px on its longest side. */
export default function Feather({ variant = 0, size = 80, className, style }) {
  const f = FEATHERS[variant % FEATHERS.length];
  const scale = size / Math.max(f.w, f.h);

  return (
    <Image
      src={f.src}
      alt=""
      aria-hidden
      width={Math.round(f.w * scale)}
      height={Math.round(f.h * scale)}
      className={clsx('pointer-events-none select-none drop-shadow-[0_6px_10px_rgb(59_82_196/0.28)]', className)}
      style={style}
      draggable={false}
    />
  );
}
