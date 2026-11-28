# Festina Lente — React Comeback Roadmap

> *Festina lente* — make haste slowly. Generated from [`progress.json`](progress.json); the desktop app and the GitHub Pages site read the same file.

**Course:** React - The Complete Guide (incl. Next.js, Redux)  
**Plan:** 20 study days at 5.5 h/day · 100h 32m scheduled · 678 videos (70h 31m raw runtime)

## Legend

| Tier | Meaning | Time budget |
|---|---|---|
| 🟢 Must | Core mental models & modern patterns — 1×, code along | runtime × 1.6 |
| 🟡 Skim 2× | Refreshers, setup, solution walkthroughs | runtime ÷ 2 × 1.15 |
| ⚪ Skip | Outdated APIs, beginner filler, duplicates — not scheduled | 0 |
| 🔵 Supplement | Modern topics the course lacks — docs + hands-on task | fixed estimate |

Kinds: ▶ video · 📄 text lecture · 🛠 replacement exercise (for the folded Udemy coding exercises) · ✚ supplement. **Build-first** lessons include extra minutes to build the project yourself before watching the solution.

Project column: **★ new** = lesson introduces a starter project (extracted into `code/`), **↳ s04-p01** = continues that project, inside the folder of the lesson marked ★.

## Tracks

| Track | Sections | Must | Skim | Supp | Exercise | Skip | Study time |
|---|---|---:|---:|---:|---:|---:|---:|
| Core React | 1, 2, 3, 4, 5, 6, 7, 8, 9, 10, 11, 12, 13, 15, 16, 17, 18, 19 | 108 | 149 | 7 | 6 | 40 | 50h 49m |
| Routing, Auth & Deploy | 22, 23, 24 | 32 | 28 | 2 | 0 | 4 | 10h 12m |
| Server State | 25 | 14 | 5 | 1 | 0 | 1 | 5h 18m |
| TypeScript | 32 | 22 | 2 | 2 | 0 | 1 | 7h 05m |
| Redux & Global State | 20, 21, 30 | 16 | 24 | 2 | 0 | 14 | 7h 02m |
| Next.js & RSC | 26, 27 | 40 | 18 | 2 | 0 | 31 | 10h 22m |
| Animations & Patterns | 28, 29 | 13 | 18 | 2 | 0 | 2 | 5h |
| Testing | 31 | 7 | 5 | 1 | 0 | 1 | 3h 42m |
| Legacy & Bonus | 14, 33, 34, 35, 36, 37, 38, 39, 40 | 1 | 1 | 1 | 0 | 128 | 1h 02m |

## Day plan

| Day | Sections | From → To | Items | Time |
|---:|---|---|---:|---:|
| 1 | S1, S2, S3 | #2 → #59 | 34 | 4h 40m |
| 2 | S3, S4 | kata → #97 | 38 | 5h 18m |
| 3 | S4, S5, S6 | kata → kata | 25 | 4h 57m |
| 4 | S6, S7, S8 | Tailwind CSS 4 + shadcn/ui & Radix primitives → React 19 API changes | 25 | 5h 01m |
| 5 | S9, S10 | #149 → #174 | 25 | 5h 28m |
| 6 | S10, S11 | #175 → You Might Not Need an Effect + useEffectEvent | 21 | 4h 33m |
| 7 | S12, S13 | #194 → #216 | 22 | 5h 30m |
| 8 | S13, S14, S15, S16, S17 | #217 → #255 | 29 | 5h 28m |
| 9 | S17, S18 | #256 → Forms in production | 28 | 4h 37m |
| 10 | S19 | #283 → #294 | 12 | 5h 27m |
| 11 | S19, S22 | #295 → #373 | 37 | 5h 24m |
| 12 | S22, S23, S24 | #374 → #405 | 30 | 5h 28m |
| 13 | S24, S25 | #406 → TanStack Query v5 | 22 | 5h 29m |
| 14 | S32 | #580 → #603 | 24 | 4h 50m |
| 15 | S32, S20, S21 | TypeScript for React → #331 | 29 | 5h 26m |
| 16 | S21, S30, S26 | #332 → #438 | 25 | 5h 30m |
| 17 | S26 | #439 → #476 | 37 | 4h 15m |
| 18 | S26, S27, S28 | Next.js 16 → #530 | 25 | 5h 30m |
| 19 | S28, S29, S31 | #531 → #576 | 31 | 5h 23m |
| 20 | S31, S34 | #577 → #641 | 4 | 2h 18m |

## Sections (study order)

### Section 1 — Getting Started

*Getting Started* · track **Core React** · 5/11 items scheduled · 1h 01m · day 1

