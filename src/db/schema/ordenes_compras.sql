SET SESSION default_storage_engine = InnoDB;

CREATE TABLE `monedas` (
  `codigo` char(3) PRIMARY KEY,
  `nombre` varchar(80) NOT NULL,
  `simbolo` varchar(8),
  `decimales` tinyint NOT NULL DEFAULT 2,
  `activo` boolean NOT NULL DEFAULT true,
  CHECK (`decimales` BETWEEN 0 AND 4)
);

INSERT INTO `monedas` (`codigo`, `nombre`, `simbolo`, `decimales`) VALUES
  ('MXN', 'Peso mexicano', 'MX$', 2),
  ('USD', 'Dolar estadounidense', 'US$', 2),
  ('EUR', 'Euro', 'EUR', 2),
  ('CAD', 'Dolar canadiense', 'CA$', 2);

CREATE TABLE `empresas` (
  `id` int PRIMARY KEY AUTO_INCREMENT,
  `nombre` varchar(150) NOT NULL,
  `razon_social` varchar(200),
  `rfc` varchar(20),
  `activo` boolean DEFAULT true,
  `created_at` datetime DEFAULT CURRENT_TIMESTAMP,
  `updated_at` datetime DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
  UNIQUE KEY `uq_empresas_rfc` (`rfc`)
);

CREATE TABLE `almacenes` (
  `id` int PRIMARY KEY AUTO_INCREMENT,
  `empresa_id` int NOT NULL,
  `codigo` varchar(30) NOT NULL,
  `nombre` varchar(150) NOT NULL,
  `activo` boolean NOT NULL DEFAULT true,
  `created_at` datetime DEFAULT CURRENT_TIMESTAMP,
  `updated_at` datetime DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
  UNIQUE KEY `uq_almacen_empresa_codigo` (`empresa_id`, `codigo`),
  UNIQUE KEY `uq_almacen_empresa_id` (`empresa_id`, `id`),
  FOREIGN KEY (`empresa_id`) REFERENCES `empresas` (`id`)
);

CREATE TABLE `unidades_medida` (
  `id` int PRIMARY KEY AUTO_INCREMENT,
  `codigo` varchar(20) NOT NULL UNIQUE,
  `nombre` varchar(100) NOT NULL,
  `activo` boolean DEFAULT true,
  `created_at` datetime DEFAULT CURRENT_TIMESTAMP,
  `updated_at` datetime DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP
);

CREATE TABLE `roles` (
  `id` int PRIMARY KEY AUTO_INCREMENT,
  `nombre` varchar(100) NOT NULL UNIQUE,
  `descripcion` text,
  `activo` boolean DEFAULT true,
  `created_at` datetime DEFAULT CURRENT_TIMESTAMP,
  `updated_at` datetime DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP
);

CREATE TABLE `usuarios` (
  `id` int PRIMARY KEY AUTO_INCREMENT,
  `nombre_completo` varchar(150) NOT NULL,
  `correo` varchar(150) UNIQUE,
  `departamento` varchar(100),
  `rol_id` int NOT NULL,
  `usuario` varchar(50) NOT NULL UNIQUE,
  `password` varchar(255) NOT NULL,
  `activo` boolean DEFAULT true,
  `created_at` datetime DEFAULT CURRENT_TIMESTAMP,
  `updated_at` datetime DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
  FOREIGN KEY (`rol_id`) REFERENCES `roles` (`id`)
);

CREATE TABLE `usuario_empresas` (
  `usuario_id` int NOT NULL,
  `empresa_id` int NOT NULL,
  PRIMARY KEY (`usuario_id`, `empresa_id`),
  FOREIGN KEY (`usuario_id`) REFERENCES `usuarios` (`id`) ON DELETE CASCADE,
  FOREIGN KEY (`empresa_id`) REFERENCES `empresas` (`id`) ON DELETE CASCADE
);

CREATE TABLE `modulos` (
  `id` int PRIMARY KEY AUTO_INCREMENT,
  `nombre` varchar(100) NOT NULL UNIQUE,
  `descripcion` text,
  `activo` boolean DEFAULT true,
  `created_at` datetime DEFAULT CURRENT_TIMESTAMP,
  `updated_at` datetime DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP
);

CREATE TABLE `permisos` (
  `id` int PRIMARY KEY AUTO_INCREMENT,
  `nombre` varchar(100) NOT NULL UNIQUE,
  `descripcion` text,
  `created_at` datetime DEFAULT CURRENT_TIMESTAMP,
  `updated_at` datetime DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP
);

CREATE TABLE `acciones` (
  `id` int PRIMARY KEY AUTO_INCREMENT,
  `nombre` varchar(30) NOT NULL UNIQUE
);

CREATE TABLE `rol_permisos` (
  `rol_id` int NOT NULL,
  `permiso_id` int NOT NULL,
  PRIMARY KEY (`rol_id`, `permiso_id`),
  FOREIGN KEY (`rol_id`) REFERENCES `roles` (`id`) ON DELETE CASCADE,
  FOREIGN KEY (`permiso_id`) REFERENCES `permisos` (`id`) ON DELETE CASCADE
);

CREATE TABLE `permiso_acciones` (
  `permiso_id` int NOT NULL,
  `modulo_id` int NOT NULL,
  `accion_id` int NOT NULL,
  PRIMARY KEY (`permiso_id`, `modulo_id`, `accion_id`),
  FOREIGN KEY (`permiso_id`) REFERENCES `permisos` (`id`) ON DELETE CASCADE,
  FOREIGN KEY (`modulo_id`) REFERENCES `modulos` (`id`) ON DELETE CASCADE,
  FOREIGN KEY (`accion_id`) REFERENCES `acciones` (`id`) ON DELETE CASCADE
);

CREATE TABLE `centros_costos` (
  `id` int PRIMARY KEY AUTO_INCREMENT,
  `empresa_id` int NOT NULL,
  `clave` varchar(30) NOT NULL,
  `nombre` varchar(150) NOT NULL,
  `activo` boolean DEFAULT true,
  `created_at` datetime DEFAULT CURRENT_TIMESTAMP,
  `updated_at` datetime DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
  UNIQUE KEY `uq_centro_empresa_clave` (`empresa_id`, `clave`),
  UNIQUE KEY `uq_centro_empresa_id` (`empresa_id`, `id`),
  FOREIGN KEY (`empresa_id`) REFERENCES `empresas` (`id`)
);

CREATE TABLE `condiciones_pago` (
  `id` int PRIMARY KEY AUTO_INCREMENT,
  `nombre` varchar(100) NOT NULL UNIQUE,
  `dias_credito` int,
  `activo` boolean DEFAULT true,
  `created_at` datetime DEFAULT CURRENT_TIMESTAMP,
  `updated_at` datetime DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
  CHECK (`dias_credito` IS NULL OR `dias_credito` >= 0)
);

CREATE TABLE `proveedores` (
  `id` int PRIMARY KEY AUTO_INCREMENT,
  `razon_social` varchar(200) NOT NULL,
  `nombre_comercial` varchar(200),
  `rfc` varchar(20),
  `contacto` varchar(150),
  `telefono` varchar(30),
  `correo` varchar(150),
  `direccion` varchar(250),
  `ciudad` varchar(100),
  `estado` varchar(100),
  `condicion_pago_id` int,
  `cuenta_bancaria` varchar(50),
  `activo` boolean DEFAULT true,
  `created_at` datetime DEFAULT CURRENT_TIMESTAMP,
  `updated_at` datetime DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
  `deleted_at` datetime,
  `created_by` int,
  `updated_by` int,
  `deleted_by` int,
  UNIQUE KEY `uq_proveedores_rfc` (`rfc`),
  FOREIGN KEY (`condicion_pago_id`) REFERENCES `condiciones_pago` (`id`),
  FOREIGN KEY (`created_by`) REFERENCES `usuarios` (`id`),
  FOREIGN KEY (`updated_by`) REFERENCES `usuarios` (`id`),
  FOREIGN KEY (`deleted_by`) REFERENCES `usuarios` (`id`)
);

CREATE TABLE `solicitudes_compra` (
  `id` int PRIMARY KEY AUTO_INCREMENT,
  `folio` varchar(30) NOT NULL,
  `fecha_solicitud` date NOT NULL,
  `solicitante_id` int NOT NULL,
  `empresa_id` int NOT NULL,
  `centro_costo_id` int NOT NULL,
  `tipo` enum('material', 'servicio') NOT NULL,
  `descripcion` text NOT NULL,
  `justificacion` text NOT NULL,
  `fecha_requerida` date,
  `estado` enum(
    'pendiente_revision',
    'aprobada',
    'rechazada',
    'en_cotizacion',
    'proveedor_seleccionado',
    'orden_generada',
    'enviada_proveedor',
    'completada'
  ) NOT NULL DEFAULT 'pendiente_revision',
  `autorizado_por` int,
  `fecha_autorizacion` datetime,
  `motivo_rechazo` text,
  `created_at` datetime DEFAULT CURRENT_TIMESTAMP,
  `updated_at` datetime DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
  `deleted_at` datetime,
  `created_by` int,
  `updated_by` int,
  `deleted_by` int,
  UNIQUE KEY `uq_solicitudes_folio` (`folio`),
  KEY `idx_solicitudes_empresa_estado` (`empresa_id`, `estado`),
  FOREIGN KEY (`solicitante_id`) REFERENCES `usuarios` (`id`),
  FOREIGN KEY (`autorizado_por`) REFERENCES `usuarios` (`id`),
  FOREIGN KEY (`empresa_id`) REFERENCES `empresas` (`id`),
  FOREIGN KEY (`centro_costo_id`) REFERENCES `centros_costos` (`id`),
  FOREIGN KEY (`solicitante_id`, `empresa_id`) REFERENCES `usuario_empresas` (`usuario_id`, `empresa_id`),
  FOREIGN KEY (`empresa_id`, `centro_costo_id`) REFERENCES `centros_costos` (`empresa_id`, `id`),
  FOREIGN KEY (`created_by`) REFERENCES `usuarios` (`id`),
  FOREIGN KEY (`updated_by`) REFERENCES `usuarios` (`id`),
  FOREIGN KEY (`deleted_by`) REFERENCES `usuarios` (`id`)
);

CREATE TABLE `solicitud_aprobaciones` (
  `id` int PRIMARY KEY AUTO_INCREMENT,
  `solicitud_id` int NOT NULL,
  `nivel` smallint NOT NULL,
  `aprobador_id` int NOT NULL,
  `estado` enum('pendiente', 'aprobada', 'rechazada') NOT NULL DEFAULT 'pendiente',
  `fecha_decision` datetime,
  `comentario` text,
  `created_at` datetime DEFAULT CURRENT_TIMESTAMP,
  `updated_at` datetime DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
  UNIQUE KEY `uq_solicitud_aprobacion_nivel` (`solicitud_id`, `nivel`),
  FOREIGN KEY (`solicitud_id`) REFERENCES `solicitudes_compra` (`id`) ON DELETE CASCADE,
  FOREIGN KEY (`aprobador_id`) REFERENCES `usuarios` (`id`),
  CHECK (`nivel` > 0)
);

CREATE TABLE `conceptos_solicitud` (
  `id` int PRIMARY KEY AUTO_INCREMENT,
  `solicitud_id` int NOT NULL,
  `descripcion` text NOT NULL,
  `cantidad` decimal(12,2) NOT NULL,
  `unidad_medida_id` int,
  `precio_estimado` decimal(12,2),
  `created_at` datetime DEFAULT CURRENT_TIMESTAMP,
  `updated_at` datetime DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
  `deleted_at` datetime,
  `created_by` int,
  `updated_by` int,
  `deleted_by` int,
  FOREIGN KEY (`solicitud_id`) REFERENCES `solicitudes_compra` (`id`) ON DELETE CASCADE,
  FOREIGN KEY (`unidad_medida_id`) REFERENCES `unidades_medida` (`id`),
  FOREIGN KEY (`created_by`) REFERENCES `usuarios` (`id`),
  FOREIGN KEY (`updated_by`) REFERENCES `usuarios` (`id`),
  FOREIGN KEY (`deleted_by`) REFERENCES `usuarios` (`id`),
  CHECK (`cantidad` >= 0),
  CHECK (`precio_estimado` IS NULL OR `precio_estimado` >= 0)
);

CREATE TABLE `cotizaciones` (
  `id` int PRIMARY KEY AUTO_INCREMENT,
  `solicitud_id` int NOT NULL,
  `proveedor_id` int NOT NULL,
  `numero_version` smallint NOT NULL DEFAULT 1,
  `cotizacion_anterior_id` int,
  `numero_cotizacion` varchar(50),
  `fecha_cotizacion` date,
  `fecha_vigencia` date,
  `dias_entrega` int,
  `condicion_pago_id` int,
  `moneda` char(3) NOT NULL DEFAULT 'MXN',
  `tipo_cambio_mxn` decimal(18,8) NOT NULL,
  `subtotal` decimal(14,4) NOT NULL DEFAULT 0,
  `impuestos` decimal(14,4) NOT NULL DEFAULT 0,
  `retenciones` decimal(14,4) NOT NULL DEFAULT 0,
  `total` decimal(14,4) NOT NULL DEFAULT 0,
  `estado` enum('borrador', 'recibida', 'seleccionada', 'rechazada') NOT NULL DEFAULT 'borrador',
  `created_at` datetime DEFAULT CURRENT_TIMESTAMP,
  `updated_at` datetime DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
  `deleted_at` datetime,
  `cotizacion_seleccionada_solicitud` int
    GENERATED ALWAYS AS (
      CASE
        WHEN `estado` = 'seleccionada' AND `deleted_at` IS NULL THEN `solicitud_id`
        ELSE NULL
      END
    ) STORED,
  `created_by` int,
  `updated_by` int,
  `deleted_by` int,
  KEY `idx_cotizaciones_solicitud` (`solicitud_id`),
  UNIQUE KEY `uq_cotizacion_seleccionada_solicitud` (`cotizacion_seleccionada_solicitud`),
  UNIQUE KEY `uq_cotizacion_solicitud_proveedor` (`id`, `solicitud_id`, `proveedor_id`),
  UNIQUE KEY `uq_cotizacion_version_hija` (`cotizacion_anterior_id`),
  KEY `idx_cotizacion_version_anterior` (`cotizacion_anterior_id`, `solicitud_id`, `proveedor_id`),
  FOREIGN KEY (`solicitud_id`) REFERENCES `solicitudes_compra` (`id`),
  FOREIGN KEY (`proveedor_id`) REFERENCES `proveedores` (`id`),
  FOREIGN KEY (`cotizacion_anterior_id`, `solicitud_id`, `proveedor_id`)
    REFERENCES `cotizaciones` (`id`, `solicitud_id`, `proveedor_id`),
  FOREIGN KEY (`condicion_pago_id`) REFERENCES `condiciones_pago` (`id`),
  FOREIGN KEY (`moneda`) REFERENCES `monedas` (`codigo`),
  FOREIGN KEY (`created_by`) REFERENCES `usuarios` (`id`),
  FOREIGN KEY (`updated_by`) REFERENCES `usuarios` (`id`),
  FOREIGN KEY (`deleted_by`) REFERENCES `usuarios` (`id`),
  CHECK (`subtotal` >= 0),
  CHECK (`impuestos` >= 0),
  CHECK (`retenciones` >= 0),
  CHECK (`total` >= 0),
  CHECK (`total` = `subtotal` + `impuestos` - `retenciones`),
  CHECK (`tipo_cambio_mxn` > 0),
  CHECK (`numero_version` >= 1),
  CHECK (
    (`cotizacion_anterior_id` IS NULL AND `numero_version` = 1)
    OR (`cotizacion_anterior_id` IS NOT NULL AND `numero_version` > 1)
  ),
  CHECK (`moneda` <> 'MXN' OR `tipo_cambio_mxn` = 1)
);

CREATE TABLE `conceptos_cotizacion` (
  `id` int PRIMARY KEY AUTO_INCREMENT,
  `cotizacion_id` int NOT NULL,
  `concepto_solicitud_id` int,
  `descripcion` text NOT NULL,
  `unidad_medida_id` int,
  `cantidad` decimal(12,2) NOT NULL,
  `precio_unitario` decimal(14,4) NOT NULL,
  `impuestos` decimal(14,4) NOT NULL DEFAULT 0,
  `retenciones` decimal(14,4) NOT NULL DEFAULT 0,
  `total` decimal(14,4) NOT NULL,
  `created_at` datetime DEFAULT CURRENT_TIMESTAMP,
  `updated_at` datetime DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
  `deleted_at` datetime,
  `created_by` int,
  `updated_by` int,
  `deleted_by` int,
  UNIQUE KEY `uq_cotizacion_concepto_solicitud` (`cotizacion_id`, `concepto_solicitud_id`),
  UNIQUE KEY `uq_concepto_cotizacion_id` (`id`, `cotizacion_id`),
  FOREIGN KEY (`cotizacion_id`) REFERENCES `cotizaciones` (`id`),
  FOREIGN KEY (`concepto_solicitud_id`) REFERENCES `conceptos_solicitud` (`id`),
  FOREIGN KEY (`unidad_medida_id`) REFERENCES `unidades_medida` (`id`),
  FOREIGN KEY (`created_by`) REFERENCES `usuarios` (`id`),
  FOREIGN KEY (`updated_by`) REFERENCES `usuarios` (`id`),
  FOREIGN KEY (`deleted_by`) REFERENCES `usuarios` (`id`),
  CHECK (`cantidad` >= 0),
  CHECK (`precio_unitario` >= 0),
  CHECK (`impuestos` >= 0),
  CHECK (`retenciones` >= 0),
  CHECK (`total` >= 0),
  CHECK (`total` = ROUND((`cantidad` * `precio_unitario`) + `impuestos` - `retenciones`, 4))
);

CREATE TABLE `conceptos_cotizacion_impuestos` (
  `id` int PRIMARY KEY AUTO_INCREMENT,
  `concepto_cotizacion_id` int NOT NULL,
  `codigo_impuesto` varchar(10) NOT NULL,
  `tipo_impuesto` enum('traslado', 'retencion') NOT NULL,
  `tipo_factor` enum('tasa', 'cuota', 'exento') NOT NULL,
  `tasa_cuota` decimal(18,8),
  `base` decimal(14,4) NOT NULL,
  `importe` decimal(14,4) NOT NULL,
  `created_at` datetime DEFAULT CURRENT_TIMESTAMP,
  `updated_at` datetime DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
  UNIQUE KEY `uq_impuesto_cotizacion_concepto` (`concepto_cotizacion_id`, `codigo_impuesto`, `tipo_impuesto`, `tipo_factor`),
  FOREIGN KEY (`concepto_cotizacion_id`) REFERENCES `conceptos_cotizacion` (`id`) ON DELETE CASCADE,
  CHECK (CHAR_LENGTH(TRIM(`codigo_impuesto`)) > 0),
  CHECK (`base` >= 0),
  CHECK (`importe` >= 0),
  CHECK (
    (`tipo_factor` = 'tasa' AND `tasa_cuota` IS NOT NULL AND `tasa_cuota` >= 0
      AND `importe` = ROUND(`base` * `tasa_cuota` / 100, 4))
    OR (`tipo_factor` = 'cuota' AND `tasa_cuota` IS NOT NULL AND `tasa_cuota` >= 0
      AND `importe` = ROUND(`base` * `tasa_cuota`, 4))
    OR (`tipo_factor` = 'exento' AND `tasa_cuota` IS NULL AND `importe` = 0)
  )
);

CREATE TABLE `documentos` (
  `id` int PRIMARY KEY AUTO_INCREMENT,
  `nombre` varchar(100) NOT NULL,
  `descripcion` text,
  `ruta_archivo` varchar(500) NOT NULL,
  `tipo_mime` varchar(100) NOT NULL,
  `tamano_bytes` bigint,
  `tipo` enum('pdf', 'imagen', 'excel', 'word', 'otro') NOT NULL,
  `created_at` datetime DEFAULT CURRENT_TIMESTAMP,
  `updated_at` datetime DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
  `deleted_at` datetime,
  `created_by` int,
  `updated_by` int,
  `deleted_by` int,
  FOREIGN KEY (`created_by`) REFERENCES `usuarios` (`id`),
  FOREIGN KEY (`updated_by`) REFERENCES `usuarios` (`id`),
  FOREIGN KEY (`deleted_by`) REFERENCES `usuarios` (`id`)
);

CREATE TABLE `solicitud_documentos` (
  `solicitud_id` int NOT NULL,
  `documento_id` int NOT NULL,
  PRIMARY KEY (`solicitud_id`, `documento_id`),
  FOREIGN KEY (`solicitud_id`) REFERENCES `solicitudes_compra` (`id`) ON DELETE CASCADE,
  FOREIGN KEY (`documento_id`) REFERENCES `documentos` (`id`) ON DELETE CASCADE
);

CREATE TABLE `cotizacion_documentos` (
  `cotizacion_id` int NOT NULL,
  `documento_id` int NOT NULL,
  PRIMARY KEY (`cotizacion_id`, `documento_id`),
  FOREIGN KEY (`cotizacion_id`) REFERENCES `cotizaciones` (`id`),
  FOREIGN KEY (`documento_id`) REFERENCES `documentos` (`id`)
);

CREATE TABLE `ordenes_compra` (
  `id` int PRIMARY KEY AUTO_INCREMENT,
  `folio` varchar(30) NOT NULL,
  `solicitud_id` int NOT NULL,
  `proveedor_id` int NOT NULL,
  `cotizacion_id` int NOT NULL,
  `fecha_orden` date NOT NULL,
  `subtotal` decimal(14,4) NOT NULL DEFAULT 0,
  `impuestos` decimal(14,4) NOT NULL DEFAULT 0,
  `retenciones` decimal(14,4) NOT NULL DEFAULT 0,
  `total` decimal(14,4) NOT NULL DEFAULT 0,
  `moneda` char(3) NOT NULL DEFAULT 'MXN',
  `tipo_cambio_mxn` decimal(18,8) NOT NULL,
  `condicion_pago_id` int,
  `fecha_entrega` date,
  `facturacion_cerrada_en` datetime,
  `facturacion_cerrada_por` int,
  `estado` enum(
    'borrador',
    'pendiente_aprobacion',
    'generada',
    'enviada',
    'completada',
    'rechazada',
    'cancelada'
  ) NOT NULL DEFAULT 'borrador',
  `elaborado_por` int NOT NULL,
  `created_at` datetime DEFAULT CURRENT_TIMESTAMP,
  `updated_at` datetime DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
  `deleted_at` datetime,
  `cotizacion_orden_activa` int
    GENERATED ALWAYS AS (
      CASE
        WHEN `estado` NOT IN ('cancelada', 'rechazada') AND `deleted_at` IS NULL THEN `cotizacion_id`
        ELSE NULL
      END
    ) STORED,
  `created_by` int,
  `updated_by` int,
  `deleted_by` int,
  UNIQUE KEY `uq_ordenes_folio` (`folio`),
  UNIQUE KEY `uq_orden_cotizacion_activa` (`cotizacion_orden_activa`),
  UNIQUE KEY `uq_orden_cotizacion` (`id`, `cotizacion_id`),
  KEY `idx_ordenes_estado` (`estado`),
  FOREIGN KEY (`solicitud_id`) REFERENCES `solicitudes_compra` (`id`),
  FOREIGN KEY (`proveedor_id`) REFERENCES `proveedores` (`id`),
  FOREIGN KEY (`cotizacion_id`) REFERENCES `cotizaciones` (`id`),
  FOREIGN KEY (`condicion_pago_id`) REFERENCES `condiciones_pago` (`id`),
  FOREIGN KEY (`moneda`) REFERENCES `monedas` (`codigo`),
  FOREIGN KEY (`cotizacion_id`, `solicitud_id`, `proveedor_id`)
  REFERENCES `cotizaciones` (`id`, `solicitud_id`, `proveedor_id`),
  FOREIGN KEY (`elaborado_por`) REFERENCES `usuarios` (`id`),
  FOREIGN KEY (`facturacion_cerrada_por`) REFERENCES `usuarios` (`id`),
  FOREIGN KEY (`created_by`) REFERENCES `usuarios` (`id`),
  FOREIGN KEY (`updated_by`) REFERENCES `usuarios` (`id`),
  FOREIGN KEY (`deleted_by`) REFERENCES `usuarios` (`id`),
  CHECK (`subtotal` >= 0),
  CHECK (`impuestos` >= 0),
  CHECK (`retenciones` >= 0),
  CHECK (`total` >= 0),
  CHECK (`total` = `subtotal` + `impuestos` - `retenciones`),
  CHECK (`tipo_cambio_mxn` > 0),
  CHECK (`moneda` <> 'MXN' OR `tipo_cambio_mxn` = 1)
);

CREATE TABLE `orden_aprobaciones` (
  `id` int PRIMARY KEY AUTO_INCREMENT,
  `orden_compra_id` int NOT NULL,
  `nivel` smallint NOT NULL,
  `aprobador_id` int NOT NULL,
  `estado` enum('pendiente', 'aprobada', 'rechazada') NOT NULL DEFAULT 'pendiente',
  `fecha_decision` datetime,
  `comentario` text,
  `created_at` datetime DEFAULT CURRENT_TIMESTAMP,
  `updated_at` datetime DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
  UNIQUE KEY `uq_orden_aprobacion_nivel` (`orden_compra_id`, `nivel`),
  FOREIGN KEY (`orden_compra_id`) REFERENCES `ordenes_compra` (`id`) ON DELETE CASCADE,
  FOREIGN KEY (`aprobador_id`) REFERENCES `usuarios` (`id`),
  CHECK (`nivel` > 0)
);

CREATE TABLE `orden_documentos` (
  `orden_compra_id` int NOT NULL,
  `documento_id` int NOT NULL,
  PRIMARY KEY (`orden_compra_id`, `documento_id`),
  FOREIGN KEY (`orden_compra_id`) REFERENCES `ordenes_compra` (`id`) ON DELETE CASCADE,
  FOREIGN KEY (`documento_id`) REFERENCES `documentos` (`id`) ON DELETE CASCADE
);

CREATE TABLE `conceptos_orden_compra` (
  `id` int PRIMARY KEY AUTO_INCREMENT,
  `orden_compra_id` int NOT NULL,
  `cotizacion_id` int NOT NULL,
  `concepto_cotizacion_id` int NOT NULL,
  `descripcion` text NOT NULL,
  `cantidad` decimal(12,2) NOT NULL,
  `unidad_medida_id` int,
  `precio_unitario` decimal(14,4) NOT NULL,
  `impuestos` decimal(14,4) NOT NULL DEFAULT 0,
  `retenciones` decimal(14,4) NOT NULL DEFAULT 0,
  `total` decimal(14,4) NOT NULL,
  `created_at` datetime DEFAULT CURRENT_TIMESTAMP,
  `updated_at` datetime DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
  `deleted_at` datetime,
  `created_by` int,
  `updated_by` int,
  `deleted_by` int,
  UNIQUE KEY `uq_orden_concepto_cotizacion` (`orden_compra_id`, `concepto_cotizacion_id`),
  UNIQUE KEY `uq_concepto_orden_id` (`id`, `orden_compra_id`),
  FOREIGN KEY (`orden_compra_id`) REFERENCES `ordenes_compra` (`id`) ON DELETE CASCADE,
  FOREIGN KEY (`concepto_cotizacion_id`) REFERENCES `conceptos_cotizacion` (`id`),
  FOREIGN KEY (`cotizacion_id`) REFERENCES `cotizaciones` (`id`),
  FOREIGN KEY (`unidad_medida_id`) REFERENCES `unidades_medida` (`id`),
  FOREIGN KEY (`orden_compra_id`, `cotizacion_id`)
  REFERENCES `ordenes_compra` (`id`, `cotizacion_id`),
  FOREIGN KEY (`concepto_cotizacion_id`, `cotizacion_id`)
  REFERENCES `conceptos_cotizacion` (`id`, `cotizacion_id`),
  FOREIGN KEY (`created_by`) REFERENCES `usuarios` (`id`),
  FOREIGN KEY (`updated_by`) REFERENCES `usuarios` (`id`),
  FOREIGN KEY (`deleted_by`) REFERENCES `usuarios` (`id`),
  CHECK (`cantidad` >= 0),
  CHECK (`precio_unitario` >= 0),
  CHECK (`impuestos` >= 0),
  CHECK (`retenciones` >= 0),
  CHECK (`total` >= 0),
  CHECK (`total` = ROUND((`cantidad` * `precio_unitario`) + `impuestos` - `retenciones`, 4))
);

CREATE TABLE `conceptos_orden_impuestos` (
  `id` int PRIMARY KEY AUTO_INCREMENT,
  `concepto_orden_id` int NOT NULL,
  `concepto_cotizacion_impuesto_id` int NOT NULL,
  `codigo_impuesto` varchar(10) NOT NULL,
  `tipo_impuesto` enum('traslado', 'retencion') NOT NULL,
  `tipo_factor` enum('tasa', 'cuota', 'exento') NOT NULL,
  `tasa_cuota` decimal(18,8),
  `base` decimal(14,4) NOT NULL,
  `importe` decimal(14,4) NOT NULL,
  `created_at` datetime DEFAULT CURRENT_TIMESTAMP,
  `updated_at` datetime DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
  UNIQUE KEY `uq_impuesto_orden_concepto` (`concepto_orden_id`, `concepto_cotizacion_impuesto_id`),
  FOREIGN KEY (`concepto_orden_id`) REFERENCES `conceptos_orden_compra` (`id`) ON DELETE CASCADE,
  FOREIGN KEY (`concepto_cotizacion_impuesto_id`) REFERENCES `conceptos_cotizacion_impuestos` (`id`),
  CHECK (CHAR_LENGTH(TRIM(`codigo_impuesto`)) > 0),
  CHECK (`base` >= 0),
  CHECK (`importe` >= 0),
  CHECK (
    (`tipo_factor` = 'tasa' AND `tasa_cuota` IS NOT NULL AND `tasa_cuota` >= 0
      AND `importe` = ROUND(`base` * `tasa_cuota` / 100, 4))
    OR (`tipo_factor` = 'cuota' AND `tasa_cuota` IS NOT NULL AND `tasa_cuota` >= 0
      AND `importe` = ROUND(`base` * `tasa_cuota`, 4))
    OR (`tipo_factor` = 'exento' AND `tasa_cuota` IS NULL AND `importe` = 0)
  )
);

CREATE TABLE `historial_estados` (
  `id` int PRIMARY KEY AUTO_INCREMENT,
  `entidad` varchar(40) NOT NULL,
  `entidad_id` int NOT NULL,
  `estado_anterior` varchar(50),
  `estado_nuevo` varchar(50) NOT NULL,
  `usuario_id` int NOT NULL,
  `comentario` text,
  `fecha` datetime DEFAULT CURRENT_TIMESTAMP,
  FOREIGN KEY (`usuario_id`) REFERENCES `usuarios` (`id`),
  KEY `idx_historial_entidad` (`entidad`, `entidad_id`)
);

