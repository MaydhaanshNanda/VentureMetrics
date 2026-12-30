import {
  Competitor,
  RevenueModel,
  Risk,
  ScoreBreakdownItem,
  VerifiedClaim,
} from '@/types';

export interface DeterministicScoreInput {
  claims: VerifiedClaim[];
  revenueModels: RevenueModel[];
  majorRisks: Risk[];
  competitors: Competitor[];
}

export interface DeterministicScoreOutput {
  overallScore: number;
  marketPotentialScore: number;
  scalabilityScore: number;
  scoreBreakdown: ScoreBreakdownItem[];
}

function clampScore(value: number): number {
  return Math.max(0, Math.min(100, Math.round(value)));
}

function verdictWeight(verdict: VerifiedClaim['verdict']): number {
  switch (verdict) {
    case 'Supported':
      return 1;
    case 'Partially Supported':
      return 0.6;
    case 'Unsupported':
      return 0.25;
    case 'Contradicted':
      return 0;
  }
}

export function computeDeterministicScores(
  input: DeterministicScoreInput
): DeterministicScoreOutput {
  const { claims, revenueModels, majorRisks, competitors } = input;
  const totalClaims = claims.length || 1;

  // Claim support ratio across all claims
  const allSupportRatio =
    claims.length === 0
      ? 0.25
      : claims.reduce((sum, c) => sum + verdictWeight(c.verdict), 0) /
        totalClaims;

  // Market-focused claim support ratio (falls back to all claims if no Market claims)
  const marketClaims = claims.filter((c) => c.category === 'Market');
  const marketSupportRatio =
    marketClaims.length === 0
      ? allSupportRatio
      : marketClaims.reduce((sum, c) => sum + verdictWeight(c.verdict), 0) /
        marketClaims.length;

  // Traction/Tech claim support ratio (falls back to all claims if none)
  const techClaims = claims.filter((c) => c.category === 'Traction/Tech');
  const techSupportRatio =
    techClaims.length === 0
      ? allSupportRatio
      : techClaims.reduce((sum, c) => sum + verdictWeight(c.verdict), 0) /
        techClaims.length;

  // Citation coverage: % of claims backed by a valid URL + snippet
  const citedCount = claims.filter(
    (c) => Boolean(c.sourceUrl && c.evidenceSnippet)
  ).length;
  const citationCoverage = claims.length === 0 ? 0 : citedCount / totalClaims;

  // Risk penalty based on impact distribution
  const highRiskCount = majorRisks.filter((r) => r.impact === 'High').length;
  const medRiskCount = majorRisks.filter((r) => r.impact === 'Medium').length;
  const lowRiskCount = majorRisks.filter((r) => r.impact === 'Low').length;
  const riskPenalty = Math.min(
    40,
    highRiskCount * 10 + medRiskCount * 5 + lowRiskCount * 2
  );
  const riskHeadroomPoints = Math.round(((40 - riskPenalty) / 40) * 20);

  // Market Potential (0-100): Base 10 + Market Support 45 + Citation Coverage 25 + Risk Headroom 20
  const marketBase = 10;
  const marketSupportPoints = Math.round(marketSupportRatio * 45);
  const marketCitationPoints = Math.round(citationCoverage * 25);
  const marketPotentialScore = clampScore(
    marketBase + marketSupportPoints + marketCitationPoints + riskHeadroomPoints
  );

  // Revenue model viability distribution (High=15, Medium=9, Low=3, capped at 40)
  // Scale down when weighted claim support ratio < 0.3 so unverified pitches can't earn high revenue points
  const revenuePointsRaw = revenueModels.reduce((sum, rm) => {
    if (rm.viability === 'High') return sum + 15;
    if (rm.viability === 'Medium') return sum + 9;
    return sum + 3;
  }, 0);
  const revenueMultiplier = allSupportRatio < 0.3 ? allSupportRatio / 0.3 : 1;
  const revenuePoints = Math.round(
    Math.min(40, revenuePointsRaw) * revenueMultiplier
  );

  // Competitor differentiation completeness (5 distinct competitors with detail = full 25)
  const validCompetitors = competitors.filter(
    (c) => c.name.trim().length > 0 && c.differentiation.trim().length >= 15
  ).length;
  const competitorPoints = Math.min(25, validCompetitors * 5);

  // Traction/Tech support points (up to 25)
  const techSupportPoints = Math.round(techSupportRatio * 25);

  // Scalability (0-100): Base 10 + Revenue 40 + Competitor Moat 25 + Tech Support 25
  const scalabilityBase = 10;
  const scalabilityScore = clampScore(
    scalabilityBase + revenuePoints + competitorPoints + techSupportPoints
  );

  // Overall Score (0-100): 35% Market + 30% Scalability + 25% Claim Support + 10% Risk Profile
  const overallMarketWeighted = Math.round(marketPotentialScore * 0.35);
  const overallScalabilityWeighted = Math.round(scalabilityScore * 0.3);
  const overallClaimWeighted = Math.round(allSupportRatio * 25);
  const overallRiskWeighted = Math.round(((100 - riskPenalty) / 100) * 10);

  const overallScore = clampScore(
    overallMarketWeighted +
      overallScalabilityWeighted +
      overallClaimWeighted +
      overallRiskWeighted
  );

  const contradictedCount = claims.filter(
    (c) => c.verdict === 'Contradicted'
  ).length;

  const scoreBreakdown: ScoreBreakdownItem[] = [
    // Market breakdown
    {
      key: 'market_claim_support',
      label: 'Market Claim Support',
      category: 'market',
      points: marketSupportPoints,
      maxPoints: 45,
      rationale: `${marketClaims.length || totalClaims} evaluated claim(s) weighted by verification verdict`,
    },
    {
      key: 'market_citation_coverage',
      label: 'Live Citation Coverage',
      category: 'market',
      points: marketCitationPoints,
      maxPoints: 25,
      rationale: `${citedCount}/${claims.length} claims backed by retrieved URL & snippet`,
    },
    {
      key: 'market_risk_headroom',
      label: 'Risk Headroom',
      category: 'market',
      points: riskHeadroomPoints,
      maxPoints: 20,
      rationale: `${highRiskCount} high, ${medRiskCount} medium, ${lowRiskCount} low impact risks`,
    },
    // Scalability breakdown
    {
      key: 'scalability_revenue_viability',
      label: 'Revenue Model Viability',
      category: 'scalability',
      points: revenuePoints,
      maxPoints: 40,
      rationale: `${revenueModels.filter((r) => r.viability === 'High').length} High, ${revenueModels.filter((r) => r.viability === 'Medium').length} Medium, ${revenueModels.filter((r) => r.viability === 'Low').length} Low${revenueMultiplier < 1 ? ` (scaled to ${Math.round(revenueMultiplier * 100)}% due to low claim support)` : ''}`,
    },
    {
      key: 'scalability_competitor_moat',
      label: 'Competitor Differentiation',
      category: 'scalability',
      points: competitorPoints,
      maxPoints: 25,
      rationale: `${validCompetitors} competitor(s) mapped with clear differentiation`,
    },
    {
      key: 'scalability_tech_support',
      label: 'Traction & Tech Support',
      category: 'scalability',
      points: techSupportPoints,
      maxPoints: 25,
      rationale: `${techClaims.length || totalClaims} claim(s) checked against evidence`,
    },
    // Overall breakdown
    {
      key: 'overall_market',
      label: 'Market Potential (35%)',
      category: 'overall',
      points: overallMarketWeighted,
      maxPoints: 35,
      rationale: `35% weight of ${marketPotentialScore}/100`,
    },
    {
      key: 'overall_scalability',
      label: 'Scalability (30%)',
      category: 'overall',
      points: overallScalabilityWeighted,
      maxPoints: 30,
      rationale: `30% weight of ${scalabilityScore}/100`,
    },
    {
      key: 'overall_claims',
      label: 'Claim Support Ratio (25%)',
      category: 'overall',
      points: overallClaimWeighted,
      maxPoints: 25,
      rationale: `${Math.round(allSupportRatio * 100)}% weighted support (${contradictedCount} contradicted)`,
    },
    {
      key: 'overall_risk',
      label: 'Risk Profile (10%)',
      category: 'overall',
      points: overallRiskWeighted,
      maxPoints: 10,
      rationale: `Risk penalty ${riskPenalty}/40 applied`,
    },
  ];

  return {
    overallScore,
    marketPotentialScore,
    scalabilityScore,
    scoreBreakdown,
  };
}
