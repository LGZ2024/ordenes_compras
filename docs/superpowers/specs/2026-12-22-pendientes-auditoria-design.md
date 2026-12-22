# Pendientes de auditoría — diseño corto

> **Estado (2026-12-22): IMPLEMENTADO y verificado.** Suite completa 263/263,
> lint y build verdes. Ver `FLUJO-COMPLETO.md` §14 para el registro operativo.

## Decisiones aprobadas

1. **Presupuesto (bloqueo duro):** todo centro con distribución debe tener presupuesto del periodo (mes o anual). Sin filas → `ValidationError` con clave del centro y periodo, en reserva de solicitud, compromiso de orden y costo real de factura. Monto > disponible → error con centro, disponible y solicitado (hoy: error genérico).
2. **Orden directa:** compensación actual + detectar/limpiar cotización interna huérfana al entrar a `createOrdenDesdeSolicitudDirecta`.
3. **Correo proveedor:** compensación SMTP aceptada; validación de correo: error claro si el proveedor no tiene correo + aviso en UI al enviar.
4. **Precios proveedor:** guard `limit 1000`, sin paginación real.
5. **Presupuestos:** respuesta de creación siempre array (1 y multi-centro).
6. **CSRF:** token `random.HMAC(secret)`, secret de env; verificación de firma + cookie==header.
7. **Delete comprobante en procesado:** permitido solo con motivo obligatorio + asiento en `HistorialEstado` del pago (hook en adjuntos).
8. **Traspaso simple:** pre-lock ordenado `(almacen_id, producto_id)` de ambas existencias antes de descontar/sumar.
9. **`aprobadores-opciones`:** borrar ruta/controller/service/schema; tests ajustados (404). Flujo vivo (creador = nivel 1) intacto.

## Orden

1. Rápidos: 6 CSRF · 7 delete · 8 traspaso · 9 ruta muerta.
2. Presupuesto (1) + barrido de fixtures sin presupuestos.
3. Refactors: 2 huérfana · 5 shape · 4 guard.
