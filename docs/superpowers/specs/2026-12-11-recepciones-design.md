# Diseño — Recepciones de compra

**Fecha:** 2026-12-11
**Estado:** aprobado en conversación (opción A elegida con "procede con lo recomendado"); pendiente confirmación del par doc+plan
**Spec base:** `2026-12-10-ordenes-design.md` (convenciones + guard ledgerado) + schema `ordenes_compras.sql` + modelos ya existentes `recepciones.js` / `conceptos_recepcion.js`

## Intención y por qué

Cuarto eslabón de la cadena: registrar la **recepción real** de mercancía/servicio contra una orden en estado `enviada`, con líneas recibidas/rechazadas por renglón. Sin esto la orden no puede pasar a `completada` con honestidad (el guard de schema _"La orden no tiene todas las cantidades recibidas"_ queda **implementado aquí**) y facturas no tendrá contra qué validar.

## Alcance (2 tablas, schema exacto — ya existentes)

| Tabla                 | Notas clave del schema                                                                                                                                                                                                                                                                              |
| --------------------- | --------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| `recepciones`         | folio `uq_recepciones_folio`; `orden_compra_id` NOT NULL; `almacen_id` nullable (**sin inventario: queda NULL**); `fecha_recepcion` NOT NULL; `recibido_por` NOT NULL; estado `enum('parcial','completa','rechazada')` default `parcial`; **paranoid** (`deleted_at`); UNIQUE (id, orden_compra_id) |
| `conceptos_recepcion` | `cantidad_recibida >= 0`, `cantidad_rechazada >= 0` (CHECKs); UNIQUE (`recepcion_id`, `concepto_orden_id`); FKs compuestas: (recepcion_id, orden_compra_id) y (concepto_orden_id, orden_compra_id); CASCADE en recepción                                                                            |

**Fuera de alcance:** inventario (`movimientos_inventario`, etapa `recepcion_traspaso`, `almacen_id` efectivo), facturas/cierre, notificaciones, impresión/PDF, triggers (app-side por política).

## Paridad de triggers (réplicas app-side)

| Trigger schema                                             | Réplica app-side                                                                                                                                                                                                                                                                                                                                                                                     |
| ---------------------------------------------------------- | ---------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| `trg_recepciones_validacion_bi`                            | create solo si la orden está `enviada` → si no, **409** _"Solo se permiten recepciones para ordenes enviadas"_                                                                                                                                                                                                                                                                                       |
| `trg_recepciones_validacion_bu`                            | update (conceptos/observaciones/estado) solo con orden `enviada` → 409; **`rechazada` exige que ninguna línea tenga `cantidad_recibida > 0`** → si no, 409 _"Una recepcion con cantidades aceptadas no puede marcarse como rechazada"_                                                                                                                                                               |
| `trg_recepciones_validacion_bd`                            | sin delete físico: `DELETE` = soft-delete (paranoid), permitido mientras la orden esté `enviada`; fuera → 409                                                                                                                                                                                                                                                                                        |
| `trg_conceptos_recepcion_validacion_bi/bu`                 | líneas solo con orden `enviada` y recepción activa; recepción `rechazada` ⇒ todas las líneas con `cantidad_recibida = 0`; **cap bajo ruling R1**: `Σ cantidad_recibida` (recepciones no-rechazadas) + `cantidad_recibida` nueva ≤ `cantidad ordenada` → 400 _"La cantidad recibida excede la cantidad ordenada"_ (el trigger literal suma `recibida+rechazada` sobre TODAS las recepciones — ver R1) |
| `trg_conceptos_recepcion_validacion_bd`                    | sin borrado de líneas de recepción de orden `completada` (cubierto por el guard de orden `enviada` arriba)                                                                                                                                                                                                                                                                                           |
| `trg_recepcion_historial_ai/au`                            | historial `entidad='recepcion'` al crear y en cada cambio de estado (campos: `estado`, `recibido_por`) — escritura app-side en `historial_estados`                                                                                                                                                                                                                                                   |
| **Guard `completada`** (`trg_ordenes_validacion_bu` L1546) | en `ordenes.service.completar`: por cada concepto_orden vivo, `SUM(cantidad_recibida)` sobre recepciones (`estado <> 'rechazada'`, `deleted_at IS NULL`) `>= cantidad` → si falla, **400** _"La orden no tiene todas las cantidades recibidas"_ (validación NUEVA, ledgerada desde órdenes)                                                                                                          |

## Máquina de estados (app-side)

```
crear (orden enviada) ──► parcial ──┐
                       ├─► completa  (cobertura acumulada de la OC completa tras esta escritura)
                       └─► rechazada (todas las líneas con cantidad_recibida = 0)
```

