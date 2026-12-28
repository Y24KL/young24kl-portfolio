import { useState } from 'react';
import { AnimatePresence, motion } from 'framer-motion';
import { ArrowRight } from 'lucide-react';
import Photo from './Photo';
import { EASE, inView, reveal, stagger, useFinePointer } from '../lib/motion';
import { useEnquiry } from '../lib/enquiryContext';
import { services } from '../data/content';

// Photograph for services the bundled portfolio shows; otherwise a typographic
// panel (never a photo of a different kind of work).
const Visual = ({ service, className = '' }) =>
  service.image ? (
    <Photo image={service.image} alt="" sizes="(min-width: 1024px) 34vw, 92vw" className={className} />
  ) : (
    <div className={`placeholder-plate flex flex-col justify-between p-8 ${className}`} style={{ '--ph-x': '70%', '--ph-y': '25%' }}>
      <span className="font-display text-[7rem] font-semibold leading-none text-gold/20">{service.num}</span>
      <span>
        <span className="block font-display text-3xl font-medium leading-tight text-bone/80">{service.title}</span>
        <span className="mt-4 block space-y-1.5 text-sm text-mist">
          {service.items.map((item) => <span key={item} className="block">{item}</span>)}
        </span>
      </span>
    </div>
  );

// Editorial index of services. On desktop, hovering or focusing a row changes
// the sticky frame; on touch each row with a photograph carries its own.
const Services = () => {
  const fine = useFinePointer();
  const { openEnquiry } = useEnquiry();
  const [active, setActive] = useState(0);

  return (
    <section id="services" aria-labelledby="services-title" className="relative border-y border-white/[0.06] bg-ink-2 py-28 md:py-40">
      <div className="container-x">
        <motion.div variants={stagger(0.1)} {...inView} className="mb-16 grid gap-8 md:mb-24 md:grid-cols-12 md:items-end">
          <div className="md:col-span-8">
            <motion.p variants={reveal} className="eyebrow mb-6">Photography services</motion.p>
            <motion.h2
              variants={reveal}
              id="services-title"
              className="font-display text-[clamp(2.5rem,5.5vw,5rem)] font-semibold leading-[1] tracking-[-0.02em] text-bone"
            >
              Every session, <em className="font-medium italic text-gold-light">considered.</em>
            </motion.h2>
          </div>
          <motion.p variants={reveal} className="max-w-sm text-base leading-relaxed text-mist md:col-span-4 md:justify-self-end">
            Six ways to work together. Each begins with a conversation about what the photographs are for.
          </motion.p>
        </motion.div>

        <div className="grid gap-12 lg:grid-cols-12">
          <motion.ol variants={stagger(0.08)} {...inView} className="lg:col-span-7">
            {services.map((s, i) => {
              const on = !fine || active === i;
              return (
                <motion.li key={s.id} variants={reveal}>
                  <div
                    onPointerEnter={() => fine && setActive(i)}
                    onFocus={() => setActive(i)}
                    className="group grid grid-cols-[auto_1fr] gap-x-5 border-t border-white/[0.08] py-9 last:border-b md:gap-x-10 md:py-11"
                  >
                    <span className={`pt-2 text-xs font-semibold tracking-[0.24em] transition-colors duration-500 ${on ? 'text-gold-pale' : 'text-dim'}`}>{s.num}</span>
                    <div>
                      <h3
                        className={`font-display text-[clamp(1.75rem,3.2vw,3rem)] font-medium leading-[1.05] transition-[color,transform] duration-500 ease-[var(--ease-cinema)] ${
                          fine ? (active === i ? 'translate-x-2 text-bone' : 'text-bone/45') : 'text-bone'
                        }`}
                      >
                        {s.title}
                      </h3>
                      <p className="mt-4 max-w-lg text-base leading-relaxed text-mist">{s.desc}</p>
                      <ul className="mt-5 flex max-w-lg flex-wrap gap-x-4 gap-y-2 text-[13px] text-dim">
                        {s.items.map((item) => (
                          <li key={item} className="flex items-center gap-2"><span aria-hidden className="h-1 w-1 rounded-full bg-gold-pale/60" />{item}</li>
                        ))}
                      </ul>
                      {!fine && s.image && <Visual service={s} className="mt-7 aspect-[16/10] w-full rounded-[3px]" />}
                      <button
                        type="button"
                        onClick={() => openEnquiry(s.id)}
                        className="group/btn mt-7 inline-flex min-h-11 items-center gap-2 border-b border-white/15 pb-1 text-sm font-medium text-bone transition-colors hover:border-gold-pale hover:text-gold-light"
                      >
                        Enquire about {s.short.toLowerCase()}
                        <ArrowRight className="h-4 w-4 transition-transform duration-300 group-hover/btn:translate-x-1" />
                      </button>
                    </div>
                  </div>
                </motion.li>
              );
            })}
          </motion.ol>

          {fine && (
            <div className="hidden lg:col-span-5 lg:block">
              <div className="sticky top-28 aspect-[4/5] overflow-hidden rounded-[3px] shadow-[0_50px_100px_-40px_rgb(0_0_0/0.9)] ring-1 ring-white/[0.06]">
                <AnimatePresence initial={false}>
                  <motion.div
                    key={active}
                    initial={{ opacity: 0, scale: 1.06 }}
                    animate={{ opacity: 1, scale: 1 }}
                    exit={{ opacity: 0 }}
                    transition={{ duration: 0.8, ease: EASE }}
                    className="absolute inset-0"
                  >
                    <Visual service={services[active]} className="h-full w-full" />
                  </motion.div>
                </AnimatePresence>
                <div className="absolute inset-x-0 bottom-0 flex justify-between bg-gradient-to-t from-black/80 to-transparent p-6 pt-16 text-[11px] font-semibold uppercase tracking-[0.26em]">
                  <span className="text-bone">{services[active].short}</span>
                  <span className="text-gold-pale">{services[active].num} / {String(services.length).padStart(2, '0')}</span>
                </div>
              </div>
            </div>
          )}
        </div>
      </div>
    </section>
  );
};

export default Services;
