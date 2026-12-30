import ScrollReveal from './ScrollReveal';

const PIPELINE_STAGES = [
  {
    id: '01',
    title: 'Extract claims',
    description: 'Splits any pitch into 5–8 testable assertions.',
    trace: 'extractClaims.ts · JSON schema',
  },
  {
    id: '02',
    title: 'Live retrieval',
    description: 'Pulls 15–18 sources via Tavily (Gemini fallback).',
    trace: 'retrieveEvidence.ts · 15–18 sources',
  },
  {
    id: '03',
    title: 'Verify & score',
    description: 'Strips unverified URLs and scores with fixed weights.',
    trace: 'scoring.ts · 35 / 30 / 25 / 10',
  },
] as const;

const FEATURE_MODULES = [
  {
    num: '01',
    coord: 'A1',
    title: 'Claim extraction',
    detail: '5–8 testable claims per pitch.',
    mechanism: '5–8 claims',
  },
  {
    num: '02',
    coord: 'A2',
    title: 'Live web citations',
    detail: 'Tavily search (Gemini fallback) with verbatim quotes.',
    mechanism: 'Tavily + Grounding',
  },
  {
    num: '03',
    coord: 'A3',
    title: 'Deterministic scoring',
    detail: 'Fixed TypeScript rubric, no LLM guesses.',
    mechanism: 'scoring.ts',
  },
  {
    num: '04',
    coord: 'B1',
    title: 'Risk matrix',
    detail: 'Key risks ranked by severity and mitigation.',
    mechanism: '3-tier severity',
  },
  {
    num: '05',
    coord: 'B2',
    title: 'Competitor verification',
    detail: 'Live SERP mapping of direct and indirect rivals.',
    mechanism: 'live SERP',
  },
  {
    num: '06',
    coord: 'B3',
    title: 'Pipeline telemetry',
    detail: 'Latency, tokens, cost, and cache hits.',
    mechanism: 'SHA-256 cache',
  },
] as const;

const BENCHMARKS = [
  {
    value: '100%',
    label: 'Citation Faithfulness',
    note: 'every non-unsupported claim backed by a verified URL',
  },
  {
    value: '0.25',
    label: 'Score Determinism Variance',
    note: 'across 3 repeated runs',
  },
  {
    value: '15–18',
    label: 'Live Sources / Pitch',
    note: 'retrieved via Tavily live web search',
  },
  {
    value: '$0.0014',
    label: 'Avg Cost / Audit',
    note: '~6.7s unthrottled latency',
  },
] as const;

