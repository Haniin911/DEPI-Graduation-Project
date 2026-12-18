// src/components/MotionKit.jsx
import React from 'react';
import { motion } from 'framer-motion';

/** انتقال بين الصفحات */
/** انتقال بين الصفحات (من غير exit عشان ميعلّقش الصفحة الجديدة) */
export const PageTransition = ({ children }) => (
    <motion.div
        initial={{ opacity: 0, y: 30, scale: 0.98 }}
        animate={{ opacity: 1, y: 0, scale: 1 }}
        transition={{ type: 'spring', stiffness: 120, damping: 16 }}
    >
        {children}
    </motion.div>
);

/** يظهر العنصر بحركة لما توصلي له بالـ scroll */
export const Reveal = ({ children, delay = 0, y = 40, className = '' }) => (
    <motion.div
        className={className}
        initial={{ opacity: 0, y }}
        whileInView={{ opacity: 1, y: 0 }}
        viewport={{ once: true, amount: 0.2 }}
        transition={{ type: 'spring', stiffness: 80, damping: 14, delay }}
    >
        {children}
    </motion.div>
);

/** لشبكة المنتجات: الكروت بتظهر ورا بعض */
const container = {
    hidden: {},
    show: { transition: { staggerChildren: 0.08 } },
};
const item = {
    hidden: { opacity: 0, y: 40, scale: 0.9 },
    show: { opacity: 1, y: 0, scale: 1, transition: { type: 'spring', stiffness: 100, damping: 12 } },
};

export const StaggerGrid = ({ children, className = '' }) => (
    <motion.div
        className={className}
        variants={container}
        initial="hidden"
        whileInView="show"
        viewport={{ once: true, amount: 0.1 }}
    >
        {children}
    </motion.div>
);

export const StaggerItem = ({ children, className = '' }) => (
    <motion.div className={className} variants={item}>
        {children}
    </motion.div>
);

/** كارت منتج: بيرقص شوية على الـ hover */
export const PopCard = ({ children, className = '' }) => (
    <motion.div
        className={className}
        whileHover={{ y: -8, scale: 1.04, rotate: [0, -1.5, 1.5, 0] }}
        whileTap={{ scale: 0.96 }}
        transition={{ type: 'spring', stiffness: 300, damping: 15 }}
    >
        {children}
    </motion.div>
);

/** للأيقونات (سلة، قلب، يوزر): تتهز وتكبر */
export const Wiggle = ({ children, className = '' }) => (
    <motion.span
        className={className}
        style={{ display: 'inline-block' }}
        whileHover={{ scale: 1.25, rotate: [0, -15, 15, -10, 10, 0] }}
        whileTap={{ scale: 0.85 }}
        transition={{ duration: 0.5 }}
    >
        {children}
    </motion.span>
);

/** عنوان بيظهر حرف حرف (للـ Hero) — مناسب للإنجليزي؛ للعربي استخدمي Reveal بدله */
export const BouncyTitle = ({ children, className = '' }) => (
    <motion.h1
        className={className}
        initial={{ opacity: 0, scale: 0.6, rotate: -4 }}
        animate={{ opacity: 1, scale: 1, rotate: 0 }}
        transition={{ type: 'spring', stiffness: 150, damping: 10 }}
    >
        {children}
    </motion.h1>
);