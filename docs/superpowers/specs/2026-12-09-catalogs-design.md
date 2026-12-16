# Diseño — Módulo de catálogos (OC + inventario)

**Fecha:** 2026-12-09
**Estado:** aprobado en conversación (alcance A, selector de empresa i); pendiente builder check
**Spec base:** `docs/superpowers/specs/2026-12-08-users-module-design.md` (mismas convenciones) + `2026-12-08-professional-front-design.md` (diseño de vistas)

## Intención y por qué

Con el módulo de usuarios/RBAC cerrado, el siguiente paso son los **catálogos master data** que las futuras órdenes de compra y el inventario necesitarán: proveedores, productos, servicios, unidades de medida, almacenes, centros de costo, condiciones de pago y monedas. Sin esto no puede existir el flujo transaccional.

## Alcance —8 tablas (opción A aprobada)

| Tabla              | Alcance                                                                            | Empresa |
| ------------------ | ---------------------------------------------------------------------------------- | ------- |
| `proveedores`      | global + **paranoid/auditoría** (`deleted_at`, `created_by/updated_by/deleted_by`) | no      |
| `productos`        | enum `clasificacion` P/NP, SKU único por empresa, `controla_inventario`            | sí      |
| `servicios`        | código único por empresa                                                           | sí      |
| `unidades_medida`  | `codigo` único                                                                     | no      |
| `almacenes`        | `codigo` único por empresa                                                         | sí      |
| `centros_costos`   | `clave` única por empresa                                                          | sí      |
| `condiciones_pago` | `dias_credito >= 0` (CHECK)                                                        | no      |
| `monedas`          | **PK `codigo` char(3)**, `decimales` 0..4 (CHECK), sin `id`                        | no      |

Fuera de alcance (deferred a módulos posteriores): `proveedor_productos`, `proveedor_servicios` (precios por proveedor), todo lo transaccional (solicitudes, cotizaciones, órdenes, recepciones, facturas, pagos, movimientos, presupuestos).

## Decisiones tomadas (con su historial)

| Decisión                                  | Elección                                                                                                                                                                                                                                                                                | Origen                                                                       |
| ----------------------------------------- | --------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- | ---------------------------------------------------------------------------- |
| Alcance                                   | **A: catálogo base completo (8 tablas)**                                                                                                                                                                                                                                                | Usuario eligió A sobre B (mínimo4) y C (+vínculos)                           |
| Empresa en catálogos                      | **(i) Selector en el toolbar** de las4 vistas empresa-scoped; default = primera empresa asignada vía `usuario_empresas`; sin estado server-side                                                                                                                                         | Usuario eligió i sobre ii (switcher global) y iii (sin selector)             |
| Permisos                                  | Uno por módulo: `proveedores:gestionar`, `productos:gestionar`, `servicios:gestionar`, `unidades_medida:gestionar`, `almacenes:gestionar`, `centros_costos:gestionar`, `condiciones_pago:gestionar`, `monedas:gestionar` — el rol `admin` los recibe en el seeder                       | Call del executor (patrón `usuarios:gestionar`)                              |
| Vistas                                    | 8 vistas dedicadas con el diseño B (mismo patrón que usuarios/roles/permisos)                                                                                                                                                                                                           | Call del executor (consistencia > abstracción prematura)                     |
| Sidebar                                   | Secciones `Sistema` (3 entradas RBAC) y `Catálogos` (8) con etiqueta de sección en CSS, sin JS nuevo                                                                                                                                                                                    | Call del executor (11 entradas planas ilegibles)                             |
| DELETE                                    | Desactivación (`activo=false`) en los8, incluido `proveedores` — el paranoid `deleted_at` queda como capacidad futura, la UI no expone borrado lógico doble                                                                                                                             | Call del executor (UX uniforme; ruling anotado)                              |
| Seeders                                   | `monedas`: MXN/USD/EUR/CAD (los INSERTs del schema); `unidades_medida`: pieza, kg, g, lt, m, caja, ton, service; `condiciones_pago`: Contado, Crédito30, Crédito60, Crédito90                                                                                                           | Call del executor (datos del propio schema + uso común)                      |
| Selectores cruzados                       | `/api/empresas/opciones`, `/api/unidades_medida/opciones`, `/api/monedas/opciones`, `/api/condiciones_pago/opciones` — permiso del módulo que los consume (o `usuarios:gestionar` para empresas, ya existente)                                                                          | Patrón `/roles/opciones` del plan de vistas                                  |
| Empresas visibles en `/empresas/opciones` | Activas y **pertenecientes al usuario** (`usuario_empresas`); **sin asignaciones → vacío** (el fallback "todas" se descarta; el admin seed tiene `Empresa Demo`; `/api/empresas` de gestión sigue viendo todas para poder asignar)                                                      | Builder-check Q1; decisión estricta por aislamiento                          |
| Enforcement server-side de empresa        | **Total**: helper `assertEmpresaAsignada(empresaId, userId)` en los4 servicios empresa-scoped — `GET /:id`, `POST`, `PATCH` y filtro de `GET /` verifican que la empresa pertenezca al usuario (sin asignaciones → sin acceso a datos de catálogo empresa-scoped);403 en caso contrario | Builder-check Q2; coherente con Q1; cierra el bypass por `empresa_id` en URL |
| Permisos de `/opciones` multi-consumidor  | Middleware nuevo `requireAnyPermission([...])`: `empresas/opciones` → cualquiera de (productos, servicios, almacenes, centros_costos); `unidades_medida/opciones` y `monedas/opciones` → cualquiera de (productos, servicios); `condiciones_pago/opciones` → `proveedores:gestionar`    | Builder-check Q3; consistencia con patrón RBAC (nunca authenticate-only)     |

