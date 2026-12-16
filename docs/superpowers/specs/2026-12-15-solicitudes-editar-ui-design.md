# Diseño: Editar solicitudes en UI

Fecha: 2026-12-15
Estado: aprobado en conversación (enfoque A, unificación global de reparto)

## Intención y por qué

Hoy el API soporta `PATCH /api/solicitudes/:id` pero la UI no expone edición.
El usuario debe poder corregir una solicitud mientras siga en `pendiente_revision`.
Una solicitud aprobada (o en cualquier estado posterior) ya no debe editarse ni eliminarse.

## Objetivos

- Botón `Editar` en la fila de la tabla, visible solo si `estado === 'pendiente_revision'` y el usuario tiene `solicitudes:gestionar`.
- Botón `Eliminar` con la misma regla de visibilidad (hoy solo depende del permiso).
- `openEdit(id)` precarga el modal existente (mismo form de creación) con: empresa, tipo, fechas, descripción, justificación, conceptos y reparto global.
- Al guardar, `PATCH` envía header + conceptos + `distribuciones` (reparto unificado a todos los conceptos).
- Título del modal cambia a "Editar solicitud de compra" al editar y vuelve a "Nueva solicitud de compra" al crear.

## No-objetivos

- Edición de repartos por-concepto distintos entre sí dentro del modal de edición. Se toma el reparto del primer concepto y se unifica al guardar (decisión aprobada). El ajuste fino por producto sigue disponible en el detalle (`Guardar reparto`).
- Nuevos estados o transiciones.
- Cambios de backend: `PATCH` ya valida estado y reparto (`updateSolicitud` + `updateSolicitudSchema.distribuciones`).

## Restricciones y validaciones existentes (backend)

- Editar: solo `pendiente_revision`, con lock y 409 (`solicitudes.service.js` ~línea 260).
- Eliminar: solo `pendiente_revision`, con lock y 409 (`deleteSolicitud`, línea ~365).
- Reparto: suma exacta 100%, sin centros duplicados, centros pertenecientes a la empresa.
- Catálogo activo propio por empresa (triggers BD + `assertCatalogoPropio`).
- Tipo general fuerza tipo de concepto (material → producto, servicio → servicio) — ya implementado en frontend.

## Enfoques considerados

- **A (elegido): Botón Editar en fila de tabla, reusa modal de creación.**
  Menos código, flujo directo, una sola fuente de formulario.
- B: Editar desde el modal detalle. Segundo nivel de navegación, más clics.
- C: Solo API sin UI. No resuelve la necesidad del usuario.

## Cómo queda

Fila de tabla:

```
pendiente_revision:  [Ver] [Editar] [Eliminar]   (Editar/Eliminar solo con gestionar)
otros estados:       [Ver]
```

`openEdit(id)`:
1. `GET /api/solicitudes/:id`.
2. Prellena hidden id, header y selects.
3. Limpia contenedores de conceptos y reparto.
4. Carga empresas + centros de distribución (empresa de la solicitud).
5. Agrega una fila por concepto (tipo bloqueado por tipo general).
6. Reparto global desde `conceptos[0].distribuciones` (unique centros/porcentajes). Si hay splits distintos entre conceptos, toast informativo: se unificará al guardar.

Al enviar, el handler existente detecta `solicitud-id` no vacío → `PATCH` con `distribuciones`.

## Verificación

- Tests de fuentes (`src/__tests__/appViews.test.js`): presencia de `data-editar`, `openEdit`, gating por estado, y comportamiento "tras crear no abre detalle".
- `node --check public/js/solicitudes.js`.
- `npm run lint`.
- Prueba manual: crear → editar header/conceptos/reparto → guardar; aprobar → botones Editar/Eliminar desaparecen; ataque manual PATCH a aprobada → 409.
