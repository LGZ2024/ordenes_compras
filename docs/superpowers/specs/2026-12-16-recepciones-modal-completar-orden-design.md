# Recepciones: modal usable + completar orden — diseño corto

**Intención:** desde Recepciones, ver/crear recepción sin overflow y, si quedó completa, cerrar (completar) la orden sin ir a Órdenes.

**Estado actual:** `#recepcion-dialog` y `#recepcion-detalle` sin CSS scoped → contenido más ancho que `dialog`, recortado. Botón completar solo existe en `ordenes.ejs`.

**Enfoque elegido (manual):** reusar `POST /api/ordenes/:id/completar`. Sin cambios backend/DB.

**Alcance:**
- `src/views/app/recepciones.ejs`: `<style>` scoped ambos diálogos (patrón `ordenes.ejs`: header/body/footer, `tabla-scroll`, grid detalle, `min-width:0` en inputs, media 640px). Botón `#rc-completar` solo renderizado con `ordenes:gestionar`.
- `public/js/recepciones.js`: detalle pinta grid; `#rc-completar` visible solo si orden `enviada` + recepción `completa`; confirm → POST completar → refresca detalle y lista.

**No-objetivos:** auto-cierre al guardar; nuevos endpoints; tocar triggers/servicios.

**Riesgos:** usuario `recepciones:gestionar` sin `ordenes:gestionar` no ve botón (correcto: endpoint 403). Backend revalida cantidades acumuladas.
