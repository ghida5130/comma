// components/atoms/animation/FadeInSection.tsx
"use client";

import { motion, useReducedMotion } from "framer-motion";
import { memo } from "react";

type Props = {
    children: React.ReactNode;
    delay?: number;
    className?: string;
};

const variants = {
    visible: { opacity: [0.35, 1], y: [14, 0] },
};

export default memo(function FadeInSection({ children, delay = 0, className }: Props) {
    const reducedMotion = useReducedMotion();
    return (
        <motion.div
            className={className}
            initial={false}
            whileInView={reducedMotion ? undefined : "visible"}
            viewport={{ once: true, margin: "0px 0px -28px 0px" }}
            variants={variants}
            transition={{ duration: 0.42, ease: "easeOut", delay }}
        >
            {children}
        </motion.div>
    );
});
