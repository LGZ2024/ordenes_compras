# Recepciones modal + completar orden Implementation Plan

> **For agentic workers:** REQUIRED SUB-SKILL: Use superpowers:test-driven-development + superpowers:verification-before-completion. Ejecución nativa en sesión (cambio chico, 3 archivos).

**Goal:** Ambos diálogos de recepciones caben en viewport y detalle permite completar orden cuando recepción completa.

**Architecture:** CSS scoped en EJS copiando patrón `ordenes.ejs`. JS reusa endpoint existente `POST /api/ordenes/:id/completar`.

**Tech Stack:** EJS, JS vanilla, Jest (tests de fuente en `appViews.test.js`).

**Spec:** `docs/superpowers/specs/2026-12-16-recepciones-modal-completar-orden-design.md`

## Global Constraints
- Permiso endpoint: `ordenes:gestionar`. Botón solo renderizado con ese permiso en `viewPermisos`.
- Visibilidad runtime: `orden.estado === 'enviada' && recepcion.estado === 'completa'`.
- Sin cambios backend/DB.

## Review Focus
- Usuario solo `recepciones:gestionar`: sin botón, JS no debe reventar (`?.` / guard).
- Recepción `parcial`: sin botón completar aunque orden enviada.
- Orden ya `completada`: sin botón, sin Editar/Eliminar (ya gateado).
- Móvil 640px: diálogos 96vw, footer botones flex.
- Error backend al completar (cantidades): toast error, detalle intacto.

---
### Task 1: Test RED + diálogos estilizados + botón

**Files:**
- Modify: `src/__tests__/appViews.test.js` (test recepciones)
- Modify: `src/views/app/recepciones.ejs`
- Modify: `public/js/recepciones.js`

- [x] Step 1: agregar asserts (`#rc-completar`, `#recepcion-detalle`, `min(900px, 95vw)`, `ordenes:gestionar`, `/completar`, gate `completa`)
- [x] Step 2: correr `npm test -- src/__tests__/appViews.test.js -t "recepciones view"` → FAIL esperado
- [x] Step 3: implementar CSS + markup + handler JS
- [x] Step 4: correr test focalizado + suite completa → PASS
- [x] Step 5: screenshot/browser check si server disponible
