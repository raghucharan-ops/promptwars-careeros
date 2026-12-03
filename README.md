# CareerSort — AI-Powered Career OS

[![Live Demo](https://img.shields.io/badge/Live%20Demo-promptwars--careeros.vercel.app-0ea5e9?style=for-the-badge)](https://promptwars-careeros.vercel.app)

Built for **PromptWars × InTheLoop ("The Ultimate Challenge")** using **React 19, TypeScript, Vite 8, Tailwind CSS v4, jsPDF, HTML5 4K Procedural Canvas, Streaming Gemini AI, and Vitest**.

- **Live Deployment:** [https://promptwars-careeros.vercel.app](https://promptwars-careeros.vercel.app)

---

## 1. The Problem CareerSort Solves

Students from **Class 10 through Final-Year B.Tech & Postgraduate tracks** rarely fall behind from lack of effort—they stall from **direction confusion**: picking streams blindly after boards, bouncing between tutorials without locking one path, ignoring exam/semester schedules, and applying to opportunities without verified skills or proof-of-work.

**CareerSort** turns career confusion into verifiable execution across a structured **Landing → Universal Profile Intake → 8-Block Career Ecosystem Hub** flow, adapting subjects, roadmaps, skill assessments, projects, and opportunities to the student's exact academic stage, branch, weekly free hours, and goals.

---

## 2. The 8-Block Career Ecosystem

Every screen and workspace block connects into one shared `localStorage`-persisted state store and automatically transitions through a **10-Mode 4K Procedural Canvas (`CosmicBackdrop.tsx`)**:

| Screen / Block | What It Does | Cosmic Backdrop Mode |
|---|---|---|
| **Landing (`/`)** | Distraction-free hero entry (`Get Started` + `Resume Hub` if saved) | `particles` (1,850 drifting stars) |
| **Profile Setup / Edit** | Universal intake (Class 10, Inter MPC/BiPC/MEC, Diploma, B.Tech Y1–4 all branches, UG/PG, custom details + 1-click Demo Presets) | `solar-system` (sun, tilted orbits, planets & moons) |
| **Block 1 — Discover your career** | Stream/degree discovery, 7-question Interest & Aptitude Quiz, 12-month reality checks, and Side-by-Side **Compare 2 Paths** matrix | `constellation` (star nodes + cursor web) |
| **Block 2 — Build your career roadmap** | 4-phase milestone tracker, short/long-term targets, alternative pathways, Print PDF & hand-tickable **Offline Paper Roadmap PDF** (`jsPDF`) | `orbital-paths` (sweeping gold/cyan/violet arcs) |
| **Block 3 — Learn and upskill** | Weekly study checklist, curated official docs/labs, skill-gap tracker, and interactive **3-Question Skill Tests** updating Readiness % | `neural-mesh` (glowing nodes + signal pulses) |
| **Block 4 — Build and showcase** | Branch-tailored project planner, shipped proof toggle, one-click README Case Study & pitch export, and GitHub/open-source checklist | `warp-sparks` (3D warp streaks + creation sparks) |
| **Block 5 — Discover opportunities** | Filterable **Hackathons, Buildathons, Ideathons, Internships, Fellowships, Workshops & Skill Challenges** with readiness % & eligibility notes | `meteor-shower` (diagonal meteors + starfield) |
| **Block 6 — Build your professional identity** | ATS role-tailored resume summary & proof bullets, interactive **Mock Interview Practice & Readiness Feedback**, LinkedIn & portfolio checklists | `aurora-nebula` (layered emerald/cyan/violet aurora) |
| **Block 7 — Get internships and jobs** | Eligibility gap breakdown, 4-stage **Application Status Tracker** (`Saved` / `Applied` / `Interview` / `Offer`), deadline reminders & hiring insights | `pulsar-waves` (radar rings + ping highlights) |
| **Block 8 — Your personal AI career agent** | Real-time word-by-word **Streaming AI Mentor** (Built-In empathetic mentor + optional live Gemini 3.8 Flash SSE), quick actions & HITL navigation | `black-hole` (event horizon + accretion disk) |

---

## 3. Tech Stack

- **UI & Styling:** React 19, TypeScript (`strict: true`), Tailwind CSS v4 (`@tailwindcss/vite`), Lucide React, semi-transparent dark glass surfaces (`backdrop-blur-[10px]`)
- **4K Canvas Engine:** Custom `devicePixelRatio`-scaled HTML5 `<canvas>` engine ([CosmicBackdrop.tsx](src/components/CosmicBackdrop.tsx)) with `Motion: Full / Subtle / Off` header toggle and `prefers-reduced-motion` support
- **AI & Reasoning Engine:** Local streaming mentor & readiness engine ([localReasoning.ts](src/engine/localReasoning.ts)), interest quiz scoring ([interestQuizEngine.ts](src/engine/interestQuizEngine.ts)), and live Gemini `streamGenerateContent?alt=sse` client (`gemini-3.8-flash` / `gemini-3.5-flash-lite` in [geminiService.ts](src/engine/geminiService.ts))
- **Offline PDF Engine:** Multi-page printable offline worksheet generator with hand-tickable checkboxes (`jsPDF` in [paperRoadmapPdf.ts](src/engine/paperRoadmapPdf.ts))
- **Build, Tests & CI:** Vite 8, Vitest 5, React Testing Library, `jsdom`, and GitHub Actions (`.github/workflows/ci.yml`)

---

## 4. Local Setup & Verification

```bash
# 1. Install dependencies
npm install

# 2. Start local development server
npm run dev

# 3. Run strict TypeScript check
npm run typecheck

# 4. Run complete unit & integration test suite
npm test

# 5. Build production bundle (tsc --noEmit && vite build)
npm run build
```

Optional: `npm run test:coverage` generates a V8 coverage report.

> **API Key Safety:** No Gemini API keys are hardcoded. Any optional Google AI Studio key entered in the AI Mentor modal stays solely in browser `localStorage` under `careeros_gemini_api_key`.

### Test Suites (`src/__tests__/`)
- `App.test.tsx` — Minimalist Landing entry, Universal Intake with custom details, 1-click demo presets, Side-by-Side path comparison, Offline Paper PDF export, 8-block navigation, empathy check, and streaming mentor controls.
- `cosmicBackdrop.test.tsx` — All 10 screen/block mode mappings, `devicePixelRatio` 4K backing store scaling, RAF/listener cleanup, `prefers-reduced-motion`, and live `Motion: Full / Subtle / Off` header cycling.
- `aiMentorStreaming.test.ts` — Empathy/greeting detection (`"iam feeling low"`), word-by-word streaming generator, dynamic follow-up pills, and Gemini SSE chunk parsing.
- `interestQuizEngine.test.ts` — 7-question quiz scoring across Class 10, Intermediate, and B.Tech branches.
- `localReasoningEngine.test.ts` — Readiness scoring, weekly hours pacing, opportunity ranking, and local mentor responses.
- `careerCatalog.test.ts` — Integrity checks across every blueprint, roadmap, study resource, opportunity, and 3-question skill test.
- `paperRoadmapPdf.test.ts` — Multi-page offline PDF structure and checkbox output validation.

---

## 5. Deployment

CareerSort compiles to a static bundle in `dist/` with zero backend dependencies:

1. Run `npm ci && npm run typecheck && npm test && npm run build`.
2. Deploy `dist/` to **Vercel**, **Netlify**, **Cloudflare Pages**, or **GitHub Pages**.