CREATE TABLE `recepciones` (
  `id` int PRIMARY KEY AUTO_INCREMENT,
  `orden_compra_id` int NOT NULL,
  `almacen_id` int,
  `folio` varchar(30) NOT NULL,
  `fecha_recepcion` datetime NOT NULL,
  `recibido_por` int NOT NULL,
  `observaciones` text,
  `estado` enum('parcial', 'completa', 'rechazada') NOT NULL DEFAULT 'parcial',
  `created_at` datetime DEFAULT CURRENT_TIMESTAMP,
  `updated_at` datetime DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
  `deleted_at` datetime,
  UNIQUE KEY `uq_recepciones_folio` (`folio`),
  UNIQUE KEY `uq_recepcion_orden_id` (`id`, `orden_compra_id`),
  KEY `idx_recepciones_orden` (`orden_compra_id`),
  FOREIGN KEY (`orden_compra_id`) REFERENCES `ordenes_compra` (`id`),
  FOREIGN KEY (`almacen_id`) REFERENCES `almacenes` (`id`),
  FOREIGN KEY (`recibido_por`) REFERENCES `usuarios` (`id`)
);

CREATE TABLE `conceptos_recepcion` (
  `id` int PRIMARY KEY AUTO_INCREMENT,
  `recepcion_id` int NOT NULL,
  `orden_compra_id` int NOT NULL,
  `concepto_orden_id` int NOT NULL,
  `cantidad_recibida` decimal(12,2) NOT NULL,
  `cantidad_rechazada` decimal(12,2) NOT NULL DEFAULT 0,
  `observaciones` text,
  UNIQUE KEY `uq_recepcion_concepto_orden` (`recepcion_id`, `concepto_orden_id`),
  FOREIGN KEY (`recepcion_id`) REFERENCES `recepciones` (`id`) ON DELETE CASCADE,
  FOREIGN KEY (`concepto_orden_id`) REFERENCES `conceptos_orden_compra` (`id`),
  FOREIGN KEY (`recepcion_id`, `orden_compra_id`)
    REFERENCES `recepciones` (`id`, `orden_compra_id`),
  FOREIGN KEY (`concepto_orden_id`, `orden_compra_id`)
    REFERENCES `conceptos_orden_compra` (`id`, `orden_compra_id`),
  CHECK (`cantidad_recibida` >= 0),
  CHECK (`cantidad_rechazada` >= 0)
);

CREATE TABLE `presupuestos_centro_costo` (
  `id` int PRIMARY KEY AUTO_INCREMENT,
  `empresa_id` int NOT NULL,
  `centro_costo_id` int NOT NULL,
  `anio` int NOT NULL,
  `mes` tinyint NOT NULL DEFAULT 0,
  `monto_asignado` decimal(14,2) NOT NULL,
  `monto_reservado` decimal(14,2) NOT NULL DEFAULT 0,
  `monto_comprometido` decimal(14,2) NOT NULL DEFAULT 0,
  `monto_real` decimal(14,2) NOT NULL DEFAULT 0,
  `activo` boolean DEFAULT true,
  `created_at` datetime DEFAULT CURRENT_TIMESTAMP,
  `updated_at` datetime DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
  UNIQUE KEY `uq_presupuesto_centro_periodo` (`empresa_id`, `centro_costo_id`, `anio`, `mes`),
  FOREIGN KEY (`empresa_id`) REFERENCES `empresas` (`id`),
  FOREIGN KEY (`centro_costo_id`) REFERENCES `centros_costos` (`id`),
  FOREIGN KEY (`empresa_id`, `centro_costo_id`) REFERENCES `centros_costos` (`empresa_id`, `id`),
  CHECK (`anio` >= 2000),
  CHECK (`mes` >= 0 AND `mes` <= 12),
  CHECK (`monto_asignado` >= 0),
  CHECK (`monto_reservado` >= 0),
  CHECK (`monto_comprometido` >= 0),
  CHECK (`monto_real` >= 0)
);

CREATE TABLE `movimientos_presupuesto` (
  `id` int PRIMARY KEY AUTO_INCREMENT,
  `presupuesto_id` int NOT NULL,
  `orden_compra_id` int,
  `tipo` enum(
    'reservado',
    'liberacion_reserva',
    'reserva_a_compromiso',
    'comprometido',
    'liberacion_compromiso',
    'comprometido_a_real'
  ) NOT NULL,
  `entidad` varchar(40) NOT NULL,
  `entidad_id` int NOT NULL,
  `monto` decimal(14,2) NOT NULL,
  `usuario_id` int NOT NULL,
  `comentario` text,
  `created_at` datetime DEFAULT CURRENT_TIMESTAMP,
  FOREIGN KEY (`presupuesto_id`) REFERENCES `presupuestos_centro_costo` (`id`),
  FOREIGN KEY (`orden_compra_id`) REFERENCES `ordenes_compra` (`id`),
  FOREIGN KEY (`usuario_id`) REFERENCES `usuarios` (`id`),
  KEY `idx_movimiento_entidad` (`entidad`, `entidad_id`),
  KEY `idx_movimiento_presupuesto_orden` (`orden_compra_id`),
  CHECK (`monto` > 0)
);

CREATE TABLE `distribuciones_centro_costo` (
  `id` int PRIMARY KEY AUTO_INCREMENT,
  `concepto_solicitud_id` int NOT NULL,
  `centro_costo_id` int NOT NULL,
  `porcentaje` decimal(5,2) NOT NULL,
  `created_at` datetime DEFAULT CURRENT_TIMESTAMP,
  `created_by` int,
  UNIQUE KEY `uq_distribucion_concepto_centro` (`concepto_solicitud_id`, `centro_costo_id`),
  FOREIGN KEY (`concepto_solicitud_id`) REFERENCES `conceptos_solicitud` (`id`) ON DELETE CASCADE,
  FOREIGN KEY (`centro_costo_id`) REFERENCES `centros_costos` (`id`),
  FOREIGN KEY (`created_by`) REFERENCES `usuarios` (`id`),
  CHECK (`porcentaje` > 0 AND `porcentaje` <= 100)
);

DELIMITER $$

CREATE TRIGGER `trg_solicitud_historial_ai`
AFTER INSERT ON `solicitudes_compra`
FOR EACH ROW
BEGIN
  INSERT INTO `historial_estados` (
    `entidad`, `entidad_id`, `estado_nuevo`, `usuario_id`
  ) VALUES (
    'solicitud', NEW.`id`, NEW.`estado`,
    COALESCE(NEW.`created_by`, NEW.`solicitante_id`)
  );
END$$

CREATE TRIGGER `trg_cotizacion_historial_ai`
AFTER INSERT ON `cotizaciones`
FOR EACH ROW
BEGIN
  INSERT INTO `historial_estados` (
    `entidad`, `entidad_id`, `estado_nuevo`, `usuario_id`
  )
  SELECT
    'cotizacion', NEW.`id`, NEW.`estado`,
    COALESCE(NEW.`created_by`, sc.`solicitante_id`)
  FROM `solicitudes_compra` sc
  WHERE sc.`id` = NEW.`solicitud_id`;
END$$

CREATE TRIGGER `trg_orden_historial_ai`
AFTER INSERT ON `ordenes_compra`
FOR EACH ROW
BEGIN
  INSERT INTO `historial_estados` (
    `entidad`, `entidad_id`, `estado_nuevo`, `usuario_id`
  ) VALUES (
    'orden_compra', NEW.`id`, NEW.`estado`,
    COALESCE(NEW.`created_by`, NEW.`elaborado_por`)
  );
END$$

CREATE TRIGGER `trg_recepcion_historial_ai`
AFTER INSERT ON `recepciones`
FOR EACH ROW
BEGIN
  INSERT INTO `historial_estados` (
    `entidad`, `entidad_id`, `estado_nuevo`, `usuario_id`
  ) VALUES (
    'recepcion', NEW.`id`, NEW.`estado`, NEW.`recibido_por`
  );
END$$

CREATE TRIGGER `trg_recepcion_historial_au`
AFTER UPDATE ON `recepciones`
FOR EACH ROW
BEGIN
  IF NEW.`estado` <> OLD.`estado` THEN
    INSERT INTO `historial_estados` (
      `entidad`, `entidad_id`, `estado_anterior`, `estado_nuevo`, `usuario_id`
    ) VALUES (
      'recepcion', NEW.`id`, OLD.`estado`, NEW.`estado`, NEW.`recibido_por`
    );
  END IF;
END$$

CREATE TRIGGER `trg_presupuestos_validacion_bu`
BEFORE UPDATE ON `presupuestos_centro_costo`
FOR EACH ROW
BEGIN
  IF NEW.`empresa_id` <> OLD.`empresa_id`
    OR NEW.`centro_costo_id` <> OLD.`centro_costo_id`
    OR NEW.`anio` <> OLD.`anio`
    OR NEW.`mes` <> OLD.`mes` THEN
    SIGNAL SQLSTATE '45000'
      SET MESSAGE_TEXT = 'La empresa, centro y periodo del presupuesto son inmutables';
  END IF;

  IF NEW.`monto_asignado` < NEW.`monto_reservado`
      + NEW.`monto_comprometido` + NEW.`monto_real` THEN
    SIGNAL SQLSTATE '45000'
      SET MESSAGE_TEXT = 'La asignacion no puede ser menor que los montos reservados, comprometidos y reales';
  END IF;

  IF NEW.`activo` = false AND (
    NEW.`monto_reservado` > 0
    OR NEW.`monto_comprometido` > 0
    OR NEW.`monto_real` > 0
  ) THEN
    SIGNAL SQLSTATE '45000'
      SET MESSAGE_TEXT = 'No se puede desactivar un presupuesto con movimientos vigentes';
  END IF;
END$$

CREATE TRIGGER `trg_conceptos_cotizacion_ai`
AFTER INSERT ON `conceptos_cotizacion`
FOR EACH ROW
BEGIN
  UPDATE `cotizaciones`
  SET
    `subtotal` = (SELECT COALESCE(SUM(ROUND(`cantidad` * `precio_unitario`, 4)), 0)
                  FROM `conceptos_cotizacion`
                  WHERE `cotizacion_id` = NEW.`cotizacion_id` AND `deleted_at` IS NULL),
    `impuestos` = (SELECT COALESCE(SUM(`impuestos`), 0)
                   FROM `conceptos_cotizacion`
                   WHERE `cotizacion_id` = NEW.`cotizacion_id` AND `deleted_at` IS NULL),
    `retenciones` = (SELECT COALESCE(SUM(`retenciones`), 0)
                     FROM `conceptos_cotizacion`
                     WHERE `cotizacion_id` = NEW.`cotizacion_id` AND `deleted_at` IS NULL),
    `total` = (SELECT COALESCE(SUM(`total`), 0)
               FROM `conceptos_cotizacion`
               WHERE `cotizacion_id` = NEW.`cotizacion_id` AND `deleted_at` IS NULL)
  WHERE `id` = NEW.`cotizacion_id`;
END$$

CREATE TRIGGER `trg_conceptos_cotizacion_au`
AFTER UPDATE ON `conceptos_cotizacion`
FOR EACH ROW
BEGIN
  UPDATE `cotizaciones`
  SET
    `subtotal` = (SELECT COALESCE(SUM(ROUND(`cantidad` * `precio_unitario`, 4)), 0)
                  FROM `conceptos_cotizacion`
                  WHERE `cotizacion_id` = NEW.`cotizacion_id` AND `deleted_at` IS NULL),
    `impuestos` = (SELECT COALESCE(SUM(`impuestos`), 0)
                   FROM `conceptos_cotizacion`
                   WHERE `cotizacion_id` = NEW.`cotizacion_id` AND `deleted_at` IS NULL),
    `retenciones` = (SELECT COALESCE(SUM(`retenciones`), 0)
                     FROM `conceptos_cotizacion`
                     WHERE `cotizacion_id` = NEW.`cotizacion_id` AND `deleted_at` IS NULL),
    `total` = (SELECT COALESCE(SUM(`total`), 0)
               FROM `conceptos_cotizacion`
               WHERE `cotizacion_id` = NEW.`cotizacion_id` AND `deleted_at` IS NULL)
  WHERE `id` = NEW.`cotizacion_id`;

  IF OLD.`cotizacion_id` <> NEW.`cotizacion_id` THEN
    UPDATE `cotizaciones`
    SET
      `subtotal` = (SELECT COALESCE(SUM(ROUND(`cantidad` * `precio_unitario`, 4)), 0)
                    FROM `conceptos_cotizacion`
                    WHERE `cotizacion_id` = OLD.`cotizacion_id` AND `deleted_at` IS NULL),
      `impuestos` = (SELECT COALESCE(SUM(`impuestos`), 0)
                     FROM `conceptos_cotizacion`
                     WHERE `cotizacion_id` = OLD.`cotizacion_id` AND `deleted_at` IS NULL),
      `retenciones` = (SELECT COALESCE(SUM(`retenciones`), 0)
                       FROM `conceptos_cotizacion`
                       WHERE `cotizacion_id` = OLD.`cotizacion_id` AND `deleted_at` IS NULL),
      `total` = (SELECT COALESCE(SUM(`total`), 0)
                 FROM `conceptos_cotizacion`
                 WHERE `cotizacion_id` = OLD.`cotizacion_id` AND `deleted_at` IS NULL)
    WHERE `id` = OLD.`cotizacion_id`;
  END IF;
END$$

CREATE TRIGGER `trg_conceptos_cotizacion_ad`
AFTER DELETE ON `conceptos_cotizacion`
FOR EACH ROW
BEGIN
  UPDATE `cotizaciones`
  SET
    `subtotal` = (SELECT COALESCE(SUM(ROUND(`cantidad` * `precio_unitario`, 4)), 0)
                  FROM `conceptos_cotizacion`
                  WHERE `cotizacion_id` = OLD.`cotizacion_id` AND `deleted_at` IS NULL),
    `impuestos` = (SELECT COALESCE(SUM(`impuestos`), 0)
                   FROM `conceptos_cotizacion`
                   WHERE `cotizacion_id` = OLD.`cotizacion_id` AND `deleted_at` IS NULL),
    `retenciones` = (SELECT COALESCE(SUM(`retenciones`), 0)
                     FROM `conceptos_cotizacion`
                     WHERE `cotizacion_id` = OLD.`cotizacion_id` AND `deleted_at` IS NULL),
    `total` = (SELECT COALESCE(SUM(`total`), 0)
               FROM `conceptos_cotizacion`
               WHERE `cotizacion_id` = OLD.`cotizacion_id` AND `deleted_at` IS NULL)
  WHERE `id` = OLD.`cotizacion_id`;
END$$

CREATE TRIGGER `trg_conceptos_orden_ai`
AFTER INSERT ON `conceptos_orden_compra`
FOR EACH ROW
BEGIN
  INSERT INTO `conceptos_orden_impuestos` (
    `concepto_orden_id`,
    `concepto_cotizacion_impuesto_id`,
    `codigo_impuesto`,
    `tipo_impuesto`,
    `tipo_factor`,
    `tasa_cuota`,
    `base`,
    `importe`
  )
  SELECT
    NEW.`id`,
    ci.`id`,
    ci.`codigo_impuesto`,
    ci.`tipo_impuesto`,
    ci.`tipo_factor`,
    ci.`tasa_cuota`,
    ROUND(ci.`base` * NEW.`cantidad` / cc.`cantidad`, 4),
    CASE ci.`tipo_factor`
      WHEN 'tasa' THEN ROUND(
        ROUND(ci.`base` * NEW.`cantidad` / cc.`cantidad`, 4) * ci.`tasa_cuota` / 100, 4
      )
      WHEN 'cuota' THEN ROUND(
        ROUND(ci.`base` * NEW.`cantidad` / cc.`cantidad`, 4) * ci.`tasa_cuota`, 4
      )
      ELSE 0
    END
  FROM `conceptos_cotizacion_impuestos` ci
  JOIN `conceptos_cotizacion` cc ON cc.`id` = ci.`concepto_cotizacion_id`
  WHERE cc.`id` = NEW.`concepto_cotizacion_id`;

  UPDATE `ordenes_compra`
  SET
    `subtotal` = (SELECT COALESCE(SUM(ROUND(`cantidad` * `precio_unitario`, 4)), 0)
                  FROM `conceptos_orden_compra`
                  WHERE `orden_compra_id` = NEW.`orden_compra_id` AND `deleted_at` IS NULL),
    `impuestos` = (SELECT COALESCE(SUM(`impuestos`), 0)
                   FROM `conceptos_orden_compra`
                   WHERE `orden_compra_id` = NEW.`orden_compra_id` AND `deleted_at` IS NULL),
    `retenciones` = (SELECT COALESCE(SUM(`retenciones`), 0)
                     FROM `conceptos_orden_compra`
                     WHERE `orden_compra_id` = NEW.`orden_compra_id` AND `deleted_at` IS NULL),
    `total` = (SELECT COALESCE(SUM(`total`), 0)
               FROM `conceptos_orden_compra`
               WHERE `orden_compra_id` = NEW.`orden_compra_id` AND `deleted_at` IS NULL)
  WHERE `id` = NEW.`orden_compra_id`;
END$$

CREATE TRIGGER `trg_conceptos_orden_au`
AFTER UPDATE ON `conceptos_orden_compra`
FOR EACH ROW
BEGIN
  UPDATE `conceptos_orden_impuestos` oi
  JOIN `conceptos_cotizacion_impuestos` ci
    ON ci.`id` = oi.`concepto_cotizacion_impuesto_id`
  JOIN `conceptos_cotizacion` cc
    ON cc.`id` = ci.`concepto_cotizacion_id`
  SET
    oi.`base` = ROUND(ci.`base` * NEW.`cantidad` / cc.`cantidad`, 4),
    oi.`importe` = CASE ci.`tipo_factor`
      WHEN 'tasa' THEN ROUND(
        ROUND(ci.`base` * NEW.`cantidad` / cc.`cantidad`, 4) * ci.`tasa_cuota` / 100, 4
      )
      WHEN 'cuota' THEN ROUND(
        ROUND(ci.`base` * NEW.`cantidad` / cc.`cantidad`, 4) * ci.`tasa_cuota`, 4
      )
      ELSE 0
    END
  WHERE oi.`concepto_orden_id` = NEW.`id`;

  UPDATE `ordenes_compra`
  SET
    `subtotal` = (SELECT COALESCE(SUM(ROUND(`cantidad` * `precio_unitario`, 4)), 0)
                  FROM `conceptos_orden_compra`
                  WHERE `orden_compra_id` = NEW.`orden_compra_id` AND `deleted_at` IS NULL),
    `impuestos` = (SELECT COALESCE(SUM(`impuestos`), 0)
                   FROM `conceptos_orden_compra`
                   WHERE `orden_compra_id` = NEW.`orden_compra_id` AND `deleted_at` IS NULL),
    `retenciones` = (SELECT COALESCE(SUM(`retenciones`), 0)
                     FROM `conceptos_orden_compra`
                     WHERE `orden_compra_id` = NEW.`orden_compra_id` AND `deleted_at` IS NULL),
    `total` = (SELECT COALESCE(SUM(`total`), 0)
               FROM `conceptos_orden_compra`
               WHERE `orden_compra_id` = NEW.`orden_compra_id` AND `deleted_at` IS NULL)
  WHERE `id` = NEW.`orden_compra_id`;
END$$

CREATE TRIGGER `trg_conceptos_orden_ad`
AFTER DELETE ON `conceptos_orden_compra`
FOR EACH ROW
BEGIN
  UPDATE `ordenes_compra`
  SET
    `subtotal` = (SELECT COALESCE(SUM(ROUND(`cantidad` * `precio_unitario`, 4)), 0)
                  FROM `conceptos_orden_compra`
                  WHERE `orden_compra_id` = OLD.`orden_compra_id` AND `deleted_at` IS NULL),
    `impuestos` = (SELECT COALESCE(SUM(`impuestos`), 0)
                   FROM `conceptos_orden_compra`
                   WHERE `orden_compra_id` = OLD.`orden_compra_id` AND `deleted_at` IS NULL),
    `retenciones` = (SELECT COALESCE(SUM(`retenciones`), 0)
                     FROM `conceptos_orden_compra`
                     WHERE `orden_compra_id` = OLD.`orden_compra_id` AND `deleted_at` IS NULL),
    `total` = (SELECT COALESCE(SUM(`total`), 0)
               FROM `conceptos_orden_compra`
               WHERE `orden_compra_id` = OLD.`orden_compra_id` AND `deleted_at` IS NULL)
  WHERE `id` = OLD.`orden_compra_id`;
END$$

CREATE TRIGGER `trg_conceptos_cotizacion_validacion_bi`
BEFORE INSERT ON `conceptos_cotizacion`
FOR EACH ROW
BEGIN
  IF NOT EXISTS (
    SELECT 1
    FROM `cotizaciones`
    WHERE `id` = NEW.`cotizacion_id`
      AND `estado` = 'borrador'
      AND `deleted_at` IS NULL
  ) THEN
    SIGNAL SQLSTATE '45000'
      SET MESSAGE_TEXT = 'Solo se pueden agregar conceptos a cotizaciones en borrador';
  END IF;

  IF NEW.`concepto_solicitud_id` IS NOT NULL THEN
    IF NOT EXISTS (
      SELECT 1
      FROM `cotizaciones` c
      JOIN `conceptos_solicitud` cs ON cs.`solicitud_id` = c.`solicitud_id`
      WHERE c.`id` = NEW.`cotizacion_id`
        AND cs.`id` = NEW.`concepto_solicitud_id`
        AND cs.`deleted_at` IS NULL
        AND NEW.`cantidad` <= cs.`cantidad`
    ) THEN
      SIGNAL SQLSTATE '45000'
        SET MESSAGE_TEXT = 'El concepto no pertenece a la solicitud de la cotizacion';
    END IF;
  END IF;

  SET NEW.`impuestos` = 0;
  SET NEW.`retenciones` = 0;
  SET NEW.`total` = ROUND(NEW.`cantidad` * NEW.`precio_unitario`, 4);
END$$

CREATE TRIGGER `trg_conceptos_cotizacion_validacion_bu`
BEFORE UPDATE ON `conceptos_cotizacion`
FOR EACH ROW
BEGIN
  IF NOT EXISTS (
    SELECT 1 FROM `cotizaciones`
    WHERE `id` = OLD.`cotizacion_id` AND `estado` = 'borrador' AND `deleted_at` IS NULL
  ) OR NOT EXISTS (
    SELECT 1 FROM `cotizaciones`
    WHERE `id` = NEW.`cotizacion_id` AND `estado` = 'borrador' AND `deleted_at` IS NULL
  ) THEN
    SIGNAL SQLSTATE '45000'
      SET MESSAGE_TEXT = 'Solo se pueden modificar conceptos de cotizaciones en borrador';
  END IF;

  IF NEW.`concepto_solicitud_id` IS NOT NULL THEN
    IF NOT EXISTS (
      SELECT 1
      FROM `cotizaciones` c
      JOIN `conceptos_solicitud` cs ON cs.`solicitud_id` = c.`solicitud_id`
      WHERE c.`id` = NEW.`cotizacion_id`
        AND cs.`id` = NEW.`concepto_solicitud_id`
        AND cs.`deleted_at` IS NULL
        AND NEW.`cantidad` <= cs.`cantidad`
    ) THEN
      SIGNAL SQLSTATE '45000'
        SET MESSAGE_TEXT = 'El concepto no pertenece a la solicitud de la cotizacion';
    END IF;
  END IF;

  IF (NEW.`cantidad` <> OLD.`cantidad`
    OR NEW.`precio_unitario` <> OLD.`precio_unitario`)
    AND EXISTS (
      SELECT 1
      FROM `conceptos_cotizacion_impuestos`
      WHERE `concepto_cotizacion_id` = OLD.`id`
    ) THEN
    SIGNAL SQLSTATE '45000'
      SET MESSAGE_TEXT = 'Elimine y vuelva a registrar los impuestos antes de cambiar cantidad o precio';
  END IF;

  SET NEW.`impuestos` = COALESCE((
    SELECT SUM(`importe`)
    FROM `conceptos_cotizacion_impuestos`
    WHERE `concepto_cotizacion_id` = NEW.`id`
      AND `tipo_impuesto` = 'traslado'
  ), 0);
  SET NEW.`retenciones` = COALESCE((
    SELECT SUM(`importe`)
    FROM `conceptos_cotizacion_impuestos`
    WHERE `concepto_cotizacion_id` = NEW.`id`
      AND `tipo_impuesto` = 'retencion'
  ), 0);
  SET NEW.`total` = ROUND(
    NEW.`cantidad` * NEW.`precio_unitario` + NEW.`impuestos` - NEW.`retenciones`, 4
  );
END$$

CREATE TRIGGER `trg_conceptos_cotizacion_validacion_bd`
BEFORE DELETE ON `conceptos_cotizacion`
FOR EACH ROW
BEGIN
  IF NOT EXISTS (
    SELECT 1 FROM `cotizaciones`
    WHERE `id` = OLD.`cotizacion_id` AND `estado` = 'borrador' AND `deleted_at` IS NULL
  ) THEN
    SIGNAL SQLSTATE '45000'
      SET MESSAGE_TEXT = 'Solo se pueden eliminar conceptos de cotizaciones en borrador';
  END IF;
END$$

CREATE TRIGGER `trg_cotizacion_documentos_bi`
BEFORE INSERT ON `cotizacion_documentos`
FOR EACH ROW
BEGIN
  IF NOT EXISTS (
    SELECT 1 FROM `cotizaciones`
    WHERE `id` = NEW.`cotizacion_id` AND `estado` = 'borrador'
  ) THEN
    SIGNAL SQLSTATE '45000'
      SET MESSAGE_TEXT = 'Solo se pueden agregar documentos a cotizaciones en borrador';
  END IF;
END$$

CREATE TRIGGER `trg_cotizacion_documentos_bu`
BEFORE UPDATE ON `cotizacion_documentos`
FOR EACH ROW
BEGIN
  IF NOT EXISTS (
    SELECT 1 FROM `cotizaciones`
    WHERE `id` = OLD.`cotizacion_id` AND `estado` = 'borrador'
  ) OR NOT EXISTS (
    SELECT 1 FROM `cotizaciones`
    WHERE `id` = NEW.`cotizacion_id` AND `estado` = 'borrador'
  ) THEN
    SIGNAL SQLSTATE '45000'
      SET MESSAGE_TEXT = 'Solo se pueden modificar documentos de cotizaciones en borrador';
  END IF;
END$$

CREATE TRIGGER `trg_cotizacion_documentos_bd`
BEFORE DELETE ON `cotizacion_documentos`
FOR EACH ROW
BEGIN
  IF NOT EXISTS (
    SELECT 1 FROM `cotizaciones`
    WHERE `id` = OLD.`cotizacion_id` AND `estado` = 'borrador'
  ) THEN
    SIGNAL SQLSTATE '45000'
      SET MESSAGE_TEXT = 'Solo se pueden quitar documentos de cotizaciones en borrador';
  END IF;
END$$

CREATE TRIGGER `trg_cotizaciones_seleccion_bi`
BEFORE INSERT ON `cotizaciones`
FOR EACH ROW
BEGIN
  IF NEW.`estado` <> 'borrador' THEN
    SIGNAL SQLSTATE '45000'
      SET MESSAGE_TEXT = 'La cotizacion debe crearse en borrador';
  END IF;

  IF NOT EXISTS (
    SELECT 1
    FROM `solicitudes_compra`
    WHERE `id` = NEW.`solicitud_id`
      AND `estado` IN ('aprobada', 'en_cotizacion')
      AND `deleted_at` IS NULL
  ) THEN
    SIGNAL SQLSTATE '45000'
      SET MESSAGE_TEXT = 'Solo se pueden registrar cotizaciones para solicitudes aprobadas o en cotizacion';
  END IF;

  IF NOT EXISTS (
    SELECT 1
    FROM `proveedores`
    WHERE `id` = NEW.`proveedor_id`
      AND `activo` = true
      AND `deleted_at` IS NULL
  ) THEN
    SIGNAL SQLSTATE '45000'
      SET MESSAGE_TEXT = 'La cotizacion requiere un proveedor activo';
  END IF;

  IF NEW.`subtotal` <> 0 OR NEW.`impuestos` <> 0
    OR NEW.`retenciones` <> 0 OR NEW.`total` <> 0 THEN
    SIGNAL SQLSTATE '45000'
      SET MESSAGE_TEXT = 'Los totales de la cotizacion se calculan desde sus conceptos';
  END IF;

  IF NEW.`deleted_at` IS NOT NULL OR NEW.`deleted_by` IS NOT NULL THEN
    SIGNAL SQLSTATE '45000'
      SET MESSAGE_TEXT = 'Las cotizaciones no se eliminan; registre una nueva version';
  END IF;

  IF NEW.`cotizacion_anterior_id` IS NULL THEN
    IF NEW.`numero_version` <> 1 THEN
      SIGNAL SQLSTATE '45000'
        SET MESSAGE_TEXT = 'La primera version de una cotizacion debe ser la version 1';
    END IF;
  ELSEIF NOT EXISTS (
    SELECT 1
    FROM `cotizaciones` anterior
    WHERE anterior.`id` = NEW.`cotizacion_anterior_id`
      AND anterior.`solicitud_id` = NEW.`solicitud_id`
      AND anterior.`proveedor_id` = NEW.`proveedor_id`
      AND anterior.`numero_version` + 1 = NEW.`numero_version`
      AND anterior.`estado` IN ('recibida', 'rechazada')
      AND anterior.`deleted_at` IS NULL
      AND NOT EXISTS (
        SELECT 1 FROM `ordenes_compra` o
        WHERE o.`cotizacion_id` = anterior.`id`
      )
  ) THEN
    SIGNAL SQLSTATE '45000'
      SET MESSAGE_TEXT = 'La nueva version debe derivarse de la ultima cotizacion recibida o rechazada sin orden';
  END IF;
END$$