| # | | Lesson | Tier | Time | Day | Project | Why |
|---:|---|---|---|---:|---:|---|---|
| 2 | ▶ | What is React.js And Why Would You Use It | 🟡 Skim 2× | 2m | 1 |  | Quick why-React / tooling refresher — 2× |
| 3 | ▶ | ReactJS vs Vanilla JavaScript - Why Use React | 🟡 Skim 2× | 7m | 1 |  | Quick why-React / tooling refresher — 2× |
| 9 | ▶ | Creating React Projects | 🟡 Skim 2× | 5m | 1 |  | Course scaffolds with Vite — follow along with Vite 8 (see the setup supplement) |
| 10 | ▶ | Why Do You Need A Special Project Setup | 🟡 Skim 2× | 2m | 1 |  | Quick why-React / tooling refresher — 2× |
|  | ✚ | Modern setup: Vite 8, React 19.2, ESLint flat config | 🔵 Supplement | 45m | 1 | ★ new (scaffold) | Scaffold with npm create vite@latest (react template), confirm React 19.2, add eslint-plugin-react-hooks (recommended config) and skim the generated eslint.config.js. — [Vite guide](https://vite.dev/guide/), [React 19.2 release](https://react.dev/blog/2025/10/01/react-19-2), [eslint-plugin-react-hooks](https://www.npmjs.com/package/eslint-plugin-react-hooks) |

**Skipped (6):** 1, 4, 5, 6, 7, 8  
*Course logistics and intro*

### Section 2 — JavaScript Refresher

*JavaScript Refresher* · track **Core React** · 4/23 items scheduled · 20m · day 1

| # | | Lesson | Tier | Time | Day | Project | Why |
|---:|---|---|---|---:|---:|---|---|
| 14 | ▶ | React Projects Use a Build Process | 🟡 Skim 2× | 5m | 1 | ↳ s02-p01 | Modules, build step and reference semantics matter for React — 2× |
| 15 | ▶ | import & export | 🟡 Skim 2× | 7m | 1 | ↳ s02-p01 | Modules, build step and reference semantics matter for React — 2× |
| 30 | ▶ | Reference vs Primitive Values | 🟡 Skim 2× | 3m | 1 | ↳ s02-p01 | Modules, build step and reference semantics matter for React — 2× |
| 31 | 📄 | Next-Gen JavaScript - Summary | 🟡 Skim 2× | 5m | 1 | ↳ s02-p01 | Read the written summary instead of watching the refresher videos (PDF stays local) |

**Skipped (19):** 11, 12, 13, 16, 17, 18, 19, 20, 21, 22, 23, 24, 25, 26, 27, 28, 29, 32, JS warm-up (replaces Udemy JS exercises)  
*Plain JavaScript you already know · Udemy exercises for content you already know — nothing to do*

### Section 3 — React Essentials

*React Essentials - Components, JSX, Props, State & More* · track **Core React** · 26/27 items scheduled · 4h 19m · days 1–2

| # | | Lesson | Tier | Time | Day | Project | Why |
|---:|---|---|---|---:|---:|---|---|
| 35 | ▶ | It's All About Components! [Core Concept] | 🟢 Must | 10m | 1 |  | Core mental model — watch at 1× and code along |
| 36 | ▶ | Setting Up The Starting Project | 🟡 Skim 2× | 2m | 1 | ★ new (remote-zip) | Setup, syntax variant or recap — 2× |
| 37 | ▶ | JSX & React Components [Core Concept] | 🟢 Must | 8m | 1 | ↳ s03-p01 | Core mental model — watch at 1× and code along |
| 38 | ▶ | Creating & Using a First Custom Component | 🟢 Must | 10m | 1 | ↳ s03-p01 | Core mental model — watch at 1× and code along |
| 39 | 📄 | A Closer Look - Components & File Extensions | 🟡 Skim 2× | 5m | 1 | ↳ s03-p01 | Setup, syntax variant or recap — 2× |
| 40 | ▶ | How React Handles Components & How It Builds A Component Tree [Core Concept] | 🟢 Must | 14m | 1 | ↳ s03-p01 | Core mental model — watch at 1× and code along |
| 41 | ▶ | Using & Outputting Dynamic Values [Core Concept] | 🟡 Skim 2× | 4m | 1 | ↳ s03-p01 | Setup, syntax variant or recap — 2× |
| 42 | ▶ | Setting HTML Attributes Dynamically & Loading Image Files | 🟡 Skim 2× | 3m | 1 | ↳ s03-p01 | Setup, syntax variant or recap — 2× |
| 43 | ▶ | Making Components Reusable with Props [Core Concept] | 🟢 Must | 15m | 1 | ↳ s03-p01 | Core mental model — watch at 1× and code along |
| 44 | ▶ | Alternative Props Syntaxes | 🟡 Skim 2× | 4m | 1 | ↳ s03-p01 | Setup, syntax variant or recap — 2× |
| 45 | 📄 | More Prop Syntaxes | 🟡 Skim 2× | 5m | 1 | ↳ s03-p01 | Setup, syntax variant or recap — 2× |
| 46 | ▶ | Best Practice - Storing Components in Files & Using a Good Project Structure | 🟡 Skim 2× | 4m | 1 | ↳ s03-p01 | Setup, syntax variant or recap — 2× |
| 47 | ▶ | Storing Component Style Files Next To Components | 🟡 Skim 2× | 4m | 1 | ↳ s03-p01 | Setup, syntax variant or recap — 2× |
| 48 | ▶ | Component Composition - The special children Prop [Core Concept] | 🟢 Must | 13m | 1 | ↳ s03-p01 | Core mental model — watch at 1× and code along |
| 49 | ▶ | Reacting to Events [Core Concept] | 🟢 Must | 11m | 1 | ↳ s03-p01 | Core mental model — watch at 1× and code along |
| 50 | ▶ | Passing Functions as Values to Props | 🟢 Must | 11m | 1 | ↳ s03-p01 | Core mental model — watch at 1× and code along |
| 51 | ▶ | Passing Custom Arguments to Event Functions | 🟡 Skim 2× | 4m | 1 | ↳ s03-p01 | Setup, syntax variant or recap — 2× |
| 52 | ▶ | How NOT to Update the UI - A Look Behind The Scenes of React [Core Concept] | 🟢 Must | 9m | 1 | ↳ s03-p01 | Core mental model — watch at 1× and code along |
| 53 | ▶ | Managing State & Using Hooks [Core Concept] | 🟢 Must | 17m | 1 | ↳ s03-p01 | Core mental model — watch at 1× and code along |
| 54 | ▶ | Deriving & Outputting Data Based on State | 🟢 Must | 8m | 1 | ↳ s03-p01 | Core mental model — watch at 1× and code along |
| 55 | ▶ | Rendering Content Conditionally | 🟢 Must | 13m | 1 | ↳ s03-p01 | Core mental model — watch at 1× and code along |
| 56 | ▶ | CSS Styling & Dynamic Styling | 🟡 Skim 2× | 3m | 1 | ↳ s03-p01 | Setup, syntax variant or recap — 2× |
| 57 | ▶ | Outputting List Data Dynamically | 🟢 Must | 13m | 1 | ↳ s03-p01 | Core mental model — watch at 1× and code along |
| 58 | 📄 | Essentials Summary Slides | 🟡 Skim 2× | 5m | 1 | ↳ s03-p01 | Slide images stay local-only (_local/) and are never committed |
| 59 | ▶ | Module Summary | 🟡 Skim 2× | 4m | 1 | ↳ s03-p01 | Setup, syntax variant or recap — 2× |
|  | 🛠 | Essentials kata — build it from scratch | 🟢 Must | 1h | 2 | ★ new (scaffold) | In a fresh Vite 8 + React 19 project build a "Core Concepts" page: Header component, reusable Card with props + children, tab buttons with click handlers and useState, conditional content, a keyed list, and a dynamic className. |

**Skipped (1):** 34  
*Module intro — no content an experienced dev needs*

### Section 4 — Essentials Deep Dive

*React Essentials - Deep Dive* · track **Core React** · 38/39 items scheduled · 5h 03m · days 2–3

| # | | Lesson | Tier | Time | Day | Project | Why |
|---:|---|---|---|---:|---:|---|---|
| 61 | ▶ | You Don't Have To Use JSX! | 🟡 Skim 2× | 3m | 2 | ★ new (remote-zip) | Repetition or project plumbing — 2× |
| 62 | ▶ | Working with Fragments | 🟡 Skim 2× | 4m | 2 | ↳ s04-p01 | Repetition or project plumbing — 2× |
| 63 | ▶ | When Should You Split Components | 🟢 Must | 6m | 2 | ↳ s04-p01 | Composition patterns and state/derived-state discipline — 1× |
| 64 | ▶ | Splitting Components By Feature & State | 🟢 Must | 12m | 2 | ↳ s04-p01 | Composition patterns and state/derived-state discipline — 1× |
| 65 | ▶ | Problem - Props Are Not Forwarded To Inner Elements | 🟡 Skim 2× | 4m | 2 | ↳ s04-p01 | Repetition or project plumbing — 2× |
| 66 | ▶ | Forwarding Props To Wrapped Elements | 🟢 Must | 7m | 2 | ↳ s04-p01 | Composition patterns and state/derived-state discipline — 1× |
| 67 | ▶ | Working with Multiple JSX Slots | 🟢 Must | 14m | 2 | ↳ s04-p01 | Composition patterns and state/derived-state discipline — 1× |
| 68 | ▶ | Setting Component Types Dynamically | 🟢 Must | 14m | 2 | ↳ s04-p01 | Composition patterns and state/derived-state discipline — 1× |
| 69 | ▶ | Setting Default Prop Values | 🟡 Skim 2× | 2m | 2 | ↳ s04-p01 | Repetition or project plumbing — 2× |
| 70 | ▶ | Onwards To The Next Project & Advanced Concepts | 🟡 Skim 2× | 2m | 2 | ★ new (remote-zip) | Repetition or project plumbing — 2× |
| 71 | ▶ | Not All Content Must Go Into Components | 🟡 Skim 2× | 3m | 2 | ↳ s04-p02 | Repetition or project plumbing — 2× |
| 72 | 📄 | Closer Look - public - vs assets - for Image Storage | 🟡 Skim 2× | 5m | 2 | ↳ s04-p02 | Repetition or project plumbing — 2× |
| 73 | ▶ | New Project - First Steps Towards Our Tic-Tac-Toe Game | 🟢 Must | 7m | 2 | ↳ s04-p02 | Composition patterns and state/derived-state discipline — 1× |
| 74 | ▶ | Concept Repetition - Splitting Components & Building Reusable Components | 🟡 Skim 2× | 3m | 2 | ↳ s04-p02 | Repetition or project plumbing — 2× |
| 75 | ▶ | Concept Repetition - Working with State | 🟡 Skim 2× | 5m | 2 | ↳ s04-p02 | Repetition or project plumbing — 2× |
| 76 | ▶ | Component Instances Work In Isolation! | 🟢 Must | 4m | 2 | ↳ s04-p02 | Composition patterns and state/derived-state discipline — 1× |
| 77 | ▶ | Conditional Content & A Suboptimal Way Of Updating State | 🟢 Must | 8m | 2 | ↳ s04-p02 | Composition patterns and state/derived-state discipline — 1× |
| 78 | ▶ | Best Practice - Updating State Based On Old State Correctly | 🟢 Must | 12m | 2 | ↳ s04-p02 | Composition patterns and state/derived-state discipline — 1× |
| 79 | ▶ | User Input & Two-Way-Binding | 🟢 Must | 13m | 2 | ↳ s04-p02 | Composition patterns and state/derived-state discipline — 1× |
| 80 | ▶ | Rendering Multi-Dimensional Lists | 🟡 Skim 2× | 5m | 2 | ↳ s04-p02 | Repetition or project plumbing — 2× |
| 81 | ▶ | Best Practice - Updating Object State Immutably | 🟢 Must | 14m | 2 | ↳ s04-p02 | Composition patterns and state/derived-state discipline — 1× |
| 82 | ▶ | Lifting State Up [Core Concept] | 🟢 Must | 16m | 2 | ↳ s04-p02 | Composition patterns and state/derived-state discipline — 1× |
| 83 | ▶ | Avoid Intersecting States! | 🟢 Must | 9m | 2 | ↳ s04-p02 | Composition patterns and state/derived-state discipline — 1× |
| 84 | ▶ | Prefer Computed Values & Avoid Unnecessary State Management | 🟢 Must | 11m | 2 | ↳ s04-p02 | Composition patterns and state/derived-state discipline — 1× |
| 85 | ▶ | Deriving State From Props | 🟢 Must | 12m | 2 | ↳ s04-p02 | Composition patterns and state/derived-state discipline — 1× |
| 86 | ▶ | Sharing State Across Components | 🟡 Skim 2× | 3m | 2 | ↳ s04-p02 | Repetition or project plumbing — 2× |
| 87 | ▶ | Reducing State Management & Identifying Unnecessary State | 🟢 Must | 10m | 2 | ↳ s04-p02 | Composition patterns and state/derived-state discipline — 1× |
| 88 | ▶ | Disabling Buttons Conditionally | 🟡 Skim 2× | 2m | 2 | ↳ s04-p02 | Repetition or project plumbing — 2× |
| 89 | ▶ | Outsourcing Data Into A Separate File | 🟡 Skim 2× | 3m | 2 | ↳ s04-p02 | Repetition or project plumbing — 2× |
| 90 | ▶ | Lifting Computed Values Up | 🟡 Skim 2× | 4m | 2 | ↳ s04-p02 | Repetition or project plumbing — 2× |
| 91 | ▶ | Deriving Computed Values From Other Computed Values | 🟡 Skim 2× | 4m | 2 | ↳ s04-p02 | Repetition or project plumbing — 2× |
| 92 | ▶ | Tic-Tac-Toe Game - The Game Over Screen & Checking for a Draw | 🟡 Skim 2× | 4m | 2 | ↳ s04-p02 | Repetition or project plumbing — 2× |
| 93 | ▶ | Why Immutability Matters - Always! | 🟢 Must | 9m | 2 | ↳ s04-p02 | Composition patterns and state/derived-state discipline — 1× |
| 94 | ▶ | When NOT To Lift State Up | 🟢 Must | 9m | 2 | ↳ s04-p02 | Composition patterns and state/derived-state discipline — 1× |
| 95 | ▶ | An Alternative To Lifting State Up | 🟢 Must | 6m | 2 | ↳ s04-p02 | Composition patterns and state/derived-state discipline — 1× |
| 96 | ▶ | Final Polishing & Improving Components | 🟡 Skim 2× | 4m | 2 | ↳ s04-p02 | Repetition or project plumbing — 2× |
| 97 | 📄 | Summary Slides | 🟡 Skim 2× | 5m | 2 | ↳ s04-p02 | Slide images stay local-only (_local/) and are never committed |
|  | 🛠 | Composition kata — slots, rest props, dynamic types | 🟢 Must | 45m | 3 | ★ new (scaffold) | Build a <Section> that forwards ...rest props, a <Tabs> with two JSX slots (buttons + children) and an "as" prop that sets the container element, plus a controlled input with two-way binding. |

**Skipped (1):** 60  
*Module intro — no content an experienced dev needs*

### Section 5 — Essentials Practice Project

*React Essentials - Practice Project* · track **Core React** · 8/8 items scheduled · 2h 11m · day 3

| # | | Lesson | Tier | Time | Day | Project | Why |
|---:|---|---|---|---:|---:|---|---|
| 98 | ▶ | Module Introduction & A Challenge For You! | 🟢 Must | 1h 39m | 3 | ★ new (remote-zip) | Build-first: read the task, build it yourself from the starter, then skim the solution (investment calculator) (+1h 30m build) |
| 99 | ▶ | Adding a Header Component | 🟡 Skim 2× | 3m | 3 | ↳ s05-p01 | Solution walkthrough — skim at 2× after you built it yourself |
| 100 | ▶ | Getting Started with a User Input Component | 🟡 Skim 2× | 3m | 3 | ↳ s05-p01 | Solution walkthrough — skim at 2× after you built it yourself |
| 101 | ▶ | Handling Events & Using Two-Way-Binding | 🟡 Skim 2× | 7m | 3 | ↳ s05-p01 | Solution walkthrough — skim at 2× after you built it yourself |
| 102 | ▶ | Lifting State Up | 🟡 Skim 2× | 6m | 3 | ↳ s05-p01 | Solution walkthrough — skim at 2× after you built it yourself |
| 103 | ▶ | Computing Values & Properly Handling Number Values | 🟡 Skim 2× | 4m | 3 | ↳ s05-p01 | Solution walkthrough — skim at 2× after you built it yourself |
| 104 | ▶ | Outputting Results in a List & Deriving More Values | 🟡 Skim 2× | 6m | 3 | ↳ s05-p01 | Solution walkthrough — skim at 2× after you built it yourself |
| 105 | ▶ | Outputting Content Conditionally | 🟡 Skim 2× | 3m | 3 | ↳ s05-p01 | Solution walkthrough — skim at 2× after you built it yourself |

### Section 6 — Styling Components

*Styling React Components* · track **Core React** · 17/22 items scheduled · 3h 01m · days 3–4

| # | | Lesson | Tier | Time | Day | Project | Why |
|---:|---|---|---|---:|---:|---|---|
| 106 | ▶ | Module Introduction & Starting Project | 🟡 Skim 2× | 3m | 3 | ★ new (remote-zip) | Vanilla/inline styling basics — 2× |
| 107 | ▶ | Splitting CSS Code Across Multiple Files | 🟡 Skim 2× | 2m | 3 | ↳ s06-p01 | Vanilla/inline styling basics — 2× |
| 108 | ▶ | Styling React Apps with Vanilla CSS - Pros & Cons | 🟡 Skim 2× | 2m | 3 | ↳ s06-p01 | Vanilla/inline styling basics — 2× |
| 109 | ▶ | Vanilla CSS Styles Are NOT Scoped To Components! | 🟡 Skim 2× | 3m | 3 | ↳ s06-p01 | Vanilla/inline styling basics — 2× |
| 110 | ▶ | Styling React Apps with Inline Styles | 🟡 Skim 2× | 4m | 3 | ↳ s06-p01 | Vanilla/inline styling basics — 2× |
| 111 | ▶ | Dynamic & Conditional Inline Styles | 🟡 Skim 2× | 2m | 3 | ↳ s06-p01 | Vanilla/inline styling basics — 2× |
| 112 | ▶ | Dynamic & Conditional Styling with CSS Files & CSS Classes | 🟡 Skim 2× | 4m | 3 | ↳ s06-p01 | Vanilla/inline styling basics — 2× |
| 113 | ▶ | Scoping CSS Rules with CSS Modules | 🟢 Must | 16m | 3 | ↳ s06-p01 | CSS Modules and Tailwind are the mainstream choices today |
| 119 | ▶ | Introducing Tailwind CSS For React App Styling | 🟢 Must | 19m | 3 | ★ new (external) | CSS Modules and Tailwind are the mainstream choices today |
| 120 | 📄 | Tailwind 3 vs 4 | 🟢 Must | 10m | 3 | ↳ s06-p02 | Tailwind 4 is CSS-first (@import "tailwindcss", @theme) — ignore any tailwind.config.js you see |
| 121 | ▶ | Adding & Using Tailwind CSS In A React Project | 🟢 Must | 6m | 3 | ↳ s06-p02 | CSS Modules and Tailwind are the mainstream choices today |
| 122 | ▶ | Tailwind - Media Queries & Pseudo Selectors | 🟡 Skim 2× | 4m | 3 | ↳ s06-p02 | Vanilla/inline styling basics — 2× |
| 123 | ▶ | Dynamic & Conditional Styling with Tailwind | 🟢 Must | 10m | 3 | ↳ s06-p02 | CSS Modules and Tailwind are the mainstream choices today |
| 124 | ▶ | Migrating The Demo App to Tailwind CSS | 🟡 Skim 2× | 3m | 3 | ↳ s06-p02 | Vanilla/inline styling basics — 2× |
| 125 | ▶ | Tailwind CSS - Pros & Cons | 🟡 Skim 2× | 3m | 3 | ↳ s06-p02 | Vanilla/inline styling basics — 2× |
|  | 🛠 | Styling kata — three ways | 🟡 Skim 2× | 30m | 3 | ★ new (scaffold) | Style one component three ways: inline style object, CSS Module with a conditional class, and Tailwind 4 utilities with a conditional variant. |
|  | ✚ | Tailwind CSS 4 + shadcn/ui & Radix primitives | 🔵 Supplement | 1h | 4 | ★ new (scaffold) | Add Tailwind 4 via @tailwindcss/vite, define tokens with @theme, then add two shadcn/ui components (Button, Dialog) and inspect the Radix primitives they wrap. — [Tailwind with Vite](https://tailwindcss.com/docs/installation/using-vite), [shadcn/ui for Vite](https://ui.shadcn.com/docs/installation/vite), [Radix Primitives](https://www.radix-ui.com/primitives) |

**Skipped (5):** 114, 115, 116, 117, 118  
*styled-components: runtime CSS-in-JS is in maintenance mode and does not fit Server Components*

### Section 7 — Debugging

*Debugging React Apps* · track **Core React** · 6/7 items scheduled · 59m · day 4

| # | | Lesson | Tier | Time | Day | Project | Why |
|---:|---|---|---|---:|---:|---|---|
| 127 | ▶ | The Starting Project | 🟡 Skim 2× | 1m | 4 | ★ new (remote-zip) | Error messages and breakpoints basics — 2× |
| 128 | ▶ | Understanding React Error Messages | 🟡 Skim 2× | 5m | 4 | ↳ s07-p01 | Error messages and breakpoints basics — 2× |
| 129 | ▶ | Using the Browser Debugger & Breakpoints | 🟡 Skim 2× | 5m | 4 | ↳ s07-p01 | Error messages and breakpoints basics — 2× |
| 130 | ▶ | Understanding React's Strict Mode | 🟢 Must | 11m | 4 | ↳ s07-p01 | StrictMode double-invocation and React DevTools are daily tools |
| 131 | ▶ | Using the React DevTools (Browser Extension) | 🟢 Must | 7m | 4 | ↳ s07-p01 | StrictMode double-invocation and React DevTools are daily tools |
|  | 🛠 | Debugging kata — break it, fix it | 🟡 Skim 2× | 30m | 4 | ↳ s07-p01 | In the debugging starter, introduce a missing key, a state mutation and an effect that misbehaves under StrictMode; fix each using the error overlay, breakpoints and React DevTools. |

**Skipped (1):** 126  
*Module intro — no content an experienced dev needs*

### Section 8 — Refs & Portals

*Working with Refs & Portals* · track **Core React** · 18/19 items scheduled · 3h 02m · day 4

| # | | Lesson | Tier | Time | Day | Project | Why |
|---:|---|---|---|---:|---:|---|---|
| 132 | ▶ | Module Introduction & Starting Project | 🟡 Skim 2× | 2m | 4 | ★ new (remote-zip) | Project plumbing or repetition — 2× |
| 133 | ▶ | Repetition - Managing User Input with State (Two-Way-Binding) | 🟡 Skim 2× | 4m | 4 | ↳ s08-p01 | Project plumbing or repetition — 2× |
| 135 | ▶ | Introducing Refs - Connecting & Accessing HTML Elements via Refs | 🟢 Must | 10m | 4 | ↳ s08-p01 | Refs vs state, imperative handles and portals — 1× |
| 136 | ▶ | Manipulating the DOM via Refs | 🟢 Must | 4m | 4 | ↳ s08-p01 | Refs vs state, imperative handles and portals — 1× |
| 137 | ▶ | Refs vs State Values | 🟢 Must | 8m | 4 | ↳ s08-p01 | Refs vs state, imperative handles and portals — 1× |
| 138 | ▶ | Adding Challenges to the Demo Project | 🟡 Skim 2× | 3m | 4 | ↳ s08-p01 | Project plumbing or repetition — 2× |
| 139 | ▶ | Setting Timers & Managing State | 🟡 Skim 2× | 3m | 4 | ↳ s08-p01 | Project plumbing or repetition — 2× |
| 140 | ▶ | Using Refs for More Than DOM Element Connections | 🟢 Must | 14m | 4 | ↳ s08-p01 | Refs vs state, imperative handles and portals — 1× |
| 141 | ▶ | Adding a Modal Component | 🟡 Skim 2× | 4m | 4 | ↳ s08-p01 | Project plumbing or repetition — 2× |
| 142 | ▶ | Forwarding Refs to Custom Components | 🟡 Skim 2× | 4m | 4 | ↳ s08-p01 | forwardRef is legacy in React 19 — ref is a regular prop now; watch for the concept only |
| 143 | ▶ | Exposing Component APIs via the useImperativeHandle Hook | 🟢 Must | 14m | 4 | ↳ s08-p01 | Refs vs state, imperative handles and portals — 1× |
| 144 | ▶ | More Examples - When To Use Refs & State | 🟢 Must | 15m | 4 | ↳ s08-p01 | Refs vs state, imperative handles and portals — 1× |
| 145 | ▶ | Sharing State Across Components | 🟡 Skim 2× | 3m | 4 | ↳ s08-p01 | Project plumbing or repetition — 2× |
| 146 | ▶ | Enhancing the Demo App Result Modal | 🟡 Skim 2× | 2m | 4 | ↳ s08-p01 | Project plumbing or repetition — 2× |
| 147 | 📄 | Closing the Modal via the ESC (Escape) Key | 🟡 Skim 2× | 5m | 4 | ↳ s08-p01 | Native <dialog> handles Esc via its cancel/close events |
| 148 | ▶ | Introducing & Understanding Portals | 🟢 Must | 12m | 4 | ↳ s08-p01 | Refs vs state, imperative handles and portals — 1× |
|  | 🛠 | Refs & portals kata — imperative modal | 🟢 Must | 45m | 4 | ★ new (scaffold) | Build a <dialog>-based Modal rendered with createPortal and opened through useImperativeHandle, passing ref as a regular prop (no forwardRef); focus an input via a ref and keep a timer id in a ref. |
|  | ✚ | React 19 API changes: ref as prop, ref cleanup, <Context> provider, metadata | 🔵 Supplement | 30m | 4 |  | Rewrite one forwardRef component as a plain ref prop, add a ref callback that returns a cleanup function, and render <title>/<meta> from a component. — [React 19 release notes](https://react.dev/blog/2024/12/05/react-19), [<title> component](https://react.dev/reference/react-dom/components/title) |

**Skipped (1):** 134  
*Fragments repetition*

### Section 9 — Project Management App

*Practice Project - Project Management App (with Components, State, Refs & More)* · track **Core React** · 16/16 items scheduled · 4h 21m · day 5

| # | | Lesson | Tier | Time | Day | Project | Why |
|---:|---|---|---|---:|---:|---|---|
| 149 | ▶ | Module Introduction & Starting Project | 🟢 Must | 3h 06m | 5 | ★ new (remote-zip) | Build-first: read the task, build it yourself from the starter, then skim the solution (project manager) (+3h build) |
| 150 | ▶ | Adding a Projects Sidebar Component | 🟡 Skim 2× | 2m | 5 | ↳ s09-p01 | Solution walkthrough — skim at 2× after you built it yourself |
| 151 | ▶ | Styling the Sidebar & Button with Tailwind CSS | 🟡 Skim 2× | 3m | 5 | ↳ s09-p01 | Solution walkthrough — skim at 2× after you built it yourself |
| 152 | ▶ | Adding the New Project Component & A Reusable Input Component | 🟡 Skim 2× | 4m | 5 | ↳ s09-p01 | Solution walkthrough — skim at 2× after you built it yourself |
| 153 | ▶ | Styling Buttons & Inputs with Tailwind CSS | 🟡 Skim 2× | 5m | 5 | ↳ s09-p01 | Solution walkthrough — skim at 2× after you built it yourself |
| 154 | ▶ | Splitting Components to Split JSX & Tailwind Styles (for Higher Reusability) | 🟡 Skim 2× | 4m | 5 | ↳ s09-p01 | Solution walkthrough — skim at 2× after you built it yourself |
| 155 | ▶ | Managing State to Switch Between Components | 🟡 Skim 2× | 5m | 5 | ↳ s09-p01 | Solution walkthrough — skim at 2× after you built it yourself |
| 156 | ▶ | Collecting User Input with Refs & Forwarded Refs | 🟡 Skim 2× | 8m | 5 | ↳ s09-p01 | Uses forwardRef — pass ref as a plain prop in your own build (React 19) |
| 157 | ▶ | Handling Project Creation & Updating the UI | 🟡 Skim 2× | 4m | 5 | ↳ s09-p01 | Solution walkthrough — skim at 2× after you built it yourself |
| 158 | ▶ | Validating User Input & Showing an Error Modal via useImperativeHandle | 🟡 Skim 2× | 7m | 5 | ↳ s09-p01 | Solution walkthrough — skim at 2× after you built it yourself |
| 159 | ▶ | Styling the Modal via Tailwind CSS | 🟡 Skim 2× | 4m | 5 | ↳ s09-p01 | Solution walkthrough — skim at 2× after you built it yourself |
| 160 | ▶ | Making Projects Selectable & Viewing Project Details | 🟡 Skim 2× | 9m | 5 | ↳ s09-p01 | Solution walkthrough — skim at 2× after you built it yourself |
| 161 | ▶ | Handling Project Deletion | 🟡 Skim 2× | 3m | 5 | ↳ s09-p01 | Solution walkthrough — skim at 2× after you built it yourself |
| 162 | ▶ | Adding Project Tasks & A Tasks Component | 🟡 Skim 2× | 4m | 5 | ↳ s09-p01 | Solution walkthrough — skim at 2× after you built it yourself |
| 163 | ▶ | Managing Tasks & Understanding Prop Drilling | 🟡 Skim 2× | 9m | 5 | ↳ s09-p01 | Solution walkthrough — skim at 2× after you built it yourself |
| 164 | ▶ | Clearing Tasks & Fixing Minor Bugs | 🟡 Skim 2× | 4m | 5 | ↳ s09-p01 | Solution walkthrough — skim at 2× after you built it yourself |

### Section 10 — Context & useReducer

*React's Context API & useReducer - Advanced State Management* · track **Core React** · 13/14 items scheduled · 2h 36m · days 5–6

| # | | Lesson | Tier | Time | Day | Project | Why |
|---:|---|---|---|---:|---:|---|---|
| 166 | ▶ | Understanding Prop Drilling & Project Overview | 🟡 Skim 2× | 4m | 5 | ★ new (remote-zip) | Project setup or legacy Consumer API — 2× |
| 167 | ▶ | Prop Drilling - Component Composition as a Solution | 🟢 Must | 9m | 5 | ↳ s10-p01 | Context + reducer architecture — 1× |
| 168 | ▶ | Introducing the Context API | 🟢 Must | 4m | 5 | ↳ s10-p01 | Context + reducer architecture — 1× |
| 169 | ▶ | Creating & Providing The Context | 🟢 Must | 14m | 5 | ↳ s10-p01 | React 19: render <MyContext value={…}> directly — <MyContext.Provider> is no longer needed |
| 170 | ▶ | Consuming the Context | 🟢 Must | 14m | 5 | ↳ s10-p01 | Context + reducer architecture — 1× |
| 171 | ▶ | Linking the Context to State | 🟢 Must | 12m | 5 | ↳ s10-p01 | Context + reducer architecture — 1× |
| 172 | ▶ | A Different Way Of Consuming Context | 🟡 Skim 2× | 3m | 5 | ↳ s10-p01 | <Context.Consumer> is legacy; React 19 adds use(Context) |
| 173 | ▶ | What Happens When Context Values Change | 🟢 Must | 3m | 5 | ↳ s10-p01 | Context + reducer architecture — 1× |
| 174 | ▶ | Migrating the Entire Demo Project to use the Context API | 🟡 Skim 2× | 4m | 5 | ↳ s10-p01 | Project setup or legacy Consumer API — 2× |
| 175 | ▶ | Outsourcing Context & State Into a Separate Provider Component | 🟢 Must | 10m | 6 | ↳ s10-p01 | Context + reducer architecture — 1× |
| 176 | ▶ | Introducing the useReducer Hook | 🟢 Must | 17m | 6 | ↳ s10-p01 | Context + reducer architecture — 1× |
| 177 | ▶ | Dispatching Actions & Editing State with useReducer | 🟢 Must | 17m | 6 | ↳ s10-p01 | Context + reducer architecture — 1× |
|  | 🛠 | Context + reducer kata — cart | 🟢 Must | 45m | 6 | ★ new (scaffold) | Build a cart with <CartContext value={…}> backed by useReducer (add / remove / update quantity) and read it with use(CartContext). |

**Skipped (1):** 165  
*Module intro — no content an experienced dev needs*

### Section 11 — Side Effects & useEffect

*Handling Side Effects & Working with the useEffect() Hook* · track **Core React** · 17/17 items scheduled · 3h 04m · day 6

| # | | Lesson | Tier | Time | Day | Project | Why |
|---:|---|---|---|---:|---:|---|---|
| 178 | ▶ | Module Introduction & Starting Project | 🟡 Skim 2× | 3m | 6 | ★ new (remote-zip) | Setup or small fix — 2× |
| 179 | ▶ | What's a Side Effect A Thorough Example | 🟢 Must | 12m | 6 | ↳ s11-p01 | Effect semantics, dependencies and cleanup — the #1 source of React bugs |
| 180 | ▶ | A Potential Problem with Side Effects - An Infinite Loop | 🟢 Must | 5m | 6 | ↳ s11-p01 | Effect semantics, dependencies and cleanup — the #1 source of React bugs |
| 181 | ▶ | Using useEffect for Handling (Some) Side Effects | 🟢 Must | 9m | 6 | ↳ s11-p01 | Effect semantics, dependencies and cleanup — the #1 source of React bugs |
| 182 | ▶ | Not All Side Effects Need useEffect | 🟢 Must | 13m | 6 | ↳ s11-p01 | Effect semantics, dependencies and cleanup — the #1 source of React bugs |
| 183 | ▶ | useEffect Not Needed - Another Example | 🟢 Must | 14m | 6 | ↳ s11-p01 | Effect semantics, dependencies and cleanup — the #1 source of React bugs |
| 184 | ▶ | Preparing Another Use-Case For useEffect | 🟡 Skim 2× | 3m | 6 | ↳ s11-p01 | Setup or small fix — 2× |
| 185 | ▶ | Using useEffect for Syncing With Browser APIs | 🟢 Must | 7m | 6 | ↳ s11-p01 | Effect semantics, dependencies and cleanup — the #1 source of React bugs |
| 186 | ▶ | Understanding Effect Dependencies | 🟢 Must | 5m | 6 | ↳ s11-p01 | Effect semantics, dependencies and cleanup — the #1 source of React bugs |
| 187 | 📄 | Fixing a Small Bug | 🟡 Skim 2× | 5m | 6 | ↳ s11-p01 | Setup or small fix — 2× |
| 188 | ▶ | Preparing Another Problem That Can Be Fixed with useEffect | 🟡 Skim 2× | 3m | 6 | ↳ s11-p01 | Setup or small fix — 2× |
| 189 | ▶ | Introducing useEffect's Cleanup Function | 🟢 Must | 8m | 6 | ↳ s11-p01 | Effect semantics, dependencies and cleanup — the #1 source of React bugs |
| 190 | ▶ | The Problem with Object & Function Dependencies | 🟢 Must | 14m | 6 | ↳ s11-p01 | Effect semantics, dependencies and cleanup — the #1 source of React bugs |
| 191 | ▶ | The useCallback Hook | 🟢 Must | 7m | 6 | ↳ s11-p01 | Effect semantics, dependencies and cleanup — the #1 source of React bugs |
| 192 | ▶ | useEffect's Cleanup Function - Another Example | 🟢 Must | 13m | 6 | ↳ s11-p01 | Effect semantics, dependencies and cleanup — the #1 source of React bugs |
| 193 | ▶ | Optimizing State Updates | 🟡 Skim 2× | 3m | 6 | ↳ s11-p01 | Setup or small fix — 2× |
|  | ✚ | You Might Not Need an Effect + useEffectEvent | 🔵 Supplement | 1h | 6 |  | Read the guide, then refactor two effects from S11 into derived values or event handlers, and move a non-reactive callback into useEffectEvent. — [You Might Not Need an Effect](https://react.dev/learn/you-might-not-need-an-effect), [useEffectEvent](https://react.dev/reference/react/useEffectEvent) |

### Section 12 — Quiz App

*Practice Project - Building a Quiz App* · track **Core React** · 12/12 items scheduled · 3h 56m · day 7

| # | | Lesson | Tier | Time | Day | Project | Why |
|---:|---|---|---|---:|---:|---|---|
| 194 | ▶ | Module Introduction & Starting Project | 🟢 Must | 2h 34m | 7 | ★ new (remote-zip) | Build-first: read the task, build it yourself from the starter, then skim the solution (quiz app) (+2h 30m build) |
| 195 | ▶ | A First Component & Some State | 🟡 Skim 2× | 5m | 7 | ↳ s12-p01 | Solution walkthrough — skim at 2× after you built it yourself |
| 196 | ▶ | Deriving Values, Outputting Questions & Registering Answers | 🟡 Skim 2× | 8m | 7 | ↳ s12-p01 | Solution walkthrough — skim at 2× after you built it yourself |
| 197 | ▶ | Shuffling Answers & Adding Quiz Logic | 🟡 Skim 2× | 4m | 7 | ↳ s12-p01 | Solution walkthrough — skim at 2× after you built it yourself |
| 198 | ▶ | Adding Question Timers | 🟡 Skim 2× | 7m | 7 | ↳ s12-p01 | Solution walkthrough — skim at 2× after you built it yourself |
| 199 | ▶ | Working with Effect Dependencies & useCallback | 🟡 Skim 2× | 5m | 7 | ↳ s12-p01 | Solution walkthrough — skim at 2× after you built it yourself |
| 200 | ▶ | Using Effect Cleanup Functions & Using Keys for Resetting Components | 🟢 Must | 13m | 7 | ↳ s12-p01 | Key-based component reset is a pattern worth seeing at 1× |
| 201 | ▶ | Highlighting Selected Answers & Managing More State | 🟡 Skim 2× | 7m | 7 | ↳ s12-p01 | Solution walkthrough — skim at 2× after you built it yourself |
| 202 | ▶ | Splitting Components Up To Solve Problems | 🟡 Skim 2× | 11m | 7 | ↳ s12-p01 | Solution walkthrough — skim at 2× after you built it yourself |
| 203 | ▶ | Moving Logic To Components That Actually Need It (Moving State Down) | 🟡 Skim 2× | 8m | 7 | ↳ s12-p01 | Solution walkthrough — skim at 2× after you built it yourself |
| 204 | ▶ | Setting Different Timers Based On The Selected Answer | 🟡 Skim 2× | 5m | 7 | ↳ s12-p01 | Solution walkthrough — skim at 2× after you built it yourself |
| 205 | ▶ | Outputting Quiz Results | 🟡 Skim 2× | 9m | 7 | ↳ s12-p01 | Solution walkthrough — skim at 2× after you built it yourself |

### Section 13 — Behind the Scenes & Optimization

*A Look Behind The Scenes Of React & Optimization Techniques* · track **Core React** · 13/15 items scheduled · 3h 24m · days 7–8

| # | | Lesson | Tier | Time | Day | Project | Why |
|---:|---|---|---|---:|---:|---|---|
| 207 | ▶ | React Builds A Component Tree - How React Works Behind The Scenes | 🟢 Must | 14m | 7 | ★ new (remote-zip) | How rendering, reconciliation, keys and batching really work |
| 208 | ▶ | Analyzing Component Function Executions via React's DevTools Profiler | 🟢 Must | 10m | 7 | ↳ s13-p01 | How rendering, reconciliation, keys and batching really work |
| 209 | ▶ | Avoiding Component Function Executions with memo() | 🟡 Skim 2× | 5m | 7 | ↳ s13-p01 | Manual memoization — React Compiler 1.0 now does this; know the concept, do not drill it |
| 210 | ▶ | Avoiding Component Function Executions with Clever Structuring | 🟢 Must | 10m | 7 | ↳ s13-p01 | How rendering, reconciliation, keys and batching really work |
| 211 | ▶ | Understanding the useCallback() Hook | 🟡 Skim 2× | 5m | 7 | ↳ s13-p01 | Manual memoization — React Compiler 1.0 now does this; know the concept, do not drill it |
| 212 | ▶ | Understanding the useMemo() Hook | 🟡 Skim 2× | 4m | 7 | ↳ s13-p01 | Manual memoization — React Compiler 1.0 now does this; know the concept, do not drill it |
| 213 | ▶ | React Uses A Virtual DOM - Time To Explore It! | 🟢 Must | 12m | 7 | ↳ s13-p01 | How rendering, reconciliation, keys and batching really work |
| 214 | ▶ | Why Keys Matter When Managing State! | 🟢 Must | 20m | 7 | ↳ s13-p01 | How rendering, reconciliation, keys and batching really work |
| 215 | ▶ | More Reasons For Why Keys Matter | 🟢 Must | 5m | 7 | ↳ s13-p01 | How rendering, reconciliation, keys and batching really work |
| 216 | ▶ | Using Keys For Resetting Components | 🟢 Must | 9m | 7 | ↳ s13-p01 | How rendering, reconciliation, keys and batching really work |
| 217 | ▶ | State Scheduling & Batching | 🟢 Must | 10m | 8 | ↳ s13-p01 | How rendering, reconciliation, keys and batching really work |
|  | ✚ | React Compiler 1.0 & compiler lint rules | 🔵 Supplement | 1h | 8 | ★ new (scaffold) | Enable babel-plugin-react-compiler in a Vite app, compare Profiler renders with and without it, and fix whatever the compiler-powered react-hooks lint rules report. — [React Compiler](https://react.dev/learn/react-compiler), [eslint-plugin-react-hooks](https://www.npmjs.com/package/eslint-plugin-react-hooks) |
|  | ✚ | React 19.2: <Activity> & Performance Tracks | 🔵 Supplement | 40m | 8 |  | Wrap a tab panel in <Activity mode="hidden"> to keep its state, then record a Chrome Performance trace and find the React Scheduler/Components tracks. — [<Activity>](https://react.dev/reference/react/Activity), [React 19.2 release](https://react.dev/blog/2025/10/01/react-19-2) |

**Skipped (2):** 206, 218  
*Module intro — no content an experienced dev needs · MillionJS is niche and redundant with the React Compiler*

### Section 14 — Class-based Components

*An Alternative Way Of Building Components - Class-based Components* · track **Legacy & Bonus** · 2/10 items scheduled · 1h 01m · day 8

| # | | Lesson | Tier | Time | Day | Project | Why |
|---:|---|---|---|---:|---:|---|---|
| 227 | ▶ | Introducing Error Boundaries | 🟢 Must | 16m | 8 | ↳ s14-p02 | Error boundaries are still class-based under the hood; the concept is essential |
|  | ✚ | Error boundaries today: react-error-boundary + Suspense | 🔵 Supplement | 45m | 8 |  | Wrap a data component in <ErrorBoundary fallbackRender> + <Suspense>, add a reset button, and log errors with createRoot onCaughtError/onUncaughtError. — [react-error-boundary](https://github.com/bvaughn/react-error-boundary), [createRoot options](https://react.dev/reference/react-dom/client/createRoot), [<Suspense>](https://react.dev/reference/react/Suspense) |

**Skipped (8):** 219, 220, 221, 222, 223, 224, 225, 226  
*Class components are legacy — you only meet them in old codebases*

### Section 15 — HTTP Requests

*Sending Http Requests (e.g. Connecting to a Database)* · track **Core React** · 13/16 items scheduled · 1h 01m · day 8

| # | | Lesson | Tier | Time | Day | Project | Why |
|---:|---|---|---|---:|---:|---|---|
| 230 | ▶ | How (Not) To Connect To A Database | 🟡 Skim 2× | 4m | 8 |  | fetch-in-useEffect is what TanStack Query and loaders replace; know the pattern and its pitfalls — 2× |
| 231 | ▶ | Starting Project & Dummy Backend API | 🟡 Skim 2× | 2m | 8 | ★ new (remote-zip) | fetch-in-useEffect is what TanStack Query and loaders replace; know the pattern and its pitfalls — 2× |
| 232 | ▶ | Preparing the App For Data Fetching | 🟡 Skim 2× | 4m | 8 | ↳ s15-p01 | fetch-in-useEffect is what TanStack Query and loaders replace; know the pattern and its pitfalls — 2× |
| 233 | ▶ | How NOT To Send HTTP Requests (And Why It's Wrong) | 🟡 Skim 2× | 4m | 8 | ↳ s15-p01 | fetch-in-useEffect is what TanStack Query and loaders replace; know the pattern and its pitfalls — 2× |
| 234 | ▶ | Sending HTTP Requests (GET Request) via useEffect | 🟡 Skim 2× | 3m | 8 | ↳ s15-p01 | fetch-in-useEffect is what TanStack Query and loaders replace; know the pattern and its pitfalls — 2× |
| 236 | ▶ | Handling Loading States | 🟡 Skim 2× | 4m | 8 | ↳ s15-p01 | fetch-in-useEffect is what TanStack Query and loaders replace; know the pattern and its pitfalls — 2× |
| 238 | ▶ | Handling HTTP Errors | 🟡 Skim 2× | 6m | 8 | ↳ s15-p01 | fetch-in-useEffect is what TanStack Query and loaders replace; know the pattern and its pitfalls — 2× |
| 239 | ▶ | Transforming Fetched Data | 🟡 Skim 2× | 4m | 8 | ↳ s15-p01 | fetch-in-useEffect is what TanStack Query and loaders replace; know the pattern and its pitfalls — 2× |
| 240 | ▶ | Extracting Code & Improving Code Structure | 🟡 Skim 2× | 2m | 8 | ↳ s15-p01 | fetch-in-useEffect is what TanStack Query and loaders replace; know the pattern and its pitfalls — 2× |
| 241 | ▶ | Sending Data with POST Requests | 🟡 Skim 2× | 7m | 8 | ↳ s15-p01 | fetch-in-useEffect is what TanStack Query and loaders replace; know the pattern and its pitfalls — 2× |
| 242 | ▶ | Using Optimistic Updating | 🟢 Must | 13m | 8 | ↳ s15-p01 | Optimistic updating — the idea behind useOptimistic and Query mutations |
| 243 | ▶ | Deleting Data (via DELETE HTTP Requests) | 🟡 Skim 2× | 3m | 8 | ↳ s15-p01 | fetch-in-useEffect is what TanStack Query and loaders replace; know the pattern and its pitfalls — 2× |
| 244 | ▶ | Practice - Fetching Data | 🟡 Skim 2× | 5m | 8 | ↳ s15-p01 | fetch-in-useEffect is what TanStack Query and loaders replace; know the pattern and its pitfalls — 2× |

**Skipped (3):** 229, 235, 237  
*async/await or import trivia you know*

### Section 16 — Custom Hooks

*Building Custom React Hooks* · track **Core React** · 7/7 items scheduled · 1h 05m · day 8

| # | | Lesson | Tier | Time | Day | Project | Why |
|---:|---|---|---|---:|---:|---|---|
| 245 | ▶ | Module Introduction & Starting Project | 🟡 Skim 2× | 2m | 8 | ★ new (remote-zip) | Setup — 2× |
| 246 | ▶ | Revisiting the Rules of Hooks & Why To Use Hooks | 🟢 Must | 10m | 8 | ↳ s16-p01 | Custom hooks are the main logic-reuse primitive |
| 247 | ▶ | Creating a Custom Hook | 🟢 Must | 9m | 8 | ↳ s16-p01 | Custom hooks are the main logic-reuse primitive |
| 248 | ▶ | Custom Hook - Managing State & Returning State Values | 🟢 Must | 18m | 8 | ↳ s16-p01 | Custom hooks are the main logic-reuse primitive |
| 249 | ▶ | Exposing Nested Functions From The Custom Hook | 🟢 Must | 10m | 8 | ↳ s16-p01 | Custom hooks are the main logic-reuse primitive |
| 250 | ▶ | Using A Custom Hook in Multiple Components | 🟢 Must | 8m | 8 | ↳ s16-p01 | Custom hooks are the main logic-reuse primitive |
| 251 | ▶ | Creating Flexible Custom Hooks | 🟢 Must | 8m | 8 | ↳ s16-p01 | Custom hooks are the main logic-reuse primitive |

### Section 17 — Forms & User Input

*Working with Forms & User Input* · track **Core React** · 16/16 items scheduled · 1h 36m · days 8–9

| # | | Lesson | Tier | Time | Day | Project | Why |
|---:|---|---|---|---:|---:|---|---|
| 252 | ▶ | Module Introduction & Starting Project | 🟡 Skim 2× | 2m | 8 | ★ new (remote-zip) | Hand-rolled controlled-input validation — superseded by Form Actions + Zod/RHF — 2× |
| 253 | ▶ | What Are Forms & What's Tricky About Them | 🟡 Skim 2× | 3m | 8 | ↳ s17-p01 | Hand-rolled controlled-input validation — superseded by Form Actions + Zod/RHF — 2× |
| 254 | ▶ | Handling Form Submission | 🟢 Must | 19m | 8 | ↳ s17-p01 | Form submission, FormData and native validation are the foundation of Form Actions |
| 255 | ▶ | Managing & Getting User Input via State & Generic Handlers | 🟡 Skim 2× | 7m | 8 | ↳ s17-p01 | Hand-rolled controlled-input validation — superseded by Form Actions + Zod/RHF — 2× |
| 256 | ▶ | Getting User Input via Refs | 🟡 Skim 2× | 3m | 9 | ↳ s17-p01 | Hand-rolled controlled-input validation — superseded by Form Actions + Zod/RHF — 2× |
| 257 | ▶ | Getting Values via FormData & Native Browser APIs | 🟢 Must | 15m | 9 | ↳ s17-p01 | Form submission, FormData and native validation are the foundation of Form Actions |
| 258 | ▶ | Resetting Forms | 🟡 Skim 2× | 3m | 9 | ↳ s17-p01 | Hand-rolled controlled-input validation — superseded by Form Actions + Zod/RHF — 2× |
| 259 | ▶ | Validating Input on Every Keystroke via State | 🟡 Skim 2× | 5m | 9 | ↳ s17-p01 | Hand-rolled controlled-input validation — superseded by Form Actions + Zod/RHF — 2× |
| 260 | ▶ | Validating Input Upon Lost Focus (Blur) | 🟡 Skim 2× | 5m | 9 | ↳ s17-p01 | Hand-rolled controlled-input validation — superseded by Form Actions + Zod/RHF — 2× |
| 261 | ▶ | Validating Input Upon Form Submission | 🟡 Skim 2× | 5m | 9 | ↳ s17-p01 | Hand-rolled controlled-input validation — superseded by Form Actions + Zod/RHF — 2× |
| 262 | ▶ | Validating Input via Built-in Validation Props | 🟢 Must | 8m | 9 | ↳ s17-p01 | Form submission, FormData and native validation are the foundation of Form Actions |
| 263 | ▶ | Mixing Custom & Built-in Validation Logic | 🟡 Skim 2× | 3m | 9 | ↳ s17-p01 | Hand-rolled controlled-input validation — superseded by Form Actions + Zod/RHF — 2× |
| 264 | ▶ | Building & Using a Reusable Input Component | 🟡 Skim 2× | 6m | 9 | ↳ s17-p01 | Hand-rolled controlled-input validation — superseded by Form Actions + Zod/RHF — 2× |
| 265 | ▶ | Outsourcing Validation Logic | 🟡 Skim 2× | 2m | 9 | ↳ s17-p01 | Hand-rolled controlled-input validation — superseded by Form Actions + Zod/RHF — 2× |
| 266 | ▶ | Creating a Custom useInput Hook | 🟡 Skim 2× | 9m | 9 | ↳ s17-p01 | Hand-rolled controlled-input validation — superseded by Form Actions + Zod/RHF — 2× |
| 267 | ▶ | Using Third-Party Form Libraries | 🟡 Skim 2× | 1m | 9 | ↳ s17-p01 | Hand-rolled controlled-input validation — superseded by Form Actions + Zod/RHF — 2× |

### Section 18 — Form Actions

*Handling Forms via Form Actions* · track **Core React** · 16/16 items scheduled · 3h 32m · day 9

| # | | Lesson | Tier | Time | Day | Project | Why |
|---:|---|---|---|---:|---:|---|---|
| 268 | ▶ | Module Introduction | 🟡 Skim 2× | 2m | 9 | ★ new (remote-zip) | Intro / summary — 2× |
| 269 | ▶ | What are Form Actions | 🟢 Must | 11m | 9 | ↳ s18-p01 | React 19 Actions: useActionState, useFormStatus, useOptimistic — current and essential |
| 270 | ▶ | Adding Validation Checks | 🟢 Must | 13m | 9 | ↳ s18-p01 | React 19 Actions: useActionState, useFormStatus, useOptimistic — current and essential |
| 271 | ▶ | Managing Form-dependent State with useActionState() | 🟢 Must | 20m | 9 | ↳ s18-p01 | React 19 Actions: useActionState, useFormStatus, useOptimistic — current and essential |
| 272 | ▶ | Using User Input | 🟢 Must | 17m | 9 | ↳ s18-p01 | React 19 Actions: useActionState, useFormStatus, useOptimistic — current and essential |
| 273 | ▶ | Moving the Action Function out of the Component | 🟢 Must | 5m | 9 | ↳ s18-p01 | React 19 Actions: useActionState, useFormStatus, useOptimistic — current and essential |
| 274 | ▶ | A Demo App - Introduction | 🟢 Must | 6m | 9 | ★ new (remote-zip) | React 19 Actions: useActionState, useFormStatus, useOptimistic — current and essential |
| 275 | ▶ | Handling Form Submission | 🟢 Must | 16m | 9 | ↳ s18-p02 | React 19 Actions: useActionState, useFormStatus, useOptimistic — current and essential |
| 276 | ▶ | Working with Asynchronous Form Actions | 🟢 Must | 11m | 9 | ↳ s18-p02 | React 19 Actions: useActionState, useFormStatus, useOptimistic — current and essential |
| 277 | ▶ | Updating the UI with useFormStatus() | 🟢 Must | 9m | 9 | ↳ s18-p02 | React 19 Actions: useActionState, useFormStatus, useOptimistic — current and essential |
| 278 | ▶ | Registering Multiple Form Actions | 🟢 Must | 8m | 9 | ↳ s18-p02 | React 19 Actions: useActionState, useFormStatus, useOptimistic — current and essential |
| 279 | ▶ | Sending an HTTP Request via a Form Action | 🟢 Must | 9m | 9 | ↳ s18-p02 | React 19 Actions: useActionState, useFormStatus, useOptimistic — current and essential |
| 280 | ▶ | Using the pending State from useActionState() | 🟢 Must | 7m | 9 | ↳ s18-p02 | React 19 Actions: useActionState, useFormStatus, useOptimistic — current and essential |
| 281 | ▶ | Adding Optimistic Updating | 🟢 Must | 16m | 9 | ↳ s18-p02 | React 19 Actions: useActionState, useFormStatus, useOptimistic — current and essential |
| 282 | ▶ | Module Summary | 🟡 Skim 2× | 2m | 9 | ↳ s18-p02 | Intro / summary — 2× |
|  | ✚ | Forms in production: Zod schemas + React Hook Form | 🔵 Supplement | 1h | 9 |  | Validate an S18 form action with a Zod schema (safeParse → field errors in useActionState), then build the same form with React Hook Form + zodResolver and compare. — [Zod](https://zod.dev), [React Hook Form](https://react-hook-form.com), [useActionState](https://react.dev/reference/react/useActionState) |

### Section 19 — Food Order App

*Practice Project - Building a Food Order App* · track **Core React** · 19/19 items scheduled · 6h 18m · days 10–11

| # | | Lesson | Tier | Time | Day | Project | Why |
|---:|---|---|---|---:|---:|---|---|
| 283 | ▶ | Module Introduction & Starting Project | 🟢 Must | 4h 07m | 10 | ★ new (remote-zip) | Build-first: read the task, build it yourself from the starter, then skim the solution (food order app) (+4h build) |
| 284 | ▶ | Planning the App & Adding a First Component | 🟡 Skim 2× | 4m | 10 | ↳ s19-p01 | Solution walkthrough — skim at 2× after you built it yourself |
| 285 | ▶ | Fetching Meals Data (GET HTTP Request) | 🟡 Skim 2× | 7m | 10 | ↳ s19-p01 | Solution walkthrough — skim at 2× after you built it yourself |
| 286 | ▶ | Adding a MealItem Component | 🟡 Skim 2× | 5m | 10 | ↳ s19-p01 | Solution walkthrough — skim at 2× after you built it yourself |
| 287 | ▶ | Formatting & Outputting Numbers as Currency | 🟡 Skim 2× | 2m | 10 | ↳ s19-p01 | Solution walkthrough — skim at 2× after you built it yourself |
| 288 | ▶ | Creating a Configurable & Flexible Custom Button Component | 🟡 Skim 2× | 5m | 10 | ↳ s19-p01 | Solution walkthrough — skim at 2× after you built it yourself |
| 289 | ▶ | Getting Started with Cart Context & Reducer | 🟡 Skim 2× | 13m | 10 | ↳ s19-p01 | Solution walkthrough — skim at 2× after you built it yourself |
| 290 | ▶ | Finishing & Using the Cart Context & Reducer | 🟡 Skim 2× | 10m | 10 | ↳ s19-p01 | Solution walkthrough — skim at 2× after you built it yourself |
| 291 | ▶ | Adding a Reusable Modal Component with useEffect | 🟡 Skim 2× | 5m | 10 | ↳ s19-p01 | Solution walkthrough — skim at 2× after you built it yourself |
| 292 | ▶ | Opening the Cart in the Modal via a New Context | 🟡 Skim 2× | 12m | 10 | ↳ s19-p01 | Solution walkthrough — skim at 2× after you built it yourself |
| 293 | ▶ | Working on the Cart Items | 🟡 Skim 2× | 5m | 10 | ↳ s19-p01 | Solution walkthrough — skim at 2× after you built it yourself |
| 294 | ▶ | Adding a Custom Input Component & Managing Modal Visibility | 🟡 Skim 2× | 12m | 10 | ↳ s19-p01 | Solution walkthrough — skim at 2× after you built it yourself |
| 295 | ▶ | Handling Form Submission & Validation | 🟡 Skim 2× | 4m | 11 | ↳ s19-p01 | Solution walkthrough — skim at 2× after you built it yourself |
| 296 | ▶ | Sending a POST Request with Order Data | 🟡 Skim 2× | 5m | 11 | ↳ s19-p01 | Solution walkthrough — skim at 2× after you built it yourself |
| 297 | ▶ | Adding a Custom HTTP Hook & Avoiding Common Errors | 🟡 Skim 2× | 16m | 11 | ↳ s19-p01 | Solution walkthrough — skim at 2× after you built it yourself |
| 298 | ▶ | Handling HTTP Loading & Error States | 🟡 Skim 2× | 2m | 11 | ↳ s19-p01 | Solution walkthrough — skim at 2× after you built it yourself |
| 299 | ▶ | Finishing Touches | 🟡 Skim 2× | 9m | 11 | ↳ s19-p01 | Solution walkthrough — skim at 2× after you built it yourself |
| 300 | ▶ | Migrating To Form Actions | 🟢 Must | 6m | 11 | ↳ s19-p01 | Migration to Form Actions — the modern part of this project |
| 301 | ▶ | Managing Form Status with Form Actions | 🟢 Must | 9m | 11 | ↳ s19-p01 | Migration to Form Actions — the modern part of this project |

### Section 22 — React Router

*Building a Multi-Page SPA with React Router* · track **Routing, Auth & Deploy** · 41/44 items scheduled · 7h 43m · days 11–12

| # | | Lesson | Tier | Time | Day | Project | Why |
|---:|---|---|---|---:|---:|---|---|
| 343 | ▶ | Routing - Multiple Pages in Single-Page Applications | 🟡 Skim 2× | 2m | 11 |  | Setup, variant or recap — 2× |
| 344 | ▶ | Project Setup & Installing React Router | 🟡 Skim 2× | 2m | 11 | ★ new (remote-zip) | Setup, variant or recap — 2× |
| 345 | ▶ | Defining Routes | 🟢 Must | 13m | 11 | ↳ s22-p01 | Data router: loaders, actions, fetchers — the same model as React Router 7 framework mode |
| 346 | ▶ | Adding a Second Route | 🟡 Skim 2× | 2m | 11 | ↳ s22-p01 | Setup, variant or recap — 2× |
| 347 | ▶ | Exploring an Alternative Way of Defining Routes | 🟡 Skim 2× | 2m | 11 | ↳ s22-p01 | createRoutesFromElements — prefer object route config |
| 348 | ▶ | Navigating between Pages with Links | 🟢 Must | 8m | 11 | ↳ s22-p01 | Data router: loaders, actions, fetchers — the same model as React Router 7 framework mode |
| 349 | ▶ | Layouts & Nested Routes | 🟢 Must | 14m | 11 | ↳ s22-p01 | Data router: loaders, actions, fetchers — the same model as React Router 7 framework mode |
| 350 | ▶ | Showing Error Pages with errorElement | 🟢 Must | 7m | 11 | ↳ s22-p01 | Data router: loaders, actions, fetchers — the same model as React Router 7 framework mode |
| 351 | ▶ | Working with Navigation Links (NavLink) | 🟢 Must | 11m | 11 | ↳ s22-p01 | Data router: loaders, actions, fetchers — the same model as React Router 7 framework mode |
| 352 | ▶ | Navigating Programmatically | 🟢 Must | 5m | 11 | ↳ s22-p01 | Data router: loaders, actions, fetchers — the same model as React Router 7 framework mode |
| 353 | ▶ | Defining & Using Dynamic Routes | 🟢 Must | 13m | 11 | ↳ s22-p01 | Data router: loaders, actions, fetchers — the same model as React Router 7 framework mode |
| 354 | ▶ | Adding Links for Dynamic Routes | 🟡 Skim 2× | 2m | 11 | ↳ s22-p01 | Setup, variant or recap — 2× |
| 355 | ▶ | Understanding Relative & Absolute Paths | 🟢 Must | 18m | 11 | ↳ s22-p01 | Data router: loaders, actions, fetchers — the same model as React Router 7 framework mode |
| 356 | ▶ | Working with Index Routes | 🟢 Must | 4m | 11 | ↳ s22-p01 | Data router: loaders, actions, fetchers — the same model as React Router 7 framework mode |
| 357 | ▶ | Onwards to a new Project Setup | 🟡 Skim 2× | 2m | 11 | ★ new (remote-zip) | Setup, variant or recap — 2× |
| 358 | ▶ | Time to Practice - Problem | 🟢 Must | 1h 03m | 11 | ↳ s22-p02 | Build-first: solve the practice yourself before watching 359 (+1h build) |
| 359 | ▶ | Time to Practice - Solution | 🟡 Skim 2× | 14m | 11 | ↳ s22-p02 | Setup, variant or recap — 2× |
| 360 | ▶ | Data Fetching with a loader() | 🟢 Must | 13m | 11 | ↳ s22-p02 | Data router: loaders, actions, fetchers — the same model as React Router 7 framework mode |
| 361 | ▶ | Using Data From A Loader In The Route Component | 🟢 Must | 5m | 11 | ↳ s22-p02 | Data router: loaders, actions, fetchers — the same model as React Router 7 framework mode |
| 362 | ▶ | More loader() Data Usage | 🟢 Must | 6m | 11 | ↳ s22-p02 | Data router: loaders, actions, fetchers — the same model as React Router 7 framework mode |
| 363 | ▶ | Where Should loader() Code Be Stored | 🟡 Skim 2× | 2m | 11 | ↳ s22-p02 | Setup, variant or recap — 2× |
| 364 | ▶ | When Are loader() Functions Executed | 🟢 Must | 5m | 11 | ↳ s22-p02 | Data router: loaders, actions, fetchers — the same model as React Router 7 framework mode |
| 365 | ▶ | Reflecting The Current Navigation State in the UI | 🟢 Must | 5m | 11 | ↳ s22-p02 | Data router: loaders, actions, fetchers — the same model as React Router 7 framework mode |
| 366 | ▶ | Returning Responses in loader()s | 🟢 Must | 7m | 11 | ↳ s22-p02 | Data router: loaders, actions, fetchers — the same model as React Router 7 framework mode |
| 367 | ▶ | Which Kind Of Code Goes Into loader()s | 🟡 Skim 2× | 1m | 11 | ↳ s22-p02 | Setup, variant or recap — 2× |
| 368 | ▶ | Error Handling with Custom Errors | 🟢 Must | 8m | 11 | ↳ s22-p02 | Data router: loaders, actions, fetchers — the same model as React Router 7 framework mode |
| 369 | ▶ | Extracting Error Data & Throwing Responses | 🟢 Must | 11m | 11 | ↳ s22-p02 | Data router: loaders, actions, fetchers — the same model as React Router 7 framework mode |
| 371 | ▶ | Dynamic Routes & loader()s | 🟢 Must | 13m | 11 | ↳ s22-p02 | Data router: loaders, actions, fetchers — the same model as React Router 7 framework mode |
| 372 | ▶ | The useRouteLoaderData() Hook & Accessing Data From Other Routes | 🟢 Must | 13m | 11 | ↳ s22-p02 | Data router: loaders, actions, fetchers — the same model as React Router 7 framework mode |
| 373 | ▶ | Planning Data Submission | 🟡 Skim 2× | 2m | 11 | ↳ s22-p02 | Setup, variant or recap — 2× |
| 374 | ▶ | Working with action() Functions | 🟢 Must | 15m | 12 | ↳ s22-p02 | Data router: loaders, actions, fetchers — the same model as React Router 7 framework mode |
| 375 | ▶ | Submitting Data Programmatically | 🟢 Must | 15m | 12 | ↳ s22-p02 | Data router: loaders, actions, fetchers — the same model as React Router 7 framework mode |
| 376 | ▶ | Updating the UI State Based on the Submission Status | 🟢 Must | 7m | 12 | ↳ s22-p02 | Data router: loaders, actions, fetchers — the same model as React Router 7 framework mode |
| 377 | ▶ | Validating User Input & Outputting Validation Errors | 🟢 Must | 12m | 12 | ↳ s22-p02 | Data router: loaders, actions, fetchers — the same model as React Router 7 framework mode |
| 378 | ▶ | Reusing Actions via Request Methods | 🟢 Must | 13m | 12 | ↳ s22-p02 | Data router: loaders, actions, fetchers — the same model as React Router 7 framework mode |
| 379 | ▶ | Behind-the-Scenes Work with useFetcher() | 🟢 Must | 15m | 12 | ↳ s22-p02 | Data router: loaders, actions, fetchers — the same model as React Router 7 framework mode |
| 380 | ▶ | Deferring Data Fetching with defer() | 🟡 Skim 2× | 6m | 12 | ↳ s22-p02 | defer() was removed in v7 — return promises directly and use <Await>; 381 explains |
| 381 | 📄 | defer() and json() with React Router v7 | 🟢 Must | 10m | 12 | ↳ s22-p02 | Data router: loaders, actions, fetchers — the same model as React Router 7 framework mode |
| 382 | ▶ | Controlling Which Data Should Be Deferred | 🟡 Skim 2× | 5m | 12 | ↳ s22-p02 | defer() was removed in v7 — concept only |
| 383 | ▶ | Module Summary | 🟡 Skim 2× | 2m | 12 | ↳ s22-p02 | Setup, variant or recap — 2× |
|  | ✚ | React Router 7: framework mode, route modules & typegen | 🔵 Supplement | 1h 30m | 12 | ★ new (scaffold) | Create a framework-mode app, port two S22 routes into route modules (loader/action/default export), and use the generated Route.* types. — [Picking a mode](https://reactrouter.com/start/modes), [Framework mode install](https://reactrouter.com/start/framework/installation), [Type safety](https://reactrouter.com/explanation/type-safety) |

**Skipped (3):** 342, 370, 385  
*Module intro — no content an experienced dev needs · json() was removed in React Router v7 — return plain objects or data() · Pre-6.4 router lectures; the 9 old-course video-archive zips (~5.6 GB) are never moved*

### Section 23 — Authentication

*Adding Authentication To React Apps* · track **Routing, Auth & Deploy** · 14/15 items scheduled · 1h 49m · day 12

| # | | Lesson | Tier | Time | Day | Project | Why |
|---:|---|---|---|---:|---:|---|---|
| 387 | ▶ | How Authentication Works | 🟢 Must | 15m | 12 | ★ new (remote-zip) | Auth fundamentals and route protection |
| 388 | ▶ | Project Setup & Route Setup | 🟡 Skim 2× | 3m | 12 | ↳ s23-p01 | localStorage-token flow — instructive, but not how you would ship auth today — 2× |
| 389 | ▶ | Working with Query Parameters | 🟡 Skim 2× | 5m | 12 | ↳ s23-p01 | localStorage-token flow — instructive, but not how you would ship auth today — 2× |
| 390 | ▶ | Implementing the Auth Action | 🟡 Skim 2× | 7m | 12 | ↳ s23-p01 | localStorage-token flow — instructive, but not how you would ship auth today — 2× |
| 391 | ▶ | Validating User Input & Outputting Validation Errors | 🟡 Skim 2× | 3m | 12 | ↳ s23-p01 | localStorage-token flow — instructive, but not how you would ship auth today — 2× |
| 392 | ▶ | Adding User Login | 🟡 Skim 2× | 2m | 12 | ↳ s23-p01 | localStorage-token flow — instructive, but not how you would ship auth today — 2× |
| 393 | ▶ | Attaching Auth Tokens to Outgoing Requests | 🟡 Skim 2× | 4m | 12 | ↳ s23-p01 | localStorage-token flow — instructive, but not how you would ship auth today — 2× |
| 394 | ▶ | Adding User Logout | 🟡 Skim 2× | 3m | 12 | ↳ s23-p01 | localStorage-token flow — instructive, but not how you would ship auth today — 2× |
| 395 | ▶ | Updating the UI Based on Auth Status | 🟡 Skim 2× | 4m | 12 | ↳ s23-p01 | localStorage-token flow — instructive, but not how you would ship auth today — 2× |
| 396 | 📄 | Important - loader()s must return null or any other value | 🟡 Skim 2× | 5m | 12 | ↳ s23-p01 | localStorage-token flow — instructive, but not how you would ship auth today — 2× |
| 397 | ▶ | Adding Route Protection | 🟢 Must | 5m | 12 | ↳ s23-p01 | Auth fundamentals and route protection |
| 398 | ▶ | Adding Automatic Logout | 🟡 Skim 2× | 3m | 12 | ↳ s23-p01 | localStorage-token flow — instructive, but not how you would ship auth today — 2× |
| 399 | ▶ | Managing the Token Expiration | 🟡 Skim 2× | 5m | 12 | ↳ s23-p01 | localStorage-token flow — instructive, but not how you would ship auth today — 2× |
|  | ✚ | Auth today: cookie sessions, Better Auth / Auth.js | 🔵 Supplement | 45m | 12 |  | Read the OWASP session cheat sheet, then list what the S23 app would change with httpOnly cookies (CSRF, expiry, logout) and skim a Better Auth quick start. — [OWASP Session Management](https://cheatsheetseries.owasp.org/cheatsheets/Session_Management_Cheat_Sheet.html), [Better Auth](https://www.better-auth.com/docs), [Auth.js](https://authjs.dev) |

**Skipped (1):** 386  
*Module intro — no content an experienced dev needs*

### Section 24 — Deployment

*Deploying React Apps* · track **Routing, Auth & Deploy** · 7/7 items scheduled · 40m · days 12–13

| # | | Lesson | Tier | Time | Day | Project | Why |
|---:|---|---|---|---:|---:|---|---|
| 401 | ▶ | Module Introduction | 🟡 Skim 2× | 1m | 12 | ★ new (remote-zip) | Generic build and hosting steps — 2× |
| 402 | ▶ | Deployment Steps | 🟡 Skim 2× | 3m | 12 | ↳ s24-p01 | Generic build and hosting steps — 2× |
| 403 | ▶ | Understanding Lazy Loading | 🟢 Must | 8m | 12 | ↳ s24-p01 | Code-splitting with lazy() and SPA rewrite rules |
| 404 | ▶ | Adding Lazy Loading | 🟢 Must | 15m | 12 | ↳ s24-p01 | Code-splitting with lazy() and SPA rewrite rules |
| 405 | ▶ | Building the Code For Production | 🟡 Skim 2× | 2m | 12 | ↳ s24-p01 | Generic build and hosting steps — 2× |
| 406 | ▶ | Deployment Example | 🟡 Skim 2× | 4m | 13 | ↳ s24-p01 | Generic build and hosting steps — 2× |
| 407 | ▶ | Server-side Routing & Required Configuration | 🟢 Must | 7m | 13 | ↳ s24-p01 | Code-splitting with lazy() and SPA rewrite rules |

### Section 25 — TanStack Query

*React Query - Tanstack Query - Handling HTTP Requests With Ease* · track **Server State** · 20/21 items scheduled · 5h 18m · day 13

| # | | Lesson | Tier | Time | Day | Project | Why |
|---:|---|---|---|---:|---:|---|---|
| 409 | ▶ | Project Setup & Overview | 🟡 Skim 2× | 3m | 13 | ★ new (remote-zip) | Setup, solution or repetition — 2× |
| 410 | ▶ | React Query - What & Why | 🟢 Must | 10m | 13 | ↳ s25-p01 | Server-state caching, mutations, invalidation, optimistic updates (TanStack Query v5) |
| 411 | ▶ | Installing & Using Tanstack Query - And Seeing Why It's Great! | 🟢 Must | 27m | 13 | ↳ s25-p01 | Server-state caching, mutations, invalidation, optimistic updates (TanStack Query v5) |
| 412 | ▶ | Understanding & Configuring Query Behaviors - Cache & Stale Data | 🟢 Must | 13m | 13 | ↳ s25-p01 | Server-state caching, mutations, invalidation, optimistic updates (TanStack Query v5) |
| 413 | ▶ | Dynamic Query Functions & Query Keys | 🟢 Must | 21m | 13 | ↳ s25-p01 | Server-state caching, mutations, invalidation, optimistic updates (TanStack Query v5) |
| 414 | ▶ | The Query Configuration Object & Aborting Requests | 🟢 Must | 9m | 13 | ↳ s25-p01 | Server-state caching, mutations, invalidation, optimistic updates (TanStack Query v5) |
| 415 | ▶ | Enabled & Disabled Queries | 🟢 Must | 12m | 13 | ↳ s25-p01 | Server-state caching, mutations, invalidation, optimistic updates (TanStack Query v5) |
| 416 | ▶ | Changing Data with Mutations | 🟢 Must | 19m | 13 | ↳ s25-p01 | Server-state caching, mutations, invalidation, optimistic updates (TanStack Query v5) |
| 417 | ▶ | Fetching More Data & Testing the Mutation | 🟢 Must | 11m | 13 | ↳ s25-p01 | Server-state caching, mutations, invalidation, optimistic updates (TanStack Query v5) |
| 418 | ▶ | Acting on Mutation Success & Invalidating Queries | 🟢 Must | 15m | 13 | ↳ s25-p01 | Server-state caching, mutations, invalidation, optimistic updates (TanStack Query v5) |
| 419 | ▶ | A Challenge! The Problem | 🟢 Must | 34m | 13 | ↳ s25-p01 | Build-first: solve the challenge before watching 420 (+30m build) |
| 420 | ▶ | A Challenge! The Solution | 🟡 Skim 2× | 10m | 13 | ↳ s25-p01 | Setup, solution or repetition — 2× |
| 421 | ▶ | Disabling Automatic Refetching After Invalidations | 🟡 Skim 2× | 2m | 13 | ↳ s25-p01 | Setup, solution or repetition — 2× |
| 422 | ▶ | Enhancing the Demo App & Repeating Mutation Concepts | 🟡 Skim 2× | 6m | 13 | ↳ s25-p01 | Setup, solution or repetition — 2× |
| 423 | ▶ | React Query Advantages In Action | 🟡 Skim 2× | 6m | 13 | ↳ s25-p01 | Setup, solution or repetition — 2× |
| 424 | ▶ | Updating Data with Mutations | 🟢 Must | 8m | 13 | ↳ s25-p01 | Server-state caching, mutations, invalidation, optimistic updates (TanStack Query v5) |
| 425 | ▶ | Optimistic Updating | 🟢 Must | 21m | 13 | ↳ s25-p01 | Server-state caching, mutations, invalidation, optimistic updates (TanStack Query v5) |
| 426 | ▶ | Using the Query Key As Query Function Input | 🟢 Must | 13m | 13 | ↳ s25-p01 | Server-state caching, mutations, invalidation, optimistic updates (TanStack Query v5) |
| 427 | ▶ | React Query & React Router | 🟢 Must | 33m | 13 | ↳ s25-p01 | Server-state caching, mutations, invalidation, optimistic updates (TanStack Query v5) |
|  | ✚ | TanStack Query v5: queryOptions, Suspense & DevTools | 🔵 Supplement | 45m | 13 |  | Refactor the S25 queries into queryOptions() factories, switch one view to useSuspenseQuery, prefetch in a router loader, and inspect the cache in DevTools. — [queryOptions](https://tanstack.com/query/latest/docs/framework/react/guides/query-options), [Suspense](https://tanstack.com/query/latest/docs/framework/react/guides/suspense), [DevTools](https://tanstack.com/query/latest/docs/framework/react/devtools) |

**Skipped (1):** 408  
*Module intro — no content an experienced dev needs*

### Section 32 — React + TypeScript

*React + TypeScript* · track **TypeScript** · 26/27 items scheduled · 7h 05m · days 14–15

| # | | Lesson | Tier | Time | Day | Project | Why |
|---:|---|---|---|---:|---:|---|---|
| 580 | ▶ | What & Why | 🟢 Must | 11m | 14 | ★ new (local-zip) | TypeScript fundamentals and typing React — new territory for you, so 1× and code along |
| 581 | ▶ | Installing & Using TypeScript | 🟢 Must | 11m | 14 | ↳ s32-p01 | TypeScript fundamentals and typing React — new territory for you, so 1× and code along |
| 582 | ▶ | Exploring the Base Types | 🟢 Must | 7m | 14 | ↳ s32-p01 | TypeScript fundamentals and typing React — new territory for you, so 1× and code along |
| 583 | ▶ | Working with Array & Object Types | 🟢 Must | 9m | 14 | ↳ s32-p01 | TypeScript fundamentals and typing React — new territory for you, so 1× and code along |
| 584 | ▶ | Understanding Type Inference | 🟢 Must | 5m | 14 | ↳ s32-p01 | TypeScript fundamentals and typing React — new territory for you, so 1× and code along |
| 585 | ▶ | Using Union Types | 🟢 Must | 5m | 14 | ↳ s32-p01 | TypeScript fundamentals and typing React — new territory for you, so 1× and code along |
| 586 | ▶ | Understanding Type Aliases | 🟢 Must | 5m | 14 | ↳ s32-p01 | TypeScript fundamentals and typing React — new territory for you, so 1× and code along |
| 587 | ▶ | Functions & Function Types | 🟢 Must | 9m | 14 | ↳ s32-p01 | TypeScript fundamentals and typing React — new territory for you, so 1× and code along |
| 588 | ▶ | Diving Into Generics | 🟢 Must | 13m | 14 | ↳ s32-p01 | TypeScript fundamentals and typing React — new territory for you, so 1× and code along |
| 589 | 📄 | A Closer Look At Generics | 🟢 Must | 10m | 14 | ↳ s32-p01 | TypeScript fundamentals and typing React — new territory for you, so 1× and code along |
| 590 | ▶ | Creating a React + TypeScript Project | 🟢 Must | 14m | 14 | ★ new (scaffold) | TypeScript fundamentals and typing React — new territory for you, so 1× and code along |
| 591 | ▶ | Working with Components & TypeScript | 🟢 Must | 10m | 14 | ★ new (local-zip) | TypeScript fundamentals and typing React — new territory for you, so 1× and code along |
| 592 | ▶ | Working with Props & TypeScript | 🟢 Must | 23m | 14 | ↳ s32-p03 | TypeScript fundamentals and typing React — new territory for you, so 1× and code along |
| 593 | ▶ | Adding a Data Model | 🟢 Must | 15m | 14 | ↳ s32-p03 | TypeScript fundamentals and typing React — new territory for you, so 1× and code along |
| 594 | ▶ | Time to Practice - Exercise Time! | 🟢 Must | 42m | 14 | ↳ s32-p03 | Build-first: do the exercise before continuing (+30m build) |
| 595 | ▶ | Form Submissions In TypeScript Projects | 🟢 Must | 9m | 14 | ↳ s32-p03 | TypeScript fundamentals and typing React — new territory for you, so 1× and code along |
| 596 | ▶ | Working with refs & useRef | 🟢 Must | 18m | 14 | ↳ s32-p03 | TypeScript fundamentals and typing React — new territory for you, so 1× and code along |
| 597 | ▶ | Working with Function Props | 🟢 Must | 12m | 14 | ↳ s32-p03 | TypeScript fundamentals and typing React — new territory for you, so 1× and code along |
| 598 | ▶ | Managing State & TypeScript | 🟢 Must | 9m | 14 | ↳ s32-p03 | TypeScript fundamentals and typing React — new territory for you, so 1× and code along |
| 599 | ▶ | Adding Styling | 🟡 Skim 2× | 2m | 14 | ↳ s32-p03 | Styling / summary — 2× |
| 600 | ▶ | Time to Practice - Removing a Todo | 🟢 Must | 16m | 14 | ↳ s32-p03 | TypeScript fundamentals and typing React — new territory for you, so 1× and code along |
| 601 | ▶ | The Context API & TypeScript | 🟢 Must | 23m | 14 | ↳ s32-p03 | TypeScript fundamentals and typing React — new territory for you, so 1× and code along |
| 602 | ▶ | Summary | 🟡 Skim 2× | 2m | 14 | ↳ s32-p03 | Styling / summary — 2× |
| 603 | ▶ | Bonus - Exploring tsconfig.json | 🟢 Must | 10m | 14 | ↳ s32-p03 | TypeScript fundamentals and typing React — new territory for you, so 1× and code along |
|  | ✚ | TypeScript for React: real-world patterns | 🔵 Supplement | 1h 30m | 15 | ★ new (scaffold) | Type a Button with ComponentProps<"button">, write a generic <List<T>>, model variant props as a discriminated union, and type a context + reducer with satisfies. — [React TypeScript Cheatsheet](https://react-typescript-cheatsheet.netlify.app/), [Discriminated unions](https://www.typescriptlang.org/docs/handbook/2/narrowing.html#discriminated-unions) |
|  | ✚ | TypeScript 7 native compiler & strict tsconfig | 🔵 Supplement | 45m | 15 |  | Run tsgo against an S32 project, compare check time with tsc, and review strict / noUncheckedIndexedAccess / verbatimModuleSyntax in tsconfig. — [typescript-go](https://github.com/microsoft/typescript-go), [TSConfig reference](https://www.typescriptlang.org/tsconfig/) |

**Skipped (1):** 579  
*Module intro — no content an experienced dev needs*

### Section 20 — Redux Basics

*Diving into Redux (An Alternative To The Context API)* · track **Redux & Global State** · 22/24 items scheduled · 2h 34m · day 15

| # | | Lesson | Tier | Time | Day | Project | Why |
|---:|---|---|---|---:|---:|---|---|
| 303 | ▶ | Another Look At State In React Apps | 🟡 Skim 2× | 4m | 15 |  | Core Redux (createStore, hand-written reducers) is legacy style — 2× for the concepts |
| 304 | ▶ | Redux vs React Context | 🟢 Must | 11m | 15 |  | Redux Toolkit (configureStore, createSlice) is how Redux is written today |
| 305 | ▶ | How Redux Works | 🟢 Must | 10m | 15 |  | Redux Toolkit (configureStore, createSlice) is how Redux is written today |
| 306 | 📄 | MUST READ - Redux createStore() is (not) deprecated | 🟢 Must | 10m | 15 |  | Redux Toolkit (configureStore, createSlice) is how Redux is written today |
| 307 | ▶ | Exploring The Core Redux Concepts | 🟡 Skim 2× | 9m | 15 |  | Core Redux (createStore, hand-written reducers) is legacy style — 2× for the concepts |
| 308 | ▶ | More Redux Basics | 🟡 Skim 2× | 2m | 15 |  | Core Redux (createStore, hand-written reducers) is legacy style — 2× for the concepts |
| 309 | ▶ | Preparing a new Project | 🟡 Skim 2× | 2m | 15 | ★ new (local-zip) | Core Redux (createStore, hand-written reducers) is legacy style — 2× for the concepts |
| 310 | ▶ | Creating a Redux Store for React | 🟡 Skim 2× | 3m | 15 | ↳ s20-p01 | Core Redux (createStore, hand-written reducers) is legacy style — 2× for the concepts |
| 311 | ▶ | Providing the Store | 🟡 Skim 2× | 2m | 15 | ↳ s20-p01 | Core Redux (createStore, hand-written reducers) is legacy style — 2× for the concepts |
| 312 | ▶ | Using Redux Data in React Components | 🟡 Skim 2× | 3m | 15 | ↳ s20-p01 | Core Redux (createStore, hand-written reducers) is legacy style — 2× for the concepts |
| 313 | ▶ | Dispatching Actions From Inside Components | 🟡 Skim 2× | 3m | 15 | ↳ s20-p01 | Core Redux (createStore, hand-written reducers) is legacy style — 2× for the concepts |
| 315 | ▶ | Attaching Payloads to Actions | 🟡 Skim 2× | 3m | 15 | ↳ s20-p01 | Core Redux (createStore, hand-written reducers) is legacy style — 2× for the concepts |
| 316 | ▶ | Working with Multiple State Properties | 🟡 Skim 2× | 4m | 15 | ↳ s20-p01 | Core Redux (createStore, hand-written reducers) is legacy style — 2× for the concepts |
| 317 | ▶ | How To Work With Redux State Correctly | 🟡 Skim 2× | 3m | 15 | ↳ s20-p01 | Core Redux (createStore, hand-written reducers) is legacy style — 2× for the concepts |
| 318 | ▶ | Redux Challenges & Introducing Redux Toolkit | 🟢 Must | 9m | 15 | ↳ s20-p01 | Redux Toolkit (configureStore, createSlice) is how Redux is written today |
| 319 | ▶ | Adding State Slices | 🟢 Must | 14m | 15 | ↳ s20-p01 | Redux Toolkit (configureStore, createSlice) is how Redux is written today |
| 320 | ▶ | Connecting Redux Toolkit State | 🟢 Must | 8m | 15 | ↳ s20-p01 | Redux Toolkit (configureStore, createSlice) is how Redux is written today |
| 321 | ▶ | Migrating Everything To Redux Toolkit | 🟢 Must | 11m | 15 | ↳ s20-p01 | Redux Toolkit (configureStore, createSlice) is how Redux is written today |
| 322 | ▶ | Working with Multiple Slices | 🟢 Must | 19m | 15 | ↳ s20-p01 | Redux Toolkit (configureStore, createSlice) is how Redux is written today |
| 323 | ▶ | Reading & Dispatching From A New Slice | 🟢 Must | 12m | 15 | ↳ s20-p01 | Redux Toolkit (configureStore, createSlice) is how Redux is written today |
| 324 | ▶ | Splitting Our Code | 🟢 Must | 9m | 15 | ↳ s20-p01 | Redux Toolkit (configureStore, createSlice) is how Redux is written today |
| 325 | ▶ | Summary | 🟡 Skim 2× | 3m | 15 | ↳ s20-p01 | Core Redux (createStore, hand-written reducers) is legacy style — 2× for the concepts |

**Skipped (2):** 302, 314  
*Module intro — no content an experienced dev needs · connect() with class components — legacy*

### Section 21 — Advanced Redux

*Advanced Redux* · track **Redux & Global State** · 16/17 items scheduled · 3h 15m · days 15–16

| # | | Lesson | Tier | Time | Day | Project | Why |
|---:|---|---|---|---:|---:|---|---|
| 327 | ▶ | Redux & Side Effects (and Asynchronous Code) | 🟡 Skim 2× | 2m | 15 | ★ new (local-zip) | Practice refreshers and project plumbing — 2× |
| 328 | ▶ | Refresher - Practice - Part 1 - 2 | 🟡 Skim 2× | 12m | 15 | ↳ s21-p01 | Practice refreshers and project plumbing — 2× |
| 329 | ▶ | Refresher - Practice - Part 2 - 2 | 🟡 Skim 2× | 11m | 15 | ↳ s21-p01 | Practice refreshers and project plumbing — 2× |
| 330 | 📄 | Using Firebase as a Backend | 🟡 Skim 2× | 5m | 15 | ↳ s21-p01 | Practice refreshers and project plumbing — 2× |
| 331 | ▶ | Redux & Async Code | 🟢 Must | 7m | 15 | ↳ s21-p01 | Where async logic lives, thunks and Redux DevTools |
| 332 | ▶ | Frontend Code vs Backend Code | 🟢 Must | 10m | 16 | ↳ s21-p01 | Where async logic lives, thunks and Redux DevTools |
| 333 | ▶ | Where To Put Our Logic | 🟢 Must | 15m | 16 | ↳ s21-p01 | Where async logic lives, thunks and Redux DevTools |
| 334 | ▶ | Using useEffect with Redux | 🟡 Skim 2× | 4m | 16 | ↳ s21-p01 | Practice refreshers and project plumbing — 2× |
| 335 | 📄 | A Problem with useEffect() | 🟡 Skim 2× | 5m | 16 | ↳ s21-p01 | Practice refreshers and project plumbing — 2× |
| 336 | ▶ | Handling Http States & Feedback with Redux | 🟡 Skim 2× | 8m | 16 | ↳ s21-p01 | Practice refreshers and project plumbing — 2× |
| 337 | ▶ | Using an Action Creator Thunk | 🟢 Must | 20m | 16 | ↳ s21-p01 | Where async logic lives, thunks and Redux DevTools |
| 338 | ▶ | Getting Started with Fetching Data | 🟡 Skim 2× | 5m | 16 | ↳ s21-p01 | Practice refreshers and project plumbing — 2× |
| 339 | ▶ | Finalizing the Fetching Logic | 🟡 Skim 2× | 4m | 16 | ↳ s21-p01 | Practice refreshers and project plumbing — 2× |
| 340 | ▶ | Exploring the Redux DevTools | 🟢 Must | 10m | 16 | ↳ s21-p01 | Where async logic lives, thunks and Redux DevTools |
| 341 | ▶ | Summary | 🟡 Skim 2× | 2m | 16 | ↳ s21-p01 | Practice refreshers and project plumbing — 2× |
|  | ✚ | RTK Query + listener middleware | 🔵 Supplement | 1h 15m | 16 |  | Replace the S21 cart fetch/send thunks with a createApi slice (tags for invalidation) and move a side effect into createListenerMiddleware. — [RTK Query overview](https://redux-toolkit.js.org/rtk-query/overview), [createListenerMiddleware](https://redux-toolkit.js.org/api/createListenerMiddleware) |

**Skipped (1):** 326  
*Module intro — no content an experienced dev needs*

### Section 30 — Replacing Redux with Hooks

*Replacing Redux with React Hooks* · track **Redux & Global State** · 4/15 items scheduled · 1h 13m · day 16

| # | | Lesson | Tier | Time | Day | Project | Why |
|---:|---|---|---|---:|---:|---|---|
| 554 | ▶ | Alternative - Using the Context API | 🟡 Skim 2× | 5m | 16 | ↳ s30-p01 | Context as a store — 2× |
| 555 | ▶ | Toggling Favorites with the Context API | 🟡 Skim 2× | 4m | 16 | ↳ s30-p01 | Context as a store — 2× |
| 556 | ▶ | Context API Summary (and why NOT to use it instead of Redux) | 🟢 Must | 4m | 16 | ↳ s30-p01 | Why Context is not a Redux replacement (re-render cost) |
|  | ✚ | Zustand & useSyncExternalStore | 🔵 Supplement | 1h | 16 | ★ new (scaffold) | Build the S30 favourites store with Zustand (selectors, persist middleware), then write a 20-line store with useSyncExternalStore to see what Zustand does for you. — [Zustand docs](https://zustand.docs.pmnd.rs/), [useSyncExternalStore](https://react.dev/reference/react/useSyncExternalStore) |

**Skipped (11):** 551, 552, 553, 557, 558, 559, 560, 561, 562, 563, 564  
*Hand-rolled global store hook — superseded by useSyncExternalStore and Zustand · React 18-era note — outdated*

### Section 26 — Next.js

*A (Pretty Deep Dive) Introduction to Next.js* · track **Next.js & RSC** · 48/79 items scheduled · 7h 54m · days 16–18

| # | | Lesson | Tier | Time | Day | Project | Why |
|---:|---|---|---|---:|---:|---|---|
| 429 | ▶ | Creating a NextJS Project | 🟢 Must | 7m | 16 | ★ new (remote-zip) | App Router, Server vs Client Components, streaming, Server Actions, metadata — 1× |
| 430 | ▶ | Understanding File-based Routing & React Server Components | 🟢 Must | 5m | 16 | ↳ s26-p01 | App Router, Server vs Client Components, streaming, Server Actions, metadata — 1× |
| 431 | ▶ | Adding Another Route via the Filesystem | 🟢 Must | 5m | 16 | ↳ s26-p01 | App Router, Server vs Client Components, streaming, Server Actions, metadata — 1× |
| 432 | ▶ | Navigating Between Pages | 🟢 Must | 7m | 16 | ↳ s26-p01 | App Router, Server vs Client Components, streaming, Server Actions, metadata — 1× |
| 433 | ▶ | Working with Pages & Layouts | 🟢 Must | 6m | 16 | ↳ s26-p01 | App Router, Server vs Client Components, streaming, Server Actions, metadata — 1× |
| 434 | ▶ | Reserved File Names, Custom Components & How To Organize A NextJS Project | 🟢 Must | 11m | 16 | ↳ s26-p01 | App Router, Server vs Client Components, streaming, Server Actions, metadata — 1× |
| 435 | 📄 | Reserved Filenames | 🟢 Must | 10m | 16 | ↳ s26-p01 | App Router, Server vs Client Components, streaming, Server Actions, metadata — 1× |
| 436 | ▶ | Configuring Dynamic Routes & Using Route Parameters | 🟢 Must | 11m | 16 | ↳ s26-p01 | App Router, Server vs Client Components, streaming, Server Actions, metadata — 1× |
| 437 | ▶ | Onwards to the Main Project - The Foodies App | 🟢 Must | 3m | 16 | ★ new (remote-zip) | App Router, Server vs Client Components, streaming, Server Actions, metadata — 1× |
| 438 | ▶ | Exercise - Your Task | 🟢 Must | 34m | 16 | ↳ s26-p02 | Build-first: do the exercise before watching 439 (+30m build) |
| 439 | ▶ | Exercise - Solution | 🟡 Skim 2× | 5m | 17 | ↳ s26-p02 | Project plumbing or superseded API — 2× |
| 440 | ▶ | Revisiting The Concept Of Layouts | 🟢 Must | 7m | 17 | ↳ s26-p02 | App Router, Server vs Client Components, streaming, Server Actions, metadata — 1× |
| 441 | ▶ | Adding a Custom Component To A Layout | 🟢 Must | 10m | 17 | ↳ s26-p02 | App Router, Server vs Client Components, streaming, Server Actions, metadata — 1× |
| 442 | ▶ | Styling NextJS Project - Your Options & Using CSS Modules | 🟢 Must | 10m | 17 | ↳ s26-p02 | App Router, Server vs Client Components, streaming, Server Actions, metadata — 1× |
| 443 | ▶ | Optimizing Images with the NextJS Image Component | 🟢 Must | 8m | 17 | ↳ s26-p02 | App Router, Server vs Client Components, streaming, Server Actions, metadata — 1× |
| 444 | ▶ | Using More Custom Components | 🟡 Skim 2× | 3m | 17 | ↳ s26-p02 | Project plumbing or superseded API — 2× |
| 445 | ▶ | Populating The Starting Page Content | 🟡 Skim 2× | 3m | 17 | ↳ s26-p02 | Project plumbing or superseded API — 2× |
| 446 | ▶ | Preparing an Image Slideshow | 🟡 Skim 2× | 2m | 17 | ↳ s26-p02 | Project plumbing or superseded API — 2× |
| 447 | ▶ | React Server Components vs Client Components - When To Use What | 🟢 Must | 14m | 17 | ↳ s26-p02 | App Router, Server vs Client Components, streaming, Server Actions, metadata — 1× |
| 448 | ▶ | Using Client Components Efficiently | 🟢 Must | 18m | 17 | ↳ s26-p02 | App Router, Server vs Client Components, streaming, Server Actions, metadata — 1× |
| 449 | ▶ | Outputting Meals Data & Images With Unknown Dimensions | 🟡 Skim 2× | 7m | 17 | ↳ s26-p02 | Project plumbing or superseded API — 2× |
| 450 | ▶ | Setting Up A SQLite Database | 🟡 Skim 2× | 2m | 17 | ↳ s26-p02 | Project plumbing or superseded API — 2× |
| 451 | ▶ | Fetching Data By Leveraging NextJS & Fullstack Capabilities | 🟢 Must | 12m | 17 | ↳ s26-p02 | App Router, Server vs Client Components, streaming, Server Actions, metadata — 1× |
| 452 | ▶ | Adding A Loading Page | 🟢 Must | 7m | 17 | ↳ s26-p02 | App Router, Server vs Client Components, streaming, Server Actions, metadata — 1× |
| 453 | ▶ | Using Suspense & Streamed Responses For Granular Loading State Management | 🟢 Must | 10m | 17 | ↳ s26-p02 | App Router, Server vs Client Components, streaming, Server Actions, metadata — 1× |
| 454 | ▶ | Handling Errors | 🟢 Must | 9m | 17 | ↳ s26-p02 | App Router, Server vs Client Components, streaming, Server Actions, metadata — 1× |
| 455 | ▶ | Handling Not Found States | 🟢 Must | 4m | 17 | ↳ s26-p02 | App Router, Server vs Client Components, streaming, Server Actions, metadata — 1× |
| 456 | ▶ | Loading & Rendering Meal Details via Dynamic Routes & Route Parameters | 🟢 Must | 18m | 17 | ↳ s26-p02 | App Router, Server vs Client Components, streaming, Server Actions, metadata — 1× |
| 457 | ▶ | Throwing Not Found Errors For Individual Meals | 🟢 Must | 4m | 17 | ↳ s26-p02 | App Router, Server vs Client Components, streaming, Server Actions, metadata — 1× |
| 458 | ▶ | Getting Started with the Share Meal Form | 🟢 Must | 4m | 17 | ↳ s26-p02 | App Router, Server vs Client Components, streaming, Server Actions, metadata — 1× |
| 459 | ▶ | Getting Started with a Custom Image Picker Input Component | 🟡 Skim 2× | 5m | 17 | ↳ s26-p02 | Project plumbing or superseded API — 2× |
| 460 | ▶ | Adding an Image Preview to the Picker | 🟡 Skim 2× | 4m | 17 | ↳ s26-p02 | Project plumbing or superseded API — 2× |
| 461 | 📄 | Improving the Image Picker Component | 🟡 Skim 2× | 5m | 17 | ↳ s26-p02 | Project plumbing or superseded API — 2× |
| 462 | ▶ | Introducing & Using Server Actions for Handling Form Submissions | 🟢 Must | 15m | 17 | ↳ s26-p02 | App Router, Server vs Client Components, streaming, Server Actions, metadata — 1× |
| 463 | ▶ | Storing Server Actions in Separate Files | 🟢 Must | 6m | 17 | ↳ s26-p02 | App Router, Server vs Client Components, streaming, Server Actions, metadata — 1× |
| 464 | ▶ | Creating a Slug & Sanitizing User Input for XSS Protection | 🟡 Skim 2× | 2m | 17 | ↳ s26-p02 | Project plumbing or superseded API — 2× |
| 465 | ▶ | Storing Uploaded Images & Storing Data in the Database | 🟡 Skim 2× | 8m | 17 | ↳ s26-p02 | Project plumbing or superseded API — 2× |
| 466 | ▶ | Managing the Form Submission Status with useFormStatus | 🟢 Must | 9m | 17 | ↳ s26-p02 | App Router, Server vs Client Components, streaming, Server Actions, metadata — 1× |
| 467 | ▶ | Adding Server-Side Input Validation | 🟢 Must | 10m | 17 | ↳ s26-p02 | App Router, Server vs Client Components, streaming, Server Actions, metadata — 1× |
| 468 | ▶ | Working with Server Action Responses & useFormState | 🟡 Skim 2× | 5m | 17 | ↳ s26-p02 | useFormState was renamed useActionState (imported from react) |
| 469 | ▶ | Building For Production & Understanding NextJS Caching | 🟡 Skim 2× | 4m | 17 | ↳ s26-p02 | Caching semantics changed in Next 15/16 (Cache Components, "use cache") — see the Next.js 16 supplement |
| 470 | ▶ | Triggering Cache Revalidations | 🟢 Must | 7m | 17 | ↳ s26-p02 | revalidatePath is still current; Next 16 adds updateTag() and refresh() |
| 471 | ▶ | Don't Store Files Locally On The Filesystem! | 🟡 Skim 2× | 2m | 17 | ↳ s26-p02 | Project plumbing or superseded API — 2× |
| 473 | ▶ | Adding Static Metadata | 🟢 Must | 7m | 17 | ↳ s26-p02 | App Router, Server vs Client Components, streaming, Server Actions, metadata — 1× |
| 474 | ▶ | Adding Dynamic Metadata | 🟢 Must | 4m | 17 | ↳ s26-p02 | App Router, Server vs Client Components, streaming, Server Actions, metadata — 1× |
| 475 | ▶ | Module Summary | 🟡 Skim 2× | 3m | 17 | ↳ s26-p02 | Project plumbing or superseded API — 2× |
| 476 | ▶ | About the NextJS Pages Router | 🟡 Skim 2× | 2m | 17 | ↳ s26-p02 | 3-minute context on the legacy Pages Router; the rest of the Pages Router block is skipped |
|  | ✚ | Next.js 16: Cache Components, "use cache", proxy.ts, async params | 🔵 Supplement | 2h | 18 | ↳ s26-p02 | Upgrade the foodies app to Next 16: enable cacheComponents, mark the meals query with "use cache" + cacheLife/cacheTag, await params/searchParams, and rename middleware to proxy.ts. — [Next.js 16 release](https://nextjs.org/blog/next-16), [Cache Components](https://nextjs.org/docs/app/getting-started/cache-components), ["use cache"](https://nextjs.org/docs/app/api-reference/directives/use-cache), [proxy.ts](https://nextjs.org/docs/app/api-reference/file-conventions/proxy), [Upgrading to 16](https://nextjs.org/docs/app/guides/upgrading/version-16) |

**Skipped (31):** 428, 472, 477, 478, 479, 480, 481, 482, 483, 484, 485, 486, 487, 488, 489, 490, 491, 492, 493, 494, 495, 496, 497, 498, 499, 500, 501, 502, 503, 504, 505  
*Module intro — no content an experienced dev needs · Optional AWS S3 bonus — skip unless you need cloud uploads · Pages Router — legacy; new apps use the App Router*

### Section 27 — Server Components & Actions

*React Server Components (RSC) & Server Actions - A Closer Look* · track **Next.js & RSC** · 12/12 items scheduled · 2h 28m · day 18

| # | | Lesson | Tier | Time | Day | Project | Why |
|---:|---|---|---|---:|---:|---|---|
| 507 | ▶ | Module Introduction | 🟡 Skim 2× | 2m | 18 | ★ new (remote-zip) | Intro / wrap-up — 2× |
| 508 | ▶ | Why We Need A Special Project Setup | 🟢 Must | 7m | 18 | ↳ s27-p01 | RSC, Server Actions and use() at the React level — essential |
| 509 | ▶ | Understanding React Server Components | 🟢 Must | 12m | 18 | ↳ s27-p01 | RSC, Server Actions and use() at the React level — essential |
| 510 | ▶ | Changing Server to Client Components | 🟢 Must | 10m | 18 | ↳ s27-p01 | RSC, Server Actions and use() at the React level — essential |
| 511 | ▶ | Combining Server and Client Components | 🟢 Must | 10m | 18 | ↳ s27-p01 | RSC, Server Actions and use() at the React level — essential |
| 512 | ▶ | Fetching Data with RSCs | 🟢 Must | 6m | 18 | ↳ s27-p01 | RSC, Server Actions and use() at the React level — essential |
| 513 | ▶ | Submitting Data with Server Actions | 🟢 Must | 12m | 18 | ↳ s27-p01 | RSC, Server Actions and use() at the React level — essential |
| 514 | ▶ | Using the use() Hook for Promises & Data Fetching | 🟢 Must | 12m | 18 | ↳ s27-p01 | RSC, Server Actions and use() at the React level — essential |
| 515 | ▶ | The use() Hook In Action | 🟢 Must | 9m | 18 | ↳ s27-p01 | RSC, Server Actions and use() at the React level — essential |
| 516 | ▶ | Handling Errors | 🟢 Must | 7m | 18 | ↳ s27-p01 | RSC, Server Actions and use() at the React level — essential |
| 517 | ▶ | Theory Wrap Up | 🟡 Skim 2× | 1m | 18 | ↳ s27-p01 | Intro / wrap-up — 2× |
|  | ✚ | Server Actions security: validation, auth & keeping RSC patched | 🔵 Supplement | 1h | 18 |  | Add Zod validation and an auth check inside each foodies Server Action, move DB access into a server-only data-access layer, and check your React/Next versions against the latest advisories. — [Next.js data security](https://nextjs.org/docs/app/guides/data-security), [React blog (security advisories)](https://react.dev/blog) |

### Section 28 — Animations

*Animating React Apps* · track **Animations & Patterns** · 21/22 items scheduled · 2h 11m · days 18–19

| # | | Lesson | Tier | Time | Day | Project | Why |
|---:|---|---|---|---:|---:|---|---|
| 519 | ▶ | Project Setup & Overview | 🟡 Skim 2× | 1m | 18 | ★ new (remote-zip) | Framer Motion API tour — the package is now Motion (motion/react) with the same API — 2× |
| 520 | ▶ | Animating with CSS Transitions | 🟡 Skim 2× | 5m | 18 | ↳ s28-p01 | Framer Motion API tour — the package is now Motion (motion/react) with the same API — 2× |
| 521 | ▶ | Animating with CSS Animations | 🟡 Skim 2× | 4m | 18 | ↳ s28-p01 | Framer Motion API tour — the package is now Motion (motion/react) with the same API — 2× |
| 522 | ▶ | Introducing Framer Motion | 🟡 Skim 2× | 3m | 18 | ★ new (remote-zip) | Framer Motion API tour — the package is now Motion (motion/react) with the same API — 2× |
| 523 | ▶ | Framer Motion Basics & Fundamentals | 🟢 Must | 14m | 18 | ↳ s28-p02 | Core Motion concepts: motion components, AnimatePresence, variants, layout animations |
| 524 | ▶ | Animating Between Conditional Values | 🟡 Skim 2× | 3m | 18 | ↳ s28-p02 | Framer Motion API tour — the package is now Motion (motion/react) with the same API — 2× |
| 525 | ▶ | Adding Entry Animations | 🟡 Skim 2× | 3m | 18 | ↳ s28-p02 | Framer Motion API tour — the package is now Motion (motion/react) with the same API — 2× |
| 526 | ▶ | Animating Element Disappearances - Removal | 🟢 Must | 7m | 18 | ↳ s28-p02 | Core Motion concepts: motion components, AnimatePresence, variants, layout animations |
| 527 | ▶ | Making Elements Pop With Hover Animations | 🟡 Skim 2× | 3m | 18 | ↳ s28-p02 | Framer Motion API tour — the package is now Motion (motion/react) with the same API — 2× |
| 528 | ▶ | Reusing Animation States | 🟡 Skim 2× | 3m | 18 | ↳ s28-p02 | Framer Motion API tour — the package is now Motion (motion/react) with the same API — 2× |
| 529 | ▶ | Nested Animations & Variants | 🟢 Must | 13m | 18 | ↳ s28-p02 | Core Motion concepts: motion components, AnimatePresence, variants, layout animations |
| 530 | ▶ | Animating Staggered Lists | 🟡 Skim 2× | 3m | 18 | ↳ s28-p02 | Framer Motion API tour — the package is now Motion (motion/react) with the same API — 2× |
| 531 | ▶ | Animating Colors & Working with Keyframes | 🟡 Skim 2× | 3m | 19 | ↳ s28-p02 | Framer Motion API tour — the package is now Motion (motion/react) with the same API — 2× |
| 532 | ▶ | Imperative Animations | 🟡 Skim 2× | 5m | 19 | ↳ s28-p02 | Framer Motion API tour — the package is now Motion (motion/react) with the same API — 2× |
| 533 | ▶ | Animating Layout Changes | 🟢 Must | 6m | 19 | ↳ s28-p02 | Core Motion concepts: motion components, AnimatePresence, variants, layout animations |
| 534 | ▶ | Orchestrating Multi-Element Animations | 🟡 Skim 2× | 6m | 19 | ↳ s28-p02 | Framer Motion API tour — the package is now Motion (motion/react) with the same API — 2× |
| 535 | ▶ | Combining Animations With Layout Animations | 🟡 Skim 2× | 3m | 19 | ↳ s28-p02 | Framer Motion API tour — the package is now Motion (motion/react) with the same API — 2× |
| 536 | ▶ | Animating Shared Elements | 🟡 Skim 2× | 3m | 19 | ↳ s28-p02 | Framer Motion API tour — the package is now Motion (motion/react) with the same API — 2× |
| 537 | ▶ | Re-triggering Animations via Keys | 🟡 Skim 2× | 3m | 19 | ↳ s28-p02 | Framer Motion API tour — the package is now Motion (motion/react) with the same API — 2× |
| 538 | ▶ | Scroll-based Animations | 🟡 Skim 2× | 10m | 19 | ↳ s28-p02 | Framer Motion API tour — the package is now Motion (motion/react) with the same API — 2× |
|  | ✚ | Motion (motion/react) & the View Transitions API | 🔵 Supplement | 30m | 19 |  | Switch one S28 import from framer-motion to motion/react, then read the MDN View Transition API overview. — [Motion for React](https://motion.dev/docs/react), [Motion upgrade guide](https://motion.dev/docs/react-upgrade-guide), [View Transition API](https://developer.mozilla.org/en-US/docs/Web/API/View_Transition_API) |

**Skipped (1):** 518  
*Module intro — no content an experienced dev needs*

### Section 29 — Patterns & Best Practices

*React Patterns & Best Practices* · track **Animations & Patterns** · 12/13 items scheduled · 2h 49m · day 19

| # | | Lesson | Tier | Time | Day | Project | Why |
|---:|---|---|---|---:|---:|---|---|
| 540 | ▶ | Project Overview | 🟡 Skim 2× | 1m | 19 | ★ new (remote-zip) | Setup — 2× |
| 541 | ▶ | Introducing Compound Components | 🟢 Must | 18m | 19 | ↳ s29-p01 | Compound components and render props — still the backbone of component libraries |
| 542 | ▶ | Managing Multi-Component State with the Context API | 🟢 Must | 18m | 19 | ↳ s29-p01 | Compound components and render props — still the backbone of component libraries |
| 543 | ▶ | Grouping Compound Components | 🟢 Must | 11m | 19 | ↳ s29-p01 | Compound components and render props — still the backbone of component libraries |
| 544 | ▶ | Adding Extra Components For Reusability & Configurability | 🟢 Must | 14m | 19 | ↳ s29-p01 | Compound components and render props — still the backbone of component libraries |
| 545 | ▶ | Sharing Cross-Component State When Working With Compound Components | 🟢 Must | 10m | 19 | ↳ s29-p01 | Compound components and render props — still the backbone of component libraries |
| 546 | ▶ | Introducing & Using Render Props | 🟢 Must | 10m | 19 | ↳ s29-p01 | Compound components and render props — still the backbone of component libraries |
| 547 | ▶ | Adding Search To A React App | 🟡 Skim 2× | 3m | 19 | ↳ s29-p01 | Setup — 2× |
| 548 | ▶ | Implementing a Search Functionality With Help Of Render Props | 🟢 Must | 7m | 19 | ↳ s29-p01 | Compound components and render props — still the backbone of component libraries |
| 549 | ▶ | Handling Keys Dynamically | 🟢 Must | 5m | 19 | ↳ s29-p01 | Compound components and render props — still the backbone of component libraries |
| 550 | ▶ | Working with Debouncing | 🟢 Must | 12m | 19 | ↳ s29-p01 | Compound components and render props — still the backbone of component libraries |
|  | ✚ | Accessibility essentials for React | 🔵 Supplement | 1h | 19 |  | Run eslint-plugin-jsx-a11y over the S29 project, fix the findings, make the accordion keyboard-operable, and rewrite one test query with getByRole. — [MDN Accessibility](https://developer.mozilla.org/en-US/docs/Web/Accessibility), [eslint-plugin-jsx-a11y](https://github.com/jsx-eslint/eslint-plugin-jsx-a11y), [Testing Library query priority](https://testing-library.com/docs/queries/about/#priority) |

**Skipped (1):** 539  
*Module intro — no content an experienced dev needs*

### Section 31 — Testing

*Testing React Apps (Unit Tests)* · track **Testing** · 13/14 items scheduled · 3h 42m · days 19–20

| # | | Lesson | Tier | Time | Day | Project | Why |
|---:|---|---|---|---:|---:|---|---|
| 567 | ▶ | What & Why | 🟡 Skim 2× | 2m | 19 |  | Theory or Jest setup (use Vitest instead) — 2× |
| 568 | ▶ | Understanding Different Kinds Of Tests | 🟡 Skim 2× | 3m | 19 |  | Theory or Jest setup (use Vitest instead) — 2× |
| 569 | ▶ | What To Test & How To Test | 🟡 Skim 2× | 1m | 19 |  | Theory or Jest setup (use Vitest instead) — 2× |
| 570 | ▶ | Understanding the Technical Setup & Involved Tools | 🟡 Skim 2× | 2m | 19 | ★ new (local-zip) | Theory or Jest setup (use Vitest instead) — 2× |
| 571 | ▶ | Running a First Test | 🟢 Must | 12m | 19 | ↳ s31-p01 | Testing Library queries, interaction, async and mocks — transfer 1:1 to Vitest |
| 572 | ▶ | Writing Our First Test | 🟢 Must | 17m | 19 | ↳ s31-p01 | Testing Library queries, interaction, async and mocks — transfer 1:1 to Vitest |
| 573 | ▶ | Grouping Tests Together With Test Suites | 🟢 Must | 4m | 19 | ↳ s31-p01 | Testing Library queries, interaction, async and mocks — transfer 1:1 to Vitest |
| 574 | ▶ | Testing User Interaction & State | 🟢 Must | 23m | 19 | ↳ s31-p01 | Testing Library queries, interaction, async and mocks — transfer 1:1 to Vitest |
| 575 | ▶ | Testing Connected Components | 🟢 Must | 6m | 19 | ↳ s31-p01 | Testing Library queries, interaction, async and mocks — transfer 1:1 to Vitest |
| 576 | ▶ | Testing Asynchronous Code | 🟢 Must | 15m | 19 | ↳ s31-p01 | Testing Library queries, interaction, async and mocks — transfer 1:1 to Vitest |
| 577 | ▶ | Working With Mocks | 🟢 Must | 14m | 20 | ↳ s31-p01 | Testing Library queries, interaction, async and mocks — transfer 1:1 to Vitest |
| 578 | ▶ | Summary & Further Resources | 🟡 Skim 2× | 3m | 20 | ↳ s31-p01 | Theory or Jest setup (use Vitest instead) — 2× |
|  | ✚ | Vitest + Testing Library + MSW + Playwright | 🔵 Supplement | 2h | 20 | ★ new (scaffold) | Port the S31 tests to Vitest (jsdom), mock the async fetch with an MSW handler instead of a jest mock, and write one Playwright test for the happy path. — [Vitest](https://vitest.dev/guide/), [React Testing Library](https://testing-library.com/docs/react-testing-library/intro/), [MSW](https://mswjs.io/docs/), [Playwright](https://playwright.dev/docs/intro) |

**Skipped (1):** 566  
*Module intro — no content an experienced dev needs*

### Section 33 — React Summary

*Optional - React Summary & Core Feature Walkthrough* · track **Legacy & Bonus** · 0/36 items scheduled · 0m

**Skipped (36):** 604, 605, 606, 607, 608, 609, 610, 611, 612, 613, 614, 615, 616, 617, 618, 619, 620, 621, 622, 623, 624, 625, 626, 627, 628, 629, 630, 631, 632, 633, 634, 635, 636, 637, 638, 639  
*Condensed recap of S3–S22 — optional 2× review after finishing; not scheduled*

### Section 34 — Course Roundup

*Course Roundup* · track **Legacy & Bonus** · 1/2 items scheduled · 1m · day 20

| # | | Lesson | Tier | Time | Day | Project | Why |
|---:|---|---|---|---:|---:|---|---|
| 641 | ▶ | Course Roundup | 🟡 Skim 2× | 1m | 20 |  | 1-minute wrap-up |

**Skipped (1):** 642  
*Promo / bonus content*

### Section 35 — Old Course Content

*Course Update & Old Course Content* · track **Legacy & Bonus** · 0/2 items scheduled · 0m

**Skipped (2):** 643, 644  
*Old-course migration guide; the 35 video-archive zips (~12 GB) are never touched*

### Section 36 — Bonus - React Basics

*[BONUS - OPTIONAL] React Basics & Working With Components* · track **Legacy & Bonus** · 0/23 items scheduled · 0m

**Skipped (23):** 645, 646, 647, 648, 649, 650, 651, 652, 653, 654, 655, 656, 657, 658, 659, 660, 661, 662, 663, 664, 665, 666, Old bonus exercises (replaced)  
*Old-course React basics — fully covered by S3–S5 · Udemy exercises for content you already know — nothing to do*

### Section 37 — Bonus - Component Practice

*[BONUS - OPTIONAL] Time to Practice - Component Basics* · track **Legacy & Bonus** · 0/7 items scheduled · 0m

**Skipped (7):** 668, 669, 670, 671, 672, 673, 674  
*Old-course practice — covered by S3–S5*

### Section 38 — Bonus - State & Events

*[BONUS - OPTIONAL] React State & Working with Events* · track **Legacy & Bonus** · 0/19 items scheduled · 0m

**Skipped (19):** 676, 677, 678, 679, 680, 681, 682, 683, 684, 685, 686, 687, 688, 689, 690, 691, 692, 693, Old bonus exercises (replaced)  
*Old-course state basics — covered by S3–S4 · Udemy exercises for content you already know — nothing to do*

### Section 39 — Bonus - Lists & Conditionals

*[BONUS - OPTIONAL] Rendering Lists & Conditional Content* · track **Legacy & Bonus** · 0/11 items scheduled · 0m

**Skipped (11):** 695, 696, 697, 698, 699, 700, 701, 702, 703, 704, Old bonus exercises (replaced)  
*Old-course list rendering — covered by S3 · Udemy exercises for content you already know — nothing to do*

### Section 40 — Bonus - Practice Project

*[BONUS - OPTIONAL] Time to Practice - A Complete Practice Project* · track **Legacy & Bonus** · 0/21 items scheduled · 0m

**Skipped (21):** 706, 707, 708, 709, 710, 711, 712, 713, 714, 715, 716, 717, 718, 719, 720, 721, 722, 723, 724, 725, 726  
*Old-course practice project — covered by S5 and S9*
