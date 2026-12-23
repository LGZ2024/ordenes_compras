# Flujo completo de compras: solicitud → recepción

Documento de referencia del sistema Órdenes de Compra. Describe el flujo
implementado en código, de principio a fin: **solicitud de compra →
cotizaciones → selección de proveedor → orden de compra → aprobación →
envío al proveedor → recepción → (anexo) factura, pago y cierre**.

- Fuente de verdad: código en `src/modules/compras`, `src/modules/inventario`,
  `src/modules/catalogs`, `src/models` y vistas en `public/js`.
- Fecha de verificación de este documento: 2026-12-17.
- Las rutas de pantalla son `/app/solicitudes`, `/app/cotizaciones`,
  `/app/presupuestos`, `/app/ordenes`, `/app/recepciones`, `/app/facturas`,
  `/app/pagos` e `/app/inventario` (`src/server/viewRoutes.js:42-58`).
- Las rutas de API se montan en `src/server/server.mjs:252-260`.

> Alcance: el tramo principal termina en la recepción y completar la orden
> (§7–§8). Los §9–§10 son el anexo posterior a la recepción (factura, CxP/pago,
> inventario interno), porque sin ellos el flujo queda contablemente abierto.

---

## 1. Mapa general

```mermaid
flowchart TD
    P[0 · Prerrequisitos<br/>empresa · usuarios/roles · catálogos · presupuestos] --> S
    S[1 · Solicitud de compra<br/>pendiente_revision] -->|aprobar + reserva presupuesto| A[aprobada]
    S -->|rechazar con motivo| SR[rechazada]
    A -->|1ª cotización creada| EC[en_cotizacion]
    EC -->|cotización recibida| CR[recibida]
    CR -->|seleccionar ganadora| PS[proveedor_seleccionado]
    PS -->|crear orden desde cotización seleccionada| OC[Orden: borrador]
    OC -->|enviar a aprobación · aprobadores en cadena| PA[pendiente_aprobacion]
    PA -->|última aprobación · libera reserva + registra compromiso| G[generada]
    PA -->|rechazo de un nivel| OR[rechazada]
    G -->|marcar enviada| E[enviada]
    G -->|enviar-proveedor: correo + PDF| E
    E -->|recepciones parciales o completas| R[Recepción]
    R -->|producto inventariable| INV[Entrada a inventario]
    R -->|cobertura total acumulada + completar manual| COMP[Orden completada]
    COMP --> F[9 · Factura del proveedor<br/>borrador → pendiente → aprobada]
    F -->|comprometido a real al aprobar| PR[Presupuesto: real]
    F --> CXP[CxP: saldo = total − aplicaciones]
    CXP --> PAG[Pago: borrador → procesado · saldo 0]
    F --> FIN[Cerrar facturación de la orden<br/>libera compromiso residual]
```

### 1.1 Diagrama de flujo operativo (desde la solicitud)

Cómo se realiza la operación paso a paso, por actor responsable, con las
decisiones y regresos posibles. El tramo principal termina al completar la
orden tras la recepción; la factura y el pago continúan según el anexo
(§9–§10) y el mapa anterior.

```mermaid
flowchart TD
    INICIO([Inicio: surge una necesidad de compra])

    subgraph SOL["Solicitante"]
        A1["Crear solicitud (§4)<br/>empresa, centro de costo, tipo material o servicio,<br/>justificación y conceptos; precio estimado opcional"]
        A2{"¿Datos y catálogo válidos?<br/>producto o servicio activo de la empresa"}
        A3["Corregir datos o conceptos<br/>y volver a guardar"]
        A1 --> A2
        A2 -->|No| A3 --> A1
    end

    subgraph APR1["Aprobador de la solicitud"]
        B1["Revisar solicitud<br/>estado pendiente_revision"]
        B2{"¿Aprueba la solicitud?"}
        B3["Rechazar con motivo (§4.3)"]
        B4{"¿Todos los conceptos tienen<br/>precio estimado?"}
        B5["Completar el precio estimado<br/>la solicitud sigue pendiente_revision"]
        B6["Aprobar y reservar presupuesto<br/>sin presupuesto destino: se omite<br/>sin disponible: aborta, corregir y reintentar"]
        B7["Solicitud aprobada"]
        B1 --> B2
        B2 -->|No| B3
        B2 -->|Sí| B4
        B4 -->|No| B5 --> B1
        B4 -->|Sí| B6 --> B7
    end

    subgraph COMPRAS["Compras · Cotizador y selector"]
        C1["Pedir cotización a cada proveedor (§6)<br/>crear cotización en borrador"]
        C2["Proveedor entrega precio, vigencia,<br/>días de entrega y condición de pago"]
        C3{"¿Términos completos y renglones iguales<br/>a lo solicitado, cantidad menor o igual?"}
        C4["Completar o corregir<br/>la cotización en borrador"]
        C5["Marcar cotización como recibida"]
        C6["Comparar ofertas<br/>precio, vigencia, entrega y condición de pago"]
        C7{"¿Hay una ganadora<br/>para seleccionar?"}
        C8["Rechazar la cotización<br/>y cotizar de nuevo"]
        C9["Seleccionar la ganadora<br/>solicitud: proveedor_seleccionado<br/>la ganadora anterior pasa a rechazada"]
        C10["Crear orden en borrador (§7)<br/>desde la cotización seleccionada<br/>folio OC, cantidad no mayor a la cotizada"]
        C11{"¿Cotización vigente<br/>y sin orden activa para la solicitud?"}
        C12["Corregir fecha o cantidad<br/>o regresar a comparar ofertas"]
        C13["Asignar aprobadores de la orden<br/>niveles consecutivos 1 a N"]
        C14["Enviar la orden a aprobación<br/>estado pendiente_aprobacion"]
        C1 --> C2 --> C3
        C3 -->|No| C4 --> C3
        C3 -->|Sí| C5 --> C6 --> C7
        C7 -->|No| C8 --> C1
        C7 -->|Sí| C9 --> C10 --> C11
        C11 -->|No| C12 --> C6
        C11 -->|Sí| C13 --> C14
    end

    subgraph APR2["Aprobadores de la orden · en cadena"]
        D1{"Aprobador del nivel actual<br/>¿aprueba?"}
        D2["Rechazo con comentario<br/>orden rechazada"]
        D3{"¿Es la última aprobación?"}
        D4["Registrar aprobación y<br/>pasar al siguiente nivel"]
        D5["Última aprobación: orden generada<br/>libera la reserva y registra el compromiso (§7.3)"]
        D1 -->|No| D2
        D1 -->|Sí| D3
        D3 -->|No| D4 --> D1
        D3 -->|Sí| D5
    end

    subgraph PROV["Envío y proveedor"]
        E1["Enviar-proveedor: correo con PDF (§7.4)<br/>puede repetirse, no cambia el estado"]
        E2["Marcar la orden como enviada<br/>requisito para poder recibir"]
        E3["Proveedor prepara y entrega<br/>la mercancía o presta el servicio"]
        E1 --> E2 --> E3
    end

    subgraph ALMACEN["Almacén · Recepción"]
        F1{"¿La orden ya está<br/>en estado enviada?"}
        F2["Esperar a que Compras<br/>marque la orden como enviada"]
        F3["Registrar recepción por concepto (§8)<br/>cantidad recibida no mayor al pendiente"]
        F4{"¿Es producto que<br/>controla inventario?"}
        F5["Entrada a inventario<br/>movimiento de entrada y suma de existencias"]
        F6["Registrar sin movimiento de inventario<br/>servicio o producto no inventariable"]
        F7["Calcular la cobertura acumulada<br/>parcial, completa o rechazada"]
        F8{"¿Cobertura total<br/>de toda la orden?"}
        F9["Completar manualmente la orden (§8.3)<br/>orden completada y solicitud completada"]
        F10(["Fin del tramo principal:<br/>recepción registrada y orden completada"])
        F1 -->|No| F2 --> F1
        F1 -->|Sí| F3 --> F4
        F4 -->|Sí| F5 --> F7
        F4 -->|No| F6 --> F7
        F7 --> F8
        F8 -->|No: siguiente entrega parcial| E3
        F8 -->|Sí| F9 --> F10
    end

    FINR(["Fin: solicitud rechazada"])
    FINO(["Fin: orden rechazada"])

    INICIO --> A1
    A2 -->|Sí: nace pendiente_revision| B1
    B3 --> FINR
    B7 -->|La 1ª cotización la pasa a en_cotizacion| C1
    C14 --> D1
    D2 --> FINO
    D5 --> E1
```