CREATE TRIGGER `trg_cotizaciones_seleccion_bu`
BEFORE UPDATE ON `cotizaciones`
FOR EACH ROW
BEGIN
  IF NEW.`solicitud_id` <> OLD.`solicitud_id`
    OR NEW.`proveedor_id` <> OLD.`proveedor_id`
    OR NEW.`numero_version` <> OLD.`numero_version`
    OR NOT (NEW.`cotizacion_anterior_id` <=> OLD.`cotizacion_anterior_id`)
    OR NOT (NEW.`created_at` <=> OLD.`created_at`)
    OR NOT (NEW.`created_by` <=> OLD.`created_by`) THEN
    SIGNAL SQLSTATE '45000'
      SET MESSAGE_TEXT = 'La solicitud, proveedor y version de una cotizacion son inmutables';
  END IF;

  IF NEW.`deleted_at` IS NOT NULL OR NEW.`deleted_by` IS NOT NULL
    OR NOT (NEW.`deleted_at` <=> OLD.`deleted_at`) THEN
    SIGNAL SQLSTATE '45000'
      SET MESSAGE_TEXT = 'Las cotizaciones no se eliminan; registre una nueva version';
  END IF;

  IF OLD.`estado` <> 'borrador' AND (
    NOT (NEW.`numero_cotizacion` <=> OLD.`numero_cotizacion`)
    OR NOT (NEW.`fecha_cotizacion` <=> OLD.`fecha_cotizacion`)
    OR NOT (NEW.`fecha_vigencia` <=> OLD.`fecha_vigencia`)
    OR NOT (NEW.`dias_entrega` <=> OLD.`dias_entrega`)
    OR NOT (NEW.`condicion_pago_id` <=> OLD.`condicion_pago_id`)
    OR NEW.`moneda` <> OLD.`moneda`
    OR NEW.`tipo_cambio_mxn` <> OLD.`tipo_cambio_mxn`
    OR NEW.`subtotal` <> OLD.`subtotal`
    OR NEW.`impuestos` <> OLD.`impuestos`
    OR NEW.`retenciones` <> OLD.`retenciones`
    OR NEW.`total` <> OLD.`total`
  ) THEN
    SIGNAL SQLSTATE '45000'
      SET MESSAGE_TEXT = 'Una cotizacion recibida es inmutable; registre una nueva version';
  END IF;

  IF NEW.`subtotal` <> COALESCE((
    SELECT SUM(ROUND(`cantidad` * `precio_unitario`, 4))
    FROM `conceptos_cotizacion`
    WHERE `cotizacion_id` = NEW.`id` AND `deleted_at` IS NULL
  ), 0)
    OR NEW.`impuestos` <> COALESCE((
      SELECT SUM(`impuestos`)
      FROM `conceptos_cotizacion`
      WHERE `cotizacion_id` = NEW.`id` AND `deleted_at` IS NULL
    ), 0)
    OR NEW.`retenciones` <> COALESCE((
      SELECT SUM(`retenciones`)
      FROM `conceptos_cotizacion`
      WHERE `cotizacion_id` = NEW.`id` AND `deleted_at` IS NULL
    ), 0)
    OR NEW.`total` <> COALESCE((
      SELECT SUM(`total`)
      FROM `conceptos_cotizacion`
      WHERE `cotizacion_id` = NEW.`id` AND `deleted_at` IS NULL
    ), 0) THEN
    SIGNAL SQLSTATE '45000'
      SET MESSAGE_TEXT = 'Los totales de la cotizacion deben coincidir con sus conceptos';
  END IF;

  IF OLD.`estado` = 'seleccionada'
    AND (NEW.`estado` <> OLD.`estado` OR NOT (NEW.`deleted_at` <=> OLD.`deleted_at`)) THEN
    SIGNAL SQLSTATE '45000'
      SET MESSAGE_TEXT = 'La cotizacion seleccionada no puede deseleccionarse ni eliminarse';
  END IF;

  IF NEW.`estado` <> OLD.`estado` AND NOT (
    (OLD.`estado` = 'borrador' AND NEW.`estado` = 'recibida')
    OR (OLD.`estado` = 'recibida' AND NEW.`estado` IN ('seleccionada', 'rechazada'))
  ) THEN
    SIGNAL SQLSTATE '45000'
      SET MESSAGE_TEXT = 'Transicion de estado no permitida para la cotizacion';
  END IF;

  IF OLD.`estado` = 'borrador' AND NEW.`estado` = 'recibida'
    AND NOT EXISTS (
      SELECT 1 FROM `conceptos_cotizacion`
      WHERE `cotizacion_id` = NEW.`id` AND `deleted_at` IS NULL
    ) THEN
    SIGNAL SQLSTATE '45000'
      SET MESSAGE_TEXT = 'La cotizacion debe tener al menos un concepto antes de recibirse';
  END IF;

  IF NEW.`estado` = 'seleccionada' AND OLD.`estado` <> 'seleccionada'
    AND EXISTS (
      SELECT 1 FROM `conceptos_cotizacion`
      WHERE `cotizacion_id` = NEW.`id`
        AND `deleted_at` IS NULL
        AND `cantidad` <= 0
    ) THEN
    SIGNAL SQLSTATE '45000'
      SET MESSAGE_TEXT = 'Todos los conceptos de una cotizacion seleccionada requieren cantidad positiva';
  END IF;

  IF NEW.`estado` <> OLD.`estado` AND EXISTS (
    SELECT 1
    FROM `ordenes_compra`
    WHERE `cotizacion_id` = OLD.`id`
      AND `deleted_at` IS NULL
  ) THEN
    SIGNAL SQLSTATE '45000'
      SET MESSAGE_TEXT = 'No se puede cambiar el estado de una cotizacion ligada a una orden';
  END IF;

  IF NEW.`estado` = 'seleccionada' AND OLD.`estado` <> 'seleccionada' THEN
    IF NOT EXISTS (
      SELECT 1 FROM `solicitudes_compra`
      WHERE `id` = NEW.`solicitud_id`
        AND `estado` = 'en_cotizacion'
        AND `deleted_at` IS NULL
    ) THEN
      SIGNAL SQLSTATE '45000'
        SET MESSAGE_TEXT = 'La solicitud debe estar en cotizacion';
    END IF;

    IF OLD.`estado` <> 'recibida' OR NEW.`deleted_at` IS NOT NULL THEN
      SIGNAL SQLSTATE '45000'
        SET MESSAGE_TEXT = 'Solo se puede seleccionar una cotizacion recibida y activa';
    END IF;

    IF EXISTS (
      SELECT 1 FROM `cotizaciones`
      WHERE `solicitud_id` = NEW.`solicitud_id`
        AND `id` <> NEW.`id`
        AND `estado` = 'seleccionada'
        AND `deleted_at` IS NULL
    ) THEN
      SIGNAL SQLSTATE '45000'
        SET MESSAGE_TEXT = 'Solo puede haber una cotizacion seleccionada';
    END IF;

    IF EXISTS (
      SELECT 1 FROM `cotizaciones` posterior
      WHERE posterior.`cotizacion_anterior_id` = NEW.`id`
    ) THEN
      SIGNAL SQLSTATE '45000'
        SET MESSAGE_TEXT = 'Solo se puede seleccionar la ultima version de la cotizacion';
    END IF;
  END IF;
END$$

CREATE TRIGGER `trg_cotizaciones_seleccion_bd`
BEFORE DELETE ON `cotizaciones`
FOR EACH ROW
BEGIN
  SIGNAL SQLSTATE '45000'
    SET MESSAGE_TEXT = 'Las cotizaciones se conservan; registre una nueva version en lugar de eliminarlas';
END$$

CREATE TRIGGER `trg_cotizaciones_flujo_au`
AFTER UPDATE ON `cotizaciones`
FOR EACH ROW
BEGIN
  IF NEW.`estado` <> OLD.`estado` THEN
    INSERT INTO `historial_estados` (
      `entidad`, `entidad_id`, `estado_anterior`, `estado_nuevo`, `usuario_id`
    )
    SELECT
      'cotizacion', NEW.`id`, OLD.`estado`, NEW.`estado`,
      COALESCE(NEW.`updated_by`, sc.`solicitante_id`)
    FROM `solicitudes_compra` sc
    WHERE sc.`id` = NEW.`solicitud_id`;
  END IF;

  IF OLD.`estado` = 'borrador' AND NEW.`estado` = 'recibida' THEN
    UPDATE `solicitudes_compra`
    SET `estado` = 'en_cotizacion'
    WHERE `id` = NEW.`solicitud_id`
      AND `estado` = 'aprobada';
  END IF;

  IF NEW.`estado` = 'seleccionada' AND OLD.`estado` <> 'seleccionada' THEN
    UPDATE `solicitudes_compra`
    SET `estado` = 'proveedor_seleccionado'
    WHERE `id` = NEW.`solicitud_id`
      AND `estado` = 'en_cotizacion';
  END IF;
END$$

CREATE TRIGGER `trg_ordenes_validacion_bi`
BEFORE INSERT ON `ordenes_compra`
FOR EACH ROW
BEGIN
  IF NEW.`estado` <> 'borrador' THEN
    SIGNAL SQLSTATE '45000'
      SET MESSAGE_TEXT = 'La orden debe iniciar en borrador';
  END IF;

  IF NEW.`facturacion_cerrada_en` IS NOT NULL
    OR NEW.`facturacion_cerrada_por` IS NOT NULL THEN
    SIGNAL SQLSTATE '45000'
      SET MESSAGE_TEXT = 'La orden no puede iniciar con la facturacion cerrada';
  END IF;

  IF NEW.`subtotal` <> 0 OR NEW.`impuestos` <> 0
    OR NEW.`retenciones` <> 0 OR NEW.`total` <> 0 THEN
    SIGNAL SQLSTATE '45000'
      SET MESSAGE_TEXT = 'Los totales de la orden se calculan desde sus conceptos';
  END IF;

  IF NOT EXISTS (
    SELECT 1
    FROM `cotizaciones` c
    JOIN `solicitudes_compra` sc ON sc.`id` = c.`solicitud_id`
    WHERE c.`id` = NEW.`cotizacion_id`
      AND c.`solicitud_id` = NEW.`solicitud_id`
      AND c.`proveedor_id` = NEW.`proveedor_id`
      AND c.`estado` = 'seleccionada'
      AND c.`deleted_at` IS NULL
      AND c.`condicion_pago_id` <=> NEW.`condicion_pago_id`
      AND c.`moneda` = NEW.`moneda`
      AND c.`tipo_cambio_mxn` = NEW.`tipo_cambio_mxn`
      AND (c.`fecha_vigencia` IS NULL OR c.`fecha_vigencia` >= NEW.`fecha_orden`)
      AND sc.`estado` = 'proveedor_seleccionado'
  ) THEN
    SIGNAL SQLSTATE '45000'
      SET MESSAGE_TEXT = 'La orden debe usar la cotizacion seleccionada de una solicitud validada';
  END IF;

  IF EXISTS (
    SELECT 1
    FROM `ordenes_compra`
    WHERE `solicitud_id` = NEW.`solicitud_id`
      AND `estado` NOT IN ('cancelada', 'rechazada')
      AND `deleted_at` IS NULL
  ) THEN
    SIGNAL SQLSTATE '45000'
      SET MESSAGE_TEXT = 'La solicitud ya tiene una orden de compra activa';
  END IF;
END$$

CREATE TRIGGER `trg_ordenes_completada_bu`
BEFORE UPDATE ON `ordenes_compra`
FOR EACH ROW
BEGIN
  IF NEW.`solicitud_id` <> OLD.`solicitud_id`
    OR NEW.`proveedor_id` <> OLD.`proveedor_id`
    OR NEW.`cotizacion_id` <> OLD.`cotizacion_id`
    OR NEW.`elaborado_por` <> OLD.`elaborado_por`
    OR NEW.`moneda` <> OLD.`moneda`
    OR NEW.`tipo_cambio_mxn` <> OLD.`tipo_cambio_mxn` THEN
    SIGNAL SQLSTATE '45000'
      SET MESSAGE_TEXT = 'La solicitud, proveedor y cotizacion de una orden son inmutables';
  END IF;

  IF NEW.`subtotal` <> COALESCE((
    SELECT SUM(ROUND(`cantidad` * `precio_unitario`, 4))
    FROM `conceptos_orden_compra`
    WHERE `orden_compra_id` = NEW.`id` AND `deleted_at` IS NULL
  ), 0)
    OR NEW.`impuestos` <> COALESCE((
      SELECT SUM(`impuestos`)
      FROM `conceptos_orden_compra`
      WHERE `orden_compra_id` = NEW.`id` AND `deleted_at` IS NULL
    ), 0)
    OR NEW.`retenciones` <> COALESCE((
      SELECT SUM(`retenciones`)
      FROM `conceptos_orden_compra`
      WHERE `orden_compra_id` = NEW.`id` AND `deleted_at` IS NULL
    ), 0)
    OR NEW.`total` <> COALESCE((
      SELECT SUM(`total`)
      FROM `conceptos_orden_compra`
      WHERE `orden_compra_id` = NEW.`id` AND `deleted_at` IS NULL
    ), 0) THEN
    SIGNAL SQLSTATE '45000'
      SET MESSAGE_TEXT = 'Los totales de la orden deben coincidir con sus conceptos';
  END IF;

  IF NEW.`estado` <> 'borrador' AND NOT (NEW.`deleted_at` <=> OLD.`deleted_at`) THEN
    SIGNAL SQLSTATE '45000'
      SET MESSAGE_TEXT = 'No se puede eliminar una orden que ya no esta en borrador';
  END IF;

  IF NEW.`estado` <> OLD.`estado` AND NOT (
    (OLD.`estado` = 'borrador' AND NEW.`estado` IN ('pendiente_aprobacion', 'cancelada'))
    OR (OLD.`estado` = 'pendiente_aprobacion' AND NEW.`estado` IN ('generada', 'rechazada', 'cancelada'))
    OR (OLD.`estado` = 'generada' AND NEW.`estado` = 'enviada')
    OR (OLD.`estado` = 'enviada' AND NEW.`estado` = 'completada')
  ) THEN
    SIGNAL SQLSTATE '45000'
      SET MESSAGE_TEXT = 'Transicion de estado de orden no permitida';
  END IF;

  IF NEW.`estado` = 'pendiente_aprobacion' AND OLD.`estado` = 'borrador' THEN
    IF NOT EXISTS (
      SELECT 1
      FROM `conceptos_orden_compra`
      WHERE `orden_compra_id` = NEW.`id` AND `deleted_at` IS NULL
    ) THEN
      SIGNAL SQLSTATE '45000'
        SET MESSAGE_TEXT = 'La orden requiere al menos un concepto para solicitar aprobacion';
    END IF;

    IF NOT EXISTS (
      SELECT 1 FROM `orden_aprobaciones`
      WHERE `orden_compra_id` = NEW.`id`
    ) OR EXISTS (
      SELECT 1 FROM `orden_aprobaciones`
      WHERE `orden_compra_id` = NEW.`id`
        AND `estado` <> 'pendiente'
    ) OR (
      SELECT MIN(`nivel`) FROM `orden_aprobaciones`
      WHERE `orden_compra_id` = NEW.`id`
    ) <> 1 OR (
      SELECT COUNT(*) FROM `orden_aprobaciones`
      WHERE `orden_compra_id` = NEW.`id`
    ) <> (
      SELECT MAX(`nivel`) FROM `orden_aprobaciones`
      WHERE `orden_compra_id` = NEW.`id`
    ) THEN
      SIGNAL SQLSTATE '45000'
        SET MESSAGE_TEXT = 'La orden requiere niveles de aprobacion consecutivos y pendientes';
    END IF;
  END IF;

  IF NEW.`estado` = 'generada' AND OLD.`estado` = 'pendiente_aprobacion'
    AND (
      NOT EXISTS (
        SELECT 1 FROM `orden_aprobaciones`
        WHERE `orden_compra_id` = NEW.`id`
      )
      OR EXISTS (
        SELECT 1 FROM `orden_aprobaciones`
        WHERE `orden_compra_id` = NEW.`id`
          AND `estado` <> 'aprobada'
      )
    ) THEN
    SIGNAL SQLSTATE '45000'
      SET MESSAGE_TEXT = 'La orden requiere todas sus aprobaciones antes de generarse';
  END IF;

  IF NEW.`estado` = 'rechazada' AND OLD.`estado` = 'pendiente_aprobacion'
    AND NOT EXISTS (
      SELECT 1 FROM `orden_aprobaciones`
      WHERE `orden_compra_id` = NEW.`id`
        AND `estado` = 'rechazada'
    ) THEN
    SIGNAL SQLSTATE '45000'
      SET MESSAGE_TEXT = 'La orden solo puede rechazarse mediante una decision de aprobacion';
  END IF;

  IF NEW.`estado` = 'generada' AND OLD.`estado` = 'pendiente_aprobacion'
    AND NOT EXISTS (
      SELECT 1 FROM `conceptos_orden_compra`
      WHERE `orden_compra_id` = NEW.`id` AND `deleted_at` IS NULL
    ) THEN
    SIGNAL SQLSTATE '45000'
      SET MESSAGE_TEXT = 'La orden requiere al menos un concepto para generarse';
  END IF;

  IF NEW.`estado` = 'generada' AND OLD.`estado` = 'pendiente_aprobacion' AND EXISTS (
    SELECT 1
    FROM `conceptos_orden_compra` co
    JOIN `conceptos_cotizacion` cc
      ON cc.`id` = co.`concepto_cotizacion_id`
      AND cc.`cotizacion_id` = co.`cotizacion_id`
    WHERE co.`orden_compra_id` = NEW.`id`
      AND co.`deleted_at` IS NULL
      AND (
        cc.`concepto_solicitud_id` IS NULL
        OR co.`cantidad` > cc.`cantidad`
        OR cc.`deleted_at` IS NOT NULL
      )
  ) THEN
    SIGNAL SQLSTATE '45000'
      SET MESSAGE_TEXT = 'Los conceptos de la orden deben corresponder a conceptos validos de la cotizacion';
  END IF;

  IF NEW.`estado` = 'completada' AND OLD.`estado` <> 'completada' THEN
    IF EXISTS (
      SELECT 1
      FROM `conceptos_orden_compra` coco
      WHERE coco.`orden_compra_id` = NEW.`id`
        AND coco.`deleted_at` IS NULL
        AND COALESCE((
          SELECT SUM(cr.`cantidad_recibida`)
          FROM `conceptos_recepcion` cr
          JOIN `recepciones` r ON r.`id` = cr.`recepcion_id`
          WHERE cr.`concepto_orden_id` = coco.`id`
            AND r.`orden_compra_id` = NEW.`id`
            AND r.`estado` <> 'rechazada'
            AND r.`deleted_at` IS NULL
        ), 0) < coco.`cantidad`
    ) THEN
      SIGNAL SQLSTATE '45000'
        SET MESSAGE_TEXT = 'La orden no tiene todas las cantidades recibidas';
    END IF;
  END IF;
END$$

CREATE TRIGGER `trg_ordenes_borrado_bd`
BEFORE DELETE ON `ordenes_compra`
FOR EACH ROW
BEGIN
  IF OLD.`estado` <> 'borrador' THEN
    SIGNAL SQLSTATE '45000'
      SET MESSAGE_TEXT = 'Solo se pueden eliminar ordenes en borrador';
  END IF;
END$$

CREATE TRIGGER `trg_ordenes_presupuesto_au`
AFTER UPDATE ON `ordenes_compra`
FOR EACH ROW
BEGIN
  IF NEW.`estado` <> OLD.`estado` THEN
    INSERT INTO `historial_estados` (
      `entidad`, `entidad_id`, `estado_anterior`, `estado_nuevo`, `usuario_id`
    ) VALUES (
      'orden_compra', NEW.`id`, OLD.`estado`, NEW.`estado`,
      COALESCE(NEW.`updated_by`, NEW.`elaborado_por`)
    );
  END IF;

  IF NEW.`estado` = 'generada' AND OLD.`estado` <> 'generada' THEN
    INSERT INTO `movimientos_presupuesto` (
      `presupuesto_id`, `tipo`, `entidad`, `entidad_id`, `monto`, `usuario_id`, `comentario`
    )
    SELECT
      m.`presupuesto_id`,
      'liberacion_reserva',
      'solicitud',
      NEW.`solicitud_id`,
      SUM(CASE
        WHEN m.`tipo` = 'reservado' THEN m.`monto`
        WHEN m.`tipo` = 'liberacion_reserva' THEN -m.`monto`
        ELSE 0
      END),
      COALESCE(NEW.`updated_by`, NEW.`elaborado_por`),
      'Liberacion de reserva al generar la orden'
    FROM `movimientos_presupuesto` m
    WHERE m.`entidad` = 'solicitud'
      AND m.`entidad_id` = NEW.`solicitud_id`
    GROUP BY m.`presupuesto_id`
    HAVING SUM(CASE
      WHEN m.`tipo` = 'reservado' THEN m.`monto`
      WHEN m.`tipo` = 'liberacion_reserva' THEN -m.`monto`
      ELSE 0
    END) > 0;

    INSERT INTO `movimientos_presupuesto` (
      `presupuesto_id`, `orden_compra_id`, `tipo`, `entidad`, `entidad_id`,
      `monto`, `usuario_id`, `comentario`
    )
    SELECT
      p.`id`,
      NEW.`id`,
      'comprometido',
      'orden',
      NEW.`id`,
      ROUND(SUM((ROUND(co.`cantidad` * co.`precio_unitario`, 4) + co.`impuestos`)
        * NEW.`tipo_cambio_mxn` * dc.`porcentaje` / 100), 2),
      COALESCE(NEW.`updated_by`, NEW.`elaborado_por`),
      'Compromiso presupuestal al generar la orden'
    FROM `conceptos_orden_compra` co
    JOIN `conceptos_cotizacion` cc
      ON cc.`id` = co.`concepto_cotizacion_id`
      AND cc.`cotizacion_id` = co.`cotizacion_id`
    JOIN `conceptos_solicitud` cs
      ON cs.`id` = cc.`concepto_solicitud_id`
    JOIN `distribuciones_centro_costo` dc
      ON dc.`concepto_solicitud_id` = cs.`id`
    JOIN `solicitudes_compra` sc ON sc.`id` = cs.`solicitud_id`
    JOIN `presupuestos_centro_costo` p
      ON p.`id` = COALESCE(
        (
          SELECT pm.`id`
          FROM `presupuestos_centro_costo` pm
          WHERE pm.`empresa_id` = sc.`empresa_id`
            AND pm.`centro_costo_id` = dc.`centro_costo_id`
            AND pm.`anio` = YEAR(COALESCE(sc.`fecha_requerida`, sc.`fecha_solicitud`))
            AND pm.`mes` = MONTH(COALESCE(sc.`fecha_requerida`, sc.`fecha_solicitud`))
            AND pm.`activo` = true
          LIMIT 1
        ),
        (
          SELECT pa.`id`
          FROM `presupuestos_centro_costo` pa
          WHERE pa.`empresa_id` = sc.`empresa_id`
            AND pa.`centro_costo_id` = dc.`centro_costo_id`
            AND pa.`anio` = YEAR(COALESCE(sc.`fecha_requerida`, sc.`fecha_solicitud`))
            AND pa.`mes` = 0
            AND pa.`activo` = true
          LIMIT 1
        )
      )
    WHERE co.`orden_compra_id` = NEW.`id`
      AND co.`deleted_at` IS NULL
    GROUP BY p.`id`
    HAVING ROUND(SUM((ROUND(co.`cantidad` * co.`precio_unitario`, 4) + co.`impuestos`)
      * NEW.`tipo_cambio_mxn` * dc.`porcentaje` / 100), 2) > 0;

    UPDATE `solicitudes_compra`
    SET `estado` = 'orden_generada',
        `updated_by` = COALESCE(NEW.`updated_by`, NEW.`elaborado_por`)
    WHERE `id` = NEW.`solicitud_id`
      AND `estado` = 'proveedor_seleccionado';
  ELSEIF NEW.`estado` = 'enviada' AND OLD.`estado` <> 'enviada' THEN
    UPDATE `solicitudes_compra`
    SET `estado` = 'enviada_proveedor',
        `updated_by` = COALESCE(NEW.`updated_by`, NEW.`elaborado_por`)
    WHERE `id` = NEW.`solicitud_id`
      AND `estado` = 'orden_generada';
  ELSEIF NEW.`estado` = 'completada' AND OLD.`estado` <> 'completada' THEN
    UPDATE `solicitudes_compra`
    SET `estado` = 'completada',
        `updated_by` = COALESCE(NEW.`updated_by`, NEW.`elaborado_por`)
    WHERE `id` = NEW.`solicitud_id`
      AND `estado` = 'enviada_proveedor';
  END IF;

  IF OLD.`facturacion_cerrada_en` IS NULL
    AND NEW.`facturacion_cerrada_en` IS NOT NULL THEN
    INSERT INTO `movimientos_presupuesto` (
      `presupuesto_id`, `orden_compra_id`, `tipo`, `entidad`, `entidad_id`,
      `monto`, `usuario_id`, `comentario`
    )
    SELECT
      m.`presupuesto_id`,
      NEW.`id`,
      'liberacion_compromiso',
      'orden',
      NEW.`id`,
      SUM(CASE
        WHEN m.`tipo` = 'comprometido' THEN m.`monto`
        WHEN m.`tipo` IN ('liberacion_compromiso', 'comprometido_a_real') THEN -m.`monto`
        ELSE 0
      END),
      NEW.`facturacion_cerrada_por`,
      'Liberacion de compromiso al cerrar la facturacion de la orden'
    FROM `movimientos_presupuesto` m
    WHERE m.`orden_compra_id` = NEW.`id`
    GROUP BY m.`presupuesto_id`
    HAVING SUM(CASE
      WHEN m.`tipo` = 'comprometido' THEN m.`monto`
      WHEN m.`tipo` IN ('liberacion_compromiso', 'comprometido_a_real') THEN -m.`monto`
      ELSE 0
    END) > 0;
  END IF;
END$$

CREATE TRIGGER `trg_recepciones_validacion_bi`
BEFORE INSERT ON `recepciones`
FOR EACH ROW
BEGIN
  DECLARE v_estado_orden VARCHAR(20);

  SELECT `estado`
  INTO v_estado_orden
  FROM `ordenes_compra`
  WHERE `id` = NEW.`orden_compra_id`
  FOR UPDATE;

  IF v_estado_orden <> 'enviada' THEN
    SIGNAL SQLSTATE '45000'
      SET MESSAGE_TEXT = 'Solo se permiten recepciones para ordenes enviadas';
  END IF;

END$$

CREATE TRIGGER `trg_recepciones_validacion_bu`
BEFORE UPDATE ON `recepciones`
FOR EACH ROW
BEGIN
  DECLARE v_estado_orden VARCHAR(20);

  SELECT `estado`
  INTO v_estado_orden
  FROM `ordenes_compra`
  WHERE `id` = NEW.`orden_compra_id`
  FOR UPDATE;

  IF v_estado_orden <> 'enviada' THEN
    SIGNAL SQLSTATE '45000'
      SET MESSAGE_TEXT = 'Solo se pueden modificar recepciones de ordenes enviadas';
  END IF;

  IF NEW.`estado` = 'rechazada' AND EXISTS (
    SELECT 1
    FROM `conceptos_recepcion`
    WHERE `recepcion_id` = OLD.`id`
      AND `cantidad_recibida` > 0
  ) THEN
    SIGNAL SQLSTATE '45000'
      SET MESSAGE_TEXT = 'Una recepcion con cantidades aceptadas no puede marcarse como rechazada';
  END IF;
END$$

CREATE TRIGGER `trg_recepciones_validacion_bd`
BEFORE DELETE ON `recepciones`
FOR EACH ROW
BEGIN
  SIGNAL SQLSTATE '45000'
    SET MESSAGE_TEXT = 'Las recepciones no se eliminan fisicamente; use deleted_at';
END$$

CREATE TRIGGER `trg_conceptos_recepcion_validacion_bi`
BEFORE INSERT ON `conceptos_recepcion`
FOR EACH ROW
BEGIN
  DECLARE v_recibido DECIMAL(12,2);
  DECLARE v_ordenado DECIMAL(12,2);
  DECLARE v_estado_orden VARCHAR(20);

  SELECT `estado`
  INTO v_estado_orden
  FROM `ordenes_compra`
  WHERE `id` = NEW.`orden_compra_id`
  FOR UPDATE;

  IF v_estado_orden <> 'enviada' THEN
    SIGNAL SQLSTATE '45000'
      SET MESSAGE_TEXT = 'Solo se pueden registrar conceptos de recepcion para ordenes enviadas';
  END IF;

  IF NOT EXISTS (
    SELECT 1
    FROM `recepciones` r
    JOIN `ordenes_compra` o ON o.`id` = r.`orden_compra_id`
    WHERE r.`id` = NEW.`recepcion_id`
      AND r.`orden_compra_id` = NEW.`orden_compra_id`
      AND r.`deleted_at` IS NULL
      AND o.`estado` = 'enviada'
  ) THEN
    SIGNAL SQLSTATE '45000'
      SET MESSAGE_TEXT = 'Solo se pueden registrar conceptos en recepciones activas de ordenes enviadas';
  END IF;

  IF NEW.`cantidad_recibida` > 0 AND EXISTS (
    SELECT 1 FROM `recepciones`
    WHERE `id` = NEW.`recepcion_id`
      AND `estado` = 'rechazada'
  ) THEN
    SIGNAL SQLSTATE '45000'
      SET MESSAGE_TEXT = 'Una recepcion rechazada no puede contener cantidades aceptadas';
  END IF;

  SELECT `cantidad`
  INTO v_ordenado
  FROM `conceptos_orden_compra`
  WHERE `id` = NEW.`concepto_orden_id`
    AND `orden_compra_id` = NEW.`orden_compra_id`
  FOR UPDATE;

  SELECT COALESCE(SUM(cr.`cantidad_recibida` + cr.`cantidad_rechazada`), 0)
  INTO v_recibido
  FROM `conceptos_recepcion` cr
  JOIN `recepciones` r ON r.`id` = cr.`recepcion_id`
  WHERE cr.`concepto_orden_id` = NEW.`concepto_orden_id`
    AND r.`orden_compra_id` = NEW.`orden_compra_id`
    AND r.`deleted_at` IS NULL;

  IF v_recibido + NEW.`cantidad_recibida` + NEW.`cantidad_rechazada` > v_ordenado THEN
    SIGNAL SQLSTATE '45000'
      SET MESSAGE_TEXT = 'La cantidad recibida excede la cantidad ordenada';
  END IF;
END$$

CREATE TRIGGER `trg_conceptos_recepcion_validacion_bu`
BEFORE UPDATE ON `conceptos_recepcion`
FOR EACH ROW
BEGIN
  DECLARE v_recibido DECIMAL(12,2);
  DECLARE v_ordenado DECIMAL(12,2);
  DECLARE v_estado_orden VARCHAR(20);

  SELECT `estado`
  INTO v_estado_orden
  FROM `ordenes_compra`
  WHERE `id` = NEW.`orden_compra_id`
  FOR UPDATE;

  IF v_estado_orden <> 'enviada' THEN
    SIGNAL SQLSTATE '45000'
      SET MESSAGE_TEXT = 'Solo se pueden modificar conceptos de recepcion para ordenes enviadas';
  END IF;

  IF NOT EXISTS (
    SELECT 1
    FROM `recepciones` r
    JOIN `ordenes_compra` o ON o.`id` = r.`orden_compra_id`
    WHERE r.`id` = NEW.`recepcion_id`
      AND r.`orden_compra_id` = NEW.`orden_compra_id`
      AND r.`deleted_at` IS NULL
      AND o.`estado` = 'enviada'
  ) THEN
    SIGNAL SQLSTATE '45000'
      SET MESSAGE_TEXT = 'Solo se pueden modificar conceptos en recepciones activas de ordenes enviadas';
  END IF;

  IF NEW.`cantidad_recibida` > 0 AND EXISTS (
    SELECT 1 FROM `recepciones`
    WHERE `id` = NEW.`recepcion_id`
      AND `estado` = 'rechazada'
  ) THEN
    SIGNAL SQLSTATE '45000'
      SET MESSAGE_TEXT = 'Una recepcion rechazada no puede contener cantidades aceptadas';
  END IF;

  SELECT `cantidad`
  INTO v_ordenado
  FROM `conceptos_orden_compra`
  WHERE `id` = NEW.`concepto_orden_id`
    AND `orden_compra_id` = NEW.`orden_compra_id`
  FOR UPDATE;

  SELECT COALESCE(SUM(cr.`cantidad_recibida` + cr.`cantidad_rechazada`), 0)
  INTO v_recibido
  FROM `conceptos_recepcion` cr
  JOIN `recepciones` r ON r.`id` = cr.`recepcion_id`
  WHERE cr.`concepto_orden_id` = NEW.`concepto_orden_id`
    AND r.`orden_compra_id` = NEW.`orden_compra_id`
    AND r.`deleted_at` IS NULL
    AND cr.`id` <> OLD.`id`;

  IF v_recibido + NEW.`cantidad_recibida` + NEW.`cantidad_rechazada` > v_ordenado THEN
    SIGNAL SQLSTATE '45000'
      SET MESSAGE_TEXT = 'La cantidad recibida excede la cantidad ordenada';
  END IF;
