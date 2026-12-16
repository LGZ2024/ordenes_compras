# Users Module Implementation Plan

> **For agentic workers:** REQUIRED SUB-SKILL: Use superpowers:subagent-driven-development (recommended) or superpowers:executing-plans to implement this plan task-by-task. Steps use checkbox (`- [ ]`) syntax for tracking.

**Goal:** Build the backend users/RBAC module with migrations, seeders, login, user CRUD, role/permission management, and company assignments.

**Architecture:** Add a Sequelize/Umzug migration for the nine users/RBAC tables, an idempotent seeder, model associations, shared auth/permission middleware, and two backend modules: `src/modules/users` and `src/modules/roles`. Controllers are thin; services own transactions and Sequelize access; Zod validates request bodies.

**Tech Stack:** Node 21.6+, ESM, Express 5, Sequelize 6, MariaDB 10.4, Umzug 3, Zod 4, bcryptjs, jose, Jest 29.

**Spec:** `docs/superpowers/specs/2026-12-08-users-module-design.md`

## Global Constraints

- Node `>=21.6.2`, ESM only in `src/`; migration files are `.cjs` because `scripts/verify-db.mjs` loads `.cjs`.
- Style: no semicolons, single quotes, print width 100, `npm run lint`, `npm run format:check`.
- API prefix `/api`; JSON responses use `success`, `created`, `updated`, `removed`, `paginated` from `src/shared/utils/response.js`.
- Validate request bodies with Zod and the existing `validateSchema` middleware.
- Never return `password`; never log passwords or tokens.
- Use `CustomError` subclasses for expected failures; the global `errorHandler` formats them.
- Use transactions for multi-row writes: user-company sync, role-permission sync, permission-action sync.
- `DELETE /api/usuarios/:id` and `DELETE /api/roles/:id` are deactivations. `DELETE /api/permisos/:id` is a real delete only when unassigned.
- No git repository exists; do not add commit steps. Use the listed verification commands as checkpoints.
- DB tests run against the real `ordenes_compra` database and must be skipped unless `RUN_DB_TESTS=1`.
- Seed admin credentials come only from `SEED_ADMIN_*` environment variables. No default password.

## Review Focus

- A JWT issued before user/role deactivation must stop working on protected endpoints.
- Duplicate `usuario`, `correo`, role name, or permission name must return 409, not 500.
- Invalid IDs in company, role-permission, or permission-action sync must roll back and keep prior assignments.
- Login without a valid CSRF cookie/header pair must return 403.
- No user-facing response or log may contain `password` or the JWT.

---

### Task 1: Migration for users/RBAC tables

**Files:**

- Create: `src/db/migrations/20261208000000-create-users-rbac.cjs`
- Test: `src/__tests__/usersMigrations.test.js`
- Modify: `src/__tests__/setup-env.cjs`
- Modify: `package.json` scripts

**Interfaces:**

- Consumes: existing `scripts/verify-db.mjs` Umzug loader and `src/db/schema/ordenes_compras.sql`.
- Produces: migration `up(queryInterface)` / `down(queryInterface)`; npm script `db:migrate`.

- [ ] **Step 1: Write the failing schema test**

```js
import { describe, expect, it } from '@jest/globals'
import sequelize from '../db/db.js'

const describeDb = process.env.RUN_DB_TESTS === '1' ? describe : describe.skip

describeDb('users/RBAC migrations', () => {
  it('creates the nine module tables', async () => {
    const tables = await sequelize.getQueryInterface().showAllTables()
    expect(tables).toEqual(
      expect.arrayContaining([
        'empresas',
        'roles',
        'usuarios',
        'usuario_empresas',
        'modulos',
        'permisos',
        'acciones',
        'rol_permisos',
        'permiso_acciones'
      ])
    )
  })

  it('keeps the user and empresa unique indexes', async () => {
    const [userIndexes] = await sequelize.query(
      "SHOW INDEX FROM usuarios WHERE Key_name IN ('usuario', 'correo')"
    )
    const [empresaIndexes] = await sequelize.query(
      "SHOW INDEX FROM empresas WHERE Key_name = 'uq_empresas_rfc'"
    )
    expect(userIndexes.map((row) => row.Key_name)).toEqual(
      expect.arrayContaining(['usuario', 'correo'])
    )
    expect(empresaIndexes).toHaveLength(1)
  })
})
```

- [ ] **Step 2: Run the test and verify it fails**

Run:
`cross-env RUN_DB_TESTS=1 node --experimental-vm-modules node_modules/jest/bin/jest.js --runInBand --forceExit src/__tests__/usersMigrations.test.js`

Expected: FAIL because `usuarios` or another table is missing.

- [ ] **Step 3: Load `.env` in Jest setup and add the migrate script**

`src/__tests__/setup-env.cjs`:

```js
require('dotenv').config()
process.env.NODE_ENV = 'test'
process.env.SECRET_JWT_KEY = 'test-secret-only-for-jest-and-long-enough'
```

`package.json` scripts, next to `verify:db`:

```json
"db:migrate": "cross-env NODE_ENV=development node scripts/verify-db.mjs"
```

- [ ] **Step 4: Create the migration**

Create `20261208000000-create-users-rbac.cjs` with CommonJS `up(queryInterface)` and `down(queryInterface)`. Use `queryInterface.createTable` in this order:

1. `empresas`: `id` PK autoincrement, `nombre` string(150) not null, `razon_social` string(200), `rfc` string(20), `activo` boolean default true, `created_at` date, `updated_at` date; unique index named `uq_empresas_rfc` on `rfc`.
2. `roles`: `id` PK, `nombre` string(100) not null unique, `descripcion` text, `activo` boolean default true, timestamps.
3. `usuarios`: `id` PK, `nombre_completo` string(150) not null, `correo` string(150) unique, `departamento` string(100), `rol_id` integer not null referencing `roles.id`, `usuario` string(50) not null unique, `password` string(255) not null, `activo` boolean default true, timestamps.
4. `usuario_empresas`: composite PK `usuario_id`, `empresa_id`; FKs to `usuarios.id` and `empresas.id`, both `onDelete: 'CASCADE'`.
5. `modulos`: `id` PK, `nombre` string(100) not null unique, `descripcion` text, `activo` boolean default true, timestamps.
6. `permisos`: `id` PK, `nombre` string(100) not null unique, `descripcion` text, timestamps.
7. `acciones`: `id` PK, `nombre` string(30) not null unique.
8. `rol_permisos`: composite PK `rol_id`, `permiso_id`; FKs to `roles.id` and `permisos.id`, both cascade.
9. `permiso_acciones`: composite PK `permiso_id`, `modulo_id`, `accion_id`; FKs to `permisos.id`, `modulos.id`, `acciones.id`, all cascade.

`down` drops tables in reverse order. Use the exact columns and constraints from `src/db/schema/ordenes_compras.sql:18-119`; do not add audit columns.

- [ ] **Step 5: Run migration and schema test**

