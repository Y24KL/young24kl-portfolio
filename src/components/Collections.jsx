import { useEffect, useMemo, useState } from 'react';
import { AnimatePresence, LayoutGroup, motion, useReducedMotion } from 'framer-motion';
import { ArrowUpRight, Loader2 } from 'lucide-react';
import Photo from './Photo';
import CollectionPlaceholder from './CollectionPlaceholder';
import { Tilt } from './Tilt';
import { EASE, inView, reveal, stagger, useFinePointer } from '../lib/motion';
import { collectionCategories, countLabel, isInPreparation } from '../lib/collections';

// Asymmetric editorial rhythm, repeating every three collections.
const LAYOUT = [
  'md:col-span-7 lg:col-span-6',
  'md:col-span-5 lg:col-span-4 lg:col-start-8 md:mt-48',
  'md:col-span-6 md:col-start-4 lg:col-span-5 lg:col-start-3 md:-mt-10',
];

const pad = (n) => String(n).padStart(2, '0');
const PEEK_MS = 1100;

// While a fine pointer rests on a card, flick through its first frames.
function usePeek(photos, active) {
  const reduce = useReducedMotion();
  const [i, setI] = useState(0);
  const frames = photos.slice(0, 4);
  const running = active && !reduce && frames.length > 1;
  useEffect(() => {
    if (!running) return undefined;
    frames.slice(1).forEach((f) => { const img = new Image(); img.sizes = '45vw'; if (f.srcSet) img.srcset = f.srcSet; img.src = f.src; });
    const t = setInterval(() => setI((n) => (n + 1) % frames.length), PEEK_MS);
    return () => { clearInterval(t); setI(0); };
  }, [running, frames.length]); // eslint-disable-line react-hooks/exhaustive-deps
  return frames[i] || photos[0];
}

const CollectionCard = ({ collection, number, index, onOpen }) => {
  const fine = useFinePointer();
  const [hover, setHover] = useState(false);
  const preparing = isInPreparation(collection);
  const shown = usePeek(collection.photos, hover && fine);
  const cover = hover ? shown : collection.cover;
  const [, second, third] = collection.photos;

  return (
    <Tilt className="group relative" max={5}>
      <a
        href={`/portfolio/${collection.slug}`}
        onClick={(e) => { if (e.metaKey || e.ctrlKey || e.shiftKey || e.button !== 0) return; e.preventDefault(); onOpen(collection.slug); }}
        onPointerEnter={() => setHover(true)}
        onPointerLeave={() => setHover(false)}
        data-cursor={preparing ? 'Preview' : 'View'}
        aria-label={`${collection.title}, ${collection.category || 'collection'}, ${preparing ? 'photographs coming soon' : `${collection.photos.length} photographs`}`}
        className="relative block w-full text-left [transform-style:preserve-3d]"
      >
        <div className="relative aspect-[4/5] [transform-style:preserve-3d]">
          {third && (
            <Photo image={third} alt="" sizes="25vw" className="!absolute inset-0 rounded-[3px] opacity-60 shadow-2xl transition-transform duration-700 ease-[var(--ease-cinema)] [transform:translate3d(3%,-2%,-60px)_rotate(3deg)] group-hover:[transform:translate3d(6%,-3.5%,-90px)_rotate(5deg)]" />
          )}
          {second && (
            <Photo image={second} alt="" sizes="25vw" className="!absolute inset-0 rounded-[3px] opacity-80 shadow-2xl transition-transform duration-700 ease-[var(--ease-cinema)] [transform:translate3d(-2%,-1.5%,-30px)_rotate(-2deg)] group-hover:[transform:translate3d(-4.5%,-3%,-45px)_rotate(-3.5deg)]" />
          )}
          <div className="absolute inset-0 overflow-hidden rounded-[3px] shadow-[0_50px_100px_-30px_rgb(0_0_0/0.95)] ring-1 ring-white/[0.06]">
            {preparing ? (
              <CollectionPlaceholder title={collection.title} index={index} className="h-full w-full transition-transform duration-[1.4s] ease-[var(--ease-cinema)] group-hover:scale-[1.03]" />
            ) : (
              <AnimatePresence initial={false}>
                <motion.div
                  key={cover.id + cover.src}
                  className="absolute inset-0"
                  initial={{ opacity: 0 }}
                  animate={{ opacity: 1 }}
                  exit={{ opacity: 0 }}
                  transition={{ duration: 0.6, ease: EASE }}
                >
                  <Photo
                    image={cover}
                    alt=""
                    sizes="(min-width: 1024px) 45vw, (min-width: 768px) 55vw, 92vw"
                    className="h-full w-full"
                    imgClassName="transition-transform duration-[1.6s] ease-[var(--ease-cinema)] group-hover:scale-[1.05]"
                  />
                </motion.div>
              </AnimatePresence>
            )}
            {!preparing && <div className="pointer-events-none absolute inset-0 bg-[linear-gradient(180deg,transparent_55%,rgb(10_10_10/0.85)_100%)]" />}
            <span className="absolute right-4 top-4 grid h-11 w-11 place-items-center rounded-full bg-bone/90 text-ink opacity-0 transition-all duration-500 group-hover:opacity-100 group-focus-visible:opacity-100 max-md:bg-black/40 max-md:text-bone max-md:opacity-100 max-md:backdrop-blur">
              <ArrowUpRight className="h-5 w-5" />
            </span>
            {hover && fine && collection.photos.length > 1 && (
              <span aria-hidden className="absolute bottom-4 left-4 flex gap-1.5">
                {collection.photos.slice(0, 4).map((p) => (
                  <span key={p.id + p.src} className={`h-[3px] w-5 rounded-full transition-colors duration-300 ${p === shown ? 'bg-gold-light' : 'bg-white/30'}`} />
                ))}
              </span>
            )}
          </div>
        </div>

        <div className="relative mt-6 [transform:translateZ(30px)]">
          <p className="mb-3 flex items-center gap-3 text-[11px] font-semibold uppercase tracking-[0.26em] text-gold-pale">
            <span>{number}</span>
            <span className="h-px w-6 bg-gold-pale/50" />
            <span>{collection.category || 'Collection'}</span>
            <span className="ml-auto tracking-[0.18em] text-dim">{countLabel(collection)}</span>
          </p>
          <h3 className="font-display text-[clamp(1.6rem,2.6vw,2.4rem)] font-semibold leading-[1.05] text-bone transition-colors duration-300 group-hover:text-gold-light">
            {collection.title}
          </h3>
          {collection.description && <p className="mt-3 line-clamp-2 max-w-md text-[15px] leading-relaxed text-mist">{collection.description}</p>}
        </div>
      </a>
    </Tilt>
  );
};