END$$

CREATE TRIGGER `trg_conceptos_recepcion_validacion_bd`
BEFORE DELETE ON `conceptos_recepcion`
FOR EACH ROW
BEGIN
  IF EXISTS (
    SELECT 1
    FROM `ordenes_compra` o
    JOIN `recepciones` r ON r.`orden_compra_id` = o.`id`
    WHERE r.`id` = OLD.`recepcion_id`
      AND o.`estado` = 'completada'
  ) THEN
    SIGNAL SQLSTATE '45000'
      SET MESSAGE_TEXT = 'No se pueden eliminar recepciones de una orden completada';
  END IF;
END$$

DELIMITER ;

CREATE TABLE `productos` (
  `id` int PRIMARY KEY AUTO_INCREMENT,
  `empresa_id` int NOT NULL,
  `sku` varchar(50),
  `nombre` varchar(150) NOT NULL,
  `descripcion` text,
  `unidad_medida_id` int NOT NULL,
  `precio_referencia` decimal(14,4),
  `moneda` char(3) NOT NULL DEFAULT 'MXN',
  `controla_inventario` boolean NOT NULL DEFAULT true,
  `clasificacion` enum('P', 'NP') NOT NULL COMMENT 'P=permitido; NP=no permitido',
  `activo` boolean DEFAULT true,
  `created_at` datetime DEFAULT CURRENT_TIMESTAMP,
  `updated_at` datetime DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
  UNIQUE KEY `uq_producto_empresa_sku` (`empresa_id`, `sku`),
  KEY `idx_productos_empresa_clasificacion` (`empresa_id`, `clasificacion`),
  FOREIGN KEY (`empresa_id`) REFERENCES `empresas` (`id`),
  FOREIGN KEY (`unidad_medida_id`) REFERENCES `unidades_medida` (`id`),
  FOREIGN KEY (`moneda`) REFERENCES `monedas` (`codigo`),
  CHECK (`precio_referencia` IS NULL OR `precio_referencia` >= 0)
);

CREATE TABLE `proveedor_productos` (
  `proveedor_id` int NOT NULL,
  `producto_id` int NOT NULL,
  `codigo_producto_proveedor` varchar(80),
  `precio_unitario` decimal(14,4),
  `moneda` char(3) NOT NULL DEFAULT 'MXN',
  `dias_entrega` int,
  `cantidad_minima` decimal(12,2),
  `activo` boolean NOT NULL DEFAULT true,
  `created_at` datetime DEFAULT CURRENT_TIMESTAMP,
  `updated_at` datetime DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
  PRIMARY KEY (`proveedor_id`, `producto_id`),
  FOREIGN KEY (`proveedor_id`) REFERENCES `proveedores` (`id`),
  FOREIGN KEY (`producto_id`) REFERENCES `productos` (`id`),
  FOREIGN KEY (`moneda`) REFERENCES `monedas` (`codigo`),
  CHECK (`precio_unitario` IS NULL OR `precio_unitario` >= 0),
  CHECK (`dias_entrega` IS NULL OR `dias_entrega` >= 0),
  CHECK (`cantidad_minima` IS NULL OR `cantidad_minima` >= 0)
);

CREATE TABLE `servicios` (
  `id` int PRIMARY KEY AUTO_INCREMENT,
  `empresa_id` int NOT NULL,
  `codigo` varchar(50),
  `nombre` varchar(150) NOT NULL,
  `descripcion` text,
  `unidad_medida_id` int,
  `precio_referencia` decimal(14,4),
  `moneda` char(3) NOT NULL DEFAULT 'MXN',
  `activo` boolean DEFAULT true,
  `created_at` datetime DEFAULT CURRENT_TIMESTAMP,
  `updated_at` datetime DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
  UNIQUE KEY `uq_servicio_empresa_codigo` (`empresa_id`, `codigo`),
  FOREIGN KEY (`empresa_id`) REFERENCES `empresas` (`id`),
  FOREIGN KEY (`unidad_medida_id`) REFERENCES `unidades_medida` (`id`),
  FOREIGN KEY (`moneda`) REFERENCES `monedas` (`codigo`),
  CHECK (`precio_referencia` IS NULL OR `precio_referencia` >= 0)
);

CREATE TABLE `proveedor_servicios` (
  `proveedor_id` int NOT NULL,
  `servicio_id` int NOT NULL,
  `codigo_servicio_proveedor` varchar(80),
  `precio_unitario` decimal(14,4),
  `moneda` char(3) NOT NULL DEFAULT 'MXN',
  `dias_entrega` int,
  `activo` boolean NOT NULL DEFAULT true,
  `created_at` datetime DEFAULT CURRENT_TIMESTAMP,
  `updated_at` datetime DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
  PRIMARY KEY (`proveedor_id`, `servicio_id`),
  FOREIGN KEY (`proveedor_id`) REFERENCES `proveedores` (`id`),
  FOREIGN KEY (`servicio_id`) REFERENCES `servicios` (`id`),
  FOREIGN KEY (`moneda`) REFERENCES `monedas` (`codigo`),
  CHECK (`precio_unitario` IS NULL OR `precio_unitario` >= 0),
  CHECK (`dias_entrega` IS NULL OR `dias_entrega` >= 0)
);

ALTER TABLE `conceptos_solicitud`
  ADD COLUMN `tipo_concepto` enum('producto', 'servicio') NULL AFTER `descripcion`,
  ADD COLUMN `producto_id` int NULL AFTER `tipo_concepto`,
  ADD COLUMN `servicio_id` int NULL AFTER `producto_id`,
  ADD COLUMN `moneda_estimacion` char(3) NOT NULL DEFAULT 'MXN' AFTER `precio_estimado`,
  ADD COLUMN `tipo_cambio_mxn_estimado` decimal(18,8) NOT NULL DEFAULT 1 AFTER `moneda_estimacion`,
  ADD FOREIGN KEY (`producto_id`) REFERENCES `productos` (`id`),
  ADD FOREIGN KEY (`servicio_id`) REFERENCES `servicios` (`id`),
  ADD FOREIGN KEY (`moneda_estimacion`) REFERENCES `monedas` (`codigo`),
  ADD CONSTRAINT `chk_concepto_solicitud_tipo_cambio_estimado` CHECK (
    `tipo_cambio_mxn_estimado` > 0
    AND (`moneda_estimacion` <> 'MXN' OR `tipo_cambio_mxn_estimado` = 1)
  ),
  ADD CONSTRAINT `chk_concepto_solicitud_catalogo` CHECK (
    (`tipo_concepto` = 'producto' AND `producto_id` IS NOT NULL AND `servicio_id` IS NULL)
    OR (`tipo_concepto` = 'servicio' AND `servicio_id` IS NOT NULL AND `producto_id` IS NULL)
  );

ALTER TABLE `conceptos_cotizacion`
  ADD COLUMN `tipo_concepto` enum('producto', 'servicio') NULL AFTER `descripcion`,
  ADD COLUMN `producto_id` int NULL AFTER `tipo_concepto`,
  ADD COLUMN `servicio_id` int NULL AFTER `producto_id`,
  ADD FOREIGN KEY (`producto_id`) REFERENCES `productos` (`id`),
  ADD FOREIGN KEY (`servicio_id`) REFERENCES `servicios` (`id`),
  ADD CONSTRAINT `chk_concepto_cotizacion_catalogo` CHECK (
    (`tipo_concepto` = 'producto' AND `producto_id` IS NOT NULL AND `servicio_id` IS NULL)
    OR (`tipo_concepto` = 'servicio' AND `servicio_id` IS NOT NULL AND `producto_id` IS NULL)
  );

ALTER TABLE `conceptos_orden_compra`
  ADD COLUMN `tipo_concepto` enum('producto', 'servicio') NULL AFTER `descripcion`,
  ADD COLUMN `producto_id` int NULL AFTER `tipo_concepto`,
  ADD COLUMN `servicio_id` int NULL AFTER `producto_id`,
  ADD FOREIGN KEY (`producto_id`) REFERENCES `productos` (`id`),
  ADD FOREIGN KEY (`servicio_id`) REFERENCES `servicios` (`id`),
  ADD CONSTRAINT `chk_concepto_orden_catalogo` CHECK (
    (`tipo_concepto` = 'producto' AND `producto_id` IS NOT NULL AND `servicio_id` IS NULL)
    OR (`tipo_concepto` = 'servicio' AND `servicio_id` IS NOT NULL AND `producto_id` IS NULL)
  );

DELIMITER $$

CREATE TRIGGER `trg_concepto_cotizacion_catalogo_bi`
BEFORE INSERT ON `conceptos_cotizacion`
FOR EACH ROW
BEGIN
  IF NEW.`tipo_concepto` = 'producto' AND NOT EXISTS (
    SELECT 1
    FROM `cotizaciones` c
    JOIN `solicitudes_compra` sc ON sc.`id` = c.`solicitud_id`
    JOIN `productos` p ON p.`id` = NEW.`producto_id`
    JOIN `proveedor_productos` pp
      ON pp.`producto_id` = p.`id` AND pp.`proveedor_id` = c.`proveedor_id`
    WHERE c.`id` = NEW.`cotizacion_id`
      AND p.`empresa_id` = sc.`empresa_id`
      AND p.`activo` = true
      AND pp.`activo` = true
      AND (
        NEW.`concepto_solicitud_id` IS NULL
        OR EXISTS (
          SELECT 1 FROM `conceptos_solicitud` cs
          WHERE cs.`id` = NEW.`concepto_solicitud_id`
            AND cs.`producto_id` = NEW.`producto_id`
            AND cs.`tipo_concepto` = 'producto'
        )
      )
  ) THEN
    SIGNAL SQLSTATE '45000'
      SET MESSAGE_TEXT = 'El proveedor no ofrece este producto para la empresa de la solicitud';
  END IF;

  IF NEW.`tipo_concepto` = 'servicio' AND NOT EXISTS (
    SELECT 1
    FROM `cotizaciones` c
    JOIN `solicitudes_compra` sc ON sc.`id` = c.`solicitud_id`
    JOIN `servicios` s ON s.`id` = NEW.`servicio_id`
    JOIN `proveedor_servicios` ps
      ON ps.`servicio_id` = s.`id` AND ps.`proveedor_id` = c.`proveedor_id`
    WHERE c.`id` = NEW.`cotizacion_id`
      AND s.`empresa_id` = sc.`empresa_id`
      AND s.`activo` = true
      AND ps.`activo` = true
      AND (
        NEW.`concepto_solicitud_id` IS NULL
        OR EXISTS (
          SELECT 1 FROM `conceptos_solicitud` cs
          WHERE cs.`id` = NEW.`concepto_solicitud_id`
            AND cs.`servicio_id` = NEW.`servicio_id`
            AND cs.`tipo_concepto` = 'servicio'
        )
      )
  ) THEN
    SIGNAL SQLSTATE '45000'
      SET MESSAGE_TEXT = 'El proveedor no ofrece este servicio para la empresa de la solicitud';
  END IF;
END$$

CREATE TRIGGER `trg_concepto_cotizacion_catalogo_bu`
BEFORE UPDATE ON `conceptos_cotizacion`
FOR EACH ROW
BEGIN
  IF NEW.`tipo_concepto` = 'producto' AND NOT EXISTS (
    SELECT 1
    FROM `cotizaciones` c
    JOIN `solicitudes_compra` sc ON sc.`id` = c.`solicitud_id`
    JOIN `productos` p ON p.`id` = NEW.`producto_id`
    JOIN `proveedor_productos` pp
      ON pp.`producto_id` = p.`id` AND pp.`proveedor_id` = c.`proveedor_id`
    WHERE c.`id` = NEW.`cotizacion_id`
      AND p.`empresa_id` = sc.`empresa_id`
      AND p.`activo` = true
      AND pp.`activo` = true
      AND (
        NEW.`concepto_solicitud_id` IS NULL
        OR EXISTS (
          SELECT 1 FROM `conceptos_solicitud` cs
          WHERE cs.`id` = NEW.`concepto_solicitud_id`
            AND cs.`producto_id` = NEW.`producto_id`
            AND cs.`tipo_concepto` = 'producto'
        )
      )
  ) THEN
    SIGNAL SQLSTATE '45000'
      SET MESSAGE_TEXT = 'El proveedor no ofrece este producto para la empresa de la solicitud';
  END IF;

  IF NEW.`tipo_concepto` = 'servicio' AND NOT EXISTS (
    SELECT 1
    FROM `cotizaciones` c
    JOIN `solicitudes_compra` sc ON sc.`id` = c.`solicitud_id`
    JOIN `servicios` s ON s.`id` = NEW.`servicio_id`
    JOIN `proveedor_servicios` ps
      ON ps.`servicio_id` = s.`id` AND ps.`proveedor_id` = c.`proveedor_id`
    WHERE c.`id` = NEW.`cotizacion_id`
      AND s.`empresa_id` = sc.`empresa_id`
      AND s.`activo` = true
      AND ps.`activo` = true
      AND (
        NEW.`concepto_solicitud_id` IS NULL
        OR EXISTS (
          SELECT 1 FROM `conceptos_solicitud` cs
          WHERE cs.`id` = NEW.`concepto_solicitud_id`
            AND cs.`servicio_id` = NEW.`servicio_id`
            AND cs.`tipo_concepto` = 'servicio'
        )
      )
  ) THEN
    SIGNAL SQLSTATE '45000'
      SET MESSAGE_TEXT = 'El proveedor no ofrece este servicio para la empresa de la solicitud';
  END IF;
END$$

CREATE TRIGGER `trg_concepto_orden_catalogo_bi`
BEFORE INSERT ON `conceptos_orden_compra`
FOR EACH ROW
BEGIN
  IF NOT EXISTS (
    SELECT 1
    FROM `ordenes_compra`
    WHERE `id` = NEW.`orden_compra_id`
      AND `estado` = 'borrador'
      AND `deleted_at` IS NULL
  ) THEN
    SIGNAL SQLSTATE '45000'
      SET MESSAGE_TEXT = 'Solo se pueden agregar conceptos a ordenes en borrador';
  END IF;

  IF NOT EXISTS (
    SELECT 1
    FROM `conceptos_cotizacion` cc
    WHERE cc.`id` = NEW.`concepto_cotizacion_id`
      AND cc.`cotizacion_id` = NEW.`cotizacion_id`
      AND cc.`tipo_concepto` = NEW.`tipo_concepto`
      AND COALESCE(cc.`producto_id`, 0) = COALESCE(NEW.`producto_id`, 0)
      AND COALESCE(cc.`servicio_id`, 0) = COALESCE(NEW.`servicio_id`, 0)
      AND cc.`precio_unitario` = NEW.`precio_unitario`
      AND cc.`cantidad` > 0
      AND NEW.`cantidad` > 0
      AND NEW.`cantidad` <= cc.`cantidad`
  ) THEN
    SIGNAL SQLSTATE '45000'
      SET MESSAGE_TEXT = 'El concepto de orden debe conservar el catalogo y precio, y no exceder la cantidad cotizada';
  END IF;

  SET NEW.`impuestos` = COALESCE((
    SELECT SUM(CASE ci.`tipo_factor`
      WHEN 'tasa' THEN ROUND(
        ROUND(ci.`base` * NEW.`cantidad` / cc.`cantidad`, 4) * ci.`tasa_cuota` / 100, 4
      )
      WHEN 'cuota' THEN ROUND(
        ROUND(ci.`base` * NEW.`cantidad` / cc.`cantidad`, 4) * ci.`tasa_cuota`, 4
      )
      ELSE 0
    END)
    FROM `conceptos_cotizacion_impuestos` ci
    JOIN `conceptos_cotizacion` cc ON cc.`id` = ci.`concepto_cotizacion_id`
    WHERE cc.`id` = NEW.`concepto_cotizacion_id`
      AND cc.`cotizacion_id` = NEW.`cotizacion_id`
      AND ci.`tipo_impuesto` = 'traslado'
  ), 0);
  SET NEW.`retenciones` = COALESCE((
    SELECT SUM(CASE ci.`tipo_factor`
      WHEN 'tasa' THEN ROUND(
        ROUND(ci.`base` * NEW.`cantidad` / cc.`cantidad`, 4) * ci.`tasa_cuota` / 100, 4
      )
      WHEN 'cuota' THEN ROUND(
        ROUND(ci.`base` * NEW.`cantidad` / cc.`cantidad`, 4) * ci.`tasa_cuota`, 4
      )
      ELSE 0
    END)
    FROM `conceptos_cotizacion_impuestos` ci
    JOIN `conceptos_cotizacion` cc ON cc.`id` = ci.`concepto_cotizacion_id`
    WHERE cc.`id` = NEW.`concepto_cotizacion_id`
      AND cc.`cotizacion_id` = NEW.`cotizacion_id`
      AND ci.`tipo_impuesto` = 'retencion'
  ), 0);
  SET NEW.`total` = ROUND(
    NEW.`cantidad` * NEW.`precio_unitario` + NEW.`impuestos` - NEW.`retenciones`, 4
  );
END$$

CREATE TRIGGER `trg_concepto_orden_catalogo_bu`
BEFORE UPDATE ON `conceptos_orden_compra`
FOR EACH ROW
BEGIN
  IF NEW.`orden_compra_id` <> OLD.`orden_compra_id` THEN
    SIGNAL SQLSTATE '45000'
      SET MESSAGE_TEXT = 'No se puede mover un concepto entre ordenes';
  END IF;

  IF NOT EXISTS (
    SELECT 1
    FROM `ordenes_compra`
    WHERE `id` = NEW.`orden_compra_id`
      AND `estado` = 'borrador'
      AND `deleted_at` IS NULL
  ) THEN
    SIGNAL SQLSTATE '45000'
      SET MESSAGE_TEXT = 'Solo se pueden modificar conceptos de ordenes en borrador';
  END IF;

  IF NOT EXISTS (
    SELECT 1
    FROM `conceptos_cotizacion` cc
    WHERE cc.`id` = NEW.`concepto_cotizacion_id`
      AND cc.`cotizacion_id` = NEW.`cotizacion_id`
      AND cc.`tipo_concepto` = NEW.`tipo_concepto`
      AND COALESCE(cc.`producto_id`, 0) = COALESCE(NEW.`producto_id`, 0)
      AND COALESCE(cc.`servicio_id`, 0) = COALESCE(NEW.`servicio_id`, 0)
      AND cc.`precio_unitario` = NEW.`precio_unitario`
      AND cc.`cantidad` > 0
      AND NEW.`cantidad` > 0
      AND NEW.`cantidad` <= cc.`cantidad`
  ) THEN
    SIGNAL SQLSTATE '45000'
      SET MESSAGE_TEXT = 'El concepto de orden debe conservar el catalogo y precio, y no exceder la cantidad cotizada';
  END IF;

  SET NEW.`impuestos` = COALESCE((
    SELECT SUM(CASE ci.`tipo_factor`
      WHEN 'tasa' THEN ROUND(
        ROUND(ci.`base` * NEW.`cantidad` / cc.`cantidad`, 4) * ci.`tasa_cuota` / 100, 4
      )
      WHEN 'cuota' THEN ROUND(
        ROUND(ci.`base` * NEW.`cantidad` / cc.`cantidad`, 4) * ci.`tasa_cuota`, 4
      )
      ELSE 0
    END)
    FROM `conceptos_cotizacion_impuestos` ci
    JOIN `conceptos_cotizacion` cc ON cc.`id` = ci.`concepto_cotizacion_id`
    WHERE cc.`id` = NEW.`concepto_cotizacion_id`
      AND cc.`cotizacion_id` = NEW.`cotizacion_id`
      AND ci.`tipo_impuesto` = 'traslado'
  ), 0);
  SET NEW.`retenciones` = COALESCE((
    SELECT SUM(CASE ci.`tipo_factor`
      WHEN 'tasa' THEN ROUND(
        ROUND(ci.`base` * NEW.`cantidad` / cc.`cantidad`, 4) * ci.`tasa_cuota` / 100, 4
      )
      WHEN 'cuota' THEN ROUND(
        ROUND(ci.`base` * NEW.`cantidad` / cc.`cantidad`, 4) * ci.`tasa_cuota`, 4
      )
      ELSE 0
    END)
    FROM `conceptos_cotizacion_impuestos` ci
    JOIN `conceptos_cotizacion` cc ON cc.`id` = ci.`concepto_cotizacion_id`
    WHERE cc.`id` = NEW.`concepto_cotizacion_id`
      AND cc.`cotizacion_id` = NEW.`cotizacion_id`
      AND ci.`tipo_impuesto` = 'retencion'
  ), 0);
  SET NEW.`total` = ROUND(
    NEW.`cantidad` * NEW.`precio_unitario` + NEW.`impuestos` - NEW.`retenciones`, 4
  );
END$$

CREATE TRIGGER `trg_concepto_orden_catalogo_bd`
BEFORE DELETE ON `conceptos_orden_compra`
FOR EACH ROW
BEGIN
  IF NOT EXISTS (
    SELECT 1
    FROM `ordenes_compra`
    WHERE `id` = OLD.`orden_compra_id`
      AND `estado` = 'borrador'
      AND `deleted_at` IS NULL
  ) THEN
    SIGNAL SQLSTATE '45000'
      SET MESSAGE_TEXT = 'Solo se pueden eliminar conceptos de ordenes en borrador';
  END IF;
END$$

DELIMITER ;

DELIMITER $$

CREATE TRIGGER `trg_distribucion_centro_bi`
BEFORE INSERT ON `distribuciones_centro_costo`
FOR EACH ROW
BEGIN
  IF NOT EXISTS (
    SELECT 1
    FROM `conceptos_solicitud` cs
    JOIN `solicitudes_compra` sc ON sc.`id` = cs.`solicitud_id`
    WHERE cs.`id` = NEW.`concepto_solicitud_id`
      AND sc.`estado` = 'pendiente_revision'
  ) THEN
    SIGNAL SQLSTATE '45000'
      SET MESSAGE_TEXT = 'La distribucion solo puede cambiarse mientras la solicitud esta pendiente';
  END IF;

  IF NOT EXISTS (
    SELECT 1
    FROM `conceptos_solicitud` cs
    JOIN `solicitudes_compra` sc ON sc.`id` = cs.`solicitud_id`
    JOIN `centros_costos` cc ON cc.`id` = NEW.`centro_costo_id`
    WHERE cs.`id` = NEW.`concepto_solicitud_id`
      AND cc.`empresa_id` = sc.`empresa_id`
      AND cc.`activo` = true
  ) THEN
    SIGNAL SQLSTATE '45000'
      SET MESSAGE_TEXT = 'El centro de costo no pertenece a la empresa de la solicitud';
  END IF;
END$$

CREATE TRIGGER `trg_distribucion_centro_bu`
BEFORE UPDATE ON `distribuciones_centro_costo`
FOR EACH ROW
BEGIN
  IF NOT EXISTS (
    SELECT 1
    FROM `conceptos_solicitud` cs
    JOIN `solicitudes_compra` sc ON sc.`id` = cs.`solicitud_id`
    WHERE cs.`id` = NEW.`concepto_solicitud_id`
      AND sc.`estado` = 'pendiente_revision'
  ) THEN
    SIGNAL SQLSTATE '45000'
      SET MESSAGE_TEXT = 'La distribucion solo puede cambiarse mientras la solicitud esta pendiente';
  END IF;

  IF NOT EXISTS (
    SELECT 1
    FROM `conceptos_solicitud` cs
    JOIN `solicitudes_compra` sc ON sc.`id` = cs.`solicitud_id`
    JOIN `centros_costos` cc ON cc.`id` = NEW.`centro_costo_id`
    WHERE cs.`id` = NEW.`concepto_solicitud_id`
      AND cc.`empresa_id` = sc.`empresa_id`
      AND cc.`activo` = true
  ) THEN
    SIGNAL SQLSTATE '45000'
      SET MESSAGE_TEXT = 'El centro de costo no pertenece a la empresa de la solicitud';
  END IF;
END$$

CREATE TRIGGER `trg_distribucion_centro_bd`
BEFORE DELETE ON `distribuciones_centro_costo`
FOR EACH ROW
BEGIN
  IF NOT EXISTS (
    SELECT 1
    FROM `conceptos_solicitud` cs
    JOIN `solicitudes_compra` sc ON sc.`id` = cs.`solicitud_id`
    WHERE cs.`id` = OLD.`concepto_solicitud_id`
      AND sc.`estado` = 'pendiente_revision'
  ) THEN
    SIGNAL SQLSTATE '45000'
      SET MESSAGE_TEXT = 'La distribucion solo puede cambiarse mientras la solicitud esta pendiente';
  END IF;
END$$

CREATE TRIGGER `trg_concepto_catalogo_bi`
BEFORE INSERT ON `conceptos_solicitud`
FOR EACH ROW
BEGIN
  IF NOT EXISTS (
    SELECT 1
    FROM `solicitudes_compra`
    WHERE `id` = NEW.`solicitud_id`
      AND `estado` = 'pendiente_revision'
      AND `deleted_at` IS NULL
  ) THEN
    SIGNAL SQLSTATE '45000'
      SET MESSAGE_TEXT = 'Solo se pueden agregar conceptos a solicitudes pendientes';
  END IF;

  IF NEW.`tipo_concepto` = 'producto' AND NEW.`producto_id` IS NULL THEN
    SIGNAL SQLSTATE '45000'
      SET MESSAGE_TEXT = 'Un concepto de producto requiere producto_id';
  END IF;

  IF NEW.`tipo_concepto` = 'servicio' AND NEW.`servicio_id` IS NULL THEN
    SIGNAL SQLSTATE '45000'
      SET MESSAGE_TEXT = 'Un concepto de servicio requiere servicio_id';
  END IF;

  IF NEW.`producto_id` IS NOT NULL AND NOT EXISTS (
    SELECT 1
    FROM `productos` p
    JOIN `solicitudes_compra` sc ON sc.`empresa_id` = p.`empresa_id`
    WHERE sc.`id` = NEW.`solicitud_id`
      AND p.`id` = NEW.`producto_id`
      AND p.`activo` = true
  ) THEN
    SIGNAL SQLSTATE '45000'
      SET MESSAGE_TEXT = 'El producto no esta activo o no pertenece a la empresa';
  END IF;

  IF NEW.`servicio_id` IS NOT NULL AND NOT EXISTS (
    SELECT 1
    FROM `servicios` s
    JOIN `solicitudes_compra` sc ON sc.`empresa_id` = s.`empresa_id`
    WHERE sc.`id` = NEW.`solicitud_id`
      AND s.`id` = NEW.`servicio_id`
      AND s.`activo` = true
  ) THEN
    SIGNAL SQLSTATE '45000'
      SET MESSAGE_TEXT = 'El servicio no esta activo o no pertenece a la empresa';
  END IF;

  IF NEW.`tipo_concepto` IS NULL THEN
    SIGNAL SQLSTATE '45000'
      SET MESSAGE_TEXT = 'El tipo de concepto es obligatorio';
  END IF;
END$$

CREATE TRIGGER `trg_concepto_catalogo_bu`
BEFORE UPDATE ON `conceptos_solicitud`
FOR EACH ROW
BEGIN
  IF NOT EXISTS (
    SELECT 1
    FROM `solicitudes_compra`
    WHERE `id` = NEW.`solicitud_id`
      AND `estado` = 'pendiente_revision'
      AND `deleted_at` IS NULL
  ) THEN
    SIGNAL SQLSTATE '45000'
      SET MESSAGE_TEXT = 'Solo se pueden modificar conceptos de solicitudes pendientes';
  END IF;

  IF NEW.`tipo_concepto` = 'producto' AND NEW.`producto_id` IS NULL THEN
    SIGNAL SQLSTATE '45000'
      SET MESSAGE_TEXT = 'Un concepto de producto requiere producto_id';
  END IF;

  IF NEW.`tipo_concepto` = 'servicio' AND NEW.`servicio_id` IS NULL THEN
    SIGNAL SQLSTATE '45000'
      SET MESSAGE_TEXT = 'Un concepto de servicio requiere servicio_id';
  END IF;

  IF NEW.`producto_id` IS NOT NULL AND NOT EXISTS (
    SELECT 1
    FROM `productos` p
    JOIN `solicitudes_compra` sc ON sc.`empresa_id` = p.`empresa_id`
    WHERE sc.`id` = NEW.`solicitud_id`
      AND p.`id` = NEW.`producto_id`
      AND p.`activo` = true
  ) THEN
    SIGNAL SQLSTATE '45000'
      SET MESSAGE_TEXT = 'El producto no esta activo o no pertenece a la empresa';
  END IF;

  IF NEW.`servicio_id` IS NOT NULL AND NOT EXISTS (
    SELECT 1
    FROM `servicios` s
    JOIN `solicitudes_compra` sc ON sc.`empresa_id` = s.`empresa_id`
    WHERE sc.`id` = NEW.`solicitud_id`
      AND s.`id` = NEW.`servicio_id`
      AND s.`activo` = true
  ) THEN
    SIGNAL SQLSTATE '45000'
      SET MESSAGE_TEXT = 'El servicio no esta activo o no pertenece a la empresa';
  END IF;

  IF NEW.`tipo_concepto` IS NULL THEN
    SIGNAL SQLSTATE '45000'
      SET MESSAGE_TEXT = 'El tipo de concepto es obligatorio';
  END IF;
END$$

CREATE TRIGGER `trg_concepto_catalogo_bd`
BEFORE DELETE ON `conceptos_solicitud`
FOR EACH ROW
BEGIN
  IF NOT EXISTS (
    SELECT 1
    FROM `solicitudes_compra`
    WHERE `id` = OLD.`solicitud_id`
      AND `estado` = 'pendiente_revision'
      AND `deleted_at` IS NULL
  ) THEN
    SIGNAL SQLSTATE '45000'
      SET MESSAGE_TEXT = 'Solo se pueden eliminar conceptos de solicitudes pendientes';
  END IF;
END$$