Run:
`npm run db:migrate`
`cross-env RUN_DB_TESTS=1 node --experimental-vm-modules node_modules/jest/bin/jest.js --runInBand --forceExit src/__tests__/usersMigrations.test.js`

Expected: migration executes once; both tests PASS. Running `npm run db:migrate` again prints no pending migrations.

- [ ] **Step 6: Format checkpoint**

Run: `npm run format`
Expected: success.

---

### Task 2: Idempotent seeders

**Files:**

- Create: `scripts/seed-db.mjs`
- Create: `src/db/seeders/20261208000000-users-rbac.mjs`
- Test: `src/modules/users/tests/seeders.test.js`
- Modify: `package.json` scripts

**Interfaces:**

- Consumes: models `Rol`, `Permiso`, `Modulo`, `Accion`, `RolPermiso`, `PermisoAccion`, `Usuario`, `Empresa`.
- Produces: `up({ context })` in the seeder; `db:seed` npm script; Umzug storage table `SequelizeMetaSeeders`.

- [ ] **Step 1: Write the failing idempotence test**

```js
import { afterAll, describe, expect, it } from '@jest/globals'
import sequelize from '../../../db/db.js'
import { Rol } from '../../../models/roles.js'
import { Permiso } from '../../../models/permisos.js'
import { RolPermiso } from '../../../models/rol_permisos.js'

const describeDb = process.env.RUN_DB_TESTS === '1' ? describe : describe.skip

describeDb('users/RBAC seeder', () => {
  it('seeds roles, permissions, and admin links without duplicating', async () => {
    const { up } = await import('../../../db/seeders/20261208000000-users-rbac.mjs')
    const context = sequelize.getQueryInterface()

    await up({ context })
    const firstRoles = await Rol.count()
    const firstPermisos = await Permiso.count()
    await up({ context })

    const admin = await Rol.findOne({ where: { nombre: 'admin' } })
    expect(await Rol.count()).toBe(firstRoles)
    expect(await Permiso.count()).toBe(firstPermisos)
    expect(await RolPermiso.count({ where: { rol_id: admin.id } })).toBe(3)
  })
})
```

- [ ] **Step 2: Run the test and verify it fails**

Run:
`cross-env RUN_DB_TESTS=1 node --experimental-vm-modules node_modules/jest/bin/jest.js --runInBand --forceExit src/modules/users/tests/seeders.test.js`

Expected: FAIL because the seeder module and/or `db:seed` do not exist.

- [ ] **Step 3: Add the seeder runner and npm script**

Create `scripts/seed-db.mjs` modeled on `scripts/verify-db.mjs`, with `glob` for `src/db/seeders/*.mjs` and dynamic import:

```js
const resolveSeeder = async ({ name, path, context }) => {
  const module = await import(pathToFileURL(path).href)
  return {
    name,
    up: async () => module.up({ context }),
    down: module.down ? async () => module.down({ context }) : undefined
  }
}
```

Use `new SequelizeStorage({ sequelize, tableName: 'SequelizeMetaSeeders' })`. Add:

```json
"db:seed": "cross-env NODE_ENV=development node scripts/seed-db.mjs"
```

- [ ] **Step 4: Implement the seeder**

`20261208000000-users-rbac.mjs` exports `async function up({ context })` and uses `findOrCreate` for every row:

- Roles: `admin`, `compras`, `almacen`, `finanzas`.
- Modules: `usuarios`, `roles`, `permisos`.
- Actions: `leer`, `crear`, `actualizar`, `eliminar`, `gestionar`.
- Permissions: `usuarios:gestionar` (module `usuarios`), `roles:gestionar`, `permisos:gestionar`, each linked to action `gestionar` in `permiso_acciones`.
- Grant the three permissions to `admin` in `rol_permisos`.
- If `SEED_EMPRESA_NOMBRE` is set, `findOrCreate` that `Empresa`.
- If `SEED_ADMIN_PASSWORD` is set, `findOrCreate` the admin user with `usuario = SEED_ADMIN_USER || 'admin'`, `correo = SEED_ADMIN_EMAIL || null`, `nombre_completo = SEED_ADMIN_NAME || 'Administrador'`, role `admin`. Assign the admin user to the seeded empresa if it exists.
- If `SEED_ADMIN_PASSWORD` is missing, log a warning and skip the admin user.

- [ ] **Step 5: Run the seeder twice and the test**

Run:
`npm run db:seed`
`npm run db:seed`
`cross-env RUN_DB_TESTS=1 node --experimental-vm-modules node_modules/jest/bin/jest.js --runInBand --forceExit src/modules/users/tests/seeders.test.js`

Expected: second seed prints no pending seeders; test PASS.

- [ ] **Step 6: Format checkpoint**

Run: `npm run format`
Expected: success.

---

### Task 3: Model associations

**Files:**

- Modify: `src/config/modelAssociations.js`
- Test: `src/modules/users/tests/associations.test.js`

**Interfaces:**

- Consumes: existing models in `src/models/`.
- Produces: aliases `rol`, `usuarios`, `empresas`, `permisos`, `roles`, `permisoAcciones`, `permiso`, `modulo`, `accion`.

- [ ] **Step 1: Write the failing association test**

```js
import { describe, expect, it } from '@jest/globals'
import { setupAssociations } from '../../../config/modelAssociations.js'
import { Usuario } from '../../../models/usuarios.js'
import { Rol } from '../../../models/roles.js'
import { Permiso } from '../../../models/permisos.js'
import { Empresa } from '../../../models/empresas.js'
import { PermisoAccion } from '../../../models/permiso_acciones.js'

const describeDb = process.env.RUN_DB_TESTS === '1' ? describe : describe.skip

describeDb('users/RBAC associations', () => {
  it('defines the aliases used by the module', () => {
    setupAssociations()
    expect(Usuario.associations.rol).toBeDefined()
    expect(Usuario.associations.empresas).toBeDefined()
    expect(Rol.associations.usuarios).toBeDefined()
    expect(Rol.associations.permisos).toBeDefined()
    expect(Permiso.associations.roles).toBeDefined()
    expect(Permiso.associations.permisoAcciones).toBeDefined()
    expect(Empresa.associations.usuarios).toBeDefined()
    expect(PermisoAccion.associations.modulo).toBeDefined()
    expect(PermisoAccion.associations.accion).toBeDefined()
  })
})
```

- [ ] **Step 2: Run the test and verify it fails**

Run:
`cross-env RUN_DB_TESTS=1 node --experimental-vm-modules node_modules/jest/bin/jest.js --runInBand --forceExit src/modules/users/tests/associations.test.js`

Expected: FAIL with missing `permisos`, `empresas`, or `permisoAcciones` associations.

- [ ] **Step 3: Implement the associations**

Add imports for `Permiso`, `RolPermiso`, `Empresa`, `UsuarioEmpresa`, `Modulo`, `Accion`, `PermisoAccion` and define every relation listed in the spec. Use the exact aliases from the spec; use `through: { attributes: [] }` on the belongsToMany relations.

