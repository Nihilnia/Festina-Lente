# Festina Lente: Phase 2 Architecture & UX Spec

> Status: **approved and built (Phase 3, 2026-11-29).** `/app` implements this spec; the Pages workflow lives in `.github/workflows/pages.yml` (the YAML in §5 is the original sketch; the workflow file is authoritative).

Festina Lente is two front ends over one file, `progress.json`:

| | Desktop app (`/app`, interactive) | Web roadmap (GitHub Pages, read-only) |
| --- | --- | --- |
| Runtime | Tauri v2 window (WebView2 + Rust) | Static site at `https://nihilnia.github.io/Festina-Lente/` |
| Reads | `progress.json` from disk | `progress.json` copied into the deployed bundle |
| Writes | `progress.json`, lesson folders, git commits and pushes | nothing |
| UI code | `app/src` | **the same `app/src`**, built with `--mode web` |

---

## 1. Desktop stack

**Tauri v2 + React 19 + TypeScript + Vite 8**, the same architecture as Brain, so the look, the window behaviour and the process handling carry over 1:1.

| Layer | Choice | Why |
| --- | --- | --- |
| Shell | Tauri 2.x (Rust, WebView2) | Brain's stack. The exe is about 10 MB and idles at roughly 30–50 MB of RAM, a fraction of Electron. The Rust and Node toolchains are already installed. |
| UI | React 19.3, TypeScript, Vite 8, `@vitejs/plugin-react` 6, React Compiler | The current stack, and the one you're relearning, so the app doubles as a reference. The Compiler removes manual memoization. |
| Styling | Brain's `theme.css` copied, plus one `festina.css` for new pieces | No CSS framework. Same tokens, fonts, glow, chamfers and scrollbars. |
| Icons | `lucide-react` | Same as Brain. |
| State | One `ProgressStore` (React context + `useSyncExternalStore`) and derived selectors | It's one JSON document. No Redux, Zustand or router is needed. Views switch on a tab state, as in Brain. |
| Rust crates | `tauri 2`, `tauri-plugin-dialog`, `serde`, `serde_json` (with `preserve_order`), `zip`, `ureq` (rustls) | Small on purpose. There is no shell plugin: every process is started by Rust with an argv array. |
| Packaging | Like Brain: `bundle.active: false`, `tauri build --no-bundle`, plus `gloriaTools/*.bat` (dev, check, pack) | No installer is needed. I'll generate the scripts with your `gloria-create-tools` skill in Phase 3. |

### Window and shell (copied from Brain)
- The window is 1240×800 (minimum 960×640), with `decorations:false` and a 1px `rgba(255,255,255,.2)` border. The shell is locked to `100vw×100vh` with internal scroll panes.
- `TitleBar` is 42px high: brand mark, "FESTINA LENTE / <view>", a version tag, and min, max and close buttons (close turns white with black text). The drag region is set with `data-tauri-drag-region`, and double-clicking it maximizes.
- `Sidebar` is 252px wide, with numbered nav items (01–05), a glowing active bar, and a status card at the bottom showing the repo, the branch, pending pushes and the git identity.
- `CyberspaceBg` (canvas plus scanlines and vignette), `SplashScreen`, `ToastHost`, `HoverTip` and the Brain modal pattern (blur backdrop, Esc or backdrop click to close, 180ms reveal) are ported from React 18 to React 19. That port means ref-as-prop, so no `forwardRef`, and `<Context>` used directly as the provider.
- Brain's UI rules from `.brain/ui-preferences.md` apply:
  - no OS scrollbars;
  - every control has hover, active, focus-visible and disabled states with 120–180ms transitions;
  - `prefers-reduced-motion` is honoured;
  - **row actions are always visible, never revealed on hover**. This is Brain's pattern and it overrides the "hover controls" wording in INITIAL_PROMPT.

### Folder layout
```text
app/
├── package.json · vite.config.ts · tsconfig.json · index.html
├── config.local.example.json        # committed template
├── config.local.json                # gitignored: { "courseRoot": "C:\\Courses\\React - …", "vscodePath": null, "autoPush": true }
├── src/
│   ├── main.tsx · App.tsx
│   ├── platform/                    # the only place that knows desktop vs web
│   │   ├── index.ts                 # resolved through the Vite alias "@platform"
│   │   ├── desktop.ts               # invoke() / listen() wrappers
│   │   └── web.ts                   # fetch('./progress.json'); every action is undefined
│   ├── model/
│   │   ├── progress.ts              # TS types mirroring progress.schema.json
│   │   └── selectors.ts             # %, hours left, plan day, track/section rollups, filters
│   ├── components/                  # Brain ports + LessonRow, SectionCard, TierPill, KpiGrid, DoneDialog, OpStepper
│   ├── views/                       # Today, Roadmap, Tracks, Activity, Settings
│   └── styles/theme.css · festina.css · fonts/
└── src-tauri/
    ├── tauri.conf.json · capabilities/default.json (window controls and the dialog only)
    └── src/ main.rs · config.rs · progress.rs · fsops.rs · starter.rs · git.rs · open.rs · workflow.rs
```

