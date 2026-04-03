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
            className={`absolute inset-10 border border-[var(--color-primary-400)]/40 bg-[linear-gradient(160deg,rgba(13,148,136,0.22),rgba(59,130,246,0.16))] shadow-[inset_0_0_40px_rgba(13,148,136,0.18)] ${face}`}
          />
        ))}
      </motion.div>
    </div>
  );
}