Notas del diagrama:

- Cada regreso (flechas «No») es una corrección del usuario responsable. Si
  el servidor rechaza por validación (`400`), permiso/empresa (`403`) o
  conflicto/saldo (`409`), la transacción se revierte y el documento conserva
  su estado anterior (§2).
- **Aceptar una solicitud la bloquea**: aprobada ya no se edita. Se cotiza
  dentro de lo solicitado (cantidad menor o igual, mismos productos/servicios,
  §6.2); un cambio de fondo requiere una solicitud nueva.
- **Enviar al proveedor ≠ marcar enviada** (§7.4): el correo con PDF puede
  repetirse en `generada` o `enviada` sin cambiar el estado, pero la recepción
  solo acepta órdenes `enviada`.
- La cantidad marcada como rechazada en una recepción es informativa: no
  consume el pendiente ni cuenta para la cobertura (§8.2).
- Completar la orden es un paso manual posterior a la recepción completa; la
  recepción por sí sola no la cierra (§8.3).

Cadena de documentos (cada uno cita al anterior; nada se crea solo):

```text
solicitudes_compras
  └─ conceptos_solicituds ──< distribuciones_centro_costo
  └─ solicitud_aprobaciones (nivel 1)
cotizaciones (solicitud_id)
  └─ conceptos_cotizacion (concepto_solicitud_id) ──< conceptos_cotizacion_impuestos
ordenes_compra (cotizacion_id + solicitud_id + proveedor_id)
  └─ conceptos_orden_compra (concepto_cotizacion_id) ──< conceptos_orden_impuestos
  └─ orden_aprobaciones (nivel 1..N)
recepciones (orden_compra_id)
  └─ conceptos_recepcion ──> movimientos_inventario (entrada) ──> inventario_existencias
facturas_proveedor (orden_compra_id)
  └─ conceptos_factura ──< conceptos_factura_impuestos
  └─ factura_documentos (PDF/XML)
pagos ──< aplicaciones_pago >── facturas_proveedor   (CxP derivada, sin tabla propia)
presupuestos_centro_costo ──< movimientos_presupuesto (reservado / comprometido / real)
```

Puntos clave de lectura:

1. **No hay documento «borrador» de solicitud.** Al crear la solicitud nace en
   `pendiente_revision`: crear = enviar.
2. **La cotización no tiene empresa propia**: hereda la empresa de su solicitud.
   La orden se autoriza igual, vía `orden.solicitud.empresa_id`.
3. **Nada avanza solo entre módulos.** Cada salto lo dispara una acción
   explícita (aprobar, seleccionar, crear orden, enviar, completar…), salvo la
   entrada a inventario, que ocurre en la misma transacción de la recepción.
4. **Los totales los calcula el servidor.** El cliente nunca envía
   subtotal/impuestos/total en cotizaciones, órdenes ni facturas.

---

## 2. Actores, permisos y reglas transversales

Todos los routers exigen sesión válida (`authenticate` + `loadActiveUser`) y,
después, el permiso indicado. Además, todo acceso está limitado a las
**empresas asignadas al usuario** (fuera de ámbito → `403`), y los cambios de
estado se ejecutan con bloqueo de fila (`LOCK.UPDATE`) dentro de transacción:
si dos usuarios actúan a la vez, el segundo recibe `409 Conflict`.

| Rol en el flujo | Permiso(s) | Qué puede hacer |
|---|---|---|
| Solicitante / gestor | `solicitudes:gestionar` | Crear, editar y borrar solicitudes; ajustar distribuciones por centro de costo |
| Aprobador de solicitud | `solicitudes:aprobar` | Aprobar o rechazar solicitudes en `pendiente_revision` |
| Cotizador | `cotizaciones:gestionar` | Crear y editar cotizaciones, marcarlas recibidas |
| Selector | `cotizaciones:seleccionar` | Elegir ganadora o rechazar cotizaciones |
| Presupuesto | `presupuestos:gestionar` | Altas, edición y borrado de presupuestos por centro/empresa/periodo |
| Gestor de órdenes | `ordenes:gestionar` | Crear órdenes, asignar aprobadores, enviar, completar, cancelar, enviar al proveedor |
| Aprobador de orden | `ordenes:aprobar` | Decidir **su** nivel; debe ser el usuario asignado a ese nivel |
| Almacén / recepción | `recepciones:gestionar` | Registrar recepciones contra órdenes enviadas |
| Facturación | `facturas:gestionar` / `facturas:aprobar` | Capturar, enviar y documentar facturas / aprobarlas o rechazarlas |
| Tesorería | `pagos:gestionar` | Pagos y aplicaciones a CxP |
| Inventario | `inventario:gestionar`, `inventario:solicitar` | Existencias, salidas, ajustes y solicitudes internas de almacén |

Reglas transversales (aplican a todo el flujo):

- **Folios generados por servidor**: `SOL-{año}-{seq 4}` (solicitud),
  `OC-{año}-{seq 4}` (orden), `PAG-{año}-{seq 4}` por empresa (pago).
- **Historial de estados**: cada transición escribe en `historial_estados`
  (`entidad`, `entidad_id`, estado anterior/nuevo, usuario, comentario, fecha).
  Editar o borrar un documento no escribe historial.
- **Errores**: validación de campos → `400`; sin permiso o empresa ajena →
  `403`; no encontrado → `404`; transición inválida, duplicado o saldo
  insuficiente → `409`.
- **Dinero**: montos con redondeo a 2 decimales; bases e impuestos por
  concepto/orden a 4 decimales. Impuestos: `traslado` suma, `retencion` resta,
  `exento` vale 0; en cuota, importe = base × tasa; en tasa, base × tasa / 100.
- **Tipo de cambio**: si la moneda no es MXN se exige `tipo_cambio_mxn > 0`;
  en MXN el tipo de cambio queda fijado en 1.

---

## 3. Paso 0 · Prerrequisitos

Antes de la primera solicitud deben existir (módulos `users`, `roles` y
`catalogs`, montados en `src/server/server.mjs:238-251`):

- **Empresa** y usuario asignado a ella, con rol y permisos del §2.
- **Centro de costo** perteneciente a la empresa (las solicitudes y los
  presupuestos cuelgan de empresa + centro).
- **Presupuesto** del centro para el periodo (§5). Es conveniente, pero no
  obligatorio: si no hay presupuesto, la reserva se omite en silencio (§4.3).
- **Catálogo activo para la empresa**: productos y/o servicios según el tipo
  de solicitud; unidades de medida.
- **Proveedor activo** (global) y, opcionalmente, sus **precios** por
  producto/servicio: solo se usan como sugerencia visual al cotizar, el
  servidor no los impone.
- **Moneda** y **condición de pago** (esta última se exige al recibir una
  cotización, §5.2).
- **Almacén activo** de la empresa, solo si se recibirán productos
  inventariables (§8).

---

## 4. Paso 1 · Solicitud de compra

Pantalla `/app/solicitudes`; API `/api/solicitudes`
(`src/modules/compras/routes/solicitudes.routes.js`).

### 4.1 Estados y transiciones

ENUM (`src/models/solicitudes_compras.js:46-59`):

```text
pendiente_revision → aprobada ──(1ª cotización)──> en_cotizacion
        │                                         → proveedor_seleccionado
        │                                         → orden_generada
        │                                         → enviada_proveedor
        │                                         → completada
        └→ rechazada (terminal; exige motivo)
```