CREATE TRIGGER `trg_solicitud_aprobacion_bu`
BEFORE UPDATE ON `solicitudes_compra`
FOR EACH ROW
BEGIN
  IF NEW.`estado` <> OLD.`estado` AND NEW.`deleted_at` IS NOT NULL THEN
    SIGNAL SQLSTATE '45000'
      SET MESSAGE_TEXT = 'No se puede cambiar el estado de una solicitud eliminada';
  END IF;

  IF OLD.`estado` <> 'pendiente_revision'
    AND (
      NEW.`empresa_id` <> OLD.`empresa_id`
      OR NEW.`centro_costo_id` <> OLD.`centro_costo_id`
      OR NEW.`fecha_solicitud` <> OLD.`fecha_solicitud`
      OR NOT (NEW.`fecha_requerida` <=> OLD.`fecha_requerida`)
      OR NEW.`solicitante_id` <> OLD.`solicitante_id`
      OR NOT (NEW.`deleted_at` <=> OLD.`deleted_at`)
    ) THEN
    SIGNAL SQLSTATE '45000'
      SET MESSAGE_TEXT = 'No se pueden cambiar los datos base de una solicitud aprobada';
  END IF;

  IF NEW.`estado` <> OLD.`estado` AND NOT (
    (OLD.`estado` = 'pendiente_revision' AND NEW.`estado` IN ('aprobada', 'rechazada'))
    OR (OLD.`estado` = 'aprobada' AND NEW.`estado` = 'en_cotizacion')
    OR (OLD.`estado` = 'en_cotizacion' AND NEW.`estado` = 'proveedor_seleccionado')
    OR (OLD.`estado` = 'proveedor_seleccionado' AND NEW.`estado` = 'orden_generada')
    OR (OLD.`estado` = 'orden_generada' AND NEW.`estado` = 'enviada_proveedor')
    OR (OLD.`estado` = 'enviada_proveedor' AND NEW.`estado` = 'completada')
  ) THEN
    SIGNAL SQLSTATE '45000'
      SET MESSAGE_TEXT = 'Transicion de estado de solicitud no permitida';
  END IF;

  IF NEW.`estado` = 'aprobada' AND OLD.`estado` <> 'aprobada' THEN
    IF NEW.`autorizado_por` IS NULL THEN
      SIGNAL SQLSTATE '45000'
        SET MESSAGE_TEXT = 'La aprobacion requiere un usuario autorizador';
    END IF;

    IF NOT EXISTS (
      SELECT 1
      FROM `solicitud_aprobaciones`
      WHERE `solicitud_id` = NEW.`id`
    ) OR EXISTS (
      SELECT 1
      FROM `solicitud_aprobaciones`
      WHERE `solicitud_id` = NEW.`id`
        AND `estado` <> 'aprobada'
    ) THEN
      SIGNAL SQLSTATE '45000'
        SET MESSAGE_TEXT = 'Todas las aprobaciones configuradas deben estar aprobadas';
    END IF;

    IF NOT EXISTS (
      SELECT 1
      FROM `conceptos_solicitud`
      WHERE `solicitud_id` = NEW.`id` AND `deleted_at` IS NULL
    ) THEN
      SIGNAL SQLSTATE '45000'
        SET MESSAGE_TEXT = 'La solicitud debe contener al menos un concepto';
    END IF;

    IF EXISTS (
      SELECT 1
      FROM `conceptos_solicitud` cs
      WHERE cs.`solicitud_id` = NEW.`id`
        AND cs.`deleted_at` IS NULL
        AND cs.`precio_estimado` IS NULL
    ) THEN
      SIGNAL SQLSTATE '45000'
        SET MESSAGE_TEXT = 'Todos los conceptos requieren precio estimado para validar presupuesto';
    END IF;

    IF EXISTS (
      SELECT 1
      FROM `conceptos_solicitud` cs
      WHERE cs.`solicitud_id` = NEW.`id`
        AND cs.`deleted_at` IS NULL
        AND (
          SELECT COALESCE(SUM(dc.`porcentaje`), 0)
          FROM `distribuciones_centro_costo` dc
          WHERE dc.`concepto_solicitud_id` = cs.`id`
        ) <> 100
    ) THEN
      SIGNAL SQLSTATE '45000'
        SET MESSAGE_TEXT = 'La distribucion de los conceptos debe sumar 100 porciento';
    END IF;

    IF EXISTS (
      SELECT 1
      FROM `conceptos_solicitud` cs
      JOIN `distribuciones_centro_costo` dc
        ON dc.`concepto_solicitud_id` = cs.`id`
      JOIN `solicitudes_compra` sc ON sc.`id` = cs.`solicitud_id`
      WHERE cs.`solicitud_id` = NEW.`id`
        AND cs.`deleted_at` IS NULL
        AND COALESCE((
          SELECT p.`id`
          FROM `presupuestos_centro_costo` p
          WHERE p.`empresa_id` = sc.`empresa_id`
            AND p.`centro_costo_id` = dc.`centro_costo_id`
            AND p.`anio` = YEAR(COALESCE(sc.`fecha_requerida`, sc.`fecha_solicitud`))
            AND p.`mes` = MONTH(COALESCE(sc.`fecha_requerida`, sc.`fecha_solicitud`))
            AND p.`activo` = true
          LIMIT 1
        ), (
          SELECT p.`id`
          FROM `presupuestos_centro_costo` p
          WHERE p.`empresa_id` = sc.`empresa_id`
            AND p.`centro_costo_id` = dc.`centro_costo_id`
            AND p.`anio` = YEAR(COALESCE(sc.`fecha_requerida`, sc.`fecha_solicitud`))
            AND p.`mes` = 0
            AND p.`activo` = true
          LIMIT 1
        )) IS NULL
    ) THEN
      SIGNAL SQLSTATE '45000'
        SET MESSAGE_TEXT = 'Falta presupuesto mensual o anual para uno de los centros de costo';
    END IF;
  END IF;

  IF NEW.`estado` = 'rechazada' AND OLD.`estado` <> 'rechazada'
    AND NOT EXISTS (
      SELECT 1
      FROM `solicitud_aprobaciones`
      WHERE `solicitud_id` = NEW.`id`
        AND `estado` = 'rechazada'
    ) THEN
    SIGNAL SQLSTATE '45000'
      SET MESSAGE_TEXT = 'La solicitud solo puede rechazarse mediante una decision de aprobacion';
  END IF;
END$$

CREATE TRIGGER `trg_solicitud_estado_bi`
BEFORE INSERT ON `solicitudes_compra`
FOR EACH ROW
BEGIN
  IF NEW.`estado` <> 'pendiente_revision' THEN
    SIGNAL SQLSTATE '45000'
      SET MESSAGE_TEXT = 'Una solicitud nueva debe iniciar pendiente de revision';
  END IF;

  IF NOT EXISTS (
    SELECT 1
    FROM `usuario_empresas` ue
    JOIN `usuarios` u ON u.`id` = ue.`usuario_id`
    WHERE ue.`usuario_id` = NEW.`solicitante_id`
      AND ue.`empresa_id` = NEW.`empresa_id`
      AND u.`activo` = true
  ) THEN
    SIGNAL SQLSTATE '45000'
      SET MESSAGE_TEXT = 'El solicitante debe ser un usuario activo de la empresa';
  END IF;

  IF NOT EXISTS (
    SELECT 1
    FROM `centros_costos`
    WHERE `id` = NEW.`centro_costo_id`
      AND `empresa_id` = NEW.`empresa_id`
      AND `activo` = true
  ) THEN
    SIGNAL SQLSTATE '45000'
      SET MESSAGE_TEXT = 'El centro de costo debe estar activo y pertenecer a la empresa';
  END IF;
END$$

CREATE TRIGGER `trg_solicitud_borrado_bd`
BEFORE DELETE ON `solicitudes_compra`
FOR EACH ROW
BEGIN
  IF OLD.`estado` <> 'pendiente_revision' OR EXISTS (
    SELECT 1
    FROM `movimientos_presupuesto`
    WHERE `entidad` = 'solicitud'
      AND `entidad_id` = OLD.`id`
  ) THEN
    SIGNAL SQLSTATE '45000'
      SET MESSAGE_TEXT = 'No se puede eliminar una solicitud que ya inicio su flujo';
  END IF;
END$$

CREATE TRIGGER `trg_solicitud_reservar_presupuesto_au`
AFTER UPDATE ON `solicitudes_compra`
FOR EACH ROW
BEGIN
  IF NEW.`estado` <> OLD.`estado` THEN
    INSERT INTO `historial_estados` (
      `entidad`, `entidad_id`, `estado_anterior`, `estado_nuevo`, `usuario_id`, `comentario`
    ) VALUES (
      'solicitud', NEW.`id`, OLD.`estado`, NEW.`estado`,
      COALESCE(NEW.`updated_by`, NEW.`autorizado_por`, NEW.`solicitante_id`),
      NEW.`motivo_rechazo`
    );
  END IF;

  IF NEW.`estado` = 'aprobada' AND OLD.`estado` <> 'aprobada' THEN
    INSERT INTO `movimientos_presupuesto` (
      `presupuesto_id`,
      `tipo`,
      `entidad`,
      `entidad_id`,
      `monto`,
      `usuario_id`,
      `comentario`
    )
    SELECT
      p.`id`,
      'reservado',
      'solicitud',
      NEW.`id`,
      ROUND(SUM(
        cs.`cantidad` * cs.`precio_estimado` * cs.`tipo_cambio_mxn_estimado`
        * dc.`porcentaje` / 100
      ), 2),
      NEW.`autorizado_por`,
      'Reserva automatica por aprobacion de solicitud'
    FROM `conceptos_solicitud` cs
    JOIN `distribuciones_centro_costo` dc
      ON dc.`concepto_solicitud_id` = cs.`id`
    JOIN `solicitudes_compra` sc ON sc.`id` = cs.`solicitud_id`
    JOIN `presupuestos_centro_costo` p
      ON p.`id` = COALESCE(
        (
          SELECT pm.`id`
          FROM `presupuestos_centro_costo` pm
          WHERE pm.`empresa_id` = sc.`empresa_id`
            AND pm.`centro_costo_id` = dc.`centro_costo_id`
            AND pm.`anio` = YEAR(COALESCE(sc.`fecha_requerida`, sc.`fecha_solicitud`))
            AND pm.`mes` = MONTH(COALESCE(sc.`fecha_requerida`, sc.`fecha_solicitud`))
            AND pm.`activo` = true
          LIMIT 1
        ),
        (
          SELECT pa.`id`
          FROM `presupuestos_centro_costo` pa
          WHERE pa.`empresa_id` = sc.`empresa_id`
            AND pa.`centro_costo_id` = dc.`centro_costo_id`
            AND pa.`anio` = YEAR(COALESCE(sc.`fecha_requerida`, sc.`fecha_solicitud`))
            AND pa.`mes` = 0
            AND pa.`activo` = true
          LIMIT 1
        )
      )
    WHERE cs.`solicitud_id` = NEW.`id`
      AND cs.`deleted_at` IS NULL
    GROUP BY p.`id`
    HAVING ROUND(SUM(
      cs.`cantidad` * cs.`precio_estimado` * cs.`tipo_cambio_mxn_estimado`
      * dc.`porcentaje` / 100
    ), 2) > 0;
  END IF;
END$$

CREATE TRIGGER `trg_solicitud_aprobacion_ai`
AFTER INSERT ON `solicitud_aprobaciones`
FOR EACH ROW
BEGIN
  IF NEW.`estado` <> 'pendiente' THEN
    SIGNAL SQLSTATE '45000'
      SET MESSAGE_TEXT = 'Una aprobacion debe iniciar pendiente';
  END IF;

  IF NOT EXISTS (
    SELECT 1
    FROM `solicitudes_compra`
    WHERE `id` = NEW.`solicitud_id`
      AND `estado` = 'pendiente_revision'
  ) THEN
    SIGNAL SQLSTATE '45000'
      SET MESSAGE_TEXT = 'Solo se pueden configurar aprobaciones para solicitudes pendientes';
  END IF;

  IF NOT EXISTS (
    SELECT 1
    FROM `solicitudes_compra` sc
    JOIN `usuario_empresas` ue
      ON ue.`empresa_id` = sc.`empresa_id`
      AND ue.`usuario_id` = NEW.`aprobador_id`
    JOIN `usuarios` u
      ON u.`id` = ue.`usuario_id`
      AND u.`activo` = true
    WHERE sc.`id` = NEW.`solicitud_id`
  ) THEN
    SIGNAL SQLSTATE '45000'
      SET MESSAGE_TEXT = 'El aprobador debe ser un usuario activo de la empresa de la solicitud';
  END IF;
END$$

CREATE TRIGGER `trg_solicitud_aprobacion_bu_decision`
BEFORE UPDATE ON `solicitud_aprobaciones`
FOR EACH ROW
BEGIN
  IF NOT EXISTS (
    SELECT 1
    FROM `solicitudes_compra`
    WHERE `id` = OLD.`solicitud_id`
      AND `estado` = 'pendiente_revision'
      AND `deleted_at` IS NULL
  ) THEN
    SIGNAL SQLSTATE '45000'
      SET MESSAGE_TEXT = 'Solo se pueden registrar decisiones mientras la solicitud esta pendiente';
  END IF;

  IF NEW.`solicitud_id` <> OLD.`solicitud_id`
    OR NEW.`nivel` <> OLD.`nivel`
    OR NEW.`aprobador_id` <> OLD.`aprobador_id` THEN
    SIGNAL SQLSTATE '45000'
      SET MESSAGE_TEXT = 'La solicitud, nivel y aprobador asignados son inmutables';
  END IF;

  IF OLD.`estado` <> 'pendiente' OR NEW.`estado` NOT IN ('aprobada', 'rechazada') THEN
    SIGNAL SQLSTATE '45000'
      SET MESSAGE_TEXT = 'La decision de aprobacion no permite esta transicion';
  END IF;

  IF NEW.`fecha_decision` IS NULL THEN
    SET NEW.`fecha_decision` = CURRENT_TIMESTAMP;
  END IF;

  IF NEW.`estado` = 'aprobada' AND EXISTS (
    SELECT 1
    FROM `solicitud_aprobaciones`
    WHERE `solicitud_id` = NEW.`solicitud_id`
      AND `nivel` < NEW.`nivel`
      AND `estado` <> 'aprobada'
  ) THEN
    SIGNAL SQLSTATE '45000'
      SET MESSAGE_TEXT = 'Primero deben aprobarse los niveles anteriores';
  END IF;

  IF NEW.`estado` = 'rechazada' AND (
    NEW.`comentario` IS NULL OR TRIM(NEW.`comentario`) = ''
  ) THEN
    SIGNAL SQLSTATE '45000'
      SET MESSAGE_TEXT = 'El rechazo requiere un comentario';
  END IF;
END$$

CREATE TRIGGER `trg_solicitud_aprobacion_au_decision`
AFTER UPDATE ON `solicitud_aprobaciones`
FOR EACH ROW
BEGIN
  INSERT INTO `historial_estados` (
    `entidad`, `entidad_id`, `estado_anterior`, `estado_nuevo`, `usuario_id`, `comentario`
  ) VALUES (
    'solicitud_aprobacion', NEW.`id`, OLD.`estado`, NEW.`estado`,
    NEW.`aprobador_id`, NEW.`comentario`
  );

  IF NEW.`estado` = 'rechazada' THEN
    UPDATE `solicitudes_compra`
    SET `estado` = 'rechazada',
        `autorizado_por` = NEW.`aprobador_id`,
        `fecha_autorizacion` = NEW.`fecha_decision`,
        `motivo_rechazo` = NEW.`comentario`
    WHERE `id` = NEW.`solicitud_id`
      AND `estado` = 'pendiente_revision';
  ELSEIF NEW.`estado` = 'aprobada' AND NOT EXISTS (
    SELECT 1
    FROM `solicitud_aprobaciones`
    WHERE `solicitud_id` = NEW.`solicitud_id`
      AND `estado` <> 'aprobada'
  ) THEN
    UPDATE `solicitudes_compra`
    SET `estado` = 'aprobada',
        `autorizado_por` = NEW.`aprobador_id`,
        `fecha_autorizacion` = NEW.`fecha_decision`
    WHERE `id` = NEW.`solicitud_id`
      AND `estado` = 'pendiente_revision';
  END IF;
END$$

CREATE TRIGGER `trg_movimiento_presupuesto_bi`
BEFORE INSERT ON `movimientos_presupuesto`
FOR EACH ROW
BEGIN
  DECLARE v_actualizados INT DEFAULT 0;

  IF NEW.`monto` <= 0 THEN
    SIGNAL SQLSTATE '45000'
      SET MESSAGE_TEXT = 'El monto del movimiento debe ser mayor que cero';
  END IF;

  IF NEW.`tipo` = 'reservado' THEN
    UPDATE `presupuestos_centro_costo`
    SET `monto_reservado` = `monto_reservado` + NEW.`monto`
    WHERE `id` = NEW.`presupuesto_id`
      AND `activo` = true
      AND `monto_asignado` - `monto_reservado` - `monto_comprometido` - `monto_real` >= NEW.`monto`;
    SET v_actualizados = ROW_COUNT();
    IF v_actualizados = 0 THEN
      SIGNAL SQLSTATE '45000'
        SET MESSAGE_TEXT = 'El movimiento excede el presupuesto disponible';
    END IF;
  ELSEIF NEW.`tipo` = 'liberacion_reserva' THEN
    UPDATE `presupuestos_centro_costo`
    SET `monto_reservado` = `monto_reservado` - NEW.`monto`
    WHERE `id` = NEW.`presupuesto_id`
      AND `monto_reservado` >= NEW.`monto`;
    SET v_actualizados = ROW_COUNT();
    IF v_actualizados = 0 THEN
      SIGNAL SQLSTATE '45000'
        SET MESSAGE_TEXT = 'La liberacion excede la reserva existente';
    END IF;
  ELSEIF NEW.`tipo` = 'reserva_a_compromiso' THEN
    UPDATE `presupuestos_centro_costo`
    SET
      `monto_reservado` = `monto_reservado` - NEW.`monto`,
      `monto_comprometido` = `monto_comprometido` + NEW.`monto`
    WHERE `id` = NEW.`presupuesto_id`
      AND `monto_reservado` >= NEW.`monto`;
    SET v_actualizados = ROW_COUNT();
    IF v_actualizados = 0 THEN
      SIGNAL SQLSTATE '45000'
        SET MESSAGE_TEXT = 'La conversion excede la reserva existente';
    END IF;
  ELSEIF NEW.`tipo` = 'comprometido' THEN
    UPDATE `presupuestos_centro_costo`
    SET `monto_comprometido` = `monto_comprometido` + NEW.`monto`
    WHERE `id` = NEW.`presupuesto_id`
      AND `activo` = true
      AND `monto_asignado` - `monto_reservado` - `monto_comprometido` - `monto_real` >= NEW.`monto`;
    SET v_actualizados = ROW_COUNT();
    IF v_actualizados = 0 THEN
      SIGNAL SQLSTATE '45000'
        SET MESSAGE_TEXT = 'El movimiento excede el presupuesto disponible';
    END IF;
  ELSEIF NEW.`tipo` = 'liberacion_compromiso' THEN
    UPDATE `presupuestos_centro_costo`
    SET `monto_comprometido` = `monto_comprometido` - NEW.`monto`
    WHERE `id` = NEW.`presupuesto_id`
      AND `monto_comprometido` >= NEW.`monto`;
    SET v_actualizados = ROW_COUNT();
    IF v_actualizados = 0 THEN
      SIGNAL SQLSTATE '45000'
        SET MESSAGE_TEXT = 'La liberacion excede el compromiso existente';
    END IF;
  ELSEIF NEW.`tipo` = 'comprometido_a_real' THEN
    UPDATE `presupuestos_centro_costo`
    SET
      `monto_comprometido` = GREATEST(`monto_comprometido` - NEW.`monto`, 0),
      `monto_real` = `monto_real` + NEW.`monto`
    WHERE `id` = NEW.`presupuesto_id`
      AND (
        `monto_comprometido` >= NEW.`monto`
        OR `monto_asignado` - `monto_reservado` - `monto_comprometido` - `monto_real`
          >= NEW.`monto` - `monto_comprometido`
      );
    SET v_actualizados = ROW_COUNT();
    IF v_actualizados = 0 THEN
      SIGNAL SQLSTATE '45000'
        SET MESSAGE_TEXT = 'El monto real excede el compromiso y el presupuesto disponible';
    END IF;
  END IF;
END$$

CREATE TRIGGER `trg_movimiento_presupuesto_bu`
BEFORE UPDATE ON `movimientos_presupuesto`
FOR EACH ROW
BEGIN
  SIGNAL SQLSTATE '45000'
    SET MESSAGE_TEXT = 'Los movimientos presupuestales son inmutables';
END$$

CREATE TRIGGER `trg_movimiento_presupuesto_bd`
BEFORE DELETE ON `movimientos_presupuesto`
FOR EACH ROW
BEGIN
  SIGNAL SQLSTATE '45000'
    SET MESSAGE_TEXT = 'Los movimientos presupuestales no se pueden eliminar';
END$$

DELIMITER ;

CREATE TABLE `solicitudes_inventario` (
  `id` int PRIMARY KEY AUTO_INCREMENT,
  `folio` varchar(30) NOT NULL,
  `empresa_id` int NOT NULL,
  `tipo` enum('consumo_interno', 'traspaso') NOT NULL,
  `almacen_origen_id` int NOT NULL,
  `almacen_destino_id` int,
  `centro_costo_id` int,
  `solicitante_id` int NOT NULL,
  `fecha_solicitud` datetime NOT NULL DEFAULT CURRENT_TIMESTAMP,
  `estado` enum(
    'pendiente_aprobacion',
    'aprobada',
    'rechazada',
    'en_transito',
    'completada',
    'completada_parcial',
    'cancelada'
  ) NOT NULL DEFAULT 'pendiente_aprobacion',
  `decidido_por` int,
  `fecha_decision` datetime,
  `motivo_rechazo` text,
  `despachado_por` int,
  `fecha_despacho` datetime,
  `recibido_por` int,
  `fecha_recepcion` datetime,
  `motivo_cancelacion` text,
  `comentario` text,
  `created_at` datetime DEFAULT CURRENT_TIMESTAMP,
  `updated_at` datetime DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
  `created_by` int NOT NULL,
  `updated_by` int,
  UNIQUE KEY `uq_solicitud_inventario_folio` (`empresa_id`, `folio`),
  KEY `idx_solicitud_inventario_estado` (`empresa_id`, `estado`),
  FOREIGN KEY (`empresa_id`) REFERENCES `empresas` (`id`),
  FOREIGN KEY (`almacen_origen_id`) REFERENCES `almacenes` (`id`),
  FOREIGN KEY (`almacen_destino_id`) REFERENCES `almacenes` (`id`),
  FOREIGN KEY (`centro_costo_id`) REFERENCES `centros_costos` (`id`),
  FOREIGN KEY (`solicitante_id`) REFERENCES `usuarios` (`id`),
  FOREIGN KEY (`decidido_por`) REFERENCES `usuarios` (`id`),
  FOREIGN KEY (`despachado_por`) REFERENCES `usuarios` (`id`),
  FOREIGN KEY (`recibido_por`) REFERENCES `usuarios` (`id`),
  FOREIGN KEY (`created_by`) REFERENCES `usuarios` (`id`),
  FOREIGN KEY (`updated_by`) REFERENCES `usuarios` (`id`),
  CHECK (
    (`tipo` = 'consumo_interno' AND `almacen_destino_id` IS NULL AND `centro_costo_id` IS NOT NULL)
    OR (
      `tipo` = 'traspaso'
      AND `almacen_destino_id` IS NOT NULL
      AND `almacen_destino_id` <> `almacen_origen_id`
      AND `centro_costo_id` IS NULL
    )
  )
);

CREATE TABLE `solicitudes_inventario_detalle` (
  `id` int PRIMARY KEY AUTO_INCREMENT,
  `solicitud_id` int NOT NULL,
  `producto_id` int NOT NULL,
  `cantidad_solicitada` decimal(14,2) NOT NULL,
  `descripcion` text,
  `created_at` datetime DEFAULT CURRENT_TIMESTAMP,
  `updated_at` datetime DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
  KEY `idx_solicitud_inventario_detalle_solicitud` (`solicitud_id`),
  FOREIGN KEY (`solicitud_id`) REFERENCES `solicitudes_inventario` (`id`) ON DELETE CASCADE,
  FOREIGN KEY (`producto_id`) REFERENCES `productos` (`id`),
  CHECK (`cantidad_solicitada` > 0)
);

CREATE TABLE `inventario_existencias` (
  `almacen_id` int NOT NULL,
  `producto_id` int NOT NULL,
  `cantidad_existente` decimal(14,2) NOT NULL DEFAULT 0,
  `updated_at` datetime DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
  PRIMARY KEY (`almacen_id`, `producto_id`),
  FOREIGN KEY (`almacen_id`) REFERENCES `almacenes` (`id`),
  FOREIGN KEY (`producto_id`) REFERENCES `productos` (`id`),
  CHECK (`cantidad_existente` >= 0)
);

CREATE TABLE `movimientos_inventario` (
  `id` int PRIMARY KEY AUTO_INCREMENT,
  `almacen_id` int NOT NULL,
  `producto_id` int NOT NULL,
  `tipo` enum(
    'entrada',
    'salida',
    'ajuste_positivo',
    'ajuste_negativo',
    'devolucion_proveedor'
  ) NOT NULL,
  `cantidad` decimal(14,2) NOT NULL,
  `costo_unitario_mxn` decimal(14,4),
  `concepto_recepcion_id` int,
  `solicitud_inventario_detalle_id` int,
  `etapa_solicitud` enum('surtido', 'recepcion_traspaso'),
  `usuario_id` int NOT NULL,
  `comentario` text,
  `created_at` datetime DEFAULT CURRENT_TIMESTAMP,
  UNIQUE KEY `uq_movimiento_inventario_recepcion` (`concepto_recepcion_id`),
  UNIQUE KEY `uq_movimiento_inventario_solicitud_etapa` (`solicitud_inventario_detalle_id`, `etapa_solicitud`),
  FOREIGN KEY (`almacen_id`) REFERENCES `almacenes` (`id`),
  FOREIGN KEY (`producto_id`) REFERENCES `productos` (`id`),
  FOREIGN KEY (`concepto_recepcion_id`) REFERENCES `conceptos_recepcion` (`id`),
  FOREIGN KEY (`solicitud_inventario_detalle_id`) REFERENCES `solicitudes_inventario_detalle` (`id`),
  FOREIGN KEY (`usuario_id`) REFERENCES `usuarios` (`id`),
  CHECK (`cantidad` > 0),
  CHECK (`costo_unitario_mxn` IS NULL OR `costo_unitario_mxn` >= 0),
  CHECK (
    `tipo` = 'entrada' OR `concepto_recepcion_id` IS NULL
  ),
  CHECK (
    (`solicitud_inventario_detalle_id` IS NULL AND `etapa_solicitud` IS NULL)
    OR (`solicitud_inventario_detalle_id` IS NOT NULL AND `etapa_solicitud` IS NOT NULL)
  ),
  CHECK (
    `concepto_recepcion_id` IS NULL OR `solicitud_inventario_detalle_id` IS NULL
  )
);

CREATE TABLE `facturas_proveedor` (
  `id` int PRIMARY KEY AUTO_INCREMENT,
  `empresa_id` int NOT NULL,
  `proveedor_id` int NOT NULL,
  `orden_compra_id` int NOT NULL,
  `condicion_pago_id` int,
  `serie` varchar(30) NOT NULL DEFAULT '',
  `folio` varchar(50) NOT NULL,
  `uuid_cfdi` char(36),
  `fecha_emision` date NOT NULL,
  `fecha_vencimiento` date NOT NULL,
  `moneda` char(3) NOT NULL,
  `tipo_cambio_mxn` decimal(18,8) NOT NULL,
  `subtotal` decimal(14,4) NOT NULL DEFAULT 0,
  `impuestos` decimal(14,4) NOT NULL DEFAULT 0,
  `retenciones` decimal(14,4) NOT NULL DEFAULT 0,
  `total` decimal(14,4) NOT NULL DEFAULT 0,
  `estado` enum(
    'borrador',
    'pendiente_revision',
    'aprobada',
    'rechazada',
    'cancelada'
  ) NOT NULL DEFAULT 'borrador',
  `fecha_revision` datetime,
  `revisado_por` int,
  `motivo_rechazo` text,
  `created_at` datetime DEFAULT CURRENT_TIMESTAMP,
  `updated_at` datetime DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
  `created_by` int NOT NULL,
  `updated_by` int,
  UNIQUE KEY `uq_factura_proveedor_folio` (`empresa_id`, `proveedor_id`, `serie`, `folio`),
  UNIQUE KEY `uq_factura_uuid_cfdi` (`uuid_cfdi`),
  KEY `idx_factura_orden_estado` (`orden_compra_id`, `estado`),
  FOREIGN KEY (`empresa_id`) REFERENCES `empresas` (`id`),
  FOREIGN KEY (`proveedor_id`) REFERENCES `proveedores` (`id`),
  FOREIGN KEY (`orden_compra_id`) REFERENCES `ordenes_compra` (`id`),
  FOREIGN KEY (`condicion_pago_id`) REFERENCES `condiciones_pago` (`id`),
  FOREIGN KEY (`moneda`) REFERENCES `monedas` (`codigo`),
  FOREIGN KEY (`revisado_por`) REFERENCES `usuarios` (`id`),
  FOREIGN KEY (`created_by`) REFERENCES `usuarios` (`id`),
  FOREIGN KEY (`updated_by`) REFERENCES `usuarios` (`id`),
  CHECK (`fecha_vencimiento` >= `fecha_emision`),
  CHECK (`subtotal` >= 0),
  CHECK (`impuestos` >= 0),
  CHECK (`retenciones` >= 0),
  CHECK (`total` >= 0),
  CHECK (`total` = `subtotal` + `impuestos` - `retenciones`),
  CHECK (`tipo_cambio_mxn` > 0),
  CHECK (`moneda` <> 'MXN' OR `tipo_cambio_mxn` = 1)
);

CREATE TABLE `conceptos_factura` (
  `id` int PRIMARY KEY AUTO_INCREMENT,
  `factura_id` int NOT NULL,
  `concepto_orden_id` int NOT NULL,
  `descripcion` text NOT NULL,
  `cantidad` decimal(12,2) NOT NULL,
  `precio_unitario` decimal(14,4) NOT NULL,
  `impuestos` decimal(14,4) NOT NULL DEFAULT 0,
  `retenciones` decimal(14,4) NOT NULL DEFAULT 0,
  `total` decimal(14,4) NOT NULL,
  `created_at` datetime DEFAULT CURRENT_TIMESTAMP,
  `updated_at` datetime DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
  KEY `idx_concepto_factura_orden` (`concepto_orden_id`),
  FOREIGN KEY (`factura_id`) REFERENCES `facturas_proveedor` (`id`) ON DELETE CASCADE,
  FOREIGN KEY (`concepto_orden_id`) REFERENCES `conceptos_orden_compra` (`id`),
  CHECK (`cantidad` > 0),
  CHECK (`precio_unitario` >= 0),
  CHECK (`impuestos` >= 0),
  CHECK (`retenciones` >= 0),
  CHECK (`total` >= 0),
  CHECK (`total` = ROUND((`cantidad` * `precio_unitario`) + `impuestos` - `retenciones`, 4))
);

