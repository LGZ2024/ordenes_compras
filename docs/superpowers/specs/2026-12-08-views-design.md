# Diseño — Primeras vistas (shell + admin RBAC)

**Fecha:** 2026-12-08
**Estado:** aprobado en conversación (arquitectura A, orden fases 0→3, endpoints de opciones (b), menú server-rendered); pendiente aprobación final del documento
**Spec anterior:** `docs/superpowers/specs/2026-12-08-users-module-design.md` (decía "sin UI" — este documento abre ese alcance)

## Intención y por qué

El backend de usuarios/RBAC está completo y probado (68/68 tests), pero no hay dónde usarlo: el login muere en "Sesión iniciada" sin navegar, no hay landing autenticada, ni vistas para administrar usuarios, roles y permisos. Este diseño define las primeras vistas para operar el módulo ya construido.

## Goals

- **Fase 0 — Preparación** (independiente del resto):
  1. `GET /api/usuarios/me` incluye `permisos: string[]` (nombres planos vía rol→rol_permisos→permisos).
  2. `GET /api/roles/opciones` → `[{ id, nombre, activo }]`, accesible con `usuarios:gestionar` (para el select de rol al crear/editar usuario).
  3. `GET /api/permisos/opciones` → `[{ id, nombre }]`, accesible con `roles:gestionar` (para los checkboxes de asignación de permisos a rol).
  4. Ruta `GET /app` protegida con `authenticate` que renderiza la landing.
  5. `public/js/api.js`: wrapper `apiFetch(path, options)` que agrega `credentials: 'same-origin'`, header `x-csrf-token` desde la cookie `csrf_token` (solo métodos no-GET), `Content-Type: application/json`, y redirige a `/` ante 401/403.
  6. Login (`main.ejs`) redirige a `/app` en éxito (reemplaza el texto "Sesión iniciada" sin navegación).
- **Fase 1 — Shell autenticado:** partials `head`, `sidebar`, `bottom-scripts`; **menú renderizado en el servidor** (la ruta de vista consulta los permisos del usuario una vez y los pasa al partial — sin FOUC, testeable por HTML); landing con bienvenida y accesos según permiso.
- **Fase 2 — Vista Usuarios:** tabla paginada con búsqueda, filtro activo/inactivo, crear/editar (rol vía `GET /api/roles/opciones`, empresas vía `GET /api/empresas`), desactivar. Usa `GET/POST/PATCH/DELETE /api/usuarios` y `PUT /api/usuarios/:id/empresas`.
- **Fase 3 — Vistas Roles y Permisos:** CRUD de roles con asignación de permisos (checkboxes desde `GET /api/permisos/opciones`), vista de permisos con catálogo (`GET /api/permisos/catalogo`) y asignación de acciones.

## Non-goals

- Dashboard de órdenes de compra (requiere migrar las 41 tablas restantes — proyecto aparte).
- SPA, bundler para JS de app, frameworks frontend.
- Recuperación de contraseña, MFA, refresh tokens.
- Cambios en contratos de API existentes. **Excepciones aprobadas:** adición de `permisos` en `/me`, y los dos endpoints nuevos de opciones (`/api/roles/opciones` bajo `usuarios:gestionar`, `/api/permisos/opciones` bajo `roles:gestionar`) — resuelven el cruce "quien asigna X debe poder leer X" sin ampliar permisos globales.
- Nuevas dependencias npm.

## Anti-goals

- Lógica de auth/CSRF duplicada por vista (todo vive en `api.js` + partials).
- Tokens o `password` en `localStorage`/DOM. El menú usa `/me` como fuente de verdad (el `localStorage.rol` actual de `main.ejs` se puede dejar o ignorar; no es fuente de decisión).
- Rutas de vistas que rendericen JSON de error al navegador (los guards de vista usan `authenticate`, que ya renderiza `errorSesion` en HTML para rutas no-API).

## Constraints