| Acción | Endpoint | Permiso | Condición |
|---|---|---|---|
| Crear | `POST /api/solicitudes` | gestionar | Nace en `pendiente_revision` |
| Editar | `PATCH /api/solicitudes/:id` | gestionar | Solo en `pendiente_revision` |
| Borrar (lógico) | `DELETE /api/solicitudes/:id` | gestionar | Solo en `pendiente_revision` |
| Reparto por renglón | `PUT /api/solicitudes/:id/distribuciones` | gestionar | Solo en `pendiente_revision` |
| Aprobar | `POST /api/solicitudes/:id/aprobar` | aprobar | Solo en `pendiente_revision`; reserva presupuesto |
| Rechazar | `POST /api/solicitudes/:id/rechazar` | aprobar | Solo en `pendiente_revision`; motivo obligatorio |
| Listar / ver | `GET /api/solicitudes`, `GET /:id` | gestionar o aprobar | Ámbito = empresas del usuario |
| Opciones para cotizar | `GET /api/solicitudes/opciones` | cotizaciones:gestionar o solicitudes:gestionar | Devuelve solicitudes aprobadas con conceptos |

No existen endpoints de «cancelar» ni «cerrar» solicitud.

### 4.2 Contenido mínimo al crear

Obligatorios: `empresa_id`, `centro_costo_id` (de esa empresa), `tipo`
(`material` o `servicio`), `descripcion`, `justificacion`, `fecha_solicitud` y
al menos un concepto. Opcionales: `fecha_requerida`, `distribuciones`.

Cada renglón (`conceptoSchema`, `validation/solicitud.schema.js`):

- `tipo_concepto`: `producto` o `servicio`, y **exactamente una** referencia:
  producto XOR servicio, del catálogo **activo de la misma empresa**.
- `descripcion`, `cantidad > 0`.
- Opcional: `precio_estimado ≥ 0`, `unidad_medida_id`, `moneda_estimacion`
  (3 letras, default `MXN`) y su tipo de cambio estimado (en MXN debe ser 1).

Al crear se fijan `solicitante_id`, el folio `SOL-…` y el historial
`null → pendiente_revision` («Solicitud creada»).

### 4.3 Distribución por centro de costo y reserva al aprobar

Cada concepto se reparte entre centros de costo (`distribuciones_centro_costo`):

- Sin reparto explícito: un único centro (el de la solicitud) al 100 %.
- Con reparto: la suma por concepto debe ser 100 % (tolerancia 0.001), sin
  centros duplicados. Al crear/editar basta un reparto global; con
  `PUT /distribuciones` se ajusta **por renglón** y se exigen centros activos.

> **Regla dura (reparto):** el mismo centro de costo **no puede seleccionarse
> dos veces dentro del reparto de un concepto**. Se aplica en tres capas: el
> front deshabilita las opciones ya elegidas en los demás selects del reparto,
> el backend valida duplicados (`400`, `assertRepartoValido` y el chequeo por
> renglón de `PUT /distribuciones`) y la BD lo impide con el único
> `(concepto_solicitud_id, centro_costo_id)`. El mismo centro **sí** puede
> aparecer en conceptos distintos (cada renglón tiene su propio reparto).

**Al aprobar** ocurre todo o nada (misma transacción):

1. La solicitud pasa a `aprobada`, se registra la aprobación nivel 1
   (`solicitud_aprobaciones`, único nivel) y el historial.
2. **Reserva presupuestal**: por cada concepto se calcula
   `(cantidad × precio_estimado + impuestos traslado) × tipo_cambio × %reparto`
   y se registra un movimiento `reservado` contra el presupuesto destino (§5.3).
   En flujo directo suma los impuestos traslado persistidos del concepto; en
   con-cotización (sin impuestos persistidos) solo la base.
   - Todos los conceptos deben tener `precio_estimado`: si falta uno, la
     aprobación aborta con `400` (el precio es opcional al crear, obligatorio
     de facto al aprobar).
   - **Presupuesto obligatorio por centro**: si el centro no tiene presupuesto
     del periodo (mensual o anual), la aprobación aborta con `400` nombrando
     el centro (`assertPresupuestoConfigurado`). Todo centro con distribución
     debe tener presupuesto configurado antes de operar.
   - Si hay presupuesto pero no alcanza el disponible, la aprobación falla con
     centro, disponible, solicitado y faltante, y se revierte el estado.

### 4.4 Qué queda bloqueado tras decidir

Aprobada o rechazada, la solicitud ya no se puede editar, borrar ni
redistribuir (los renglones quedan inmutables). La cotización no modifica los
renglones de la solicitud: solo los cita (§5).

---

## 5. Universo previo transversal · Presupuesto

Pantalla `/app/presupuestos`; API `/api/presupuestos`
(`src/modules/compras/routes/presupuestos.routes.js`). No es un paso del
documento-compra, sino la bolsa de dinero que el flujo va consumiendo.

### 5.1 Modelo

Un presupuesto por `(empresa, centro de costo, año, mes)`, con `mes = 0` para
el anual y `1–12` para el mensual. Contadores: `monto_asignado`, `reservado`,
`comprometido`, `real`, y `disponible = asignado − reservado − comprometido −
real` (derivado al leer). Solo se puede editar `monto_asignado` o `activo`;
bajar el asignado por debajo de lo reservado/comprometido/real, o desactivar
con saldos, se rechaza con `409`. Borrar exige cero movimientos.

| Endpoint | Permiso | Nota |
|---|---|---|
| `GET /api/presupuestos` | gestionar | Filtros: año, activo |
| `POST /api/presupuestos` | gestionar | Exige empresa+centro válidos; duplicado de periodo → 409; respuesta siempre arreglo de presupuestos creados (1 o multi-centro, monto dividido en partes iguales en multi) |
| `GET /api/presupuestos/:id`, `GET /:id/movimientos` | gestionar | Detalle y libro de movimientos |
| `PATCH /api/presupuestos/:id` | gestionar | Solo monto y/o activo |
| `DELETE /api/presupuestos/:id` | gestionar | Solo si no tiene movimientos |

### 5.2 Movimientos (quién los dispara)

No hay endpoints para reservar o comprometer: los crea el código de otros
módulos mediante `registrarMovimiento()` (`presupuestos.service.js`), con
bloqueo de fila y verificación de saldo.

| Tipo | Efecto | Disparador |
|---|---|---|
| `reservado` | reservado += | Aprobar la solicitud (§4.3) |
| `liberacion_reserva` | reservado −= | Última aprobación de la orden (§7.3) |
| `comprometido` | comprometido += | Última aprobación de la orden (§7.3) |
| `comprometido_a_real` | comprometido −=, real += | Aprobar la factura (§9.2) |
| `liberacion_compromiso` | comprometido −= | Cerrar facturación de la orden (§9.3) |
| `reserva_a_compromiso` | reservado −=, comprometido += | Definido, sin uso actual (ver §11) |

### 5.3 Presupuesto destino

Para un concepto se arma el pool del periodo de `fecha_requerida ||
fecha_solicitud`: primero las filas **mensuales activas** de empresa+centro en
FIFO y, si el disponible del mes no alcanza, continúa con las **anuales**
(`mes = 0`) también en FIFO. **Sin destino (cero filas) hay error** en los tres
disparadores (reserva §4.3, compromiso §7.3 y costo real §9.2): todo centro con
distribución debe tener presupuesto configurado (`assertPresupuestoConfigurado`),
y al exceder el disponible el error nombra centro, disponible, solicitado y
faltante.

---

## 6. Paso 2 · Cotizaciones

Pantalla `/app/cotizaciones`; API `/api/cotizaciones`
(`src/modules/compras/routes/cotizaciones.routes.js`).

### 6.1 Estados y transiciones

ENUM (`src/models/cotizaciones.js:76-80`): `borrador` (default), `recibida`,
`seleccionada`, `rechazada`.

```text
crear → borrador ──recibir──> recibida ──seleccionar──> seleccionada
              │                    │                        │
              └──────rechazar──────┴───rechazar──> rechazada
                                     seleccionada desplazada por otra → rechazada
```

| Acción | Endpoint | Permiso | Condición |
|---|---|---|---|
| Crear | `POST /api/cotizaciones` | gestionar | Solicitud en `aprobada` o `en_cotizacion`; nace `borrador` |
| Recibir | `POST /api/cotizaciones/:id/recibir` | gestionar | Solo desde `borrador`; exige términos completos |
| Seleccionar | `POST /api/cotizaciones/:id/seleccionar` | seleccionar | Solo desde `recibida`; desplaza a la ganadora anterior |
| Rechazar | `POST /api/cotizaciones/:id/rechazar` | seleccionar | Solo desde `borrador` o `recibida` |
| Editar / borrar | `PATCH`, `DELETE /api/cotizaciones/:id` | gestionar | Solo en `borrador` |
| Listar / ver | `GET /api/cotizaciones`, `GET /:id` | gestionar o seleccionar | Ámbito vía empresa de la solicitud |

