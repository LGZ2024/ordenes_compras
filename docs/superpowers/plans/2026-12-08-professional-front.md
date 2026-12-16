# Professional Front (Estilo B) Implementation Plan

> **For agentic workers:** REQUIRED SUB-SKILL: Use superpowers:subagent-driven-development (recommended) or superpowers:executing-plans to implement this plan task-by-task. Steps use checkbox (`- [ ]`) syntax for tracking.

**Goal:** Evolve the admin shell + login to the approved professional design (direction B: dark sidebar with icons, brand blue `#0d6efd`, active-menu highlight, empty states, split restyled login, unified "Órdenes de Compra" branding).

**Architecture:** Shared `tokens.css` variables consumed by an evolved `app-shell.css` (admin) and a rewritten `estiloLogin.css` (login). Sidebar gains font-awesome icons and an `active` class driven by a `current` render local; views gain a CSS-only empty state (`:has(tbody:empty)`). No view JS changes; login JS/CSRF/nonce preserved byte-compatible on its pinned strings.

**Tech Stack:** Plain CSS tokens, font-awesome 4.7 (local vendor), EJS partials, Jest content pins + browser screenshots.

**Spec:** `docs/superpowers/specs/2026-12-08-professional-front-design.md`

## Global Constraints

- No semicolons in JS; `npm run lint` and `npm run format:check` must stay green (CSS outside those globs — do not add it).
- No view-JS (`public/js/*.js`) changes; no route/guard logic changes; no new dependencies; no new inline scripts (CSP).
- **Pins that must survive every task** (`src/__tests__/appViews.test.js`): `head.ejs` links `app-shell.css` after `dashboard.css`; `main.ejs` contains `<script type="module" nonce=` and `window.location.href = '/app'`; `app.css` contains no `paise2`.
- Theme: accent `#0d6efd` / hover `#0a58ca`; sidebar `#0f172a` / hover `#1e293b`; bg `#f1f5f9`; surface `#fff`; border `#e2e8f0`; text `#1e293b`; muted `#64748b`; radius 8–12px; shadows `0 1px 3px rgba(15,23,42,.08)` and `0 6px 16px rgba(15,23,42,.12)`; focus ring `2px #0d6efd`.
- Typography: `system-ui, -apple-system, 'Segoe UI', Roboto, sans-serif`.
- **Every static-file change requires a `CACHE_NAME` bump** in `public/service-worker.js` (SW cache-first) — do it once at the end of each task that touches `public/` or views (views are network-first; CSS is cached).
- DB tests still require `RUN_DB_TESTS=1`.

## Review Focus

- **Login must keep working after the split rewrite** → pinned in Task 4: existing `nonce` + `/app` redirect pins stay green AND behavioral login test (`auth.routes.test.js`) stays green; screenshots confirm form submits.
- **Sidebar highlight must not break permission gating** → pinned in Task 2: `appViews` menu tests (present/absent hrefs for permitted/limited users) stay green; `active` class only adds styling.
- **Empty state must appear only when there are no rows** → pinned in Task 2 markup + verified in Task 5 screenshots (admin user exists → no empty state on usuarios; a filtered search with zero results → empty state visible).
- **Cascade order intact** → tokens.css linked BEFORE app-shell.css (variables defined before use) → pinned in Task 1.
- **Branding consistency** → pinned in Task 4: `main.ejs` title and `manifest.json` contain "Órdenes de Compra".

---

### Task 1: `tokens.css` + links

**Files:**

- Create: `public/css/tokens.css`
- Modify: `src/views/partials/head.ejs`, `src/views/main.ejs`
- Test: `src/__tests__/appViews.test.js` (`view sources` describe)

**Interfaces:**

- Produces: CSS custom properties on `:root` — `--primary`, `--primary-dark`, `--sidebar`, `--sidebar-hover`, `--bg`, `--surface`, `--border`, `--text`, `--muted`, `--radius-sm` (8px), `--radius-md` (12px), `--shadow-sm`, `--shadow-md`, `--font-stack`; linked in `head.ejs` before `app-shell.css` and in `main.ejs` before `estiloLogin.css`.

- [ ] **Step 1: Failing test** — add to `view sources`:

```js
it('links tokens.css before component stylesheets', () => {
  const head = read('src/views/partials/head.ejs')
  const tokensIdx = head.indexOf('/css/tokens.css')
  expect(tokensIdx).toBeGreaterThan(-1)
  expect(tokensIdx).toBeLessThan(head.indexOf('/css/app-shell.css'))
  const login = read('src/views/main.ejs')
  const loginTokens = login.indexOf('/css/tokens.css')
  expect(loginTokens).toBeGreaterThan(-1)
  expect(loginTokens).toBeLessThan(login.indexOf('/css/estiloLogin.css'))
})
```