- Stack: Express 5, EJS (`src/views/`), estáticos en `public/`, Node ESM.
- Estilo: sin `;`, comillas simples, printWidth 100; `npm run lint`, `npm run format:check`.
- Seguridad: CSRF doble-submit global (ya montado); JWT httpOnly `access_token` 8h; CSP helmet con nonce (`res.locals.nonce`) y `scriptSrcAttr: 'unsafe-inline'` en dev — los inline scripts de EJS ya funcionan (login lo prueba).
- `authenticate` (existente) para rutas de vistas HTML: sin token → render `errorSesion`; token inválido → 401. Usuario/rol inactivo lo detecta la API (403) y `api.js` redirige a `/`.
- Tests Jest: unitarios para `safeUsuario`/`/me` (permisos), HTTP de `GET /app` (200 con cookie, redirect sin cookie). `RUN_DB_TESTS=1` para los que tocan DB. No hay framework de tests de frontend — la lógica JS de vista se mantiene mínima y testeable vía HTTP de las rutas EJS.
- El spec de usuarios/RBAC prohíbe UI; este documento lo reemplaza para el alcance de vistas.

## Approaches considerados

- **A — EJS server-rendered + partials + fetch a la API (elegida):** misma tecnología que login y vistas de error, cero dependencias, la API testeada se reutiliza tal cual, el template admin (`public/css/app.css`, `dashboard.css`, `public/js/off-canvas.js`, etc.) ya aporta el look.
- **B — SPA consumiendo la API:** más moderno, pero exige toolchain nuevo (webpack no está configurado para app JS), manejo total de auth/CSRF en cliente, y solo gana si hay dashboards en vivo — que son el proyecto de las 41 tablas.
- **C — SSR con form posts:** descartado, rompe la API JSON ya construida y testeada.

## Cómo se construye (decisiones ya tomadas)

- **Rutas de vistas:** `GET /app` (landing), `GET /app/usuarios`, `GET /app/roles`, `GET /app/permisos` — todas con `authenticate`, render de EJS. Montadas en `server.mjs` después de los parsers, junto a `/api`.
- **Patrón de layout:** sin librería de layouts (EJS no tiene nativo, no se agrega dependencia) → partials incluidos por cada vista: `views/partials/head.ejs`, `views/partials/sidebar.ejs`, `views/partials/bottom-scripts.ejs`.
- **Menú RBAC (server-rendered):** cada ruta de vista (`/app`, `/app/usuarios`, …) carga los permisos del usuario (query única por render) y los pasa al partial `sidebar`; el partial pinta entradas solo si `permisos` contiene `usuarios:gestionar`, `roles:gestionar`, `permisos:gestionar`. Sin permiso → la entrada no existe en el HTML (además, la API rechaza con 403).
- **`/me` extensión:** `safeUsuario` ya trae `rol {id, nombre}`; se agrega `permisos` calculado desde la asociación `Rol.belongsToMany(Permiso)` — respuesta `{ data: { ..., permisos: ['usuarios:gestionar', ...] } }`. Backward compatible (adición). Uso: botones/acciones dentro de las vistas (el menú no depende de esto).
- **`api.js`:** único punto de red. Maneja JSON parse, errores (`{error, message}`), toast de error vía Toastify (ya en `public/vendors`), y redirect `/` en 401/403. Las vistas no llaman `fetch` directo.
- **Componentes de UI:** tablas con paginación (control `page/limit` existente en API), búsqueda con debounce, modales para crear/editar usando el CSS del template, Toastify para mensajes de éxito/error. Sin librería de componentes.
- **Fases:** 0 → 1 → 2 → 3 en ese orden; cada fase termina con sus tests verdes y lint/format antes de pasar a la siguiente.

## Qué queda al builder

- Nombres exactos de partials/archivos más allá de los sugeridos.
- Distribución de columnas de tabla, diseño de modales, textos de UI.
- Elegir entre modal vs formulario inline para crear/editar.
- Detalle de paginación visual (botones vs números).
- Cualquier micro-decisión de CSS con el template existente.

## Criterios de aceptación

1. Fase 0: `/me` devuelve `permisos`; `/api/roles/opciones` responde 200 con `usuarios:gestionar` y 403 sin él; `/api/permisos/opciones` responde 200 con `roles:gestionar` y 403 sin él; `GET /app` 200 con cookie y `errorSesion` sin ella; login redirige a `/app`; `api.js` redirige a `/` ante 401/403 (testeado).
2. Fase 1: el HTML de `/app/usuarios` contiene la entrada de menú Usuarios solo cuando el usuario tiene `usuarios:gestionar` (test HTTP: usuario sin permiso → entrada ausente).
3. Fase 2: CRUD completo de usuarios desde la vista, sin `password` en respuestas DOM.
4. Fase 3: asignar/quitar permisos a roles y acciones a permisos desde la UI.
5. Suite completa verde, lint/format verdes, sin dependencias nuevas.