> **Excepción importante (selección con orden):** al seleccionar otra cotización, la ganadora anterior que se desplaza pasa a `rechazada` — **pero si esa anterior ya generó una orden activa, ya no se puede cambiar: queda fija en `seleccionada`**. La operación se rechaza (409, `cotizaciones.service.js` valida `ordenes_compra` activa sobre la cotización destino y las desplazadas antes de mover estados). Ninguna cotización ligada a una orden activa admite cambio de estado.

### 6.2 Reglas al crear y recibir

Obligatorios al crear: `solicitud_id`, `proveedor_id` (activo),
`fecha_cotizacion` y ≥1 concepto. Una sola cotización por
`(solicitud, proveedor)`. La primera cotización mueve la solicitud
`aprobada → en_cotizacion`.

Cada renglón **cita obligatoriamente** un `concepto_solicitud_id` y debe ser
idéntico al solicitado en tipo, producto/servicio y descripción:

- `cantidad cotizada ≤ cantidad solicitada`; pueden omitirse renglones
  (cotización parcial) y un renglón citado no se repite en la misma cotización.
- **Sustitutos no permitidos en el servidor**: si el producto/servicio difiere
  del renglón solicitado, la API lo rechaza con `400` (aunque la interfaz
  histórica muestra una etiqueta «Sustituto», el backend no lo acepta). Ver §11.
- Editables: cantidad, precio unitario e impuestos. Los totales los calcula
  el servidor: base = cantidad × precio; por renglón,
  `total = base + traslados − retenciones`; la cabecera suma los renglones.

**Recibir** (`borrador → recibida`) exige además: ≥1 concepto,
`fecha_vigencia`, `dias_entrega`, `condicion_pago_id` y, si la moneda no es
MXN, `tipo_cambio_mxn > 0`.

### 6.3 Seleccionar la ganadora

Solo desde `recibida`. Al seleccionar:

1. Cualquier otra cotización `seleccionada` de la misma solicitud pasa a
   `rechazada` («Desplazada por otra selección»). La BD garantiza una sola
   ganadora por solicitud (columna generada única).
2. Si alguna de las afectadas ya alimenta una orden activa, se aborta (`409`).
3. La solicitud pasa a `proveedor_seleccionado`.

**Seleccionar no crea la orden**: la orden se crea manualmente en el paso
siguiente. Re-seleccionar otra cotización es posible mientras no haya orden
activa.

### 6.4 Cómo se trabaja una cotización (guía de captura)

Secuencia operativa para presentar el módulo:

1. La solicitud está **aprobada**. Se crea **una cotización por proveedor**
   (pueden coexistir varias de distintos proveedores para comparar ofertas;
   mismo proveedor + misma solicitud = duplicada).
2. Cada renglón **cita un concepto de la solicitud** (tipo, producto/servicio
   y descripción vienen bloqueados desde la solicitud) y se captura lo que
   cotiza el proveedor: cantidad y precio. Los impuestos se agregan por
   renglón con **+ Impuesto**.
3. Si el proveedor tiene precios configurados en
   **Proveedores → Precios**, el sistema sugiere el **precio de referencia**
   bajo el renglón (botón «Aplicar precio de referencia», solo si la moneda
   coincide con la moneda de la cotización).
4. **Recibir** marca la cotización como recibida (exige términos completos:
   vigencia, días de entrega, condición de pago y tipo de cambio si no es MXN).
5. **Seleccionar** la ganadora (ver 6.1/6.3 y la excepción de orden activa).

Campos del renglón (todos los conceptos traen `?` de ayuda en pantalla):

| Campo | Qué es / cómo se llena |
|---|---|
| Tipo | Producto o servicio; viene de la solicitud, no se cambia |
| Producto / Servicio | El cotizado; debe coincidir con el del renglón solicitado |
| Descripción | Texto del renglón de la solicitud (solo lectura) |
| Cantidad `*` | Lo que cotizas de ese renglón; **no mayor** a la solicitada |
| Precio unitario `*` | Lo que cobra el proveedor por unidad, **antes de impuestos** |
| Código `*` (impuesto) | Clave del impuesto (`IVA16`, `IEPS`, `ISR`…), sale en la cotización/factura del proveedor |
| Tipo `*` (impuesto) | **Traslado**: se suma (ej. IVA) · **Retención**: se resta de lo que se paga (ej. ISR retenido) |
| Factor `*` | **Tasa**: % sobre el importe · **Cuota**: monto fijo por unidad · **Exento**: sin impuesto |
| Tasa/Cuota `*` | Tasa → porcentaje (`16` = 16%); Cuota → monto fijo; Exento → vacío |
| Base | Calculada sola: cantidad × precio unitario (solo lectura) |

Ejemplo numérico (el de la pantalla): 10 uds × $150.00 = **base $1,500.00**;
IVA16 Tasa 16 → impuesto **$240.00**; total del renglón **$1,740.00**. La
cabecera muestra en vivo Subtotal / Impuestos / Retenciones / Total, y el
servidor siempre recalcula (lo capturado en base/importe del cliente se ignora).

Si el proveedor ajusta su oferta, no se edita la historia: **Nueva versión**
desde la cotización `recibida|rechazada` sin orden (copia conceptos e impuestos
a una v+1 en borrador; ver 6.1).

---

## 7. Paso 3 · Orden de compra

Pantalla `/app/ordenes`; API `/api/ordenes`
(`src/modules/compras/routes/ordenes.routes.js`). Es el contrato con el
proveedor y el documento contra el que se recibe y se factura.

### 7.1 Crear desde la cotización ganadora

Entrada mínima del cliente: `cotizacion_id`, `fecha_orden`,
`fecha_entrega` (opcional) y `conceptos[{concepto_cotizacion_id, cantidad}]`
(≥1, cantidad > 0 y ≤ cantidad cotizada, múltiplo de 0.01). Proveedor, moneda,
tipo de cambio, condición de pago, precios e impuestos se **copian de la
cotización**; el cliente no los envía.

Guardas de creación (si falla alguna → `409`):

1. La cotización está `seleccionada`.
2. La solicitud está `proveedor_seleccionado`.
3. `fecha_vigencia` de la cotización ≥ `fecha_orden` (si existe).
4. No hay otra orden activa para la misma solicitud (activa = distinta de
   `cancelada` y `rechazada`; también lo garantiza una columna única en BD).

Al crear: folio `OC-…`, estado `borrador`, historial `null → borrador`, sin
movimiento presupuestal todavía. Los impuestos se prorratean por renglón:
`base_prorrateada = base_cotizada × (cantidad ordenada / cantidad cotizada)`,
recalculando tasa/cuota sobre esa base (`exento` = 0). Total del concepto =
base + traslados − retenciones.

En `borrador` se puede editar (reemplaza conceptos completos), borrar
(borrado lógico) y asignar aprobadores.

### 7.2 Estados y transiciones

ENUM (`src/models/ordenes_compra.js:76-88`): `borrador`,
`pendiente_aprobacion`, `generada`, `enviada`, `completada`, `rechazada`,
`cancelada`. (`aprobada`/`rechazada` son estados de cada aprobación;
`parcial` es de la recepción, no de la orden.)

```text
borrador ──enviar-aprobacion──> pendiente_aprobacion ──última aprobación──> generada
   │                                   │                                     │
   │                                   └─cualquier rechazo─> rechazada       ├─enviar─> enviada ──completar──> completada
   └────────────────cancelar───────────┴─> cancelada                         └─enviar-proveedor (correo, sin cambio de estado)
```

