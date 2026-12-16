# App Shell CSS Implementation Plan

> **For agentic workers:** REQUIRED SUB-SKILL: Use superpowers:subagent-driven-development (recommended) or superpowers:executing-plans to implement this plan task-by-task. Steps use checkbox (`- [ ]`) syntax for tracking.

**Goal:** Style the existing admin shell (landing + CRUD views) with a self-owned CSS file matching the login theme, with zero markup/JS changes.

**Architecture:** One new stylesheet `public/css/app-shell.css` targeting the classes already present in the views (`app-shell`, `app-sidebar`, `view-toolbar`, `data-table`, `pagination`, `dialog`, `landing-links`), linked last in `partials/head.ejs` so it wins the cascade. No framework, no jQuery, no template `style.css`.

**Tech Stack:** Plain CSS, Roboto, theme `#0d6efd`. Verification via content pins (Jest) + browser screenshots.

**Spec:** `docs/superpowers/specs/2026-12-08-app-shell-css-design.md`

## Global Constraints

- No semicolons in JS (N/A — CSS only), print width N/A; `npm run lint` and `npm run format:check` must stay green (CSS is outside those globs — do not add it).
- No changes to markup (`.ejs` views except `head.ejs` link line), JS, or server.
- No new dependencies, no build step.
- Theme color `#0d6efd` (login gradient); font Roboto with system fallbacks.
- Keep `app.css` and `dashboard.css` links (other consumers); `app-shell.css` must be the LAST stylesheet in `head.ejs`.
- Suite must stay 79/79 green; browser console must show no new errors/404s.

## Review Focus

- **Cascade order:** if `app-shell.css` loads before `app.css`, the old dashboard rules can win → pinned in Task 1: `head.ejs` content asserts `app-shell.css` appears **after** `dashboard.css`.
- **Broken asset ref:** `app.css` still references missing `paise2.webp` → pinned in Task 2: `app.css` content must not contain `paise2`.
- **Visual regression on login/error pages:** they do not use `head.ejs` partial (login has its own links) → verified in Task 3 screenshots: `/` still styled.
- **Responsive sidebar:** narrow viewport must not overlap content → pinned in Task 3: screenshot at 375px width.
- **No markup drift:** classes styled must already exist in views → Task 1 constrains selectors to the documented class list; screenshots confirm rendering.

---

### Task 1: Create `app-shell.css` and link it last

**Files:**

- Create: `public/css/app-shell.css`
- Modify: `src/views/partials/head.ejs` (append one link line)
- Test: `src/__tests__/appViews.test.js` (`view sources` describe)

**Interfaces:**

- Consumes: class names already in `src/views/app/*.ejs` and `partials/sidebar.ejs` (documented list below).
- Produces: `GET /css/app-shell.css` → 200; head loads it after `dashboard.css`.

Styled classes (builder must not invent new ones in views): `.app-shell`, `.app-sidebar`, `.app-content`, `.landing-links`, `.view-toolbar`, `.data-table`, `.pagination`, `dialog` (element), `dialog form`, `.checkbox`, `.dialog-actions`, `.accion-fila`, buttons (`button` inside view toolbar/dialog), inputs/selects inside those contexts.

- [ ] **Step 1: Failing test** — add to `view sources`:

```js
it('links app-shell.css last so it wins the cascade', () => {
  const head = read('src/views/partials/head.ejs')
  const shellIdx = head.indexOf('/css/app-shell.css')
  expect(shellIdx).toBeGreaterThan(-1)
  expect(shellIdx).toBeGreaterThan(head.indexOf('/css/dashboard.css'))
})
```

- [ ] **Step 2: Run and verify FAIL** — `cross-env RUN_DB_TESTS=1 node --experimental-vm-modules node_modules/jest/bin/jest.js --runInBand --forceExit src/__tests__/appViews.test.js` → FAIL (link missing).