export default function LandingShowcase() {
  return (
    <div className="space-y-28 md:space-y-36">
      <section
        id="how-it-works"
        aria-labelledby="how-it-works-heading"
        className="scroll-mt-24 grid grid-cols-1 lg:grid-cols-12 gap-10 lg:gap-16 items-start"
      >
        <div className="lg:col-span-5 lg:sticky lg:top-28 space-y-4">
          <span className="font-mono text-xs text-[#D8C78E] block">Pipeline</span>
          <ScrollReveal
            id="how-it-works-heading"
            mode="scrub"
            splitBy="words"
            effect="fade"
            highlightColor="#D8C78E"
            baseOpacity={0.12}
            baseRotation={2}
            enableBlur={true}
            blurStrength={4}
            stagger={0.05}
            smoothing={0.25}
            rotationEnd="center 35%"
            wordAnimationEnd="center 35%"
            containerClassName="m-0"
            textClassName="text-4xl md:text-5xl font-semibold font-display text-[#F2F2EE] tracking-tight leading-[1.08]"
          >
            Three stages. Zero invented citations.
          </ScrollReveal>
          <p className="text-sm text-[#A8ABA4] font-sans leading-relaxed max-w-sm">
            Isolates claims, checks live sources, scores in TypeScript.
          </p>
        </div>

        <div className="lg:col-span-7 divide-y divide-white/10 border-t border-white/10">
          {PIPELINE_STAGES.map((stage) => (
            <article key={stage.id} className="py-10 md:py-12 space-y-5">
              <div className="flex items-baseline gap-6">
                <span className="text-6xl font-bold font-display text-[#D8C78E] tabular-nums leading-none select-none">
                  {stage.id}
                </span>
                <div className="space-y-3 max-w-lg">
                  <h3 className="text-2xl font-medium font-display text-[#F2F2EE] tracking-tight">
                    {stage.title}
                  </h3>
                  <p className="text-sm md:text-base text-[#A8ABA4] font-sans leading-relaxed">
                    {stage.description}
                  </p>
                  <p className="font-mono text-sm text-[#8E928A] pt-1">
                    {stage.trace}
                  </p>
                </div>
              </div>
            </article>
          ))}
        </div>
      </section>

      <section
        id="features"
        aria-labelledby="features-heading"
        className="scroll-mt-24 space-y-6"
      >
        <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-2">
          <div className="space-y-1.5">
            <span className="font-mono text-xs text-[#D8C78E] block">Coordinate matrix</span>
            <ScrollReveal
              id="features-heading"
              mode="scrub"
              splitBy="words"
              effect="fade"
              highlightColor="#D8C78E"
              baseOpacity={0.12}
              baseRotation={0}
              enableBlur={true}
              blurStrength={4}
              stagger={0.05}
              smoothing={0.25}
              wordAnimationEnd="center 40%"
              containerClassName="m-0"
              textClassName="text-2xl md:text-3xl font-semibold font-display text-[#F2F2EE] tracking-tight"
            >
              What each evaluation includes
            </ScrollReveal>
          </div>
          <span className="font-mono text-xs text-[#72766F]">A1 — B3</span>
        </div>

        <div
          className="relative grid grid-cols-1 md:grid-cols-3 border border-white/12 bg-[#060908]"
          style={{
            backgroundImage:
              'linear-gradient(to right, rgba(216,199,142,0.03) 1px, transparent 1px), linear-gradient(to bottom, rgba(216,199,142,0.03) 1px, transparent 1px)',
            backgroundSize: '32px 32px',
          }}
        >
          {FEATURE_MODULES.map((mod, idx) => (
            <div
              key={mod.num}
              className={`group relative p-6 md:p-7 space-y-4 border-white/12 ${
                idx < 3 ? 'md:border-b' : ''
              } ${idx % 3 !== 0 ? 'md:border-l' : ''} ${
                idx < 5 ? 'border-b md:border-b-0' : ''
              } hover:bg-[#0C0E0D]/80 transition-colors`}
            >
              <span
                aria-hidden="true"
                className="pointer-events-none absolute top-0 left-0 w-2.5 h-2.5 border-t border-l border-transparent group-hover:border-[#D8C78E] transition-colors"
              />
              <span
                aria-hidden="true"
                className="pointer-events-none absolute bottom-0 right-0 w-2.5 h-2.5 border-b border-r border-transparent group-hover:border-[#D8C78E] transition-colors"
              />
              <div className="flex items-center justify-between font-mono text-xs text-[#72766F]">
                <span className="text-[#D8C78E] tabular-nums">{mod.num}</span>
                <span>{mod.coord}</span>
              </div>
              <div className="space-y-2">
                <h3 className="text-base font-medium font-display text-[#F2F2EE]">
                  {mod.title}
                </h3>
                <p className="text-sm text-[#A8ABA4] font-sans leading-relaxed">
                  {mod.detail}
                </p>
              </div>
              <div className="font-mono text-xs text-[#8E928A] pt-1">
                {mod.mechanism}
              </div>
            </div>
          ))}
        </div>
      </section>

      <section
        id="benchmarks"
        aria-labelledby="benchmarks-heading"
        className="scroll-mt-24 space-y-6"
      >
        <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-2">
          <div className="space-y-1.5">
            <span className="font-mono text-xs text-[#D8C78E] block">Benchmarks</span>
            <ScrollReveal
              id="benchmarks-heading"
              mode="scrub"
              splitBy="words"
              effect="fade"
              highlightColor="#D8C78E"
              baseOpacity={0.12}
              baseRotation={0}
              enableBlur={true}
              blurStrength={4}
              stagger={0.05}
              smoothing={0.25}
              wordAnimationEnd="bottom bottom"
              containerClassName="m-0"
              textClassName="text-2xl md:text-3xl font-semibold font-display text-[#F2F2EE] tracking-tight"
            >
              Measured across live search runs
            </ScrollReveal>
          </div>
          <span className="font-mono text-xs text-[#72766F]">evals/results.json</span>
        </div>

        <div className="rounded-2xl border border-white/10 bg-[#0C0E0D] grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 divide-y sm:divide-y-0 lg:divide-x divide-white/8">
          {BENCHMARKS.map((stat, idx) => (
            <div key={stat.label} className="p-6 flex flex-col justify-between gap-5">
              <div className="space-y-1.5">
                <div className="text-3xl md:text-4xl font-semibold font-display text-[#D8C78E] tabular-nums tracking-tight">
                  {stat.value}
                </div>
                <div className="text-sm font-medium font-display text-[#F2F2EE]">
                  {stat.label}
                </div>
                <p className="text-xs text-[#72766F] font-sans leading-relaxed">
                  {stat.note}
                </p>
              </div>

              {idx === 0 && (
                <div className="h-[2px] w-full bg-[#D8C78E]" aria-hidden="true" />
              )}
              {idx === 1 && (
                <div className="relative h-[6px] flex items-center" aria-hidden="true">
                  <div className="h-px w-full bg-white/15" />
                  <div className="absolute left-1/2 -translate-x-1/2 w-5 h-[4px] border-x border-[#D8C78E] bg-[#D8C78E]/25" />
                </div>
              )}
              {idx === 2 && (
                <div className="flex items-center justify-between gap-1" aria-hidden="true">
                  {Array.from({ length: 16 }).map((_, i) => (
                    <span key={i} className="h-[6px] w-px bg-[#D8C78E]/75" />
                  ))}
                </div>
              )}
              {idx === 3 && (
                <div className="relative h-[6px] flex items-center" aria-hidden="true">
                  <div className="h-px w-full bg-white/15" />
                  <span className="absolute left-[14%] w-1.5 h-1.5 rounded-full bg-[#D8C78E]" />
                </div>
              )}
            </div>
          ))}
        </div>
      </section>
    </div>
  );
}
