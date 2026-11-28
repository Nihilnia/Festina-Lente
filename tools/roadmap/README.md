# Roadmap tools

Scripts that build the repo-root `progress.json` and `ROADMAP.md` from the local course folder and the hand-curated tiers. You run them from this folder. They never write to the course folder.

```powershell
npm install        # ajv + ajv-formats (validator only)
npm run build      # gen + validate
```

| File | Purpose |
| --- | --- |
| `index-course.mjs` | Read-only course indexer. Records each section's videos with ffprobe durations, text lectures and exercises (HTML), and zips classified with Windows bsdtar as `code`, `slides` or `video-archive`. It also reads per-lesson links from `resources-links.md`. Writes `course-index.json`. Stores **no absolute paths**. |
| `course-index.json` | Committed snapshot of the index, so the roadmap can be regenerated without the course on disk. |
| `tiers.mjs` | The curation layer. Per section it gives the track, short title, default tier, per-lesson overrides with rationale, and build minutes. It also holds the study order, the folded exercises (`EXERCISES`) and the inline supplements (`SUPPLEMENTS`). **Edit this file to change the plan.** |
| `gen.mjs` | Merges the index and the tiers. Classifies sources (video, html, code, slides, video-archive, duplicate), resolves project starters (local-zip, remote-zip, external, scaffold) and the introduces/continues chain, computes study minutes and fills 20 days of 5.5 h. Writes `../../progress.json` and `../../ROADMAP.md`. |
| `validate.mjs` | Validates `progress.json` against `progress.schema.json`, plus these checks: every video, HTML file and zip is used exactly once; no absolute paths; ids and repoDirs are unique and Windows-safe; no dangling project references; days are monotonic; and a worst-case `node_modules` path estimate. |
| `dump.mjs` | Helper for curation: `node dump.mjs <fromSection> <toSection>` prints a section's contents. |

## Re-indexing the course

You only need this if the course folder changes. It needs `ffprobe` on PATH.

```powershell
node index-course.mjs "C:\Courses\React - The Complete Guide (incl. Next.js, Redux)"
npm run build
```

`gen.mjs` resets every lesson to `not_started`. Do **not** regenerate after progress has been recorded unless the app's merge step (Phase 2+) carries the statuses over.