- **Estado auto-calculado en el servicio** (no lo elige el usuario): tras crear/actualizar líneas, si el **acumulado de la OC** (todas las recepciones no-rechazadas) cubre todas las cantidades → esta recepción queda `completa`; si todas sus líneas tienen `cantidad_recibida = 0` → `rechazada`; si no → `parcial`. **No se reescribe el estado de recepciones anteriores** (siguen `parcial`; el guard de `completar` usa sumas, no el badge).
- **`rechazada` no es terminal**: si una edición posterior pone `cantidad_recibida > 0`, el recálculo la devuelve a `parcial` (el trigger-bu nunca ve un estado inconsistente porque el cliente no envía estado: el servicio siempre recalcula al final de la escritura).
- Nota: la OC puede tener **varias recepciones** (parciales) — no hay unique de una por orden; el guard de `completar` suma todas las no-rechazadas.

## Approaches considerados

|                                  | Alcance                                                  | Trade-off                                                           |
| -------------------------------- | -------------------------------------------------------- | ------------------------------------------------------------------- |
| **A) Recepción pura (elegida)**  | 2 tablas + guard de `completar` + vista + menú + permiso | Cadena recepciones→facturas limpia; `almacen_id`/inventario aparte  |
| B) A + movimientos de inventario | escribe `movimientos_inventario` por línea               | Inventaría el módulo de inventario dentro de recepciones — descarta |
| C) API-only                      | sin vista/menú                                           | Rompe el patrón de todos los módulos de la cadena — descarta        |

## Decisiones (aprobadas)

| Decisión             | Elección                                                                                                                                                                                                                                                                                                                                                                                                                                                              |
| -------------------- | --------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| Enfoque              | **A** recepción pura                                                                                                                                                                                                                                                                                                                                                                                                                                                  |
| Permisos             | `recepciones:gestionar` (CRUD + ver) → admin = **19** (18 + 1); **sin** permiso de aprobación (no hay flujo de aprobador en el schema)                                                                                                                                                                                                                                                                                                                                |
| Crear recepción      | Desde detalle de OC en estado `enviada` (botón "Registrar recepción") **o desde `/app/recepciones` con selector de órdenes enviadas**, para que `recepciones:gestionar` baste sin `ordenes:gestionar`; `GET /api/recepciones/opciones-ordenes` devuelve órdenes de empresas asignadas con conceptos y pendiente R1. Body: `orden_compra_id`, `fecha_recepcion`, `observaciones`, líneas `[{concepto_orden_id, cantidad_recibida, cantidad_rechazada, observaciones}]` |
| Líneas               | Prefill de los conceptos_orden vivos con pendiente = `cantidad − Σ cantidad_recibida` (recepciones no-rechazadas); **`cantidad_recibida ≤ pendiente`** — cap réplica del trigger ajustado bajo **ruling R1** (abajo)                                                                                                                                                                                                                                                  |
| `cantidad_rechazada` | Informativa por línea; **no consume pendiente** (rechazar = "no aceptado, sigue por recibir") — **ruling R1**; max `9999999999.99` para `DECIMAL(12,2)`                                                                                                                                                                                                                                                                                                               |
| Estado               | Auto (ver arriba); el usuario no lo envía                                                                                                                                                                                                                                                                                                                                                                                                                             |
| Folio                | `REC-{año}-{seq4}`; max+1 incluye soft-deleted; retry único **en transacción nueva** (MySQL REPEATABLE-READ conserva snapshot antiguo dentro de transacción fallida), secuencia por año                                                                                                                                                                                                                                                                               |
| `recibido_por`       | Usuario actual (siempre), empresa scope vía `orden.solicitud.empresa_id` (`assertEmpresaAsignada`)                                                                                                                                                                                                                                                                                                                                                                    |
| `almacen_id`         | Siempre NULL (sin UI de almacén)                                                                                                                                                                                                                                                                                                                                                                                                                                      |
| Transiciones de OC   | Al **crear recepción**: la orden permanece `enviada` (el guard de `completar` es quien exige recepción); no se encadena solicitud (ya `enviada_proveedor`)                                                                                                                                                                                                                                                                                                            |
| Historial            | `entidad='recepcion'` al crear + cambios de estado (patrón `writeHistorialRecepcion`)                                                                                                                                                                                                                                                                                                                                                                                 |
| Triggers             | App-side (política ledgerada)                                                                                                                                                                                                                                                                                                                                                                                                                                         |
| Módulo               | `src/modules/compras` (`recepciones.service.js`, rutas/ctrl/schema propios)                                                                                                                                                                                                                                                                                                                                                                                           |
| Vista                | `/app/recepciones` en sección **Compras** (5ta entrada, icono `fa-inbox` — verificar FA4.7): lista (folio, OC, fecha, recibido por, estado), detalle con grill de líneas (cantidad orden / pendiente / recibida / rechazada) + observaciones + historial + botones editar/eliminar según estado de OC y permiso; botón "Registrar recepción" también en el detalle de la OC                                                                                           |
| Borrado              | `DELETE` soft-delete solo con orden `enviada` (409 fuera)                                                                                                                                                                                                                                                                                                                                                                                                             |
| Guard de completar   | **Implementado en este módulo** en `ordenes.service.completar` (ver paridad arriba) — test nuevo en `ordenesHttp` + suite `recepcionesHttp`                                                                                                                                                                                                                                                                                                                           |

