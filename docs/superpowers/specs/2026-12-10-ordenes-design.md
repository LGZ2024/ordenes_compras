# Diseño — Órdenes de compra

**Fecha:** 2026-12-10
**Estado:** aprobado en conversación (opción A elegida con "CON OPCION A"); pendiente confirmación del par doc+plan
**Spec base:** `2026-12-10-presupuestos-design.md` + `2026-12-10-cotizaciones-design.md` (convenciones) + schema `ordenes_compras.sql`

## Intención y por qué

Tercer eslabón ejecutable de la cadena: convertir la **cotización seleccionada** en una orden de compra con aprobación multi-nivel, y al **generarla** comprometer presupuesto (liberar reserva + comprometer) — sin esto la cadena se detiene en cotización y el presupuesto queda reservado para siempre.

## Alcance (4 tablas, schema exacto)

| Tabla                       | Notas clave del schema                                                                                                                                                                                                                                                                                                                                                                                                                                                          |
| --------------------------- | ------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| `ordenes_compra`            | folio `uq_ordenes_folio`; cita `solicitud_id + proveedor_id + cotizacion_id` con FK compuesta a cotizaciones; columna generada `cotizacion_orden_activa` + UNIQUE `uq_orden_cotizacion_activa` (**una orden activa por cotización**);7 estados; CHECKs de totales (`total = subtotal+impuestos−retenciones`), MXN→tc=1; `elaborado_por` NOT NULL                                                                                                                                |
| `orden_aprobaciones`        | multi-nivel (`nivel > 0`, UNIQUE por orden+nivel); decisión solo en orden `pendiente_aprobacion`; secuencia: niveles consecutivos desde1 todos `pendiente`; rechazo exige comentario; **al aprobar todos → orden `generada`; al rechazar → orden `rechazada`** (triggers `trg_orden_aprobacion_*`)                                                                                                                                                                              |
| `conceptos_orden_compra`    | cita `concepto_cotizacion_id + cotizacion_id` (FKs compuestas); UNIQUE (orden, concepto_cotizacion); **solo editable en borrador**; debe conservar catálogo (tipo/producto/servicio) + `precio_unitario` exactos y `cantidad ≤ cotizada`; impuestos **prorrateados** server-side con la fórmula EXACTA del trigger: `ROUND(base × cant/cotizada, 4)` y luego tasa (`×tasa/100`) o cuota (traslado→`impuestos`, retención→`retenciones`), `total = ROUND(cant×precio+imp−ret,4)` |
| `conceptos_orden_impuestos` | copia prorrateada de los impuestos de la cotización (FK a `conceptos_cotizacion_impuestos`), UNIQUE (concepto_orden, impuesto_cotizacion); CHECKs de matemática tasa/cuota/exento                                                                                                                                                                                                                                                                                               |

**Fuera de alcance:** `orden_documentos` (la tabla `documentos` no existe — paridad con `cotizacion_documentos`), cierre de facturación (`facturacion_cerrada_en` → liberación de compromiso — **módulo facturas**), recepciones/inventario, triggers.

## Máquina de estados (app-side, réplica de `trg_ordenes_completada_bu`)

```
borrador ──enviar_aprobacion──► pendiente_aprobacion ──todas aprobadas──► generada ──enviar──► enviada ──completar──► completada
   │                                │  rechazada ◄──decision rechazo
   └──cancelada ◄──────────────────┘ (y desde borrador)
```

- **create** → `borrador`, totales en0 (CHECK "Los totales de la orden se calculan desde sus conceptos"), exige: cotización `seleccionada` con paridad condición_pago/moneda/tc/fecha_vigencia ≥ fecha_orden, solicitud `proveedor_seleccionado`, **sin otra orden activa de la solicitud**.
- **enviar_aprobacion** (borrador→pendiente_aprobacion): ≥1 concepto vivo + aprobaciones asignadas consecutivas (min nivel1, count = max, todas `pendiente`).
- **decision** (solo en pendiente, secuencial, niveles anteriores aprobados): `rechazada` exige comentario → orden `rechazada`; última aprobada → orden `generada`.
- **generada→enviada→completada**: encadenan solicitud (`orden_generada`→`enviada_proveedor`→`completada`).
- **cancelar**: desde borrador o pendiente_aprobacion. **DELETE**: soft-delete solo en borrador.
- **En `generada` (hooks de presupuesto, mismo transaction):**
  1. **Liberación de reserva**: por cada presupuesto con reserva viva de la solicitud (`SUM(reservado)−SUM(liberaciones) > 0` → `liberacion_reserva` por ese monto).
  2. **Compromiso**: `Σ(cant×precio + impuestos_orden) × tipo_cambio × porcentaje_distribución/100`, agrupado por presupuesto destino (lookup mensual→anual `mes=0`, activo, empresa — idéntico al de reservas), `ROUND(...,2)` → `registrarMovimiento(tipo='comprometido')` con `orden_compra_id`. Sin destino → skip (paridad). Excede → rollback de la transición.
  3. Solicitud → `orden_generada` (solo si estaba `proveedor_seleccionado`).
