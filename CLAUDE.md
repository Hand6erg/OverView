# OverView – rules for Claude

The owner only describes what to build. Claude builds, tests and pushes on its own. The owner does not read code, so everything must work without manual help.

## Language
- **Everything on GitHub is in English:** commit messages, branch names, PR titles/bodies, issue titles/bodies, comments, labels, code comments.
- **The app's UI is in Danish** (all user-facing text in `src/`).
- **Chat with the owner is in Danish** (including the final summary to the owner).

## The project
- A personal stats dashboard ("overview") that runs 24/7 on a small screen connected to a Raspberry Pi, in Chromium kiosk mode.
  It shows live stats about the owner: top ranks from gaming, training stats (from the owner's own workout app, `Hand6erg/workout-tracker`), and more sources over time.
- Web app: React 19 + TypeScript + Vite. No backend yet – when a source needs a secret API key, the first task is a proposal for a small server (same pattern as `workout-tracker/server`), labelled `question`.
- **Screen first, not phone first:** landscape, no mouse or keyboard, readable from across the room. Test at the kiosk size in `playwright.config.ts` (1280×720).
- It must run for weeks without anyone touching it: every data source refreshes on its own, a failing source shows its last value + "opdateret for X siden" instead of breaking the page, and nothing grows without limit in memory or `localStorage`.
- Hosted on GitHub Pages via `.github/workflows/ci.yml` (`base: './'` in `vite.config.ts`).
  - `main` = the real dashboard: https://hand6erg.github.io/OverView/
  - `staging` = the test version: https://hand6erg.github.io/OverView/staging/ (yellow frame + "TESTVERSION").

## Structure
- `src/lib/types.ts` – data model. `src/lib/logic/*.ts` – all business logic as pure functions, one file per area; `src/lib/logic.ts` re-exports everything, so always import from `./logic`.
- `src/lib/sources/*.ts` – one file per data source (fetch + turn the response into our own types). Never put fetch calls in components.
- `src/widgets/*` – one file per tile on the screen. `src/components/*` – reusable UI parts (charts etc.).
- `src/styles.css` – all styling, CSS variables at the top.
- Tests: `src/**/*.test.ts` (Vitest, logic) and `e2e/*.spec.ts` (Playwright, checks the screen).

## Workflow (follow every time)
1. New logic goes in the matching `src/lib/logic/*.ts` file (or a new one, added to the re-exports in `logic.ts`) and gets a Vitest test.
   Data sources get a test with a saved example response (never call real APIs in tests).
2. New widgets get (or extend) a Playwright test in `e2e/`. Mock network calls with `page.route`.
3. Run `npm run check` (typecheck + unit + build + e2e). Everything must be green before pushing.
   - If Playwright can't download Chromium: `PW_CHROMIUM_PATH=/opt/pw-browsers/chromium npm run check`.
4. Take a screenshot at kiosk size of what changed and look at it before saying you're done.
5. **One branch + one PR per task.** Branch `task/<nr>-<short-slug>` from the latest `staging`. Small commits with English messages, e.g. `Add clock widget`.
   Open a PR `task/...` → `staging` using the PR format below. When CI is green, Claude squash-merges it into `staging` itself (title `<task title> (#<task nr>)`) and deletes the branch.
   Never push directly to `staging` or `main`. `main` only changes through the PR `staging` → `main`, which the owner merges after looking at the staging site.
6. Secrets (API keys, tokens) never go in the repo or in the built site. GitHub Pages is public.
7. Finish with 2–3 lines in Danish to the owner about what's new and how to see it.

## Style
- No new dependencies without good reason. No UI or chart libraries – draw charts with SVG.
- Big, calm and readable: dark theme, large numbers, few words. Avoid animations that run all the time (burn-in and CPU on the Pi).
- Accessibility: widgets have a heading/label (tests find elements by role/label).

## Tickets (GitHub Issues)
Ideas and bugs live as issues in `Hand6erg/OverView`. Use the GitHub MCP tools or REST (`gh api repos/Hand6erg/OverView/...`).
- Labels: `idea` = just a thought. `ready` = build it. `in progress` = Claude is working on it. `question` = waiting for the owner. `bug` = defect. `task` = concrete task belonging to an idea. `split` = idea has been split into tasks. `on staging` = built, can be seen on staging.
- When you take an issue: remove `ready`, add `in progress`.
- Take `ready` issues in order: `bug` first, then lowest number.
- If the description is too unclear to build: ask a short question as a comment, set `question` (remove `in progress`), and move on.
- After the task PR is merged into `staging`: replace `in progress` with `on staging`, and comment one line on the issue linking the PR.
- Make sure there is one open PR `staging` → `main` in the release format below, with a `Closes #<nr>` line for each task (only PRs into `main` close issues; English keywords only).
- After the owner has merged: check that the tasks are closed (close them otherwise), remove `on staging`, and close ideas whose tasks are all closed.
- Create new issues labelled `idea` yourself if you spot bugs or obvious improvements – but don't build them without `ready`.

## PR format (keep it short – the owner should understand it in 30 seconds)
Task PR (`task/...` → `staging`), title = task title:
```
**Task:** #<nr> <task title>
**Scope:** <one sentence: what this PR changes, and what it deliberately doesn't>

**Acceptance criteria**
- ✅ <criterion from the issue>
- ⚠️ <criterion only partly met – why> / ❌ <not met – why>

**Try it:** <one line: what to look at on https://hand6erg.github.io/OverView/staging/ after merge>
```
Release PR (`staging` → `main`), title `Release: <short summary>`:
```
**In this release**
- #<nr> <task title> – ✅ all criteria met (or ⚠️ <one-line caveat>)

**Try it:** https://hand6erg.github.io/OverView/staging/ – <one line>

Closes #<nr>
```
No other sections, no implementation details unless something needs the owner's attention.
