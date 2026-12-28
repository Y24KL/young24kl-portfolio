import { useEffect, useState } from 'react';
import { motion, useMotionValue, useReducedMotion, useSpring } from 'framer-motion';
import { useFinePointer } from '../lib/motion';

// A soft ring that trails the (still visible) system cursor on desktop and
// opens into a label over anything marked data-cursor="View". Not rendered on
// touch devices or when the visitor prefers reduced motion.
const Cursor = () => {
  const fine = useFinePointer();
  const reduce = useReducedMotion();
  const enabled = fine && !reduce;
  const x = useMotionValue(-100);
  const y = useMotionValue(-100);
  const sx = useSpring(x, { stiffness: 500, damping: 40, mass: 0.4 });
  const sy = useSpring(y, { stiffness: 500, damping: 40, mass: 0.4 });
  const [label, setLabel] = useState('');
  const [down, setDown] = useState(false);
  const [visible, setVisible] = useState(false);

  useEffect(() => {
    if (!enabled) return undefined;
    const move = (e) => {
      x.set(e.clientX);
      y.set(e.clientY);
      setVisible(true);
      const target = e.target instanceof Element ? e.target.closest('[data-cursor]') : null;
      setLabel(target ? target.getAttribute('data-cursor') : '');
    };
    const leave = () => setVisible(false);
    // A click usually opens something new under the pointer: drop the label until the next move.
    const press = () => { setDown(true); setLabel(''); };
    const release = () => setDown(false);
    window.addEventListener('pointermove', move, { passive: true });
    document.documentElement.addEventListener('pointerleave', leave);
    window.addEventListener('pointerdown', press);
    window.addEventListener('pointerup', release);
    return () => {
      window.removeEventListener('pointermove', move);
      document.documentElement.removeEventListener('pointerleave', leave);
      window.removeEventListener('pointerdown', press);
      window.removeEventListener('pointerup', release);
    };
  }, [enabled, x, y]);

  if (!enabled) return null;
  const size = label ? 84 : 28;

  return (
    <motion.div aria-hidden className="cursor-ring" style={{ x: sx, y: sy }}>
      <motion.div
        className="flex items-center justify-center rounded-full border border-bone/70 text-[10px] font-semibold uppercase tracking-[0.2em] text-bone"
        animate={{ width: size, height: size, x: -size / 2, y: -size / 2, opacity: visible ? 1 : 0, scale: down ? 0.85 : 1, backgroundColor: label ? 'rgba(243,238,228,0.95)' : 'rgba(243,238,228,0)' }}
        transition={{ type: 'spring', stiffness: 380, damping: 30 }}
      >
        <span className={label ? 'text-ink' : 'hidden'}>{label}</span>
      </motion.div>
    </motion.div>
  );
};

export default Cursor;
