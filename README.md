# CareerSort — AI Career Sorting & Proof-of-Work System

Built for the **PromptWars × InTheLoop** challenge using **React 19, TypeScript, Vite, Tailwind CSS v4, Lucide Icons, and Vitest**.

---

## 1. Overview

Students from Class 10 through 4th-Year B.Tech rarely fall behind from lack of ambition—they stall from **career confusion**: hopping between tutorials without locking one realistic path, ignoring weekly time constraints around college/board exams, and applying without verified skills or finished projects.

**CareerSort** guides every student from initial path discovery (`0% Ready` baseline or the optional `"Try 1st-Year CSE Demo Student"` preset) to measurable **Proof-of-Work** across five synchronized workspace modules backed by browser `localStorage` and a persistent **AI Career Agent**.

---

## 2. Features

1. **Command Dashboard (`Live 4K Constellation Hub`)**
   - Deep Midnight Obsidian & Electric Cyan canvas with a 60fps HTML5 `<canvas>` orbital particle wallpaper (`LiveParticleWallpaper`), Readiness % telemetry bar, motivational coaching prompt, and a `2×2` module launcher.
2. **Clarity & Roadmap (`Sapphire & Sky Blue Theme`)**
   - Supports **Class 10**, **Class 11–12 Intermediate (MPC, BiPC, MEC)**, and **B.Tech 1st–4th Year (CSE, ECE, EEE, Mechanical, Civil)**.
   - Includes an interactive **7-Question Career Interest & Aptitude Quiz**, top-3 scored paths with **12-Month Reality Checks**, and a **4-step milestone roadmap** scaled to the student's weekly free hours.
3. **Sprint & Proof Studio (`Emerald & Teal Theme`)**
   - Splits **Skills to Learn Next** vs. **Skills You Already Have**, pairs weekly sprint tasks with curated Study Resources (`Official Docs`, `Interactive Lab`, `Practice Track`, `Reference Guide`), tracks **2 guided portfolio mini-projects**, and includes **3-question Skill Readiness Tests** that boost Readiness %.
4. **Opportunity Radar (`Royal Violet & Indigo Theme`)**
   - Ranks hackathons, fellowships, internships, and challenges tailored to the student's stage, branch, readiness %, and shipped projects—plus one-click **"Prep Application Strategy with AI Agent"**.
5. **AI Career Agent (`Warm Amber & Coral-Orange Theme`)**
   - Synced to live student state with quick-action modes (**Weekly Action Plan**, **Opportunity Radar & Alerts**, **Progress & Ecosystem Sync**, **Career & Identity Coach**), multi-turn local fallback reasoning, optional **Gemini 2.5 Flash** enrichment (`localStorage`-only client key), and **Human-in-the-Loop** confirmation buttons.

---

## 3. Tech Stack

- **Frontend:** React 19, TypeScript 7 (`strict: true`), Tailwind CSS v4 (`@tailwindcss/vite`), Lucide React
- **Build & Bundling:** Vite 8 (lazy code-split module views)
- **AI Reasoning:** Deterministic TypeScript local engine (`src/engine/localReasoning.ts`, `src/engine/interestQuizEngine.ts`) + optional Gemini 2.5 Flash REST client (`src/engine/geminiService.ts`)
- **Testing & CI:** Vitest 5, `@vitest/coverage-v8`, React Testing Library, `@testing-library/jest-dom`, `jsdom`, and GitHub Actions (`.github/workflows/ci.yml`)

---

## 4. Architecture

```text
src/
├── types/
│   └── careeros.ts              # Core domain types, Agent intents & HITL action models
├── data/
│   ├── academicCatalog.ts       # Stages, streams, branch subjects & branch interests
│   ├── branchPathBlueprints.ts  # Class 10, Inter (MPC/BiPC/MEC) & ECE/EEE/ME/CE blueprints
│   ├── careerCatalog.ts         # CSE blueprints, presets & Opportunity Radar templates
│   └── skillTestsCatalog.ts     # Curated Study Resources & 3-question Skill Tests
├── engine/
│   ├── localReasoning.ts        # Path scoring, Readiness %, Radar ranking, Agent fallbacks
│   ├── interestQuizEngine.ts    # 7-question Career Interest Quiz scoring engine
│   └── geminiService.ts         # Optional Gemini 2.5 Flash client (key in localStorage only)
├── components/
│   ├── DashboardView.tsx        # Telemetry hero + 2x2 module cards
│   ├── ClarityRoadmapView.tsx   # Profile controls, Reality Checks & 4-step roadmap
│   ├── SprintProofStudioView.tsx# Weekly checklist, resources, Skill Tests & mini-projects
│   ├── OpportunityRadarView.tsx # Ranked opportunities & AI prep triggers
│   ├── AgentView.tsx            # AI Career Agent chat, quick actions & HITL controls
│   └── ...                      # TopBar, SubViewNavBar, Modals, LiveParticleWallpaper
├── __tests__/                   # Vitest unit & App integration tests
└── App.tsx                      # Unified state store, localStorage persistence & routing
```

---

## 5. Local Setup

```bash
# 1. Install dependencies
npm install

# 2. Start local development server
npm run dev

# 3. Run strict TypeScript check
npm run typecheck

# 4. Build production bundle (runs tsc --noEmit && vite build)
npm run build
```

> **API Key Safety:** No Gemini API keys or secrets are hardcoded in source. Passing a Google AI Studio key via **"Gemini API Key"** in the top bar saves it solely in browser `localStorage` under `careeros_gemini_api_key`.

---

## 6. Running Tests

CareerSort uses **Vitest**, **React Testing Library**, **jest-dom**, and **jsdom** (`src/__tests__/`):

```bash
# Run the complete unit & integration test suite
npm test

# Run tests with V8 coverage report
npm run test:coverage
```

### Test Suites & Coverage Summary (`4 test files`, `16 tests`, 100% passing)
- `src/__tests__/interestQuizEngine.test.ts` — 7-question quiz scoring, stage/branch sorting (Class 10, Intermediate, B.Tech CSE/ECE/EEE/ME/CE), pace alignment, and edge cases (**100%** engine coverage).
- `src/__tests__/localReasoningEngine.test.ts` — 0%-start dynamic readiness scoring, weekly hours adaptation, subject/opportunity stage-branch filtering, intent detection, multi-turn AI agent fallbacks, and Human-in-the-Loop actions.
- `src/__tests__/careerCatalog.test.ts` — Data integrity validation across all path blueprints, roadmaps, study resources, opportunities, and skill tests (**100%** catalog coverage).
- `src/__tests__/App.test.tsx` — End-to-end smoke rendering, 1st-Year CSE Demo preset switching, navigation across all core modules, and AI Career Agent quick actions.

> **Latest V8 Coverage Summary:** **64.83%** Stmts | **56.16%** Branch | **58.18%** Funcs | **65.9%** Lines across engines, catalogs, and `src/App.tsx` (`100%` line/branch coverage on `interestQuizEngine.ts`, `careerCatalog.ts`, and `branchPathBlueprints.ts`).

---

## 7. Deployment

CareerSort compiles to a purely static single-page bundle (`dist/`) with zero backend runtime requirements:

1. Run `npm ci && npm run typecheck && npm test && npm run build`.
2. Deploy the generated `dist/` directory to **Vercel**, **Netlify**, **Cloudflare Pages**, **Firebase Hosting**, or **GitHub Pages** (pushing to `main` also triggers `.github/workflows/ci.yml` to verify type-checking, tests, and production builds automatically).

> **Note:** `node_modules/`, `dist/`, and `coverage/` are excluded via `.gitignore`.
