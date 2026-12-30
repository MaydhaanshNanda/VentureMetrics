# VentureMetrics

A **Grounded Startup Claim-Verification & Evaluation Engine** built with **Next.js 16**, **Google Gemini (`@google/genai`)**, **Convex**, and **Clerk**. Submit a startup pitch to extract atomic claims, verify them against live web search evidence, and compute transparent deterministic scores with full pipeline telemetry.

---

## Architecture

```mermaid
flowchart LR
  A["Startup Pitch<br/>(Name + Description)"] --> B["SHA-256 pitchHash"]
  B --> C{"Convex Cache<br/>(unless forceRefresh)"}
  C -- Hit --> D["Return Cached Report<br/>cacheHit: true"]
  C -- Miss --> E["Stage 1: extractClaims<br/>5–8 atomic claims + queries"]
  E --> F["Stage 2: retrieveEvidence<br/>Tavily Live Web Search<br/>(+ Google Search Grounding fallback)"]
  F --> G["Stage 3: verifyClaims<br/>Verdict + exact snippet + URL"]
  G --> H["Deterministic Scoring<br/>src/lib/scoring.ts"]
  H --> I["Telemetry & Save<br/>Convex DB / localStorage"]
```

---

## Deterministic Scoring Rubric

Gemini **never** guesses numeric scores. All scores are computed deterministically in [`src/lib/scoring.ts`](src/lib/scoring.ts):

| Score | Formula / Weights |
| :--- | :--- |
| **Market Potential (0–100)** | Base `10` + Market Claim Support (`0–45`) + Live Citation Coverage (`0–25`) + Risk Headroom (`0–20`) |
| **Scalability (0–100)** | Base `10` + Revenue Model Viability (`0–40`; High=+15, Med=+9, Low=+3, scaled by `supportRatio / 0.3` when `< 0.3`) + Competitor Differentiation (`0–25`) + Traction/Tech Support (`0–25`) |
| **Overall Score (0–100)** | `35%` Market Potential + `30%` Scalability + `25%` Weighted Claim Support Ratio + `10%` Risk Profile |

Claim verdict weights: `Supported = 1.0`, `Partially Supported = 0.6`, `Unsupported = 0.25`, `Contradicted = 0.0`.

---

## Evaluation Benchmarks

Run the automated 25-case benchmark suite (`evals/benchmark.json`):

```bash
npm run eval
# Or run a smaller subset:
npx tsx evals/run_evals.ts --limit=5
```

Results are written to `evals/results.json`. Measured output from the latest benchmark run (`2026-12-30T10:40:51.605Z`, `--limit=10`):

| Metric | Measured Value |
| :--- | :--- |
| Cases Succeeded | `9/10` |
| Claim Verification Accuracy | `72.6%` |
| Citation Faithfulness | `100%` |
| Score Determinism (Variance, 3 runs) | `0.25` |
| Latency (p50 / p95) | `22952ms / 103726ms` |
| Avg Estimated Cost / Run | `$0.001403` |

---

## Environment Variables

Create a `.env.local` file in the project root:

```env
GEMINI_API_KEY=your_gemini_api_key
TAVILY_API_KEY=your_tavily_api_key # primary live search retriever (falls back to Gemini Google Search Grounding)

CONVEX_DEPLOYMENT=your_convex_deployment
NEXT_PUBLIC_CONVEX_URL=your_convex_url
NEXT_PUBLIC_CONVEX_SITE_URL=your_convex_site_url

NEXT_PUBLIC_CLERK_PUBLISHABLE_KEY=your_clerk_publishable_key
CLERK_SECRET_KEY=your_clerk_secret_key
```

Also set `CLERK_JWT_ISSUER_DOMAIN` in your **Convex Dashboard** environment variables so `convex/auth.config.ts` can verify Clerk JWTs server-side.

---

## Available Scripts

| Command | Description |
| :--- | :--- |
| `npm run dev` | Starts the Next.js development server |
| `npm run build` | Builds the production application |
| `npm run start` | Starts the production server |
| `npm run lint` | Runs ESLint across the codebase |
| `npm run eval` | Runs the 25-case claim-verification benchmark |