- [ ] **Step 4: Re-run the test**

Run:
`cross-env RUN_DB_TESTS=1 node --experimental-vm-modules node_modules/jest/bin/jest.js --runInBand --forceExit src/modules/users/tests/associations.test.js`

Expected: PASS.

---

### Task 4: Shared query helper, safe serializer, and Zod schemas

**Files:**

- Create: `src/shared/utils/listQuery.js`
- Create: `src/modules/users/utils/safeUsuario.js`
- Create: `src/modules/users/validation/common.schema.js`
- Create: `src/modules/users/validation/auth.schema.js`
- Create: `src/modules/users/validation/usuario.schema.js`
- Create: `src/modules/roles/validation/rol.schema.js`
- Create: `src/modules/roles/validation/permiso.schema.js`
- Test: `src/modules/users/tests/listQuery.test.js`
- Test: `src/modules/users/tests/safeUsuario.test.js`
- Test: `src/modules/users/tests/validators.test.js`

**Interfaces:**

- Produces:
  - `parseListQuery(query, { allowedFilters, allowedSorts, defaultSort }) -> { page, limit, offset, where, order }`
  - `safeUsuario(usuario) -> object | null`
  - `loginSchema`, `createUsuarioSchema`, `updateUsuarioSchema`, `setUsuarioEmpresasSchema`, `createRolSchema`, `updateRolSchema`, `setRolPermisosSchema`, `createPermisoSchema`, `updatePermisoSchema`, `setPermisoAccionesSchema`, `accionSchema`.

- [ ] **Step 1: Write failing helper and schema tests**

`listQuery.test.js` assertions:

```js
expect(
  parseListQuery(
    { page: '2', limit: '10', activo: 'false', hack: 'x' },
    {
      allowedFilters: ['activo'],
      allowedSorts: ['id']
    }
  ).where
).toEqual({ activo: 'false' })
expect(
  parseListQuery(
    { sort: '-usuario' },
    {
      allowedFilters: [],
      allowedSorts: ['usuario']
    }
  ).order
).toEqual([['usuario', 'DESC']])
expect(
  parseListQuery(
    { sort: 'password' },
    {
      allowedFilters: [],
      allowedSorts: ['id']
    }
  ).order
).toEqual([])
```

`safeUsuario.test.js` assertions:

```js
const safe = safeUsuario({
  id: 1,
  usuario: 'ana',
  password: 'hash',
  rol: { id: 2, nombre: 'admin', created_at: 'x' },
  empresas: [{ id: 3, nombre: 'Demo', rfc: 'X' }]
})
expect(safe.password).toBeUndefined()
expect(safe.rol).toEqual({ id: 2, nombre: 'admin' })
expect(safe.empresas).toEqual([{ id: 3, nombre: 'Demo' }])
```

`validators.test.js` assertions:

```js
expect(
  createUsuarioSchema.safeParse({
    nombre_completo: 'Ana Pérez',
    usuario: 'ana',
    password: 'short',
    rol_id: 1
  }).success
).toBe(false)

expect(
  createPermisoSchema.safeParse({
    nombre: 'usuarios:gestionar',
    acciones: [{ modulo_id: 1, accion_id: 5 }]
  }).success
).toBe(true)
```

- [ ] **Step 2: Run tests and verify they fail**

Run: `npm test -- src/modules/users/tests/listQuery.test.js src/modules/users/tests/safeUsuario.test.js src/modules/users/tests/validators.test.js`

Expected: FAIL because modules do not exist.

- [ ] **Step 3: Implement the helpers and schemas**

`parseListQuery`:

- `page = max(1, int(query.page) || 1)`, `limit = min(max(1, int(query.limit) || 50), 500)`.
- Build `where` only from `allowedFilters`; skip `undefined`, `null`, empty string.
- Build `order` only from `allowedSorts`; `-field` means DESC; otherwise `defaultSort` or `[['id', 'ASC']]`.
- Ignore all other query keys.

`safeUsuario`:

- Accept a Sequelize instance or plain object.
- Remove `password`.
- Reduce `rol` to `{ id, nombre }` when present.
- Reduce `empresas` to `{ id, nombre }` when present.
- Return `null` for `null`.

Schemas (Zod 4):

- `loginSchema`: `{ user: trimmed string 1..50, password: string 8..72 }`.
- `createUsuarioSchema`: `nombre_completo` 3..150, `correo` optional email max 150 or empty string transformed to null, `departamento` optional max 100, `rol_id` positive int, `usuario` 3..50 matching `/^[a-zA-Z0-9._-]+$/`, `password` 8..72, `activo` optional boolean, `empresa_ids` optional array of positive ints.
- `updateUsuarioSchema`: every create field optional except `rol_id` remains positive when present; password optional 8..72; refine to require at least one key.
- `setUsuarioEmpresasSchema`: `{ empresa_ids: array of positive ints }`.
- `createRolSchema`: `nombre` 3..100, `descripcion` optional max 1000, `activo` optional boolean.
- `updateRolSchema`: all optional; refine at least one key.
- `setRolPermisosSchema`: `{ permiso_ids: array of positive ints }`.
- `accionSchema`: `{ modulo_id: positive int, accion_id: positive int }`.
- `createPermisoSchema`: `nombre` 3..100 matching `/^[a-z][a-z0-9_-]*:[a-z][a-z0-9_-]*$/`, `descripcion` optional, `acciones` optional array of `accionSchema`.
- `updatePermisoSchema`: all optional; refine at least one key.
- `setPermisoAccionesSchema`: `{ acciones: array of accionSchema }`.

- [ ] **Step 4: Re-run tests**

Run: `npm test -- src/modules/users/tests/listQuery.test.js src/modules/users/tests/safeUsuario.test.js src/modules/users/tests/validators.test.js`

Expected: PASS.

---

### Task 5: Active-user and permission middleware

**Files:**

- Create: `src/shared/middleware/loadActiveUser.js`
- Create: `src/shared/middleware/requirePermission.js`
- Test: `src/modules/users/tests/permissions.middleware.test.js`

**Interfaces:**

- Consumes: `Usuario`, `Rol`, `Permiso`, `RolPermiso` models and associations.
- Produces:
  - `loadActiveUser(req, res, next)` sets `req.currentUser` and refreshes `req.userRole`.
  - `requirePermission(nombre) -> async (req, res, next)`.

- [ ] **Step 1: Write the failing middleware test**

