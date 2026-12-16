# Views Minors Fix Plan

> **For agentic workers:** REQUIRED SUB-SKILL: Use superpowers:subagent-driven-development (recommended) or superpowers:executing-plans to implement this plan task-by-task. Steps use checkbox (`- [ ]`) syntax for tracking.

**Goal:** Close the 8 deferred minors from the views review (client JS fixes, EJS robustness, tooling globs, behavioral coverage).

**Architecture:** Targeted fixes in existing files; no new modules except none. Testing follows the established pattern: content pins for browser JS (no DOM harness in Jest), behavioral HTTP tests where server rendering is involved.

**Tech Stack:** Same as views plan — vanilla JS, EJS, Jest 29.

**Spec:** `docs/superpowers/specs/2026-12-08-views-design.md` (deferred-minors list lives in `.superpowers/sdd/2026-12-08-views/progress.md`)

## Global Constraints

- Style: no semicolons, single quotes, print width 100, `npm run lint`, `npm run format:check`.
- No git repository; no commit steps. Verification commands are checkpoints.
- DB tests require `RUN_DB_TESTS=1`.
- Client JS stays in `public/js/`; no new dependencies; no raw `fetch` in views (only `apiFetch`).
- Do NOT add lint/format globs for all of `public/js/` — template scripts (`app.js`, `chart.js`, …) stay untouched; only the four app files are added explicitly.

## Review Focus

- **api.js must not let callers continue after auth redirect** → pinned in Task 1: content matches `location.href = '/'` followed by `throw`.
- **Modal listeners must not accumulate** → pinned in Task 2: `fillCatalogo` source contains no `addEventListener`.
- **Pagination must clamp** → pinned in Task 2: all three JS files contain `state.total`.
- **View renders without `viewPermisos`** → pinned in Task 3 (behavioral): `res.render('app/landing', { usuario: null })` with no `viewPermisos` → 200, not 500.
- **Behavioral session/password coverage** → pinned in Task 5: expired `access_token` on `/app` → 401; every row of `GET /api/usuarios` lacks `password`.

---

### Task 1: `api.js` throws after auth redirect

**Files:**

- Modify: `public/js/api.js`
- Test: `src/__tests__/appViews.test.js` (`view sources` describe)

**Interfaces:**