**Finding the repo root:** walk up from the exe (or from the cwd in dev) until a folder contains both `.git` and `progress.json`. That makes `app/config.local.json` and everything else resolvable without hard-coded paths. On first run, if `config.local.json` is missing, Settings opens with a folder picker for the course root.

---

## 2. Data handling (Rust)

- **`progress.json` is mutated, never re-serialized from structs.** Rust loads it as a `serde_json::Value` with `preserve_order` and changes only `status`, `startedAt`, `completedAt`, `section.createdAt`, `plan.startDate` and `updatedAt`. It writes the file back with the generator's formatting (2-space indent, LF, trailing newline). The git diff for "Done" stays at 3–4 lines, and fields the app doesn't know about survive.
- **Atomic and safe writes:** write `progress.json.tmp`, then `fs::rename` over the original (on Windows this uses `MoveFileExW` with `REPLACE_EXISTING`). Before every write the app compares the file's hash with the one it loaded. If the file changed underneath it (an edit in VS Code, a `git pull`), it re-reads the file, reapplies the mutation and refreshes the UI. The UI also re-reads on window focus, so no file-watcher crate is needed.
- **Aggregates are never stored.** Percentages, hours left and the "current plan day" are all computed in `selectors.ts` and shared with the web build.
- `.gitattributes` gets `* text=auto eol=lf`. Your global `core.autocrlf=true` would otherwise produce CRLF/LF noise in the app's generated files.

---

## 3. Workflows

All of these run in Rust (`spawn_blocking`). Each step sends an `op-step` event to an **OpStepper** modal, a port of Brain's release stepper, which shows every step's state, a log and the error detail. Only one operation runs at a time; other action buttons are disabled meanwhile. **Every step is idempotent**, so re-running a half-finished setup simply continues it.

### 3.1 "Create folder & files"
1. **Section folder.** If `<section.repoDir>/` doesn't exist, create it with a `README.md` (Udemy title, track, tier counts, and a lesson table linking to the roadmap). Set `section.createdAt`. Commit with message `Festina Lente: Started Section <N> - <shortTitle>`, staging **only the section folder**, then push.
2. **Lesson folder.** Create `<lesson.repoDir>/`.
3. **Move the sources** according to each `source[].dest`:
   - `.` (the video): moved into the lesson root.
   - `_local/` (HTML, PDFs): moved into the gitignored `_local/` folder.
   - slide zips: extracted to `_local/slides/`.
   - `null` (old-course archives, duplicate zips): left where they are.
   - A move is a `fs::rename`. If the source and destination are on different drives (`ERROR_NOT_SAME_DEVICE`), the fallback is copy, then verify the size, then delete the source.
   - It is idempotent. If the source is missing but the destination exists with the same size, the step counts as already done. If both are missing, it warns and continues, and the course folder can be restored from backup.
   - Subtitles: the same rule, matched by basename. There are none today; this is a defensive no-op.
4. **Starter** (only when `project.role === "introduces"`):
   - `local-zip`: extract into `code/`, then delete the zip from the course folder.
   - `remote-zip`: download `rawUrl` (verified in Phase 1: all 33 return 200 with no redirect), check the `PK` magic bytes, then extract the same way.
   - `scaffold`: run `npm create vite@latest code -- --template react-ts` non-interactively. Dependencies are not installed.
   - `external`: no files; the lesson gets an "Open sandbox" action instead.
   - **Extraction rules:** reject zip-slip paths (`enclosed_name`); strip `__MACOSX/`, `.DS_Store` and `Thumbs.db`; if the zip has a single top-level folder, flatten it into `code/`.
   - `continues` lessons get no code. Their "Open in VS Code" opens the project they continue, `project.dir + "/code"`.
