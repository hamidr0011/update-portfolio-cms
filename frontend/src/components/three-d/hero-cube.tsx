"use client";

import { motion, useReducedMotion } from "framer-motion";

export function HeroCube() {
  const reduced = useReducedMotion();

  return (
    <div className="relative mx-auto h-[280px] w-[280px] perspective-[900px] md:h-[360px] md:w-[360px]" aria-hidden="true">
      <motion.div
        className="absolute inset-0 [transform-style:preserve-3d]"
        animate={
          reduced
            ? undefined
            : {
                rotateX: [0, 15, 0],
                rotateY: [0, 120, 240, 360],
              }
        }
        transition={{ duration: 18, repeat: Number.POSITIVE_INFINITY, ease: "linear" }}
      >
        {[
          "translate-z-[110px]",
          "-translate-z-[110px] rotate-y-180",
          "translate-x-[110px] rotate-y-90",
          "-translate-x-[110px] -rotate-y-90",
          "translate-y-[110px] rotate-x-90",
          "-translate-y-[110px] -rotate-x-90",
        ].map((face, index) => (
          <div
            key={index}
                className={`absolute inset-10 border border-[var(--color-primary-400)]/20 bg-[linear-gradient(160deg,rgba(9,20,19,0.94),rgba(9,20,19,0.86),rgba(40,90,72,0.16))] shadow-[inset_0_0_44px_rgba(9,20,19,0.62)] ${face}`}
          />
        ))}
      </motion.div>
    </div>
  );
}
