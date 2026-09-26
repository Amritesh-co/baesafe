import { Dices, Droplet, Sparkles, VenetianMask } from 'lucide-react';

/** Icons for categories that have no photography yet, keyed by name. */
const ICONS = { Dices, Droplet, Sparkles, VenetianMask };

export default function CategoryIcon({ name, className }) {
  const Icon = ICONS[name];
  return Icon ? <Icon className={className} strokeWidth={1.5} aria-hidden /> : null;
}