- `enviada` → solicitud `enviada_proveedor`; `completada` → solicitud `completada`.

**Paridad pendiente (ledger):** el guard de schema _"La orden no tiene todas las cantidades recibidas"_ al pasar a `completada` depende de `recepciones` (módulo futuro) — **hoy se permite `completar` sin ese check**; el módulo de recepciones lo agregará.

## Approaches considerados

|                           | Alcance                                                                                     | Trade-off                                                  |
| ------------------------- | ------------------------------------------------------------------------------------------- | ---------------------------------------------------------- |
| **A) Completo (elegido)** | 4 tablas + máquina de estados + aprobaciones multi-nivel + hooks de presupuesto + UI + menú | La cadena queda funcional; toca presupuestos y solicitudes |
| **B) Mínimo**             | Solo borrador+conceptos                                                                     | Sin compromiso presupuestal ni flujo real — descarta       |
| **C) + facturación**      | Incluye cierre de facturación                                                               | Mezcla con módulo de facturas (siguiente) — descarta       |

## Decisiones (aprobadas)

| Decisión                   | Elección                                                                                                                                                                                                                                                                                                                                                                                                                                  |
| -------------------------- | ----------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| Enfoque                    | **A** completo                                                                                                                                                                                                                                                                                                                                                                                                                            |
| Permisos                   | `ordenes:gestionar` (CRUD, conceptos, enviar/cancelar/completar/enviar_aprobacion) + `ordenes:aprobar` (decisions) → admin =**18**. Lectura/lista/detalle y `/app/ordenes` aceptan **cualquiera de los dos**; acciones de gestión solo muestran/ejecutan con gestionar; decisiones con aprobar.                                                                                                                                           |
| Crear orden                | Desde solicitud en `proveedor_seleccionado` con su cotización seleccionada; **conceptos prefill de la cotización** (cantidades completas, editables **≤ cotizada**); totales server-side como en cotizaciones (cliente nunca envía totales)                                                                                                                                                                                               |
| Opciones del modal         | `GET /api/ordenes/opciones-solicitudes` (`requireAnyPermission(['ordenes:gestionar','ordenes:aprobar'])`): solicitudes `proveedor_seleccionado` de las empresas asignadas **sin orden activa** (excluye las que ya tienen orden no-cancelada/no-rechazada — evitando entradas muertas que harían409 al crear) **con su cotización seleccionada** (id, proveedor, moneda, tc, condición, vigencia) y sus renglones con `cantidad` cotizada |
| Aprobaciones               | Multi-nivel **asignables en borrador** (paridad schema): UI agrega aprobadores en orden (usuarios activos de la empresa de la solicitud — réplica del guard `trg_orden_aprobacion_ai`); decisiones secuenciales con `ordenes:aprobar`; rechazo con comentario                                                                                                                                                                             |
| Presupuesto                | Réplica app-side de `trg_ordenes_presupuesto_au` dentro de la transición a `generada` (liberación + compromiso con `registrarMovimiento` existente, locks incluidos)                                                                                                                                                                                                                                                                      |
| Triggers                   | App-side (política ledgerada, ruling establecido)                                                                                                                                                                                                                                                                                                                                                                                         |
| Módulo                     | `src/modules/compras` (`ordenes.service.js`, rutas/ctrl/schema propios)                                                                                                                                                                                                                                                                                                                                                                   |
| Vista                      | `/app/ordenes` en sección **Compras** (4ta entrada, icono `fa-clipboard` o `fa-file-text-o` — verificar FA4.7): visible para gestionar **o** aprobar; lista (folio, solicitud, proveedor, total, estado), dialog crear (solo gestionar), detalle con grill de conceptos editable en borrador + asignación de aprobadores (gestionar) + decisiones (aprobar) + transiciones gateadas por permiso, historial                                |
| Historial                  | Escrituras app-side en `historial_estados` (`entidad='orden_compra'`) al crear y en cada transición + `entidad='orden_aprobacion'` en decisiones                                                                                                                                                                                                                                                                                          |
| Borrado                    | `DELETE` soft-delete solo en `borrador` (409 fuera)                                                                                                                                                                                                                                                                                                                                                                                       |
| Completada sin recepciones | Permitida hoy; check de cantidades recibidas queda **ledgerado** para el módulo de recepciones                                                                                                                                                                                                                                                                                                                                            |