## Goals

1. **Migración #2** `src/db/migrations/20261209000000-create-catalogs.cjs`: las8 tablas con columnas/constraints/FKs **exactos** del schema (`ordenes_compras.sql`), guard `tableExists` por tabla, `updated_at ... ON UPDATE CURRENT_TIMESTAMP`, índices únicos con sus nombres (`uq_producto_empresa_sku`, `uq_almacen_empresa_codigo`, `uq_centro_empresa_clave`, `uq_proveedores_rfc`, `uq_servicio_empresa_codigo`, `uq_unidades_medida_codigo`/`nombre`, `uq_condiciones_pago_nombre`… — verificar nombres exactos contra el schema y los modelos existentes), CHECKs (`decimales`, `dias_credito`, `precio_referente >= 0`), FKs en orden de dependencia (condiciones_pago→proveedores; monedas/unidades→productos/servicios; empresas→4).
2. **Modelos:** ya existen los8 (alineados en el trabajo previo de50 modelos) — NO se redefinen; se verifica calce migración↔modelo (builder check).
3. **Asociaciones** en `modelAssociations.js`: `Proveedor.belongsTo(CondicionPago)`, `Producto.belongsTo(Empresa/UnidadMedida/Moneda)`, `Servicio.belongsTo(Empresa/UnidadMedida/Moneda)`, `Almacen.belongsTo(Empresa)`, `CentroCosto.belongsTo(Empresa)` + inversas `hasMany` (empresas→productos/servicios/almacenes/centros_costos).
4. **Seeder nuevo** `20261209000000-catalogs.mjs` (runner siempre-reexecuta ya existe): monedas4, unidades8, condiciones4, idempotente; **actualiza el seeder de usuarios** para otorgar los8 permisos nuevos al rol `admin` (además de los3 actuales).
5. **API por recurso** (patrón RBAC): `GET /api/{recurso}` (paginado + search + `activo` + `empresa_id` en las4 empresa-scoped con enforcement de asignación), `GET /:id`, `POST`, `PATCH`, `DELETE` (desactivación; sin reglas de uso aún → sin bloqueos), conflictos409 por unique, validación Zod, `GET /api/{recurso}/opciones` donde haga falta (empresas, unidades, monedas, condiciones) con `requireAnyPermission` donde hay multi-consumidor.
   - **Enforcement:** los4 servicios empresa-scoped validan en `GET /:id`, `POST`, `PATCH` y en el filtro de `GET /` que la empresa pertenezca a `usuario_empresas` del usuario actual; sin asignaciones → no ven ni crean filas empresa-scoped. Helper compartido (un solo lugar).
