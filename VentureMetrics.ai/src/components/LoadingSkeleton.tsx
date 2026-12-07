'use client';

import React, { useState, useEffect } from 'react';
import { Loader2, CheckCircle, Search, Target, ShieldAlert, Award, FileSpreadsheet } from 'lucide-react';

interface LoadingSkeletonProps {
  startupName: string;
}

export default function LoadingSkeleton({ startupName }: LoadingSkeletonProps) {
  const [currentStep, setCurrentStep] = useState(0);

  const steps = [
    { label: 'Connecting to Google Gemini 2.5 Flash...', icon: Search },
    { label: 'Analyzing market potential and target audience size...', icon: Target },
    { label: 'Identifying primary competitive threats & barriers to entry...', icon: Award },
    { label: 'Calculating operational risks & constructing mitigation strategies...', icon: ShieldAlert },
    { label: 'Synthesizing final scores and output dashboard...', icon: FileSpreadsheet },
  ];

  useEffect(() => {
    const interval = setInterval(() => {
      setCurrentStep((prev) => {
        if (prev < steps.length - 1) {
          return prev + 1;
        }
        return prev;
      });
    }, 1800); // Shift state roughly every 1.8s

    return () => clearInterval(interval);
  }, [steps.length]);

  return (
    <div className="w-full max-w-xl mx-auto text-center space-y-8 py-10">
      {/* Visual glowing ring spinner */}
      <div className="relative w-24 h-24 mx-auto flex items-center justify-center">
        <div className="absolute inset-0 rounded-full border-4 border-violet-500/10" />
        <div className="absolute inset-0 rounded-full border-4 border-t-violet-500 border-r-fuchsia-500 animate-spin" />
        <div className="w-16 h-16 rounded-full bg-slate-900 border border-slate-800 flex items-center justify-center shadow-lg shadow-violet-500/15">
          <Loader2 className="w-8 h-8 text-violet-400 animate-pulse" />
        </div>
        {/* Glow effect */}
        <div className="absolute -inset-4 bg-gradient-to-tr from-violet-600 to-fuchsia-600 rounded-full opacity-20 blur-xl animate-pulse" />
      </div>

      <div className="space-y-2">
        <h2 className="text-2xl font-bold font-display tracking-tight text-glow">
          Evaluating "{startupName}"
        </h2>
        <p className="text-sm text-slate-400 max-w-sm mx-auto font-sans leading-relaxed">
          Gemini AI is examining your business model, competitor landscape, and risk metrics.
        </p>
      </div>

      {/* Progress pipeline */}
      <div className="glass-panel rounded-3xl p-6 md:p-8 space-y-4 text-left max-w-md mx-auto">
        {steps.map((step, index) => {
          const StepIcon = step.icon;
          const isCompleted = index < currentStep;
          const isActive = index === currentStep;
          const isPending = index > currentStep;

          return (
            <div
              key={index}
              className={`flex items-center gap-4 transition-all duration-300 ${
                isCompleted
                  ? 'text-emerald-400'
                  : isActive
                  ? 'text-violet-300 font-medium scale-[1.01]'
                  : 'text-slate-500'
              }`}
            >
              <div className="flex-shrink-0">
                {isCompleted ? (
                  <CheckCircle className="w-5 h-5 text-emerald-400 fill-emerald-500/10" />
                ) : isActive ? (
                  <Loader2 className="w-5 h-5 text-violet-400 animate-spin" />
                ) : (
                  <StepIcon className="w-5 h-5 text-slate-600" />
                )}
              </div>
              <span className="text-sm leading-snug">{step.label}</span>
            </div>
          );
        })}
      </div>
    </div>
  );
}