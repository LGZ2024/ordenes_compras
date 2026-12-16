# Solicitudes: Editar en UI — Implementation Plan

> **For agentic workers:** REQUIRED SUB-SKILL: Use superpowers:subagent-driven-development (recommended) or superpowers:executing-plans to implement this plan task-by-task. Steps use checkbox (`- [ ]`) syntax for tracking.

**Goal:** Exponer edición de solicitudes pendientes en la UI reutilizando el modal de creación, y ocultar Editar/Eliminar en estados no editables.

**Architecture:** Solo frontend (`public/js/solicitudes.js`) más ajustes de tests de fuentes. Backend ya valida estado y reparto. El modal de creación se reutiliza vía `openEdit(id)` con precarga y PATCH.

**Tech Stack:** JS vanilla (módulo IIFE con `window.apiFetch`), EJS, Jest (`@jest/globals`).

**Spec:** `docs/superpowers/specs/2026-12-15-solicitudes-editar-ui-design.md`

## Global Constraints

- Repo sin git: no pasos de commit.
- No tocar backend (`src/modules/compras/**`): validaciones ya existen.
- Reparto en edición: unificación global desde primer concepto (decisión aprobada).
- Español en UI/copy.
- Comandos Windows PowerShell: sin `&&`/`||`; encadenar con `;` o `if ($?) { }`.

## Review Focus

- Fila de tabla en estado no pendiente no debe mostrar Editar/Eliminar.
- Editar una solicitud con repartos personalizados distintos entre conceptos no debe fallar silenciosamente: muestra aviso y unifica al guardar.
- Cambiar tipo general (material↔servicio) durante edición debe forzar tipos de concepto válidos.
- `openEdit` sobre solicitud ya aprobada (carrera: aprobada entre render y click) → backend 409, toast de error, sin corrupción local.
- Tras crear, no debe abrirse el modal detalle (comportamiento ya corregido; test lo asegura).

---

### Task 1: Reparar aserciones de test desactualizadas

**Files:**
- Modify: `src/__tests__/appViews.test.js:215-219` (expectativa SW v28 → v30)
- Modify: `src/__tests__/appViews.test.js:102-103` (aserción vieja "tras crear abre detalle" → "tras crear cierra modal")

**Interfaces:**
- Consumes: n/a
- Produces: suite `appViews` verde (base para Task 2).

- [ ] **Step 1: Actualizar expectativas del service worker**

```js
expect(sw).toContain("CACHE_NAME = 'ordenes-compra-v30'")
expect(sw).toContain("VERSION = '1.0.30'")
```

- [ ] **Step 2: Reemplazar la aserción obsoleta del flujo de creación**

Sustituir:

```js
// D-B: tras crear, la app abre el detalle con el editor de reparto
expect(js).toMatch(/Solicitud creada[\s\S]{0,200}openDetalle/)
```

por:

```js
// Tras crear: cierra el modal y recarga la lista (no salta al detalle)
expect(js).toMatch(/Solicitud creada[\s\S]{0,160}dialog\.close\(\)/)
```

- [ ] **Step 3: Ejecutar la suite**

Run: `npm test -- --testPathPattern="appViews" 2>&1 | more`
Expected: `Tests: 33 passed, 4 skipped` (0 failed).

---

### Task 2: `openEdit`, botón Editar y gating por estado

**Files:**
- Test: `src/__tests__/appViews.test.js` (dentro de `solicitudes view ships shell and flows`)
- Modify: `public/js/solicitudes.js` (render de filas ~54-71, `openCreate` ~275, nueva `openEdit`, listener de filas ~560)

**Interfaces:**
- Consumes: `window.apiFetch`, `readJson`, `fillEmpresas(selectedId)`, `loadCentrosDistribucion(empresaId)`, `addConceptoRow(fila)`, `addRepartoRow(dist)`, `getRepartoData()` — ya existen en el módulo.
- Produces: `const openEdit = async (id) => void`; botón `[data-editar="<id>"]` en filas pendientes; título dinámico del modal.

- [ ] **Step 1: Agregar aserciones (failing test) al bloque "solicitudes view ships shell and flows"**

```js
// Editar: botón solo en pendiente_revision + permiso gestionar
expect(js).toContain('data-editar')
expect(js).toContain("row.estado === 'pendiente_revision'")
expect(js).toContain('openEdit(Number')
expect(js).toContain('const openEdit = async (id) =>')
expect(js).toContain('Editar solicitud de compra')
```

- [ ] **Step 2: Ejecutar test para verlo fallar**

Run: `npm test -- --testPathPattern="appViews" 2>&1 | more`
Expected: FAIL en `data-editar` (no existe aún).