5. **`notes.md`** with the lesson title, section, date, tier and rationale, source links, and the task text (for exercises and supplements). It has headings for *Key takeaways*, *Questions* and *Review notes*. It is never overwritten if it already exists.
6. **Progress.** Set `status = "in_progress"` and `startedAt`. On the first setup ever, also set `plan.startDate`.
7. **Commit** `Festina Lente: Setup Section <N> Lesson <M> - <title>`, staging **only the lesson folder** plus `progress.json`, then push. Exercises use `… Section <N> Exercise - <title>` and supplements use `… Section <N> Supplement - <title>`.

### 3.2 "Done"
**DoneDialog** (a modal):
- Fields: **Title** (pre-filled with the lesson title, editable) and **Description**.
- Live preview: `Nihil: <Title>`, then a blank line, then the description.
- The list of paths that will be staged, from a dry-run `git status --porcelain -- <section dir> progress.json`, with changed-file counts.
- Ctrl+Enter submits and Esc cancels.

On confirm:
1. Set `status = "done"` and `completedAt`.
2. Commit `Nihil: <Title>` with the description as the body, staging **the whole section folder** plus `progress.json`. This is the approved Phase 1 adjustment, so edits made in an earlier lesson's continued project are included.
3. Push.

**STATUS.md and LEARNING_LOG.md.** Both Setup and Done regenerate the repo-root `STATUS.md` (`workflow/status.rs`) and commit it with the step. The file holds:
- the overview;
- the study log;
- in progress, up next and completed lessons;
- the last 15 `Nihil:` commit notes.

The Claude Project reads it (see `CLAUDE_PROJECT_INSTRUCTIONS.md`). The Done commit also includes `LEARNING_LOG.md` when that file exists. If a commit fails, the progress rollback rewrites `STATUS.md` as well.

**Default Done title.** The title defaults to `S<section> · <label> - <title>`, for example `S1 · 010 - Why Do You Need A Special Project Setup`.

**Study time.** Study time is measured from `startedAt` (Setup) to `completedAt` (Done) and counted on the local day of Done. Overlapping spans are merged, and any single span is capped at 4 h. Activity shows it per day; this is `studyByDay` in `selectors.ts`, mirrored by `status.rs`.

The `progress.json` change guarantees the commit is never empty. If nothing else changed, the dialog says "only progress.json changed" before you confirm.

### 3.3 Git rules (`git.rs`)
- Every git call is `Command::new("git")` with an **argv array**, `CREATE_NO_WINDOW` and `-C <repoRoot>`. There is no shell, so `—`, spaces, `&` and `[ ]` in paths need no quoting. All paths go after `--`.
- **Staging:** `git add -- <paths…>`, then `git commit -m <title> [-m <body>] -- <paths…>`. Because the commit names its paths, **anything else that happens to be staged, such as work in `/app`, is never included.** `git add .` and `git add -A` are never used.
- **Pre-commit guard**, run on the staged set for those paths. The commit is refused, with a clear error, if any of these holds:
  - a path matches a video or subtitle extension;
  - a path is outside the allowed prefixes;
  - a file is 50 MB or larger (GitHub rejects anything over 100 MB).
- **Push**, as `git push origin main`, with these failure modes:
  - **Offline or timeout:** the commit stays local. The sidebar shows "1 pending push" with a **Retry** button, and pending pushes are retried automatically before the next push.
  - **Rejected (non-fast-forward):** run `git pull --rebase --autostash origin main` once, then push again. If the rebase conflicts, run `git rebase --abort`, leave the work untouched, and show an error toast with the details.
  - **403 or auth failure:** the error says which account git resolved and points to the push-auth check in Settings (§3.5).
  - In every case, files and notes are already on disk and committed locally before the push runs, so a failed push never loses work.

### 3.5 Push identity: `Nihilnia`, scoped to this repo only
`projectGloria` stays the **global** default for `gh` and git, so your other repos are unaffected. There is no `gh auth switch`, and the global config is never written. All of the following lives in `Festina-Lente/.git/config`, which is never committed:

| Key (repo-local) | Value | Effect |
| --- | --- | --- |
| `user.name` / `user.email` | `Nihilnia` / `35506793+Nihilnia@users.noreply.github.com` | Commits are authored as Nihilnia, using GitHub's noreply address, so no real email appears in the public history. |
| `credential.https://github.com.helper` | `""` (reset), then `!f() { test "$1" = get \|\| exit 0; echo username=Nihilnia; echo "password=$('…\gh.exe' auth token --user Nihilnia)"; }; f` | For github.com in this repo only, the empty entry clears the inherited helpers (Git Credential Manager and `gh auth git-credential`, which would pick the active `projectGloria`). git then gets **Nihilnia's token from gh's keyring** for each push. No token is stored on disk, and `store`/`erase` are no-ops. |
| `credential.https://github.com.username` | `Nihilnia` | Pins the username for the lookup. |