```js
import { afterAll, describe, expect, it } from '@jest/globals'
import { loadActiveUser } from '../../../shared/middleware/loadActiveUser.js'
import { requirePermission } from '../../../shared/middleware/requirePermission.js'
import { Usuario } from '../../../models/usuarios.js'
import { Rol } from '../../../models/roles.js'
import { Permiso } from '../../../models/permisos.js'
import { RolPermiso } from '../../../models/rol_permisos.js'

const describeDb = process.env.RUN_DB_TESTS === '1' ? describe : describe.skip
const response = () => ({
  statusCode: 200,
  body: null,
  status(code) {
    this.statusCode = code
    return this
  },
  json(body) {
    this.body = body
    return this
  }
})

describeDb('permission middleware', () => {
  it('rejects inactive users and missing permissions', async () => {
    const rol = await Rol.create({ nombre: `admin-${Date.now()}` })
    const [permiso] = await Permiso.findOrCreate({
      where: { nombre: 'usuarios:gestionar' },
      defaults: { descripcion: 'Gestionar usuarios' }
    })
    await RolPermiso.findOrCreate({ where: { rol_id: rol.id, permiso_id: permiso.id } })
    const usuario = await Usuario.create({
      nombre_completo: 'Middleware Test',
      usuario: `mw-${Date.now()}`,
      password: 'Secret123!',
      rol_id: rol.id
    })

    const req = { user: { id: usuario.id }, userRole: 'stale' }
    let nextCalled = false
    await loadActiveUser(req, response(), () => {
      nextCalled = true
    })
    expect(nextCalled).toBe(true)
    expect(req.currentUser.id).toBe(usuario.id)
    expect(req.userRole).toBe(rol.nombre)

    const deniedRes = response()
    await usuario.update({ activo: false })
    await loadActiveUser({ user: { id: usuario.id } }, deniedRes, () => {})
    expect(deniedRes.statusCode).toBe(403)
  })
})
```

Add a second test for `requirePermission`: grant the permission, expect `next`; remove the link, expect 403.

- [ ] **Step 2: Run test and verify it fails**

Run:
`cross-env RUN_DB_TESTS=1 node --experimental-vm-modules node_modules/jest/bin/jest.js --runInBand --forceExit src/modules/users/tests/permissions.middleware.test.js`

Expected: FAIL because middleware files do not exist.

- [ ] **Step 3: Implement `loadActiveUser`**

```js
const usuario = await Usuario.findByPk(req.user.id, {
  include: [{ model: Rol, as: 'rol' }]
})
if (!usuario || !usuario.activo || !usuario.rol?.activo) {
  return res.status(403).json({ error: 'ACCESO_DENEGADO', message: 'Usuario inactivo' })
}
req.currentUser = usuario
req.userRole = usuario.rol.nombre
next()
```

If `req.user?.id` is missing, return 401 `AUTH_ERROR`. Pass unexpected errors to `next(error)`.

- [ ] **Step 4: Implement `requirePermission`**

```js
export function requirePermission(nombre) {
  return async (req, res, next) => {
    const permiso = await Permiso.findOne({
      where: { nombre },
      include: [
        {
          model: Rol,
          as: 'roles',
          where: { id: req.currentUser?.rol_id },
          through: { attributes: [] },
          required: true
        }
      ]
    })
    if (!permiso) {
      return res.status(403).json({ error: 'ACCESO_DENEGADO', message: 'Permiso insuficiente' })
    }
    next()
  }
}
```

If `req.currentUser` is missing, return 401. Pass unexpected errors to `next(error)`.

- [ ] **Step 5: Re-run the test**

Run:
`cross-env RUN_DB_TESTS=1 node --experimental-vm-modules node_modules/jest/bin/jest.js --runInBand --forceExit src/modules/users/tests/permissions.middleware.test.js`

Expected: PASS.

---

### Task 6: Login, logout, CSRF login screen, and router mount

**Files:**

- Create: `src/modules/users/services/auth.service.js`
- Create: `src/modules/users/controllers/auth.controller.js`
- Create: `src/modules/users/routes/auth.routes.js`
- Create: `src/modules/users/routes/index.js`
- Modify: `src/server/server.mjs`
- Modify: `src/views/main.ejs`
- Test: `src/modules/users/tests/auth.service.test.js`
- Test: `src/modules/users/tests/auth.routes.test.js`

**Interfaces:**

- Consumes: `loginSchema`, `safeUsuario`, `authenticate`, `loginLimiter`.
- Produces:
  - `login({ user, password }) -> { token, usuario, rolNombre }`.
  - `authController.login(req, res)`, `authController.logout(req, res)`.
  - `authRouter`; combined module router `usuariosModuleRouter`.

- [ ] **Step 1: Write the failing auth service test**

```js
import { afterAll, describe, expect, it } from '@jest/globals'
import { login } from '../services/auth.service.js'
import { Usuario } from '../../../models/usuarios.js'
import { Rol } from '../../../models/roles.js'

const describeDb = process.env.RUN_DB_TESTS === '1' ? describe : describe.skip

describeDb('auth service', () => {
  it('logs in an active user and rejects bad credentials', async () => {
    const suffix = Date.now()
    const rol = await Rol.create({ nombre: `auth-${suffix}` })
    const usuario = await Usuario.create({
      nombre_completo: 'Auth Test',
      usuario: `auth-${suffix}`,
      password: 'Secret123!',
      rol_id: rol.id
    })

    const result = await login({ user: usuario.usuario, password: 'Secret123!' })
    expect(result.token.split('.')).toHaveLength(3)
    expect(result.rolNombre).toBe(rol.nombre)

    await expect(
      login({ user: usuario.usuario, password: 'wrong-password' })
    ).rejects.toMatchObject({ statusCode: 401 })

    await usuario.update({ activo: false })
    await expect(login({ user: usuario.usuario, password: 'Secret123!' })).rejects.toMatchObject({
      statusCode: 401
    })
  })
})
```

- [ ] **Step 2: Run test and verify it fails**

Run:
`cross-env RUN_DB_TESTS=1 node --experimental-vm-modules node_modules/jest/bin/jest.js --runInBand --forceExit src/modules/users/tests/auth.service.test.js`

Expected: FAIL because `auth.service.js` does not exist.

- [ ] **Step 3: Implement `auth.service.js`**

- Find user by `usuario` with `include: [{ model: Rol, as: 'rol' }]`.
- Reject with `UnauthorizedError('Credenciales inválidas')` when user is missing, inactive, role missing/inactive, or `bcrypt.compare` fails.
- Sign JWT HS256 with `SECRET_JWT_KEY` from `envs`, payload `{ id, usuario, rol: rol.nombre, rol_id }`, expiration `8h`.
- Return `{ token, usuario, rolNombre: rol.nombre }`.

- [ ] **Step 4: Write the failing HTTP/CSRF test**

Build a minimal Express app in the test:

```js
const app = express()
app.use(cookieParser())
app.use(express.json())
app.use(csrfProtection)
app.get('/', (_req, res) => res.send('ok'))
app.use('/api/usuarios', authRouter)
const server = app.listen(0)
```

Assertions:

- `GET /` returns a `csrf_token` cookie.
- `POST /api/usuarios/login` without `x-csrf-token` returns 403.
- Same request with the cookie/header pair returns 200, body has `rol` and `user`, and `set-cookie` contains `access_token`.
- Body contains no `password`.
- Wrong password returns 401.