| Acción | Endpoint | Permiso | Condición / efecto |
|---|---|---|---|
| Crear | `POST /api/ordenes` | gestionar | Desde cotización seleccionada (§7.1) |
| Asignar aprobadores | `PUT /api/ordenes/:id/aprobadores` | gestionar | Solo en `borrador`; niveles 1..N consecutivos |
| Enviar a aprobación | `POST /api/ordenes/:id/enviar-aprobacion` | gestionar | ≥1 concepto y aprobadores todos `pendiente` |
| Decidir un nivel | `POST /api/ordenes/:id/aprobaciones/:nivel/decidir` | aprobar | Ver §7.3 |
| Enviar (interno) | `POST /api/ordenes/:id/enviar` | gestionar | `generada → enviada`; sin correo |
| Completar | `POST /api/ordenes/:id/completar` | gestionar | Solo desde `enviada` con cobertura total (§8.3) |
| Enviar al proveedor | `POST /api/ordenes/:id/enviar-proveedor` | gestionar | En `generada` o `enviada`; correo + PDF, sin cambio de estado |
| Descargar PDF | `GET /api/ordenes/:id/pdf` | gestionar o aprobar | Cualquier estado |
| Cancelar | `POST /api/ordenes/:id/cancelar` | gestionar | Solo desde `borrador` o `pendiente_aprobacion` |
| Editar / borrar | `PATCH`, `DELETE /api/ordenes/:id` | gestionar | Solo en `borrador` |
| Opciones | `GET /opciones-solicitudes`, `GET /aprobadores-opciones` | gestionar o aprobar | Solicitudes listas para ordenar; aprobadores elegibles |
| Listar / ver | `GET /api/ordenes`, `GET /:id` | gestionar o aprobar | Ámbito vía empresa de la solicitud |

### 7.3 Aprobación multinivel (secuencial)

`orden_aprobaciones` guarda un nivel por aprobador (`pendiente`, `aprobada`,
`rechazada`). Reglas:

- Los niveles deben ser consecutivos desde 1, sin duplicados. Solo se asignan
  usuarios **activos**, de la empresa de la solicitud y con permiso
  `ordenes:aprobar`.
- Decide **exactamente el usuario asignado** a ese nivel (no basta el
  permiso), y solo si los niveles anteriores ya aprobaron y el suyo está
  `pendiente`. El rechazo exige comentario.
- Un rechazo → orden `rechazada` (terminal).
- La **última** aprobación pasa la orden a `generada` y, en la misma
  transacción, convierte la reserva en compromiso:

  1. Libera la reserva viva de la solicitud por presupuesto
     (`liberacion_reserva`).
  2. Registra `comprometido` por distribución de centro de costo:
     `(base + impuestos del concepto, sin retenciones) × tipo de cambio de la
     orden × %reparto`. Sin presupuesto destino, ese concepto se omite; si no
     alcanza el disponible, todo se revierte.
  3. La solicitud pasa `proveedor_seleccionado → orden_generada`.

### 7.4 Envío al proveedor (dos acciones distintas)

| | `POST /:id/enviar` | `POST /:id/enviar-proveedor` |
|---|---|---|
| Estado | `generada → enviada` | `generada → enviada` en tx corta previa al envío; si el SMTP falla, revierte a `generada` (con historial de reversión); si ya estaba `enviada`, responde `alreadySent` sin reenviar |
| Efecto | Marca interna; solicitud → `enviada_proveedor` | Genera PDF adjunto y envía correo al proveedor |
| Requisitos | — | Método, condición y moneda capturados en la orden + proveedor con `correo` (la UI avisa si falta) |
| Historial | Transición de estado | «Correo enviado al proveedor»; si el SMTP falla también queda el de reversión a `generada` |

El PDF (pdfkit) lleva folio, proveedor, condición de pago, moneda, conceptos,
subtotal/impuestos/retenciones/total y se descarga con `GET /:id/pdf` como
`OrdenCompra-{folio}.pdf`. En entornos que no son producción, el correo se
redirige a una dirección de desarrollo fija; solo con `MODE=production` llega
al correo real del proveedor.

> Atención operativa: las **recepciones solo aceptan órdenes `enviada`**.
> Una orden `generada` con correo enviado pero sin marcar «enviar» aún no se
> puede recibir (§8.1).

---

## 8. Paso 4 · Recepción (hasta aquí el tramo principal)

Pantalla `/app/recepciones`; API `/api/recepciones`
(`src/modules/compras/routes/recepciones.routes.js`),
todas con permiso `recepciones:gestionar`.

### 8.1 Contra qué se recibe

- Solo contra órdenes en estado **`enviada`** (bloqueadas con candado y
  verificando empresa). Una orden se puede recibir en **varias recepciones
  parciales** hasta cubrirla.
- `GET /api/recepciones/opciones-ordenes` lista las órdenes recibibles.
- Almacén: si se indica, debe estar activo y ser de la empresa de la orden.
  Es obligatorio cuando hay líneas inventariables (ver §8.4).

### 8.2 Cantidades y estado calculado

Por línea: `cantidad_recibida ≥ 0`, sin repetir concepto dentro de la
recepción, y `cantidad_recibida ≤ pendiente`, donde
`pendiente = cantidad ordenada − Σ ya recibido` en recepciones vivas no
rechazadas. La `cantidad_rechazada` es informativa: no consume pendiente ni
entra en ningún cálculo.

El cliente **nunca envía el estado**; se calcula al guardar (ENUM: `parcial`,
`completa`, `rechazada`):

- `rechazada` — ningún renglón recibió cantidad > 0.
- `parcial` — aún queda pendiente en al menos un concepto de la orden.
- `completa` — el acumulado (esta y recepciones previas) cubre todo lo
  ordenado. Ojo: que una recepción sea `completa` **no** completa la orden
  automáticamente (§8.3); y recepciones anteriores no se reescriben cuando
  llega una nueva (su estado quedó como estaba al guardarse).

CRUD: `GET /`, `GET /:id`, `POST /` (crear), `PATCH /:id` (editar),
`DELETE /:id` (borrado lógico). Editar solo permite observaciones si ya hubo
movimientos de inventario; borrar se bloquea si la recepción ya generó
entradas, y nunca revierte stock (las correcciones van por ajustes, §10.2).

### 8.3 Completar la orden (acción manual separada)

La interfaz sugiere completar cuando hay una recepción `completa` y la orden
sigue `enviada`, pero el cierre es otra llamada:
`POST /api/ordenes/:id/completar` (permiso `ordenes:gestionar`). Exige que la
suma de lo recibido (recepciones vivas, no rechazadas) cubra **cada** concepto
ordenado. Al completar: orden → `completada` y solicitud
`enviada_proveedor → completada`. Sin movimiento presupuestal.

### 8.4 Entrada a inventario (automática, en la misma transacción)

Al crear la recepción se registra, por cada línea de **producto** que
`controla_inventario` y con cantidad recibida > 0:

1. Un `movimientos_inventario` tipo `entrada`, con
   `costo_unitario_mxn = precio de la orden × tipo de cambio de la orden`,
   ligado al concepto de recepción (único: no se duplica).
2. La suma atómica a `inventario_existencias` (almacén, producto).

Los **servicios** —y los productos sin control de inventario— se reciben igual
(cuentan para cobertura, facturación y completar) pero **no generan
movimiento ni existencia**. En la interfaz el almacén se muestra como
«Sin almacén (servicios/no inventariable)».

No existe endpoint público de entradas: la única puerta de entrada es la
recepción. La edición de una recepción no vuelve a postear inventario.

**Resumen del tramo principal**

| En este punto ya ocurrió | Observación |
|---|---|
| Solicitud aprobada y luego `completada` | Su ciclo refleja el de la orden |
| Reserva liberada y compromiso registrado | Al generarse la orden |
| Mercancía recibida (parcial o total) | Contra orden `enviada` |
| Orden `completada` | Solo tras acción manual de completar |
| Stock actualizado | Solo productos inventariables, al recibir |

---

## 9. Anexo tras la recepción · Factura, CxP y pago

### 9.1 Factura del proveedor

Pantalla `/app/facturas`; API `/api/facturas`
(`src/modules/compras/routes/facturas.routes.js`).

Estados (ENUM): `borrador → pendiente_revision → aprobada`, con
`rechazada` (vuelve a `borrador` al editarse) y `cancelada` terminales.