const Collections = ({ collections, status, onOpen }) => {
  const [filter, setFilter] = useState('All');
  const categories = useMemo(() => collectionCategories(collections), [collections]);
  const visible = filter === 'All' ? collections : collections.filter((c) => c.category === filter);
  const numberOf = (c) => pad(collections.indexOf(c) + 1);

  return (
    <section id="portfolio" aria-labelledby="portfolio-title" className="relative py-28 md:py-40">
      <div className="container-x">
        <motion.div variants={stagger(0.1)} {...inView} className="mb-14 grid gap-10 md:mb-20 md:grid-cols-12 md:items-end">
          <div className="md:col-span-8">
            <motion.p variants={reveal} className="eyebrow mb-6">The portfolio</motion.p>
            <motion.h2
              variants={reveal}
              id="portfolio-title"
              className="font-display text-[clamp(2.75rem,6.5vw,6rem)] font-semibold leading-[0.95] tracking-[-0.02em] text-bone"
            >
              Selected <em className="font-medium italic text-gold-light">collections</em>
              <sup className="ml-2 align-top font-sans text-base font-medium tracking-[0.1em] text-dim">({pad(collections.length)})</sup>
            </motion.h2>
          </div>
          <motion.p variants={reveal} className="max-w-sm text-base leading-relaxed text-mist md:col-span-4 md:justify-self-end">
            Portraits, celebrations, ministry and the moments in between. Open a collection to see every frame.
          </motion.p>
        </motion.div>

        {categories.length > 1 && (
          <div className="-mx-5 mb-14 overflow-x-auto px-5 [scrollbar-width:none] md:mx-0 md:mb-20 md:overflow-visible md:px-0 [&::-webkit-scrollbar]:hidden">
            <div role="group" aria-label="Filter collections" className="glass inline-flex gap-1 rounded-full p-1.5">
              {['All', ...categories].map((c) => (
                <button
                  key={c}
                  type="button"
                  onClick={() => setFilter(c)}
                  aria-pressed={filter === c}
                  className={`relative isolate min-h-10 shrink-0 whitespace-nowrap rounded-full px-4 text-[11px] font-semibold uppercase tracking-[0.18em] transition-colors md:px-5 ${
                    filter === c ? 'text-ink' : 'text-mist hover:text-bone'
                  }`}
                >
                  {filter === c && (
                    <motion.span layoutId="portfolio-filter" className="absolute inset-0 -z-10 rounded-full bg-gold-light" transition={{ type: 'spring', stiffness: 400, damping: 34 }} />
                  )}
                  {c}
                </button>
              ))}
            </div>
          </div>
        )}

        <LayoutGroup>
          <motion.ul layout className="grid grid-cols-1 gap-x-10 gap-y-20 md:grid-cols-12 md:gap-y-28">
            <AnimatePresence mode="popLayout">
              {visible.map((collection, i) => (
                <motion.li
                  key={collection.key || collection.slug}
                  layout
                  initial={{ opacity: 0, y: 50 }}
                  whileInView={{ opacity: 1, y: 0 }}
                  exit={{ opacity: 0, scale: 0.96, transition: { duration: 0.25 } }}
                  viewport={{ once: true, margin: '0px 0px -10% 0px' }}
                  transition={{ duration: 1, ease: EASE }}
                  className={LAYOUT[i % LAYOUT.length]}
                >
                  <CollectionCard collection={collection} number={numberOf(collection)} index={collections.indexOf(collection)} onOpen={onOpen} />
                </motion.li>
              ))}
            </AnimatePresence>
          </motion.ul>
        </LayoutGroup>

        <div className="mt-20 min-h-6 text-center text-sm text-dim" aria-live="polite">
          {status === 'loading' && (
            <span className="inline-flex items-center gap-2"><Loader2 className="h-4 w-4 animate-spin" /> Loading the latest collections…</span>
          )}
          {status === 'error' && <span>Some recent collections couldn’t be loaded. Refresh the page to try again.</span>}
        </div>
      </div>
    </section>
  );
};

export default Collections;