Run:
`cross-env RUN_DB_TESTS=1 node --experimental-vm-modules node_modules/jest/bin/jest.js --runInBand --forceExit src/modules/users/tests/auth.routes.test.js`

Expected: FAIL because `authRouter` does not exist.

- [ ] **Step 5: Implement auth controller and routes**

- `login`: call `login(req.body)`, set cookie `access_token` with `httpOnly: true`, `sameSite: 'strict'`, `secure: envs.MODE === 'production'`, `path: '/'`, `maxAge: 8 * 60 * 60 * 1000`; respond `{ message: 'Inicio de sesión exitoso', rol, user: safeUsuario(usuario) }`.
- `logout`: `res.clearCookie('access_token', { path: '/' })`; respond `{ message: 'Sesión cerrada' }`.
- `auth.routes.js`: `POST /login` with `loginLimiter`, then `validateSchema(loginSchema)`; `POST /logout` with `logout`.
- `routes/index.js`: export `usuariosModuleRouter` that mounts `authRouter`.

- [ ] **Step 6: Mount the module and fix the login view**

In `src/server/server.mjs`, after JSON/urlencoded body parsers and before static files:

```js
import { usuariosModuleRouter } from '../modules/users/routes/index.js'
// ...
app.use('/api/usuarios', usuariosModuleRouter)
```

In `src/views/main.ejs` login submit:

- Read `csrf_token` from `document.cookie`.
- Add `credentials: 'same-origin'`.
- Add `x-csrf-token` header when the cookie exists.
- Remove the redirect to `/app/dashboard`; keep the success toast and set the button text to `Sesión iniciada` instead.

- [ ] **Step 7: Re-run auth tests**

Run:
`cross-env RUN_DB_TESTS=1 node --experimental-vm-modules node_modules/jest/bin/jest.js --runInBand --forceExit src/modules/users/tests/auth.service.test.js src/modules/users/tests/auth.routes.test.js`

Expected: PASS.

---

### Task 7: User CRUD service, controller, and routes

**Files:**

- Create: `src/modules/users/services/usuarios.service.js`
- Create: `src/modules/users/controllers/usuarios.controller.js`
- Create: `src/modules/users/routes/usuarios.routes.js`
- Modify: `src/modules/users/routes/index.js`
- Test: `src/modules/users/tests/usuarios.service.test.js`

**Interfaces:**

- Consumes: `parseListQuery`, `safeUsuario`, `createUsuarioSchema`, `updateUsuarioSchema`, `authenticate`, `loadActiveUser`, `requirePermission`.
- Produces:
  - `listUsuarios(query) -> { rows, count, page, limit }`
  - `getUsuario(id) -> Usuario` with `rol` and `empresas`
  - `createUsuario(data) -> Usuario`
  - `updateUsuario(id, data) -> Usuario`
  - `deactivateUsuario(id, currentUserId) -> Usuario`

- [ ] **Step 1: Write the failing service test**

```js
import { afterAll, describe, expect, it } from '@jest/globals'
import {
  createUsuario,
  deactivateUsuario,
  getUsuario,
  listUsuarios,
  updateUsuario
} from '../services/usuarios.service.js'
import { Rol } from '../../../models/roles.js'
import { Usuario } from '../../../models/usuarios.js'

const describeDb = process.env.RUN_DB_TESTS === '1' ? describe : describe.skip

describeDb('usuarios service', () => {
  it('creates, searches, updates, and deactivates users', async () => {
    const suffix = Date.now()
    const rol = await Rol.create({ nombre: `users-${suffix}` })
    const created = await createUsuario({
      nombre_completo: 'Usuario Test',
      usuario: `user-${suffix}`,
      correo: `user-${suffix}@example.com`,
      password: 'Secret123!',
      rol_id: rol.id
    })

    expect(created.password).not.toBe('Secret123!')
    expect((await listUsuarios({ search: `user-${suffix}` })).count).toBe(1)
    expect((await getUsuario(created.id)).rol.id).toBe(rol.id)

    const updated = await updateUsuario(created.id, { departamento: 'Compras' })
    expect(updated.departamento).toBe('Compras')

    await expect(deactivateUsuario(created.id, created.id)).rejects.toMatchObject({
      statusCode: 409
    })

    const deactivated = await deactivateUsuario(created.id, 999999)
    expect(deactivated.activo).toBe(false)
  })

  it('returns 409 for duplicate username or email', async () => {
    const suffix = Date.now()
    const rol = await Rol.create({ nombre: `dup-${suffix}` })
    await createUsuario({
      nombre_completo: 'Dup One',
      usuario: `dup-${suffix}`,
      password: 'Secret123!',
      rol_id: rol.id
    })
    await expect(
      createUsuario({
        nombre_completo: 'Dup Two',
        usuario: `dup-${suffix}`,
        correo: `dup-${suffix}@example.com`,
        password: 'Secret123!',
        rol_id: rol.id
      })
    ).rejects.toMatchObject({ statusCode: 409 })

    await expect(
      createUsuario({
        nombre_completo: 'Dup Three',
        usuario: `dup-other-${suffix}`,
        correo: `dup-${suffix}@example.com`,
        password: 'Secret123!',
        rol_id: rol.id
      })
    ).rejects.toMatchObject({ statusCode: 409 })
  })
})
```

- [ ] **Step 2: Run test and verify it fails**

Run:
`cross-env RUN_DB_TESTS=1 node --experimental-vm-modules node_modules/jest/bin/jest.js --runInBand --forceExit src/modules/users/tests/usuarios.service.test.js`

Expected: FAIL because the service does not exist.

- [ ] **Step 3: Implement the user service**

- `listUsuarios`: accept the raw `req.query`; use `parseListQuery` with filters `activo`, `rol_id`, sorts `id`, `nombre_completo`, `usuario`, `created_at`. Convert `activo` strings `'true'`/`'false'` to booleans before querying. Add `search` with `Op.like` on `nombre_completo`, `usuario`, `correo`. Include `rol` and `empresas`; return `{ rows, count, page, limit }`.
- `getUsuario`: `findByPk` with `rol` and `empresas`; throw `NotFoundError` when missing.
- `createUsuario`: require an existing active role (`ValidationError` otherwise); create; set `updated_at` later on updates. Catch `SequelizeUniqueConstraintError` and throw `ConflictError('El usuario o correo ya existe')`.
- `updateUsuario`: find, assign only provided fields, skip empty password, set `updated_at: new Date()`, save; map unique errors to `ConflictError`.
- `deactivateUsuario`: reject self with `ConflictError('No puedes desactivar tu propio usuario')`; set `activo: false` and `updated_at`; save.

- [ ] **Step 4: Implement controller and routes**

Controller methods:

- `list`: call `listUsuarios(req.query)`, map `rows` through `safeUsuario`, and return `paginated(res, rows, count, page, limit)` using the service result.
- `getOne`: `success(res, safeUsuario(await getUsuario(id)))`.
- `create`: `created(res, safeUsuario(await createUsuario(req.body)), 'Usuario creado exitosamente')`.
- `update`: `updated(res, safeUsuario(await updateUsuario(id, req.body)), 'Usuario actualizado correctamente')`.
- `remove`: `removed(res, 'Usuario desactivado correctamente')`.
- `me`: `success(res, safeUsuario(await getUsuario(req.currentUser.id)))`.

Routes in `usuarios.routes.js`:

```js
router.use(authenticate, loadActiveUser)
router.get('/me', controller.me)
router.get('/', requirePermission('usuarios:gestionar'), controller.list)
router.get('/:id', requirePermission('usuarios:gestionar'), controller.getOne)
router.post(
  '/',
  requirePermission('usuarios:gestionar'),
  validateSchema(createUsuarioSchema),
  controller.create
)
router.patch(
  '/:id',
  requirePermission('usuarios:gestionar'),
  validateSchema(updateUsuarioSchema),
  controller.update
)
router.delete('/:id', requirePermission('usuarios:gestionar'), controller.remove)
```

Mount `usuariosRouter` in `routes/index.js` after `authRouter`.

- [ ] **Step 5: Re-run the service test**

Run:
`cross-env RUN_DB_TESTS=1 node --experimental-vm-modules node_modules/jest/bin/jest.js --runInBand --forceExit src/modules/users/tests/usuarios.service.test.js`

Expected: PASS.

---

### Task 8: Company list and user-company assignments

**Files:**

- Create: `src/modules/users/services/empresas.service.js`
- Create: `src/modules/users/controllers/empresas.controller.js`
- Create: `src/modules/users/routes/empresas.routes.js`
- Modify: `src/modules/users/services/usuarios.service.js`
- Modify: `src/modules/users/controllers/usuarios.controller.js`
- Modify: `src/modules/users/routes/usuarios.routes.js`
- Modify: `src/server/server.mjs`
- Test: `src/modules/users/tests/empresas.service.test.js`

**Interfaces:**

- Consumes: `Empresa`, `UsuarioEmpresa`, `Usuario`, `sequelize`.
- Produces:
  - `listEmpresasActivas() -> Empresa[]`
  - `setUsuarioEmpresas(usuarioId, empresaIds) -> Empresa[]`
  - `createUsuario(data)` and `updateUsuario(id, data)` accept optional `empresa_ids`.

- [ ] **Step 1: Write the failing assignment test**

```js
import { describe, expect, it } from '@jest/globals'
import { setUsuarioEmpresas, listEmpresasActivas } from '../services/empresas.service.js'
import { Empresa } from '../../../models/empresas.js'
import { Usuario } from '../../../models/usuarios.js'
import { UsuarioEmpresa } from '../../../models/usuario_empresas.js'
import { Rol } from '../../../models/roles.js'

const describeDb = process.env.RUN_DB_TESTS === '1' ? describe : describe.skip

describeDb('empresas service', () => {
  it('replaces company assignments atomically', async () => {
    const suffix = Date.now()
    const rol = await Rol.create({ nombre: `emp-${suffix}` })
    const usuario = await Usuario.create({
      nombre_completo: 'Empresa Test',
      usuario: `emp-${suffix}`,
      password: 'Secret123!',
      rol_id: rol.id
    })
    const empresas = await Empresa.bulkCreate([
      { nombre: `Empresa A ${suffix}`, activo: true },
      { nombre: `Empresa B ${suffix}`, activo: true }
    ])

    await setUsuarioEmpresas(
      usuario.id,
      empresas.map((empresa) => empresa.id)
    )
    expect(await UsuarioEmpresa.count({ where: { usuario_id: usuario.id } })).toBe(2)

    await expect(setUsuarioEmpresas(usuario.id, [empresas[0].id, 999999])).rejects.toMatchObject({
      statusCode: 400
    })
    expect(await UsuarioEmpresa.count({ where: { usuario_id: usuario.id } })).toBe(2)
    expect((await listEmpresasActivas()).length).toBeGreaterThanOrEqual(2)
  })
})
```

- [ ] **Step 2: Run test and verify it fails**

Run:
`cross-env RUN_DB_TESTS=1 node --experimental-vm-modules node_modules/jest/bin/jest.js --runInBand --forceExit src/modules/users/tests/empresas.service.test.js`

Expected: FAIL because the service does not exist.

- [ ] **Step 3: Implement the empresas service**

- `listEmpresasActivas`: `Empresa.findAll({ where: { activo: true }, order: [['nombre', 'ASC']] })`.
- `replaceUsuarioEmpresas(usuarioId, empresaIds, transaction)`: deduplicate IDs; find all requested active or inactive companies; if count differs, throw `ValidationError('Una o más empresas no existen')`; destroy existing `UsuarioEmpresa` rows; bulk-create new rows; return companies.
- `setUsuarioEmpresas`: verify the user exists (`NotFoundError` otherwise), then wrap `replaceUsuarioEmpresas` in `sequelize.transaction`.

- [ ] **Step 4: Integrate assignments into user create/update**

In `createUsuario` and `updateUsuario`, use a transaction when `empresa_ids` is present:

- Destructure `empresa_ids` out of data.
- Create/update the user inside the transaction.
- Call `replaceUsuarioEmpresas` with the transaction.
- Return the user loaded with `rol` and `empresas` after the transaction.

`empresa_ids` already exists in `createUsuarioSchema` and `updateUsuarioSchema` from Task 4; do not duplicate it.

- [ ] **Step 5: Add company routes and user assignment route**

- `empresas.controller.list`: `success(res, await listEmpresasActivas())`.
- `empresas.routes.js`: `router.use(authenticate, loadActiveUser)`; `GET /` with `requirePermission('usuarios:gestionar')`.
- Mount at `/api/empresas` in `server.mjs`.
- Add `PUT /:id/empresas` to `usuarios.routes.js` with `requirePermission('usuarios:gestionar')`, validate with `setUsuarioEmpresasSchema`, call `setUsuarioEmpresas`, return `{ message, data }`.
- Controller `setEmpresas`: `success(res, await setUsuarioEmpresas(id, empresa_ids), 'Empresas actualizadas correctamente')`.

- [ ] **Step 6: Re-run test**

Run:
`cross-env RUN_DB_TESTS=1 node --experimental-vm-modules node_modules/jest/bin/jest.js --runInBand --forceExit src/modules/users/tests/empresas.service.test.js`

Expected: PASS.

---

### Task 9: Roles CRUD and role-permission assignment

**Files:**

- Create: `src/modules/roles/services/roles.service.js`
- Create: `src/modules/roles/controllers/roles.controller.js`
- Create: `src/modules/roles/routes/roles.routes.js`
- Modify: `src/server/server.mjs`
- Test: `src/modules/roles/tests/roles.service.test.js`

**Interfaces:**

