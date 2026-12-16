# Diseño corto — Topbar global + sidebar colapsable

**Fecha:** 2026-12-09
**Estado:** pendiente de aprobación
**Spec base:** `docs/superpowers/specs/2026-12-08-professional-front-design.md` (extiende su dirección B)

## Intención

Añadir la cabecera global (logo, usuario, cerrar sesión) y un sidebar colapsable con estado persistente, completando el look de producto profesional.

## Decisiones (aprobadas en conversación)

- **H1 · Topbar a todo el ancho**: barra `#0f172a`/oscura sobre sidebar+contenido; logo `/images/logo.svg` + "Órdenes de Compra" a la izquierda; nombre de usuario + botón **Cerrar sesión** a la derecha.
- **Sidebar colapsable**: botón (icono `fa-bars`) arriba del menú; alterna clase `collapsed` en `.app-shell` → sidebar a ~64px mostrando solo iconos (labels con `title` para hover); **estado persistente en `localStorage['sidebar-collapsed']`**; solo ≥769px (en móvil el sidebar ya es barra horizontal, botón oculto).
- **Logout**: `POST /api/usuarios/logout` vía `apiFetch` (CSRF automático) → redirect `/`.
- **Usuario en topbar**: desde el local `usuario` de cada render (sin fetch extra).

## Goals

1. Crear `src/views/partials/topbar.ejs` y `src/views/partials/shell-scripts.ejs` no — en su lugar: incluir topbar en las4 vistas de `app/` (`landing`, `usuarios`, `roles`, `permisos`) antes de `.app-shell`.
2. Crear `public/js/shell.js`: toggle de colapso (persistencia localStorage) + handler de logout; enlazarlo desde `partials/bottom-scripts.ejs` (solo lo ven vistas admin; el login no usa ese partial).
3. CSS en `app-shell.css` (vía tokens): `.app-topbar`, `.app-shell.collapsed .app-sidebar` (64px, labels `display:none`, iconos centrados), botón de colapso, respuesta <768px (topbar se apila, colapso oculto).
4. Bump `CACHE_NAME` del service worker.

## Non-goals

- Header en login/páginas de error (solo vistas `/app`).
- Avatar, notificaciones, dropdown de usuario.
- Animaciones complejas; JS de terceros.

## Verificación

- Pins en `appViews.test.js`: `topbar.ejs` contiene `logout` y `logo.svg`; `bottom-scripts.ejs` enlaza `shell.js`; `shell.js` contiene `sidebar-collapsed` y `/api/usuarios/logout`.
- Behavioral: logout — login → `POST logout` → cookie `access_token` eliminada (test HTTP existente ampliado o nuevo caso en `appViews`).
- Screenshots: topbar en `/app` y `/app/usuarios`, sidebar colapsado (click toggle →64px, labels ocultos), recarga conserva estado, logout → redirige a `/`.
- Suite completa verde + lint/format.

## Qué queda al builder

Icono exacto del toggle, anchos finos, texto del link de logout.