CREATE TABLE `conceptos_factura_impuestos` (
  `id` int PRIMARY KEY AUTO_INCREMENT,
  `concepto_factura_id` int NOT NULL,
  `concepto_orden_impuesto_id` int,
  `codigo_impuesto` varchar(10) NOT NULL,
  `tipo_impuesto` enum('traslado', 'retencion') NOT NULL,
  `tipo_factor` enum('tasa', 'cuota', 'exento') NOT NULL,
  `tasa_cuota` decimal(18,8),
  `base` decimal(14,4) NOT NULL,
  `importe` decimal(14,4) NOT NULL,
  `created_at` datetime DEFAULT CURRENT_TIMESTAMP,
  `updated_at` datetime DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
  UNIQUE KEY `uq_impuesto_factura_concepto` (`concepto_factura_id`, `concepto_orden_impuesto_id`),
  UNIQUE KEY `uq_impuesto_factura_codigo` (`concepto_factura_id`, `codigo_impuesto`, `tipo_impuesto`, `tipo_factor`),
  FOREIGN KEY (`concepto_factura_id`) REFERENCES `conceptos_factura` (`id`) ON DELETE CASCADE,
  FOREIGN KEY (`concepto_orden_impuesto_id`) REFERENCES `conceptos_orden_impuestos` (`id`),
  CHECK (CHAR_LENGTH(TRIM(`codigo_impuesto`)) > 0),
  CHECK (`base` >= 0),
  CHECK (`importe` >= 0),
  CHECK (
    (`tipo_factor` = 'tasa' AND `tasa_cuota` IS NOT NULL AND `tasa_cuota` >= 0
      AND `importe` = ROUND(`base` * `tasa_cuota` / 100, 4))
    OR (`tipo_factor` = 'cuota' AND `tasa_cuota` IS NOT NULL AND `tasa_cuota` >= 0
      AND `importe` = ROUND(`base` * `tasa_cuota`, 4))
    OR (`tipo_factor` = 'exento' AND `tasa_cuota` IS NULL AND `importe` = 0)
  )
);

CREATE TABLE `factura_documentos` (
  `factura_id` int NOT NULL,
  `documento_id` int NOT NULL,
  `tipo` enum('xml', 'pdf', 'otro') NOT NULL,
  PRIMARY KEY (`factura_id`, `documento_id`),
  FOREIGN KEY (`factura_id`) REFERENCES `facturas_proveedor` (`id`) ON DELETE CASCADE,
  FOREIGN KEY (`documento_id`) REFERENCES `documentos` (`id`) ON DELETE CASCADE
);

CREATE TABLE `pagos` (
  `id` int PRIMARY KEY AUTO_INCREMENT,
  `empresa_id` int NOT NULL,
  `proveedor_id` int NOT NULL,
  `folio` varchar(40) NOT NULL,
  `fecha_pago` datetime NOT NULL,
  `monto` decimal(14,4) NOT NULL,
  `moneda` char(3) NOT NULL,
  `tipo_cambio_mxn` decimal(18,8) NOT NULL,
  `metodo` enum('transferencia', 'cheque', 'efectivo', 'tarjeta', 'otro') NOT NULL,
  `referencia_bancaria` varchar(100),
  `estado` enum('borrador', 'procesado', 'cancelado') NOT NULL DEFAULT 'borrador',
  `fecha_procesado` datetime,
  `procesado_por` int,
  `fecha_cancelado` datetime,
  `cancelado_por` int,
  `motivo_cancelacion` text,
  `created_at` datetime DEFAULT CURRENT_TIMESTAMP,
  `updated_at` datetime DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
  `created_by` int NOT NULL,
  UNIQUE KEY `uq_pago_empresa_folio` (`empresa_id`, `folio`),
  FOREIGN KEY (`empresa_id`) REFERENCES `empresas` (`id`),
  FOREIGN KEY (`proveedor_id`) REFERENCES `proveedores` (`id`),
  FOREIGN KEY (`moneda`) REFERENCES `monedas` (`codigo`),
  FOREIGN KEY (`procesado_por`) REFERENCES `usuarios` (`id`),
  FOREIGN KEY (`cancelado_por`) REFERENCES `usuarios` (`id`),
  FOREIGN KEY (`created_by`) REFERENCES `usuarios` (`id`),
  CHECK (`monto` > 0),
  CHECK (`tipo_cambio_mxn` > 0),
  CHECK (`moneda` <> 'MXN' OR `tipo_cambio_mxn` = 1)
);

CREATE TABLE `aplicaciones_pago` (
  `id` int PRIMARY KEY AUTO_INCREMENT,
  `pago_id` int NOT NULL,
  `factura_id` int NOT NULL,
  `monto_aplicado` decimal(14,4) NOT NULL,
  `created_at` datetime DEFAULT CURRENT_TIMESTAMP,
  `created_by` int,
  UNIQUE KEY `uq_aplicacion_pago_factura` (`pago_id`, `factura_id`),
  KEY `idx_aplicacion_factura` (`factura_id`),
  FOREIGN KEY (`pago_id`) REFERENCES `pagos` (`id`) ON DELETE CASCADE,
  FOREIGN KEY (`factura_id`) REFERENCES `facturas_proveedor` (`id`),
  FOREIGN KEY (`created_by`) REFERENCES `usuarios` (`id`),
  CHECK (`monto_aplicado` > 0)
);

CREATE TABLE `pago_documentos` (
  `pago_id` int NOT NULL,
  `documento_id` int NOT NULL,
  PRIMARY KEY (`pago_id`, `documento_id`),
  FOREIGN KEY (`pago_id`) REFERENCES `pagos` (`id`) ON DELETE CASCADE,
  FOREIGN KEY (`documento_id`) REFERENCES `documentos` (`id`) ON DELETE CASCADE
);

DELIMITER $$

CREATE TRIGGER `trg_orden_aprobacion_ai`
AFTER INSERT ON `orden_aprobaciones`
FOR EACH ROW
BEGIN
  IF NEW.`estado` <> 'pendiente' THEN
    SIGNAL SQLSTATE '45000'
      SET MESSAGE_TEXT = 'Una aprobacion de orden debe iniciar pendiente';
  END IF;

  IF NOT EXISTS (
    SELECT 1
    FROM `ordenes_compra`
    WHERE `id` = NEW.`orden_compra_id`
      AND `estado` = 'borrador'
      AND `deleted_at` IS NULL
  ) THEN
    SIGNAL SQLSTATE '45000'
      SET MESSAGE_TEXT = 'Solo se pueden asignar aprobadores a ordenes en borrador';
  END IF;

  IF NOT EXISTS (
    SELECT 1
    FROM `ordenes_compra` o
    JOIN `solicitudes_compra` s ON s.`id` = o.`solicitud_id`
    JOIN `usuario_empresas` ue
      ON ue.`empresa_id` = s.`empresa_id`
      AND ue.`usuario_id` = NEW.`aprobador_id`
    JOIN `usuarios` u
      ON u.`id` = ue.`usuario_id`
      AND u.`activo` = true
    WHERE o.`id` = NEW.`orden_compra_id`
  ) THEN
    SIGNAL SQLSTATE '45000'
      SET MESSAGE_TEXT = 'El aprobador debe ser usuario activo de la empresa de la orden';
  END IF;
END$$

CREATE TRIGGER `trg_orden_aprobacion_bu_decision`
BEFORE UPDATE ON `orden_aprobaciones`
FOR EACH ROW
BEGIN
  IF NOT EXISTS (
    SELECT 1
    FROM `ordenes_compra`
    WHERE `id` = OLD.`orden_compra_id`
      AND `estado` = 'pendiente_aprobacion'
      AND `deleted_at` IS NULL
  ) THEN
    SIGNAL SQLSTATE '45000'
      SET MESSAGE_TEXT = 'Solo se pueden registrar decisiones mientras la orden esta pendiente de aprobacion';
  END IF;

  IF NEW.`orden_compra_id` <> OLD.`orden_compra_id`
    OR NEW.`nivel` <> OLD.`nivel`
    OR NEW.`aprobador_id` <> OLD.`aprobador_id` THEN
    SIGNAL SQLSTATE '45000'
      SET MESSAGE_TEXT = 'La orden, nivel y aprobador asignados son inmutables';
  END IF;

  IF OLD.`estado` <> 'pendiente'
    OR NEW.`estado` NOT IN ('aprobada', 'rechazada') THEN
    SIGNAL SQLSTATE '45000'
      SET MESSAGE_TEXT = 'La decision de aprobacion no permite esta transicion';
  END IF;

  IF NEW.`fecha_decision` IS NULL THEN
    SET NEW.`fecha_decision` = CURRENT_TIMESTAMP;
  END IF;

  IF EXISTS (
    SELECT 1
    FROM `orden_aprobaciones`
    WHERE `orden_compra_id` = NEW.`orden_compra_id`
      AND `nivel` < NEW.`nivel`
      AND `estado` <> 'aprobada'
  ) THEN
    SIGNAL SQLSTATE '45000'
      SET MESSAGE_TEXT = 'Primero deben aprobarse los niveles anteriores de la orden';
  END IF;

  IF NEW.`estado` = 'rechazada' AND (
    NEW.`comentario` IS NULL OR TRIM(NEW.`comentario`) = ''
  ) THEN
    SIGNAL SQLSTATE '45000'
      SET MESSAGE_TEXT = 'El rechazo requiere un comentario';
  END IF;
END$$

CREATE TRIGGER `trg_orden_aprobacion_au_decision`
AFTER UPDATE ON `orden_aprobaciones`
FOR EACH ROW
BEGIN
  INSERT INTO `historial_estados` (
    `entidad`, `entidad_id`, `estado_anterior`, `estado_nuevo`, `usuario_id`, `comentario`
  ) VALUES (
    'orden_aprobacion', NEW.`id`, OLD.`estado`, NEW.`estado`,
    NEW.`aprobador_id`, NEW.`comentario`
  );

  IF NEW.`estado` = 'rechazada' THEN
    UPDATE `ordenes_compra`
    SET `estado` = 'rechazada',
        `updated_by` = NEW.`aprobador_id`
    WHERE `id` = NEW.`orden_compra_id`
      AND `estado` = 'pendiente_aprobacion';
  ELSEIF NEW.`estado` = 'aprobada' AND NOT EXISTS (
    SELECT 1
    FROM `orden_aprobaciones`
    WHERE `orden_compra_id` = NEW.`orden_compra_id`
      AND `estado` <> 'aprobada'
  ) THEN
    UPDATE `ordenes_compra`
    SET `estado` = 'generada',
        `updated_by` = NEW.`aprobador_id`
    WHERE `id` = NEW.`orden_compra_id`
      AND `estado` = 'pendiente_aprobacion';
  END IF;
END$$

CREATE TRIGGER `trg_recepcion_inventario_validacion_bi`
BEFORE INSERT ON `recepciones`
FOR EACH ROW
BEGIN
  IF NEW.`almacen_id` IS NOT NULL AND NOT EXISTS (
    SELECT 1
    FROM `almacenes` a
    JOIN `ordenes_compra` o ON o.`id` = NEW.`orden_compra_id`
    JOIN `solicitudes_compra` s ON s.`id` = o.`solicitud_id`
    WHERE a.`id` = NEW.`almacen_id`
      AND a.`empresa_id` = s.`empresa_id`
      AND a.`activo` = true
  ) THEN
    SIGNAL SQLSTATE '45000'
      SET MESSAGE_TEXT = 'El almacen debe estar activo y pertenecer a la empresa de la orden';
  END IF;
END$$

CREATE TRIGGER `trg_recepcion_inventario_validacion_bu`
BEFORE UPDATE ON `recepciones`
FOR EACH ROW
BEGIN
  IF EXISTS (
    SELECT 1
    FROM `conceptos_recepcion` cr
    JOIN `movimientos_inventario` mi
      ON mi.`concepto_recepcion_id` = cr.`id`
    WHERE cr.`recepcion_id` = OLD.`id`
  ) AND (
    NOT (NEW.`almacen_id` <=> OLD.`almacen_id`)
    OR NOT (NEW.`deleted_at` <=> OLD.`deleted_at`)
  ) THEN
    SIGNAL SQLSTATE '45000'
      SET MESSAGE_TEXT = 'Una recepcion con movimientos de inventario no puede cambiar de almacen ni eliminarse';
  END IF;

  IF NEW.`almacen_id` IS NOT NULL AND NOT EXISTS (
    SELECT 1
    FROM `almacenes` a
    JOIN `ordenes_compra` o ON o.`id` = NEW.`orden_compra_id`
    JOIN `solicitudes_compra` s ON s.`id` = o.`solicitud_id`
    WHERE a.`id` = NEW.`almacen_id`
      AND a.`empresa_id` = s.`empresa_id`
      AND a.`activo` = true
  ) THEN
    SIGNAL SQLSTATE '45000'
      SET MESSAGE_TEXT = 'El almacen debe estar activo y pertenecer a la empresa de la orden';
  END IF;
END$$

CREATE TRIGGER `trg_movimiento_inventario_bi`
BEFORE INSERT ON `movimientos_inventario`
FOR EACH ROW
BEGIN
  DECLARE v_existencia DECIMAL(14,2) DEFAULT 0;
  DECLARE v_sin_existencia BOOLEAN DEFAULT false;
  DECLARE CONTINUE HANDLER FOR NOT FOUND SET v_sin_existencia = true;

  IF NOT EXISTS (
    SELECT 1
    FROM `almacenes` a
    JOIN `productos` p ON p.`id` = NEW.`producto_id`
    WHERE a.`id` = NEW.`almacen_id`
      AND a.`empresa_id` = p.`empresa_id`
      AND a.`activo` = true
      AND p.`controla_inventario` = true
  ) THEN
    SIGNAL SQLSTATE '45000'
      SET MESSAGE_TEXT = 'El producto debe controlar inventario y pertenecer a la empresa del almacen';
  END IF;

  IF NEW.`concepto_recepcion_id` IS NOT NULL AND NEW.`tipo` <> 'entrada' THEN
    SIGNAL SQLSTATE '45000'
      SET MESSAGE_TEXT = 'Solo una entrada de inventario puede vincularse a un concepto recibido';
  END IF;

  IF NEW.`concepto_recepcion_id` IS NOT NULL AND NOT EXISTS (
    SELECT 1
    FROM `conceptos_recepcion` cr
    JOIN `conceptos_orden_compra` co ON co.`id` = cr.`concepto_orden_id`
    JOIN `recepciones` r ON r.`id` = cr.`recepcion_id`
    WHERE cr.`id` = NEW.`concepto_recepcion_id`
      AND co.`producto_id` = NEW.`producto_id`
      AND cr.`cantidad_recibida` = NEW.`cantidad`
      AND r.`almacen_id` = NEW.`almacen_id`
      AND r.`estado` <> 'rechazada'
      AND r.`deleted_at` IS NULL
  ) THEN
    SIGNAL SQLSTATE '45000'
      SET MESSAGE_TEXT = 'La entrada manual vinculada debe coincidir con el producto, almacen y cantidad aceptada en la recepcion';
  END IF;

  IF NEW.`solicitud_inventario_detalle_id` IS NOT NULL AND NOT EXISTS (
    SELECT 1
    FROM `solicitudes_inventario_detalle` sid
    JOIN `solicitudes_inventario` si ON si.`id` = sid.`solicitud_id`
    WHERE sid.`id` = NEW.`solicitud_inventario_detalle_id`
      AND sid.`producto_id` = NEW.`producto_id`
      AND (
        (
          NEW.`etapa_solicitud` = 'surtido'
          AND si.`estado` = 'aprobada'
          AND NEW.`tipo` = 'salida'
          AND NEW.`almacen_id` = si.`almacen_origen_id`
          AND NEW.`cantidad` <= sid.`cantidad_solicitada`
        )
        OR (
          NEW.`etapa_solicitud` = 'recepcion_traspaso'
          AND si.`tipo` = 'traspaso'
          AND si.`estado` = 'en_transito'
          AND NEW.`tipo` = 'entrada'
          AND NEW.`almacen_id` = si.`almacen_destino_id`
          AND EXISTS (
            SELECT 1
            FROM `movimientos_inventario` salida
            WHERE salida.`solicitud_inventario_detalle_id` = sid.`id`
              AND salida.`etapa_solicitud` = 'surtido'
              AND salida.`tipo` = 'salida'
              AND salida.`cantidad` = NEW.`cantidad`
          )
        )
      )
  ) THEN
    SIGNAL SQLSTATE '45000'
      SET MESSAGE_TEXT = 'El movimiento no coincide con la etapa, estado, producto o cantidad de la solicitud aprobada';
  END IF;

  IF NEW.`tipo` IN ('salida', 'ajuste_negativo', 'devolucion_proveedor') THEN
    SET v_sin_existencia = false;
    SELECT `cantidad_existente`
    INTO v_existencia
    FROM `inventario_existencias`
    WHERE `almacen_id` = NEW.`almacen_id`
      AND `producto_id` = NEW.`producto_id`
    FOR UPDATE;

    IF v_sin_existencia OR v_existencia < NEW.`cantidad` THEN
      SIGNAL SQLSTATE '45000'
        SET MESSAGE_TEXT = 'El movimiento excede las existencias disponibles';
    END IF;
  END IF;
END$$

CREATE TRIGGER `trg_movimiento_inventario_ai`
AFTER INSERT ON `movimientos_inventario`
FOR EACH ROW
BEGIN
  INSERT INTO `inventario_existencias` (
    `almacen_id`, `producto_id`, `cantidad_existente`
  ) VALUES (
    NEW.`almacen_id`,
    NEW.`producto_id`,
    CASE
      WHEN NEW.`tipo` IN ('salida', 'ajuste_negativo', 'devolucion_proveedor')
        THEN -NEW.`cantidad`
      ELSE NEW.`cantidad`
    END
  )
  ON DUPLICATE KEY UPDATE
    `cantidad_existente` = `cantidad_existente` + VALUES(`cantidad_existente`),
    `updated_at` = CURRENT_TIMESTAMP;
END$$

CREATE TRIGGER `trg_movimiento_inventario_bu`
BEFORE UPDATE ON `movimientos_inventario`
FOR EACH ROW
BEGIN
  SIGNAL SQLSTATE '45000'
    SET MESSAGE_TEXT = 'Los movimientos de inventario son inmutables; registre un movimiento compensatorio';
END$$

CREATE TRIGGER `trg_movimiento_inventario_bd`
BEFORE DELETE ON `movimientos_inventario`
FOR EACH ROW
BEGIN
  SIGNAL SQLSTATE '45000'
    SET MESSAGE_TEXT = 'Los movimientos de inventario no se eliminan fisicamente';
END$$

CREATE TRIGGER `trg_concepto_recepcion_inventario_bu`
BEFORE UPDATE ON `conceptos_recepcion`
FOR EACH ROW
BEGIN
  IF EXISTS (
    SELECT 1
    FROM `movimientos_inventario`
    WHERE `concepto_recepcion_id` = OLD.`id`
  ) AND (
    NEW.`cantidad_recibida` <> OLD.`cantidad_recibida`
    OR NEW.`concepto_orden_id` <> OLD.`concepto_orden_id`
    OR NEW.`orden_compra_id` <> OLD.`orden_compra_id`
    OR NEW.`recepcion_id` <> OLD.`recepcion_id`
  ) THEN
    SIGNAL SQLSTATE '45000'
      SET MESSAGE_TEXT = 'La cantidad recibida con movimiento de inventario requiere un ajuste compensatorio';
  END IF;
END$$

CREATE TRIGGER `trg_concepto_recepcion_inventario_bd`
BEFORE DELETE ON `conceptos_recepcion`
FOR EACH ROW
BEGIN
  IF EXISTS (
    SELECT 1
    FROM `movimientos_inventario`
    WHERE `concepto_recepcion_id` = OLD.`id`
  ) THEN
    SIGNAL SQLSTATE '45000'
      SET MESSAGE_TEXT = 'No se puede eliminar una recepcion registrada en inventario';
  END IF;
END$$

DELIMITER ;

DELIMITER $$

CREATE TRIGGER `trg_ordenes_facturacion_cierre_bu`
BEFORE UPDATE ON `ordenes_compra`
FOR EACH ROW
BEGIN
  IF OLD.`facturacion_cerrada_en` IS NOT NULL AND (
    NOT (NEW.`facturacion_cerrada_en` <=> OLD.`facturacion_cerrada_en`)
    OR NOT (NEW.`facturacion_cerrada_por` <=> OLD.`facturacion_cerrada_por`)
  ) THEN
    SIGNAL SQLSTATE '45000'
      SET MESSAGE_TEXT = 'El cierre de facturacion de una orden es inmutable';
  END IF;

  IF OLD.`facturacion_cerrada_en` IS NULL
    AND NEW.`facturacion_cerrada_en` IS NOT NULL THEN
    IF NEW.`estado` <> 'completada' OR NEW.`facturacion_cerrada_por` IS NULL THEN
      SIGNAL SQLSTATE '45000'
        SET MESSAGE_TEXT = 'Solo se puede cerrar la facturacion de una orden completada y con usuario responsable';
    END IF;

    IF EXISTS (
      SELECT 1
      FROM `facturas_proveedor`
      WHERE `orden_compra_id` = NEW.`id`
        AND `estado` IN ('borrador', 'pendiente_revision')
    ) THEN
      SIGNAL SQLSTATE '45000'
        SET MESSAGE_TEXT = 'No se puede cerrar la facturacion con facturas pendientes';
    END IF;
  ELSEIF NEW.`facturacion_cerrada_en` IS NULL
    AND NEW.`facturacion_cerrada_por` IS NOT NULL THEN
    SIGNAL SQLSTATE '45000'
      SET MESSAGE_TEXT = 'El usuario responsable requiere una fecha de cierre de facturacion';
  END IF;
END$$

CREATE TRIGGER `trg_facturas_proveedor_validacion_bi`
BEFORE INSERT ON `facturas_proveedor`
FOR EACH ROW
BEGIN
  IF NEW.`estado` <> 'borrador' THEN
    SIGNAL SQLSTATE '45000'
      SET MESSAGE_TEXT = 'Una factura debe iniciar en borrador';
  END IF;

  IF NEW.`subtotal` <> 0 OR NEW.`impuestos` <> 0
    OR NEW.`retenciones` <> 0 OR NEW.`total` <> 0 THEN
    SIGNAL SQLSTATE '45000'
      SET MESSAGE_TEXT = 'Los totales de la factura se calculan desde sus conceptos';
  END IF;

  IF NOT EXISTS (
    SELECT 1
    FROM `ordenes_compra` o
    JOIN `solicitudes_compra` s ON s.`id` = o.`solicitud_id`
    WHERE o.`id` = NEW.`orden_compra_id`
      AND o.`proveedor_id` = NEW.`proveedor_id`
      AND s.`empresa_id` = NEW.`empresa_id`
      AND o.`moneda` = NEW.`moneda`
      AND o.`estado` IN ('enviada', 'completada')
      AND o.`facturacion_cerrada_en` IS NULL
  ) THEN
    SIGNAL SQLSTATE '45000'
      SET MESSAGE_TEXT = 'La factura debe corresponder al proveedor, empresa y moneda de una orden abierta';
  END IF;
END$$

CREATE TRIGGER `trg_facturas_proveedor_validacion_bu`
BEFORE UPDATE ON `facturas_proveedor`
FOR EACH ROW
BEGIN
  DECLARE v_orden_compra_id INT;

  IF NEW.`created_by` <> OLD.`created_by` THEN
    SIGNAL SQLSTATE '45000'
      SET MESSAGE_TEXT = 'El creador de una factura es inmutable';
  END IF;

  IF OLD.`estado` IN ('aprobada', 'cancelada') THEN
    SIGNAL SQLSTATE '45000'
      SET MESSAGE_TEXT = 'Una factura aprobada o cancelada es inmutable';
  END IF;

  IF OLD.`estado` <> 'borrador' AND (
    NEW.`empresa_id` <> OLD.`empresa_id`
    OR NEW.`proveedor_id` <> OLD.`proveedor_id`
    OR NEW.`orden_compra_id` <> OLD.`orden_compra_id`
    OR NOT (NEW.`condicion_pago_id` <=> OLD.`condicion_pago_id`)
    OR NEW.`serie` <> OLD.`serie`
    OR NEW.`folio` <> OLD.`folio`
    OR NOT (NEW.`uuid_cfdi` <=> OLD.`uuid_cfdi`)
    OR NEW.`fecha_emision` <> OLD.`fecha_emision`
    OR NEW.`fecha_vencimiento` <> OLD.`fecha_vencimiento`
    OR NEW.`moneda` <> OLD.`moneda`
    OR NEW.`tipo_cambio_mxn` <> OLD.`tipo_cambio_mxn`
  ) THEN
    SIGNAL SQLSTATE '45000'
      SET MESSAGE_TEXT = 'Los datos fiscales y la orden de una factura dejan de ser editables al enviarla a revision';
  END IF;

  IF NOT EXISTS (
    SELECT 1
    FROM `ordenes_compra` o
    JOIN `solicitudes_compra` s ON s.`id` = o.`solicitud_id`
    WHERE o.`id` = NEW.`orden_compra_id`
      AND o.`proveedor_id` = NEW.`proveedor_id`
      AND s.`empresa_id` = NEW.`empresa_id`
      AND o.`moneda` = NEW.`moneda`
      AND o.`estado` IN ('enviada', 'completada')
      AND o.`facturacion_cerrada_en` IS NULL
  ) THEN
    SIGNAL SQLSTATE '45000'
      SET MESSAGE_TEXT = 'La factura debe corresponder al proveedor, empresa y moneda de una orden abierta';
  END IF;

  IF EXISTS (
    SELECT 1
    FROM `conceptos_factura` cf
    LEFT JOIN `conceptos_orden_compra` co
      ON co.`id` = cf.`concepto_orden_id`
      AND co.`orden_compra_id` = NEW.`orden_compra_id`
      AND co.`deleted_at` IS NULL
    WHERE cf.`factura_id` = NEW.`id`
      AND co.`id` IS NULL
  ) THEN
    SIGNAL SQLSTATE '45000'
      SET MESSAGE_TEXT = 'Todos los conceptos de la factura deben pertenecer a la orden seleccionada';
  END IF;

  IF NEW.`subtotal` <> COALESCE((
    SELECT SUM(ROUND(`cantidad` * `precio_unitario`, 4))
    FROM `conceptos_factura`
    WHERE `factura_id` = NEW.`id`
  ), 0)
    OR NEW.`impuestos` <> COALESCE((
      SELECT SUM(`impuestos`)
      FROM `conceptos_factura`
      WHERE `factura_id` = NEW.`id`
    ), 0)
    OR NEW.`retenciones` <> COALESCE((
      SELECT SUM(`retenciones`)
      FROM `conceptos_factura`
      WHERE `factura_id` = NEW.`id`
    ), 0)
    OR NEW.`total` <> COALESCE((
      SELECT SUM(`total`)
      FROM `conceptos_factura`
      WHERE `factura_id` = NEW.`id`
    ), 0) THEN
    SIGNAL SQLSTATE '45000'
      SET MESSAGE_TEXT = 'Los totales de la factura deben coincidir con sus conceptos';
  END IF;

  IF NEW.`estado` <> OLD.`estado` AND NOT (
    (OLD.`estado` = 'borrador' AND NEW.`estado` IN ('pendiente_revision', 'cancelada'))
    OR (OLD.`estado` = 'pendiente_revision' AND NEW.`estado` IN ('aprobada', 'rechazada', 'cancelada'))
    OR (OLD.`estado` = 'rechazada' AND NEW.`estado` IN ('borrador', 'cancelada'))
  ) THEN
    SIGNAL SQLSTATE '45000'
      SET MESSAGE_TEXT = 'Transicion de estado de factura no permitida';
  END IF;

  IF NEW.`estado` = OLD.`estado` AND (
    NOT (NEW.`fecha_revision` <=> OLD.`fecha_revision`)
    OR NOT (NEW.`revisado_por` <=> OLD.`revisado_por`)
    OR NOT (NEW.`motivo_rechazo` <=> OLD.`motivo_rechazo`)
  ) THEN
    SIGNAL SQLSTATE '45000'
      SET MESSAGE_TEXT = 'Los datos de revision de una factura solo cambian durante una transicion de estado';
  END IF;

  IF OLD.`estado` = 'rechazada' AND NEW.`estado` = 'borrador' THEN
    SET NEW.`fecha_revision` = NULL;
    SET NEW.`revisado_por` = NULL;
    SET NEW.`motivo_rechazo` = NULL;
  END IF;

  IF OLD.`estado` = 'borrador' AND NEW.`estado` = 'pendiente_revision' THEN
    SET NEW.`fecha_revision` = NULL;
    SET NEW.`revisado_por` = NULL;
    SET NEW.`motivo_rechazo` = NULL;
  END IF;

  IF NEW.`estado` = 'pendiente_revision' AND OLD.`estado` = 'borrador' THEN
    IF NOT EXISTS (
      SELECT 1 FROM `conceptos_factura`
      WHERE `factura_id` = NEW.`id`
    ) OR NEW.`total` <= 0 THEN
      SIGNAL SQLSTATE '45000'
        SET MESSAGE_TEXT = 'La factura requiere conceptos y un importe mayor que cero';
    END IF;
  END IF;

  IF NEW.`estado` IN ('aprobada', 'rechazada')
    AND OLD.`estado` = 'pendiente_revision' THEN
    IF NEW.`revisado_por` IS NULL THEN
      SIGNAL SQLSTATE '45000'
        SET MESSAGE_TEXT = 'La revision de la factura requiere un usuario responsable';
    END IF;
    SET NEW.`fecha_revision` = COALESCE(NEW.`fecha_revision`, CURRENT_TIMESTAMP);
  END IF;

  IF NEW.`estado` = 'rechazada' AND OLD.`estado` = 'pendiente_revision'
    AND (NEW.`motivo_rechazo` IS NULL OR TRIM(NEW.`motivo_rechazo`) = '') THEN
    SIGNAL SQLSTATE '45000'
      SET MESSAGE_TEXT = 'El rechazo de una factura requiere un motivo';
  END IF;

  IF NEW.`estado` = 'cancelada' AND OLD.`estado` <> 'cancelada'
    AND (
      NEW.`updated_by` IS NULL
      OR NEW.`motivo_rechazo` IS NULL
      OR TRIM(NEW.`motivo_rechazo`) = ''
    ) THEN
    SIGNAL SQLSTATE '45000'
      SET MESSAGE_TEXT = 'La cancelacion de una factura requiere responsable y motivo';
  END IF;

  IF NEW.`estado` = 'aprobada' AND OLD.`estado` = 'pendiente_revision' THEN
    SELECT o.`id`
    INTO v_orden_compra_id
    FROM `ordenes_compra` o
    WHERE o.`id` = NEW.`orden_compra_id`
    FOR UPDATE;

    IF NOT EXISTS (
      SELECT 1
      FROM `ordenes_compra`
      WHERE `id` = NEW.`orden_compra_id`
        AND `estado` IN ('enviada', 'completada')
        AND `facturacion_cerrada_en` IS NULL
    ) THEN
      SIGNAL SQLSTATE '45000'
        SET MESSAGE_TEXT = 'La orden debe seguir abierta para aprobar la factura';
    END IF;

    IF EXISTS (
      SELECT 1
      FROM (
        SELECT `concepto_orden_id`, SUM(`cantidad`) AS `cantidad_facturada`
        FROM `conceptos_factura`
        WHERE `factura_id` = NEW.`id`
        GROUP BY `concepto_orden_id`
      ) actual
      WHERE actual.`cantidad_facturada` + COALESCE((
        SELECT SUM(cf_prev.`cantidad`)
        FROM `conceptos_factura` cf_prev
        JOIN `facturas_proveedor` f_prev ON f_prev.`id` = cf_prev.`factura_id`
        WHERE cf_prev.`concepto_orden_id` = actual.`concepto_orden_id`
          AND f_prev.`estado` = 'aprobada'
          AND f_prev.`id` <> NEW.`id`
      ), 0) > COALESCE((
        SELECT SUM(cr.`cantidad_recibida`)
        FROM `conceptos_recepcion` cr
        JOIN `recepciones` r ON r.`id` = cr.`recepcion_id`
        WHERE cr.`concepto_orden_id` = actual.`concepto_orden_id`
          AND r.`estado` <> 'rechazada'
          AND r.`deleted_at` IS NULL
      ), 0)
      FOR UPDATE
    ) THEN
      SIGNAL SQLSTATE '45000'
        SET MESSAGE_TEXT = 'La cantidad facturada no puede exceder la cantidad recibida y aceptada';
    END IF;
  END IF;
