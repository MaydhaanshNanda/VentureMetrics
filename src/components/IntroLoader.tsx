'use client';

import React, { useState } from 'react';
import { motion } from 'framer-motion';
import CountUp from './CountUp';

export default function IntroLoader() {
  const [splitting, setSplitting] = useState(false);
  const [done, setDone] = useState(false);

  if (done) return null;

  const handleCountEnd = () => {
    setTimeout(() => setSplitting(true), 120);
  };

  return (
    <div
      className="fixed inset-0 z-[100] pointer-events-none"
      aria-hidden="true"
    >
      {/* Left black wall */}
      <motion.div
        initial={{ x: '0%' }}
        animate={{ x: splitting ? '-100%' : '0%' }}
        transition={{ duration: 0.75, ease: [0.76, 0, 0.24, 1] }}
        onAnimationComplete={() => {
          if (splitting) setDone(true);
        }}
        className="absolute top-0 left-0 w-1/2 h-full bg-black pointer-events-auto"
      >
        {/* CountUp in bottom-left corner */}
        <motion.div
          animate={{ opacity: splitting ? 0 : 1 }}
          transition={{ duration: 0.15 }}
          className="absolute bottom-8 left-8 sm:bottom-10 sm:left-10 select-none"
        >
          <CountUp
            from={0}
            to={100}
            mode="count"
            easing="easeOut"
            format="standard"
            separator=","
            direction="up"
            duration={1.5}
            delay={0}
            trigger="load"
            onEnd={handleCountEnd}
            className="text-white font-sans font-bold tracking-tight"
            style={{ fontSize: '4.5rem', lineHeight: 1 }}
          />
        </motion.div>
      </motion.div>

      {/* Right black wall */}
      <motion.div
        initial={{ x: '0%' }}
        animate={{ x: splitting ? '100%' : '0%' }}
        transition={{ duration: 0.75, ease: [0.76, 0, 0.24, 1] }}
        className="absolute top-0 right-0 w-1/2 h-full bg-black pointer-events-auto"
      />
    </div>
  );
}
