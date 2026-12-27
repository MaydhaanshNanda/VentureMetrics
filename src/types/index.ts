export type ClaimCategory =
  | 'Market'
  | 'Competition'
  | 'Business Model'
  | 'Traction/Tech';

export type ClaimVerdict =
  | 'Supported'
  | 'Partially Supported'
  | 'Unsupported'
  | 'Contradicted';

export interface ExtractedClaim {
  id: string;
  text: string;
  category: ClaimCategory;
  searchQuery: string;
}

export interface EvidenceItem {
  claimId: string;
  sourceTitle: string;
  sourceUrl: string;
  evidenceSnippet: string;
  provider: 'google_search' | 'tavily';
}

export interface VerifiedClaim {
  id: string;
  text: string;
  category: ClaimCategory;
  verdict: ClaimVerdict;
  reasoning: string;
  sourceTitle?: string;
  sourceUrl?: string;
  evidenceSnippet?: string;
}

export interface ScoreBreakdownItem {
  key: string;
  label: string;
  category: 'overall' | 'market' | 'scalability';
  points: number;
  maxPoints: number;
  rationale: string;
}

export interface PipelineTelemetry {
  modelUsed: string;
  stageLatenciesMs: {
    extract: number;
    retrieve: number;
    verify: number;
  };
  totalLatencyMs: number;
  inputTokens: number;
  outputTokens: number;
  estimatedCostUsd: number;
  sourcesRetrievedCount: number;
  cacheHit: boolean;
  evaluatedAt: number;
}

export interface RevenueModel {
  model: string;
  description: string;
  viability: 'High' | 'Medium' | 'Low';
}

export interface Risk {
  risk: string;
  impact: 'High' | 'Medium' | 'Low';
  mitigation: string;
}

export interface Competitor {
  name: string;
  differentiation: string;
}

export interface EvaluationResult {
  startupName: string;
  startupDescription: string;
  overallScore: number;
  marketPotentialScore: number;
  marketPotentialAnalysis: string;
  scalabilityScore: number;
  scalabilityAnalysis: string;
  revenueModels: RevenueModel[];
  majorRisks: Risk[];
  competitors: Competitor[];
  summary: string;
  pitchHash?: string;
  claims?: VerifiedClaim[];
  scoreBreakdown?: ScoreBreakdownItem[];
  telemetry?: PipelineTelemetry;
}
