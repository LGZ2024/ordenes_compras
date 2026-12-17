# Salidas de inventario manuales — diseño corto

Fecha: 2026-12-16 · Aprobado: usuario ("vamos por A pero preparando para B" + "que el movimiento si tenga centro de coste")

## Contexto

Fase 1 (MVP) dejó entradas automáticas desde recepción ± ajustes. Existencias solo crecen salvo ajustes: falta la salida por consumo. Esta fase agrega **salida manual directa** (opción A) construida para que el flujo completo de solicitudes internas (opción B, fase futura sobre `solicitudes_inventario`) reutilice lo mismo sin rehacer.

## Alcance

### 1. `centro_costo_id` en el movimiento (migración guarded)

Migración `20261216600000-add-centro-costo-movimientos.cjs`: agrega columna nullable `centro_costo_id` a `movimientos_inventario` + FK `fk_movinv_centro_costo` a `centros_costos.id` + índice, todo con guards `information_schema` (columna/constraint/index existentes se omiten). `down` fail-closed (patrón del proyecto).

- Modelo `movimientos_inventario.js`: campo `centro_costo_id` nullable + asociación `belongsTo CentroCosto as 'centroCosto'`.
- Históricos (entradas ya posteadas) quedan NULL: no se reescribe historia.
- Por qué en el movimiento y no solo en la solicitud futura: reportes por centro de costo salen directo del movimiento, entrada/salida/ajuste consistentes; en B el centro del header de solicitud se copia al movimiento al surtir.

### 2. Helper compartido de descuento

En `inventario.service.js`, función interna `descontarExistenciaEnTx(transaction, { almacen, producto, cantidad, tipo, usuarioId, comentario, centroCostoId, detalleId = null, etapa = null })`:

- Lock `FOR UPDATE` de la fila existencia; sin fila o saldo < cantidad → `ConflictError('Existencia insuficiente')` (409).
- Crea el movimiento con los campos dados (costo null por ahora) y decrementa la fila en la misma tx.
- `registrarAjuste` (negativo) se refactoriza a usarla — **sin cambio de comportamiento** (tests actuales lo pinan).
- Preparación B: surtido futuro = misma llamada con `tipo='salida'`, `detalleId` y `etapa='surtido'` reales + FK `movimiento→solicitud_inventario_detalle` se agrega en migración de B.

Validación de centro (compartida por salida y ajuste cuando aplica): `CentroCosto.findOne({ where: { id, empresa_id: almacen.empresa_id, activo: true } })`; no encontrado → `ValidationError` 400.

### 3. `POST /api/inventario/salidas`

- Body (Zod `salidaSchema`): `almacen_id`, `producto_id`, `centro_costo_id` **requerido**, `cantidad` >0 máx DECIMAL(14,2), `comentario` opcional.
- Permiso: `inventario:gestionar` (mismo que ajustes; sin permiso nuevo).
- Valida: almacén existe y activo, empresa asignada al usuario (`assertEmpresaAsignada`), producto de la misma empresa que el almacén (activo o no), centro como §2.
- Postea movimiento `tipo='salida'` con centro, vía helper §2. Respuesta 201 con movimiento e includes (almacén/producto/centro/usuario).

### 4. Centro en entradas y ajustes existentes

- **Entrada automática**: `cargarOrdenEnviada` incluye `centro_costo_id` de la solicitud; el hook de recepción graba ese centro en el movimiento de entrada (NULL si la orden no trajera — defensivo).
- **Ajuste**: `centro_costo_id` opcional; si viene, misma validación §2; persiste en movimiento.
- **Listados**: `listMovimientos` suma filtro `centro_costo_id` e include `centroCosto` (id/clave/nombre). `listExistencias` sin cambio.

### 5. Vista `/app/inventario`

- Botón `Salida` por fila (junto a Ajuste) + dialog separado: cantidad, centro de costo (select requerido, opciones `GET /api/centros-costos/opciones?empresa_id=` cargadas al abrir), comentario.
- Se agrega `'inventario:gestionar'` a consumidores de `/api/centros-costos/opciones` (hoy: solicitudes/centros/presupuestos) — patrón any-permission existente.
- Tabla Movimientos: columna "Centro costo" (`clave`, `—` si null).
- Bump service worker v42→v43.

## Fuera de alcance

Flujo solicitud interna completo (opción B: solicitar/aprobar/despachar/recibir, traspasos entre almacenes), valuación promedio ponderado (costo de salida sigue `null`), devoluciones a proveedor, pagos/CxP, adjuntos. Existencias fase A = entradas − salidas − ajustes negativos + ajustes positivos: con salidas registradas el stock ya cuadra salvo conteos.

## Verificación

- Migración: `db:migrate` ×2 sin pendientes + pins (columna, FK, índice).
- HTTP DB: salida descuenta y persiste centro; sin centro →400; centro ajeno/inactivo →400; insuficiente/sin fila →409; sin permiso →403; almacén ajeno →403; entrada de recepción trae centro de la orden; ajuste con centro persiste y sin centro OK; filtro movimientos por centro. Regresión ajustes existentes (mismo helper).
- No-DB: pins vista (endpoint salidas, `data-salida`, dialog, columna centro).
- Final: lint, suite DB serial `-w 1`, rebuild `dist`, push.
