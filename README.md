# PrepPilot — Personal 30-Day Placement, AI & GATE Preparation Operating System

> **"30 Days. Consistent Preparation. Career Ready."**

PrepPilot is a personal preparation tracker engineered specifically for software engineering placements, product-based company coding interviews, GATE Core CS mastery, and Generative/Agentic AI systems.

---

## 🚀 Key Highlights & Architecture

- **Preloaded 30-Day Master Curriculum**: Complete, day-by-day curriculum spanning Days 1 to 30 with granular tasks, subtopics, and practice counts across 5 core tracks:
  1. **DSA & Coding** (2 Hours / Day) — Arrays, Sliding Window, Binary Search, Stacks/Queues, Linked Lists, Trees, Heaps, Greedy, Backtracking, Graphs, DP (1D, 2D, Knapsack, String, Grid), Mock Contests.
  2. **Aptitude** (1 Hour / Day) — Quantitative (Percentages, Ratios, Time & Work, Speed & Distance, Probability, P&C), Logical Reasoning (Seating, Syllogisms, Puzzles), Verbal Ability.
  3. **AI & Generative AI** (1.5 Hours / Day) — 15 structured sections from ML & Transformers to Embeddings, RAG, Qdrant, Agentic AI, Tool Calling, LangChain, LangGraph, Evaluation, and AI Security.
  4. **GATE Core CS** (1 Hour / Day) — Operating Systems, Computer Networks, and DBMS with PYQ tracking and formula references.
  5. **English & Communication** (30 Mins / Day) — Daily speaking drills, live speaking timer, and high-yield HR question bank with STAR frameworks.
- **Flagship AI Projects**:
  - **Project 1: PDF RAG Assistant** (20 granular milestone steps)
  - **Project 2: AI Research Assistant with LangGraph** (17 granular milestone steps)
- **Focus Timer**: Built-in Pomodoro chamber (25m, 50m, 90m, custom) tied to tracks, logging study sessions directly into persistent storage.
- **Spaced Repetition Revision Center**: Automatically calculates revisions due today on a 1d → 3d → 7d → 14d schedule.
- **Notes & Mistake Journal**: Failure log for bugs, algorithmic mistakes, and interview feedback with searchable tags.
- **Backlog System**: Deferred tasks are kept safe in the backlog with reschedule options so your schedule remains flexible and humane.
- **Analytics & Consistency Heatmap**: 30-day activity heatmap and Recharts visualizations for study hours, DSA difficulty distribution, and aptitude accuracy.
- **Persistent Offline Storage**: Powered by IndexedDB (`idb`) and LocalStorage. Survives reboots, tab closures, and offline use. Full JSON backup export/import and CSV export.
- **Mobile-First PWA for iPhone**: Designed for standalone display in Apple Safari with safe area insets (`viewport-fit=cover`), touch navigation, and zero horizontal scrolling.

---

## 📱 iPhone Installation Instructions (PWA)

1. Open **PrepPilot** in Safari on your iPhone.
2. Tap the **Share** button in the Safari bottom toolbar.
3. Scroll down and tap **Add to Home Screen**.
4. Tap **Add**. PrepPilot will now launch in fullscreen app mode without browser chrome!

---

## 💻 Local Run Instructions

### 1. Install dependencies
```bash
npm install
```

### 2. Start local development server
```bash
npm run dev
```

### 3. Build for production
```bash
npm run build
```

### 4. Preview production build
```bash
npm run preview
```

---

## 📂 Project Structure

```
src/
├── components/
│   ├── common/         # Card, Badge, ProgressRing, ProgressBar, Modal
│   └── layout/         # Navbar, Sidebar, MobileNav, QuickAddModal
├── database/
│   ├── db.ts           # IndexedDB schema, CRUD, export/import, reset
│   └── seedData.ts     # Complete 30-day curriculum, DSA problem sets, aptitude, AI, GATE, projects
├── features/
│   ├── dashboard/      # Daily overview, streak, readiness score, track cards
│   ├── schedule/       # Today's tasks, day switcher (1-30), task controls
│   ├── roadmap/        # Interactive 30-day calendar grid & week milestones
│   ├── dsa/            # Problem tracker, independent solves, complexity, spaced repetition
│   ├── aptitude/       # Quantitative, Logical, Verbal topics, mock tests logger
│   ├── ai/             # 15 AI sections, confidence ratings, practical exercises
│   ├── gate/           # OS, CN, DBMS subject trackers & PYQ logs
│   ├── projects/       # PDF RAG Assistant & AI Research Assistant milestones
│   ├── english/        # Daily speaking drills, live speaking timer, HR bank
│   ├── revisions/      # Spaced repetition engine (1d, 3d, 7d, 14d)
│   ├── notes/          # Mistake journal, search, and topic backlog
│   ├── analytics/      # Heatmap, Recharts hours chart, track distribution
│   ├── timer/          # Focus timer with Pomodoro presets and audio chimes
│   ├── reviews/        # 8-question daily reflection & weekly milestone modals
│   └── settings/       # Target hours, minimum effort mode, backup JSON, iPhone guide
├── hooks/
│   └── useData.tsx     # Centralized state context & IndexedDB reactivity
├── types/
│   └── index.ts        # TypeScript data models and interfaces
├── App.tsx             # Root container & responsive layout orchestrator
└── main.tsx            # Entry point & PWA service worker registration
```
