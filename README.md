# CareerSort — AI Career Sorting & Proof-of-Work System

[![Live Demo](https://img.shields.io/badge/Live%20Demo-promptwars--careeros.vercel.app-0ea5e9?style=for-the-badge)](https://promptwars-careeros.vercel.app)

Built for the **PromptWars × InTheLoop** challenge using **React 19, TypeScript, Vite, Tailwind CSS v4, Lucide Icons, and Vitest**.

- **Live Deployment:** [https://promptwars-careeros.vercel.app](https://promptwars-careeros.vercel.app)

---

## 1. Overview

Students from Class 10 through 4th-Year B.Tech rarely fall behind from lack of ambition—they stall from **career confusion**: hopping between tutorials without locking one realistic path, ignoring weekly time constraints around college/board exams, and applying without verified skills or finished projects.

**CareerSort** guides every student from initial path discovery (`0% Ready` baseline or **1-Click Instant Demo Presets**) to measurable **Proof-of-Work** across five synchronized workspace modules backed by browser `localStorage` and a persistent **AI Career Agent**.

---

## 2. 3-Minute Judge Walkthrough

1. **Minute 0:00 — 1-Click Instant Demo Presets (`Command Dashboard`)**
   - Use the **"Try Instant Demo Profile"** bar at the top of the home view to switch with one click between:
     - **Class 10 Student (Exploring Streams)**
     - **Inter MPC (Engineering & Tech)**
     - **B.Tech 1st Year (AI & Software Sprint)**
   - Instantly populates realistic student answers, computes matched career paths, activates a Readiness % score, and unlocks the tailored weekly sprint—or click **"Reset / New Student"** in the header to test the fresh `0% Ready` journey.
2. **Minute 0:45 — Side-by-Side Path Comparison & PDF Export (`Clarity & Roadmap`)**
   - Review the **Top 3 Career Matches** with Fit %, **Why It Fits You**, and **12-Month Reality Checks** (or take the **7-Question Interest Quiz**).
   - Compare any two streams/paths side-by-side in the **Decision Matrix** across **Entrance Exams**, **Effort / Difficulty**, **Core Skills Needed**, **Career Outcomes**, and **First-Step Actions**.
   - Click **"Save Action Plan (PDF)"** to export a clean, print-formatted single-page summary of your matched paths and 30-day sprint.
3. **Minute 1:45 — Proof-of-Work Sprints & Verification (`Sprint & Proof Studio`)**
   - Check off weekly sprint tasks backed by curated **Study Resources**, pass interactive **3-Question Skill Readiness Tests** to verify skills and boost Readiness %, and track **Mini-Projects** with one-click copyable resume pitches.
4. **Minute 2:30 — Live Radar & Human-in-the-Loop Coaching (`Opportunity Radar` & `AI Career Agent`)**
   - Inspect hackathons, internships, and fellowships ranked against your locked path and jump straight into **"Prep Application Strategy with AI Agent"**.
   - Test the 4 Quick Actions (**Weekly Action Plan**, **Opportunity Radar & Alerts**, **Progress & Ecosystem Sync**, **Career & Identity Coach**) and approve recommended actions explicitly via inline **Human-in-the-Loop** buttons.

---

## 3. Tech Stack

- **Frontend:** React 19, TypeScript 7 (`strict: true`), Tailwind CSS v4 (`@tailwindcss/vite`), Lucide React
- **Build & Bundling:** Vite 8 (lazy code-split module views + crisp `@media print` CSS layout)
- **AI Reasoning:** Deterministic TypeScript local engine (`src/engine/localReasoning.ts`, `src/engine/interestQuizEngine.ts`) + optional Gemini 2.5 Flash client (`src/engine/geminiService.ts`)
- **Testing & CI:** Vitest 5, `@vitest/coverage-v8`, React Testing Library, `@testing-library/jest-dom`, `jsdom`, and GitHub Actions (`.github/workflows/ci.yml`)

---

## 4. ASCII Architecture Overview

```text
+-------------------------------------------------------------------------+
|                    CareerSort Client App (src/App.tsx)                  |
|         Unified State Store + localStorage + History Navigation         |
+------+-------------------+--------------------+------------------+------+
       |                   |                    |                  |
       v                   v                    v                  v
+--------------+   +---------------+   +----------------+   +-------------+
|  Command     |   |   Clarity &   |   | Sprint & Proof |   | Opportunity |
|  Dashboard   |   |   Roadmap     |   |    Studio      |   |    Radar    |
|  - Presets   |   |  - 7-Q Quiz   |   |  - Study Docs  |   |  - Ranked   |
|  - Telemetry |   |  - 2-Path Diff|   |  - Skill Tests |   |    Matches  |
|  - Particle  |   |  - PDF Print  |   |  - Mini-Builds |   |  - AI Prep  |
+--------------+   +---------------+   +----------------+   +-------------+
       \                   |                    |                  /
        +------------------+--------------------+-----------------+
                                     |
                                     v
                     +-------------------------------+
                     |       AI Career Agent         |
                     |  - 4 Quick-Action Intents     |
                     |  - HITL Confirmation Buttons  |
                     |  - Local Fallback / Gemini    |
                     +---------------+---------------+
                                     |
       +-----------------------------+-----------------------------+
       |                                                           |
       v                                                           v
+-----------------------------+                         +-------------------------+
|   src/engine/               |                         |   src/data/             |
|   - localReasoning.ts       | <---------------------> |   - academicCatalog.ts  |
|   - interestQuizEngine.ts   |                         |   - careerCatalog.ts    |
|   - geminiService.ts        |                         |   - branchPathBlueprints|
+-----------------------------+                         |   - skillTestsCatalog.ts|
                                                        +-------------------------+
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

### Test Suites
- `src/__tests__/interestQuizEngine.test.ts` — 7-question quiz scoring, stage/branch sorting (Class 10, Intermediate, B.Tech CSE/ECE/EEE/ME/CE), pace alignment, and edge cases.
- `src/__tests__/localReasoningEngine.test.ts` — 0%-start readiness scoring, instant demo presets, side-by-side path comparison matrix builder, weekly hours adaptation, subject/opportunity filtering, intent detection, multi-turn AI fallbacks, and Human-in-the-Loop actions.
- `src/__tests__/careerCatalog.test.ts` — Data integrity validation across all path blueprints, roadmaps, study resources, opportunities, and skill tests.
- `src/__tests__/App.test.tsx` — End-to-end smoke rendering, 1-click Instant Demo Presets (`Class 10`, `Inter MPC`, `B.Tech 1st Year`), Side-by-Side `"Compare 2 Paths"` interaction, `"Save Action Plan (PDF)"` print trigger, navigation across all modules, and AI Career Agent quick actions.

---

## 7. Deployment

CareerSort compiles to a purely static single-page bundle (`dist/`) with zero backend runtime requirements:

1. Run `npm ci && npm run typecheck && npm test && npm run build`.
2. Deploy `dist/` to **Vercel** (`https://promptwars-careeros.vercel.app`), **Netlify**, **Cloudflare Pages**, or **GitHub Pages** (pushing to `main` also triggers `.github/workflows/ci.yml` to verify type-checking, tests, and production builds automatically).

> **Note:** `node_modules/`, `dist/`, and `coverage/` are excluded via `.gitignore`.
