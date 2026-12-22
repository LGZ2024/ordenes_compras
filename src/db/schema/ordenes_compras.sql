-- Esquema generado automáticamente por scripts/generar-esquema.mjs (2026-12-21)
-- Fuente de verdad: migraciones en src/db/migrations. No editar a mano.
-- Solo estructura (sin datos): la carga inicial vive en src/db/seeders.

SET FOREIGN_KEY_CHECKS = 0;

DROP TABLE IF EXISTS `acciones`;
CREATE TABLE `acciones` (
  `id` int(11) NOT NULL AUTO_INCREMENT,
  `nombre` varchar(30) NOT NULL,
  PRIMARY KEY (`id`),
  UNIQUE KEY `nombre` (`nombre`)
) ENGINE=InnoDB AUTO_INCREMENT=199 DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_general_ci;

DROP TABLE IF EXISTS `almacenes`;
CREATE TABLE `almacenes` (
  `id` int(11) NOT NULL AUTO_INCREMENT,
  `empresa_id` int(11) NOT NULL,
  `codigo` varchar(30) NOT NULL,
  `nombre` varchar(150) NOT NULL,
  `activo` tinyint(1) NOT NULL DEFAULT 1,
  `created_at` datetime DEFAULT NULL,
  `updated_at` datetime DEFAULT current_timestamp() ON UPDATE current_timestamp(),
  `es_default` tinyint(1) NOT NULL DEFAULT 0,
  PRIMARY KEY (`id`),
  UNIQUE KEY `uq_almacen_empresa_codigo` (`empresa_id`,`codigo`),
  UNIQUE KEY `uq_almacen_empresa_id` (`empresa_id`,`id`),
  CONSTRAINT `almacenes_ibfk_1` FOREIGN KEY (`empresa_id`) REFERENCES `empresas` (`id`)
) ENGINE=InnoDB AUTO_INCREMENT=501 DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_general_ci;

DROP TABLE IF EXISTS `aplicaciones_pago`;
CREATE TABLE `aplicaciones_pago` (
  `id` int(11) NOT NULL AUTO_INCREMENT,
  `pago_id` int(11) NOT NULL,
  `factura_id` char(36) CHARACTER SET utf8mb4 COLLATE utf8mb4_bin NOT NULL,
  `monto_aplicado` decimal(14,4) NOT NULL,
  `created_at` datetime DEFAULT NULL,
  `created_by` int(11) DEFAULT NULL,
  PRIMARY KEY (`id`),
  UNIQUE KEY `uq_aplicacion_pago_factura` (`pago_id`,`factura_id`),
  KEY `idx_aplicacion_factura` (`factura_id`),
  KEY `aplicaciones_pago_ibfk_3` (`created_by`),
  CONSTRAINT `aplicaciones_pago_ibfk_1` FOREIGN KEY (`pago_id`) REFERENCES `pagos` (`id`) ON DELETE CASCADE,
  CONSTRAINT `aplicaciones_pago_ibfk_2` FOREIGN KEY (`factura_id`) REFERENCES `facturas_proveedor` (`id`) ON DELETE CASCADE,
  CONSTRAINT `aplicaciones_pago_ibfk_3` FOREIGN KEY (`created_by`) REFERENCES `usuarios` (`id`) ON DELETE CASCADE,
  CONSTRAINT `chk_aplicacion_monto` CHECK (`monto_aplicado` > 0)
) ENGINE=InnoDB AUTO_INCREMENT=184 DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_general_ci;

DROP TABLE IF EXISTS `centros_costos`;
CREATE TABLE `centros_costos` (
  `id` int(11) NOT NULL AUTO_INCREMENT,
  `empresa_id` int(11) NOT NULL,
  `clave` varchar(30) NOT NULL,
  `nombre` varchar(150) NOT NULL,
  `activo` tinyint(1) NOT NULL DEFAULT 1,
  `created_at` datetime DEFAULT NULL,
  `updated_at` datetime DEFAULT current_timestamp() ON UPDATE current_timestamp(),
  PRIMARY KEY (`id`),
  UNIQUE KEY `uq_centro_empresa_clave` (`empresa_id`,`clave`),
  UNIQUE KEY `uq_centro_empresa_id` (`empresa_id`,`id`),
  CONSTRAINT `centros_costos_ibfk_1` FOREIGN KEY (`empresa_id`) REFERENCES `empresas` (`id`)
) ENGINE=InnoDB AUTO_INCREMENT=3859 DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_general_ci;

DROP TABLE IF EXISTS `conceptos_cotizacion`;
CREATE TABLE `conceptos_cotizacion` (
  `id` int(11) NOT NULL AUTO_INCREMENT,
  `cotizacion_id` int(11) NOT NULL,
  `concepto_solicitud_id` int(11) DEFAULT NULL,
  `descripcion` text NOT NULL,
  `unidad_medida_id` int(11) DEFAULT NULL,
  `cantidad` decimal(12,2) NOT NULL,
  `precio_unitario` decimal(14,4) NOT NULL,
  `impuestos` decimal(14,4) NOT NULL DEFAULT 0.0000,
  `retenciones` decimal(14,4) NOT NULL DEFAULT 0.0000,
  `total` decimal(14,4) NOT NULL,
  `created_at` datetime DEFAULT NULL,
  `updated_at` datetime DEFAULT current_timestamp() ON UPDATE current_timestamp(),
  `deleted_at` datetime DEFAULT NULL,
  `created_by` int(11) DEFAULT NULL,
  `updated_by` int(11) DEFAULT NULL,
  `deleted_by` int(11) DEFAULT NULL,
  `tipo_concepto` enum('producto','servicio') DEFAULT NULL,
  `producto_id` int(11) DEFAULT NULL,
  `servicio_id` int(11) DEFAULT NULL,
  PRIMARY KEY (`id`),
  UNIQUE KEY `uq_concepto_cotizacion_id` (`id`,`cotizacion_id`),
  UNIQUE KEY `uq_cotizacion_concepto_solicitud` (`cotizacion_id`,`concepto_solicitud_id`),
  KEY `conceptos_cotizacion_ibfk_2` (`concepto_solicitud_id`),
  KEY `conceptos_cotizacion_ibfk_3` (`unidad_medida_id`),
  KEY `conceptos_cotizacion_ibfk_4` (`created_by`),
  KEY `conceptos_cotizacion_ibfk_5` (`updated_by`),
  KEY `conceptos_cotizacion_ibfk_6` (`deleted_by`),
  KEY `fk_cc_producto` (`producto_id`),
  KEY `fk_cc_servicio` (`servicio_id`),
  CONSTRAINT `conceptos_cotizacion_ibfk_1` FOREIGN KEY (`cotizacion_id`) REFERENCES `cotizaciones` (`id`) ON DELETE CASCADE,
  CONSTRAINT `conceptos_cotizacion_ibfk_2` FOREIGN KEY (`concepto_solicitud_id`) REFERENCES `conceptos_solicitud` (`id`) ON DELETE CASCADE,
  CONSTRAINT `conceptos_cotizacion_ibfk_3` FOREIGN KEY (`unidad_medida_id`) REFERENCES `unidades_medida` (`id`) ON DELETE CASCADE,
  CONSTRAINT `conceptos_cotizacion_ibfk_4` FOREIGN KEY (`created_by`) REFERENCES `usuarios` (`id`) ON DELETE CASCADE,
  CONSTRAINT `conceptos_cotizacion_ibfk_5` FOREIGN KEY (`updated_by`) REFERENCES `usuarios` (`id`) ON DELETE CASCADE,
  CONSTRAINT `conceptos_cotizacion_ibfk_6` FOREIGN KEY (`deleted_by`) REFERENCES `usuarios` (`id`) ON DELETE CASCADE,
  CONSTRAINT `fk_cc_producto` FOREIGN KEY (`producto_id`) REFERENCES `productos` (`id`) ON DELETE CASCADE,
  CONSTRAINT `fk_cc_servicio` FOREIGN KEY (`servicio_id`) REFERENCES `servicios` (`id`) ON DELETE CASCADE,
  CONSTRAINT `chk_cc_cantidad` CHECK (`cantidad` >= 0),
  CONSTRAINT `chk_cc_precio` CHECK (`precio_unitario` >= 0),
  CONSTRAINT `chk_cc_impuestos` CHECK (`impuestos` >= 0),
  CONSTRAINT `chk_cc_retenciones` CHECK (`retenciones` >= 0),
  CONSTRAINT `chk_cc_total` CHECK (`total` >= 0),
  CONSTRAINT `chk_cc_total_formula` CHECK (`total` = round(`cantidad` * `precio_unitario` + `impuestos` - `retenciones`,4)),
  CONSTRAINT `chk_concepto_cotizacion_catalogo` CHECK (`tipo_concepto` = 'producto' and `producto_id` is not null and `servicio_id` is null or `tipo_concepto` = 'servicio' and `servicio_id` is not null and `producto_id` is null)
) ENGINE=InnoDB AUTO_INCREMENT=6726 DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_general_ci;

DROP TABLE IF EXISTS `conceptos_cotizacion_impuestos`;
CREATE TABLE `conceptos_cotizacion_impuestos` (
  `id` int(11) NOT NULL AUTO_INCREMENT,
  `concepto_cotizacion_id` int(11) NOT NULL,
  `codigo_impuesto` varchar(10) NOT NULL,
  `tipo_impuesto` enum('traslado','retencion') NOT NULL,
  `tipo_factor` enum('tasa','cuota','exento') NOT NULL,
  `tasa_cuota` decimal(18,8) DEFAULT NULL,
  `base` decimal(14,4) NOT NULL,
  `importe` decimal(14,4) NOT NULL,
  `created_at` datetime DEFAULT NULL,
  `updated_at` datetime DEFAULT current_timestamp() ON UPDATE current_timestamp(),
  PRIMARY KEY (`id`),
  UNIQUE KEY `uq_impuesto_cotizacion_concepto` (`concepto_cotizacion_id`,`codigo_impuesto`,`tipo_impuesto`,`tipo_factor`),
  CONSTRAINT `conceptos_cotizacion_impuestos_ibfk_1` FOREIGN KEY (`concepto_cotizacion_id`) REFERENCES `conceptos_cotizacion` (`id`) ON DELETE CASCADE,
  CONSTRAINT `chk_ci_codigo` CHECK (char_length(trim(`codigo_impuesto`)) > 0),
  CONSTRAINT `chk_ci_base` CHECK (`base` >= 0),
  CONSTRAINT `chk_ci_importe` CHECK (`importe` >= 0),
  CONSTRAINT `chk_ci_math` CHECK (`tipo_factor` = 'tasa' and `tasa_cuota` is not null and `tasa_cuota` >= 0 and `importe` = round(`base` * `tasa_cuota` / 100,4) or `tipo_factor` = 'cuota' and `tasa_cuota` is not null and `tasa_cuota` >= 0 and `importe` >= 0 or `tipo_factor` = 'exento' and `tasa_cuota` is null and `importe` = 0)
) ENGINE=InnoDB AUTO_INCREMENT=5845 DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_general_ci;