END$$

CREATE TRIGGER `trg_conceptos_factura_validacion_bi`
BEFORE INSERT ON `conceptos_factura`
FOR EACH ROW
BEGIN
  IF NOT EXISTS (
    SELECT 1
    FROM `facturas_proveedor` f
    JOIN `conceptos_orden_compra` co
      ON co.`id` = NEW.`concepto_orden_id`
      AND co.`orden_compra_id` = f.`orden_compra_id`
    WHERE f.`id` = NEW.`factura_id`
      AND f.`estado` = 'borrador'
      AND co.`deleted_at` IS NULL
  ) THEN
    SIGNAL SQLSTATE '45000'
      SET MESSAGE_TEXT = 'El concepto de factura debe pertenecer a la orden y a una factura en borrador';
  END IF;

  SET NEW.`impuestos` = 0;
  SET NEW.`retenciones` = 0;
  SET NEW.`total` = ROUND(NEW.`cantidad` * NEW.`precio_unitario`, 4);
END$$

CREATE TRIGGER `trg_conceptos_factura_validacion_bu`
BEFORE UPDATE ON `conceptos_factura`
FOR EACH ROW
BEGIN
  IF NEW.`factura_id` <> OLD.`factura_id`
    OR NEW.`concepto_orden_id` <> OLD.`concepto_orden_id` THEN
    SIGNAL SQLSTATE '45000'
      SET MESSAGE_TEXT = 'La factura y la linea de orden asociadas al concepto son inmutables';
  END IF;

  IF NOT EXISTS (
    SELECT 1
    FROM `facturas_proveedor` f
    JOIN `conceptos_orden_compra` co
      ON co.`id` = NEW.`concepto_orden_id`
      AND co.`orden_compra_id` = f.`orden_compra_id`
    WHERE f.`id` = NEW.`factura_id`
      AND f.`estado` = 'borrador'
      AND co.`deleted_at` IS NULL
  ) THEN
    SIGNAL SQLSTATE '45000'
      SET MESSAGE_TEXT = 'Solo se pueden modificar conceptos de una factura en borrador';
  END IF;

  IF (NEW.`cantidad` <> OLD.`cantidad`
    OR NEW.`precio_unitario` <> OLD.`precio_unitario`)
    AND EXISTS (
      SELECT 1
      FROM `conceptos_factura_impuestos`
      WHERE `concepto_factura_id` = OLD.`id`
    ) THEN
    SIGNAL SQLSTATE '45000'
      SET MESSAGE_TEXT = 'Elimine y vuelva a registrar los impuestos antes de cambiar cantidad o precio';
  END IF;

  SET NEW.`impuestos` = COALESCE((
    SELECT SUM(`importe`)
    FROM `conceptos_factura_impuestos`
    WHERE `concepto_factura_id` = NEW.`id`
      AND `tipo_impuesto` = 'traslado'
  ), 0);
  SET NEW.`retenciones` = COALESCE((
    SELECT SUM(`importe`)
    FROM `conceptos_factura_impuestos`
    WHERE `concepto_factura_id` = NEW.`id`
      AND `tipo_impuesto` = 'retencion'
  ), 0);
  SET NEW.`total` = ROUND(
    NEW.`cantidad` * NEW.`precio_unitario` + NEW.`impuestos` - NEW.`retenciones`, 4
  );
END$$

CREATE TRIGGER `trg_conceptos_factura_validacion_bd`
BEFORE DELETE ON `conceptos_factura`
FOR EACH ROW
BEGIN
  IF NOT EXISTS (
    SELECT 1
    FROM `facturas_proveedor`
    WHERE `id` = OLD.`factura_id`
      AND `estado` = 'borrador'
  ) THEN
    SIGNAL SQLSTATE '45000'
      SET MESSAGE_TEXT = 'Solo se pueden eliminar conceptos de una factura en borrador';
  END IF;
END$$

CREATE TRIGGER `trg_conceptos_factura_ai`
AFTER INSERT ON `conceptos_factura`
FOR EACH ROW
BEGIN
  UPDATE `facturas_proveedor`
  SET
    `subtotal` = (SELECT COALESCE(SUM(ROUND(`cantidad` * `precio_unitario`, 4)), 0)
                  FROM `conceptos_factura` WHERE `factura_id` = NEW.`factura_id`),
    `impuestos` = (SELECT COALESCE(SUM(`impuestos`), 0)
                   FROM `conceptos_factura` WHERE `factura_id` = NEW.`factura_id`),
    `retenciones` = (SELECT COALESCE(SUM(`retenciones`), 0)
                     FROM `conceptos_factura` WHERE `factura_id` = NEW.`factura_id`),
    `total` = (SELECT COALESCE(SUM(`total`), 0)
               FROM `conceptos_factura` WHERE `factura_id` = NEW.`factura_id`)
  WHERE `id` = NEW.`factura_id`;
END$$

CREATE TRIGGER `trg_conceptos_factura_au`
AFTER UPDATE ON `conceptos_factura`
FOR EACH ROW
BEGIN
  UPDATE `facturas_proveedor`
  SET
    `subtotal` = (SELECT COALESCE(SUM(ROUND(`cantidad` * `precio_unitario`, 4)), 0)
                  FROM `conceptos_factura` WHERE `factura_id` = NEW.`factura_id`),
    `impuestos` = (SELECT COALESCE(SUM(`impuestos`), 0)
                   FROM `conceptos_factura` WHERE `factura_id` = NEW.`factura_id`),
    `retenciones` = (SELECT COALESCE(SUM(`retenciones`), 0)
                     FROM `conceptos_factura` WHERE `factura_id` = NEW.`factura_id`),
    `total` = (SELECT COALESCE(SUM(`total`), 0)
               FROM `conceptos_factura` WHERE `factura_id` = NEW.`factura_id`)
  WHERE `id` = NEW.`factura_id`;
END$$

CREATE TRIGGER `trg_conceptos_factura_ad`
AFTER DELETE ON `conceptos_factura`
FOR EACH ROW
BEGIN
  UPDATE `facturas_proveedor`
  SET
    `subtotal` = (SELECT COALESCE(SUM(ROUND(`cantidad` * `precio_unitario`, 4)), 0)
                  FROM `conceptos_factura` WHERE `factura_id` = OLD.`factura_id`),
    `impuestos` = (SELECT COALESCE(SUM(`impuestos`), 0)
                   FROM `conceptos_factura` WHERE `factura_id` = OLD.`factura_id`),
    `retenciones` = (SELECT COALESCE(SUM(`retenciones`), 0)
                     FROM `conceptos_factura` WHERE `factura_id` = OLD.`factura_id`),
    `total` = (SELECT COALESCE(SUM(`total`), 0)
               FROM `conceptos_factura` WHERE `factura_id` = OLD.`factura_id`)
  WHERE `id` = OLD.`factura_id`;
END$$

DELIMITER ;

DELIMITER $$

CREATE TRIGGER `trg_factura_historial_ai`
AFTER INSERT ON `facturas_proveedor`
FOR EACH ROW
BEGIN
  INSERT INTO `historial_estados` (
    `entidad`, `entidad_id`, `estado_nuevo`, `usuario_id`
  ) VALUES (
    'factura_proveedor', NEW.`id`, NEW.`estado`, NEW.`created_by`
  );
END$$

CREATE TRIGGER `trg_factura_presupuesto_au`
AFTER UPDATE ON `facturas_proveedor`
FOR EACH ROW
BEGIN
  IF NEW.`estado` <> OLD.`estado` THEN
    INSERT INTO `historial_estados` (
      `entidad`, `entidad_id`, `estado_anterior`, `estado_nuevo`, `usuario_id`, `comentario`
    ) VALUES (
      'factura_proveedor', NEW.`id`, OLD.`estado`, NEW.`estado`,
      COALESCE(NEW.`updated_by`, NEW.`revisado_por`, NEW.`created_by`),
      NEW.`motivo_rechazo`
    );
  END IF;

  IF NEW.`estado` = 'aprobada' AND OLD.`estado` <> 'aprobada' THEN
    INSERT INTO `movimientos_presupuesto` (
      `presupuesto_id`, `orden_compra_id`, `tipo`, `entidad`, `entidad_id`,
      `monto`, `usuario_id`, `comentario`
    )
    SELECT
      p.`id`,
      NEW.`orden_compra_id`,
      'comprometido_a_real',
      'factura',
      NEW.`id`,
      ROUND(SUM((ROUND(cf.`cantidad` * cf.`precio_unitario`, 4) + cf.`impuestos`)
        * NEW.`tipo_cambio_mxn` * dc.`porcentaje` / 100), 2),
      NEW.`revisado_por`,
      CONCAT('Reconocimiento presupuestal por factura ', NEW.`serie`, NEW.`folio`)
    FROM `conceptos_factura` cf
    JOIN `conceptos_orden_compra` co ON co.`id` = cf.`concepto_orden_id`
    JOIN `conceptos_cotizacion` cc
      ON cc.`id` = co.`concepto_cotizacion_id`
      AND cc.`cotizacion_id` = co.`cotizacion_id`
    JOIN `conceptos_solicitud` cs
      ON cs.`id` = cc.`concepto_solicitud_id`
    JOIN `distribuciones_centro_costo` dc
      ON dc.`concepto_solicitud_id` = cs.`id`
    JOIN `solicitudes_compra` sc ON sc.`id` = cs.`solicitud_id`
    JOIN `presupuestos_centro_costo` p
      ON p.`id` = COALESCE(
        (
          SELECT pm.`id`
          FROM `presupuestos_centro_costo` pm
          WHERE pm.`empresa_id` = sc.`empresa_id`
            AND pm.`centro_costo_id` = dc.`centro_costo_id`
            AND pm.`anio` = YEAR(COALESCE(sc.`fecha_requerida`, sc.`fecha_solicitud`))
            AND pm.`mes` = MONTH(COALESCE(sc.`fecha_requerida`, sc.`fecha_solicitud`))
            AND pm.`activo` = true
          LIMIT 1
        ),
        (
          SELECT pa.`id`
          FROM `presupuestos_centro_costo` pa
          WHERE pa.`empresa_id` = sc.`empresa_id`
            AND pa.`centro_costo_id` = dc.`centro_costo_id`
            AND pa.`anio` = YEAR(COALESCE(sc.`fecha_requerida`, sc.`fecha_solicitud`))
            AND pa.`mes` = 0
            AND pa.`activo` = true
          LIMIT 1
        )
      )
    WHERE cf.`factura_id` = NEW.`id`
    GROUP BY p.`id`
    HAVING ROUND(SUM((ROUND(cf.`cantidad` * cf.`precio_unitario`, 4) + cf.`impuestos`)
      * NEW.`tipo_cambio_mxn` * dc.`porcentaje` / 100), 2) > 0;
  END IF;
END$$

CREATE TRIGGER `trg_facturas_proveedor_bd`
BEFORE DELETE ON `facturas_proveedor`
FOR EACH ROW
BEGIN
  SIGNAL SQLSTATE '45000'
    SET MESSAGE_TEXT = 'Las facturas no se eliminan fisicamente; registre cancelaciones y correcciones por el flujo contable';
END$$

CREATE TRIGGER `trg_pagos_validacion_bi`
BEFORE INSERT ON `pagos`
FOR EACH ROW
BEGIN
  IF NEW.`estado` <> 'borrador' THEN
    SIGNAL SQLSTATE '45000'
      SET MESSAGE_TEXT = 'Un pago debe iniciar en borrador';
  END IF;
END$$

CREATE TRIGGER `trg_pagos_validacion_bu`
BEFORE UPDATE ON `pagos`
FOR EACH ROW
BEGIN
  DECLARE v_monto_aplicado DECIMAL(14,4) DEFAULT 0;

  IF OLD.`estado` = 'cancelado' THEN
    SIGNAL SQLSTATE '45000'
      SET MESSAGE_TEXT = 'Un pago cancelado es inmutable';
  END IF;

  IF NEW.`created_by` <> OLD.`created_by` THEN
    SIGNAL SQLSTATE '45000'
      SET MESSAGE_TEXT = 'El creador de un pago es inmutable';
  END IF;

  IF OLD.`estado` = 'borrador'
    AND EXISTS (
      SELECT 1
      FROM `aplicaciones_pago`
      WHERE `pago_id` = OLD.`id`
    )
    AND (
      NEW.`empresa_id` <> OLD.`empresa_id`
      OR NEW.`proveedor_id` <> OLD.`proveedor_id`
      OR NEW.`moneda` <> OLD.`moneda`
    ) THEN
    SIGNAL SQLSTATE '45000'
      SET MESSAGE_TEXT = 'No se puede cambiar empresa, proveedor o moneda de un pago con aplicaciones';
  END IF;

  IF OLD.`estado` <> 'borrador' AND (
    NEW.`empresa_id` <> OLD.`empresa_id`
    OR NEW.`proveedor_id` <> OLD.`proveedor_id`
    OR NEW.`folio` <> OLD.`folio`
    OR NEW.`fecha_pago` <> OLD.`fecha_pago`
    OR NEW.`monto` <> OLD.`monto`
    OR NEW.`moneda` <> OLD.`moneda`
    OR NEW.`tipo_cambio_mxn` <> OLD.`tipo_cambio_mxn`
    OR NEW.`metodo` <> OLD.`metodo`
    OR NOT (NEW.`referencia_bancaria` <=> OLD.`referencia_bancaria`)
    OR NEW.`created_by` <> OLD.`created_by`
    OR NOT (NEW.`fecha_procesado` <=> OLD.`fecha_procesado`)
    OR NOT (NEW.`procesado_por` <=> OLD.`procesado_por`)
  ) THEN
    SIGNAL SQLSTATE '45000'
      SET MESSAGE_TEXT = 'Los datos de un pago procesado son inmutables';
  END IF;

  IF OLD.`estado` = 'procesado' AND NEW.`estado` = 'procesado' AND (
    NOT (NEW.`fecha_cancelado` <=> OLD.`fecha_cancelado`)
    OR NOT (NEW.`cancelado_por` <=> OLD.`cancelado_por`)
    OR NOT (NEW.`motivo_cancelacion` <=> OLD.`motivo_cancelacion`)
  ) THEN
    SIGNAL SQLSTATE '45000'
      SET MESSAGE_TEXT = 'Un pago procesado solo puede cambiar sus datos de cancelacion al cancelarse';
  END IF;

  IF NEW.`estado` <> OLD.`estado` AND NOT (
    (OLD.`estado` = 'borrador' AND NEW.`estado` IN ('procesado', 'cancelado'))
    OR (OLD.`estado` = 'procesado' AND NEW.`estado` = 'cancelado')
  ) THEN
    SIGNAL SQLSTATE '45000'
      SET MESSAGE_TEXT = 'Transicion de estado de pago no permitida';
  END IF;

  IF NEW.`estado` = 'procesado' AND OLD.`estado` = 'borrador' THEN
    IF NEW.`fecha_cancelado` IS NOT NULL
      OR NEW.`cancelado_por` IS NOT NULL
      OR NEW.`motivo_cancelacion` IS NOT NULL THEN
      SIGNAL SQLSTATE '45000'
        SET MESSAGE_TEXT = 'Un pago procesado no puede contener datos de cancelacion';
    END IF;

    IF EXISTS (
      SELECT 1
      FROM `aplicaciones_pago` ap
      JOIN `facturas_proveedor` f ON f.`id` = ap.`factura_id`
      WHERE ap.`pago_id` = NEW.`id`
        AND (
          f.`empresa_id` <> NEW.`empresa_id`
          OR f.`proveedor_id` <> NEW.`proveedor_id`
          OR f.`moneda` <> NEW.`moneda`
          OR f.`estado` <> 'aprobada'
        )
    ) THEN
      SIGNAL SQLSTATE '45000'
        SET MESSAGE_TEXT = 'Todas las aplicaciones deben corresponder al pago y a facturas aprobadas compatibles';
    END IF;

    SELECT COALESCE(SUM(`monto_aplicado`), 0)
    INTO v_monto_aplicado
    FROM `aplicaciones_pago`
    WHERE `pago_id` = NEW.`id`
    FOR UPDATE;

    IF NEW.`procesado_por` IS NULL OR v_monto_aplicado <> NEW.`monto` THEN
      SIGNAL SQLSTATE '45000'
        SET MESSAGE_TEXT = 'El pago debe tener responsable y estar aplicado completamente a facturas aprobadas';
    END IF;

    SET NEW.`fecha_procesado` = CURRENT_TIMESTAMP;
  END IF;

  IF NEW.`estado` = 'cancelado' AND OLD.`estado` IN ('borrador', 'procesado') THEN
    IF OLD.`estado` = 'borrador' AND (
      NEW.`fecha_procesado` IS NOT NULL
      OR NEW.`procesado_por` IS NOT NULL
    ) THEN
      SIGNAL SQLSTATE '45000'
        SET MESSAGE_TEXT = 'Un pago en borrador no puede cancelarse con datos de procesamiento';
    END IF;

    IF NEW.`cancelado_por` IS NULL
      OR NEW.`motivo_cancelacion` IS NULL
      OR TRIM(NEW.`motivo_cancelacion`) = '' THEN
      SIGNAL SQLSTATE '45000'
        SET MESSAGE_TEXT = 'La cancelacion del pago requiere responsable y motivo';
    END IF;
    IF OLD.`estado` = 'procesado' AND (
      NOT (NEW.`fecha_procesado` <=> OLD.`fecha_procesado`)
      OR NOT (NEW.`procesado_por` <=> OLD.`procesado_por`)
    ) THEN
      SIGNAL SQLSTATE '45000'
        SET MESSAGE_TEXT = 'No se pueden alterar los datos de procesamiento al cancelar un pago';
    END IF;
    SET NEW.`fecha_cancelado` = CURRENT_TIMESTAMP;
  ELSEIF NEW.`estado` = 'borrador' AND (
    NEW.`fecha_procesado` IS NOT NULL
    OR NEW.`procesado_por` IS NOT NULL
    OR NEW.`fecha_cancelado` IS NOT NULL
    OR NEW.`cancelado_por` IS NOT NULL
    OR NEW.`motivo_cancelacion` IS NOT NULL
  ) THEN
    SIGNAL SQLSTATE '45000'
      SET MESSAGE_TEXT = 'Un pago en borrador no puede contener datos de procesamiento o cancelacion';
  END IF;
END$$

CREATE TRIGGER `trg_aplicaciones_pago_validacion_bi`
BEFORE INSERT ON `aplicaciones_pago`
FOR EACH ROW
BEGIN
  DECLARE v_saldo_factura DECIMAL(14,4) DEFAULT 0;
  DECLARE v_saldo_pago DECIMAL(14,4) DEFAULT 0;
  DECLARE v_pago_id INT;
  DECLARE v_factura_id INT;

  SELECT p.`id`
  INTO v_pago_id
  FROM `pagos` p
  WHERE p.`id` = NEW.`pago_id`
  FOR UPDATE;

  SELECT f.`id`
  INTO v_factura_id
  FROM `facturas_proveedor` f
  WHERE f.`id` = NEW.`factura_id`
  FOR UPDATE;

  IF NOT EXISTS (
    SELECT 1
    FROM `pagos` p
    JOIN `facturas_proveedor` f
      ON f.`empresa_id` = p.`empresa_id`
      AND f.`proveedor_id` = p.`proveedor_id`
      AND f.`moneda` = p.`moneda`
    WHERE p.`id` = NEW.`pago_id`
      AND p.`estado` = 'borrador'
      AND f.`id` = NEW.`factura_id`
      AND f.`estado` = 'aprobada'
  ) THEN
    SIGNAL SQLSTATE '45000'
      SET MESSAGE_TEXT = 'El pago y la factura deben coincidir en empresa, proveedor y moneda; la factura debe estar aprobada';
  END IF;

  SELECT f.`total` - COALESCE(SUM(
    CASE WHEN p.`estado` <> 'cancelado' THEN ap.`monto_aplicado` ELSE 0 END
  ), 0)
  INTO v_saldo_factura
  FROM `facturas_proveedor` f
  LEFT JOIN `aplicaciones_pago` ap ON ap.`factura_id` = f.`id`
  LEFT JOIN `pagos` p ON p.`id` = ap.`pago_id`
  WHERE f.`id` = NEW.`factura_id`
  GROUP BY f.`id`
  FOR UPDATE;

  SELECT p.`monto` - COALESCE(SUM(ap.`monto_aplicado`), 0)
  INTO v_saldo_pago
  FROM `pagos` p
  LEFT JOIN `aplicaciones_pago` ap ON ap.`pago_id` = p.`id`
  WHERE p.`id` = NEW.`pago_id`
  GROUP BY p.`id`
  FOR UPDATE;

  IF NEW.`monto_aplicado` > v_saldo_factura
    OR NEW.`monto_aplicado` > v_saldo_pago THEN
    SIGNAL SQLSTATE '45000'
      SET MESSAGE_TEXT = 'La aplicacion excede el saldo de la factura o del pago';
  END IF;
END$$

CREATE TRIGGER `trg_aplicaciones_pago_validacion_bu`
BEFORE UPDATE ON `aplicaciones_pago`
FOR EACH ROW
BEGIN
  DECLARE v_saldo_factura DECIMAL(14,4) DEFAULT 0;
  DECLARE v_saldo_pago DECIMAL(14,4) DEFAULT 0;
  DECLARE v_pago_id INT;
  DECLARE v_factura_id INT;

  IF NEW.`pago_id` <> OLD.`pago_id` OR NEW.`factura_id` <> OLD.`factura_id` THEN
    SIGNAL SQLSTATE '45000'
      SET MESSAGE_TEXT = 'La aplicacion no se puede mover a otro pago o factura';
  END IF;

  SELECT p.`id`
  INTO v_pago_id
  FROM `pagos` p
  WHERE p.`id` = NEW.`pago_id`
  FOR UPDATE;

  SELECT f.`id`
  INTO v_factura_id
  FROM `facturas_proveedor` f
  WHERE f.`id` = NEW.`factura_id`
  FOR UPDATE;

  IF NOT EXISTS (
    SELECT 1
    FROM `pagos` p
    JOIN `facturas_proveedor` f
      ON f.`empresa_id` = p.`empresa_id`
      AND f.`proveedor_id` = p.`proveedor_id`
      AND f.`moneda` = p.`moneda`
    WHERE p.`id` = NEW.`pago_id`
      AND p.`estado` = 'borrador'
      AND f.`id` = NEW.`factura_id`
      AND f.`estado` = 'aprobada'
  ) THEN
    SIGNAL SQLSTATE '45000'
      SET MESSAGE_TEXT = 'Solo se pueden ajustar aplicaciones de pagos en borrador a facturas aprobadas compatibles';
  END IF;

  SELECT f.`total` - COALESCE(SUM(
    CASE WHEN p.`estado` <> 'cancelado' THEN ap.`monto_aplicado` ELSE 0 END
  ), 0)
  INTO v_saldo_factura
  FROM `facturas_proveedor` f
  LEFT JOIN `aplicaciones_pago` ap
    ON ap.`factura_id` = f.`id` AND ap.`id` <> OLD.`id`
  LEFT JOIN `pagos` p ON p.`id` = ap.`pago_id`
  WHERE f.`id` = NEW.`factura_id`
  GROUP BY f.`id`
  FOR UPDATE;

  SELECT p.`monto` - COALESCE(SUM(ap.`monto_aplicado`), 0)
  INTO v_saldo_pago
  FROM `pagos` p
  LEFT JOIN `aplicaciones_pago` ap
    ON ap.`pago_id` = p.`id` AND ap.`id` <> OLD.`id`
  WHERE p.`id` = NEW.`pago_id`
  GROUP BY p.`id`
  FOR UPDATE;

  IF NEW.`monto_aplicado` > v_saldo_factura
    OR NEW.`monto_aplicado` > v_saldo_pago THEN
    SIGNAL SQLSTATE '45000'
      SET MESSAGE_TEXT = 'La aplicacion excede el saldo de la factura o del pago';
  END IF;
END$$

CREATE TRIGGER `trg_aplicaciones_pago_validacion_bd`
BEFORE DELETE ON `aplicaciones_pago`
FOR EACH ROW
BEGIN
  DECLARE v_pago_id INT;

  SELECT p.`id`
  INTO v_pago_id
  FROM `pagos` p
  WHERE p.`id` = OLD.`pago_id`
  FOR UPDATE;

  IF NOT EXISTS (
    SELECT 1 FROM `pagos`
    WHERE `id` = OLD.`pago_id`
      AND `estado` = 'borrador'
  ) THEN
    SIGNAL SQLSTATE '45000'
      SET MESSAGE_TEXT = 'Solo se pueden eliminar aplicaciones de un pago en borrador';
  END IF;
END$$

CREATE TRIGGER `trg_pagos_historial_ai`
AFTER INSERT ON `pagos`
FOR EACH ROW
BEGIN
  INSERT INTO `historial_estados` (
    `entidad`, `entidad_id`, `estado_nuevo`, `usuario_id`
  ) VALUES (
    'pago', NEW.`id`, NEW.`estado`, NEW.`created_by`
  );
END$$

CREATE TRIGGER `trg_pagos_historial_au`
AFTER UPDATE ON `pagos`
FOR EACH ROW
BEGIN
  IF NEW.`estado` <> OLD.`estado` THEN
    INSERT INTO `historial_estados` (
      `entidad`, `entidad_id`, `estado_anterior`, `estado_nuevo`, `usuario_id`, `comentario`
    ) VALUES (
      'pago', NEW.`id`, OLD.`estado`, NEW.`estado`,
      COALESCE(NEW.`cancelado_por`, NEW.`procesado_por`, NEW.`created_by`),
      NEW.`motivo_cancelacion`
    );
  END IF;
END$$

CREATE TRIGGER `trg_pagos_validacion_bd`
BEFORE DELETE ON `pagos`
FOR EACH ROW
BEGIN
  IF OLD.`estado` <> 'borrador' THEN
    SIGNAL SQLSTATE '45000'
      SET MESSAGE_TEXT = 'Los pagos procesados o cancelados no se eliminan fisicamente';
  END IF;
END$$

CREATE TRIGGER `trg_solicitudes_inventario_validacion_bi`
BEFORE INSERT ON `solicitudes_inventario`
FOR EACH ROW
BEGIN
  IF NEW.`estado` <> 'pendiente_aprobacion' THEN
    SIGNAL SQLSTATE '45000'
      SET MESSAGE_TEXT = 'Una solicitud de inventario debe iniciar pendiente de aprobacion';
  END IF;

  IF NOT EXISTS (
    SELECT 1
    FROM `almacenes` a
    JOIN `usuario_empresas` ue ON ue.`empresa_id` = a.`empresa_id`
    JOIN `usuarios` u ON u.`id` = ue.`usuario_id`
    WHERE a.`id` = NEW.`almacen_origen_id`
      AND a.`empresa_id` = NEW.`empresa_id`
      AND a.`activo` = true
      AND ue.`usuario_id` = NEW.`solicitante_id`
      AND u.`activo` = true
  ) THEN
    SIGNAL SQLSTATE '45000'
      SET MESSAGE_TEXT = 'El solicitante debe pertenecer a la empresa del almacen origen activo';
  END IF;

  IF NEW.`tipo` = 'traspaso' AND NOT EXISTS (
    SELECT 1
    FROM `almacenes`
    WHERE `id` = NEW.`almacen_destino_id`
      AND `empresa_id` = NEW.`empresa_id`
      AND `activo` = true
      AND `id` <> NEW.`almacen_origen_id`
  ) THEN
    SIGNAL SQLSTATE '45000'
      SET MESSAGE_TEXT = 'El almacen destino del traspaso debe estar activo y ser distinto del origen';
  END IF;

  IF NEW.`tipo` = 'consumo_interno' AND NOT EXISTS (
    SELECT 1
    FROM `centros_costos`
    WHERE `id` = NEW.`centro_costo_id`
      AND `empresa_id` = NEW.`empresa_id`
      AND `activo` = true
  ) THEN
    SIGNAL SQLSTATE '45000'
      SET MESSAGE_TEXT = 'El centro de costo debe estar activo y pertenecer a la empresa';
  END IF;
END$$