| Acción | Endpoint | Permiso |
|---|---|---|
| Crear / editar | `POST /api/facturas`, `PATCH /:id` | gestionar (editar solo en `borrador` o `rechazada`) |
| Enviar a revisión | `POST /:id/enviar` | gestionar |
| Aprobar / rechazar | `POST /:id/aprobar`, `POST /:id/rechazar` (+motivo) | aprobar |
| Cancelar | `POST /:id/cancelar` (+motivo) | gestionar (no desde `aprobada`) |
| Documentos | `POST /:id/documentos`, `DELETE /:id/documentos/:documentoId`, `GET /:id/documentos/:documentoId/descargar` | Subir/borrar: gestionar · Descargar: gestionar o aprobar |
| Cerrar facturación | `POST /api/facturas/ordenes/:ordenId/cerrar-facturacion` | gestionar |
| Opciones / listar / ver | `GET /opciones-ordenes`, `GET /`, `GET /:id` | gestionar o aprobar |

Reglas de captura (conciliación contra la orden, por **cantidades**):

- Empresa, proveedor y moneda se heredan de la orden; el cliente no los envía.
  En el formulario, moneda, tipo de cambio, método y condición de pago (de la
  orden) y regímenes fiscales emisor/receptor (de proveedor/empresa) son
  **snapshot informativo**: se muestran bloqueados, sin marca de opcional, y
  no se pueden modificar desde la factura.
- Forma de pago del XML (catálogo SAT `c_FormaPago`): la clave `99` (Por
  definir) solo aplica con método `PPD` — con `PUE` se rechaza (hay que
  indicar cómo se pagó). Con `PUE`, la clave además debe corresponder al
  método de pago capturado en la orden (Transferencia→`03`, Efectivo→`01`,
  Cheque→`02`, Tarjeta→`04`/`28`, Depósito→`01`/`03`).
- Al crear/editar: cada línea ≤ cantidad ordenada del concepto, sin repetir
  conceptos. El `precio_unitario` lo captura el usuario **sin igualdad
  obligatoria** contra la orden (las diferencias de precio se absorben en el
  costo real, §9.2).
- Al **enviar** se endurece: la Σ de líneas de facturas `aprobada` +
  `pendiente_revision` (ajenas) + esta ≤ cantidad recibida (no rechazada) por
  concepto, y total > 0. Al **aprobar** se revalida lo mismo contra Σ recibida.
- Unicidad anti-duplicado: `(empresa, proveedor, serie, folio)` y `uuid_cfdi`
  únicos. Si se sube el XML y trae UUID distinto al capturado → `400`; si la
  factura no tenía UUID, se le asigna desde el XML.
- Impuestos: mandan los de la **orden** (el backend ignora el detalle que
  mande el cliente; en el form solo se muestran como resumen). Totales
  calculados por servidor. Documentos: solo PDF/XML reales por contenido,
  ≤ 10 MB; subir se permite en `borrador`, `pendiente_revision` y `aprobada`;
  borrar solo en `borrador`.

### 9.2 Efecto de aprobar la factura

En la misma transacción, **antes** de marcarla aprobada: el costo pasa de
`comprometido` a `real` por distribución de centro de costo,
`round2((base + traslados) × tipo de cambio de la factura × %)`, sin
retenciones (`comprometido_a_real`, entidad = orden). La orden debe estar
`enviada` o `completada` y sin facturación cerrada. La factura no mueve
inventario. Desde ese momento, la factura `aprobada` **es** la CxP: su saldo
es `total − Σ aplicaciones de pagos no cancelados`.

### 9.3 Cerrar la facturación de una orden

`POST /api/facturas/ordenes/:ordenId/cerrar-facturacion` solo con la orden
`completada` y sin facturas en `borrador`/`pendiente_revision`. Libera el
compromiso residual vivo (`liberacion_compromiso`) y sella
`facturacion_cerrada_en/por`: desde ahí no se pueden crear, editar, enviar ni
aprobar facturas de esa orden.

### 9.4 Pagos (CxP)

Pantalla `/app/pagos`; API `/api/pagos` (`src/modules/compras/routes/pagos.routes.js`),
todas con `pagos:gestionar`. Estados: `borrador`, `procesado` (solo cambia el
estado del pago), `cancelado` (terminal).

| Acción | Endpoint | Condición |
|---|---|---|
| Crear / editar | `POST /api/pagos`, `PATCH /:id` | Nace `borrador`, folio `PAG-…`; editar solo en `borrador` y nunca por debajo de lo aplicado |
| Facturas disponibles | `GET /api/pagos/facturas-disponibles` | Aprobadas, misma empresa/proveedor/moneda, saldo > 0 |
| Aplicar | `POST /:id/aplicar` | Pago `borrador`; monto ≤ saldo de la factura y ≤ saldo del pago; sin duplicar (pago, factura) |
| Quitar aplicación | `DELETE /:id/aplicaciones/:aplicacionId` | Solo en `borrador` |
| Procesar | `POST /:id/procesar` | Exige el pago 100 % aplicado |
| Eliminar comprobante | `DELETE /:id/documentos/:documentoId` | En `borrador` libre; en `procesado` exige `motivo` y deja asiento en el historial del pago |
| Cancelar | `POST /:id/cancelar` (+motivo) | Desde `borrador` o `procesado`; sus aplicaciones dejan de contar y el saldo de la factura se reabre |

Notas: aplicar en `borrador` ya **reserva** saldo (una factura con pagos
parciales queda con saldo hasta liquidarla con el siguiente pago). `procesar`
no cambia el estado de la factura: sigue `aprobada` con saldo derivado 0.
Moneda distinta de MXN exige tipo de cambio.

#### Pago parcial de una factura en dos pagos (ejemplo trabajado)

Factura `FAC-0002` (proveedor MANO NEGRA, orden `OC-2026-0002`), total
**$568.40 MXN**, saldo inicial $568.40. Se paga en dos pagos:

**Pago 1 — parcial ($300.00)**

1. Desde Facturas: botón **Pagar** (precarga empresa/proveedor/moneda y la
   factura) — o en Pagos → *Nuevo pago*, eligiendo empresa en el formulario.
2. Monto del pago: **300.00** → el campo *Monto a aplicar* se sincroniza (300).
3. Eliges **FAC-0002** como factura a aplicar (opcional: adjuntas comprobante).
4. Guardar → nace `borrador` → aplica $300 → como aplicó el **100 % del monto
   del pago**, se procesa solo.
5. Resultado: factura aplicada $300, **saldo $268.40**, sigue `aprobada`.

**Pago 2 — resto ($268.40)**

1. *Nuevo pago* → Monto **268.40**, factura **FAC-0002** (su saldo ya es 268.40).
2. Guardar → aplica y procesa igual.
3. Resultado: aplicado acumulado **$568.40**, **saldo $0** → factura liquidada
   (sigue `aprobada` con saldo 0; ya no aparece en *facturas disponibles*).

**Reglas que operan detrás:**

- Un pago solo se **procesa** cuando la suma de sus aplicaciones = su monto total.
- Una factura acumula aplicaciones de **muchos pagos**; cada aplicación en
  `borrador` ya **reserva** saldo (los demás pagos ven el saldo reducido).
- Cancelar un pago libera sus aplicaciones (el saldo de la factura se reabre);
  quitar una aplicación solo en `borrador`.
- Un solo pago también puede repartirse entre **varias facturas** (monto del
  pago > monto a aplicar a una), quedando en `borrador` con saldo por aplicar
  hasta completar.

---

## 10. Inventario (post-recepción y rama interna)

### 10.1 Entradas y existencias

Las existencias viven en `inventario_existencias`, una fila por
(almacén, producto) con `cantidad_existente` y `costo_promedio_mxn`. Todo
movimiento de stock queda registrado en `movimientos_inventario` (tipos:
`entrada`, `salida`, `ajuste_positivo`, `ajuste_negativo`, `merma`,
`devolucion_proveedor`), con usuario, costo unitario aplicado y, cuando
aplica, centro de costo y liga a la recepción o al detalle de solicitud.

El stock puede entrar por tres vías:

1. **Recepción de compra** (§8.4): automática en la misma transacción, al
   costo `precio_unitario × tipo_cambio_mxn` de la orden.