## Non-goals

- `orden_documentos`/adjuntos; cierre de facturación; recepciones/inventario; notificaciones; impresión/PDF; aprobación por montos (niveles fijos asignados, no por umbral); triggers.

## Constraints

- Convenciones: TDD, `empresaScope`/`assertEmpresaAsignada` vía solicitud, `apiFetch`, design B, `CACHE_NAME` bump (v21→v22), `RUN_DB_TESTS=1`, globs lint/format explícitos, **nunca PowerShell para texto**, pins existentes intactos.
- Zod `.nullable()`; sin `;`; lint/format; seeders idempotentes; modelo prematuro `ordenes_compra.js` alinear a la tabla (paridad con presupuestos: timestamps, sin paranoid si la tabla no lo tiene — **la tabla SÍ tiene `deleted_at` → paranoid: true**).

## Criterios de aceptación

1. `db:migrate` crea4 tablas (CHECKs, FKs compuestas, uniques, columna generada) — idempotente con pins; modelos alineados; `orden_documentos` NO se crea.
2. `db:seed` → admin con**18** permisos (pins actualizados en2 tests).
3. API: crear en borrador con paridad de cotización (moneda/tc/condición/vigencia →400/409), segunda orden activa de la solicitud →409, totales derivados (totales del cliente ignorados); conceptos: solo borrador, cantidad > cotizada →400, catálogo/precio alterados →400, impuestos prorrateados exactos; transiciones con guards →409; scope empresa →403.
4. Aprobaciones: asignar solo en borrador y solo usuarios activos de la empresa →400; decisión secuencial (nivel2 antes que1 →400), rechazo sin comentario →400; todas aprobadas → orden `generada` + **movimientos de presupuesto** (liberación+compromiso, contadores correctos) + solicitud `orden_generada`; rechazo → orden `rechazada`.
5. `generada→enviada→completada` encadenan solicitud; cancelar/delete solo en estados permitidos.
6. Vista `/app/ordenes` con crear/detalle/aprobaciones; menú Compras con4 entradas.
7. Suite completa verde, lint/format, ningún pin roto.

## Llamadas del builder-check (resueltas)

1. **Quién ejecuta una decisión → el aprobador ASIGNADO de ese nivel (identidad), que además debe tener `ordenes:aprobar`** (llamada nuestra, grounded: el trigger escribe `usuario_id = aprobador_id` en el historial — asume que actúa el asignado; el picker de aprobadores filtra usuarios activos de la empresa **con `ordenes:aprobar`** para que la orden nunca quede sin poder avanzar; sin permiso/otro usuario →403). _Cost if wrong: cambiar a "cualquiera con el permiso" toca guards+UI+tests en una task._
2. **Fórmula de prorrateo → la del trigger** (`ROUND(base × cant/cotizada,4)` luego tasa/cuota): el schema es autoridad — el doc corregido arriba. _Cost if wrong: dinero._
3. **Opciones excluye solicitudes con orden activa** (llamada nuestra): entradas que devolverían409 al crear no se ofrecen.
4. **Picker de aprobadores → endpoint nuevo** `GET /api/ordenes/aprobadores-opciones?empresa_id=` (`requireAnyPermission` con los2 permisos de ordenes): usuarios activos asignados a la empresa **con `ordenes:aprobar`** — `GET /api/usuarios` exige `usuarios:gestionar` y no sirve. _Cubre también el filtro del punto1._

## Qué queda al builder

- Distribución de columnas/labels y UX exacta del grill y del asignador de aprobadores.
- Orden de tasks (plan).
- Presentación del detalle (secciones vs pestañas).