- Produces: `apiFetch` rejects with `Error('Sesión expirada')` after setting `window.location.href = '/'` on 401/403 (callers' catch runs; page unloads).

- [ ] **Step 1: Failing test** — add to `view sources`:

```js
it('api.js stops callers after auth redirect', () => {
  const api = read('public/js/api.js')
  expect(api).toMatch(/location\.href = '\/'[\s\S]{0,80}throw/)
})
```

- [ ] **Step 2: Run and verify FAIL** — `cross-env RUN_DB_TESTS=1 node --experimental-vm-modules node_modules/jest/bin/jest.js --runInBand --forceExit src/__tests__/appViews.test.js` → FAIL (no throw after redirect).

- [ ] **Step 3: Implement** — in the `if (response.status === 401 || response.status === 403)` branch of `api.js`, after `window.location.href = '/'`, add `throw new Error('Sesión expirada')`.

- [ ] **Step 4: Run and verify PASS** → PASS; `npm run lint && npm run format`.

---

### Task 2: Client JS fixes (listener, pagination ×3, inactive rol)

**Files:**

- Modify: `public/js/permisos.js`, `public/js/usuarios.js`, `public/js/roles.js`
- Test: `src/__tests__/appViews.test.js` (`view sources` describe)

**Interfaces:**

- Produces: `fillCatalogo` never binds listeners; every list view keeps `state.total` and gates "Siguiente" with `state.page * state.limit < state.total`; role select always contains the edited user's current rol (inactive shown with `(inactivo)` suffix).

- [ ] **Step 1: Failing tests** — add:

```js
it('permisos modal does not rebind listeners', () => {
  const src = read('public/js/permisos.js')
  const fill = src.slice(src.indexOf('const fillCatalogo'), src.indexOf('const openCreate'))
  expect(fill).not.toContain('addEventListener')
})

it('pagination clamps to total in every view', () => {
  for (const file of ['usuarios', 'roles', 'permisos']) {
    expect(read(`public/js/${file}.js`)).toContain('state.total')
  }
})

it('role select keeps inactive roles for editing', () => {
  const src = read('public/js/usuarios.js')
  expect(src).not.toContain('.filter((rol) => rol.activo)')
  expect(src).toContain('(inactivo)')
})
```

- [ ] **Step 2: Run and verify FAIL** → FAIL (3 tests).

- [ ] **Step 3: Implement**
  - `permisos.js`: move the `#permiso-acciones` delegated click listener out of `fillCatalogo` to module init (container element persists across `innerHTML` wipes; handler logic unchanged). `fillCatalogo` only builds DOM.
  - All three JS files: add `state.total`, set `state.total = data.total` in `load()`, and in the "Siguiente" handler only advance when `state.page * state.limit < state.total`.
  - `usuarios.js` `fillSelects`: drop `.filter((rol) => rol.activo)`; render all roles, appending ` (inactivo)` to `nombre` when `!rol.activo`.

- [ ] **Step 4: Run and verify PASS** → PASS; lint/format.

---

### Task 3: EJS guards for missing `viewPermisos`

**Files:**

- Modify: `src/views/partials/sidebar.ejs`, `src/views/app/landing.ejs`
- Test: `src/__tests__/appViews.test.js` (`app views HTTP` describe)

**Interfaces:**

- Consumes: existing `registerViewRoutes` test app.
- Produces: landing renders (200) when `viewPermisos` is omitted from render locals.

- [ ] **Step 1: Failing behavioral test** — inside the HTTP test (same app/server), add before the final `finally`:

```js
const bareApp = express()
bareApp.set('views', paths.views)
bareApp.set('view engine', 'ejs')
bareApp.get('/bare', (_req, res) => res.render('app/landing', { usuario: null }))
const bareServer = bareApp.listen(0)
try {
  const bareRes = await fetch(`http://127.0.0.1:${bareServer.address().port}/bare`)
  expect(bareRes.status).toBe(200)
} finally {
  bareServer.close()
}
```

(Or a second `it` with its own mini app — builder's choice; must render `app/landing` without `viewPermisos`.)

- [ ] **Step 2: Run and verify FAIL** → FAIL (500 — `viewPermisos.includes` TypeError).

- [ ] **Step 3: Implement** — in `sidebar.ejs` and `landing.ejs`, replace every `viewPermisos.includes(` with `(viewPermisos || []).includes(`.

- [ ] **Step 4: Run and verify PASS** → PASS; lint/format.

---

### Task 4: Lint/format globs for app client JS

**Files:**

- Modify: `package.json` (scripts only)

**Interfaces:**

- Produces: `npm run lint`, `npm run format`, `npm run format:check` cover `public/js/api.js`, `public/js/usuarios.js`, `public/js/roles.js`, `public/js/permisos.js` — and nothing else under `public/js/`.

- [ ] **Step 1: Implement** (config change — no RED possible; TDD exception for configuration):
  - `"lint": "oxlint src public/js/api.js public/js/usuarios.js public/js/roles.js public/js/permisos.js"`
  - Append the same four explicit paths to the `format` and `format:check` globs.

- [ ] **Step 2: Verify** — `npm run lint` → clean; `npm run format:check` → clean and reports more files checked than before (169 → 173); `npm run format` → success. If any of the four files fails lint/format, fix the file (style only), never widen the glob.

---

### Task 5: Behavioral coverage (expired session, password absence)

**Files:**

- Test: `src/__tests__/appViews.test.js`, `src/modules/users/tests/users.http.test.js`

**Interfaces:**

- Consumes: `jose` `SignJWT` (already a dependency), `SECRET_JWT_KEY` from test env.

- [ ] **Step 1: Write tests** (expected to pass against existing code — regression guards; if either fails, fix the production code, not the test):

In `appViews.test.js` (HTTP describe): sign an expired token and expect the view to reject it:

```js
import { SignJWT } from 'jose'

const expired = await new SignJWT({ id: 999999, usuario: 'expired', rol: 'admin', rol_id: 1 })
  .setProtectedHeader({ alg: 'HS256' })
  .setExpirationTime('-1m')
  .sign(new TextEncoder().encode(process.env.SECRET_JWT_KEY))
const expiredRes = await fetch(`${base}/app`, {
  headers: { Cookie: `access_token=${expired}` },
  redirect: 'manual'
})
expect(expiredRes.status).toBe(401)
```

In `users.http.test.js`, after the `usuarios` list assertion:

```js
const listBody = await usuarios.json()
for (const row of listBody.data) {
  expect(row).not.toHaveProperty('password')
}
```

- [ ] **Step 2: Run and verify** — `cross-env RUN_DB_TESTS=1 node --experimental-vm-modules node_modules/jest/bin/jest.js --runInBand --forceExit src/__tests__/appViews.test.js src/modules/users/tests/users.http.test.js` → PASS (guards on existing behavior).

---

### Task 6: Full verification

- [ ] **Step 1: Run**

```bash
npm test
cross-env RUN_DB_TESTS=1 node --experimental-vm-modules node_modules/jest/bin/jest.js --runInBand --forceExit
npm run lint
npm run format
npm run format:check
```

Expected: all suites green (71 tests + the new ones), lint/format clean.

- [ ] **Step 2: Ledger** — append completion lines and any rulings to `.superpowers/sdd/2026-12-08-views/progress.md`.

---

## Self-Review Notes

- Coverage: minors 1→Task 1, 2/3/4→Task 2, 5→Task 3, 6→already done (no task), 7→Task 4, 8→Task 5; Task 6 closes.
- Type consistency: no cross-task interfaces beyond `apiFetch`/`viewPermisos` already defined.
- Proportion: content pins are the established test pattern for browser JS in this codebase (no DOM harness); Task 3 and 5 are behavioral where the server is involved.
- Config Task 4 uses the TDD skill's stated exception for configuration files; verification is the commands themselves.