- **Git pushes from the app** run `git -C <repoRoot> push origin main`, so they pick up the repo-local helper automatically. Manual pushes from VS Code or a terminal in this repo also go out as `Nihilnia`.
- **GitHub API calls from the app**, such as the push-permission check (and, in Phase 3, the one-time Pages source switch), run `gh` with a per-process `GH_TOKEN` taken from `gh auth token --user Nihilnia`. The token is set only in that child process's environment. It is never logged, passed as an argument or written to disk.
- **Settings → Push identity check** shows:
  - the repo-local author;
  - the account `git credential fill` resolves (the password is discarded);
  - whether `gh auth token --user <owner>` succeeds;
  - `permissions.push` for the repo.

  If the local helper is missing (for example after a fresh clone), a **Configure push auth** button writes exactly the three keys above with `git config --local`. The account is read from `course.repo`'s owner.
- This setup was verified on 2026-11-28. The Phase 1 commit `9483e61` was pushed this way and GitHub attributes it to `Nihilnia`, while `gh auth status` still shows `projectGloria` as the active account.

### 3.4 Open actions (`open.rs`)
| Action | How |
| --- | --- |
| Watch Video | `explorer.exe "<lesson>\<video>.mp4"` opens the file in your default player. |
| Open lecture | For article lessons: opens `_local/<file>.html` in your default browser. |
| Open in VS Code | Resolves `Code.exe` from the setting, then `%LOCALAPPDATA%\Programs\Microsoft VS Code\Code.exe`, then the folder of `code.cmd` on PATH. It launches **`Code.exe` directly** with the folder as an argument, skipping `code.cmd`, which breaks on `&` and `—`. |
| Open folder / Open sandbox / links | `explorer.exe <path or url>`, as in Brain. |

Paths are normalized with `open::native` before launch. `repoDir` uses `/`, and explorer falls back to Documents on mixed separators.

---

## 4. UX

### Navigation (sidebar, numbered like Brain)
| # | View | Contents |
| --- | --- | --- |
| 01 | **Today** | KPI grid with corner brackets: **Overall %** (weighted by study minutes; skipped items excluded), **Plan day X / 20** (ahead or behind once `startDate` is set), **Hours left**, **Done this week**. Below it, *Up next*: the current plan day's items as lesson rows, and *In progress*: any lesson started but not done. |
| 02 | **Roadmap** | Toolbar with search; a tier pill filter **All · Must · Skim 2× · Skip · Supplements**; a status filter **All · Not started · In progress · Done**; and a "Group by: Study order / Day" toggle. Each section card has a track tag, a progress bar, counts, a minutes total and a collapsible lesson list, with skipped lessons folded into "Skipped (n)". |
| 03 | **Tracks** | One bar per track (Core, Router, Data, TypeScript, Redux, Next, Extras, Testing, Legacy), with done/total counts and hours. Clicking a track filters Roadmap. |
| 04 | **Activity** | `git log` filtered to `Festina Lente:` and `Nihil:` commits, plus this session's operation log (errors expandable) and pending pushes. Nothing new is stored. |
| 05 | **Settings** | Course root (folder picker plus an "N of 678 videos found" check), VS Code path, the auto-push toggle, the git identity check, and "Reveal course folder" and "Reveal repo" buttons. |

### Lesson row
`[3px status stripe] [tier pill] 037 · JSX & React Components   8m · 13 min · D2 · ★ s03-p01   [actions]`

- **Stripe:** grey when not started, glowing white when in progress, solid when done. **Tier pill:** MUST, SKIM 2×, SKIP or SUPP. **Kind icon:** video, article, exercise or supplement.
- **Actions** are always visible:

  | State | Actions |
  | --- | --- |
  | Not created | **Create folder & files** (chamfered primary button) |
  | Created | **Watch** (or Open lecture / Open task) · **VS Code** · **Folder** · **Done** |
  | Done | Completion date · **Notes** · **Folder** |
  | Skipped | Muted row; "Create anyway" is available |
- A row whose folder exists but whose setup didn't finish shows **Resume setup**.
- Rows reveal with Brain's staggered `cardReveal` animation. Tooltips use `HoverTip` and show the rationale and the source files.

### Feedback
- Toasts appear at the bottom right and dismiss after 4.2 s. Error toasts stay until closed and offer a "Details" button that opens the OpStepper log.
- Destructive or irreversible actions use Brain's two-click **armed** confirm. "Done" uses its dialog instead.

