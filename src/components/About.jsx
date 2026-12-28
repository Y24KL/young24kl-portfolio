import { useRef } from 'react';
import { motion, useReducedMotion, useScroll, useTransform } from 'framer-motion';
import Photo from './Photo';
import Counter from './Counter';
import { Tilt } from './Tilt';
import { EASE, inView, reveal, stagger } from '../lib/motion';
import { founderPortrait, principles, stats } from '../data/content';

const About = () => {
  const ref = useRef(null);
  const reduce = useReducedMotion();
  const { scrollYProgress } = useScroll({ target: ref, offset: ['start end', 'end start'] });
  const portraitY = useTransform(scrollYProgress, [0, 1], reduce ? ['0%', '0%'] : ['6%', '-6%']);

  return (
    <section id="about" ref={ref} aria-labelledby="about-title" className="relative overflow-hidden py-28 md:py-44">
      <div className="container-x">
        <div className="grid gap-16 md:grid-cols-12 md:gap-10">
          <motion.div variants={stagger(0.12)} {...inView} className="md:col-span-7 md:pr-6">
            <motion.p variants={reveal} className="eyebrow mb-8">About 24KL Visuals</motion.p>
            <motion.h2
              variants={reveal}
              id="about-title"
              className="font-display text-[clamp(2.5rem,5.6vw,5.25rem)] font-semibold leading-[0.98] tracking-[-0.025em] text-bone"
            >
              More than photographs. <em className="font-medium italic text-gold-light">Memories, made with intent.</em>
            </motion.h2>
            <motion.div variants={reveal} className="mt-10 max-w-xl space-y-5 text-lg leading-relaxed text-mist">
              <p>
                24KL VISUALS is the photography practice of Gamaliel Godfrey Balanku. I photograph
                people: the way they carry themselves, the moments they share, and the details that
                make an occasion unmistakably theirs.
              </p>
              <p>
                Before I lift the camera, I want to understand what the photographs need to say and who
                they are for. Light is chosen, never accidental. Compositions are considered, never
                crowded. And the expressions are real, because the best photographs happen when people
                feel at ease.
              </p>
              <p className="text-bone">
                The goal is simple: photographs that still mean something long after the moment has passed.
              </p>
            </motion.div>

            <motion.dl variants={reveal} className="mt-14 grid max-w-xl grid-cols-3 border-t border-white/[0.08]">
              {stats.map((stat, i) => (
                <div key={stat.label} className={`flex flex-col-reverse justify-end pt-7 ${i > 0 ? 'border-l border-white/[0.08] pl-4 sm:pl-7' : ''}`}>
                  <dt className="mt-3 text-[10px] font-semibold uppercase leading-snug tracking-[0.2em] text-dim sm:text-[11px]">{stat.label}</dt>
                  <dd className="font-display text-[clamp(2rem,4.2vw,3.5rem)] font-medium leading-none text-gold-light">
                    <Counter value={stat.value} suffix={stat.suffix} />
                  </dd>
                </div>
              ))}
            </motion.dl>
          </motion.div>

          <motion.figure
            initial={{ clipPath: 'inset(10% 10% 10% 10%)', opacity: 0 }}
            whileInView={{ clipPath: 'inset(0% 0% 0% 0%)', opacity: 1 }}
            viewport={{ once: true, margin: '0px 0px -15% 0px' }}
            transition={{ duration: 1.4, ease: EASE }}
            className="md:col-span-5 md:pt-24"
          >
            <motion.div style={{ y: portraitY }}>
              <Tilt max={4} className="group relative mx-auto max-w-md">
                <div aria-hidden className="absolute inset-0 translate-x-4 translate-y-4 rounded-[4px] border border-gold/40" />
                <div className="relative overflow-hidden rounded-[4px] shadow-[0_50px_100px_-30px_rgb(0_0_0/0.95)]">
                  <Photo image={founderPortrait} sizes="(min-width: 768px) 35vw, 90vw" className="aspect-[4/5] w-full" />
                </div>
              </Tilt>
            </motion.div>
            <figcaption className="mx-auto mt-10 flex max-w-md items-baseline justify-between gap-4">
              <span className="font-display text-xl text-bone">Gamaliel Godfrey Balanku</span>
              <span className="text-[11px] font-semibold uppercase tracking-[0.24em] text-gold-pale">Founder &amp; photographer</span>
            </figcaption>
          </motion.figure>
        </div>

        <motion.div variants={stagger(0.08)} {...inView} className="mt-24 md:mt-36">
          <motion.h3 variants={reveal} className="eyebrow mb-10">What the work is built on</motion.h3>
          <ol className="grid border-t border-white/[0.08] sm:grid-cols-2 lg:grid-cols-3">
            {principles.map((p, i) => (
              <motion.li
                key={p.title}
                variants={reveal}
                className="group relative border-b border-white/[0.08] py-9 sm:pr-10 lg:[&:not(:nth-child(3n))]:border-r lg:[&:nth-child(3n+2)]:px-10 lg:[&:nth-child(3n)]:pl-10 sm:max-lg:odd:border-r sm:max-lg:even:pl-10"
              >
                <span className="text-[11px] font-semibold tracking-[0.24em] text-gold-pale">{String(i + 1).padStart(2, '0')}</span>
                <p className="mt-5 font-display text-2xl font-medium text-bone transition-colors duration-500 group-hover:text-gold-light">{p.title}</p>
                <p className="mt-3 max-w-sm leading-relaxed text-mist">{p.text}</p>
                <span aria-hidden className="absolute bottom-0 left-0 h-px w-0 bg-gold-light transition-all duration-700 ease-[var(--ease-cinema)] group-hover:w-full" />
              </motion.li>
            ))}
          </ol>
        </motion.div>
      </div>
    </section>
  );
};

export default About;
