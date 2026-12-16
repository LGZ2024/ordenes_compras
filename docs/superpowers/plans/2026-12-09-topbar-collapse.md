# Topbar + Sidebar Collapsible Implementation Plan

> **For agentic workers:** REQUIRED SUB-SKILL: Use superpowers:subagent-driven-development (recommended) or superpowers:executing-plans to implement this plan task-by-task. Steps use checkbox (`- [ ]`) syntax for tracking.

**Goal:** Add the global topbar (logo, username, logout) and a persistent collapsible sidebar to the `/app` views, per the approved short design.

**Architecture:** New `partials/topbar.ejs` included by the four app views above `.app-shell`; new `public/js/shell.js` (collapse toggle with localStorage persistence + logout via `apiFetch`) linked from `partials/bottom-scripts.ejs`; CSS added to `app-shell.css` using tokens. No view-JS changes beyond the new file; login untouched.

**Tech Stack:** EJS partials, plain CSS/JS, Jest content pins + one behavioral HTTP test, browser screenshots.

**Spec:** `docs/superpowers/specs/2026-12-09-topbar-collapse-design.md`

## Global Constraints

- No semicolons in JS; `npm run lint` / `npm run format:check` green â€” **this plan ADDS `public/js/shell.js` to those globs** (same explicit-file pattern as the other four app JS files).
- Existing pins must stay green: `head.ejs` cascade (tokens â†’ app-shell last), `main.ejs` nonce + `/app` redirect, `app.css` no `paise2`, sidebar icons/`current`, empty-state markup, branding.
- Logout must go through `apiFetch` (CSRF header + credentials); no raw `fetch`, no inline scripts (CSP â€” `shell.js` is external).
- Topbar shows `usuario.usuario` from the render local; never `password`.
- Collapse behavior desktop-only in CSS (`max-width:768px` keeps horizontal strip, hides toggle).
- Every `public/` change â†’ bump `CACHE_NAME` in `service-worker.js`.
- DB tests require `RUN_DB_TESTS=1`.

## Review Focus

- **Logout actually clears the session** â†’ pinned in Task 3 (behavioral): `POST /api/usuarios/logout` returns200 and `set-cookie` expires `access_token`; a subsequent `GET /api/usuarios/me` with that cookie â†’401/403.
- **Collapse persists across reloads** â†’ pinned in Task 2 content (`localStorage` key in `shell.js`) + Task 4 screenshot after reload with collapsed state.
- **Topbar must not leak `password`** â†’ Task 1 pin: `topbar.ejs` has no `password` string; renders only `usuario.usuario`.
- **Login unaffected** â†’ `bottom-scripts.ejs` is NOT included by `main.ejs` â†’ `shell.js` never loads on login; Task 4 screenshot of `/` confirms no topbar/no console errors.
- **Toggle hidden on mobile** â†’ Task 4 screenshot/metrics at375px.

---

### Task 1: Topbar partial + includes + CSS

**Files:**

- Create: `src/views/partials/topbar.ejs`
- Modify: `src/views/app/{landing,usuarios,roles,permisos}.ejs` (one include line each, before `.app-shell`), `public/css/app-shell.css`
- Test: `src/__tests__/appViews.test.js` (`view sources` describe)

**Interfaces:**

- Consumes: render local `usuario` (already passed by `viewRoutes.js`), `/images/logo.svg`, tokens.
- Produces: markup contract for Task 2 — `<header class="app-topbar">` containing `.topbar-brand` (img.logo + span), `.topbar-user` (span with username) and `<button id="btn-logout" type="button">Cerrar sesión</button>`.

- [x] **Step 1: Failing test** â€” add:

```js
it('topbar shows brand, user and logout without secrets', () => {
  const topbar = read('src/views/partials/topbar.ejs')
  expect(topbar).toContain('logo.svg')
  expect(topbar).toContain('btn-logout')
  expect(topbar).toContain('usuario.usuario')
  expect(topbar).not.toContain('password')
  for (const view of ['landing', 'usuarios', 'roles', 'permisos']) {
    expect(read(`src/views/app/${view}.ejs`)).toContain("include('../partials/topbar')")
  }
})
```

- [x] **Step 2: Run and verify FAIL** â€” `cross-env RUN_DB_TESTS=1 node --experimental-vm-modules node_modules/jest/bin/jest.js --runInBand --forceExit src/__tests__/appViews.test.js` â†’ FAIL.

- [x] **Step 3: Implement** â€” partial (guarded: `<%= locals.usuario && usuario.usuario ? usuario.usuario : '' %>`), include line in4 views, CSS `.app-topbar` (flex, `var(--sidebar)` bg, sticky top, height ~56px, brand left, user+button right, button styled like ghost/outline on dark), `.app-shell` unchanged structurally (topbar sits above it: views do `<header>` then `<div class="app-shell">`). Bump `CACHE_NAME` â†’ `ordenes-compra-v10`.

- [x] **Step 4: Run and verify PASS** â†’ PASS; `npm run lint`.

---

### Task 2: `shell.js` (collapse + logout) + collapse CSS + globs

**Files:**