CREATE TRIGGER `trg_solicitudes_inventario_validacion_bu`
BEFORE UPDATE ON `solicitudes_inventario`
FOR EACH ROW
BEGIN
  IF OLD.`estado` IN ('rechazada', 'completada', 'completada_parcial', 'cancelada') THEN
    SIGNAL SQLSTATE '45000'
      SET MESSAGE_TEXT = 'Una solicitud de inventario cerrada es inmutable';
  END IF;

  IF NEW.`folio` <> OLD.`folio`
    OR NEW.`empresa_id` <> OLD.`empresa_id`
    OR NEW.`tipo` <> OLD.`tipo`
    OR NEW.`almacen_origen_id` <> OLD.`almacen_origen_id`
    OR NOT (NEW.`almacen_destino_id` <=> OLD.`almacen_destino_id`)
    OR NOT (NEW.`centro_costo_id` <=> OLD.`centro_costo_id`)
    OR NEW.`solicitante_id` <> OLD.`solicitante_id`
    OR NEW.`fecha_solicitud` <> OLD.`fecha_solicitud`
    OR NEW.`created_by` <> OLD.`created_by` THEN
    SIGNAL SQLSTATE '45000'
      SET MESSAGE_TEXT = 'Los datos de origen y destino de la solicitud son inmutables';
  END IF;

  IF OLD.`estado` <> 'pendiente_aprobacion' AND (
    NOT (NEW.`decidido_por` <=> OLD.`decidido_por`)
    OR NOT (NEW.`fecha_decision` <=> OLD.`fecha_decision`)
    OR NOT (NEW.`motivo_rechazo` <=> OLD.`motivo_rechazo`)
  ) THEN
    SIGNAL SQLSTATE '45000'
      SET MESSAGE_TEXT = 'Los datos de aprobacion de una solicitud son inmutables despues de decidirse';
  END IF;

  IF OLD.`estado` = 'en_transito' AND (
    NOT (NEW.`despachado_por` <=> OLD.`despachado_por`)
    OR NOT (NEW.`fecha_despacho` <=> OLD.`fecha_despacho`)
  ) THEN
    SIGNAL SQLSTATE '45000'
      SET MESSAGE_TEXT = 'Los datos de despacho de un traspaso son inmutables';
  END IF;

  IF NEW.`estado` <> OLD.`estado` AND NOT (
    (OLD.`estado` = 'pendiente_aprobacion' AND NEW.`estado` IN ('aprobada', 'rechazada', 'cancelada'))
    OR (OLD.`estado` = 'aprobada' AND NEW.`estado` IN (
      'en_transito', 'completada', 'completada_parcial', 'cancelada'
    ))
    OR (OLD.`estado` = 'en_transito' AND NEW.`estado` IN ('completada', 'completada_parcial'))
  ) THEN
    SIGNAL SQLSTATE '45000'
      SET MESSAGE_TEXT = 'Transicion de estado de solicitud de inventario no permitida';
  END IF;

  IF NEW.`estado` = OLD.`estado` AND (
    NOT (NEW.`decidido_por` <=> OLD.`decidido_por`)
    OR NOT (NEW.`fecha_decision` <=> OLD.`fecha_decision`)
    OR NOT (NEW.`despachado_por` <=> OLD.`despachado_por`)
    OR NOT (NEW.`fecha_despacho` <=> OLD.`fecha_despacho`)
    OR NOT (NEW.`recibido_por` <=> OLD.`recibido_por`)
    OR NOT (NEW.`fecha_recepcion` <=> OLD.`fecha_recepcion`)
    OR NOT (NEW.`motivo_rechazo` <=> OLD.`motivo_rechazo`)
    OR NOT (NEW.`motivo_cancelacion` <=> OLD.`motivo_cancelacion`)
  ) THEN
    SIGNAL SQLSTATE '45000'
      SET MESSAGE_TEXT = 'Los datos de aprobacion, despacho y recepcion solo cambian durante una transicion de estado';
  END IF;

  IF OLD.`estado` = 'pendiente_aprobacion'
    AND NEW.`estado` IN ('aprobada', 'rechazada') THEN
    IF NOT EXISTS (
      SELECT 1 FROM `solicitudes_inventario_detalle`
      WHERE `solicitud_id` = NEW.`id`
    ) THEN
      SIGNAL SQLSTATE '45000'
        SET MESSAGE_TEXT = 'La solicitud de inventario requiere al menos un producto';
    END IF;

    IF NEW.`decidido_por` IS NULL OR NOT EXISTS (
      SELECT 1
      FROM `usuario_empresas` ue
      JOIN `usuarios` u ON u.`id` = ue.`usuario_id`
      WHERE ue.`empresa_id` = NEW.`empresa_id`
        AND ue.`usuario_id` = NEW.`decidido_por`
        AND u.`activo` = true
    ) THEN
      SIGNAL SQLSTATE '45000'
        SET MESSAGE_TEXT = 'La aprobacion requiere un usuario activo de la empresa';
    END IF;
    SET NEW.`fecha_decision` = CURRENT_TIMESTAMP;

    IF NEW.`estado` = 'rechazada'
      AND (NEW.`motivo_rechazo` IS NULL OR TRIM(NEW.`motivo_rechazo`) = '') THEN
      SIGNAL SQLSTATE '45000'
        SET MESSAGE_TEXT = 'El rechazo requiere un motivo';
    END IF;
  END IF;

  IF NEW.`estado` = 'cancelada' AND OLD.`estado` IN ('pendiente_aprobacion', 'aprobada') THEN
    IF NEW.`updated_by` IS NULL
      OR NEW.`motivo_cancelacion` IS NULL
      OR TRIM(NEW.`motivo_cancelacion`) = ''
      OR NOT EXISTS (
        SELECT 1
        FROM `usuario_empresas` ue
        JOIN `usuarios` u ON u.`id` = ue.`usuario_id`
        WHERE ue.`empresa_id` = NEW.`empresa_id`
          AND ue.`usuario_id` = NEW.`updated_by`
          AND u.`activo` = true
      )
      OR EXISTS (
        SELECT 1 FROM `movimientos_inventario`
        WHERE `solicitud_inventario_detalle_id` IN (
          SELECT `id` FROM `solicitudes_inventario_detalle`
          WHERE `solicitud_id` = NEW.`id`
        )
      ) THEN
      SIGNAL SQLSTATE '45000'
        SET MESSAGE_TEXT = 'La cancelacion requiere motivo y solo se permite antes de mover existencias';
    END IF;
  END IF;

  IF NEW.`estado` = 'en_transito' AND OLD.`estado` = 'aprobada' THEN
    IF NEW.`tipo` <> 'traspaso'
      OR NEW.`despachado_por` IS NULL
      OR NOT EXISTS (
        SELECT 1
        FROM `usuario_empresas` ue
        JOIN `usuarios` u ON u.`id` = ue.`usuario_id`
        WHERE ue.`empresa_id` = NEW.`empresa_id`
          AND ue.`usuario_id` = NEW.`despachado_por`
          AND u.`activo` = true
      )
      OR NOT EXISTS (
        SELECT 1 FROM `movimientos_inventario` m
        JOIN `solicitudes_inventario_detalle` sid
          ON sid.`id` = m.`solicitud_inventario_detalle_id`
        WHERE sid.`solicitud_id` = NEW.`id`
          AND m.`etapa_solicitud` = 'surtido'
          AND m.`tipo` = 'salida'
      ) THEN
      SIGNAL SQLSTATE '45000'
        SET MESSAGE_TEXT = 'El traspaso requiere productos despachados y un responsable activo';
    END IF;
    SET NEW.`fecha_despacho` = CURRENT_TIMESTAMP;
  END IF;

  IF NEW.`estado` IN ('completada', 'completada_parcial') THEN
    IF NEW.`tipo` = 'consumo_interno'
      AND OLD.`estado` = 'aprobada' THEN
      IF NEW.`despachado_por` IS NULL
        OR NOT EXISTS (
          SELECT 1
          FROM `usuario_empresas` ue
          JOIN `usuarios` u ON u.`id` = ue.`usuario_id`
          WHERE ue.`empresa_id` = NEW.`empresa_id`
            AND ue.`usuario_id` = NEW.`despachado_por`
            AND u.`activo` = true
        ) THEN
        SIGNAL SQLSTATE '45000'
          SET MESSAGE_TEXT = 'El surtido requiere un responsable activo de la empresa';
      END IF;
      SET NEW.`fecha_despacho` = CURRENT_TIMESTAMP;

      IF NEW.`estado` = 'completada' AND EXISTS (
        SELECT 1
        FROM `solicitudes_inventario_detalle` sid
        WHERE sid.`solicitud_id` = NEW.`id`
          AND COALESCE((
            SELECT SUM(m.`cantidad`) FROM `movimientos_inventario` m
            WHERE m.`solicitud_inventario_detalle_id` = sid.`id`
              AND m.`etapa_solicitud` = 'surtido'
          ), 0) <> sid.`cantidad_solicitada`
      ) THEN
        SIGNAL SQLSTATE '45000'
          SET MESSAGE_TEXT = 'La solicitud solo puede completarse si se surtieron todas las cantidades';
      END IF;

      IF NEW.`estado` = 'completada_parcial' AND NOT EXISTS (
        SELECT 1
        FROM `solicitudes_inventario_detalle` sid
        WHERE sid.`solicitud_id` = NEW.`id`
          AND COALESCE((
            SELECT SUM(m.`cantidad`) FROM `movimientos_inventario` m
            WHERE m.`solicitud_inventario_detalle_id` = sid.`id`
              AND m.`etapa_solicitud` = 'surtido'
          ), 0) < sid.`cantidad_solicitada`
      ) THEN
        SIGNAL SQLSTATE '45000'
          SET MESSAGE_TEXT = 'La solicitud no tiene cantidades pendientes para cerrarse parcialmente';
      END IF;
    ELSEIF NEW.`tipo` = 'traspaso'
      AND OLD.`estado` = 'aprobada'
      AND NEW.`estado` = 'completada_parcial' THEN
      IF NEW.`despachado_por` IS NULL
        OR NOT EXISTS (
          SELECT 1 FROM `usuario_empresas` ue
          JOIN `usuarios` u ON u.`id` = ue.`usuario_id`
          WHERE ue.`empresa_id` = NEW.`empresa_id`
            AND ue.`usuario_id` = NEW.`despachado_por`
            AND u.`activo` = true
        )
        OR EXISTS (
          SELECT 1
          FROM `movimientos_inventario` m
          JOIN `solicitudes_inventario_detalle` sid
            ON sid.`id` = m.`solicitud_inventario_detalle_id`
          WHERE sid.`solicitud_id` = NEW.`id`
        ) THEN
        SIGNAL SQLSTATE '45000'
            SET MESSAGE_TEXT = 'Solo se puede cerrar como parcial sin surtido cuando no hay movimientos registrados';
      END IF;
      SET NEW.`fecha_despacho` = CURRENT_TIMESTAMP;
    ELSEIF NEW.`tipo` = 'traspaso'
      AND OLD.`estado` = 'en_transito' THEN
      IF NEW.`recibido_por` IS NULL OR NOT EXISTS (
        SELECT 1
        FROM `usuario_empresas` ue
        JOIN `usuarios` u ON u.`id` = ue.`usuario_id`
        WHERE ue.`empresa_id` = NEW.`empresa_id`
          AND ue.`usuario_id` = NEW.`recibido_por`
          AND u.`activo` = true
      ) THEN
        SIGNAL SQLSTATE '45000'
          SET MESSAGE_TEXT = 'La recepcion del traspaso requiere un usuario activo de la empresa';
      END IF;
      SET NEW.`fecha_recepcion` = CURRENT_TIMESTAMP;

      IF EXISTS (
        SELECT 1
        FROM `solicitudes_inventario_detalle` sid
        WHERE sid.`solicitud_id` = NEW.`id`
          AND COALESCE((
            SELECT SUM(m.`cantidad`) FROM `movimientos_inventario` m
            WHERE m.`solicitud_inventario_detalle_id` = sid.`id`
              AND m.`etapa_solicitud` = 'surtido'
          ), 0) <> COALESCE((
            SELECT SUM(m.`cantidad`) FROM `movimientos_inventario` m
            WHERE m.`solicitud_inventario_detalle_id` = sid.`id`
              AND m.`etapa_solicitud` = 'recepcion_traspaso'
          ), 0)
      ) THEN
        SIGNAL SQLSTATE '45000'
          SET MESSAGE_TEXT = 'El traspaso no se puede cerrar hasta confirmar todas las cantidades despachadas';
      END IF;

      IF NEW.`estado` = 'completada' AND EXISTS (
        SELECT 1
        FROM `solicitudes_inventario_detalle` sid
        WHERE sid.`solicitud_id` = NEW.`id`
          AND COALESCE((
            SELECT SUM(m.`cantidad`) FROM `movimientos_inventario` m
            WHERE m.`solicitud_inventario_detalle_id` = sid.`id`
              AND m.`etapa_solicitud` = 'recepcion_traspaso'
          ), 0) <> sid.`cantidad_solicitada`
      ) THEN
        SIGNAL SQLSTATE '45000'
          SET MESSAGE_TEXT = 'El traspaso solo puede completarse si se recibieron todas las cantidades solicitadas';
      END IF;

      IF NEW.`estado` = 'completada_parcial' AND NOT EXISTS (
        SELECT 1
        FROM `solicitudes_inventario_detalle` sid
        WHERE sid.`solicitud_id` = NEW.`id`
          AND COALESCE((
            SELECT SUM(m.`cantidad`) FROM `movimientos_inventario` m
            WHERE m.`solicitud_inventario_detalle_id` = sid.`id`
              AND m.`etapa_solicitud` = 'recepcion_traspaso'
          ), 0) < sid.`cantidad_solicitada`
      ) THEN
        SIGNAL SQLSTATE '45000'
          SET MESSAGE_TEXT = 'El traspaso no tiene cantidades pendientes para cerrarse parcialmente';
      END IF;
    ELSE
      SIGNAL SQLSTATE '45000'
        SET MESSAGE_TEXT = 'La solicitud no puede completarse desde este estado';
    END IF;
  END IF;
END$$

CREATE TRIGGER `trg_solicitudes_inventario_bd`
BEFORE DELETE ON `solicitudes_inventario`
FOR EACH ROW
BEGIN
  SIGNAL SQLSTATE '45000'
    SET MESSAGE_TEXT = 'Las solicitudes de inventario no se eliminan; use cancelacion';
END$$

CREATE TRIGGER `trg_solicitudes_inventario_detalle_bi`
BEFORE INSERT ON `solicitudes_inventario_detalle`
FOR EACH ROW
BEGIN
  IF NOT EXISTS (
    SELECT 1
    FROM `solicitudes_inventario` si
    JOIN `productos` p
      ON p.`id` = NEW.`producto_id`
      AND p.`empresa_id` = si.`empresa_id`
    WHERE si.`id` = NEW.`solicitud_id`
      AND si.`estado` = 'pendiente_aprobacion'
      AND p.`activo` = true
      AND p.`controla_inventario` = true
  ) THEN
    SIGNAL SQLSTATE '45000'
      SET MESSAGE_TEXT = 'El detalle requiere un producto inventariable activo de la empresa y una solicitud pendiente';
  END IF;
END$$

CREATE TRIGGER `trg_solicitudes_inventario_detalle_bu`
BEFORE UPDATE ON `solicitudes_inventario_detalle`
FOR EACH ROW
BEGIN
  IF NEW.`solicitud_id` <> OLD.`solicitud_id`
    OR NEW.`producto_id` <> OLD.`producto_id` THEN
    SIGNAL SQLSTATE '45000'
      SET MESSAGE_TEXT = 'No se puede mover un producto a otra solicitud';
  END IF;

  IF NOT EXISTS (
    SELECT 1 FROM `solicitudes_inventario`
    WHERE `id` = OLD.`solicitud_id`
      AND `estado` = 'pendiente_aprobacion'
  ) THEN
    SIGNAL SQLSTATE '45000'
      SET MESSAGE_TEXT = 'Solo se pueden editar detalles de solicitudes pendientes de aprobacion';
  END IF;
END$$

CREATE TRIGGER `trg_solicitudes_inventario_detalle_bd`
BEFORE DELETE ON `solicitudes_inventario_detalle`
FOR EACH ROW
BEGIN
  IF NOT EXISTS (
    SELECT 1 FROM `solicitudes_inventario`
    WHERE `id` = OLD.`solicitud_id`
      AND `estado` = 'pendiente_aprobacion'
  ) THEN
    SIGNAL SQLSTATE '45000'
      SET MESSAGE_TEXT = 'Solo se pueden eliminar detalles de solicitudes pendientes de aprobacion';
  END IF;
END$$

CREATE TRIGGER `trg_solicitudes_inventario_historial_ai`
AFTER INSERT ON `solicitudes_inventario`
FOR EACH ROW
BEGIN
  INSERT INTO `historial_estados` (
    `entidad`, `entidad_id`, `estado_nuevo`, `usuario_id`
  ) VALUES (
    'solicitud_inventario', NEW.`id`, NEW.`estado`, NEW.`created_by`
  );
END$$

CREATE TRIGGER `trg_solicitudes_inventario_historial_au`
AFTER UPDATE ON `solicitudes_inventario`
FOR EACH ROW
BEGIN
  IF NEW.`estado` <> OLD.`estado` THEN
    INSERT INTO `historial_estados` (
      `entidad`, `entidad_id`, `estado_anterior`, `estado_nuevo`, `usuario_id`, `comentario`
    ) VALUES (
      'solicitud_inventario', NEW.`id`, OLD.`estado`, NEW.`estado`,
      COALESCE(
        NEW.`updated_by`,
        NEW.`recibido_por`,
        NEW.`despachado_por`,
        NEW.`decidido_por`,
        NEW.`solicitante_id`
      ),
      COALESCE(NEW.`motivo_cancelacion`, NEW.`motivo_rechazo`, NEW.`comentario`)
    );
  END IF;
END$$

DELIMITER ;

DELIMITER $$

CREATE TRIGGER `trg_cotizacion_impuesto_bi`
BEFORE INSERT ON `conceptos_cotizacion_impuestos`
FOR EACH ROW
BEGIN
  IF NOT EXISTS (
    SELECT 1
    FROM `conceptos_cotizacion` cc
    JOIN `cotizaciones` c ON c.`id` = cc.`cotizacion_id`
    WHERE cc.`id` = NEW.`concepto_cotizacion_id`
      AND cc.`deleted_at` IS NULL
      AND c.`estado` = 'borrador'
      AND c.`deleted_at` IS NULL
  ) THEN
    SIGNAL SQLSTATE '45000'
      SET MESSAGE_TEXT = 'Los impuestos solo se pueden agregar a conceptos de cotizacion en borrador';
  END IF;
END$$

CREATE TRIGGER `trg_cotizacion_impuesto_bu`
BEFORE UPDATE ON `conceptos_cotizacion_impuestos`
FOR EACH ROW
BEGIN
  IF NEW.`concepto_cotizacion_id` <> OLD.`concepto_cotizacion_id`
    OR NOT EXISTS (
      SELECT 1
      FROM `conceptos_cotizacion` cc
      JOIN `cotizaciones` c ON c.`id` = cc.`cotizacion_id`
      WHERE cc.`id` = NEW.`concepto_cotizacion_id`
        AND cc.`deleted_at` IS NULL
        AND c.`estado` = 'borrador'
        AND c.`deleted_at` IS NULL
    ) THEN
    SIGNAL SQLSTATE '45000'
      SET MESSAGE_TEXT = 'El impuesto debe permanecer en un concepto de cotizacion en borrador';
  END IF;
END$$

CREATE TRIGGER `trg_cotizacion_impuesto_bd`
BEFORE DELETE ON `conceptos_cotizacion_impuestos`
FOR EACH ROW
BEGIN
  IF NOT EXISTS (
    SELECT 1
    FROM `conceptos_cotizacion` cc
    JOIN `cotizaciones` c ON c.`id` = cc.`cotizacion_id`
    WHERE cc.`id` = OLD.`concepto_cotizacion_id`
      AND cc.`deleted_at` IS NULL
      AND c.`estado` = 'borrador'
      AND c.`deleted_at` IS NULL
  ) THEN
    SIGNAL SQLSTATE '45000'
      SET MESSAGE_TEXT = 'Los impuestos solo se pueden eliminar de conceptos de cotizacion en borrador';
  END IF;
END$$

CREATE TRIGGER `trg_cotizacion_impuesto_ai`
AFTER INSERT ON `conceptos_cotizacion_impuestos`
FOR EACH ROW
BEGIN
  UPDATE `conceptos_cotizacion`
  SET
    `impuestos` = (SELECT COALESCE(SUM(`importe`), 0)
                   FROM `conceptos_cotizacion_impuestos`
                   WHERE `concepto_cotizacion_id` = NEW.`concepto_cotizacion_id`
                     AND `tipo_impuesto` = 'traslado'),
    `retenciones` = (SELECT COALESCE(SUM(`importe`), 0)
                     FROM `conceptos_cotizacion_impuestos`
                     WHERE `concepto_cotizacion_id` = NEW.`concepto_cotizacion_id`
                       AND `tipo_impuesto` = 'retencion')
  WHERE `id` = NEW.`concepto_cotizacion_id`;
END$$

CREATE TRIGGER `trg_cotizacion_impuesto_au`
AFTER UPDATE ON `conceptos_cotizacion_impuestos`
FOR EACH ROW
BEGIN
  UPDATE `conceptos_cotizacion`
  SET
    `impuestos` = (SELECT COALESCE(SUM(`importe`), 0)
                   FROM `conceptos_cotizacion_impuestos`
                   WHERE `concepto_cotizacion_id` = NEW.`concepto_cotizacion_id`
                     AND `tipo_impuesto` = 'traslado'),
    `retenciones` = (SELECT COALESCE(SUM(`importe`), 0)
                     FROM `conceptos_cotizacion_impuestos`
                     WHERE `concepto_cotizacion_id` = NEW.`concepto_cotizacion_id`
                       AND `tipo_impuesto` = 'retencion')
  WHERE `id` = NEW.`concepto_cotizacion_id`;
END$$

CREATE TRIGGER `trg_cotizacion_impuesto_ad`
AFTER DELETE ON `conceptos_cotizacion_impuestos`
FOR EACH ROW
BEGIN
  UPDATE `conceptos_cotizacion`
  SET
    `impuestos` = (SELECT COALESCE(SUM(`importe`), 0)
                   FROM `conceptos_cotizacion_impuestos`
                   WHERE `concepto_cotizacion_id` = OLD.`concepto_cotizacion_id`
                     AND `tipo_impuesto` = 'traslado'),
    `retenciones` = (SELECT COALESCE(SUM(`importe`), 0)
                     FROM `conceptos_cotizacion_impuestos`
                     WHERE `concepto_cotizacion_id` = OLD.`concepto_cotizacion_id`
                       AND `tipo_impuesto` = 'retencion')
  WHERE `id` = OLD.`concepto_cotizacion_id`;
END$$

CREATE TRIGGER `trg_orden_impuesto_bi`
BEFORE INSERT ON `conceptos_orden_impuestos`
FOR EACH ROW
BEGIN
  IF NOT EXISTS (
    SELECT 1
    FROM `conceptos_orden_compra` co
    JOIN `ordenes_compra` o ON o.`id` = co.`orden_compra_id`
    JOIN `conceptos_cotizacion` cc ON cc.`id` = co.`concepto_cotizacion_id`
    JOIN `conceptos_cotizacion_impuestos` ci
      ON ci.`id` = NEW.`concepto_cotizacion_impuesto_id`
      AND ci.`concepto_cotizacion_id` = cc.`id`
    WHERE co.`id` = NEW.`concepto_orden_id`
      AND co.`deleted_at` IS NULL
      AND o.`estado` = 'borrador'
      AND o.`deleted_at` IS NULL
      AND cc.`cantidad` > 0
      AND NEW.`codigo_impuesto` = ci.`codigo_impuesto`
      AND NEW.`tipo_impuesto` = ci.`tipo_impuesto`
      AND NEW.`tipo_factor` = ci.`tipo_factor`
      AND NEW.`tasa_cuota` <=> ci.`tasa_cuota`
      AND NEW.`base` = ROUND(ci.`base` * co.`cantidad` / cc.`cantidad`, 4)
      AND NEW.`importe` = CASE ci.`tipo_factor`
        WHEN 'tasa' THEN ROUND(NEW.`base` * ci.`tasa_cuota` / 100, 4)
        WHEN 'cuota' THEN ROUND(NEW.`base` * ci.`tasa_cuota`, 4)
        ELSE 0
      END
  ) THEN
    SIGNAL SQLSTATE '45000'
      SET MESSAGE_TEXT = 'El impuesto de orden debe conservar el impuesto cotizado y prorratearse por cantidad';
  END IF;
END$$

CREATE TRIGGER `trg_orden_impuesto_bu`
BEFORE UPDATE ON `conceptos_orden_impuestos`
FOR EACH ROW
BEGIN
  IF NEW.`concepto_orden_id` <> OLD.`concepto_orden_id`
    OR NEW.`concepto_cotizacion_impuesto_id` <> OLD.`concepto_cotizacion_impuesto_id`
    OR NOT EXISTS (
      SELECT 1
      FROM `conceptos_orden_compra` co
      JOIN `ordenes_compra` o ON o.`id` = co.`orden_compra_id`
      JOIN `conceptos_cotizacion` cc ON cc.`id` = co.`concepto_cotizacion_id`
      JOIN `conceptos_cotizacion_impuestos` ci
        ON ci.`id` = NEW.`concepto_cotizacion_impuesto_id`
        AND ci.`concepto_cotizacion_id` = cc.`id`
      WHERE co.`id` = NEW.`concepto_orden_id`
        AND co.`deleted_at` IS NULL
        AND o.`estado` = 'borrador'
        AND o.`deleted_at` IS NULL
        AND cc.`cantidad` > 0
        AND NEW.`codigo_impuesto` = ci.`codigo_impuesto`
        AND NEW.`tipo_impuesto` = ci.`tipo_impuesto`
        AND NEW.`tipo_factor` = ci.`tipo_factor`
        AND NEW.`tasa_cuota` <=> ci.`tasa_cuota`
        AND NEW.`base` = ROUND(ci.`base` * co.`cantidad` / cc.`cantidad`, 4)
        AND NEW.`importe` = CASE ci.`tipo_factor`
          WHEN 'tasa' THEN ROUND(NEW.`base` * ci.`tasa_cuota` / 100, 4)
          WHEN 'cuota' THEN ROUND(NEW.`base` * ci.`tasa_cuota`, 4)
          ELSE 0
        END
    ) THEN
    SIGNAL SQLSTATE '45000'
      SET MESSAGE_TEXT = 'El impuesto de orden es derivado de la cotizacion y la cantidad ordenada';
  END IF;
END$$

CREATE TRIGGER `trg_orden_impuesto_bd`
BEFORE DELETE ON `conceptos_orden_impuestos`
FOR EACH ROW
BEGIN
  SIGNAL SQLSTATE '45000'
    SET MESSAGE_TEXT = 'Los impuestos de orden son derivados; elimine o ajuste el concepto de la orden';
END$$

CREATE TRIGGER `trg_factura_impuesto_bi`
BEFORE INSERT ON `conceptos_factura_impuestos`
FOR EACH ROW
BEGIN
  IF NOT EXISTS (
    SELECT 1
    FROM `conceptos_factura` cf
    JOIN `facturas_proveedor` f ON f.`id` = cf.`factura_id`
    JOIN `conceptos_orden_compra` co ON co.`id` = cf.`concepto_orden_id`
    WHERE cf.`id` = NEW.`concepto_factura_id`
      AND f.`estado` = 'borrador'
      AND (NEW.`concepto_orden_impuesto_id` IS NULL OR EXISTS (
        SELECT 1
        FROM `conceptos_orden_impuestos` oi
        WHERE oi.`id` = NEW.`concepto_orden_impuesto_id`
          AND oi.`concepto_orden_id` = co.`id`
      ))
  ) THEN
    SIGNAL SQLSTATE '45000'
      SET MESSAGE_TEXT = 'El impuesto de factura debe pertenecer a un concepto de factura en borrador y corresponder a su orden';
  END IF;
END$$

CREATE TRIGGER `trg_factura_impuesto_bu`
BEFORE UPDATE ON `conceptos_factura_impuestos`
FOR EACH ROW
BEGIN
  IF NEW.`concepto_factura_id` <> OLD.`concepto_factura_id`
    OR NOT EXISTS (
      SELECT 1
      FROM `conceptos_factura` cf
      JOIN `facturas_proveedor` f ON f.`id` = cf.`factura_id`
      JOIN `conceptos_orden_compra` co ON co.`id` = cf.`concepto_orden_id`
      WHERE cf.`id` = NEW.`concepto_factura_id`
        AND f.`estado` = 'borrador'
        AND (NEW.`concepto_orden_impuesto_id` IS NULL OR EXISTS (
          SELECT 1
          FROM `conceptos_orden_impuestos` oi
          WHERE oi.`id` = NEW.`concepto_orden_impuesto_id`
            AND oi.`concepto_orden_id` = co.`id`
        ))
    ) THEN
    SIGNAL SQLSTATE '45000'
      SET MESSAGE_TEXT = 'El impuesto debe permanecer en el concepto de una factura en borrador';
  END IF;
END$$

CREATE TRIGGER `trg_factura_impuesto_bd`
BEFORE DELETE ON `conceptos_factura_impuestos`
FOR EACH ROW
BEGIN
  IF NOT EXISTS (
    SELECT 1
    FROM `conceptos_factura` cf
    JOIN `facturas_proveedor` f ON f.`id` = cf.`factura_id`
    WHERE cf.`id` = OLD.`concepto_factura_id`
      AND f.`estado` = 'borrador'
  ) THEN
    SIGNAL SQLSTATE '45000'
      SET MESSAGE_TEXT = 'Los impuestos solo se pueden eliminar de facturas en borrador';
  END IF;
END$$

CREATE TRIGGER `trg_factura_impuesto_ai`
AFTER INSERT ON `conceptos_factura_impuestos`
FOR EACH ROW
BEGIN
  UPDATE `conceptos_factura`
  SET
    `impuestos` = (SELECT COALESCE(SUM(`importe`), 0)
                   FROM `conceptos_factura_impuestos`
                   WHERE `concepto_factura_id` = NEW.`concepto_factura_id`
                     AND `tipo_impuesto` = 'traslado'),
    `retenciones` = (SELECT COALESCE(SUM(`importe`), 0)
                     FROM `conceptos_factura_impuestos`
                     WHERE `concepto_factura_id` = NEW.`concepto_factura_id`
                       AND `tipo_impuesto` = 'retencion')
  WHERE `id` = NEW.`concepto_factura_id`;
END$$

CREATE TRIGGER `trg_factura_impuesto_au`
AFTER UPDATE ON `conceptos_factura_impuestos`
FOR EACH ROW
BEGIN
  UPDATE `conceptos_factura`
  SET
    `impuestos` = (SELECT COALESCE(SUM(`importe`), 0)
                   FROM `conceptos_factura_impuestos`
                   WHERE `concepto_factura_id` = NEW.`concepto_factura_id`
                     AND `tipo_impuesto` = 'traslado'),
    `retenciones` = (SELECT COALESCE(SUM(`importe`), 0)
                     FROM `conceptos_factura_impuestos`
                     WHERE `concepto_factura_id` = NEW.`concepto_factura_id`
                       AND `tipo_impuesto` = 'retencion')
  WHERE `id` = NEW.`concepto_factura_id`;
END$$

CREATE TRIGGER `trg_factura_impuesto_ad`
AFTER DELETE ON `conceptos_factura_impuestos`
FOR EACH ROW
BEGIN
  UPDATE `conceptos_factura`
  SET
    `impuestos` = (SELECT COALESCE(SUM(`importe`), 0)
                   FROM `conceptos_factura_impuestos`
                   WHERE `concepto_factura_id` = OLD.`concepto_factura_id`
                     AND `tipo_impuesto` = 'traslado'),
    `retenciones` = (SELECT COALESCE(SUM(`importe`), 0)
                     FROM `conceptos_factura_impuestos`
                     WHERE `concepto_factura_id` = OLD.`concepto_factura_id`
                       AND `tipo_impuesto` = 'retencion')
  WHERE `id` = OLD.`concepto_factura_id`;
END$$

DELIMITER ;
