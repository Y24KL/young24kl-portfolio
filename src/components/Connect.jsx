import { useRef } from 'react';
import { motion, useReducedMotion, useScroll, useTransform } from 'framer-motion';
import { ArrowRight, ArrowUpRight } from 'lucide-react';
import Photo from './Photo';
import { Magnetic } from './Tilt';
import { inView, reveal, stagger } from '../lib/motion';
import { useEnquiry } from '../lib/enquiryContext';
import { INSTAGRAM_URL, connectBackdrop } from '../data/content';

// Step 1 of the booking experience: the welcome. Starting it opens the
// full-screen consultation (EnquiryExperience).
const Connect = () => {
  const { openEnquiry } = useEnquiry();
  const ref = useRef(null);
  const reduce = useReducedMotion();
  const { scrollYProgress } = useScroll({ target: ref, offset: ['start end', 'end start'] });
  const y = useTransform(scrollYProgress, [0, 1], reduce ? ['0%', '0%'] : ['-10%', '10%']);

  return (
    <section id="connect" ref={ref} aria-labelledby="connect-title" className="relative isolate overflow-hidden py-28 md:py-44">
      <motion.div aria-hidden className="absolute -inset-y-[12%] inset-x-0 -z-20" style={{ y }}>
        <Photo image={connectBackdrop} alt="" sizes="100vw" className="h-full w-full opacity-40" />
      </motion.div>
      <div aria-hidden className="absolute inset-0 -z-10 bg-[radial-gradient(ellipse_at_center,rgb(10_10_10/0.55),#0a0a0a_78%)]" />

      <motion.div variants={stagger(0.12)} {...inView} className="container-x flex flex-col items-center text-center">
        <motion.p variants={reveal} className="eyebrow mb-8 justify-center">Let’s connect</motion.p>
        <motion.h2
          variants={reveal}
          id="connect-title"
          className="max-w-4xl font-display text-[clamp(2.75rem,7vw,6.5rem)] font-semibold leading-[0.95] tracking-[-0.03em] text-bone"
        >
          Let’s create something <em className="font-medium italic text-gold-light">worth remembering.</em>
        </motion.h2>
        <motion.p variants={reveal} className="mt-8 max-w-lg text-lg leading-relaxed text-mist">
          Every photograph begins with an idea. Tell me a little about yours.
        </motion.p>
        <motion.div variants={reveal} className="mt-12 flex flex-col items-center gap-6">
          <Magnetic strength={0.2}>
            <button type="button" onClick={() => openEnquiry(undefined, { skipWelcome: true })} className="btn btn-gold group !min-h-16 !px-10 text-[13px]">
              Start your experience
              <ArrowRight className="h-4 w-4 transition-transform duration-300 group-hover:translate-x-1" />
            </button>
          </Magnetic>
          <p className="text-sm text-dim">Seven short steps · about two minutes</p>
        </motion.div>
        <motion.a
          variants={reveal}
          href={INSTAGRAM_URL}
          target="_blank"
          rel="noopener noreferrer"
          className="group mt-14 inline-flex min-h-11 items-center gap-2 border-b border-white/15 pb-1 text-sm text-mist transition-colors hover:border-gold-pale hover:text-gold-light"
        >
          Prefer a direct message? @24klvisuals on Instagram
          <ArrowUpRight className="h-4 w-4 transition-transform group-hover:-translate-y-0.5 group-hover:translate-x-0.5" />
        </motion.a>
      </motion.div>
    </section>
  );
};

export default Connect;