- [ ] **Step 3: Render de filas con Editar/Eliminar gated por estado**

En `public/js/solicitudes.js`, dentro del map de filas (líneas ~54-71), cambiar el bloque de acciones a:

```js
<td>
  <button type="button" data-ver="${row.id}">Ver</button>
  ${
    canManage && row.estado === 'pendiente_revision'
      ? `<button type="button" data-editar="${row.id}">Editar</button>
         <button type="button" data-eliminar="${row.id}">Eliminar</button>`
      : ''
  }
</td>
```

- [ ] **Step 4: Implementar `openEdit` después de `openCreate`**

```js
const openEdit = async (id) => {
  const sol = await readJson(await window.apiFetch(`/api/solicitudes/${id}`))
  const datos = sol.data
  form.reset()
  document.getElementById('solicitud-id').value = String(datos.id)
  document.getElementById('solicitud-fecha').value = datos.fecha_solicitud
  document.getElementById('solicitud-requerida').value = datos.fecha_requerida || ''
  document.getElementById('solicitud-descripcion').value = datos.descripcion
  document.getElementById('solicitud-justificacion').value = datos.justificacion
  document.getElementById('solicitud-tipo').value = datos.tipo
  dialog.querySelector('.dlg-header h3').textContent = 'Editar solicitud de compra'

  const conceptosCont = document.getElementById('solicitud-conceptos')
  const repartoCont = document.getElementById('solicitud-reparto')
  if (conceptosCont) conceptosCont.innerHTML = ''
  if (repartoCont) repartoCont.innerHTML = ''

  const empresaId = await fillEmpresas(datos.empresa_id)
  await loadCentrosDistribucion(empresaId)
  for (const concepto of datos.conceptos || []) addConceptoRow(concepto)

  const primero = (datos.conceptos || [])[0]
  const repartos = datos.conceptos.map((c) =>
    (c.distribuciones || [])
      .map((d) => `${d.centro_costo_id}:${Number(d.porcentaje)}`)
      .sort()
      .join('|')
  )
  if (new Set(repartos).size > 1) {
    toast('Los conceptos tenían repartos distintos; se mostrará el del primer concepto y se unificará al guardar')
  }
  const base = (primero && primero.distribuciones) || []
  if (base.length) {
    base.forEach((dist) => addRepartoRow({
      centro_costo_id: dist.centro_costo_id,
      porcentaje: Number(dist.porcentaje)
    }))
  } else {
    addRepartoRow()
  }
  dialog.showModal()
}
```

Notas de implementación:
- `form.reset()` antes de asignar valores (limpia estado previo).
- `addConceptoRow` acepta fila con `tipo_concepto`, `producto_id`, `servicio_id`, `cantidad`, `precio_estimado`, `unidad_medida_id` (payload ya visto en API).
- `fillEmpresas(selectedId)` ya retorna el valor seleccionado.

- [ ] **Step 5: Restaurar título en `openCreate`**

En `openCreate`, después de `form.reset()`:

```js
dialog.querySelector('.dlg-header h3').textContent = 'Nueva solicitud de compra'
```

- [ ] **Step 6: Integrar Editar en el listener existente del tbody**

En `public/js/solicitudes.js` (~línea 681), el listener actual maneja `data-ver` y `data-eliminar`. Extenderlo:

```js
tbody.addEventListener('click', (event) => {
  const ver = event.target.closest('[data-ver]')
  const editar = event.target.closest('[data-editar]')
  const eliminar = event.target.closest('[data-eliminar]')
  if (ver) {
    openDetalle(Number(ver.dataset.ver)).catch((error) => toast(error.message, false))
  }
  if (editar) {
    openEdit(Number(editar.dataset.editar)).catch((error) => toast(error.message, false))
  }
  if (eliminar) {
    // ... bloque existente sin cambios ...
  }
})
```

- [ ] **Step 7: Verificación**

Run: `node --check public/js/solicitudes.js`
Expected: sin salida (OK).

Run: `npm run lint 2>&1 | more`
Expected: sin errores nuevos.

Run: `npm test -- --testPathPattern="appViews" 2>&1 | more`
Expected: 0 failed (skips permitidos).

- [ ] **Step 8: Prueba manual**

1. `Ctrl+Shift+R` en `/app/solicitudes`.
2. Solicitud pendiente → fila muestra `Ver | Editar | Eliminar`.
3. Editar → modal precargado con reparto 50/50; cambiar descripción; Guardar → lista refresca, valores persistidos.
4. Aprobar solicitud → fila muestra solo `Ver`.
5. PATCH manual a solicitud aprobada (curl/script) → 409.
