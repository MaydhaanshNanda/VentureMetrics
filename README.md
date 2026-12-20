# VentureMetrics

An AI-powered startup evaluation and venture analytics platform built with **Next.js**, **Google Gemini**, **Convex**, and **Clerk**. Submit a startup idea or pitch description to receive structured scoring, market potential analysis, scalability insights, revenue model viability, risk assessment, and competitor differentiation.

---

## Tech Stack

- **Framework**: [Next.js 16](https://nextjs.org/) (App Router, React 19, TypeScript)
- **Styling & UI**: [Tailwind CSS v4](https://tailwindcss.com/), [shadcn/ui](https://ui.shadcn.com/), [Framer Motion](https://www.framer.com/motion/), [Lucide Icons](https://lucide.dev/)
- **AI Engine**: [Google Gemini](https://ai.google.dev/) via `@google/genai`
- **Backend & Database**: [Convex](https://www.convex.dev/) (real-time queries, mutations, and schema validation)
- **Authentication**: [Clerk](https://clerk.com/) (`@clerk/nextjs`)

---

## Features

- **AI Startup Evaluation**: Generates an overall score along with detailed **Market Potential** and **Scalability** scores and analyses.
- **Revenue Model Viability**: Breaks down potential monetization strategies with `High` / `Medium` / `Low` viability ratings.
- **Risk & Mitigation Matrix**: Identifies major operational/market risks, impact levels, and actionable mitigation strategies.
- **Competitor Landscape**: Maps key competitors and highlights points of differentiation.
- **Evaluation History**: Persists past evaluations per authenticated user in Convex for quick review and comparison.
- **Interactive UI**: Custom glassmorphic cards, animated backgrounds, fluid cursor effects, and loading skeletons.

---

## Project Structure

```text
VentureMetrics/
├── convex/
│   ├── auth.config.ts          # Clerk + Convex auth configuration
│   ├── evaluations.ts          # Queries & mutations for startup evaluations
│   ├── schema.ts               # Convex database schema (users, evaluations)
│   └── users.ts                # User management functions
├── src/
│   ├── app/
│   │   ├── actions.ts          # Server actions (Gemini AI evaluation)
│   │   ├── globals.css         # Global styles & Tailwind v4 setup
│   │   ├── layout.tsx          # Root layout with providers
│   │   └── page.tsx            # Main application page
│   ├── components/
│   │   ├── ui/                 # Reusable UI primitives (shadcn/base-ui)
│   │   ├── ConvexClientProvider.tsx
│   │   ├── Dashboard.tsx       # Evaluation results & analytics view
│   │   ├── FormInput.tsx       # Startup pitch submission form
│   │   ├── HistoryList.tsx     # Past evaluations sidebar/list
│   │   └── ...                 # Visual effects & background components
│   ├── lib/utils.ts            # Utility helpers
│   └── types/index.ts          # Shared TypeScript interfaces
├── package.json
└── tsconfig.json
```

---

## Getting Started

### 1. Prerequisites
- **Node.js** 20+ (or **Bun**)
- A **Google Gemini** API key
- A **Convex** project
- A **Clerk** application

### 2. Install Dependencies
```bash
npm install
# or
bun install
```

### 3. Configure Environment Variables
Create a `.env.local` file in the root directory with the following keys:

```env
GEMINI_API_KEY=your_gemini_api_key

CONVEX_DEPLOYMENT=your_convex_deployment
NEXT_PUBLIC_CONVEX_URL=your_convex_url
NEXT_PUBLIC_CONVEX_SITE_URL=your_convex_site_url

NEXT_PUBLIC_CLERK_PUBLISHABLE_KEY=your_clerk_publishable_key
CLERK_SECRET_KEY=your_clerk_secret_key
```

### 4. Run Development Servers
Start the Convex backend and Next.js dev server:

```bash
# Terminal 1: Start Convex dev server
npx convex dev

# Terminal 2: Start Next.js dev server
npm run dev
```

Open [http://localhost:3000](http://localhost:3000) in your browser.

---

## Available Scripts

| Command | Description |
| :--- | :--- |
| `npm run dev` | Starts the Next.js development server |
| `npm run build` | Builds the production application |
| `npm run start` | Starts the production server |
| `npm run lint` | Runs ESLint across the codebase |