- [ ] **Step 3: Implement**
  - `head.ejs`: add `<link rel="stylesheet" href="/css/app-shell.css">` after the `dashboard.css` line.
  - `public/css/app-shell.css`: plain CSS covering the class list above. Requirements:
    - `.app-shell`: CSS grid/flex `sidebar 240px + 1fr`, `min-height: 100vh`.
    - `.app-sidebar`: fixed-style dark panel (`#1e293b`-family), `.app-sidebar a` light text, hover `#0d6efd` tint, active state.
    - `.app-content`: padding, max-width, Roboto stack.
    - `.view-toolbar`: flex row, gap; inputs/selects padded; primary button `#0d6efd`.
    - `.data-table`: full width, collapsed borders, striped rows, hover highlight, header background; wrapper scroll via `display:block; overflow-x:auto` on narrow screens (table itself `min-width`).
    - `.pagination`: flex, gap, buttons styled.
    - `dialog`: centered (`margin:auto`), border/radius/padding, `::backdrop` dim; form labels/inputs/selects full width; fieldset bordered; `.dialog-actions` right-aligned.
    - `.landing-links`: card list (padding, radius, shadow, hover lift).
    - `@media (max-width: 768px)`: `.app-shell` single column; `.app-sidebar` horizontal scroll bar (not overlapping content).

- [ ] **Step 4: Run and verify PASS** — same jest command → PASS.

---

### Task 2: Remove broken `paise2` reference from `app.css`

**Files:**

- Modify: `public/css/app.css` (line ~201, `background-image: url(../images/paise2.webp);`)
- Test: `src/__tests__/appViews.test.js` (`view sources` describe)

- [ ] **Step 1: Failing test**:

```js
it('app.css no longer references the missing paise2 asset', () => {
  expect(read('public/css/app.css')).not.toContain('paise2')
})
```

- [ ] **Step 2: Run and verify FAIL** → FAIL (reference present).

- [ ] **Step 3: Implement** — delete only the `background-image` declaration line that references `paise2.webp` (keep the rest of that rule intact; if the rule's only purpose was that image, leave the rule with its other properties).

- [ ] **Step 4: Run and verify PASS** → PASS; `npm run lint && npm run format:check`.

---

### Task 3: Visual verification

**Files:** none (browser session against `npm run dev`)

- [ ] **Step 1: Screenshots** via chrome-devtools (session token already obtainable or user logged in):
  - `/app` desktop 1280×800 — sidebar visible, menu links readable, landing cards styled.
  - `/app/usuarios` — toolbar, table with striped rows, "Nuevo usuario" button styled; open the create dialog → centered, fields styled.
  - `/app/roles`, `/app/permisos` — same shell consistency.
  - `/` (login) — unchanged, still styled (regression check).
  - 375×667 viewport on `/app` — sidebar becomes horizontal bar, no overlap.

- [ ] **Step 2: Console/network check** — no new errors; `/css/app-shell.css` → 200; no `paise2` request.

- [ ] **Step 3: Full verification**

```bash
npm test
cross-env RUN_DB_TESTS=1 node --experimental-vm-modules node_modules/jest/bin/jest.js --runInBand --forceExit
npm run lint
npm run format:check
```

Expected: 79+ tests green (Task 1 and 2 add 2 pins → 81), lint/format clean.

- [ ] **Step 4: Ledger** — append completion + any rulings to `.superpowers/sdd/2026-12-08-views-minors/progress.md`.

---

## Self-Review Notes

- Coverage: spec goals → Task 1 (all components + responsive), Task 2 (paise2 fix), Task 3 (verification incl. login regression). Non-goals respected (no deps, no markup/JS changes beyond the one link line).
- Type consistency: N/A (no cross-task code interfaces); class list is the shared contract between Task 1 and the views.
- Proportion: one CSS file + two content pins + screenshots; no code bodies beyond CSS requirements list (CSS itself is the deliverable, left to builder per spec).
- Review Focus pins: cascade order (Task 1 test), asset ref (Task 2 test), login regression + responsive (Task 3 screenshots), class drift (Task 1 constraint + screenshots).