2. **Solicitud interna** (§10.3): al despachar/recibir según el tipo.
3. **Movimiento directo** (§10.5): manual desde el módulo de Inventario,
   sin solicitud previa.

### 10.2 Salidas y ajustes

Pantalla `/app/inventario` (pestañas Existencias y Movimientos); API
`/api/inventario` (`inventario:gestionar`): `GET /existencias`,
`GET /movimientos`, `POST /salidas`, `POST /ajustes`. Salidas y ajustes
negativos descuentan con chequeo de saldo (no se puede bajar de cero); son
la vía de corrección cuando una recepción ya posteó inventario y ya no
puede corregirse editando la recepción. La **salida** (consumo) exige
centro de costo y lo estampa en el movimiento; los demás tipos de
movimiento no llevan centro (el centro solo va en salida/consumo).

### 10.3 Rama interna: solicitudes de almacén

Flujo aparte del de compras (no pasa por cotización ni orden): el usuario con
`inventario:solicitar` crea una solicitud (`POST /`), y
`inventario:gestionar` la opera con `POST /:id/aprobar`, `POST /:id/rechazar`,
`POST /:id/despachar`, `POST /:id/recibir` y `POST /:id/cancelar`; el modelo
admite cierre total o `completada_parcial`. Pantalla
`/app/inventario-solicitudes`; API `/api/inventario/solicitudes`
(`src/modules/inventario/routes/solicitudes-inventario.routes.js`).

Tipos y su efecto al despachar (un solo despacho por solicitud; lo omitido
al despachar/recibir cuenta como 0):

| Tipo | Almacén destino | Centro de costo | Efecto |
|---|---|---|---|
| `consumo_interno` | — | Obligatorio | Sale del origen (`salida` con el centro) y cierra |
| `traspaso` | Obligatorio, ≠ origen (puede ser de otra empresa) | — | Sale del origen → `en_transito`; al recibir, entra al destino conservando el costo de salida |
| `ajuste` | — | — | Conteo físico: la cantidad indicada es la existencia deseada; delta + genera `ajuste_positivo`, delta − genera `ajuste_negativo` |
| `merma` | — | — | Sale del origen como `merma` y cierra |

Estados: `pendiente_aprobacion` → (`aprobada` | `rechazada` | `cancelada`)
→ despachar → `completada` / `completada_parcial` (o `en_transito` en
traspaso) → recibir → `completada` / `completada_parcial`. Cancelar solo
procede en pendiente/aprobada y sin movimientos. Al aprobar y al despachar
se revalidan almacenes, centro y productos activos.

### 10.4 Costo promedio ponderado (costo prom. MXN)

Cada fila (almacén, producto) tiene **un solo** costo promedio; no hay capas
FIFO. Al sumar entradas, el promedio se recalcula en el mismo upsert
(`src/modules/inventario/services/existencias.service.js`):

```
nuevo_promedio = (existencia × promedio_actual + cantidad_que_entra × costo_que_entra)
                 / (existencia + cantidad_que_entra)
```

Ejemplo: entran 10 @ $100 → saldo 10, prom. $100; entran 10 @ $120 →
saldo 20, prom. **$110**; sale 1 → saldo 19, prom. sigue $110 (la salida se
valúa al promedio vigente y no lo altera); entran 5 @ $90 → saldo 24,
prom. (19×110 + 5×90)/24 = **$105.8333**. El **valor** mostrado en la tabla
es `cantidad_existente × costo_promedio_mxn`.

Casos borde:

- Entrada **sin costo** capturado: el movimiento y la suma usan el promedio
  vigente de la fila; si no había fila previa, el costo queda en $0 hasta
  que entre una entrada con costo.
- Si el saldo llega a **cero**, la siguiente entrada con costo reinicia el
  promedio a ese costo (el término de la existencia previa vale 0).
- **Traspaso**: la entrada al destino conserva el costo de salida del origen
  y se promedia contra lo que el destino ya tenga (cada almacén lleva su
  propio promedio por producto).
- Recepción de compra: el costo de entrada es
  `precio_unitario × tipo_cambio_mxn` de la orden (§8.4), en MXN siempre.

### 10.5 Movimientos directos (sin solicitud)

Desde el módulo de Inventario (`inventario:gestionar`), botón **Nuevo
movimiento**: se elige tipo, almacén origen y uno o varios productos
(solo los que tienen existencia > 0 en ese almacén, con buscador), cada uno
con cantidad (y costo unitario en entrada/ajuste positivo). Tipos:
`entrada`, `salida` (con centro de costo obligatorio), `merma`,
`ajuste_positivo`, `ajuste_negativo` y `traspaso` (destino distinto al
origen, salidas y entradas en una sola operación). El lote completo se
registra en **una transacción**: si un renglón falla, no se aplica ninguno.
Endpoints individuales equivalentes: `POST /entradas`, `POST /mermas`,
`POST /salidas`, `POST /ajustes`, `POST /traspasos-directos` y el lote
`POST /movimientos-directos`; las filas Ajuste/Salida de la tabla de
existencias usan los individuales. Por renglón, la salida por renglón de
existencia registra el ajuste/salida sin pasar por solicitud. Para
`entrada`/`ajuste_positivo` también se pueden elegir productos **sin**
existencia previa (los tipos que descuentan siempre exigen saldo > 0). El
traspaso bloquea ambas existencias en orden `(almacén, producto)` y el lote
reintenta la transacción completa ante deadlock (1213).

### 10.6 Cantidades enteras vs. decimales (por unidad de medida)

La unidad de medida define si la cantidad admite fracción: el campo
`unidades_medida.permite_decimales` (Pieza y Caja nacen **enteras**; KG, LT,
M, TON, etc. permiten decimales) se configura en el catálogo de Unidades.
El backend lo valida en solicitud, cotización, orden, recepción, factura,
solicitudes de inventario y movimientos directos, con mensaje claro
(«"Producto" se maneja en cantidades enteras (unidad: pieza): captura un
número entero»); en la solicitud, la unidad elegida en el renglón manda
sobre la del producto. En los formularios el `step` del campo Cantidad se
ajusta (`1` entero / `0.01` decimal) según la unidad del producto o del
renglón. Los documentos ya creados no se revalidan.

---

## 11. Casos borde y ausencias verificadas en código

Hechos del código actual que conviene conocer antes de operar o desarrollar:

1. **Solicitud sin borrador**: se crea en `pendiente_revision`. No hay
   «guardar borrador» ni cancelar/cerrar solicitud o cotización.
2. **Sustitutos en cotización**: la interfaz puede mostrar la etiqueta
   «Sustituto», pero el servidor exige producto/servicio idéntico al renglón
   citado y rechaza cualquier sustitución con `400`.
3. **Sin presupuesto no hay error**: reserva y compromiso simplemente se
   omiten por concepto. El control presupuestal solo muerde cuando existe
   presupuesto destino y el disponible no alcanza.
4. **Cancelar una orden antes de generarse no libera nada**: `cancelar`
   (desde `borrador`/`pendiente_aprobacion`) y el rechazo de una aprobación
   no registran movimientos; la reserva de la solicitud queda como estaba y
   la solicitud permanece en `proveedor_seleccionado` (puede crearse otra
   orden si la cancelada/rechazada deja de contar como activa).
5. **`reserva_a_compromiso`** existe como tipo de movimiento, pero ningún
   servicio lo usa: el paso real es el par `liberacion_reserva` +
   `comprometido` (§7.3).
6. **Recepción `completa` ≠ orden `completada`**: sin la llamada manual de
   completar, la orden sigue `enviada` (y puede seguir recibiendo hasta su
   tope). Al editar una recepción no se repostea inventario; borrar una ya
   posteada está bloqueado y jamás revierte stock.
7. **Documentos huérfanos**: los modelos `solicitud_documentos`,
   `orden_documentos` y `pago_documentos` existen, pero ningún endpoint,
   servicio ni asociación los usa. Los únicos adjuntos operativos son los de
   la factura (§9.1).
8. **Versionado de cotizaciones no implementado**: `numero_version` y
   `cotizacion_anterior_id` solo existen en el modelo; el servicio no los
   usa (una cotización por solicitud+proveedor, §6.2).
