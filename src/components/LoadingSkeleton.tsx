'use client';

import React, { useState, useEffect } from 'react';
import { Check, Loader2 } from 'lucide-react';

interface LoadingSkeletonProps {
  startupName: string;
}

const STEPS = [
  'Extracting verifiable claims',
  'Searching live web sources',
  'Checking claim evidence',
  'Evaluating market potential',
  'Evaluating scalability',
  'Ranking risks and competitors',
  'Assembling final report',
];

export default function LoadingSkeleton({ startupName }: LoadingSkeletonProps) {
  const [activeStep, setActiveStep] = useState(0);

  useEffect(() => {
    const intervals = [700, 800, 750, 900, 850, 950];
    let timeoutId: NodeJS.Timeout;

    const runNextStep = (index: number) => {
      if (index >= STEPS.length - 1) return;
      timeoutId = setTimeout(() => {
        setActiveStep(index + 1);
        runNextStep(index + 1);
      }, intervals[index]);
    };

    runNextStep(0);
    return () => clearTimeout(timeoutId);
  }, []);

  return (
    <div className="w-full max-w-md mx-auto py-16 md:py-24 space-y-8 relative z-20">
      <div className="text-center space-y-2">
        <div className="inline-flex items-center justify-center w-10 h-10 rounded-full border border-white/10 bg-[#0C0E0D] mb-2">
          <Loader2 className="w-4 h-4 text-[#D8C78E] animate-spin" />
        </div>
        <h2 className="text-xl md:text-2xl font-semibold font-display tracking-tight text-[#F2F2EE]">
          Evaluating {startupName}
        </h2>
        <p className="text-sm text-[#A8ABA4] font-sans leading-relaxed">
          Checking extracted claims against live web sources and computing rubric scores.
        </p>
      </div>

      <div className="rounded-2xl bg-[#0C0E0D] border border-white/8 divide-y divide-white/6 overflow-hidden">
        {STEPS.map((step, index) => {
          const isCompleted = index < activeStep;
          const isActive = index === activeStep;

          return (
            <div
              key={step}
              className={`px-5 py-3.5 flex items-center justify-between gap-3 transition-colors ${
                isCompleted
                  ? 'text-[#F2F2EE]'
                  : isActive
                  ? 'text-[#D8C78E] bg-white/[0.02]'
                  : 'text-[#72766F]'
              }`}
            >
              <div className="flex items-center gap-3 min-w-0">
                <div className="w-4 h-4 shrink-0 flex items-center justify-center">
                  {isCompleted ? (
                    <Check className="w-3.5 h-3.5 text-emerald-400" strokeWidth={2} />
                  ) : isActive ? (
                    <Loader2 className="w-3.5 h-3.5 text-[#D8C78E] animate-spin" />
                  ) : (
                    <span className="w-1.5 h-1.5 rounded-full bg-white/15" />
                  )}
                </div>
                <span className="text-sm font-sans truncate">{step}</span>
              </div>

              <span className="font-mono text-[11px] tabular-nums shrink-0 text-[#72766F]">
                {isCompleted ? 'Done' : isActive ? 'Running' : ''}
              </span>
            </div>
          );
        })}
      </div>
    </div>
  );
}