- Create: `public/js/shell.js`
- Modify: `src/views/partials/bottom-scripts.ejs` (add script tag), `public/css/app-shell.css`, `package.json` (add `public/js/shell.js` to lint/format/format:check)
- Test: `src/__tests__/appViews.test.js`

**Interfaces:**

- Consumes: `window.apiFetch`, `#btn-logout` (Task1), toggle button markup in `sidebar.ejs` (`#btn-collapse` â€” add it in this task), `.app-shell` class.
- Produces: `shell.js` â€” on load: read `localStorage['sidebar-collapsed'] === '1'` â†’ toggle `.collapsed` on `.app-shell`; `#btn-collapse` click toggles + persists; `#btn-logout` click â†’ `apiFetch('/api/usuarios/logout', { method: 'POST' })` â†’ `window.location.href = '/'`. CSS: `.app-shell.collapsed .app-sidebar` (flex-basis64px, labels hidden, icons centered), `#btn-collapse` button style, `.app-sidebar` label span wrapper (markup: `<span class="nav-label">â€¦</span>` inside links so labels can hide independently of icons), mobile media query hides `#btn-collapse`.

- [x] **Step 1: Failing test**:

```js
it('shell.js wires collapse persistence and logout', () => {
  const shell = read('public/js/shell.js')
  expect(shell).toContain('sidebar-collapsed')
  expect(shell).toContain('/api/usuarios/logout')
  expect(shell).toContain('location.href')
  expect(read('src/views/partials/bottom-scripts.ejs')).toContain('/js/shell.js')
  expect(read('src/views/partials/sidebar.ejs')).toContain('btn-collapse')
  const pkg = read('package.json')
  expect(pkg).toContain('public/js/shell.js')
})
```

- [x] **Step 2: Run and verify FAIL** â†’ FAIL.

- [x] **Step 3: Implement** as specified (sidebar links gain `<span class="nav-label">` around text; toggle button before `<ul>`; CSS per Global Constraints; package.json globs gain the fifth explicit JS file).

- [x] **Step 4: Run and verify PASS** â€” pins + `npm run lint` + `npm run format:check` (now covering shell.js) â†’ PASS.

---

### Task 3: Behavioral logout test

**Files:**

- Test: `src/__tests__/appViews.test.js` (`app views HTTP` describe)

- [x] **Step 1: Failing test** â€” inside the existing HTTP test app (authRouter already mounted), after the admin login block:

```js
const logoutRes = await fetch(`${base}/api/usuarios/logout`, {
  method: 'POST',
  headers: authHeaders
})
expect(logoutRes.status).toBe(200)
expect(logoutRes.headers.get('set-cookie')).toContain('access_token=;')
const meAfter = await fetch(`${base}/api/usuarios/me`, {
  headers: { Cookie: `csrf_token=${csrf}` }
})
expect([401, 403]).toContain(meAfter.status)
```

(Adjust: logout is stateless â€” cookie clear only; me without access_token â†’403 per `authenticate`. If existing sessionHeaders reuse confuses assertions, use a fresh cookie string.)

- [x] **Step 2: Run and verify FAIL** â€” likely RED if written beforeâ€¦ logout endpoint already exists and works â†’ **this test may pass immediately**; it is a regression guard (like Task 5 of previous plan). If it passes, record as coverage; if it fails, fix production code, not the test.

- [x] **Step 3: Run and verify PASS** â†’ PASS with full `appViews` suite.

---

### Task 4: Verification (screenshots + full suite)

- [x] **Step 1: Browser checks** (chrome-devtools; login session or signed token):
  - `/app` — topbar visible (logo, "Órdenes de Compra", `admin`, Cerrar sesión).
  - Click `#btn-collapse` â†’ sidebar64px, labels hidden, icons centered; **reload â†’ state persists**.
  - Click again â†’ expands.
  - `/app/usuarios` â€” topbar + active menu intact.
  - **Logout click â†’ redirected to `/`** (login page).
    -375px â€” topbar stacks/compacts, `#btn-collapse` hidden, no overlap.
  - `/` login â€” no topbar, no `shell.js` request, console clean.
- [x] **Step 2: Full verification**

```bash
npm test
cross-env RUN_DB_TESTS=1 node --experimental-vm-modules node_modules/jest/bin/jest.js --runInBand --forceExit
npm run lint
npm run format:check
```

Expected: all green (85+ tests), lint/format cover shell.js.

- [x] **Step 3: Ledger** â€” completions + rulings â†’ `.superpowers/sdd/2026-12-09-topbar-collapse/progress.md`.

---

## Self-Review Notes

- Spec coverage: topbar (T1), collapse+logout+persistence (T2), logout behavior (T3), acceptance screenshots (T4). Non-goals untouched (login/error pages get no topbar â€” they don't include the partial or `bottom-scripts`).
- Type consistency: `btn-logout`/`btn-collapse`/`sidebar-collapsed`/`nav-label`/`app-topbar`/`collapsed` identical across markup, CSS, JS, pins.
- Review Focus pins map: logout behavior â†’ T3; persistence â†’ T2 pin + T4 screenshot; no password â†’ T1 pin; login untouched â†’ T4; mobile toggle â†’ T4.
- Proportion: JS/CSS bodies left to builder; pins short; one behavioral test.