- [ ] **Step 2: Run and verify FAIL** — `cross-env RUN_DB_TESTS=1 node --experimental-vm-modules node_modules/jest/bin/jest.js --runInBand --forceExit src/__tests__/appViews.test.js` → FAIL (tokens link missing).

- [ ] **Step 3: Implement** — `tokens.css` with the Global Constraints values as `:root` variables (font stack as `--font-stack`); add `<link rel="stylesheet" href="/css/tokens.css">` before `app-shell.css` in `head.ejs` and before `estiloLogin.css` in `main.ejs`. Bump `CACHE_NAME` (`ordenes-compra-v5` → `-v6`).

- [ ] **Step 4: Run and verify PASS** → PASS; `npm run lint`.

---

### Task 2: Sidebar icons + active highlight + empty states

**Files:**

- Modify: `src/views/partials/sidebar.ejs`, `src/server/viewRoutes.js` (render locals only), `src/views/app/{landing,usuarios,roles,permisos}.ejs`
- Test: `src/__tests__/appViews.test.js`

**Interfaces:**

- Consumes: font-awesome at `public/vendors/font-awesome/` (builder verifies exact CSS path and adds `<link>` to `head.ejs` if missing).
- Produces:
  - `sidebar.ejs` receives `current: string` (e.g. `/app/usuarios`); each `<li>` gets `class="active"` when `current` matches its href; each link gains `<i class="fa fa-…">` (Usuarios `fa-users`, Roles `fa-user-shield` — verify exists in FA4.7, fallback `fa-user`; Permisos `fa-key`).
  - `viewRoutes.js` `viewRoute(path, permiso, view)` passes `current: path` in render locals (landing route passes `current: '/app'`). **Ruling:** this is a presentation local, not a route/guard change — the plan's "no server changes" is read as "no logic changes"; ledger it.
  - Each table view wraps its table and adds `<div class="empty-state" aria-hidden="true">Sin registros</div>` after the `<table>`; CSS (Task 3) shows it only via `.table-wrap:has(tbody:empty) .empty-state`. Views must keep `<tbody></tbody>` with no inner whitespace (or `:empty` fails) — adjust whitespace if needed. Add a `.table-wrap` div around each `<table class="data-table">`.

- [ ] **Step 1: Failing tests** — add to `view sources`:

```js
it('sidebar links carry icons and active-state support', () => {
  const sidebar = read('src/views/partials/sidebar.ejs')
  expect(sidebar).toContain('fa-users')
  expect(sidebar).toContain('fa-key')
  expect(sidebar).toContain('current')
})

it('table views ship an empty state', () => {
  for (const view of ['usuarios', 'roles', 'permisos']) {
    const html = read(`src/views/app/${view}.ejs`)
    expect(html).toContain('empty-state')
    expect(html).toContain('<tbody></tbody>')
  }
})
```

(`<tbody></tbody>` assertion forces the no-whitespace form.)

- [ ] **Step 2: Run and verify FAIL** → FAIL.

- [ ] **Step 3: Implement** — sidebar icons + `active` class + `current` handling; `viewRoutes.js` adds `current` local; three table views get `.table-wrap` + empty-state div + strict `<tbody></tbody>`; landing view unchanged except it already receives `current` (no empty state needed); add font-awesome CSS link to `head.ejs` if not present (verify path under `public/vendors/font-awesome/`).

- [ ] **Step 4: Run and verify PASS** — `view sources` AND full `appViews` HTTP describe (menu present/absent tests must still pass) → PASS.

---

### Task 3: Evolve `app-shell.css` (component polish)

**Files:**

- Modify: `public/css/app-shell.css`
- Test: visual (Task 5) + existing pins stay green

**Interfaces:**

- Consumes: tokens from Task 1, markup from Task 2.
- Produces (use `var(--…)` everywhere): icon alignment in sidebar (`.app-sidebar a .fa { width: 1.1em; margin-right: .55rem }`), `.app-sidebar a.active` (primary-tinted background + left accent), `.empty-state` styles (centered muted text, padding; hidden by default; shown via `.table-wrap:has(tbody:empty) .empty-state { display:block }` — with `.empty-state{display:none}` default), button shadow + hover translateY(-1px), card hover refinement, table row focus/hover already present → keep, `.view-toolbar` focus rings via tokens, title hierarchy (`h1` letter-spacing), dialog polish (header spacing), pagination disabled look for Anterior on page 1 is JS-driven — skip.

