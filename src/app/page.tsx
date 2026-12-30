'use client';

import React, { useState, useEffect } from 'react';
import FormInput from '@/components/FormInput';
import LoadingSkeleton from '@/components/LoadingSkeleton';
import Dashboard from '@/components/Dashboard';
import HistoryList from '@/components/HistoryList';
import IntroLoader from '@/components/IntroLoader';
import HeroTransitionShowcase from '@/components/HeroTransitionShowcase';
import Navbar from '@/components/Navbar';
import LandingShowcase from '@/components/LandingShowcase';
import { MethodologyFaqSection } from '@/components/LandingSections';

import { evaluateStartupAction, getPitchHashAction } from './actions';
import { validateStartupInput } from '@/lib/pipeline/validateInput';
import { EvaluationResult } from '@/types';
import { useAuth, useUser } from "@clerk/nextjs";
import { useConvex, useConvexAuth, useMutation, useQuery } from "convex/react";
import { api } from "../../convex/_generated/api";
import { Id } from "../../convex/_generated/dataModel";
import {
  Terminal,
  ShieldAlert,
} from 'lucide-react';
import { motion, AnimatePresence } from 'framer-motion';





export default function Home() {
  const { isSignedIn, userId: clerkId } = useAuth();
  const { user } = useUser();

  const { isAuthenticated: isConvexAuthenticated } = useConvexAuth();
  const convex = useConvex();
  const upsertUser = useMutation(api.users.upsertUser);
  const saveEvaluation = useMutation(api.evaluations.saveEvaluation);
  const convexEvaluations = useQuery(
    api.evaluations.getMyEvaluations,
    isConvexAuthenticated ? {} : "skip"
  );
  const [step, setStep] = useState<'input' | 'loading' | 'result'>('input');
  const [bgStyle, setBgStyle] = useState<1 | 2>(2);
  const [startupName, setStartupName] = useState('');
  const [result, setResult] = useState<EvaluationResult | null>(null);
  const [localHistory, setLocalHistory] = useState<EvaluationResult[]>([]);
  const [error, setError] = useState<string | null>(null);
  const [isPending, setIsPending] = useState(false);

  // Wait for mount before reading localStorage to avoid SSR hydration mismatch
  useEffect(() => {
    const timer = window.setTimeout(() => {
      try {
        const stored = localStorage.getItem('startup_evaluator_history');
        if (stored) {
          setLocalHistory(JSON.parse(stored));
        }
      } catch (e) {
        console.error('Failed to parse history from localStorage', e);
      }
    }, 0);
    return () => window.clearTimeout(timer);
  }, []);

  useEffect(() => {
    if (!isConvexAuthenticated || !isSignedIn || !clerkId || !user) return;
    upsertUser({
      email: user.emailAddresses[0]?.emailAddress ?? "",
      name: user.fullName ?? undefined,
      imageUrl: user.imageUrl ?? undefined,
    }).catch((err) => {
      console.warn('Convex user sync skipped:', err);
    });
  }, [isConvexAuthenticated, isSignedIn, clerkId, user, upsertUser]);

  const history: EvaluationResult[] = isSignedIn && convexEvaluations
    ? convexEvaluations.map((e) => ({
      startupName: e.startupName,
      startupDescription: e.startupDescription,
      overallScore: e.overallScore,
      marketPotentialScore: e.marketPotentialScore,
      marketPotentialAnalysis: e.marketPotentialAnalysis,
      scalabilityScore: e.scalabilityScore,
      scalabilityAnalysis: e.scalabilityAnalysis,
      revenueModels: e.revenueModels,
      majorRisks: e.majorRisks,
      competitors: e.competitors,
      summary: e.summary,
      pitchHash: e.pitchHash,
      claims: e.claims,
      scoreBreakdown: e.scoreBreakdown,
      telemetry: e.telemetry,
      _convexId: e._id,
    } as EvaluationResult & { _convexId: Id<"evaluations"> }))
    : localHistory;


  const withTimeout = <T,>(promise: Promise<T>, ms: number, label: string): Promise<T> =>
    Promise.race([
      promise,
      new Promise<never>((_, reject) =>
        setTimeout(() => reject(new Error(`${label} timed out after ${Math.round(ms / 1000)}s`)), ms)
      ),
    ]);

  const handleStartEvaluation = async (
    name: string,
    description: string,
    options?: { forceRefresh?: boolean }
  ) => {
    const validation = validateStartupInput(name, description);
    if (!validation.valid) {
      setError(
        validation.reason ||
          'Please enter a valid startup name and description.'
      );
      setStep('input');
      return;
    }

    setStartupName(name);
    setError(null);
    setStep('loading');
    setIsPending(true);

    try {
      const pitchHash = await withTimeout(
        getPitchHashAction(name, description),
        8_000,
        'Pitch hash'
      );

      // Check cache by pitchHash before burning a Gemini call
      if (!options?.forceRefresh) {
        try {
          const cacheStart = performance.now();
          const cachedEvaluation = await withTimeout(
            convex.query(api.evaluations.getCachedByPitchHash, { pitchHash }),
            4_000,
            'Cache lookup'
          );
          if (cachedEvaluation) {
            const cacheLatencyMs = Math.max(1, Math.round(performance.now() - cacheStart));
            const cachedData: EvaluationResult = {
              startupName: cachedEvaluation.startupName,
              startupDescription: cachedEvaluation.startupDescription,
              overallScore: cachedEvaluation.overallScore,
              marketPotentialScore: cachedEvaluation.marketPotentialScore,
              marketPotentialAnalysis: cachedEvaluation.marketPotentialAnalysis,
              scalabilityScore: cachedEvaluation.scalabilityScore,
              scalabilityAnalysis: cachedEvaluation.scalabilityAnalysis,
              revenueModels: cachedEvaluation.revenueModels,
              majorRisks: cachedEvaluation.majorRisks,
              competitors: cachedEvaluation.competitors,
              summary: cachedEvaluation.summary,
              pitchHash: cachedEvaluation.pitchHash,
              claims: cachedEvaluation.claims,
              scoreBreakdown: cachedEvaluation.scoreBreakdown,
              telemetry: cachedEvaluation.telemetry
                ? { ...cachedEvaluation.telemetry, cacheHit: true, totalLatencyMs: cacheLatencyMs }
                : undefined,
            };
            setResult(cachedData);
            setStep('result');
            return;
          }
        } catch (cacheErr) {
          console.warn('Convex cache lookup skipped:', cacheErr);
        }

        if (!isSignedIn) {
          const localCached = localHistory.find((item) => item.pitchHash === pitchHash);
          if (localCached) {
            setResult({
              ...localCached,
              telemetry: localCached.telemetry
                ? { ...localCached.telemetry, cacheHit: true, totalLatencyMs: 1 }
                : undefined,
            });
            setStep('result');
            return;
          }
        }
      }

      // Check rate limit before running the pipeline
      if (isSignedIn && clerkId) {
        try {
          const rateLimit = await withTimeout(
            convex.query(api.evaluations.getRateLimitStatus, {}),
            4_000,
            'Rate limit check'
          );
          if (rateLimit && rateLimit.remaining <= 0) {
            setError(
              `Rate limit reached: max ${rateLimit.limit} uncached evaluations per hour. Please try again later or open a cached report from your history.`
            );
            setStep('input');
            return;
          }
        } catch (rlErr) {
          console.warn('Rate limit check skipped:', rlErr);
        }
      }

      const response = await withTimeout(
        evaluateStartupAction(name, description),
        60_000,
        'Evaluation pipeline'
      );

      if (response.success) {
        const evaluationData = response.data;
        setResult(evaluationData);

        if (isConvexAuthenticated && isSignedIn && clerkId) {
          try {
            await withTimeout(
              saveEvaluation({
                pitchHash: evaluationData.pitchHash,
                startupName: evaluationData.startupName,
                startupDescription: evaluationData.startupDescription,
                overallScore: evaluationData.overallScore,
                marketPotentialScore: evaluationData.marketPotentialScore,
                marketPotentialAnalysis: evaluationData.marketPotentialAnalysis,
                scalabilityScore: evaluationData.scalabilityScore,
                scalabilityAnalysis: evaluationData.scalabilityAnalysis,
                revenueModels: evaluationData.revenueModels,
                majorRisks: evaluationData.majorRisks,
                competitors: evaluationData.competitors,
                claims: evaluationData.claims,
                scoreBreakdown: evaluationData.scoreBreakdown,
                telemetry: evaluationData.telemetry,
                summary: evaluationData.summary,
              }),
              6_000,
              'Saving evaluation'
            );
          } catch (convexErr) {
            console.warn('Failed to save to Convex:', convexErr);
          }
        } else {
          const updatedHistory = [
            evaluationData,
            ...localHistory.filter((item) => item.startupName.toLowerCase() !== name.toLowerCase()),
          ].slice(0, 5);
          setLocalHistory(updatedHistory);
          localStorage.setItem('startup_evaluator_history', JSON.stringify(updatedHistory));
        }

        setStep('result');
      } else {
        setError(response.error);
        setStep('input');
      }
    } catch (err: unknown) {
      setError(err instanceof Error ? err.message : 'An unexpected error occurred. Please try again.');
      setStep('input');
    } finally {
      setIsPending(false);
    }
  };

  const handleSelectHistoryItem = (item: EvaluationResult) => {
    setResult(item);
    setStartupName(item.startupName);
    setError(null);
    setStep('result');
  };

  const handleClearHistory = () => {
    setLocalHistory([]);
    localStorage.removeItem('startup_evaluator_history');
  };

  const handleReset = () => {
    setResult(null);
    setError(null);
    setStep('input');
  };

  const handleResetToHome = () => {
    handleReset();
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  const handleNavigateSection = (sectionId: string) => {
    const scrollToTarget = () => {
      const el = document.getElementById(sectionId);
      if (el) {
        el.scrollIntoView({ behavior: 'smooth', block: 'start' });
      }
    };

    if (step !== 'input') {
      handleReset();
      setTimeout(scrollToTarget, 80);
    } else {
      scrollToTarget();
    }
  };

  const containerVariants = {
    hidden: { opacity: 0 },
    visible: {
      opacity: 1,
      transition: { staggerChildren: 0.1 }
    }
  };

  const itemVariants = {
    hidden: { opacity: 0, y: 20 },
    visible: {
      opacity: 1,
      y: 0,
      transition: { duration: 0.6, ease: [0.16, 1, 0.3, 1] as const }
    }
  };

  const mainAndFooter = (
    <>
      <main className="flex-1 max-w-6xl w-full mx-auto px-6 py-6 md:py-12 flex flex-col justify-center relative z-10">
        <AnimatePresence mode="wait">
          {step === 'input' && (
            <motion.div
              variants={containerVariants}
              initial="hidden"
              animate="visible"
              exit="hidden"
              className="space-y-28 md:space-y-36 pt-8 md:pt-12"
            >

              {error && (
                <motion.div
                  variants={itemVariants}
                  className="max-w-2xl mx-auto p-4 rounded-2xl bg-rose-500/5 border border-rose-500/10 flex gap-3 items-start"
                >
                  <ShieldAlert className="w-5 h-5 text-rose-300 flex-shrink-0 mt-0.5" />
                  <div className="space-y-1 text-sm font-sans">
                    <h4 className="font-bold text-rose-200">Configuration / Evaluation Error</h4>
                    <p className="text-slate-300 leading-relaxed">{error}</p>
                    {error.includes('GEMINI_API_KEY') && (
                      <div className="pt-2 font-mono text-xs text-slate-400 flex items-center gap-1.5 bg-[#080808]/80 p-2 rounded border border-white/5">
                        <Terminal className="w-3.5 h-3.5" />
                        Add GEMINI_API_KEY=your_key to .env.local
                      </div>
                    )}
                  </div>
                </motion.div>
              )}

              <div className="relative space-y-28 md:space-y-36">
                {bgStyle === 2 && (
                  <div
                    aria-hidden="true"
                    className="pointer-events-none absolute -top-16 -bottom-16 left-1/2 -translate-x-1/2 w-screen -z-10"
                    style={{
                      backgroundImage: `url("data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' width='56' height='56' viewBox='0 0 56 56'%3E%3Cpath d='M56 0.5H0.5V56' fill='none' stroke='rgba(242,242,238,0.11)' stroke-width='1' stroke-dasharray='1.5 4.5' stroke-linecap='round'/%3E%3Ccircle cx='0.5' cy='0.5' r='1.1' fill='rgba(216,199,142,0.28)'/%3E%3C/svg%3E")`,
                      backgroundSize: 'clamp(44px, 3.88vw, 68px) clamp(44px, 3.88vw, 68px)',
                      backgroundPosition: 'top center',
                      WebkitMaskImage:
                        'linear-gradient(to bottom, transparent 0%, black 4%, black 97%, transparent 100%)',
                      maskImage:
                        'linear-gradient(to bottom, transparent 0%, black 4%, black 97%, transparent 100%)',
                    }}
                  />
                )}

                <LandingShowcase />

                <div id="evaluation-form" className="scroll-mt-24">
                  <FormInput onSubmit={handleStartEvaluation} isLoading={isPending} />
                </div>

                {history.length > 0 && (
                  <div id="history-section" className="scroll-mt-24 space-y-6 pt-4 border-t border-white/5">
                    <HistoryList
                      history={history}
                      onSelect={handleSelectHistoryItem}
                      onClear={handleClearHistory}
                    />
                  </div>
                )}

                <MethodologyFaqSection />
              </div>
            </motion.div>
          )}

          {step === 'loading' && (
            <motion.div
              key="loading"
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              className="pt-24 sm:pt-28"
            >
              <LoadingSkeleton startupName={startupName} />
            </motion.div>
          )}

          {step === 'result' && result && (
            <motion.div
              key="result"
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              className="pt-24 sm:pt-28"
            >
              <Dashboard
                result={result}
                onReset={handleReset}
                onForceRefresh={() =>
                  handleStartEvaluation(result.startupName, result.startupDescription, {
                    forceRefresh: true,
                  })
                }
              />
            </motion.div>
          )}
        </AnimatePresence>
      </main>

      <footer className="w-full py-12 md:py-16 border-t border-white/8 mt-auto relative z-10 bg-[#060706]">
        <div className="max-w-6xl mx-auto px-6 grid grid-cols-2 md:grid-cols-5 gap-8 mb-12">
          <div className="col-span-2 space-y-3">
            <button
              type="button"
              onClick={handleResetToHome}
              className="font-display font-semibold tracking-tight text-base text-[#F2F2EE] cursor-pointer select-none"
            >
              Venture<span className="text-[#D8C78E]">Metrics</span>
            </button>
            <p className="text-xs text-[#72766F] font-sans leading-relaxed max-w-xs">
              Claim-verified startup pitch evaluations backed by live web sources and deterministic scoring.
            </p>
          </div>

          <div className="space-y-3 text-xs">
            <h4 className="font-medium text-[#A8ABA4] font-display">Product</h4>
            <ul className="space-y-2 text-[#72766F] font-sans">
              <li><a href="#features" className="hover:text-[#F2F2EE] transition-colors">Report contents</a></li>
              <li><a href="#evaluation-form" className="hover:text-[#F2F2EE] transition-colors">Evaluate startup</a></li>
            </ul>
          </div>

          <div className="space-y-3 text-xs">
            <h4 className="font-medium text-[#A8ABA4] font-display">Technology</h4>
            <ul className="space-y-2 text-[#72766F] font-sans">
              <li><a href="https://ai.google.dev/" target="_blank" rel="noopener noreferrer" className="hover:text-[#F2F2EE] transition-colors">Google Gemini</a></li>
              <li><a href="https://www.convex.dev/" target="_blank" rel="noopener noreferrer" className="hover:text-[#F2F2EE] transition-colors">Convex</a></li>
            </ul>
          </div>

          <div className="space-y-3 text-xs">
            <h4 className="font-medium text-[#A8ABA4] font-display">Links</h4>
            <ul className="space-y-2 text-[#72766F] font-sans">
              <li><a href="https://aistudio.google.com/" target="_blank" rel="noopener noreferrer" className="hover:text-[#F2F2EE] transition-colors">Google AI Studio</a></li>
            </ul>
          </div>
        </div>

        <div className="max-w-6xl mx-auto px-6 pt-8 border-t border-white/6 flex flex-col sm:flex-row justify-between items-center gap-4 text-xs text-[#72766F] font-sans">
          <p>© 2026 Venture Metrics</p>
        </div>
      </footer>
    </>
  );

  return (
    <div className="flex flex-col flex-1 min-h-screen relative overflow-x-clip bg-[#060706] text-[#F2F2EE] selection:bg-[#D8C78E]/25 selection:text-white">
      <IntroLoader />
      <Navbar
        hasHistory={history.length > 0}
        onResetToHome={handleResetToHome}
        onNavigateSection={handleNavigateSection}
      />

      {step === 'input' ? (
        <HeroTransitionShowcase>{mainAndFooter}</HeroTransitionShowcase>
      ) : (
        mainAndFooter
      )}

      {step === 'input' && (
        <div className="fixed bottom-5 left-1/2 -translate-x-1/2 z-50 rounded-full bg-[#0B0D0C]/90 backdrop-blur-xl border border-white/12 px-3 py-1.5 shadow-2xl flex items-center gap-1.5 text-xs font-mono">
          <span className="text-[#72766F] pr-1">BG:</span>
          {([
            { id: 1 as const, label: 'Normal' },
            { id: 2 as const, label: 'Dotted Grid' },
          ]).map((opt) => (
            <button
              key={opt.id}
              type="button"
              onClick={() => setBgStyle(opt.id)}
              className={`h-6 px-2.5 rounded-full transition-colors cursor-pointer ${
                bgStyle === opt.id
                  ? 'bg-[#D8C78E] text-[#060706] font-semibold'
                  : 'text-[#A8ABA4] hover:text-[#F2F2EE]'
              }`}
            >
              {opt.id}
            </button>
          ))}
          <span className="text-[#A8ABA4] pl-1.5 border-l border-white/10">
            {bgStyle === 1 ? 'Normal' : 'Dotted Grid'}
          </span>
        </div>
      )}
    </div>
  );
}
