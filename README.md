# VentureMetrics

Generic LLM pitch evaluators tend to make up numbers, invent citations, and give wildly different scores on the same input. I built VentureMetrics to avoid that: it breaks a startup pitch into atomic claims, pulls live web evidence for each claim, and calculates the final score in plain TypeScript instead of letting the model guess.

Built with Next.js 16, Google Gemini (`@google/genai`), Tavily, Convex, and Clerk.

## How it works

```mermaid
flowchart LR
  A["Startup Pitch"] --> B["SHA-256 pitchHash"]
  B --> C{"Convex Cache"}
  C -- Hit --> D["Return Cached Report"]
  C -- Miss --> E["extractClaims"]
  E --> F["retrieveEvidence<br/>(Tavily / Gemini Grounding)"]
  F --> G["verifyClaims<br/>(URL allowlist check)"]
  G --> H["Deterministic Scoring<br/>src/lib/scoring.ts"]
  H --> I["Save to Convex / localStorage"]
```

Any citation URL that wasn't verbatim in the retrieved evidence set gets stripped during verification, so the report can't silently cite a hallucinated link.

## Scoring rubric

The model only returns verdicts, risks, competitors, and revenue models. Every number is computed in [`src/lib/scoring.ts`](src/lib/scoring.ts):

| Score | Formula |
| :--- | :--- |
| **Market Potential (0–100)** | Base `10` + Market Claim Support (`0–45`) + Citation Coverage (`0–25`) + Risk Headroom (`0–20`) |
| **Scalability (0–100)** | Base `10` + Revenue Model Viability (`0–40`; High = 15, Medium = 9, Low = 3, scaled down by `supportRatio / 0.3` when overall support is below `0.3`) + Competitor Differentiation (`0–25`) + Traction/Tech Support (`0–25`) |
| **Overall Score (0–100)** | `35%` Market Potential + `30%` Scalability + `25%` Weighted Claim Support + `10%` Risk Profile |

Verdict weights: `Supported = 1.0`, `Partially Supported = 0.6`, `Unsupported = 0.25`, `Contradicted = 0.0`.

## Benchmarks

The eval script runs cases from `evals/benchmark.json` and writes output to `evals/results.json`:

```bash
npm run eval
# Or run a subset:
npx tsx evals/run_evals.ts --limit=10
```

Latest captured run (`2026-12-30T10:40:51.605Z`, `--limit=10`):

| Metric | Value |
| :--- | :--- |
| Cases succeeded | `9/10` |
| Claim verification accuracy | `72.6%` |
| Citation faithfulness | `100%` |
| Score variance (3 repeated runs) | `0.25` |
| Latency (p50 / p95) | `22.9s` / `103.7s` |
| Avg estimated cost per run | `$0.001403` |

## Known limitations & trade-offs

- **Free-tier rate limits:** Unthrottled runs take roughly `6.7s`, but Gemini free-tier `429` retries push the p95 up to `103.7s`. The single failed case (`real-03`) in the captured run was a `404` because `gemini-2.5-flash-lite` was deprecated for new users.
- **Search quota:** Tavily is the primary retriever and is capped at `1,000` searches/month on the free tier. When `TAVILY_API_KEY` is missing or returns nothing, the pipeline falls back to Gemini Google Search Grounding.
- **What the score actually measures:** The rubric measures how well a pitch's concrete claims hold up against public web evidence, not founder quality, execution ability, or early-stage ideas that aren't on the web yet.

## Local setup

Create `.env.local` in the project root:

```env
GEMINI_API_KEY=your_gemini_api_key
TAVILY_API_KEY=your_tavily_api_key

CONVEX_DEPLOYMENT=your_convex_deployment
NEXT_PUBLIC_CONVEX_URL=your_convex_url
NEXT_PUBLIC_CONVEX_SITE_URL=your_convex_site_url

NEXT_PUBLIC_CLERK_PUBLISHABLE_KEY=your_clerk_publishable_key
CLERK_SECRET_KEY=your_clerk_secret_key
```

You also need to set `CLERK_JWT_ISSUER_DOMAIN` in the Convex Dashboard environment variables so `convex/auth.config.ts` can verify Clerk JWTs server-side.

## Scripts

| Command | What it does |
| :--- | :--- |
| `npm run dev` | Starts the Next.js dev server |
| `npm run build` | Builds the production bundle |
| `npm run start` | Runs the production server |
| `npm run lint` | Runs ESLint |
| `npm run eval` | Runs the claim-verification eval suite |
