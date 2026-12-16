# Diseño — Front profesional estilo B (SaaS Moderno)

**Fecha:** 2026-12-08
**Estado:** aprobado en conversación (dirección B, acento marca, iconos, login restileado); pendiente builder check
**Reemplaza/evoluciona:** `docs/superpowers/specs/2026-12-08-app-shell-css-design.md` (mínimo funcional → diseño profesional)

## Intención y por qué

Las vistas `/app` funcionan pero se ven genéricas (CSS mínimo propio). El usuario pidió un **diseño profesional**: el sistema debe verse como un producto SaaS terminado, coherente entre login y interior, antes de construir más módulos.

## Decisiones tomadas (con su historial)

| Decisión           | Elección                                                                                                                    | Origen                                                                                                                              |
| ------------------ | --------------------------------------------------------------------------------------------------------------------------- | ----------------------------------------------------------------------------------------------------------------------------------- |
| Dirección visual   | **B · SaaS Moderno** (sidebar oscura + contenido claro, tarjetas flotantes)                                                 | Usuario eligió en mockups (exploró A y C, volvió a B)                                                                               |
| Color de acento    | **Azul de marca `#0d6efd`** (+ `#0a58ca` hover)                                                                             | Delegado; justificación: identidad coherente con login/manifest/logo existentes                                                     |
| Sidebar            | **Iconos + texto** (font-awesome ya en `public/vendors`)                                                                    | Delegado; colapsable descartado por agregar JS sin necesidad                                                                        |
| Login              | **Restileado estilo B**: split panel oscuro de marca + formulario claro                                                     | Usuario eligió en mockups                                                                                                           |
| Tipografía         | System stack (`system-ui, -apple-system, 'Segoe UI', Roboto, …`)                                                            | Call del builder: gratis, nativa, look moderno                                                                                      |
| Densidad           | Cómoda (la actual: padding generoso, filas ~44px)                                                                           | Call del builder                                                                                                                    |
| Alcance de markup  | **Permitido editar `src/views/app/*.ejs`**: empty state en tablas + pasar `current` al sidebar (highlight de página activa) | Builder-check preguntó; decisión del executor con razón: sin esto Goal 4/AC no se cumplen; markup mínimo, cero JS                   |
| Branding del login | **Unificar "Órdenes de Compra"** en `main.ejs` (title/meta) y `manifest.json`                                               | Builder-check preguntó; decisión del executor: el producto es este (package.json), "Reporte Cosecha" es herencia del template viejo |

## Goals

1. **Design tokens compartidos** — nuevo `public/css/tokens.css` (solo variables CSS) enlazado por `head.ejs` (vistas admin) y `main.ejs` (login).
2. **Sidebar con iconos** — `partials/sidebar.ejs` gana `<i>` de font-awesome por entrada: Usuarios `fa-users`, Roles `fa-user-shield`, Permisos `fa-key`; badge/logo "OC" encima. Mismo guard de permisos server-rendered intacto.
3. **Login restyleado** — `main.ejs` reestructura a split: panel izquierdo oscuro (`#0f172a`) con logo OC + claim de marca; panel derecho claro con el mismo formulario (mismos ids, mismo JS, mismo CSRF, mismos pines de nonce/redirect). `estiloLogin.css` se reescribe con los tokens.
4. **`app-shell.css` evoluciona** al design system completo: tokens resueltos, estados hover/focus/active visibles, botones con sombra sutil, tabla con fila seleccionable hover, empty states simples, iconos del sidebar alineados, mejor jerarquía de títulos.
5. **Consistencia transversal**: radius 8–12px, sombras `0 1px 3px` / `0 6px 16px`, bordes `#e2e8f0`, focus ring `2px #0d6efd`.

## Non-goals

- Dashboard de órdenes (módulo futuro; este design system es su base).
- Template `style.css` + jQuery (opción A descartada).
- Dark mode completo (el diseño es sidebar oscura + contenido claro; toggle fuera de alcance).
- Nuevas dependencias, build step, fuentes web nuevas.
- Cambios de lógica JS (login, usuarios/roles/permisos.js se quedan; solo CSS + markup de iconos/login).

## Anti-goals

- Romper los pines de contenido existentes (`nonce`, redirect `/app`, cascade `app-shell.css` al final, sin `paise2`).
- Duplicar lógica de auth/CSRF en el login nuevo (el JS existente se conserva tal cual).
- Estilos fuera de tokens (colores hardcodeados repetidos — usar `var(--…)`).
- Tocar `style.css`/`app.css`/`dashboard.css` (legado de otros consumidores).

## Constraints

- Estilo de código: sin `;`, comillas simples; `npm run lint`, `npm run format:check` verdes (CSS fuera de globo).
- CSP: sin scripts inline nuevos; el login conserva `<script type="module" nonce=…>`.
- Pines que deben seguir verdes: `appViews.test.js` (cascade, nonce, redirect, sin paise2) — si `main.ejs` cambia de estructura, conservar esas cadenas.
- **Service worker cache-first**: cada cambio de estático requiere bump de `CACHE_NAME` en `public/service-worker.js` (workflow ya establecido; el design doc lo asume).
- font-awesome: usar clases existentes de `public/vendors/font-awesome` (verificar path del CSS en la implementación).
- Responsive mínimo: <768px sidebar → barra horizontal (ya existe; conservar) y login split → apilado.

## Archivos previstos

- Crear: `public/css/tokens.css`
- Modificar: `public/css/app-shell.css` (evolución), `public/css/estiloLogin.css` (reescritura), `src/views/partials/head.ejs` (+ link tokens), `src/views/partials/sidebar.ejs` (iconos + highlight de página activa), `src/views/main.ejs` (split login + strings "Órdenes de Compra", mismos ids/JS/pines), `src/views/app/{landing,usuarios,roles,permisos}.ejs` (empty-state markup + `current` al include del sidebar), `manifest.json` (name/short_name → "Órdenes de Compra"), `public/service-worker.js` (bump)
- No tocar: JS de vistas, rutas, servidores, tests (salvo que un pin exija ajuste de cadena)

## Criterios de aceptación

1. Screenshots: `/app`, `/app/usuarios` (+dialog), `/app/roles`, `/app/permisos`, login `/` — todos con la dirección B, iconos en sidebar, acento `#0d6efd`, **página activa resaltada en el menú**, **empty state visible en tabla sin registros**, sin elementos sin estilo.
2. Login restyleado conserva: CSRF funcional (POST con header), redirect a `/app`, nonce, toast de error; title/meta/manifest dicen "Órdenes de Compra".
3. Suite completa verde (81+), lint/format verdes, consola del navegador sin errores/404.
4. Móvil 375px: sidebar apilado, login apilado, sin solapes.
5. Ningún pino de `appViews.test.js` roto.

## Qué queda al builder

- Mapeo exacto de clases font-awesome y estructura del split en `main.ejs`.
- Detalles de spacing/sombras finos dentro de los tokens.
- Verificar path real del CSS de font-awesome en `public/vendors`.