- [ ] **Step 1: Implement** — the list above, all through tokens; no selector that doesn't exist in markup (Task 2's classes are the contract).
- [ ] **Step 2: Verify** — `npm run lint` (unaffected) + quick browser load of `/app/usuarios` renders without console errors; full screenshots deferred to Task 5. Bump `CACHE_NAME` (`-v6` → `-v7`).

---

### Task 4: Login restyle + branding

**Files:**

- Modify: `src/views/main.ejs`, `public/css/estiloLogin.css`, `public/manifest.json`
- Test: `src/__tests__/appViews.test.js` (pins), existing `auth.routes` behavioral test must stay green

**Interfaces:**

- Consumes: tokens.
- Produces:
  - `main.ejs`: split layout — left `<aside>` dark `#0f172a` with OC logo badge + claim "Órdenes de Compra"; right panel light with the SAME form: ids `form-login`, `email`, `password`, `btn-submit`, `login-error`, same inline module script **with `nonce` attr and identical JS body** (pins: `<script type="module" nonce=` and `window.location.href = '/app'`); `<title>` and meta description → "Órdenes de Compra".
  - `estiloLogin.css`: full rewrite using tokens — split grid (55/45 or similar), stacked <768px, styled inputs/button (accent `#0d6efd`), keep class names the form markup uses (builder names them).
  - `manifest.json`: `name`, `short_name` → "Órdenes de Compra"; description updated.

- [ ] **Step 1: Failing tests** — add:

```js
it('login and manifest are branded Órdenes de Compra', () => {
  expect(read('src/views/main.ejs')).toContain('Órdenes de Compra')
  expect(read('public/manifest.json')).toContain('Órdenes de Compra')
  expect(read('public/manifest.json')).not.toContain('Reporte Cosecha')
})
```

(Existing nonce/redirect pins protect the script — they run in the same file.)

- [ ] **Step 2: Run and verify FAIL** → FAIL.

- [ ] **Step 3: Implement** — markup split, CSS rewrite, manifest strings. Do NOT alter the inline script body (only wrap markup around it). Bump `CACHE_NAME` (`-v7` → `-v8`).

- [ ] **Step 4: Run and verify PASS** — `view sources` pins (all: nonce, redirect, cascade, paise2, tokens order, branding) + `src/modules/users/tests/auth.routes.test.js` (RUN_DB_TESTS=1) → PASS.

---

### Task 5: Visual verification + full suite

- [ ] **Step 1: Screenshots** (chrome-devtools, token session or logged-in):
  - `/app` — sidebar icons, active "Inicio" state, cards.
  - `/app/usuarios` — toolbar, table, **active menu item highlighted**, no empty state (admin row exists).
  - `/app/usuarios` with search `zzz-no-existe` — **empty state visible**.
  - `/app/roles`, `/app/permisos` — consistency.
  - `/` login — split layout, branded panel, form styled; submit with wrong password → toast still works (handler alive).
  - `/app/usuarios` dialog open — styled with tokens.
  - 375×667 on `/app` and `/` — stacked, no overlap.
- [ ] **Step 2: Console/network** — zero errors/404s; `tokens.css` and font-awesome CSS → 200.
- [ ] **Step 3: Full verification**

```bash
npm test
cross-env RUN_DB_TESTS=1 node --experimental-vm-modules node_modules/jest/bin/jest.js --runInBand --forceExit
npm run lint
npm run format:check
```

Expected: all suites green (81+ tests), lint/format clean.

- [ ] **Step 4: Ledger** — completion lines + rulings to `.superpowers/sdd/2026-12-08-professional-front/progress.md`.

---

## Self-Review Notes

- Spec coverage: tokens (T1), iconos+highlight+empty states (T2+T3), login split+branding (T4), acceptance screenshots+suite (T5). Non-goals respected (no view JS, no deps, no style.css/jQuery, no dark-mode toggle). Anti-goals: pins preserved (T4 gate includes them), tokens used instead of hardcoded colors, legacy CSS untouched.
- Type consistency: `current` local name consistent between `viewRoutes.js` and `sidebar.ejs`; `.table-wrap`/`.empty-state` class names identical across views and CSS; token names identical between `tokens.css` and consumers.
- Review Focus: each line has its pin (T1 cascade/tokens order, T2 menu tests + `<tbody></tbody>`, T4 branding + nonce/redirect + auth.routes behavioral, T5 empty-state screenshot with real zero-result search).
- Proportion: CSS/markup deliverable left to builder within stated requirements; pins are short content assertions; no code bodies beyond exact values already in Global Constraints.
