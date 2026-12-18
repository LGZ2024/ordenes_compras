# Solicitud directa + reparto por producto Implementation Plan

> **For agentic workers:** REQUIRED SUB-SKILL: Use superpowers:subagent-driven-development (recommended) or superpowers:executing-plans to implement this plan task-by-task. Steps use checkbox (`- [ ]`) syntax for tracking.

**Goal:** Dos flujos de solicitud (con cotización / directa sin cotización) y distribución por centro de costo por producto en el alta.

**Architecture:** Migración agrega `requiere_cotizacion` + `proveedor_id` a solicitudes. La orden directa se genera creando una cotización interna `seleccionada` desde la solicitud y reutilizando `createOrden`. El reparto por concepto ya existe en BD/detalle; el alta pasa a capturarlo por concepto.

**Tech Stack:** Node 24, Express 5, Sequelize/MySQL, Zod, EJS + JS vanilla, Jest (DB con `RUN_DB_TESTS=1`).

**Spec:** `docs/superpowers/specs/2026-12-17-solicitud-directa-reparto-producto-design.md`

## Global Constraints

- Defaults existentes = con cotización (`requiere_cotizacion=true`); compatibilidad total hacia atrás.
- Directa: `proveedor_id` requerido y cada concepto con `precio_estimado > 0`.
- Con cotización: `proveedor_id` vacío; `precio_estimado` nulo/0 permitido; al aprobar no reserva conceptos sin precio en vez de lanzar error.
- Reparto por concepto: suma 100%, sin centro duplicado por concepto (regla dura existente).
- Cotización interna directa: `numero_cotizacion = DIRECTA-<folio>`, estado `seleccionada`, sin impuestos.

## Review Focus

- Directa con precio 0/nulo o sin proveedor → 400 (no debe llegar a orden).
- Cotizar una solicitud directa → 409.
- Orden directa duplicada (segunda llamada) → 409, sin cotizaciones internas duplicadas.
- Reparto por concepto con suma ≠ 100 o centro duplicado → 400.
- Con cotización y precio nulo: aprobar no debe romper ni reservar montos negativos.

---

### Task 1: Migración + modelo + schema por flujo

**Files:**
- Create: `src/db/migrations/<ts>-add-flujo-solicitudes.cjs` (patrón de migraciones recientes: `up`/`down` con `queryInterface.addColumn`, FK proveedor)
- Modify: `src/models/solicitudes_compras.js` (campos + `belongsTo Proveedor as proveedor` en `src/config/modelAssociations.js`)
- Modify: `src/modules/compras/validation/solicitud.schema.js`

**Interfaces:**
- Consumes: modelo `Proveedor` existente.
- Produces: `SolicitudCompra.requiere_cotizacion` (boolean), `SolicitudCompra.proveedor_id` (int|null); schemas aceptan `requiere_cotizacion`/`proveedor_id` y `conceptos[].distribuciones` opcional `[{centro_costo_id, porcentaje}]`.

- [ ] Test rojo: schema directa sin proveedor/precio → inválido; con cotización precio nulo → válido.
- [ ] Migración + modelo + schema con superRefine por flujo.
- [ ] Correr test focal; commit.

### Task 2: Servicios solicitud (crear/editar/aprobar/cotizar/reparto)

**Files:**
- Modify: `src/modules/compras/services/solicitudes.service.js`
- Modify: `src/modules/compras/services/cotizaciones.service.js` (`assertSolicitudCotizable`: rechazar directas)

**Interfaces:**
- Consumes: campos Task 1; `assertRepartoValido` existente.
- Produces: create/update persisten flujo+proveedor y reparto por concepto (o global legacy); aprobar con cotización sin precio reserva solo conceptos con precio; incluye `proveedor` en detalle/lista.

- [ ] Tests rojos HTTP: crear directa sin proveedor/precio 400; aprobar con cotización precio nulo 200; cotizar directa 409; reparto por concepto persiste % distintos.
- [ ] Implementar cambios mínimos en servicio.
- [ ] Suite solicitudes/cotizaciones en verde; commit.

### Task 3: Orden desde solicitud directa

**Files:**
- Modify: `src/modules/compras/services/ordenes.service.js` (opciones + `crearOrdenDesdeSolicitudDirecta`)
- Modify: `src/modules/compras/routes/ordenes.routes.js`, controller asociado
- Modify: `public/js/ordenes.js` (rama directa en generación)

**Interfaces:**
- Consumes: solicitud directa aprobada (Task 2), `createOrden` actual.
- Produces: `POST /api/ordenes/desde-solicitud {solicitud_id, fecha_orden, fecha_entrega?}` → crea cotización interna seleccionada + orden; opciones incluyen directas aprobadas con bandera.

- [ ] Test rojo HTTP: orden directa genera cotización interna seleccionada y orden; segunda llamada 409.
- [ ] Implementar servicio/ruta/UI mínima.
- [ ] Suite órdenes en verde; commit.

### Task 4: UI solicitudes (flujo + reparto por producto)

**Files:**
- Modify: `src/views/app/solicitudes.ejs`, `public/js/solicitudes.js`
- Modify: `public/service-worker.js` (bump)

**Interfaces:**
- Consumes: payload Task 2 (`requiere_cotizacion`, `proveedor_id`, `conceptos[].distribuciones`).
- Produces: selector de flujo, proveedor condicional, precio requerido solo en directa, mini-reparto por concepto en alta (default centro principal 100%); detalle muestra flujo/proveedor.

- [ ] Aserciones vistas: select flujo/proveedor/reparto por concepto presentes; reparto global del alta retirado.
- [ ] Implementar UI + payload.
- [ ] Lint/formato/tests vistas/build; commit.

## Self-review

- Spec §Datos→Task 1; §Validación/Servicios→Tasks 1-3; §UI→Task 4; §Verificación→tests en cada task. Sin gaps.
- Tipos consistentes: `requiere_cotizacion` boolean, `proveedor_id` int|null, `distribuciones` por concepto `[{centro_costo_id, porcentaje}]`.