- Consumes: `Rol`, `Usuario`, `Permiso`, `RolPermiso`, `sequelize`, `parseListQuery`.
- Produces:
  - `listRoles(query) -> { rows, count, page, limit }`
  - `getRol(id) -> Rol` with `permisos`
  - `createRol(data) -> Rol`
  - `updateRol(id, data) -> Rol`
  - `deactivateRol(id) -> Rol`
  - `getRolPermisos(id) -> Permiso[]`
  - `setRolPermisos(id, permisoIds) -> Permiso[]`

- [ ] **Step 1: Write the failing roles test**

```js
import { describe, expect, it } from '@jest/globals'
import { createRol, deactivateRol, getRol, setRolPermisos } from '../services/roles.service.js'
import { Permiso } from '../../../models/permisos.js'
import { Usuario } from '../../../models/usuarios.js'

const describeDb = process.env.RUN_DB_TESTS === '1' ? describe : describe.skip

describeDb('roles service', () => {
  it('creates roles, syncs permissions, and blocks deactivation with users', async () => {
    const suffix = Date.now()
    const rol = await createRol({ nombre: `rol-${suffix}`, descripcion: 'Test' })
    const permiso = await Permiso.create({ nombre: `roles:test-${suffix}` })

    await setRolPermisos(rol.id, [permiso.id])
    const loaded = await getRol(rol.id)
    expect(loaded.permisos.map((item) => item.id)).toEqual([permiso.id])

    await expect(setRolPermisos(rol.id, [999999])).rejects.toMatchObject({ statusCode: 400 })
    expect((await getRol(rol.id)).permisos).toHaveLength(1)

    await Usuario.create({
      nombre_completo: 'Role User',
      usuario: `role-user-${suffix}`,
      password: 'Secret123!',
      rol_id: rol.id
    })
    await expect(deactivateRol(rol.id)).rejects.toMatchObject({ statusCode: 409 })
  })

  it('returns 409 for duplicate role names', async () => {
    const suffix = Date.now()
    await createRol({ nombre: `dup-rol-${suffix}` })
    await expect(createRol({ nombre: `dup-rol-${suffix}` })).rejects.toMatchObject({
      statusCode: 409
    })
  })
})
```

- [ ] **Step 2: Run test and verify it fails**

Run:
`cross-env RUN_DB_TESTS=1 node --experimental-vm-modules node_modules/jest/bin/jest.js --runInBand --forceExit src/modules/roles/tests/roles.service.test.js`

Expected: FAIL because the service does not exist.

- [ ] **Step 3: Implement the roles service**

- `listRoles`: accept the raw `req.query`; use `parseListQuery` with filters `activo`, sorts `id`, `nombre`, `created_at`; convert `activo` strings `'true'`/`'false'` to booleans; search on `nombre` and `descripcion`; include `permisos`; return `{ rows, count, page, limit }`.
- `getRol`: include `permisos`; throw `NotFoundError`.
- `createRol`: create; map unique error to `ConflictError('El rol ya existe')`.
- `updateRol`: assign fields, set `updated_at`, save; map unique errors.
- `deactivateRol`: count `Usuario` where `rol_id`; if > 0 throw `ConflictError('No puedes desactivar un rol con usuarios asignados')`; set `activo: false`, `updated_at`.
- `setRolPermisos`: verify the role exists (`NotFoundError` otherwise); transaction; validate all permission IDs exist, throw `ValidationError('Uno o más permisos no existen')`; destroy existing `RolPermiso`; bulk-create unique pairs; return permissions.
- `getRolPermisos`: `getRol` and return `permisos`.

- [ ] **Step 4: Implement controller and routes**

Controller: list, getOne, create, update, remove, getPermisos, setPermisos. Use `success`, `created`, `updated`, `removed`, `paginated`.

Routes:

```js
router.use(authenticate, loadActiveUser, requirePermission('roles:gestionar'))
router.get('/', controller.list)
router.get('/:id', controller.getOne)
router.post('/', validateSchema(createRolSchema), controller.create)
router.patch('/:id', validateSchema(updateRolSchema), controller.update)
router.delete('/:id', controller.remove)
router.get('/:id/permisos', controller.getPermisos)
router.put('/:id/permisos', validateSchema(setRolPermisosSchema), controller.setPermisos)
```

Mount `rolesRouter` at `/api/roles` in `server.mjs`.

- [ ] **Step 5: Re-run test**

Run:
`cross-env RUN_DB_TESTS=1 node --experimental-vm-modules node_modules/jest/bin/jest.js --runInBand --forceExit src/modules/roles/tests/roles.service.test.js`

Expected: PASS.

---

### Task 10: Permissions CRUD, catalogue, and action assignment

**Files:**

- Create: `src/modules/roles/services/permisos.service.js`
- Create: `src/modules/roles/controllers/permisos.controller.js`
- Create: `src/modules/roles/routes/permisos.routes.js`
- Modify: `src/server/server.mjs`
- Test: `src/modules/roles/tests/permisos.service.test.js`

**Interfaces:**

- Consumes: `Permiso`, `RolPermiso`, `PermisoAccion`, `Modulo`, `Accion`, `sequelize`, `parseListQuery`.
- Produces:
  - `listPermisos(query) -> { rows, count, page, limit }`
  - `getPermiso(id) -> Permiso` with `permisoAcciones.modulo` and `.accion`
  - `createPermiso(data) -> Permiso`
  - `updatePermiso(id, data) -> Permiso`
  - `deletePermiso(id) -> void`
  - `getCatalogo() -> { modulos, acciones }`
  - `setPermisoAcciones(id, acciones) -> PermisoAccion[]`

- [ ] **Step 1: Write the failing permissions test**

```js
import { describe, expect, it } from '@jest/globals'
import {
  createPermiso,
  deletePermiso,
  getCatalogo,
  getPermiso,
  setPermisoAcciones
} from '../services/permisos.service.js'
import { Modulo } from '../../../models/modulos.js'
import { Accion } from '../../../models/acciones.js'

const describeDb = process.env.RUN_DB_TESTS === '1' ? describe : describe.skip

describeDb('permisos service', () => {
  it('creates permissions with actions and blocks deletion when assigned', async () => {
    const suffix = Date.now()
    const modulo = await Modulo.create({ nombre: `mod-${suffix}` })
    const accion = await Accion.create({ nombre: `acc-${suffix}` })
    const permiso = await createPermiso({
      nombre: `modulo:accion${suffix}`,
      acciones: [{ modulo_id: modulo.id, accion_id: accion.id }]
    })

    expect((await getPermiso(permiso.id)).permisoAcciones).toHaveLength(1)

    await expect(
      setPermisoAcciones(permiso.id, [{ modulo_id: 999999, accion_id: accion.id }])
    ).rejects.toMatchObject({ statusCode: 400 })
    expect((await getPermiso(permiso.id)).permisoAcciones).toHaveLength(1)

    const catalogo = await getCatalogo()
    expect(catalogo.modulos.map((item) => item.id)).toContain(modulo.id)
    expect(catalogo.acciones.map((item) => item.id)).toContain(accion.id)

    await deletePermiso(permiso.id)
    await expect(getPermiso(permiso.id)).rejects.toMatchObject({ statusCode: 404 })
  })
})
```