6. **Vistas** `/app/{modulo}` ×8: toolbar (búsqueda, filtro activo, **selector de empresa** en las4 empresa-scoped, botón Nuevo), tabla paginada, modal CRUD, empty state, `requireViewPermission` por permiso, menú de secciones en sidebar, landing lista todas las secciones permitidas.
7. **JS** `public/js/{modulo}.js` ×8 (patrón `usuarios.js`: apiFetch, debounce, modal, toasts, paginación con `state.total`) — agregados a los globs lint/format de forma explícita.
8. **Tests:** pins de migración (8 tablas + índices críticos), seeder idempotente + admin con11 permisos, service tests (proveedores unique RFC + desactivación; productos empresa+SKU+enum; empresas/opciones filtrado por asignaciones), HTTP tests de permisos (403 sin permiso para cada recurso representativo), pins de vistas (8 existen, secciones del sidebar, selector de empresa), `empresa_id` filter behavior.

## Non-goals

- Precios por proveedor (`proveedor_productos`, `proveedor_servicios`).
- Flujo transaccional de OC/inventario (solicitudes, cotizaciones, órdenes, recepciones, facturas, pagos, movimientos, presupuestos).
- Estado global de "empresa activa" (opción ii del switcher).
- Editar/borrar monedas desde UI? → **Sí CRUD** (decisión: simetría; el seeder solo las crea).
- Restauración de paranoid (`deleted_at`) en UI.
- Cambios al módulo RBAC existente más allá del otorgo de permisos en seeder.

## Anti-goals

- Romper pins existentes de `appViews.test.js` (nonce, redirect, cascade, branding, sidebar icons/current, empty states, mojibake, logout, collapse…).
- Duplicar lógica de empresa-scoped en cada servicio sin helper compartido (crear helper de filtro/empresa en el task que corresponda).
- Scripts inline sin nonce; `fetch` crudo en vistas.
- Tocar vendors o `style.css`.

## Constraints

- Estilo: sin `;`, comillas simples, printWidth100; lint/format verdes (JS nuevos en globo explícito).
- DB tests con `RUN_DB_TESTS=1`; TDD RED→GREEN por task; checkpoints con comandos (sin git).
- `CACHE_NAME` bump por cada cambio en `public/`.
- Diseño B: tokens, topbar, sidebar con secciones, empty states, `apiFetch`.
- Contrato de errores existente (`CustomError`/`errorHandler`); nunca exponer `password`.

## Criterios de aceptación

1. `npm run db:migrate` crea las8 tablas (idempotente, guard incluido) y `npm run db:seed` crea catálogos base + admin con11 permisos (idempotente).
2. Cada recurso: CRUD HTTP completo respetando su permiso (403 sin él), únicos →409, `activo` filtra, empresa-scoped filtra por `empresa_id`.
3. Las4 vistas empresa-scoped muestran selector con la primera empresa **asignada** por defecto; cambio de empresa recarga la lista; usuario sin asignaciones ve **lista vacía + selector vacío** y el API devuelve vacío/403 según el caso (enforcement), sin errores.
4. Sidebar con secciones Sistema/Catálogos; menú por permisos server-rendered; landing sin romper.
5. Suite completa verde (93+ tests existentes + nuevos), lint/format, consola sin errores/404.
6. Ningún pin existente de `appViews.test.js` roto.

## Qué queda al builder

- Nombres exactos de índices FK/constraint calzando schema↔modelo (verificar los8 modelos existentes).
- Distribución de columnas en tablas de las vistas y textos de UI.
- Detalle de agrupación visual de secciones en sidebar/landing.
- Orden de tasks con sus tests (plan).
