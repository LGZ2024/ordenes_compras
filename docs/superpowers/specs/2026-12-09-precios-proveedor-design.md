# Diseño — Precios por proveedor (catálogo C)

**Fecha:** 2026-12-09
**Estado:** pendiente de aprobación
**Spec base:** `2026-12-09-catalogs-design.md` (mismas convenciones; cierra la opción C diferida)

## Intención y por qué

Las cotizaciones futuras necesitan saber qué ofrece cada proveedor y a qué precio. Este módulo añade las2 junctions del schema (`proveedor_productos`, `proveedor_servicios`) y la UI para mantener sus listas de precios desde la vista de Proveedores.

## Alcance —2 tablas (schema exacto)

| Tabla                 | PK compuesto                   | Campos de negocio                                                                                                                  | FKs                             |
| --------------------- | ------------------------------ | ---------------------------------------------------------------------------------------------------------------------------------- | ------------------------------- |
| `proveedor_productos` | (`proveedor_id`,`producto_id`) | `codigo_producto_proveedor`, `precio_unitario` (≥0), `moneda` (MXN default), `dias_entrega` (≥0), `cantidad_minima` (≥0), `activo` | proveedores, productos, monedas |
| `proveedor_servicios` | (`proveedor_id`,`servicio_id`) | `codigo_servicio_proveedor`, `precio_unitario`, `moneda`, `dias_entrega`, `activo`                                                 | proveedores, servicios, monedas |

CHECKs `precio_unitario`, `dias_entrega`, `cantidad_minima` ≥0; `updated_at ON UPDATE`; guards `tableExists`.

## Decisiones (calls del executor, patrón ya establecido)

| Decisión        | Elección                                                                                                                                                                                                                                                                             | Por qué                                                                                                  |
| --------------- | ------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------ | -------------------------------------------------------------------------------------------------------- |
| API             | **Anidada**: `GET/POST /api/proveedores/:id/productos`, `PATCH/DELETE /api/proveedores/:id/productos/:productoId` (+ `/servicios` idem) — todo bajo `requirePermission('proveedores:gestionar')`                                                                                     | Scope natural por proveedor; cero rutas nuevas sueltas; el menú no cambia                                |
| Permisos        | Rutas CRUD = `proveedores:gestionar`. **`GET /api/productos/opciones` y `/api/servicios/opciones` nuevos**, guard `requireAnyPermission(['proveedores:gestionar','productos:gestionar'])` (servicios idem)                                                                           | Regla builder-check Q3: quien consume el opciones tiene acceso; el gestor de precios consume el catálogo |
| Scoping empresa | `/opciones` de productos/servicios filtra por `empresaIdsDeUsuario` (regla estricta Q1: sin asignaciones → `[]`); **agregar fila exige que `producto.empresa_id` pertenezca al usuario** (`assertEmpresaAsignada`)                                                                   | Coherente con enforcement total existente                                                                |
| DELETE          | `activo=false` en la fila (patrón de desactivación), no borrado físico                                                                                                                                                                                                               | Historial de precios; consistencia con los8 catálogos                                                    |
| PK compuesto    | No editable desde UI; duplicado (mismo proveedor+producto) → **409** vía `toConflict`                                                                                                                                                                                                | Patrón de únicos                                                                                         |
| Vista           | **Dentro de `/app/proveedores`**: botón "Precios" por fila → dialog con tabla de precios del proveedor + formulario (select de producto desde `/api/productos/opciones` con etiqueta `sku — nombre (Empresa)`, precio, moneda, días entrega, cantidad mínima) + editar/baja por fila | Sin vista/ruta nueva; un solo JS crece                                                                   |
| Seed            | Ninguno (datos de usuario)                                                                                                                                                                                                                                                           | —                                                                                                        |

## Non-goals

- Cotizaciones/órdenes (módulos siguientes).
- Historial/auditoría de cambios de precio (solo `activo` + timestamps del schema).
- UI masiva de precios multi-proveedor (solo por proveedor).

## Constraints

- Mismos del plan de catálogos: TDD, sin `;`, globs explícitos para JS, `CACHE_NAME` bump en cambios de `public/`, `RUN_DB_TESTS=1`, pins existentes intactos, **nunca PowerShell para editar texto**.
- `apiFetch` en toda vista; Zod con `.nullable()` en opcionales.

## Criterios de aceptación

1. `db:migrate` crea las2 tablas (PK compuestos, CHECKs, ON UPDATE) — idempotente, con pins.
2. CRUD de filas de precio respeta `proveedores:gestionar` (403 sin él), duplicado →409, producto/servicio de empresa ajena →403, sin asignaciones →403 al agregar.
3. `/api/productos/opciones` responde200 a `proveedores:gestionar` (sin necesitar `productos:gestionar`), `[]` sin asignaciones,403 a quien no tiene ninguno de los dos permisos.
4. UI: dialog Precios desde Proveedores — lista, agrega, edita, da de baja; errores en toast; sin `password`/JWT en respuestas.
5. Suite completa verde, lint/format, ningún pin existente roto.

## Qué queda al builder

- Distribución de columnas en la tabla de precios del dialog.
- Textos/labels de UI.
- Orden de tasks con sus tests (plan).