---

## 5. GitHub Pages (read-only)

**The same React code, built for the web by GitHub Actions on every push to `main` that touches `progress.json` or the UI.** Nothing is committed to `docs/` and there are no manual steps.

- **Build target:** `vite build --mode web`. It aliases `@platform` to `web.ts`, so the Tauri API never enters the bundle. It sets `base: '/Festina-Lente/'` and outputs to `app/dist-web/` (gitignored).
- **Data:** the workflow copies the repo-root `progress.json` into the artifact. The page loads it with `fetch('./progress.json', { cache: 'no-store' })`, from the same origin with no CORS and no raw-CDN caching. The live site is about one minute behind each push.
- **Read-only UI:** the same views minus Settings. Actions are not rendered at all (no disabled buttons). On top of that:
  - a header line reading "Last updated <updatedAt> · view repo";
  - done and in-progress lessons link to `github.com/Nihilnia/Festina-Lente/blob/main/<repoDir>/notes.md` (the nice-to-have);
  - no titlebar or window controls.
- **Mobile, below 768px:**
  - the sidebar becomes a top segmented nav (Today · Roadmap · Tracks · Activity);
  - KPIs drop to 2 columns;
  - lesson rows stack, with the meta line under the title;
  - tap targets are at least 40px;
  - the canvas background is static (painted once), and switched off entirely under reduced motion.

`.github/workflows/pages.yml`:
```yaml
name: Pages
on:
  push:
    branches: [main]
    paths: [progress.json, 'app/src/**', 'app/index.html', 'app/vite.config.ts', 'app/package*.json', .github/workflows/pages.yml]
  workflow_dispatch:
permissions: { contents: read, pages: write, id-token: write }
concurrency: { group: pages, cancel-in-progress: true }
jobs:
  build:
    runs-on: ubuntu-latest
    steps:
      - uses: actions/checkout@v4
      - uses: actions/setup-node@v4
        with: { node-version: 22, cache: npm, cache-dependency-path: app/package-lock.json }
      - run: npm ci && npm run build:web
        working-directory: app
      - run: cp progress.json app/dist-web/progress.json
      - uses: actions/upload-pages-artifact@v3
        with: { path: app/dist-web }
  deploy:
    needs: build
    runs-on: ubuntu-latest
    environment: { name: github-pages, url: '${{ steps.d.outputs.page_url }}' }
    steps:
      - id: d
        uses: actions/deploy-pages@v4
```
- **One-time setup (approved, done by me in Phase 3 with `Nihilnia`'s per-command token, §3.5):** set the Pages source to **GitHub Actions** with `gh api -X POST repos/Nihilnia/Festina-Lente/pages -f build_type=workflow` (or `PUT` if a Pages site already exists). A `Nihil:` commit for "Done" always touches `progress.json`, so every completed lesson redeploys the site. Commits that only touch lesson folders don't, and they don't need to.
- **Fonts:** the Gloria fonts (Mono and Shodo) ship in the public Pages bundle. That's fine if they're yours to distribute; otherwise the web build falls back to Segoe UI, Inter and the system monospace font.

---

## 6. Decisions (resolved 2026-11-28)

1. **Push identity:** `Nihilnia`, configured repo-locally and per command (§3.5). The global `projectGloria` default is untouched. The baseline was amended to author `Nihilnia` and pushed as `9483e61`.
2. **`INITIAL_PROMPT.md`:** never committed (the repo is public and the file contains local machine paths). It is listed in `.gitignore`.
3. **Pages source:** switched to GitHub Actions by me in Phase 3 using `Nihilnia`'s per-command token.
4. Phase 3 also adds `**/dist-web/` and `.gitattributes` (`* text=auto eol=lf`) in its first commit.

## 7. Phase 3 build order (after approval)
1. `app/` scaffold (Vite 8 + React 19 + TS + Tauri 2) and the Brain shell port (titlebar, sidebar, theme, toasts, modal). Verify the window matches Brain side by side.
2. Read-only views over `progress.json` (Today, Roadmap, Tracks) and selectors, then the web build and the Pages workflow. The site goes live early.
3. Rust: config, progress mutation, and the open actions.
4. The "Create folder & files" workflow and OpStepper. Tested on one lesson of each kind (video plus local zip, remote zip, scaffold, article, exercise, supplement, continues).
5. The Done dialog, the git guard, push failure handling, the Activity view and the Settings identity check.
6. The `gloriaTools` scripts and a README for `app/`.

Each step lands as its own `Festina Lente:` commit, staged by path, only once it works.