9. **Correo fuera de producción** se redirige a una dirección interna fija
   (§7.4); el PDF nunca depende del correo (descarga directa disponible).
10. **El precio de la factura puede diferir del de la orden** (§9.1): la
    conciliación es por cantidades; la diferencia pega en el costo real del
    presupuesto, no en una alerta de precio.
11. **Aprobación de solicitud es de un solo nivel** y su aprobación dispara
    la reserva; no hay cadena de autorización como en la orden (§4.3, §7.3).

---

## 12. Checklist operativo de principio a fin

Ejemplo: compra de material inventariable, una orden, recepción total,
factura única y pago único.

1. **Preparación**: empresa, centro de costo, presupuesto del periodo,
   producto activo, proveedor activo con correo, moneda, condición de pago,
   almacén (§3).
2. **Solicitud**: crear con conceptos y precio estimado
   (`pendiente_revision`) → si hace falta, ajustar reparto por renglón.
3. **Aprobación**: aprobar (o rechazar con motivo). Al aprobar se registra la
   aprobación nivel 1 y la **reserva** (§4.3).
4. **Cotizaciones**: crear una por proveedor → completar términos →
   `recibir`. Puede haber parciales (menos renglones/cantidad).
5. **Selección**: `seleccionar` la ganadora; la solicitud queda
   `proveedor_seleccionado` (§6.3).
6. **Orden**: crear desde la ganadora (`borrador`), asignar aprobadores
   1..N, `enviar-aprobacion`, cada aprobador decide en orden; con la última
   aprobación la orden queda `generada` y la reserva pasa a **compromiso**
   (§7.3).
7. **Envío**: `enviar-proveedor` (correo + PDF) y marcar `enviar` para pasar
   a `enviada` (§7.4). Recuerde: sin este paso no se puede recibir.
8. **Recepción**: registrar lo recibido contra la orden `enviada`. Si es
   parcial, repetir hasta cubrir; las entradas de inventario se postean al
   guardar (§8.2, §8.4).
9. **Cierre de la orden**: con cobertura total, `completar`
   (orden y solicitud → `completada`) (§8.3).
10. **Factura**: capturar contra la orden, adjuntar PDF/XML, `enviar`,
    aprobar → el costo pasa a `real` y nace la CxP (§9.1–§9.2).
11. **Pago**: crear pago, `aplicar` a la factura por el total, `procesar`
    (§9.4). Saldo de la factura en 0.
12. **Cierre contable**: `cerrar-facturacion` sobre la orden para liberar el
    compromiso residual (§9.3).

Variantes frecuentes:

- **Compra de servicio**: igual, pero la recepción no pide almacén ni genera
  inventario; la factura y el pago siguen el mismo camino.
- **Recepciones parciales**: varias recepciones contra la misma orden; cada
  una válida por su pendiente; inventario entra por entregas.
- **Facturas parciales**: varias facturas contra la orden mientras la Σ
  facturada no supere lo recibido; cada una aprobada genera su propio saldo.
- **Pagos parciales**: aplicaciones parciales en uno o varios pagos hasta
  liquidar; `procesar` solo con el pago 100 % aplicado.

---

## 13. Índice de código por tramo

| Tramo | Rutas API | Servicio | Modelo(s) clave | Pantalla / JS |
|---|---|---|---|---|
| Solicitud | `src/modules/compras/routes/solicitudes.routes.js` | `services/solicitudes.service.js` | `solicitudes_compras`, `conceptos_solicituds`, `solicitud_aprobaciones` | `/app/solicitudes`, `public/js/solicitudes.js` |
| Cotización | `routes/cotizaciones.routes.js` | `services/cotizaciones.service.js` | `cotizaciones`, `conceptos_cotizacion`, `conceptos_cotizacion_impuestos` | `/app/cotizaciones`, `public/js/cotizaciones.js` |
| Presupuesto | `routes/presupuestos.routes.js` | `services/presupuestos.service.js` | `presupuestos_centro_costo`, `movimientos_presupuesto`, `distribuciones_centro_costo` | `/app/presupuestos`, `public/js/presupuestos.js` |
| Orden | `routes/ordenes.routes.js` | `services/ordenes.service.js`, `src/emails/ordenCompraPdf.js` | `ordenes_compra`, `conceptos_orden_compra`, `orden_aprobaciones` | `/app/ordenes`, `public/js/ordenes.js` |
| Recepción | `routes/recepciones.routes.js` | `services/recepciones.service.js` | `recepciones`, `conceptos_recepcion` | `/app/recepciones`, `public/js/recepciones.js` |
| Factura | `routes/facturas.routes.js` | `services/facturas.service.js`, `facturas.calc.js`, `factura-documentos.service.js` | `facturas_proveedor`, `conceptos_factura`, `factura_documentos` | `/app/facturas`, `public/js/facturas.js` |
| Pago | `routes/pagos.routes.js` | `services/pagos.service.js` | `pagos`, `aplicaciones_pago` | `/app/pagos`, `public/js/pagos.js` |
| Inventario | `src/modules/inventario/routes/` | `src/modules/inventario/services/` | `inventario_existencias`, `movimientos_inventario` | `/app/inventario`, `public/js/inventario.js` |

Montaje general de API y vistas: `src/server/server.mjs:238-262` y
`src/server/viewRoutes.js`. Asociaciones entre modelos:
`src/config/modelAssociations.js`.

---

## 14. Registro de cambios · auditoría dic 2026

Auditoría exhaustiva + re-auditorías de verificación (264 hallazgos cerrados;
suite completa verde al 2026-12-22). Resumen operativo de lo que cambió
respecto al texto previo de este documento:

- **Presupuesto duro por centro (§4.3, §5.3):** sin presupuesto del periodo
  (mensual o anual) ya no se aprueba nada con reparto a ese centro; el error
  nombra centro, disponible, solicitado y faltante. El pool FIFO continúa del
  mes al anual cuando el mes se agota.
- **Método de pago por catálogo:** `metodos_pago` (Transferencia, Depósito,
  Efectivo, Cheque, Tarjeta, Otro) con FK `metodo_pago_id` en solicitud, orden
  y pago; permiso `metodos_pago:gestionar`.
- **Pagos en un paso (§9.4):** el alta puede aplicar factura y subir
  comprobantes encadenando crear → aplicar → subir → procesar si quedó
  aplicado al 100 %, con guarda anti doble envío. Borrar comprobante de pago
  `procesado` exige motivo y deja historial.
- **Órdenes:** correo a proveedor idempotente (`alreadySent`) con compensación
  e historial de reversión si el SMTP falla; orden directa con compensación y
  purga de cotización interna stale; PDF con decimales de la moneda y TC si
  no es MXN. Ruta `aprobadores-opciones` eliminada: quien crea la orden es el
  aprobador nivel 1 (y debe tener `ordenes:aprobar`).
- **Seguridad/transversal:** CSRF firmado HMAC (fail-closed en producción sin
  secreto), rate limit por usuario/IP, upload temporal limpio tras respuesta,
  404 API en JSON, XML adjunto siempre como descarga (nunca inline).
- **Inventario:** en despacho de ajuste, renglón omitido ya no equivale a
  existencia deseada 0; traspaso con pre-lock ordenado y lote con retry ante
  deadlock; centro de costo obligatorio solo en salida/consumo.
- **Dinero/cantidades:** redondeo decimal exacto half-up (BigInt) en
  cotización, orden y factura; validación de enteros por unidad
  (`unidades.permite_decimales`) en todo el flujo.
- **Migraciones al desplegar (en orden):** `20261218100000` (concepto_cotizacion_impuesto_id
  nullable), `20261218110000` (facturas.created_by), `20261218120000`
  (unidades.permite_decimales), `20261218140000` (catálogo metodos_pago),
  `20261218160000` (tipo_factor en detalle de factura), `20261218200000`
  (enum movimientos sin `devolucion_proveedor`). Service Worker v183.
- **Estado al 2026-12-22:** HEAD `a4e5523` (`modulo de pago aplicado`, rama
  `main`) con cambios de auditoría aún sin commitear en working tree. En BD
  local, 13 de 23 centros no tenían presupuesto activo: con la regla dura,
  esos centros frenan aprobaciones hasta crearles presupuesto en el módulo.
