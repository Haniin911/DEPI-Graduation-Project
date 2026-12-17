// src/components/HeroSocks.jsx
import React from 'react';
import { motion, useReducedMotion } from 'framer-motion';
import { Sock } from './FloatingSocks';

// ستيكرات شرابات متناثرة حوالين الـ Hero
const HERO_SOCKS = [
  { main: '#ff5d8f', accent: '#ffe066', pattern: 'stripes', size: 70, left: '3%',  top: '6%',  rotate: -18, delay: 0 },
  { main: '#4cc9f0', accent: '#f72585', pattern: 'dots',    size: 58, left: '46%', top: '4%',  rotate: 14,  delay: 0.2 },
  { main: '#06d6a0', accent: '#ffffff', pattern: 'dots',    size: 78, left: '92%', top: '8%',  rotate: 20,  delay: 0.4 },
  { main: '#ffd166', accent: '#ff5d8f', pattern: 'stripes', size: 60, left: '5%',  top: '80%', rotate: 12,  delay: 0.6 },
  { main: '#ff9f1c', accent: '#2ec4b6', pattern: 'stripes', size: 64, left: '47%', top: '78%', rotate: -14, delay: 0.8 },
  { main: '#9b5de5', accent: '#fee440', pattern: 'plain',   size: 86, left: '91%', top: '72%', rotate: 10,  delay: 1 },
];

export default function HeroSocks() {
  const reduced = useReducedMotion();

  return (
    <div className="hero-socks" aria-hidden="true">
      {HERO_SOCKS.map((s, i) => (
        <motion.div
          key={i}
          className="hero-sock"
          style={{ left: s.left, top: s.top }}
          initial={{ scale: 0, opacity: 0, rotate: s.rotate - 40 }}
          animate={{ scale: 1, opacity: 1, rotate: s.rotate }}
          transition={{ type: 'spring', stiffness: 120, damping: 10, delay: 0.5 + s.delay }}
          whileHover={{ scale: 1.3, rotate: s.rotate + 25 }}
        >
          <motion.div
            animate={reduced ? {} : { y: [0, -18, 0], rotate: [0, 8, -8, 0] }}
            transition={{ duration: 3 + i * 0.4, repeat: Infinity, ease: 'easeInOut', delay: s.delay }}
          >
            <Sock main={s.main} accent={s.accent} pattern={s.pattern} size={s.size} />
          </motion.div>
        </motion.div>
      ))}
    </div>
  );
}