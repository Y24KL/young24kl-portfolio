import { Aperture } from 'lucide-react';

// Stand-in for a collection's cover (or a frame) until real photographs are
// added. Deliberately looks like an empty viewfinder with a label, so it can
// never be mistaken for portfolio work.
const corners = ['left-4 top-4 border-l border-t', 'right-4 top-4 border-r border-t', 'left-4 bottom-4 border-b border-l', 'right-4 bottom-4 border-b border-r'];

const CollectionPlaceholder = ({ title, index = 0, label = 'Photographs coming soon', compact = false, className = '', style }) => (
  <div
    role="img"
    aria-label={`Placeholder for ${title}: ${label.toLowerCase()}`}
    className={`placeholder-plate relative flex flex-col items-center justify-center overflow-hidden text-center ${className}`}
    style={{ ...style, '--ph-x': `${[25, 75, 40, 65][index % 4]}%`, '--ph-y': `${[20, 30, 80, 15][index % 4]}%` }}
  >
    {corners.map((c) => <span key={c} aria-hidden className={`absolute h-6 w-6 border-gold-pale/50 ${c}`} />)}
    <span aria-hidden className="absolute left-1/2 top-1/2 h-8 w-px -translate-x-1/2 -translate-y-1/2 bg-white/15" />
    <span aria-hidden className="absolute left-1/2 top-1/2 h-px w-8 -translate-x-1/2 -translate-y-1/2 bg-white/15" />
    {!compact && (
      <span aria-hidden className="relative max-w-[85%] font-display text-[clamp(1.5rem,3vw,2.5rem)] font-semibold leading-[1.05] tracking-[-0.01em] text-bone/[0.14]">
        {title}
      </span>
    )}
    <span aria-hidden className={`relative inline-flex items-center gap-2 rounded-full border border-white/10 bg-black/40 px-3 py-1.5 text-[10px] font-semibold uppercase tracking-[0.22em] text-mist backdrop-blur ${compact ? '' : 'mt-5'}`}>
      <Aperture className="h-3.5 w-3.5 text-gold-pale" /> {label}
    </span>
  </div>
);

export default CollectionPlaceholder;
