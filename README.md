# CareerSort — AI Career Sorting & Proof-of-Work System

Built for the **PromptWars × InTheLoop** challenge using **React, TypeScript, Vite, Tailwind CSS, and Lucide Icons**.

---

## 1. The Problem

Students early in college or switching streams rarely fail from lack of motivation—they fail from **career confusion**:
- Hopping between disconnected tutorials without locking one realistic path.
- Chasing trendy buzzwords that misfire under real constraints like 8–12 hrs/week alongside college exams.
- Collecting passive notes instead of **Proof-of-Work** projects and verified skills.
- Spamming internship and hackathon forms blindly without knowing what to polish first.

**CareerSort** solves this by guiding a student end-to-end across **Command Dashboard, Clarity & Roadmap, Sprint & Proof Studio, Opportunity Radar**, and a persistent **AI Career Agent** synced to one live student state.

---

## 2. How CareerSort Modules Connect Through the AI Career Agent

All views share one synchronized state persisted in browser `localStorage`, with smart previous-view back navigation (`← Back to [Previous Screen]` + `⌂ Dashboard`):

1. **Command Dashboard (Live 4K Constellation Hub)**
   - Deep Midnight Obsidian & Electric Cyan/Blue canvas with a live 60fps HTML5 `<canvas>` revolving 3D star/data particle constellation (`LiveParticleWallpaper`).
   - Live telemetry hero displaying the student's active path, Readiness % bar, verified Skill Test score, dynamic motivational line, `"Start / Continue Sprint"` CTA, and `"Next Best Move"` callout above a `2×2` module grid.

2. **Clarity & Roadmap (`Sapphire & Sky Blue Theme`)**
   - Captures stage/year, branch/stream, interests, strengths, current skills, weekly hours, and learning pace (with a one-click **"Try 1st-Year CSE Demo Student"** preset plus full manual editing).
   - Generates **3 personalized career paths** with Fit Score, **Why It Fits**, and a **12-Month Reality Check** explaining why a trendy alternative might slow them down.
   - Locking one path builds a **4-step milestone roadmap** scaled to the student's weekly hours.

3. **Sprint & Proof Studio (`Emerald & Teal Theme`)**
   - Shows **Skills to Learn Next** vs **Skills You Already Have**, an interactive weekly checklist with **2–3 curated study resources** per week (`Official Docs`, `Interactive Lab`, `Practice Track`, `Reference Guide`), and **2 portfolio mini-projects** with copyable summaries.
   - Includes **Skill Tests & Practice**: interactive 3-question skill readiness checks with instant explanations and a **"Verify Skill & Boost Readiness"** action that raises Career Readiness %.

4. **Opportunity Radar (`Royal Violet & Indigo Theme`)**
   - Curates **hackathons, beginner internships, fellowships, and skill challenges** ranked against the student's locked path, readiness %, and finished projects.
   - Displays **Match %**, timeline, **Why Apply Now**, **What to Polish Before Applying**, and **"Prep Application Strategy with AI Agent"**.

5. **AI Career Agent (`Warm Amber & Coral-Orange Theme`)**
   - Always aware of the student's profile, locked path, verified tests, completed tasks, and readiness %.
   - Surfaces **Next Best Move** bottleneck alerts, one-click quick actions (*"Audit my current readiness"*, *"Give me a 7-day focus plan"*, *"Turn my progress into a project pitch"*), and freeform coaching chat.

---

## 3. How Google Antigravity & Gemini Are Used

- **Built & verified in Google Antigravity** with strict TypeScript checks, clean modular architecture (`src/engine/`, `src/components/`, `src/data/`), and zero committed secrets or heavy media.
- **Optional Gemini API (`gemini-2.5-flash`) Integration**:
  - Click **"Gemini API Key"** in the top bar to optionally paste a Google AI Studio key.
  - The key is saved **only in browser `localStorage`** and never committed to git or hardcoded in source.
  - When provided, CareerSort calls `gemini-2.5-flash` directly from the client to enrich path reasoning, reality checks, project summaries, and live state-aware Agent coaching.
  - When omitted (or offline), CareerSort runs an **instant, deterministic local reasoning engine** so every feature works seamlessly out of the box.

---

## 4. Local Setup Instructions

```bash
# 1. Install dependencies
npm install

# 2. Start local development server
npm run dev

# 3. Type-check and build production bundle
npm run typecheck
npm run build
```

> **Note:** `node_modules/` and `dist/` are excluded via `.gitignore`.
