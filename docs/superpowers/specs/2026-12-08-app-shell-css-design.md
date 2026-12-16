# Diseño corto — CSS del shell admin (opción B)

**Fecha:** 2026-12-08
**Estado:** pendiente de aprobación

## Intención

Dar look coherente al shell admin (landing + vistas CRUD) con CSS propio para las clases que ya existen en el HTML, usando el tema del login (`#0d6efd`), sin dependencias ni cambios de markup/JS.

## Goals

- Nuevo archivo `public/css/app-shell.css` (~250 líneas), cargado **al final** en `partials/head.ejs` (gana en cascada sobre `app.css`/`dashboard.css`, que se mantienen).
- Componentes: layout `.app-shell` (sidebar fija ~240px + contenido), `.app-sidebar` (fondo oscuro/tema, links, hover/activo), `.view-toolbar` (buscador + select + botón), `.data-table` (striped/hover, scroll horizontal en móvil), `.pagination`, `dialog` (borde/radius/form fields/fieldset), botones primarios `#0d6efd`, `.landing-links` como cards.
- Tipografía Roboto (consistente con login); responsive básico: <768px sidebar pasa a barra horizontal con scroll.
- Fix incluido: quitar `background-image: url(../images/paise2.webp)` de `app.css:201` (404).

## Non-goals

- jQuery/template `style.css` (opción A descartada).
- Cambios en vistas, JS o servidores.
- Nuevo framework CSS, fuentes nuevas, build step.

## Verificación

- Screenshots de `/app`, `/app/usuarios`, `/app/roles`, `/app/permisos` (misma sesión de browser).
- Suite 79/79 + lint/format intactos (CSS fuera de esos globs).
- Consola sin 404.

## Qué queda al builder

Detalles finos de spacing/shades; responsive del toolbar en pantallas muy angostas.