## Non-goals

- Inventario/movimientos/almacenes efectivos; facturas; notificaciones; PDF; aprobación de recepción; triggers; edición de recepción ya incluida en orden `completada`.

## Constraints

- Convenciones: TDD, `empresaScope`/`assertEmpresaAsignada`, `apiFetch`, design B, `CACHE_NAME` bump **v22→v24** (`VERSION 1.0.21→1.0.23`; v23/1.0.22 fue release inicial, auditoría añadió fixes públicos y requiere nuevo bump), `RUN_DB_TESTS=1`, globs lint/format explícitos (agregar `public/js/recepciones.js`), **nunca PowerShell para texto**, pins existentes intactos.
- Zod `.nullable()`; sin `;`; lint/format; seeders idempotentes (actualizar seed de permisos: admin18→**19**); modelos ya existentes: verificar alineación (paranoid ✓ timestamps ✓ — sin cambios salvo asociaciones nuevas).
- Fechas de compra: validar calendario real `YYYY-MM-DD` (no solo regex); presentar `fecha_recepcion` como date-only sin conversión UTC→local que cambie el día.
- **Migración NUEVA** (el builder-check verificó: **las 2 tablas NO existen** — `20261211000000-create-ordenes.cjs` solo crea las4 de órdenes y ningún migration menciona `recepcion`): crear `recepciones` + `conceptos_recepcion` con CHECKs, uniques, FKs compuestas e `idx_recepciones_orden` (schema L573-610), `down()` fail-closed (ruling establecido). Los triggers **NO** se crean (política app-side).

## Criterios de aceptación

1. Modelos/asociaciones: `Recepcion` (orden, líneas, historial) y `ConceptoRecepcion` (recepción, concepto_orden) agregados a `ordenes.service`-scope de includes; sin tablas nuevas salvo diff real.
2. `db:seed` → admin con **19** permisos (pins actualizados en tests).
3. API create: orden no `enviada` →409; concepto de otra orden/empresa o línea duplicada →400; `cantidad_recibida > pendiente` →400; cantidad fuera de DECIMAL(12,2) →400; fecha imposible →400; estado auto correcto (`completa`/`parcial`/`rechazada`); folio `REC-` único con retry de transacción; totales de línea ≤ pendiente.
4. Update: solo con orden `enviada` →409; estado siempre recalculado por el servicio (`rechazada` solo con todas las líneas en0; editar hacia recibida>0 la devuelve a `parcial` — sin endpoint que acepte estado del cliente); soft-delete solo con orden `enviada`.
5. `completar` de OC: sin recepciones o con faltantes →400 _"La orden no tiene todas las cantidades recibidas"_; con todo recibido →200 (encadena solicitud como hoy).
6. Scope empresa →403; sin permiso →403; usuario con solo `recepciones:gestionar` obtiene opciones de órdenes y crea recepción sin `ordenes:gestionar`; opciones limitadas a empresas asignadas y estados enviados con pendiente; lista con search por folio + filtro estado + paginación.
7. Vista `/app/recepciones` con crear/detalle/historial; menú Compras con **5** entradas; SW v24; landing link.
8. Suite completa verde, lint/format, ningún pin roto.

## Llamadas del builder-check (resueltas)

1. **Tablas inexistentes → migración nueva** (hecho: constraint corregido arriba; verificado:0 matches `recepcion` en `src/db/migrations`).
2. **Cap vs guard → R1 (aprobado por el usuario)**: el rechazo **no consume** — cap app-side = `Σ cantidad_recibida` sobre recepciones no-rechazadas + nueva línea ≤ cantidad; guard de `completar` intacto (`Σ recibida` no-rechazadas ≥ cantidad). Desvío deliberado del trigger literal (que suma `recibida+rechazada` sobre todas): el literal es un deadlock (cualquier `cantidad_rechazada > 0` clava la OC en `enviada` sin completar ni cancelar); local no instala triggers (0 en BD viva); negocio = re-envío hasta cumplir.
3. **`completa` = acumulada sobre la OC, sin retro-actualizar recepciones anteriores** (llamada nuestra: el badge es informativo; el guard usa sumas).
4. **`rechazada` no es terminal; estado siempre auto** (llamada nuestra: el cliente nunca envía estado → la paridad del trigger-bu se sostiene por construcción; AC4 ajustado).

## Qué queda al builder

- Distribución de columnas/labels y UX exacta del grill de recepción.
- Orden de tasks (plan).
- Presentación del detalle (secciones vs pestañas).
- Si conviene listar recepciones por OC dentro del detalle de OC o solo en `/app/recepciones`.
