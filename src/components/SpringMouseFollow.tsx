'use client';

import React, { useEffect } from 'react';
import {
  motion,
  useMotionTemplate,
  useReducedMotion,
  useSpring,
} from 'framer-motion';

const SPRING = {
  mass: 0.1,
  damping: 10,
  stiffness: 131,
};

export default function SpringMouseFollow() {
  const reduced = useReducedMotion();

  const xSpring = useSpring(0, SPRING);
  const ySpring = useSpring(0, SPRING);
  const opacitySpring = useSpring(0, SPRING);
  const scaleSpring = useSpring(0, SPRING);

  const spotlightBg = useMotionTemplate`radial-gradient(600px circle at ${xSpring}px ${ySpring}px, rgba(216, 199, 142, 0.05), transparent 80%)`;

  useEffect(() => {
    if (reduced) return;
    const isFinePointer = window.matchMedia('(pointer: fine)').matches;
    if (!isFinePointer) return;

    const handlePointerMove = (e: PointerEvent) => {
      xSpring.set(e.clientX);
      ySpring.set(e.clientY);
      opacitySpring.set(1);
      scaleSpring.set(1);
    };

    const handlePointerLeave = () => {
      opacitySpring.set(0);
      scaleSpring.set(0);
    };

    window.addEventListener('pointermove', handlePointerMove, { passive: true });
    document.documentElement.addEventListener('mouseleave', handlePointerLeave);

    return () => {
      window.removeEventListener('pointermove', handlePointerMove);
      document.documentElement.removeEventListener('mouseleave', handlePointerLeave);
    };
  }, [reduced, xSpring, ySpring, opacitySpring, scaleSpring]);

  if (reduced) return null;

  return (
    <>
      {/* Ambient spring-driven spotlight */}
      <motion.div
        aria-hidden="true"
        className="pointer-events-none fixed inset-0 z-30"
        style={{ background: spotlightBg }}
      />

      {/* Spring-following cursor orb */}
      <motion.div
        aria-hidden="true"
        className="pointer-events-none fixed top-0 left-0 z-50 -translate-x-1/2 -translate-y-1/2 size-6 rounded-full border border-[#D8C78E]/60 bg-[#D8C78E]/15 shadow-[0_0_20px_rgba(216,199,142,0.25)] backdrop-blur-[1px]"
        style={{
          x: xSpring,
          y: ySpring,
          opacity: opacitySpring,
          scale: scaleSpring,
        }}
      />
    </>
  );
}
