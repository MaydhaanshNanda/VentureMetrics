'use client';

import React, { useState, useEffect } from 'react';
import FormInput from '@/components/FormInput';
import LoadingSkeleton from '@/components/LoadingSkeleton';
import Dashboard from '@/components/Dashboard';
import HistoryList from '@/components/HistoryList';
import GlassCard from '@/components/GlassCard';
import IntroLoader from '@/components/IntroLoader';
import TechText from '@/components/TechText';

import { evaluateStartupAction, getPitchHashAction } from './actions';
import { EvaluationResult } from '@/types';
import { SignInButton, SignUpButton, UserButton, useAuth, useUser } from "@clerk/nextjs";
import { useConvex, useMutation, useQuery } from "convex/react";
import { api } from "../../convex/_generated/api";
import { Id } from "../../convex/_generated/dataModel";
import {
  Sparkles,
  Terminal,
  ShieldAlert,
  TrendingUp,
  DollarSign,
  Users,
  ShieldCheck,
  Compass,
  Award,
  ArrowRight
} from 'lucide-react';
import { motion, AnimatePresence } from 'framer-motion';



export default function Home() {
  const { isSignedIn, userId: clerkId } = useAuth();
  const { user } = useUser();

  // Convex hooks (server-verified Clerk JWT identity)
  const convex = useConvex();
  const upsertUser = useMutation(api.users.upsertUser);
  const saveEvaluation = useMutation(api.evaluations.saveEvaluation);
  const convexEvaluations = useQuery(
    api.evaluations.getMyEvaluations,
    isSignedIn ? {} : "skip"
  );
  const [step, setStep] = useState<'input' | 'loading' | 'result'>('input');
  const [startupName, setStartupName] = useState('');
  const [startupDescription, setStartupDescription] = useState('');
  const [result, setResult] = useState<EvaluationResult | null>(null);
  const [localHistory, setLocalHistory] = useState<EvaluationResult[]>([]);
  const [error, setError] = useState<string | null>(null);
  const [isPending, setIsPending] = useState(false);

  // Mouse spotlight positioning and parallax depth offsets
  const [mousePosition, setMousePosition] = useState({ x: 0, y: 0 });
  const [windowSize, setWindowSize] = useState({ width: 1200, height: 800 });
  const [isScrolled, setIsScrolled] = useState(false);

  useEffect(() => {
    if (typeof window === 'undefined') return;

    setWindowSize({ width: window.innerWidth, height: window.innerHeight });

    const handleResize = () => {
      setWindowSize({ width: window.innerWidth, height: window.innerHeight });
    };

    const handleScroll = () => {
      setIsScrolled(window.scrollY > 20);
    };

    const handleMouseMove = (e: MouseEvent) => {
      setMousePosition({ x: e.clientX, y: e.clientY });
    };

    window.addEventListener('resize', handleResize);
    window.addEventListener('scroll', handleScroll);
    window.addEventListener('mousemove', handleMouseMove);

    return () => {
      window.removeEventListener('resize', handleResize);
      window.removeEventListener('scroll', handleScroll);
      window.removeEventListener('mousemove', handleMouseMove);
    };
  }, []);

  const parallaxX = (mousePosition.x - windowSize.width / 2) * 0.015;
  const parallaxY = (mousePosition.y - windowSize.height / 2) * 0.015;

  // Load history from LocalStorage on client mount (used when signed out)
  useEffect(() => {
    try {
      const stored = localStorage.getItem('startup_evaluator_history');
      if (stored) {
        setLocalHistory(JSON.parse(stored));
      }
    } catch (e) {
      console.error('Failed to parse history from localStorage', e);
    }
  }, []);
  // Sync Clerk user to Convex on sign-in
  useEffect(() => {
    if (!isSignedIn || !clerkId || !user) return;
    upsertUser({
      email: user.emailAddresses[0]?.emailAddress ?? "",
      name: user.fullName ?? undefined,
      imageUrl: user.imageUrl ?? undefined,
    }).catch(console.error);
  }, [isSignedIn, clerkId, user, upsertUser]);

  // Use Convex evaluations when signed in, localStorage otherwise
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


  const handleStartEvaluation = async (
    name: string,
    description: string,
    options?: { forceRefresh?: boolean }
  ) => {
    setStartupName(name);
    setStartupDescription(description);
    setError(null);
    setStep('loading');
    setIsPending(true);

    try {
      const pitchHash = await getPitchHashAction(name, description);

      // Check Convex cache (and localStorage cache when signed out) before calling Gemini
      if (!options?.forceRefresh) {
        try {
          const cacheStart = performance.now();
          const cachedEvaluation = await convex.query(
            api.evaluations.getCachedByPitchHash,
            { pitchHash }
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

      // Enforce per-user rate limit BEFORE burning Gemini tokens
      if (isSignedIn && clerkId) {
        try {
          const rateLimit = await convex.query(api.evaluations.getRateLimitStatus, {});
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

      const response = await evaluateStartupAction(name, description);

      if (response.success) {
        const evaluationData = response.data;
        setResult(evaluationData);

        if (isSignedIn && clerkId) {
          // Save to Convex for authenticated users
          try {
            await saveEvaluation({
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
            });
          } catch (convexErr) {
            console.error('Failed to save to Convex:', convexErr);
          }
        } else {
          // Fall back to localStorage for anonymous users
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
    setStartupDescription(item.startupDescription);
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

  const handleViewSample = () => {
    handleStartEvaluation(
      "NexusDoc",
      "An agentic AI documentation assistant that crawls software repositories, traces execution graphs, and generates interactive developer portals with self-updating code examples."
    );
  };

  const handleScrollToForm = () => {
    const element = document.getElementById('evaluation-form');
    if (element) {
      element.scrollIntoView({ behavior: 'smooth' });
    }
  };

  // Framer Motion entry animations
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

  return (
    <div className="flex flex-col flex-1 min-h-screen relative overflow-hidden bg-black text-slate-100 selection:bg-white/20 selection:text-white">
      <IntroLoader />
      {/* Hero Background Image */}
      <div className="pointer-events-none fixed inset-0 z-0">
        <img
          src="/Hero.webp"
          alt=""
          aria-hidden="true"
          className="w-full h-full object-cover object-center"
        />
        <div className="absolute inset-0 bg-black/25" />
      </div>

      {/* Mouse Follow Spotlight */}
      <div
        className="pointer-events-none fixed inset-0 z-30 transition-opacity duration-300 opacity-60"
        style={{
          background: `radial-gradient(600px circle at ${mousePosition.x}px ${mousePosition.y}px, rgba(255, 255, 255, 0.04), transparent 85%)`
        }}
      />

      {/* Main Container */}
      <main className="flex-1 max-w-6xl w-full mx-auto px-6 py-6 md:py-12 flex flex-col justify-center relative z-10">
        <AnimatePresence mode="wait">
          {step === 'input' && (
            <motion.div
              variants={containerVariants}
              initial="hidden"
              animate="visible"
              exit="hidden"
              className="space-y-28 md:space-y-36"
            >
              {/* Centered Hero Title */}
              <div className="min-h-[70vh] flex flex-col items-center justify-center text-center select-none px-4">
                <h1 className="flex flex-col items-center">
                  <span
                    className="text-8xl sm:text-[8.5rem] md:text-[11.5rem] lg:text-[13.5rem] leading-[0.7] tracking-normal -mb-6 sm:-mb-8 md:-mb-12 lg:-mb-14 relative z-10"
                    style={{
                      fontFamily: 'var(--font-corinthia), cursive',
                      color: '#D8C78E',
                      textShadow: '0 4px 14px rgba(0, 0, 0, 0.3)',
                    }}
                  >
                    Venture
                  </span>
                  <div className="w-[min(92vw,760px)] h-[160px] sm:h-[200px] md:h-[240px] relative">
                    <TechText
                      text="Metrics"
                      fontWeight={800}
                      fontSize={180}
                      color="#F7F7F7"
                      accentColor="#D8C78E"
                      reveal="letter"
                      dashLength={4}
                      dashGap={2}
                      specks={15}
                      intro="none"
                      introDuration={2}
                      clickKick
                      guides={false}
                      className="font-sans"
                    />
                  </div>
                </h1>
              </div>

              {/* Error Banner */}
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

              {/* Command Interface / Form Section */}
              <div id="evaluation-form" className="scroll-mt-24 space-y-10 mt-16">
                <div className="text-center space-y-4 max-w-[760px] mx-auto">
                  <h2 className="text-[42px] md:text-[64px] font-extrabold font-display leading-[1.1] tracking-tight text-transparent bg-clip-text bg-gradient-to-r from-blue-400 to-cyan-300">
                    Tell us about your startup.
                  </h2>
                  <p className="text-lg md:text-[22px] text-[#A1A1AA] leading-relaxed font-sans font-normal max-w-[760px] mx-auto">
                    We'll analyze your idea across market demand, competition, scalability, revenue potential, execution risk, and much more—then generate a comprehensive venture intelligence report in seconds.
                  </p>
                </div>

                <FormInput onSubmit={handleStartEvaluation} isLoading={isPending} />
              </div>

              {/* Analysis Preview Section */}
              <div id="features" className="space-y-12 scroll-mt-24">
                <div className="text-center space-y-3 max-w-lg mx-auto">
                  <span className="text-[10px] font-bold tracking-widest text-slate-400 uppercase font-display block">
                    Venture Intelligence Report
                  </span>
                  <h2 className="text-2xl md:text-3xl font-bold font-display text-white">
                    You'll receive
                  </h2>
                  <p className="text-sm text-slate-400 leading-relaxed font-sans">
                    A comprehensive, multi-dimensional assessment of your business model before you write a single line of code.
                  </p>
                </div>

                <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
                  {/* Card 1 */}
                  <GlassCard className="p-6 rounded-2xl" maxTilt={3} style={{ borderColor: 'rgba(56, 189, 248, 0.4)' }}>
                    <div className="w-10 h-10 rounded-xl bg-white/5 flex items-center justify-center border border-white/10 text-white">
                      <TrendingUp className="w-5 h-5" />
                    </div>
                    <h3 className="font-semibold font-display text-slate-200 text-base">Claim Extraction</h3>
                    <p className="text-xs text-slate-400 leading-relaxed font-sans">
                      Parses every pitch into 5–8 atomic, verifiable claims across market, competition, business model, and tech.
                    </p>
                  </GlassCard>
                  {/* Card 2 */}
                  <GlassCard className="p-6 rounded-2xl" maxTilt={3} style={{ borderColor: 'rgba(56, 189, 248, 0.4)' }}>
                    <div className="w-10 h-10 rounded-xl bg-white/5 flex items-center justify-center border border-white/10 text-white">
                      <Compass className="w-5 h-5" />
                    </div>
                    <h3 className="font-semibold font-display text-slate-200 text-base">Live Web Citations</h3>
                    <p className="text-xs text-slate-400 leading-relaxed font-sans">
                      Retrieves real external sources via Google Search Grounding (with optional Tavily fallback) and quotes verbatim snippets.
                    </p>
                  </GlassCard>
                  {/* Card 3 */}
                  <GlassCard className="p-6 rounded-2xl" maxTilt={3} style={{ borderColor: 'rgba(56, 189, 248, 0.4)' }}>
                    <div className="w-10 h-10 rounded-xl bg-white/5 flex items-center justify-center border border-white/10 text-white">
                      <Award className="w-5 h-5" />
                    </div>
                    <h3 className="font-semibold font-display text-slate-200 text-base">Deterministic Scoring</h3>
                    <p className="text-xs text-slate-400 leading-relaxed font-sans">
                      Transparent rubric weights computed in TypeScript—never guessed by an LLM—with full point-by-point breakdowns.
                    </p>
                  </GlassCard>
                  {/* Card 4 */}
                  <GlassCard className="p-6 rounded-2xl" maxTilt={3} style={{ borderColor: 'rgba(56, 189, 248, 0.4)' }}>
                    <div className="w-10 h-10 rounded-xl bg-white/5 flex items-center justify-center border border-white/10 text-white">
                      <ShieldCheck className="w-5 h-5" />
                    </div>
                    <h3 className="font-semibold font-display text-slate-200 text-base">Risk Matrix</h3>
                    <p className="text-xs text-slate-400 leading-relaxed font-sans">
                      Identifies regulatory, execution, and market entry risks ranked by impact with practical mitigation strategies.
                    </p>
                  </GlassCard>
                  {/* Card 5 */}
                  <GlassCard className="p-6 rounded-2xl" maxTilt={3} style={{ borderColor: 'rgba(56, 189, 248, 0.4)' }}>
                    <div className="w-10 h-10 rounded-xl bg-white/5 flex items-center justify-center border border-white/10 text-white">
                      <Users className="w-5 h-5" />
                    </div>
                    <h3 className="font-semibold font-display text-slate-200 text-base">Competitor Verification</h3>
                    <p className="text-xs text-slate-400 leading-relaxed font-sans">
                      Maps direct and indirect competitors with differentiation strategies cross-checked against live search results.
                    </p>
                  </GlassCard>
                  {/* Card 6 */}
                  <GlassCard className="p-6 rounded-2xl" maxTilt={3} style={{ borderColor: 'rgba(56, 189, 248, 0.4)' }}>
                    <div className="w-10 h-10 rounded-xl bg-white/5 flex items-center justify-center border border-white/10 text-white">
                      <DollarSign className="w-5 h-5" />
                    </div>
                    <h3 className="font-semibold font-display text-slate-200 text-base">Pipeline Telemetry</h3>
                    <p className="text-xs text-slate-400 leading-relaxed font-sans">
                      Tracks stage latencies, tokens used, estimated cost, sources retrieved, and Convex SHA-256 cache hits on every run.
                    </p>
                  </GlassCard>
                </div>
              </div>



              {/* Local History */}
              {history.length > 0 && (
                <div className="space-y-6 pt-4 border-t border-white/5">
                  <HistoryList
                    history={history}
                    onSelect={handleSelectHistoryItem}
                    onClear={handleClearHistory}
                  />
                </div>
              )}
            </motion.div>
          )}

          {step === 'loading' && (
            <motion.div
              key="loading"
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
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

      {/* Minimal Directory Footer */}
      <footer className="w-full py-12 md:py-16 border-t border-white/5 mt-auto relative z-10 bg-black/10 backdrop-blur-md">
        <div className="max-w-6xl mx-auto px-6 grid grid-cols-2 md:grid-cols-5 gap-8 mb-12">
          <div className="col-span-2 space-y-4">
            <div className="flex items-center gap-2.5 cursor-pointer select-none" onClick={handleReset}>
              <div className="w-8 h-8 rounded-lg bg-white border border-white/10 flex items-center justify-center">
                <Sparkles className="w-4.5 h-4.5 text-black" />
              </div>
              <span className="font-display font-extrabold tracking-tight text-white text-base">
                Venture<span className="text-slate-400">Metrics</span>
              </span>
            </div>
            <p className="text-xs text-slate-500 font-sans leading-relaxed max-w-xs">
              Know if your startup will work before you build it. VC-grade venture intelligence in under 30 seconds.
            </p>
          </div>

          <div className="space-y-3 text-xs">
            <h4 className="font-bold text-slate-400 font-display tracking-widest uppercase">Product</h4>
            <ul className="space-y-2 text-slate-500 font-sans">
              <li><a href="#features" className="hover:text-slate-300 transition-colors">Features</a></li>
              <li><a href="#evaluation-form" className="hover:text-slate-300 transition-colors">Evaluate Startup</a></li>
            </ul>
          </div>

          <div className="space-y-3 text-xs">
            <h4 className="font-bold text-slate-400 font-display tracking-widest uppercase">Technology</h4>
            <ul className="space-y-2 text-slate-500 font-sans">
              <li><a href="https://ai.google.dev/" target="_blank" rel="noopener noreferrer" className="hover:text-slate-300 transition-colors">Google Gemini</a></li>
              <li><a href="https://www.convex.dev/" target="_blank" rel="noopener noreferrer" className="hover:text-slate-300 transition-colors">Convex</a></li>
            </ul>
          </div>

          <div className="space-y-3 text-xs">
            <h4 className="font-bold text-slate-400 font-display tracking-widest uppercase">Links</h4>
            <ul className="space-y-2 text-slate-500 font-sans">
              <li><a href="https://aistudio.google.com/" target="_blank" rel="noopener noreferrer" className="hover:text-slate-300 transition-colors">Google AI Studio</a></li>
            </ul>
          </div>
        </div>

        <div className="max-w-6xl mx-auto px-6 pt-8 border-t border-white/5 flex flex-col sm:flex-row justify-between items-center gap-4 text-xs text-slate-500 font-sans">
          <p>© 2026 Venture Metrics. Grounded claim verification powered by Google Gemini & Convex.</p>
        </div>
      </footer>
    </div>
  );
}