DROP TABLE IF EXISTS `conceptos_factura`;
CREATE TABLE `conceptos_factura` (
  `id` char(36) CHARACTER SET utf8mb4 COLLATE utf8mb4_bin NOT NULL,
  `factura_id` char(36) CHARACTER SET utf8mb4 COLLATE utf8mb4_bin NOT NULL,
  `concepto_orden_id` int(11) DEFAULT NULL,
  `cantidad` decimal(14,4) NOT NULL,
  `precio_unitario` decimal(14,4) NOT NULL,
  `impuestos` decimal(14,4) NOT NULL DEFAULT 0.0000,
  `base` decimal(14,4) NOT NULL,
  `importe` decimal(14,4) NOT NULL,
  `traslado` decimal(14,4) NOT NULL,
  `retencion` decimal(14,4) NOT NULL,
  `impuesto_id` char(36) CHARACTER SET utf8mb4 COLLATE utf8mb4_bin DEFAULT NULL,
  `concepto_orden_impuesto_id` int(11) DEFAULT NULL,
  `created_at` datetime NOT NULL,
  `updated_at` datetime NOT NULL,
  PRIMARY KEY (`id`),
  KEY `fk_conceptos_factura_concepto_orden` (`concepto_orden_id`),
  KEY `fk_conceptos_factura_concepto_orden_impuesto` (`concepto_orden_impuesto_id`),
  KEY `fk_conceptos_factura_factura` (`factura_id`),
  CONSTRAINT `fk_conceptos_factura_concepto_orden` FOREIGN KEY (`concepto_orden_id`) REFERENCES `conceptos_orden_compra` (`id`) ON DELETE CASCADE,
  CONSTRAINT `fk_conceptos_factura_concepto_orden_impuesto` FOREIGN KEY (`concepto_orden_impuesto_id`) REFERENCES `conceptos_orden_impuestos` (`id`) ON DELETE CASCADE,
  CONSTRAINT `fk_conceptos_factura_factura` FOREIGN KEY (`factura_id`) REFERENCES `facturas_proveedor` (`id`) ON DELETE CASCADE,
  CONSTRAINT `chk_conceptos_factura_total_linea` CHECK (`importe` = round(`cantidad` * `precio_unitario` + `impuestos` - `retencion`,4))
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_general_ci;

DROP TABLE IF EXISTS `conceptos_factura_impuestos`;
CREATE TABLE `conceptos_factura_impuestos` (
  `id` char(36) CHARACTER SET utf8mb4 COLLATE utf8mb4_bin NOT NULL,
  `concepto_factura_id` char(36) CHARACTER SET utf8mb4 COLLATE utf8mb4_bin NOT NULL,
  `concepto_orden_impuesto_id` int(11) DEFAULT NULL,
  `tipo_impuesto` varchar(50) NOT NULL,
  `tasa_o_cuota` decimal(10,4) NOT NULL,
  `importe` decimal(14,4) NOT NULL,
  `exento` tinyint(1) NOT NULL DEFAULT 0,
  `created_at` datetime NOT NULL,
  `updated_at` datetime NOT NULL,
  `naturaleza` enum('traslado','retencion') NOT NULL DEFAULT 'traslado',
  PRIMARY KEY (`id`),
  UNIQUE KEY `uq_concepto_factura_tipo_impuesto` (`concepto_factura_id`,`tipo_impuesto`,`naturaleza`),
  KEY `fk_conceptos_factura_impuestos_concepto_orden_impuesto` (`concepto_orden_impuesto_id`),
  CONSTRAINT `fk_conceptos_factura_impuestos_concepto_orden_impuesto` FOREIGN KEY (`concepto_orden_impuesto_id`) REFERENCES `conceptos_orden_impuestos` (`id`) ON DELETE CASCADE,
  CONSTRAINT `fk_conceptos_factura_impuestos_factura` FOREIGN KEY (`concepto_factura_id`) REFERENCES `conceptos_factura` (`id`) ON DELETE CASCADE
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_general_ci;

DROP TABLE IF EXISTS `conceptos_orden_compra`;
CREATE TABLE `conceptos_orden_compra` (
  `id` int(11) NOT NULL AUTO_INCREMENT,
  `orden_compra_id` int(11) NOT NULL,
  `cotizacion_id` int(11) NOT NULL,
  `concepto_cotizacion_id` int(11) NOT NULL,
  `descripcion` text NOT NULL,
  `tipo_concepto` enum('producto','servicio') DEFAULT NULL,
  `producto_id` int(11) DEFAULT NULL,
  `servicio_id` int(11) DEFAULT NULL,
  `cantidad` decimal(12,2) NOT NULL,
  `unidad_medida_id` int(11) DEFAULT NULL,
  `precio_unitario` decimal(14,4) NOT NULL,
  `impuestos` decimal(14,4) NOT NULL DEFAULT 0.0000,
  `retenciones` decimal(14,4) NOT NULL DEFAULT 0.0000,
  `total` decimal(14,4) NOT NULL,
  `created_at` datetime DEFAULT NULL,
  `updated_at` datetime DEFAULT current_timestamp() ON UPDATE current_timestamp(),
  `deleted_at` datetime DEFAULT NULL,
  `created_by` int(11) DEFAULT NULL,
  `updated_by` int(11) DEFAULT NULL,
  `deleted_by` int(11) DEFAULT NULL,
  PRIMARY KEY (`id`),
  UNIQUE KEY `uq_orden_concepto_cotizacion` (`orden_compra_id`,`concepto_cotizacion_id`),
  UNIQUE KEY `uq_concepto_orden_id` (`id`,`orden_compra_id`),
  KEY `conceptos_orden_compra_ibfk_2` (`cotizacion_id`),
  KEY `conceptos_orden_compra_ibfk_4` (`producto_id`),
  KEY `conceptos_orden_compra_ibfk_5` (`servicio_id`),
  KEY `conceptos_orden_compra_ibfk_6` (`unidad_medida_id`),
  KEY `fk_concepto_orden_cotizacion` (`concepto_cotizacion_id`,`cotizacion_id`),
  KEY `fk_concepto_orden_orden` (`orden_compra_id`,`cotizacion_id`),
  CONSTRAINT `conceptos_orden_compra_ibfk_1` FOREIGN KEY (`orden_compra_id`) REFERENCES `ordenes_compra` (`id`) ON DELETE CASCADE,
  CONSTRAINT `conceptos_orden_compra_ibfk_2` FOREIGN KEY (`cotizacion_id`) REFERENCES `cotizaciones` (`id`) ON DELETE CASCADE,
  CONSTRAINT `conceptos_orden_compra_ibfk_3` FOREIGN KEY (`concepto_cotizacion_id`) REFERENCES `conceptos_cotizacion` (`id`) ON DELETE CASCADE,
  CONSTRAINT `conceptos_orden_compra_ibfk_4` FOREIGN KEY (`producto_id`) REFERENCES `productos` (`id`) ON DELETE CASCADE,
  CONSTRAINT `conceptos_orden_compra_ibfk_5` FOREIGN KEY (`servicio_id`) REFERENCES `servicios` (`id`) ON DELETE CASCADE,
  CONSTRAINT `conceptos_orden_compra_ibfk_6` FOREIGN KEY (`unidad_medida_id`) REFERENCES `unidades_medida` (`id`) ON DELETE CASCADE,
  CONSTRAINT `fk_concepto_orden_cotizacion` FOREIGN KEY (`concepto_cotizacion_id`, `cotizacion_id`) REFERENCES `conceptos_cotizacion` (`id`, `cotizacion_id`) ON DELETE CASCADE,
  CONSTRAINT `fk_concepto_orden_orden` FOREIGN KEY (`orden_compra_id`, `cotizacion_id`) REFERENCES `ordenes_compra` (`id`, `cotizacion_id`) ON DELETE CASCADE,
  CONSTRAINT `chk_co_cantidad` CHECK (`cantidad` >= 0),
  CONSTRAINT `chk_co_precio` CHECK (`precio_unitario` >= 0),
  CONSTRAINT `chk_co_impuestos` CHECK (`impuestos` >= 0),
  CONSTRAINT `chk_co_retenciones` CHECK (`retenciones` >= 0),
  CONSTRAINT `chk_co_total` CHECK (`total` >= 0),
  CONSTRAINT `chk_co_total_formula` CHECK (`total` = round(`cantidad` * `precio_unitario` + `impuestos` - `retenciones`,4)),
  CONSTRAINT `chk_concepto_orden_catalogo` CHECK (`tipo_concepto` = 'producto' and `producto_id` is not null and `servicio_id` is null or `tipo_concepto` = 'servicio' and `servicio_id` is not null and `producto_id` is null)
) ENGINE=InnoDB AUTO_INCREMENT=3863 DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_general_ci;

DROP TABLE IF EXISTS `conceptos_orden_impuestos`;
CREATE TABLE `conceptos_orden_impuestos` (
  `id` int(11) NOT NULL AUTO_INCREMENT,
  `concepto_orden_id` int(11) NOT NULL,
  `concepto_cotizacion_impuesto_id` int(11) DEFAULT NULL,
  `codigo_impuesto` varchar(10) NOT NULL,
  `tipo_impuesto` enum('traslado','retencion') NOT NULL,
  `tipo_factor` enum('tasa','cuota','exento') NOT NULL,
  `tasa_cuota` decimal(18,8) DEFAULT NULL,
  `base` decimal(14,4) NOT NULL,
  `importe` decimal(14,4) NOT NULL,
  `created_at` datetime DEFAULT NULL,
  `updated_at` datetime DEFAULT NULL,
  PRIMARY KEY (`id`),
  UNIQUE KEY `uq_impuesto_orden_concepto` (`concepto_orden_id`,`concepto_cotizacion_impuesto_id`),
  KEY `conceptos_orden_impuestos_ibfk_2` (`concepto_cotizacion_impuesto_id`),
  CONSTRAINT `conceptos_orden_impuestos_ibfk_1` FOREIGN KEY (`concepto_orden_id`) REFERENCES `conceptos_orden_compra` (`id`) ON DELETE CASCADE,
  CONSTRAINT `conceptos_orden_impuestos_ibfk_2` FOREIGN KEY (`concepto_cotizacion_impuesto_id`) REFERENCES `conceptos_cotizacion_impuestos` (`id`) ON DELETE CASCADE,
  CONSTRAINT `chk_ci_codigo` CHECK (char_length(trim(`codigo_impuesto`)) > 0),
  CONSTRAINT `chk_ci_base` CHECK (`base` >= 0),
  CONSTRAINT `chk_ci_importe` CHECK (`importe` >= 0),
  CONSTRAINT `chk_ci_math` CHECK (`tipo_factor` = 'tasa' and `tasa_cuota` is not null and `tasa_cuota` >= 0 and `importe` = round(`base` * `tasa_cuota` / 100,4) or `tipo_factor` = 'cuota' and `tasa_cuota` is not null and `tasa_cuota` >= 0 and `importe` >= 0 or `tipo_factor` = 'exento' and `tasa_cuota` is null and `importe` = 0)
) ENGINE=InnoDB AUTO_INCREMENT=3360 DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_general_ci;

DROP TABLE IF EXISTS `conceptos_recepcion`;
CREATE TABLE `conceptos_recepcion` (
  `id` int(11) NOT NULL AUTO_INCREMENT,
  `recepcion_id` int(11) NOT NULL,
  `orden_compra_id` int(11) NOT NULL,
  `concepto_orden_id` int(11) NOT NULL,
  `cantidad_recibida` decimal(12,2) NOT NULL,
  `cantidad_rechazada` decimal(12,2) NOT NULL DEFAULT 0.00,
  `observaciones` text DEFAULT NULL,
  `created_at` datetime DEFAULT NULL,
  `updated_at` datetime DEFAULT current_timestamp() ON UPDATE current_timestamp(),
  PRIMARY KEY (`id`),
  UNIQUE KEY `uq_recepcion_concepto_orden` (`recepcion_id`,`concepto_orden_id`),
  KEY `conceptos_recepcion_ibfk_2` (`orden_compra_id`),
  KEY `fk_concepto_recepcion_orden` (`concepto_orden_id`,`orden_compra_id`),
  KEY `fk_concepto_recepcion_recepcion` (`recepcion_id`,`orden_compra_id`),
  CONSTRAINT `conceptos_recepcion_ibfk_1` FOREIGN KEY (`recepcion_id`) REFERENCES `recepciones` (`id`) ON DELETE CASCADE,
  CONSTRAINT `conceptos_recepcion_ibfk_2` FOREIGN KEY (`orden_compra_id`) REFERENCES `ordenes_compra` (`id`) ON DELETE CASCADE,
  CONSTRAINT `conceptos_recepcion_ibfk_3` FOREIGN KEY (`concepto_orden_id`) REFERENCES `conceptos_orden_compra` (`id`) ON DELETE CASCADE,
  CONSTRAINT `fk_concepto_recepcion_orden` FOREIGN KEY (`concepto_orden_id`, `orden_compra_id`) REFERENCES `conceptos_orden_compra` (`id`, `orden_compra_id`) ON DELETE CASCADE,
  CONSTRAINT `fk_concepto_recepcion_recepcion` FOREIGN KEY (`recepcion_id`, `orden_compra_id`) REFERENCES `recepciones` (`id`, `orden_compra_id`) ON DELETE CASCADE,
  CONSTRAINT `chk_rc_recibida` CHECK (`cantidad_recibida` >= 0),
  CONSTRAINT `chk_rc_rechazada` CHECK (`cantidad_rechazada` >= 0)
) ENGINE=InnoDB AUTO_INCREMENT=3046 DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_general_ci;

DROP TABLE IF EXISTS `conceptos_solicitud`;
CREATE TABLE `conceptos_solicitud` (
  `id` int(11) NOT NULL AUTO_INCREMENT,
  `solicitud_id` int(11) NOT NULL,
  `descripcion` text NOT NULL,
  `cantidad` decimal(12,2) NOT NULL,
  `unidad_medida_id` int(11) DEFAULT NULL,
  `precio_estimado` decimal(14,4) DEFAULT NULL,
  `created_at` datetime DEFAULT NULL,
  `updated_at` datetime DEFAULT current_timestamp() ON UPDATE current_timestamp(),
  `deleted_at` datetime DEFAULT NULL,
  `created_by` int(11) DEFAULT NULL,
  `updated_by` int(11) DEFAULT NULL,
  `deleted_by` int(11) DEFAULT NULL,
  `tipo_concepto` enum('producto','servicio') DEFAULT NULL,
  `producto_id` int(11) DEFAULT NULL,
  `servicio_id` int(11) DEFAULT NULL,
  `moneda_estimacion` char(3) NOT NULL DEFAULT 'MXN',
  `tipo_cambio_mxn_estimado` decimal(18,8) NOT NULL DEFAULT 1.00000000,
  PRIMARY KEY (`id`),
  KEY `solicitud_id` (`solicitud_id`),
  KEY `conceptos_solicitud_ibfk_2` (`unidad_medida_id`),
  KEY `conceptos_solicitud_ibfk_3` (`created_by`),
  KEY `conceptos_solicitud_ibfk_4` (`updated_by`),
  KEY `conceptos_solicitud_ibfk_5` (`deleted_by`),
  KEY `fk_cs_moneda` (`moneda_estimacion`),
  KEY `fk_cs_producto` (`producto_id`),
  KEY `fk_cs_servicio` (`servicio_id`),
  CONSTRAINT `conceptos_solicitud_ibfk_1` FOREIGN KEY (`solicitud_id`) REFERENCES `solicitudes_compra` (`id`) ON DELETE CASCADE,
  CONSTRAINT `conceptos_solicitud_ibfk_2` FOREIGN KEY (`unidad_medida_id`) REFERENCES `unidades_medida` (`id`) ON DELETE CASCADE,
  CONSTRAINT `conceptos_solicitud_ibfk_3` FOREIGN KEY (`created_by`) REFERENCES `usuarios` (`id`) ON DELETE CASCADE,
  CONSTRAINT `conceptos_solicitud_ibfk_4` FOREIGN KEY (`updated_by`) REFERENCES `usuarios` (`id`) ON DELETE CASCADE,
  CONSTRAINT `conceptos_solicitud_ibfk_5` FOREIGN KEY (`deleted_by`) REFERENCES `usuarios` (`id`) ON DELETE CASCADE,
  CONSTRAINT `fk_cs_moneda` FOREIGN KEY (`moneda_estimacion`) REFERENCES `monedas` (`codigo`) ON DELETE CASCADE,
  CONSTRAINT `fk_cs_producto` FOREIGN KEY (`producto_id`) REFERENCES `productos` (`id`) ON DELETE CASCADE,
  CONSTRAINT `fk_cs_servicio` FOREIGN KEY (`servicio_id`) REFERENCES `servicios` (`id`) ON DELETE CASCADE,
  CONSTRAINT `chk_cs_cantidad` CHECK (`cantidad` >= 0),
  CONSTRAINT `chk_cs_precio` CHECK (`precio_estimado` is null or `precio_estimado` >= 0),
  CONSTRAINT `chk_concepto_solicitud_tipo_cambio_estimado` CHECK (`tipo_cambio_mxn_estimado` > 0 and (`moneda_estimacion` <> 'MXN' or `tipo_cambio_mxn_estimado` = 1)),
  CONSTRAINT `chk_concepto_solicitud_catalogo` CHECK (`tipo_concepto` = 'producto' and `producto_id` is not null and `servicio_id` is null or `tipo_concepto` = 'servicio' and `servicio_id` is not null and `producto_id` is null)
) ENGINE=InnoDB AUTO_INCREMENT=9003 DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_general_ci;

DROP TABLE IF EXISTS `conceptos_solicitud_impuestos`;
CREATE TABLE `conceptos_solicitud_impuestos` (
  `id` int(11) NOT NULL AUTO_INCREMENT,
  `concepto_solicitud_id` int(11) NOT NULL,
  `codigo_impuesto` varchar(10) NOT NULL,
  `tipo_impuesto` enum('traslado','retencion') NOT NULL,
  `tipo_factor` enum('tasa','cuota','exento') NOT NULL,
  `tasa_cuota` decimal(18,8) DEFAULT NULL,
  `base` decimal(14,4) NOT NULL,
  `importe` decimal(14,4) NOT NULL,
  `created_at` datetime DEFAULT NULL,
  `updated_at` datetime DEFAULT NULL,
  PRIMARY KEY (`id`),
  UNIQUE KEY `uq_impuesto_solicitud_concepto` (`concepto_solicitud_id`,`codigo_impuesto`,`tipo_impuesto`,`tipo_factor`),
  CONSTRAINT `conceptos_solicitud_impuestos_ibfk_1` FOREIGN KEY (`concepto_solicitud_id`) REFERENCES `conceptos_solicitud` (`id`) ON DELETE CASCADE
) ENGINE=InnoDB AUTO_INCREMENT=87 DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_general_ci;

DROP TABLE IF EXISTS `condiciones_pago`;
CREATE TABLE `condiciones_pago` (
  `id` int(11) NOT NULL AUTO_INCREMENT,
  `nombre` varchar(100) NOT NULL,
  `dias_credito` int(11) DEFAULT NULL,
  `activo` tinyint(1) DEFAULT 1,
  `created_at` datetime DEFAULT NULL,
  `updated_at` datetime DEFAULT current_timestamp() ON UPDATE current_timestamp(),
  PRIMARY KEY (`id`),
  UNIQUE KEY `nombre` (`nombre`),
  CONSTRAINT `chk_condiciones_dias` CHECK (`dias_credito` is null or `dias_credito` >= 0)
) ENGINE=InnoDB AUTO_INCREMENT=103 DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_general_ci;

DROP TABLE IF EXISTS `cotizaciones`;
CREATE TABLE `cotizaciones` (
  `id` int(11) NOT NULL AUTO_INCREMENT,
  `solicitud_id` int(11) NOT NULL,
  `proveedor_id` int(11) NOT NULL,
  `numero_version` smallint(6) NOT NULL DEFAULT 1,
  `cotizacion_anterior_id` int(11) DEFAULT NULL,
  `numero_cotizacion` varchar(50) DEFAULT NULL,
  `fecha_cotizacion` date DEFAULT NULL,
  `fecha_vigencia` date DEFAULT NULL,
  `dias_entrega` int(11) DEFAULT NULL,
  `condicion_pago_id` int(11) DEFAULT NULL,
  `moneda` char(3) NOT NULL DEFAULT 'MXN',
  `decimales_moneda` tinyint(4) DEFAULT NULL,
  `tipo_cambio_mxn` decimal(18,8) NOT NULL,
  `subtotal` decimal(14,4) NOT NULL DEFAULT 0.0000,
  `impuestos` decimal(14,4) NOT NULL DEFAULT 0.0000,
  `retenciones` decimal(14,4) NOT NULL DEFAULT 0.0000,
  `total` decimal(14,4) NOT NULL DEFAULT 0.0000,
  `estado` enum('borrador','recibida','seleccionada','rechazada') NOT NULL DEFAULT 'borrador',
  `created_at` datetime DEFAULT NULL,
  `updated_at` datetime DEFAULT current_timestamp() ON UPDATE current_timestamp(),
  `deleted_at` datetime DEFAULT NULL,
  `created_by` int(11) DEFAULT NULL,
  `updated_by` int(11) DEFAULT NULL,
  `deleted_by` int(11) DEFAULT NULL,
  `cotizacion_seleccionada_solicitud` int(11) GENERATED ALWAYS AS (case when `estado` = 'seleccionada' and `deleted_at` is null then `solicitud_id` else NULL end) STORED,
  PRIMARY KEY (`id`),
  UNIQUE KEY `uq_cotizacion_solicitud_proveedor` (`id`,`solicitud_id`,`proveedor_id`),
  UNIQUE KEY `uq_cotizacion_solicitud_proveedor_version` (`solicitud_id`,`proveedor_id`,`numero_version`),
  UNIQUE KEY `uq_cotizacion_seleccionada_solicitud` (`cotizacion_seleccionada_solicitud`),
  UNIQUE KEY `uq_cotizacion_version_hija` (`cotizacion_anterior_id`),
  KEY `proveedor_id` (`proveedor_id`),
  KEY `condicion_pago_id` (`condicion_pago_id`),
  KEY `moneda` (`moneda`),
  KEY `created_by` (`created_by`),
  KEY `updated_by` (`updated_by`),
  KEY `deleted_by` (`deleted_by`),
  KEY `fk_cotizacion_version` (`cotizacion_anterior_id`,`solicitud_id`,`proveedor_id`),
  CONSTRAINT `cotizaciones_ibfk_1` FOREIGN KEY (`solicitud_id`) REFERENCES `solicitudes_compra` (`id`),
  CONSTRAINT `cotizaciones_ibfk_2` FOREIGN KEY (`proveedor_id`) REFERENCES `proveedores` (`id`),
  CONSTRAINT `cotizaciones_ibfk_3` FOREIGN KEY (`condicion_pago_id`) REFERENCES `condiciones_pago` (`id`),
  CONSTRAINT `cotizaciones_ibfk_4` FOREIGN KEY (`moneda`) REFERENCES `monedas` (`codigo`),
  CONSTRAINT `cotizaciones_ibfk_5` FOREIGN KEY (`created_by`) REFERENCES `usuarios` (`id`),
  CONSTRAINT `cotizaciones_ibfk_6` FOREIGN KEY (`updated_by`) REFERENCES `usuarios` (`id`),
  CONSTRAINT `cotizaciones_ibfk_7` FOREIGN KEY (`deleted_by`) REFERENCES `usuarios` (`id`),
  CONSTRAINT `fk_cotizacion_version` FOREIGN KEY (`cotizacion_anterior_id`, `solicitud_id`, `proveedor_id`) REFERENCES `cotizaciones` (`id`, `solicitud_id`, `proveedor_id`),
  CONSTRAINT `chk_cot_subtotal` CHECK (`subtotal` >= 0),
  CONSTRAINT `chk_cot_impuestos` CHECK (`impuestos` >= 0),
  CONSTRAINT `chk_cot_retenciones` CHECK (`retenciones` >= 0),
  CONSTRAINT `chk_cot_total` CHECK (`total` >= 0),
  CONSTRAINT `chk_cot_total_formula` CHECK (`total` = `subtotal` + `impuestos` - `retenciones`),
  CONSTRAINT `chk_cot_tipo_cambio` CHECK (`tipo_cambio_mxn` > 0),
  CONSTRAINT `chk_cot_numero_version` CHECK (`numero_version` >= 1),
  CONSTRAINT `chk_cot_version_pair` CHECK (`cotizacion_anterior_id` is null and `numero_version` = 1 or `cotizacion_anterior_id` is not null and `numero_version` > 1),
  CONSTRAINT `chk_cot_moneda` CHECK (`moneda` <> 'MXN' or `tipo_cambio_mxn` = 1)
) ENGINE=InnoDB AUTO_INCREMENT=5960 DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_general_ci;

DROP TABLE IF EXISTS `distribuciones_centro_costo`;
CREATE TABLE `distribuciones_centro_costo` (
  `id` int(11) NOT NULL AUTO_INCREMENT,
  `concepto_solicitud_id` int(11) NOT NULL,
  `centro_costo_id` int(11) NOT NULL,
  `porcentaje` decimal(5,2) NOT NULL,
  `created_at` datetime DEFAULT NULL,
  `created_by` int(11) DEFAULT NULL,
  PRIMARY KEY (`id`),
  UNIQUE KEY `uq_distribucion_concepto_centro` (`concepto_solicitud_id`,`centro_costo_id`),
  KEY `distribuciones_centro_costo_ibfk_2` (`centro_costo_id`),
  KEY `fk_dist_created_by` (`created_by`),
  CONSTRAINT `distribuciones_centro_costo_ibfk_2` FOREIGN KEY (`centro_costo_id`) REFERENCES `centros_costos` (`id`) ON DELETE CASCADE,
  CONSTRAINT `fk_dist_concepto_solicitud` FOREIGN KEY (`concepto_solicitud_id`) REFERENCES `conceptos_solicitud` (`id`) ON DELETE CASCADE,
  CONSTRAINT `fk_dist_created_by` FOREIGN KEY (`created_by`) REFERENCES `usuarios` (`id`) ON DELETE CASCADE,
  CONSTRAINT `chk_dist_porcentaje` CHECK (`porcentaje` > 0 and `porcentaje` <= 100)
) ENGINE=InnoDB AUTO_INCREMENT=9296 DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_general_ci;

DROP TABLE IF EXISTS `empresas`;
CREATE TABLE `empresas` (
  `id` int(11) NOT NULL AUTO_INCREMENT,
  `nombre` varchar(150) NOT NULL,
  `razon_social` varchar(200) DEFAULT NULL,
  `rfc` varchar(20) DEFAULT NULL,
  `regimen_fiscal_id` int(11) DEFAULT NULL,
  `activo` tinyint(1) DEFAULT 1,
  `created_at` datetime DEFAULT NULL,
  `updated_at` datetime DEFAULT current_timestamp() ON UPDATE current_timestamp(),
  PRIMARY KEY (`id`),
  UNIQUE KEY `uq_empresas_rfc` (`rfc`),
  KEY `fk_empresas_regimen_fiscal` (`regimen_fiscal_id`),
  CONSTRAINT `fk_empresas_regimen_fiscal` FOREIGN KEY (`regimen_fiscal_id`) REFERENCES `regimenes_fiscales` (`id`)
) ENGINE=InnoDB AUTO_INCREMENT=5918 DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_general_ci;

DROP TABLE IF EXISTS `factura_documentos`;
CREATE TABLE `factura_documentos` (
  `id` int(11) NOT NULL AUTO_INCREMENT,
  `factura_id` char(36) CHARACTER SET utf8mb4 COLLATE utf8mb4_bin NOT NULL,
  `tipo` enum('pdf','xml') NOT NULL,
  `nombre_original` varchar(255) NOT NULL,
  `ruta_relativa` varchar(500) NOT NULL,
  `mime` varchar(100) NOT NULL,
  `tamano_bytes` bigint(20) NOT NULL,
  `created_at` datetime DEFAULT NULL,
  `created_by` int(11) NOT NULL,
  PRIMARY KEY (`id`),
  KEY `idx_factura_documentos_factura` (`factura_id`),
  KEY `factura_documentos_ibfk_2` (`created_by`),
  CONSTRAINT `factura_documentos_ibfk_1` FOREIGN KEY (`factura_id`) REFERENCES `facturas_proveedor` (`id`) ON DELETE CASCADE,
  CONSTRAINT `factura_documentos_ibfk_2` FOREIGN KEY (`created_by`) REFERENCES `usuarios` (`id`) ON DELETE CASCADE
) ENGINE=InnoDB AUTO_INCREMENT=98 DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_general_ci;

DROP TABLE IF EXISTS `facturas_proveedor`;
CREATE TABLE `facturas_proveedor` (
  `id` char(36) CHARACTER SET utf8mb4 COLLATE utf8mb4_bin NOT NULL,
  `empresa_id` int(11) NOT NULL,
  `proveedor_id` int(11) NOT NULL,
  `regimen_fiscal_emisor_id` int(11) DEFAULT NULL,
  `regimen_fiscal_receptor_id` int(11) DEFAULT NULL,
  `serie` varchar(20) NOT NULL,
  `folio` varchar(20) NOT NULL,
  `uuid_cfdi` varchar(36) DEFAULT NULL,
  `estado` enum('borrador','pendiente_revision','aprobada','rechazada','cancelada') NOT NULL DEFAULT 'borrador',
  `fecha_emision` date NOT NULL,
  `fecha_vencimiento` date NOT NULL,
  `subtotal` decimal(14,4) NOT NULL DEFAULT 0.0000,
  `impuestos` decimal(14,4) NOT NULL DEFAULT 0.0000,
  `retenciones` decimal(14,4) NOT NULL DEFAULT 0.0000,
  `total` decimal(14,4) NOT NULL,
  `condicion_pago_id` int(11) DEFAULT NULL,
  `emision_tipo` enum('normal','reimpresa','correccion') NOT NULL DEFAULT 'normal',
  `orden_compra_id` int(11) DEFAULT NULL,
  `created_at` datetime NOT NULL,
  `updated_at` datetime NOT NULL,
  `moneda` char(3) DEFAULT NULL,
  `decimales_moneda` tinyint(4) DEFAULT NULL,
  `tipo_cambio_mxn` decimal(18,8) DEFAULT NULL,
  `motivo_rechazo` text DEFAULT NULL,
  `motivo_cancelacion` text DEFAULT NULL,
  `revisado_por` int(11) DEFAULT NULL,
  `created_by` int(11) DEFAULT NULL,
  `fecha_revision` datetime DEFAULT NULL,
  PRIMARY KEY (`id`),
  UNIQUE KEY `uq_facturas_empresa_proveedor_serie_folio` (`empresa_id`,`proveedor_id`,`serie`,`folio`),
  UNIQUE KEY `uq_factura_uuid_cfdi` (`uuid_cfdi`),
  KEY `fk_facturas_revisado_por` (`revisado_por`),
  KEY `idx_facturas_orden` (`orden_compra_id`),
  KEY `fk_facturas_proveedor_moneda` (`moneda`),
  KEY `fk_facturas_regimen_emisor` (`regimen_fiscal_emisor_id`),
  KEY `fk_facturas_regimen_receptor` (`regimen_fiscal_receptor_id`),
  KEY `fk_facturas_proveedor` (`proveedor_id`),
  KEY `fk_facturas_condicion_pago` (`condicion_pago_id`),
  CONSTRAINT `fk_facturas_condicion_pago` FOREIGN KEY (`condicion_pago_id`) REFERENCES `condiciones_pago` (`id`),
  CONSTRAINT `fk_facturas_empresa` FOREIGN KEY (`empresa_id`) REFERENCES `empresas` (`id`),
  CONSTRAINT `fk_facturas_orden_compra` FOREIGN KEY (`orden_compra_id`) REFERENCES `ordenes_compra` (`id`),
  CONSTRAINT `fk_facturas_proveedor` FOREIGN KEY (`proveedor_id`) REFERENCES `proveedores` (`id`),
  CONSTRAINT `fk_facturas_proveedor_moneda` FOREIGN KEY (`moneda`) REFERENCES `monedas` (`codigo`),
  CONSTRAINT `fk_facturas_regimen_emisor` FOREIGN KEY (`regimen_fiscal_emisor_id`) REFERENCES `regimenes_fiscales` (`id`),
  CONSTRAINT `fk_facturas_regimen_receptor` FOREIGN KEY (`regimen_fiscal_receptor_id`) REFERENCES `regimenes_fiscales` (`id`),
  CONSTRAINT `fk_facturas_revisado_por` FOREIGN KEY (`revisado_por`) REFERENCES `usuarios` (`id`),
  CONSTRAINT `chk_facturas_fecha_vencimiento` CHECK (`fecha_vencimiento` >= `fecha_emision`)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_general_ci;

DROP TABLE IF EXISTS `historial_estados`;
CREATE TABLE `historial_estados` (
  `id` int(11) NOT NULL AUTO_INCREMENT,
  `entidad` varchar(40) NOT NULL,
  `entidad_id` int(11) DEFAULT NULL,
  `estado_anterior` varchar(50) DEFAULT NULL,
  `estado_nuevo` varchar(50) NOT NULL,
  `usuario_id` int(11) NOT NULL,
  `comentario` text DEFAULT NULL,
  `fecha` datetime DEFAULT NULL,
  `entidad_uuid` char(36) DEFAULT NULL,
  PRIMARY KEY (`id`),
  KEY `idx_historial_entidad` (`entidad`,`entidad_id`),
  KEY `historial_estados_ibfk_1` (`usuario_id`),
  CONSTRAINT `historial_estados_ibfk_1` FOREIGN KEY (`usuario_id`) REFERENCES `usuarios` (`id`) ON DELETE CASCADE
) ENGINE=InnoDB AUTO_INCREMENT=36090 DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_general_ci;

DROP TABLE IF EXISTS `inventario_existencias`;
CREATE TABLE `inventario_existencias` (
  `almacen_id` int(11) NOT NULL,
  `producto_id` int(11) NOT NULL,
  `cantidad_existente` decimal(14,2) NOT NULL DEFAULT 0.00,
  `updated_at` datetime DEFAULT current_timestamp() ON UPDATE current_timestamp(),
  `costo_promedio_mxn` decimal(14,4) NOT NULL DEFAULT 0.0000,
  PRIMARY KEY (`almacen_id`,`producto_id`),
  KEY `producto_id` (`producto_id`),
  CONSTRAINT `inventario_existencias_ibfk_1` FOREIGN KEY (`almacen_id`) REFERENCES `almacenes` (`id`),
  CONSTRAINT `inventario_existencias_ibfk_2` FOREIGN KEY (`producto_id`) REFERENCES `productos` (`id`),
  CONSTRAINT `chk_existencias_no_negativa` CHECK (`cantidad_existente` >= 0)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_general_ci;

DROP TABLE IF EXISTS `modulos`;
CREATE TABLE `modulos` (
  `id` int(11) NOT NULL AUTO_INCREMENT,
  `nombre` varchar(100) NOT NULL,
  `descripcion` text DEFAULT NULL,
  `activo` tinyint(1) DEFAULT 1,
  `created_at` datetime DEFAULT NULL,
  `updated_at` datetime DEFAULT current_timestamp() ON UPDATE current_timestamp(),
  PRIMARY KEY (`id`),
  UNIQUE KEY `nombre` (`nombre`)
) ENGINE=InnoDB AUTO_INCREMENT=217 DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_general_ci;

DROP TABLE IF EXISTS `metodos_pago`;
CREATE TABLE `metodos_pago` (
  `id` int(11) NOT NULL AUTO_INCREMENT,
  `nombre` varchar(100) NOT NULL,
  `activo` tinyint(1) DEFAULT 1,
  `created_at` datetime DEFAULT NULL,
  `updated_at` datetime DEFAULT current_timestamp() ON UPDATE current_timestamp(),
  PRIMARY KEY (`id`),
  UNIQUE KEY `nombre` (`nombre`)
) ENGINE=InnoDB AUTO_INCREMENT=7 DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_general_ci;

DROP TABLE IF EXISTS `monedas`;
CREATE TABLE `monedas` (
  `codigo` char(3) NOT NULL,
  `nombre` varchar(80) NOT NULL,
  `simbolo` varchar(8) DEFAULT NULL,
  `tipo_cambio_mxn` decimal(12,4) DEFAULT NULL,
  `decimales` tinyint(4) NOT NULL DEFAULT 2,
  `activo` tinyint(1) NOT NULL DEFAULT 1,
  PRIMARY KEY (`codigo`),
  CONSTRAINT `chk_monedas_decimales` CHECK (`decimales` between 0 and 4)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_general_ci;

DROP TABLE IF EXISTS `movimientos_inventario`;
CREATE TABLE `movimientos_inventario` (
  `id` int(11) NOT NULL AUTO_INCREMENT,
  `almacen_id` int(11) NOT NULL,
  `producto_id` int(11) NOT NULL,
  `tipo` enum('entrada','salida','ajuste_positivo','ajuste_negativo','devolucion_proveedor','merma') NOT NULL,
  `cantidad` decimal(14,2) NOT NULL,
  `costo_unitario_mxn` decimal(14,4) DEFAULT NULL,
  `concepto_recepcion_id` int(11) DEFAULT NULL,
  `solicitud_inventario_detalle_id` int(11) DEFAULT NULL,
  `etapa_solicitud` enum('surtido','recepcion_traspaso') DEFAULT NULL,
  `usuario_id` int(11) NOT NULL,
  `comentario` text DEFAULT NULL,
  `created_at` datetime DEFAULT NULL,
  `centro_costo_id` int(11) DEFAULT NULL,
  PRIMARY KEY (`id`),
  UNIQUE KEY `uq_movimiento_inventario_recepcion` (`concepto_recepcion_id`),
  UNIQUE KEY `uq_movimiento_inventario_solicitud_etapa` (`solicitud_inventario_detalle_id`,`etapa_solicitud`),
  KEY `idx_movimientos_almacen_producto` (`almacen_id`,`producto_id`),
  KEY `idx_movimientos_centro` (`centro_costo_id`),
  KEY `movimientos_inventario_ibfk_2` (`producto_id`),
  KEY `movimientos_inventario_ibfk_4` (`usuario_id`),
  CONSTRAINT `fk_movinv_centro_costo` FOREIGN KEY (`centro_costo_id`) REFERENCES `centros_costos` (`id`) ON DELETE CASCADE,
  CONSTRAINT `fk_movinv_solicitud_detalle` FOREIGN KEY (`solicitud_inventario_detalle_id`) REFERENCES `solicitudes_inventario_detalle` (`id`) ON DELETE CASCADE,
  CONSTRAINT `movimientos_inventario_ibfk_1` FOREIGN KEY (`almacen_id`) REFERENCES `almacenes` (`id`) ON DELETE CASCADE,
  CONSTRAINT `movimientos_inventario_ibfk_2` FOREIGN KEY (`producto_id`) REFERENCES `productos` (`id`) ON DELETE CASCADE,
  CONSTRAINT `movimientos_inventario_ibfk_3` FOREIGN KEY (`concepto_recepcion_id`) REFERENCES `conceptos_recepcion` (`id`) ON DELETE CASCADE,
  CONSTRAINT `movimientos_inventario_ibfk_4` FOREIGN KEY (`usuario_id`) REFERENCES `usuarios` (`id`) ON DELETE CASCADE,
  CONSTRAINT `chk_movinv_cantidad` CHECK (`cantidad` > 0)
) ENGINE=InnoDB AUTO_INCREMENT=654 DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_general_ci;

DROP TABLE IF EXISTS `movimientos_presupuesto`;
CREATE TABLE `movimientos_presupuesto` (
  `id` int(11) NOT NULL AUTO_INCREMENT,
  `presupuesto_id` int(11) NOT NULL,
  `orden_compra_id` int(11) DEFAULT NULL,
  `tipo` enum('reservado','liberacion_reserva','reserva_a_compromiso','comprometido','liberacion_compromiso','comprometido_a_real') NOT NULL,
  `entidad` varchar(40) NOT NULL,
  `entidad_id` int(11) NOT NULL,
  `monto` decimal(14,4) NOT NULL,
  `usuario_id` int(11) NOT NULL,
  `comentario` text DEFAULT NULL,
  `created_at` datetime DEFAULT NULL,
  PRIMARY KEY (`id`),
  KEY `idx_movimiento_entidad` (`entidad`,`entidad_id`),
  KEY `idx_movimiento_presupuesto_orden` (`orden_compra_id`),
  KEY `movimientos_presupuesto_ibfk_1` (`presupuesto_id`),
  KEY `movimientos_presupuesto_ibfk_2` (`usuario_id`),
  CONSTRAINT `fk_movimiento_orden` FOREIGN KEY (`orden_compra_id`) REFERENCES `ordenes_compra` (`id`) ON DELETE CASCADE,
  CONSTRAINT `movimientos_presupuesto_ibfk_1` FOREIGN KEY (`presupuesto_id`) REFERENCES `presupuestos_centro_costo` (`id`) ON DELETE CASCADE,
  CONSTRAINT `movimientos_presupuesto_ibfk_2` FOREIGN KEY (`usuario_id`) REFERENCES `usuarios` (`id`) ON DELETE CASCADE,
  CONSTRAINT `chk_mov_monto` CHECK (`monto` > 0)
) ENGINE=InnoDB AUTO_INCREMENT=3028 DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_general_ci;

DROP TABLE IF EXISTS `orden_aprobaciones`;
CREATE TABLE `orden_aprobaciones` (
  `id` int(11) NOT NULL AUTO_INCREMENT,
  `orden_compra_id` int(11) NOT NULL,
  `nivel` smallint(6) NOT NULL,
  `aprobador_id` int(11) NOT NULL,
  `estado` enum('pendiente','aprobada','rechazada') NOT NULL DEFAULT 'pendiente',
  `fecha_decision` datetime DEFAULT NULL,
  `comentario` text DEFAULT NULL,
  `created_at` datetime DEFAULT NULL,
  `updated_at` datetime DEFAULT NULL,
  PRIMARY KEY (`id`),
  UNIQUE KEY `uq_orden_aprobacion_nivel` (`orden_compra_id`,`nivel`),
  KEY `orden_aprobaciones_ibfk_2` (`aprobador_id`),
  CONSTRAINT `orden_aprobaciones_ibfk_1` FOREIGN KEY (`orden_compra_id`) REFERENCES `ordenes_compra` (`id`) ON DELETE CASCADE,
  CONSTRAINT `orden_aprobaciones_ibfk_2` FOREIGN KEY (`aprobador_id`) REFERENCES `usuarios` (`id`) ON DELETE CASCADE,
  CONSTRAINT `chk_oa_nivel` CHECK (`nivel` > 0)
) ENGINE=InnoDB AUTO_INCREMENT=1342 DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_general_ci;

DROP TABLE IF EXISTS `orden_documentos`;
CREATE TABLE `orden_documentos` (
  `id` int(11) NOT NULL AUTO_INCREMENT,
  `orden_compra_id` int(11) NOT NULL,
  `tipo` enum('pdf','xml','imagen') NOT NULL,
  `nombre_original` varchar(255) NOT NULL,
  `ruta_relativa` varchar(500) NOT NULL,
  `mime` varchar(100) NOT NULL,
  `tamano_bytes` bigint(20) NOT NULL,
  `created_at` datetime DEFAULT NULL,
  `created_by` int(11) NOT NULL,
  PRIMARY KEY (`id`),
  KEY `idx_orden_documentos_orden` (`orden_compra_id`),
  KEY `orden_documentos_ibfk_2` (`created_by`),
  CONSTRAINT `orden_documentos_ibfk_1` FOREIGN KEY (`orden_compra_id`) REFERENCES `ordenes_compra` (`id`) ON DELETE CASCADE,
  CONSTRAINT `orden_documentos_ibfk_2` FOREIGN KEY (`created_by`) REFERENCES `usuarios` (`id`) ON DELETE CASCADE
) ENGINE=InnoDB AUTO_INCREMENT=50 DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_general_ci;

DROP TABLE IF EXISTS `ordenes_compra`;
CREATE TABLE `ordenes_compra` (
  `id` int(11) NOT NULL AUTO_INCREMENT,
  `folio` varchar(30) NOT NULL,
  `solicitud_id` int(11) NOT NULL,
  `proveedor_id` int(11) NOT NULL,
  `cotizacion_id` int(11) NOT NULL,
  `fecha_orden` date NOT NULL,
  `subtotal` decimal(14,4) NOT NULL DEFAULT 0.0000,
  `impuestos` decimal(14,4) NOT NULL DEFAULT 0.0000,
  `retenciones` decimal(14,4) NOT NULL DEFAULT 0.0000,
  `total` decimal(14,4) NOT NULL DEFAULT 0.0000,
  `moneda` char(3) NOT NULL DEFAULT 'MXN',
  `decimales_moneda` tinyint(4) DEFAULT NULL,
  `tipo_cambio_mxn` decimal(18,8) NOT NULL,
  `condicion_pago_id` int(11) DEFAULT NULL,
  `fecha_entrega` date DEFAULT NULL,
  `facturacion_cerrada_en` datetime DEFAULT NULL,
  `facturacion_cerrada_por` int(11) DEFAULT NULL,
  `estado` enum('borrador','pendiente_aprobacion','generada','enviada','completada','rechazada','cancelada') NOT NULL DEFAULT 'borrador',
  `elaborado_por` int(11) NOT NULL,
  `created_at` datetime DEFAULT NULL,
  `updated_at` datetime DEFAULT current_timestamp() ON UPDATE current_timestamp(),
  `deleted_at` datetime DEFAULT NULL,
  `created_by` int(11) DEFAULT NULL,
  `updated_by` int(11) DEFAULT NULL,
  `deleted_by` int(11) DEFAULT NULL,
  `cotizacion_orden_activa` int(11) GENERATED ALWAYS AS (case when `estado` not in ('cancelada','rechazada') and `deleted_at` is null then `cotizacion_id` else NULL end) STORED,
  PRIMARY KEY (`id`),
  UNIQUE KEY `uq_orden_cotizacion` (`id`,`cotizacion_id`),
  UNIQUE KEY `uq_ordenes_folio` (`folio`),
  UNIQUE KEY `uq_orden_cotizacion_activa` (`cotizacion_orden_activa`),
  KEY `solicitud_id` (`solicitud_id`),
  KEY `proveedor_id` (`proveedor_id`),
  KEY `moneda` (`moneda`),
  KEY `condicion_pago_id` (`condicion_pago_id`),
  KEY `elaborado_por` (`elaborado_por`),
  KEY `fk_orden_cotizacion` (`cotizacion_id`,`solicitud_id`,`proveedor_id`),
  KEY `idx_ordenes_estado` (`estado`),
  CONSTRAINT `fk_orden_cotizacion` FOREIGN KEY (`cotizacion_id`, `solicitud_id`, `proveedor_id`) REFERENCES `cotizaciones` (`id`, `solicitud_id`, `proveedor_id`),
  CONSTRAINT `ordenes_compra_ibfk_1` FOREIGN KEY (`solicitud_id`) REFERENCES `solicitudes_compra` (`id`),
  CONSTRAINT `ordenes_compra_ibfk_2` FOREIGN KEY (`proveedor_id`) REFERENCES `proveedores` (`id`),
  CONSTRAINT `ordenes_compra_ibfk_3` FOREIGN KEY (`cotizacion_id`) REFERENCES `cotizaciones` (`id`),
  CONSTRAINT `ordenes_compra_ibfk_4` FOREIGN KEY (`moneda`) REFERENCES `monedas` (`codigo`),
  CONSTRAINT `ordenes_compra_ibfk_5` FOREIGN KEY (`condicion_pago_id`) REFERENCES `condiciones_pago` (`id`),
  CONSTRAINT `ordenes_compra_ibfk_6` FOREIGN KEY (`elaborado_por`) REFERENCES `usuarios` (`id`),
  CONSTRAINT `chk_ord_subtotal` CHECK (`subtotal` >= 0),
  CONSTRAINT `chk_ord_impuestos` CHECK (`impuestos` >= 0),
  CONSTRAINT `chk_ord_retenciones` CHECK (`retenciones` >= 0),
  CONSTRAINT `chk_ord_total` CHECK (`total` >= 0),
  CONSTRAINT `chk_ord_total_formula` CHECK (`total` = `subtotal` + `impuestos` - `retenciones`),
  CONSTRAINT `chk_ord_tipo_cambio` CHECK (`tipo_cambio_mxn` > 0),
  CONSTRAINT `chk_ord_moneda` CHECK (`moneda` <> 'MXN' or `tipo_cambio_mxn` = 1)
) ENGINE=InnoDB AUTO_INCREMENT=3419 DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_general_ci;

DROP TABLE IF EXISTS `pago_documentos`;
CREATE TABLE `pago_documentos` (
  `id` int(11) NOT NULL AUTO_INCREMENT,
  `pago_id` int(11) NOT NULL,
  `tipo` enum('pdf','xml','imagen') NOT NULL,
  `nombre_original` varchar(255) NOT NULL,
  `ruta_relativa` varchar(500) NOT NULL,
  `mime` varchar(100) NOT NULL,
  `tamano_bytes` bigint(20) NOT NULL,
  `created_at` datetime DEFAULT NULL,
  `created_by` int(11) NOT NULL,
  PRIMARY KEY (`id`),
  KEY `idx_pago_documentos_pago` (`pago_id`),
  KEY `pago_documentos_ibfk_2` (`created_by`),
  CONSTRAINT `pago_documentos_ibfk_1` FOREIGN KEY (`pago_id`) REFERENCES `pagos` (`id`) ON DELETE CASCADE,
  CONSTRAINT `pago_documentos_ibfk_2` FOREIGN KEY (`created_by`) REFERENCES `usuarios` (`id`) ON DELETE CASCADE
) ENGINE=InnoDB AUTO_INCREMENT=31 DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_general_ci;

DROP TABLE IF EXISTS `pagos`;
CREATE TABLE `pagos` (
  `id` int(11) NOT NULL AUTO_INCREMENT,
  `empresa_id` int(11) NOT NULL,
  `proveedor_id` int(11) NOT NULL,
  `folio` varchar(40) NOT NULL,
  `fecha_pago` datetime NOT NULL,
  `monto` decimal(14,4) NOT NULL,
  `moneda` char(3) NOT NULL,
  `decimales_moneda` tinyint(4) DEFAULT NULL,
  `tipo_cambio_mxn` decimal(18,8) NOT NULL,
  `metodo_pago_id` int(11) NOT NULL,
  `referencia_bancaria` varchar(100) DEFAULT NULL,
  `estado` enum('borrador','procesado','cancelado') NOT NULL DEFAULT 'borrador',
  `fecha_procesado` datetime DEFAULT NULL,
  `procesado_por` int(11) DEFAULT NULL,
  `fecha_cancelado` datetime DEFAULT NULL,
  `cancelado_por` int(11) DEFAULT NULL,
  `motivo_cancelacion` text DEFAULT NULL,
  `created_at` datetime DEFAULT NULL,
  `updated_at` datetime DEFAULT current_timestamp() ON UPDATE current_timestamp(),
  `created_by` int(11) NOT NULL,
  PRIMARY KEY (`id`),
  UNIQUE KEY `uq_pago_empresa_folio` (`empresa_id`,`folio`),
  KEY `proveedor_id` (`proveedor_id`),
  KEY `moneda` (`moneda`),
  KEY `procesado_por` (`procesado_por`),
  KEY `cancelado_por` (`cancelado_por`),
  KEY `created_by` (`created_by`),
  CONSTRAINT `pagos_ibfk_1` FOREIGN KEY (`empresa_id`) REFERENCES `empresas` (`id`),
  CONSTRAINT `pagos_ibfk_2` FOREIGN KEY (`proveedor_id`) REFERENCES `proveedores` (`id`),
  CONSTRAINT `pagos_ibfk_3` FOREIGN KEY (`moneda`) REFERENCES `monedas` (`codigo`),
  CONSTRAINT `pagos_ibfk_4` FOREIGN KEY (`procesado_por`) REFERENCES `usuarios` (`id`),
  CONSTRAINT `pagos_ibfk_5` FOREIGN KEY (`cancelado_por`) REFERENCES `usuarios` (`id`),
  CONSTRAINT `pagos_ibfk_6` FOREIGN KEY (`created_by`) REFERENCES `usuarios` (`id`),
  CONSTRAINT `chk_pago_monto` CHECK (`monto` > 0),
  CONSTRAINT `chk_pago_tc` CHECK (`tipo_cambio_mxn` > 0),
  CONSTRAINT `chk_pago_tc_mxn` CHECK (`moneda` <> 'MXN' or `tipo_cambio_mxn` = 1)
) ENGINE=InnoDB AUTO_INCREMENT=157 DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_general_ci;

DROP TABLE IF EXISTS `permiso_acciones`;
CREATE TABLE `permiso_acciones` (
  `permiso_id` int(11) NOT NULL,
  `modulo_id` int(11) NOT NULL,
  `accion_id` int(11) NOT NULL,
  PRIMARY KEY (`permiso_id`,`modulo_id`,`accion_id`),
  KEY `modulo_id` (`modulo_id`),
  KEY `accion_id` (`accion_id`),
  CONSTRAINT `permiso_acciones_ibfk_1` FOREIGN KEY (`permiso_id`) REFERENCES `permisos` (`id`) ON DELETE CASCADE,
  CONSTRAINT `permiso_acciones_ibfk_2` FOREIGN KEY (`modulo_id`) REFERENCES `modulos` (`id`) ON DELETE CASCADE,
  CONSTRAINT `permiso_acciones_ibfk_3` FOREIGN KEY (`accion_id`) REFERENCES `acciones` (`id`) ON DELETE CASCADE
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_general_ci;

DROP TABLE IF EXISTS `permisos`;
CREATE TABLE `permisos` (
  `id` int(11) NOT NULL AUTO_INCREMENT,
  `nombre` varchar(100) NOT NULL,
  `descripcion` text DEFAULT NULL,
  `created_at` datetime DEFAULT NULL,
  `updated_at` datetime DEFAULT current_timestamp() ON UPDATE current_timestamp(),
  PRIMARY KEY (`id`),
  UNIQUE KEY `nombre` (`nombre`)
) ENGINE=InnoDB AUTO_INCREMENT=727 DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_general_ci;

DROP TABLE IF EXISTS `presupuestos_centro_costo`;
CREATE TABLE `presupuestos_centro_costo` (
  `id` int(11) NOT NULL AUTO_INCREMENT,
  `empresa_id` int(11) NOT NULL,
  `centro_costo_id` int(11) NOT NULL,
  `anio` int(11) NOT NULL,
  `mes` tinyint(4) NOT NULL DEFAULT 0,
  `grupo` varchar(50) NOT NULL DEFAULT '',
  `monto_asignado` decimal(14,4) NOT NULL DEFAULT 0.0000,
  `monto_reservado` decimal(14,4) NOT NULL DEFAULT 0.0000,
  `monto_comprometido` decimal(14,4) NOT NULL DEFAULT 0.0000,
  `monto_real` decimal(14,4) NOT NULL DEFAULT 0.0000,
  `activo` tinyint(1) NOT NULL DEFAULT 1,
  `created_at` datetime DEFAULT NULL,
  `updated_at` datetime DEFAULT current_timestamp() ON UPDATE current_timestamp(),
  PRIMARY KEY (`id`),
  UNIQUE KEY `uq_presupuesto_centro_periodo_grupo` (`empresa_id`,`centro_costo_id`,`anio`,`mes`,`grupo`),
  KEY `centro_costo_id` (`centro_costo_id`),
  CONSTRAINT `fk_presu_centro_empresa` FOREIGN KEY (`empresa_id`, `centro_costo_id`) REFERENCES `centros_costos` (`empresa_id`, `id`),
  CONSTRAINT `presupuestos_centro_costo_ibfk_1` FOREIGN KEY (`empresa_id`) REFERENCES `empresas` (`id`),
  CONSTRAINT `presupuestos_centro_costo_ibfk_2` FOREIGN KEY (`centro_costo_id`) REFERENCES `centros_costos` (`id`),
  CONSTRAINT `chk_presu_anio` CHECK (`anio` >= 2000),
  CONSTRAINT `chk_presu_mes` CHECK (`mes` >= 0 and `mes` <= 12),
  CONSTRAINT `chk_presu_asignado` CHECK (`monto_asignado` >= 0),
  CONSTRAINT `chk_presu_reservado` CHECK (`monto_reservado` >= 0),
  CONSTRAINT `chk_presu_comprometido` CHECK (`monto_comprometido` >= 0),
  CONSTRAINT `chk_presu_real` CHECK (`monto_real` >= 0)
) ENGINE=InnoDB AUTO_INCREMENT=2225 DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_general_ci;

DROP TABLE IF EXISTS `productos`;
CREATE TABLE `productos` (
  `id` int(11) NOT NULL AUTO_INCREMENT,
  `sku` varchar(50) DEFAULT NULL,
  `nombre` varchar(150) NOT NULL,
  `descripcion` text DEFAULT NULL,
  `unidad_medida_id` int(11) NOT NULL,
  `moneda` char(3) NOT NULL DEFAULT 'MXN',
  `controla_inventario` tinyint(1) NOT NULL DEFAULT 1,
  `clasificacion` enum('P','NP') NOT NULL COMMENT 'P=permitido; NP=no permitido',
  `activo` tinyint(1) DEFAULT 1,
  `created_at` datetime DEFAULT NULL,
  `updated_at` datetime DEFAULT current_timestamp() ON UPDATE current_timestamp(),
  PRIMARY KEY (`id`),
  UNIQUE KEY `uq_producto_sku` (`sku`),
  KEY `unidad_medida_id` (`unidad_medida_id`),
  KEY `moneda` (`moneda`),
  CONSTRAINT `productos_ibfk_2` FOREIGN KEY (`unidad_medida_id`) REFERENCES `unidades_medida` (`id`),
  CONSTRAINT `productos_ibfk_3` FOREIGN KEY (`moneda`) REFERENCES `monedas` (`codigo`)
) ENGINE=InnoDB AUTO_INCREMENT=3627 DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_general_ci;

DROP TABLE IF EXISTS `proveedor_productos`;
CREATE TABLE `proveedor_productos` (
  `proveedor_id` int(11) NOT NULL,
  `producto_id` int(11) NOT NULL,
  `codigo_producto_proveedor` varchar(80) DEFAULT NULL,
  `precio_unitario` decimal(14,4) DEFAULT NULL,
  `moneda` char(3) NOT NULL DEFAULT 'MXN',
  `dias_entrega` int(11) DEFAULT NULL,
  `cantidad_minima` decimal(12,2) DEFAULT NULL,
  `activo` tinyint(1) NOT NULL DEFAULT 1,
  `created_at` datetime DEFAULT NULL,
  `updated_at` datetime DEFAULT current_timestamp() ON UPDATE current_timestamp(),
  PRIMARY KEY (`proveedor_id`,`producto_id`),
  KEY `producto_id` (`producto_id`),
  KEY `moneda` (`moneda`),
  CONSTRAINT `proveedor_productos_ibfk_1` FOREIGN KEY (`proveedor_id`) REFERENCES `proveedores` (`id`),
  CONSTRAINT `proveedor_productos_ibfk_2` FOREIGN KEY (`producto_id`) REFERENCES `productos` (`id`),
  CONSTRAINT `proveedor_productos_ibfk_3` FOREIGN KEY (`moneda`) REFERENCES `monedas` (`codigo`),
  CONSTRAINT `chk_pp_precio` CHECK (`precio_unitario` is null or `precio_unitario` >= 0),
  CONSTRAINT `chk_pp_dias` CHECK (`dias_entrega` is null or `dias_entrega` >= 0),
  CONSTRAINT `chk_pp_cantidad` CHECK (`cantidad_minima` is null or `cantidad_minima` >= 0)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_general_ci;

DROP TABLE IF EXISTS `proveedor_servicios`;
CREATE TABLE `proveedor_servicios` (
  `proveedor_id` int(11) NOT NULL,
  `servicio_id` int(11) NOT NULL,
  `codigo_servicio_proveedor` varchar(80) DEFAULT NULL,
  `precio_unitario` decimal(14,4) DEFAULT NULL,
  `moneda` char(3) NOT NULL DEFAULT 'MXN',
  `dias_entrega` int(11) DEFAULT NULL,
  `activo` tinyint(1) NOT NULL DEFAULT 1,
  `created_at` datetime DEFAULT NULL,
  `updated_at` datetime DEFAULT current_timestamp() ON UPDATE current_timestamp(),
  PRIMARY KEY (`proveedor_id`,`servicio_id`),
  KEY `servicio_id` (`servicio_id`),
  KEY `moneda` (`moneda`),
  CONSTRAINT `proveedor_servicios_ibfk_1` FOREIGN KEY (`proveedor_id`) REFERENCES `proveedores` (`id`),
  CONSTRAINT `proveedor_servicios_ibfk_2` FOREIGN KEY (`servicio_id`) REFERENCES `servicios` (`id`),
  CONSTRAINT `proveedor_servicios_ibfk_3` FOREIGN KEY (`moneda`) REFERENCES `monedas` (`codigo`),
  CONSTRAINT `chk_ps_precio` CHECK (`precio_unitario` is null or `precio_unitario` >= 0),
  CONSTRAINT `chk_ps_dias` CHECK (`dias_entrega` is null or `dias_entrega` >= 0)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_general_ci;

DROP TABLE IF EXISTS `proveedores`;
CREATE TABLE `proveedores` (
  `id` int(11) NOT NULL AUTO_INCREMENT,
  `razon_social` varchar(200) NOT NULL,
  `nombre_comercial` varchar(200) DEFAULT NULL,
  `rfc` varchar(20) DEFAULT NULL,
  `contacto` varchar(150) DEFAULT NULL,
  `telefono` varchar(30) DEFAULT NULL,
  `correo` varchar(150) DEFAULT NULL,
  `direccion` varchar(250) DEFAULT NULL,
  `ciudad` varchar(100) DEFAULT NULL,
  `estado` varchar(100) DEFAULT NULL,
  `condicion_pago_id` int(11) DEFAULT NULL,
  `cuenta_bancaria` varchar(50) DEFAULT NULL,
  `anexo_nombre` varchar(255) DEFAULT NULL,
  `anexo_ruta` varchar(255) DEFAULT NULL,
  `anexo_mime` varchar(100) DEFAULT NULL,
  `activo` tinyint(1) DEFAULT 1,
  `created_at` datetime DEFAULT NULL,
  `updated_at` datetime DEFAULT current_timestamp() ON UPDATE current_timestamp(),
  `deleted_at` datetime DEFAULT NULL,
  `created_by` int(11) DEFAULT NULL,
  `updated_by` int(11) DEFAULT NULL,
  `deleted_by` int(11) DEFAULT NULL,
  `regimen_fiscal_id` int(11) DEFAULT NULL,
  PRIMARY KEY (`id`),
  UNIQUE KEY `uq_proveedores_rfc` (`rfc`),
  KEY `condicion_pago_id` (`condicion_pago_id`),
  KEY `created_by` (`created_by`),
  KEY `updated_by` (`updated_by`),
  KEY `deleted_by` (`deleted_by`),
  KEY `fk_proveedores_regimen_fiscal` (`regimen_fiscal_id`),
  CONSTRAINT `fk_proveedores_regimen_fiscal` FOREIGN KEY (`regimen_fiscal_id`) REFERENCES `regimenes_fiscales` (`id`),
  CONSTRAINT `proveedores_ibfk_1` FOREIGN KEY (`condicion_pago_id`) REFERENCES `condiciones_pago` (`id`),
  CONSTRAINT `proveedores_ibfk_2` FOREIGN KEY (`created_by`) REFERENCES `usuarios` (`id`),
  CONSTRAINT `proveedores_ibfk_3` FOREIGN KEY (`updated_by`) REFERENCES `usuarios` (`id`),
  CONSTRAINT `proveedores_ibfk_4` FOREIGN KEY (`deleted_by`) REFERENCES `usuarios` (`id`)
) ENGINE=InnoDB AUTO_INCREMENT=3467 DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_general_ci;

DROP TABLE IF EXISTS `recepciones`;
CREATE TABLE `recepciones` (
  `id` int(11) NOT NULL AUTO_INCREMENT,
  `orden_compra_id` int(11) NOT NULL,
  `almacen_id` int(11) DEFAULT NULL,
  `folio` varchar(30) NOT NULL,
  `fecha_recepcion` datetime NOT NULL,
  `recibido_por` int(11) NOT NULL,
  `observaciones` text DEFAULT NULL,
  `estado` enum('parcial','completa','rechazada') NOT NULL DEFAULT 'parcial',
  `created_at` datetime DEFAULT NULL,
  `updated_at` datetime DEFAULT current_timestamp() ON UPDATE current_timestamp(),
  `deleted_at` datetime DEFAULT NULL,
  PRIMARY KEY (`id`),
  UNIQUE KEY `uq_recepcion_orden_id` (`id`,`orden_compra_id`),
  UNIQUE KEY `uq_recepciones_folio` (`folio`),
  KEY `almacen_id` (`almacen_id`),
  KEY `recibido_por` (`recibido_por`),
  KEY `idx_recepciones_orden` (`orden_compra_id`),
  CONSTRAINT `recepciones_ibfk_1` FOREIGN KEY (`orden_compra_id`) REFERENCES `ordenes_compra` (`id`),
  CONSTRAINT `recepciones_ibfk_2` FOREIGN KEY (`almacen_id`) REFERENCES `almacenes` (`id`),
  CONSTRAINT `recepciones_ibfk_3` FOREIGN KEY (`recibido_por`) REFERENCES `usuarios` (`id`)
) ENGINE=InnoDB AUTO_INCREMENT=2156 DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_general_ci;

DROP TABLE IF EXISTS `regimenes_fiscales`;
CREATE TABLE `regimenes_fiscales` (
  `id` int(11) NOT NULL AUTO_INCREMENT,
  `codigo` char(3) NOT NULL,
  `nombre` varchar(150) NOT NULL,
  `tipo_persona` enum('fisica','moral','extranjero') NOT NULL,
  `activo` tinyint(1) DEFAULT 1,
  `created_at` datetime DEFAULT NULL,
  `updated_at` datetime DEFAULT NULL,
  PRIMARY KEY (`id`),
  UNIQUE KEY `uq_regimenes_codigo_tipo` (`codigo`,`tipo_persona`)
) ENGINE=InnoDB AUTO_INCREMENT=773 DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_general_ci;

DROP TABLE IF EXISTS `rol_permisos`;
CREATE TABLE `rol_permisos` (
  `rol_id` int(11) NOT NULL,
  `permiso_id` int(11) NOT NULL,
  PRIMARY KEY (`rol_id`,`permiso_id`),
  KEY `permiso_id` (`permiso_id`),
  CONSTRAINT `rol_permisos_ibfk_1` FOREIGN KEY (`rol_id`) REFERENCES `roles` (`id`) ON DELETE CASCADE,
  CONSTRAINT `rol_permisos_ibfk_2` FOREIGN KEY (`permiso_id`) REFERENCES `permisos` (`id`) ON DELETE CASCADE
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_general_ci;

DROP TABLE IF EXISTS `roles`;
CREATE TABLE `roles` (
  `id` int(11) NOT NULL AUTO_INCREMENT,
  `nombre` varchar(100) NOT NULL,
  `descripcion` text DEFAULT NULL,
  `activo` tinyint(1) DEFAULT 1,
  `created_at` datetime DEFAULT NULL,
  `updated_at` datetime DEFAULT current_timestamp() ON UPDATE current_timestamp(),
  PRIMARY KEY (`id`),
  UNIQUE KEY `nombre` (`nombre`)
) ENGINE=InnoDB AUTO_INCREMENT=16538 DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_general_ci;

DROP TABLE IF EXISTS `servicios`;
CREATE TABLE `servicios` (
  `id` int(11) NOT NULL AUTO_INCREMENT,
  `codigo` varchar(50) DEFAULT NULL,
  `nombre` varchar(150) NOT NULL,
  `descripcion` text DEFAULT NULL,
  `unidad_medida_id` int(11) DEFAULT NULL,
  `moneda` char(3) NOT NULL DEFAULT 'MXN',
  `activo` tinyint(1) DEFAULT 1,
  `created_at` datetime DEFAULT NULL,
  `updated_at` datetime DEFAULT current_timestamp() ON UPDATE current_timestamp(),
  PRIMARY KEY (`id`),
  UNIQUE KEY `uq_servicio_codigo` (`codigo`),
  KEY `unidad_medida_id` (`unidad_medida_id`),
  KEY `moneda` (`moneda`),
  CONSTRAINT `servicios_ibfk_2` FOREIGN KEY (`unidad_medida_id`) REFERENCES `unidades_medida` (`id`),
  CONSTRAINT `servicios_ibfk_3` FOREIGN KEY (`moneda`) REFERENCES `monedas` (`codigo`)
) ENGINE=InnoDB AUTO_INCREMENT=550 DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_general_ci;

DROP TABLE IF EXISTS `solicitud_aprobaciones`;
CREATE TABLE `solicitud_aprobaciones` (
  `id` int(11) NOT NULL AUTO_INCREMENT,
  `solicitud_id` int(11) NOT NULL,
  `nivel` smallint(6) NOT NULL,
  `aprobador_id` int(11) NOT NULL,
  `estado` enum('pendiente','aprobada','rechazada') NOT NULL DEFAULT 'pendiente',
  `fecha_decision` datetime DEFAULT NULL,
  `comentario` text DEFAULT NULL,
  `created_at` datetime DEFAULT NULL,
  `updated_at` datetime DEFAULT current_timestamp() ON UPDATE current_timestamp(),
  PRIMARY KEY (`id`),
  UNIQUE KEY `uq_solicitud_aprobacion_nivel` (`solicitud_id`,`nivel`),
  KEY `solicitud_aprobaciones_ibfk_2` (`aprobador_id`),
  CONSTRAINT `solicitud_aprobaciones_ibfk_1` FOREIGN KEY (`solicitud_id`) REFERENCES `solicitudes_compra` (`id`) ON DELETE CASCADE,
  CONSTRAINT `solicitud_aprobaciones_ibfk_2` FOREIGN KEY (`aprobador_id`) REFERENCES `usuarios` (`id`) ON DELETE CASCADE,
  CONSTRAINT `chk_sa_nivel` CHECK (`nivel` > 0)
) ENGINE=InnoDB AUTO_INCREMENT=4047 DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_general_ci;

DROP TABLE IF EXISTS `solicitudes_compra`;
CREATE TABLE `solicitudes_compra` (
  `id` int(11) NOT NULL AUTO_INCREMENT,
  `folio` varchar(30) NOT NULL,
  `fecha_solicitud` date NOT NULL,
  `solicitante_id` int(11) NOT NULL,
  `empresa_id` int(11) NOT NULL,
  `centro_costo_id` int(11) NOT NULL,
  `tipo` enum('material','servicio') NOT NULL,
  `descripcion` text NOT NULL,
  `fecha_requerida` date DEFAULT NULL,
  `estado` enum('pendiente_revision','aprobada','rechazada','en_cotizacion','proveedor_seleccionado','orden_generada','enviada_proveedor','completada') NOT NULL DEFAULT 'pendiente_revision',
  `autorizado_por` int(11) DEFAULT NULL,
  `fecha_autorizacion` datetime DEFAULT NULL,
  `motivo_rechazo` text DEFAULT NULL,
  `created_at` datetime DEFAULT NULL,
  `updated_at` datetime DEFAULT current_timestamp() ON UPDATE current_timestamp(),
  `deleted_at` datetime DEFAULT NULL,
  `created_by` int(11) DEFAULT NULL,
  `updated_by` int(11) DEFAULT NULL,
  `deleted_by` int(11) DEFAULT NULL,
  `requiere_cotizacion` tinyint(1) NOT NULL DEFAULT 1,
  `proveedor_id` int(11) DEFAULT NULL,
  `temporada_id` int(11) DEFAULT NULL,
  `metodo_pago_id` int(11) DEFAULT NULL,
  `condicion_pago_id` int(11) DEFAULT NULL,
  `moneda` char(3) DEFAULT NULL,
  `decimales_moneda` tinyint(4) DEFAULT NULL,
  `tipo_cambio_mxn` decimal(12,4) DEFAULT NULL,
  PRIMARY KEY (`id`),
  UNIQUE KEY `uq_solicitudes_folio` (`folio`),
  KEY `centro_costo_id` (`centro_costo_id`),
  KEY `autorizado_por` (`autorizado_por`),
  KEY `created_by` (`created_by`),
  KEY `updated_by` (`updated_by`),
  KEY `deleted_by` (`deleted_by`),
  KEY `fk_solicitudes_usuario_empresa` (`solicitante_id`,`empresa_id`),
  KEY `fk_solicitudes_empresa_centro` (`empresa_id`,`centro_costo_id`),
  KEY `fk_solicitudes_proveedor` (`proveedor_id`),
  KEY `fk_solicitudes_temporada` (`temporada_id`),
  KEY `fk_solicitudes_condicion_pago` (`condicion_pago_id`),
  KEY `fk_solicitudes_moneda` (`moneda`),
  CONSTRAINT `fk_solicitudes_condicion_pago` FOREIGN KEY (`condicion_pago_id`) REFERENCES `condiciones_pago` (`id`),
  CONSTRAINT `fk_solicitudes_empresa_centro` FOREIGN KEY (`empresa_id`, `centro_costo_id`) REFERENCES `centros_costos` (`empresa_id`, `id`),
  CONSTRAINT `fk_solicitudes_moneda` FOREIGN KEY (`moneda`) REFERENCES `monedas` (`codigo`),
  CONSTRAINT `fk_solicitudes_proveedor` FOREIGN KEY (`proveedor_id`) REFERENCES `proveedores` (`id`),
  CONSTRAINT `fk_solicitudes_temporada` FOREIGN KEY (`temporada_id`) REFERENCES `temporadas` (`id`),
  CONSTRAINT `fk_solicitudes_usuario_empresa` FOREIGN KEY (`solicitante_id`, `empresa_id`) REFERENCES `usuario_empresas` (`usuario_id`, `empresa_id`),
  CONSTRAINT `solicitudes_compra_ibfk_1` FOREIGN KEY (`solicitante_id`) REFERENCES `usuarios` (`id`),
  CONSTRAINT `solicitudes_compra_ibfk_2` FOREIGN KEY (`empresa_id`) REFERENCES `empresas` (`id`),
  CONSTRAINT `solicitudes_compra_ibfk_3` FOREIGN KEY (`centro_costo_id`) REFERENCES `centros_costos` (`id`),
  CONSTRAINT `solicitudes_compra_ibfk_4` FOREIGN KEY (`autorizado_por`) REFERENCES `usuarios` (`id`),
  CONSTRAINT `solicitudes_compra_ibfk_5` FOREIGN KEY (`created_by`) REFERENCES `usuarios` (`id`),
  CONSTRAINT `solicitudes_compra_ibfk_6` FOREIGN KEY (`updated_by`) REFERENCES `usuarios` (`id`),
  CONSTRAINT `solicitudes_compra_ibfk_7` FOREIGN KEY (`deleted_by`) REFERENCES `usuarios` (`id`)
) ENGINE=InnoDB AUTO_INCREMENT=7607 DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_general_ci;

DROP TABLE IF EXISTS `solicitudes_inventario`;
CREATE TABLE `solicitudes_inventario` (
  `id` int(11) NOT NULL AUTO_INCREMENT,
  `folio` varchar(30) NOT NULL,
  `empresa_id` int(11) NOT NULL,
  `tipo` enum('consumo_interno','traspaso','ajuste','merma') NOT NULL,
  `almacen_origen_id` int(11) NOT NULL,
  `almacen_destino_id` int(11) DEFAULT NULL,
  `centro_costo_id` int(11) DEFAULT NULL,
  `solicitante_id` int(11) NOT NULL,
  `fecha_solicitud` datetime NOT NULL,
  `estado` enum('pendiente_aprobacion','aprobada','rechazada','en_transito','completada','completada_parcial','cancelada') NOT NULL DEFAULT 'pendiente_aprobacion',
  `decidido_por` int(11) DEFAULT NULL,
  `fecha_decision` datetime DEFAULT NULL,
  `motivo_rechazo` text DEFAULT NULL,
  `despachado_por` int(11) DEFAULT NULL,
  `fecha_despacho` datetime DEFAULT NULL,
  `recibido_por` int(11) DEFAULT NULL,
  `fecha_recepcion` datetime DEFAULT NULL,
  `motivo_cancelacion` text DEFAULT NULL,
  `comentario` text DEFAULT NULL,
  `created_at` datetime DEFAULT NULL,
  `updated_at` datetime DEFAULT current_timestamp() ON UPDATE current_timestamp(),
  `created_by` int(11) NOT NULL,
  `updated_by` int(11) DEFAULT NULL,
  PRIMARY KEY (`id`),
  UNIQUE KEY `uq_solicitud_inventario_folio` (`empresa_id`,`folio`),
  KEY `almacen_origen_id` (`almacen_origen_id`),
  KEY `almacen_destino_id` (`almacen_destino_id`),
  KEY `centro_costo_id` (`centro_costo_id`),
  KEY `solicitante_id` (`solicitante_id`),
  KEY `decidido_por` (`decidido_por`),
  KEY `despachado_por` (`despachado_por`),
  KEY `recibido_por` (`recibido_por`),
  KEY `created_by` (`created_by`),
  KEY `updated_by` (`updated_by`),
  KEY `idx_solicitud_inventario_estado` (`empresa_id`,`estado`),
  CONSTRAINT `solicitudes_inventario_ibfk_1` FOREIGN KEY (`empresa_id`) REFERENCES `empresas` (`id`),
  CONSTRAINT `solicitudes_inventario_ibfk_10` FOREIGN KEY (`updated_by`) REFERENCES `usuarios` (`id`),
  CONSTRAINT `solicitudes_inventario_ibfk_2` FOREIGN KEY (`almacen_origen_id`) REFERENCES `almacenes` (`id`),
  CONSTRAINT `solicitudes_inventario_ibfk_3` FOREIGN KEY (`almacen_destino_id`) REFERENCES `almacenes` (`id`),
  CONSTRAINT `solicitudes_inventario_ibfk_4` FOREIGN KEY (`centro_costo_id`) REFERENCES `centros_costos` (`id`),
  CONSTRAINT `solicitudes_inventario_ibfk_5` FOREIGN KEY (`solicitante_id`) REFERENCES `usuarios` (`id`),
  CONSTRAINT `solicitudes_inventario_ibfk_6` FOREIGN KEY (`decidido_por`) REFERENCES `usuarios` (`id`),
  CONSTRAINT `solicitudes_inventario_ibfk_7` FOREIGN KEY (`despachado_por`) REFERENCES `usuarios` (`id`),
  CONSTRAINT `solicitudes_inventario_ibfk_8` FOREIGN KEY (`recibido_por`) REFERENCES `usuarios` (`id`),
  CONSTRAINT `solicitudes_inventario_ibfk_9` FOREIGN KEY (`created_by`) REFERENCES `usuarios` (`id`),
  CONSTRAINT `chk_si_tipo_centro_destino` CHECK (`tipo` = 'consumo_interno' and `almacen_destino_id` is null and `centro_costo_id` is not null or `tipo` = 'traspaso' and `almacen_destino_id` is not null and `almacen_destino_id` <> `almacen_origen_id` and `centro_costo_id` is null or `tipo` in ('ajuste','merma') and `almacen_destino_id` is null and `centro_costo_id` is null)
) ENGINE=InnoDB AUTO_INCREMENT=188 DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_general_ci;

DROP TABLE IF EXISTS `solicitudes_inventario_detalle`;
CREATE TABLE `solicitudes_inventario_detalle` (
  `id` int(11) NOT NULL AUTO_INCREMENT,
  `solicitud_id` int(11) NOT NULL,
  `producto_id` int(11) NOT NULL,
  `cantidad_solicitada` decimal(14,2) NOT NULL,
  `descripcion` text DEFAULT NULL,
  `created_at` datetime DEFAULT NULL,
  `updated_at` datetime DEFAULT current_timestamp() ON UPDATE current_timestamp(),
  PRIMARY KEY (`id`),
  KEY `idx_solicitud_inventario_detalle_solicitud` (`solicitud_id`),
  KEY `solicitudes_inventario_detalle_ibfk_2` (`producto_id`),
  CONSTRAINT `solicitudes_inventario_detalle_ibfk_1` FOREIGN KEY (`solicitud_id`) REFERENCES `solicitudes_inventario` (`id`) ON DELETE CASCADE,
  CONSTRAINT `solicitudes_inventario_detalle_ibfk_2` FOREIGN KEY (`producto_id`) REFERENCES `productos` (`id`) ON DELETE CASCADE,
  CONSTRAINT `chk_sid_cantidad` CHECK (`cantidad_solicitada` > 0)
) ENGINE=InnoDB AUTO_INCREMENT=218 DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_general_ci;

DROP TABLE IF EXISTS `temporadas`;
CREATE TABLE `temporadas` (
  `id` int(11) NOT NULL AUTO_INCREMENT,
  `temporada` varchar(20) NOT NULL,
  `activo` tinyint(1) DEFAULT 1,
  `created_at` datetime DEFAULT NULL,
  `updated_at` datetime DEFAULT NULL,
  PRIMARY KEY (`id`),
  UNIQUE KEY `temporada` (`temporada`)
) ENGINE=InnoDB AUTO_INCREMENT=80 DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_general_ci;

DROP TABLE IF EXISTS `unidades_medida`;
CREATE TABLE `unidades_medida` (
  `id` int(11) NOT NULL AUTO_INCREMENT,
  `codigo` varchar(20) NOT NULL,
  `nombre` varchar(100) NOT NULL,
  `activo` tinyint(1) DEFAULT 1,
  `permite_decimales` tinyint(1) NOT NULL DEFAULT 1,
  `created_at` datetime DEFAULT NULL,
  `updated_at` datetime DEFAULT current_timestamp() ON UPDATE current_timestamp(),
  PRIMARY KEY (`id`),
  UNIQUE KEY `codigo` (`codigo`),
  UNIQUE KEY `nombre` (`nombre`)
) ENGINE=InnoDB AUTO_INCREMENT=2995 DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_general_ci;

DROP TABLE IF EXISTS `usuario_empresas`;
CREATE TABLE `usuario_empresas` (
  `usuario_id` int(11) NOT NULL,
  `empresa_id` int(11) NOT NULL,
  PRIMARY KEY (`usuario_id`,`empresa_id`),
  KEY `empresa_id` (`empresa_id`),
  CONSTRAINT `usuario_empresas_ibfk_1` FOREIGN KEY (`usuario_id`) REFERENCES `usuarios` (`id`) ON DELETE CASCADE,
  CONSTRAINT `usuario_empresas_ibfk_2` FOREIGN KEY (`empresa_id`) REFERENCES `empresas` (`id`) ON DELETE CASCADE
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_general_ci;

DROP TABLE IF EXISTS `usuarios`;
CREATE TABLE `usuarios` (
  `id` int(11) NOT NULL AUTO_INCREMENT,
  `nombre_completo` varchar(150) NOT NULL,
  `correo` varchar(150) DEFAULT NULL,
  `departamento` varchar(100) DEFAULT NULL,
  `rol_id` int(11) NOT NULL,
  `usuario` varchar(50) NOT NULL,
  `password` varchar(255) NOT NULL,
  `activo` tinyint(1) DEFAULT 1,
  `token_version` int(11) NOT NULL DEFAULT 0,
  `created_at` datetime DEFAULT NULL,
  `updated_at` datetime DEFAULT current_timestamp() ON UPDATE current_timestamp(),
  PRIMARY KEY (`id`),
  UNIQUE KEY `usuario` (`usuario`),
  UNIQUE KEY `correo` (`correo`),
  KEY `rol_id` (`rol_id`),
  CONSTRAINT `usuarios_ibfk_1` FOREIGN KEY (`rol_id`) REFERENCES `roles` (`id`)
) ENGINE=InnoDB AUTO_INCREMENT=15737 DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_general_ci;

SET FOREIGN_KEY_CHECKS = 1;
