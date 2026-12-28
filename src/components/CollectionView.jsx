import { useRef, useState } from 'react';
import { AnimatePresence, motion, useReducedMotion, useScroll, useTransform } from 'framer-motion';
import { ArrowLeft, ArrowRight, Maximize2 } from 'lucide-react';
import Photo from './Photo';
import Lightbox from './Lightbox';
import CollectionPlaceholder from './CollectionPlaceholder';
import { EASE, reveal, stagger } from '../lib/motion';
import { useModal } from '../lib/useModal';
import { useEnquiry } from '../lib/enquiryContext';
import { countLabel, isInPreparation } from '../lib/collections';

// Aspect ratio for a frame in the masonry: the photo's own shape when known.
const ratioOf = (p) => {
  if (p.layoutSize === 'tall') return '2 / 3';
  if (p.width && p.height) return `${p.width} / ${p.height}`;
  return p.layoutSize === 'wide' ? '16 / 9' : '4 / 5';
};

// Shapes for the labelled placeholder frames shown while a collection is in preparation.
const PLACEHOLDER_FRAMES = ['4 / 5', '3 / 2', '2 / 3', '1 / 1', '4 / 5', '3 / 2'];

const CollectionView = ({ collection, next, onClose, onOpen }) => {
  const ref = useModal(true, onClose);
  const scroller = useRef(null);
  const reduce = useReducedMotion();
  const { openEnquiry } = useEnquiry();
  const [viewing, setViewing] = useState(null);
  const { photos } = collection;
  const preparing = isInPreparation(collection);

  const { scrollY } = useScroll({ container: scroller });
  const coverY = useTransform(scrollY, [0, 700], reduce ? [0, 0] : [0, 160]);
  const coverFade = useTransform(scrollY, [0, 600], [1, 0.35]);

  return (
    <motion.div
      ref={ref}
      role="dialog"
      aria-modal="true"
      aria-labelledby="collection-title"
      initial={{ clipPath: 'inset(100% 0 0 0)' }}
      animate={{ clipPath: 'inset(0% 0 0 0)' }}
      exit={{ opacity: 0, transition: { duration: 0.35 } }}
      transition={{ duration: 0.9, ease: [0.65, 0, 0.35, 1] }}
      className="fixed inset-0 z-[80] bg-ink"
    >
      <div ref={scroller} className="h-full overflow-y-auto overscroll-contain">
        <div className="sticky top-0 z-20 border-b border-white/[0.06] bg-ink/70 backdrop-blur-xl" style={{ paddingTop: 'env(safe-area-inset-top)' }}>
          <div className="container-x flex h-16 items-center justify-between gap-4">
            <button
              type="button"
              onClick={onClose}
              data-autofocus
              className="group -ml-2 inline-flex min-h-11 items-center gap-2 whitespace-nowrap rounded-full px-2 text-[12px] font-semibold uppercase tracking-[0.2em] text-mist hover:text-bone"
            >
              <ArrowLeft className="h-4 w-4 transition-transform group-hover:-translate-x-1" />
              All collections
            </button>
            <p className="hidden min-w-0 truncate text-[11px] font-semibold uppercase tracking-[0.26em] text-dim md:block">{collection.title}</p>
            {preparing ? (
              <span className="text-[11px] font-semibold uppercase tracking-[0.2em] text-gold-pale">In preparation</span>
            ) : (
              <button type="button" onClick={() => setViewing(0)} className="btn btn-ghost !min-h-10 !px-4 text-[11px]">
                <Maximize2 className="h-3.5 w-3.5" /> <span><span className="max-sm:hidden">View </span>full screen</span>
              </button>
            )}
          </div>
        </div>

        {/* Cinematic opening: the cover, full bleed, with the title set over it. */}
        <header className="relative isolate flex min-h-[68svh] items-end overflow-hidden md:min-h-[78svh]">
          <motion.div aria-hidden className="absolute inset-0 -z-20" style={{ y: coverY, opacity: coverFade }}>
            {preparing ? (
              <CollectionPlaceholder title={collection.title} compact label="Cover photograph coming soon" className="h-full w-full" />
            ) : (
              <motion.div className="h-full w-full" initial={{ scale: 1.12 }} animate={{ scale: 1 }} transition={{ duration: 2, ease: EASE }}>
                <Photo image={collection.cover} alt="" priority sizes="100vw" className="h-full w-full" />
              </motion.div>
            )}
          </motion.div>
          <div aria-hidden className="absolute inset-0 -z-10 bg-[linear-gradient(180deg,rgb(10_10_10/0.35)_0%,transparent_35%,rgb(10_10_10/0.85)_80%,#0a0a0a_100%)]" />

          <motion.div variants={stagger(0.1, 0.35)} initial="hidden" animate="visible" className="container-x w-full pb-12 md:pb-16">
            <motion.p variants={reveal} className="eyebrow mb-6">{collection.category || 'Collection'}</motion.p>
            <motion.h2
              variants={reveal}
              id="collection-title"
              className="max-w-5xl font-display text-[clamp(2.75rem,8vw,7.5rem)] font-semibold leading-[0.92] tracking-[-0.03em] text-bone"
            >
              {collection.title}
            </motion.h2>
          </motion.div>
        </header>

        <div className="container-x">
          <div className="flex flex-col gap-8 border-y border-white/[0.08] py-8 md:flex-row md:items-start md:justify-between md:py-10">
            {collection.description ? (
              <p className="max-w-2xl whitespace-pre-line font-display text-xl leading-relaxed text-bone/90 md:text-2xl">{collection.description}</p>
            ) : <span />}
            <dl className="flex shrink-0 gap-10 text-sm">
              <div>
                <dt className="text-[11px] uppercase tracking-[0.24em] text-dim">Photographs</dt>
                <dd className="mt-1 font-display text-3xl text-bone">{preparing ? 'Soon' : photos.length}</dd>
              </div>
              {collection.category && (
                <div>
                  <dt className="text-[11px] uppercase tracking-[0.24em] text-dim">Category</dt>
                  <dd className="mt-2 text-base text-bone">{collection.category}</dd>
                </div>
              )}
            </dl>
          </div>

          {preparing && (
            <p className="mt-10 max-w-xl text-mist">
              This collection is being prepared. The photographs will appear here soon. The frames below are placeholders showing the layout, not portfolio work.
            </p>
          )}

          {/* Masonry: CSS columns keep each photograph in its own proportions. */}
          <motion.ul
            variants={stagger(0.05, 0.15)}
            initial="hidden"
            animate="visible"
            className="mt-10 columns-2 gap-3 pb-8 md:mt-14 md:gap-6 lg:columns-3 [&>li]:mb-3 md:[&>li]:mb-6"
            aria-label={`Photographs in ${collection.title}`}
          >
            {preparing
              ? PLACEHOLDER_FRAMES.map((ratio, i) => (
                  <motion.li key={i} variants={reveal} className="break-inside-avoid">
                    <CollectionPlaceholder title={collection.title} index={i} compact label={`Placeholder ${String(i + 1).padStart(2, '0')}`} className="w-full rounded-[3px]" style={{ aspectRatio: ratio }} />
                  </motion.li>
                ))
              : photos.map((p, i) => (
                  <motion.li key={p.id + i} variants={reveal} className={`break-inside-avoid ${p.layoutSize === 'wide' ? '[column-span:all]' : ''}`}>
                    <figure>
                      <button
                        type="button"
                        onClick={() => setViewing(i)}
                        data-cursor="View"
                        aria-label={`Open photograph ${i + 1} of ${photos.length}${p.caption ? `: ${p.caption}` : ''}`}
                        className="group relative block w-full overflow-hidden rounded-[3px]"
                        style={{ aspectRatio: ratioOf(p) }}
                      >
                        <Photo
                          image={p}
                          alt={p.alt || ''}
                          sizes={p.layoutSize === 'wide' ? '95vw' : '(min-width: 1024px) 31vw, 48vw'}
                          className="h-full w-full"
                          imgClassName="transition-[transform,filter] duration-[1.2s] ease-[var(--ease-cinema)] group-hover:scale-[1.04]"
                        />
                        <span className="pointer-events-none absolute inset-0 bg-black/0 transition-colors duration-500 group-hover:bg-black/15" />
                        <span className="pointer-events-none absolute left-3 top-3 rounded-full bg-black/50 px-2.5 py-1 text-[10px] font-semibold tracking-[0.2em] text-bone/80 opacity-0 backdrop-blur transition-opacity group-hover:opacity-100 group-focus-visible:opacity-100">
                          {String(i + 1).padStart(2, '0')}
                        </span>
                      </button>
                      {p.caption && <figcaption className="mt-2.5 text-[13px] leading-snug text-dim">{p.caption}</figcaption>}
                    </figure>
                  </motion.li>
                ))}
          </motion.ul>

          {/* Close the loop: book, or keep browsing. */}
          <div className="grid gap-6 border-t border-white/[0.08] py-14 md:grid-cols-2 md:py-20">
            <div>
              <p className="eyebrow mb-4">Like what you see?</p>
              <p className="font-display text-3xl leading-tight text-bone md:text-4xl">Let’s create your own collection.</p>
              <button type="button" onClick={() => openEnquiry(collection.service || undefined)} className="btn btn-gold group mt-7">
                Book a session like this <ArrowRight className="h-4 w-4 transition-transform group-hover:translate-x-1" />
              </button>
            </div>
            {next && (
              <a
                href={`/portfolio/${next.slug}`}
                onClick={(e) => { if (e.metaKey || e.ctrlKey || e.shiftKey) return; e.preventDefault(); onOpen(next.slug, true); }}
                className="group flex flex-col justify-between rounded-[3px] border border-white/[0.08] p-6 transition-colors hover:border-gold-pale/50 md:p-8"
              >
                <span className="text-[11px] font-semibold uppercase tracking-[0.26em] text-dim">Next collection · {countLabel(next)}</span>
                <span className="mt-6 flex items-end justify-between gap-4">
                  <span className="font-display text-3xl font-semibold leading-tight text-bone transition-colors group-hover:text-gold-light md:text-4xl">{next.title}</span>
                  <ArrowRight className="h-6 w-6 shrink-0 text-gold-pale transition-transform duration-500 group-hover:translate-x-2" />
                </span>
              </a>
            )}
          </div>
        </div>
      </div>

      <AnimatePresence>
        {viewing !== null && (
          <Lightbox title={collection.title} items={photos} startIndex={viewing} onClose={() => setViewing(null)} />
        )}
      </AnimatePresence>
    </motion.div>
  );
};

export default CollectionView;
