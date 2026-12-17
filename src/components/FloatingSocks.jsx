// src/components/FloatingSocks.jsx
import React, { useId, useMemo } from 'react';
import { motion, useReducedMotion, useScroll, useTransform } from 'framer-motion';
import './css/FloatingSocks.css';

// [اللون الأساسي, لون الزخرفة]
const PALETTE = [
    ['#ff5d8f', '#ffe066'],
    ['#4cc9f0', '#f72585'],
    ['#7209b7', '#ffd166'],
    ['#06d6a0', '#ffffff'],
    ['#ff9f1c', '#2ec4b6'],
    ['#9b5de5', '#fee440'],
];

const SOCK_PATH =
    'M30 5 H65 V70 C65 78 72 82 85 86 C97 90 98 108 85 112 C72 116 40 116 30 104 C26 98 30 90 30 80 Z';

/** شراب واحد SVG — ممكن تستخدميه لوحده في أي مكان (مثلاً في الـ Hero) */
export function Sock({ main = '#ff5d8f', accent = '#ffe066', size = 80, pattern = 'stripes' }) {
    const id = useId().replace(/:/g, '');
    return (
        <svg viewBox="0 0 100 120" width={size} height={size * 1.2} aria-hidden="true">
            <defs>
                <clipPath id={`sock-${id}`}>
                    <path d={SOCK_PATH} />
                </clipPath>
            </defs>
            <path d={SOCK_PATH} fill={main} />
            <g clipPath={`url(#sock-${id})`}>
                {pattern === 'stripes' && (
                    <>
                        <rect x="20" y="34" width="60" height="7" fill={accent} />
                        <rect x="20" y="48" width="60" height="7" fill={accent} />
                    </>
                )}
                {pattern === 'dots' && (
                    <>
                        <circle cx="40" cy="36" r="4" fill={accent} />
                        <circle cx="55" cy="46" r="4" fill={accent} />
                        <circle cx="42" cy="58" r="4" fill={accent} />
                    </>
                )}
                {/* الكعب والمقدمة */}
                <ellipse cx="32" cy="104" rx="12" ry="14" fill={accent} opacity="0.9" />
                <ellipse cx="92" cy="100" rx="11" ry="15" fill={accent} opacity="0.9" />
                {/* الكُفّة */}
                <rect x="26" y="3" width="43" height="17" rx="4" fill={accent} />
                <rect x="26" y="10" width="43" height="3" fill={main} opacity="0.35" />
            </g>
            <path d={SOCK_PATH} fill="none" stroke="rgba(0,0,0,0.18)" strokeWidth="2" />
        </svg>
    );
}

function FloatingSock({ item, reduced }) {
    const { scrollY } = useScroll();
    // Parallax: كل شراب بيتحرك بسرعة مختلفة مع الـ scroll حسب "عمقه"
    const parallaxY = useTransform(scrollY, [0, 2500], [0, -260 * item.depth]);

    return (
        <motion.div
            className="floating-sock"
            style={{
                left: `${item.left}%`,
                top: `${item.top}%`,
                opacity: item.opacity,
                filter: item.depth < 0.5 ? 'blur(1.5px)' : 'none',
                y: reduced ? 0 : parallaxY,
            }}
        >
            <motion.div
                initial={{ rotate: item.rotate }}
                animate={
                    reduced
                        ? { rotate: item.rotate }
                        : {
                              y: [0, -item.amp, 0, item.amp * 0.6, 0],
                              x: [0, item.drift, 0, -item.drift, 0],
                              rotate: [item.rotate, -item.rotate, item.rotate],
                          }
                }
                transition={{
                    duration: item.duration,
                    delay: item.delay,
                    repeat: Infinity,
                    ease: 'easeInOut',
                }}
            >
                <Sock main={item.main} accent={item.accent} size={item.size} pattern={item.pattern} />
            </motion.div>
        </motion.div>
    );
}

export default function FloatingSocks({ count = 14 }) {
    const reduced = useReducedMotion();

    const items = useMemo(
        () =>
            Array.from({ length: count }, (_, i) => {
                const [main, accent] = PALETTE[i % PALETTE.length];
                const depth = 0.3 + Math.random() * 0.9;
                return {
                    id: i,
                    main,
                    accent,
                    pattern: ['stripes', 'dots', 'plain'][i % 3],
                    size: 36 + depth * 60,
                    left: Math.random() * 94,
                    top: Math.random() * 90,
                    depth,
                    opacity: 0.25 + depth * 0.35,
                    rotate: (Math.random() > 0.5 ? 1 : -1) * (8 + Math.random() * 22),
                    amp: 20 + Math.random() * 40,
                    drift: 10 + Math.random() * 30,
                    duration: 7 + Math.random() * 8,
                    delay: Math.random() * 3,
                };
            }),
        [count]
    );

    return (
        <div className="floating-socks-layer" aria-hidden="true">
            {items.map((item) => (
                <FloatingSock key={item.id} item={item} reduced={reduced} />
            ))}
        </div>
    );
}