Add a second test: assign the permission to a role via `RolPermiso` and expect `deletePermiso` to reject with 409.

- [ ] **Step 2: Run test and verify it fails**

Run:
`cross-env RUN_DB_TESTS=1 node --experimental-vm-modules node_modules/jest/bin/jest.js --runInBand --forceExit src/modules/roles/tests/permisos.service.test.js`

Expected: FAIL because the service does not exist.

- [ ] **Step 3: Implement the permissions service**

- `listPermisos`: accept the raw `req.query`; use `parseListQuery` with sorts `id`, `nombre`, `created_at`; search on `nombre`; include `permisoAcciones` with `modulo` and `accion`; return `{ rows, count, page, limit }`.
- `getPermiso`: include nested associations; throw `NotFoundError`.
- `createPermiso`: transaction; create permission; call `replacePermisoAcciones` when `acciones` is present; return loaded permission. Map unique error to `ConflictError('El permiso ya existe')`.
- `updatePermiso`: transaction; update fields and `updated_at`; sync actions when provided; map unique errors.
- `deletePermiso`: count `RolPermiso`; if > 0 throw `ConflictError('No puedes eliminar un permiso asignado a un rol')`; destroy permission.
- `getCatalogo`: active modules ordered by name and all actions ordered by name.
- `setPermisoAcciones`: verify the permission exists (`NotFoundError` otherwise); transaction; validate every module ID and action ID exists, throw `ValidationError('Módulo o acción inexistente')`; destroy existing `PermisoAccion`; bulk-create unique triples.
- `replacePermisoAcciones` is the internal shared implementation used by create/update/set.

- [ ] **Step 4: Implement controller and routes**

Controller: list, getOne, catalogo, create, update, remove, setAcciones.

Routes:

```js
router.use(authenticate, loadActiveUser, requirePermission('permisos:gestionar'))
router.get('/', controller.list)
router.get('/catalogo', controller.catalogo)
router.get('/:id', controller.getOne)
router.post('/', validateSchema(createPermisoSchema), controller.create)
router.patch('/:id', validateSchema(updatePermisoSchema), controller.update)
router.delete('/:id', controller.remove)
router.put('/:id/acciones', validateSchema(setPermisoAccionesSchema), controller.setAcciones)
```

Mount `permisosRouter` at `/api/permisos` in `server.mjs`. Keep `/catalogo` before `/:id`.

- [ ] **Step 5: Re-run test**

Run:
`cross-env RUN_DB_TESTS=1 node --experimental-vm-modules node_modules/jest/bin/jest.js --runInBand --forceExit src/modules/roles/tests/permisos.service.test.js`

Expected: PASS.

---

### Task 11: Module HTTP integration test and final verification

**Files:**

- Create: `src/modules/users/tests/users.http.test.js`
- No production changes expected; fix wiring found by this test.

**Interfaces:**

- Consumes: `usuariosModuleRouter`, `empresasRouter`, `rolesRouter`, `permisosRouter`, `csrfProtection`, `cookieParser`.
- Produces: end-to-end evidence that all routes are mounted and permissions enforced.

- [ ] **Step 1: Write the failing HTTP integration test**

Build an Express app with `cookieParser`, `express.json`, `csrfProtection`, and all four routers:

```js
app.get('/', (_req, res) => res.send('ok'))
app.use('/api/usuarios', usuariosModuleRouter)
app.use('/api/empresas', empresasRouter)
app.use('/api/roles', rolesRouter)
app.use('/api/permisos', permisosRouter)
```

Use DB fixtures: role `admin`, permissions `usuarios:gestionar`, `roles:gestionar`, `permisos:gestionar`, links, and an active admin user. Assertions:

- `GET /api/usuarios` without login returns 403.
- Login without CSRF returns 403.
- Login with CSRF returns 200 and an `access_token` cookie.
- `GET /api/usuarios` with the cookie returns 200.
- `GET /api/roles` returns 200.
- `GET /api/permisos` returns 200.
- `GET /api/empresas` returns 200.
- A second active user with a role lacking `usuarios:gestionar` gets 403 on `GET /api/usuarios`.
- Deactivating the admin user in DB makes the same cookie get 403 on `GET /api/usuarios` (stale JWT check).

- [ ] **Step 2: Run the test and verify it fails for the expected reason**

Run:
`cross-env RUN_DB_TESTS=1 node --experimental-vm-modules node_modules/jest/bin/jest.js --runInBand --forceExit src/modules/users/tests/users.http.test.js`

Expected: PASS when every router is mounted and permission checks are correct. If it fails, the failure identifies the missing mount, route order, or permission gap to fix in Step 3.

- [ ] **Step 3: Fix any route-order, mount, or permission issues**

Keep `/me`, `/login`, and `/catalogo` before `/:id` routes. Ensure `authenticate` runs before `loadActiveUser`, and `loadActiveUser` before `requirePermission`. Ensure the global CSRF middleware is before routers in both the test and `src/server/server.mjs`.

- [ ] **Step 4: Run the full verification set**

Run:

```bash
npm run db:migrate
npm run db:seed
npm test
cross-env RUN_DB_TESTS=1 node --experimental-vm-modules node_modules/jest/bin/jest.js --runInBand --forceExit
npm run lint
npm run format
npm run format:check
```

Expected:

- Migration has no pending work on the second run.
- Seeder has no pending work on the second run.
- All tests pass, including the existing 29 tests.
- Lint and format checks pass.
- No response contains `password`.

- [ ] **Step 5: Manual startup smoke check**

Run `npm run dev` in one terminal. In another, request `/` and inspect that the login form loads. Stop the server with `Ctrl+C`.

Expected: server starts, connects to MariaDB, no route/middleware errors.

---

## Self-Review Notes

- Spec coverage: migration and seeders (Tasks 1-2), associations (Task 3), validation/serialization (Task 4), auth/RBAC (Tasks 5-6), users (Task 7), companies (Task 8), roles (Task 9), permissions (Task 10), end-to-end and verification (Task 11).
- No task modifies the nine audit/paranoid models or the other 41 tables.
- Service and controller names are consistent across tasks: `listUsuarios`, `getUsuario`, `createUsuario`, `updateUsuario`, `deactivateUsuario`, `setUsuarioEmpresas`, `listRoles`, `getRol`, `setRolPermisos`, `listPermisos`, `getPermiso`, `setPermisoAcciones`.
- Review-focus tests are owned by: stale JWT/inactive user (Tasks 5 and 11), duplicate conflicts (Tasks 7, 9, 10), atomic assignment rollback (Tasks 8, 9, 10), CSRF (Tasks 6 and 11), password leakage (Tasks 4, 6, 7, 11).
