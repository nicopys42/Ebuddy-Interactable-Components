# Interactive Learning Components — Intern Instructions

Welcome! This repository houses the frontend shell and interactive learning components for **eBuddy AI Tutor**, focused on turning NCERT textbook concepts into engaging, visual, and hands-on learning experiences.

---

## 1. Repository & Branch Workflow

- **Always work on a separate branch.** Do not commit directly to `main`.
- Create a dedicated branch for your assigned class and subject before making changes:
  ```bash
  git checkout -b <your-name>-class<class>-<subject>
  # Example: git checkout -b alex-class10-science
  ```
- Keep your branch up to date and make clean, descriptive commits focused on your assigned work.

---

## 2. Where to Build Your Components

- Build all interactive components inside the **`frontend/src/components/`** folder.
- Organize your files cleanly—for example, by creating a subfolder per assignment or clearly named component files inside `frontend/src/components/` (such as `frontend/src/components/class10_science/`).
- Avoid breaking or rewriting the shared application shell (`Sidebar`, `TopBar`, `TutorPanel`) unless explicitly coordinated; plug your components cleanly into the workspace/canvas flow for testing and presentation.

---

## 3. Assigned Subjects & Classes

- You will be assigned **specific subjects from particular NCERT classes** (e.g., Class 10 Science, Class 9 Mathematics, Class 8 Social Studies).
- Review the assigned chapters and **identify concepts that benefit most from interactive visualization**—such as physical laws, chemical reactions, biological processes, mathematical proofs, graphs, or historical/geographical systems.
- Build interactive components tailored specifically to those concepts.

---

## 4. Design Philosophy: Avoid AI Slop & Think Outside the Box

Your goal is to create **genuinely memorable educational experiences**, not generic boilerplate.

### What to Avoid ("AI Slop")
- Cookie-cutter stacked cards with generic gradients, glowing borders, or decorative badges that add no learning value.
- Walls of static textbook summary text disguised as an "interactive" widget.
- Repetitive multiple-choice quizzes or simple reveal-answer buttons with no visual intuition behind them.
- Half-wired sliders or controls that do not meaningfully change the visual model.

### What to Aim For
- **Outside-the-box thinking:** Invent fresh, intuitive ways for a student to *see* and *manipulate* the concept (e.g., real-time simulations, cause-and-effect sandboxes, interactive animations, mini-games, drag-and-drop experiments, or live equation-to-visual links).
- **Discovery through interaction:** Let learners tweak parameters, test edge cases, observe consequences immediately, and build intuition before reading formulas.
- **Clarity and craft:** Keep typography, spacing, controls, and visual feedback clean and cohesive with the light study workspace and interactive Canvas.

---

## 5. Local Development & Verification

Before pushing your branch or submitting work for review, verify everything builds and runs cleanly:

```bash
cd frontend
npm install
npm run dev
```

Run a production build check before committing:

```bash
npm run build
```

---

## 6. Class 8 Science — Setup and Installation

**Branch** `brajalen-class8-science` · [Activity source](frontend/src/components/class8_science/)

### Prerequisites

Install [Node.js](https://nodejs.org/en/download) with npm. The activities were tested with Node.js 24 and npm 11. They run in the browser without a backend, API key, or `.env` file.

### Install and run

With `brajalen-class8-science` checked out, start in the repository root. For a clean install, use the following commands in place of the development commands in Section 5.

```bash
cd frontend
npm ci --include=dev
npm run dev
```

Open the **Local** URL printed by Vite, usually [http://localhost:5173](http://localhost:5173). Press **Ctrl+C** in the terminal to stop the server.

### Dependencies

The install command reads [`package.json`](frontend/package.json) and [`package-lock.json`](frontend/package-lock.json) and installs all dependencies, including the development tools. No separate package installs are needed.

| Package | Locked version |
| --- | --- |
| `react` | 18.3.1 |
| `react-dom` | 18.3.1 |
| `lucide-react` | 0.468.0 |
| `vite` | 6.4.6 |
| `@vitejs/plugin-react` | 4.7.0 |

### Production build

From `frontend/`, run the following commands to build the app and preview it locally.

```bash
npm run build
npm run preview
```
