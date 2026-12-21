import * as __WEBPACK_EXTERNAL_MODULE_bcryptjs__ from "bcryptjs";
import * as __WEBPACK_EXTERNAL_MODULE_compression__ from "compression";
import * as __WEBPACK_EXTERNAL_MODULE_cookie_parser_591162dd__ from "cookie-parser";
import * as __WEBPACK_EXTERNAL_MODULE_crypto__ from "crypto";
import * as __WEBPACK_EXTERNAL_MODULE_dotenv__ from "dotenv";
import * as __WEBPACK_EXTERNAL_MODULE_express__ from "express";
import * as __WEBPACK_EXTERNAL_MODULE_express_fileupload_7aacc68d__ from "express-fileupload";
import * as __WEBPACK_EXTERNAL_MODULE_helmet__ from "helmet";
import * as __WEBPACK_EXTERNAL_MODULE_jose__ from "jose";
import * as __WEBPACK_EXTERNAL_MODULE_morgan__ from "morgan";
import * as __WEBPACK_EXTERNAL_MODULE_node_fs_promises_4a3ebc43__ from "node:fs/promises";
import * as __WEBPACK_EXTERNAL_MODULE_path__ from "path";
import * as __WEBPACK_EXTERNAL_MODULE_sequelize__ from "sequelize";
import * as __WEBPACK_EXTERNAL_MODULE_swagger_ui_express_613ebf08__ from "swagger-ui-express";
import * as __WEBPACK_EXTERNAL_MODULE_zod__ from "zod";
import { fileURLToPath as __WEBPACK_EXTERNAL_MODULE_url_fileURLToPath__ } from "url";
import { default as __WEBPACK_EXTERNAL_MODULE_nodemailer_default__ } from "nodemailer";
import { default as __WEBPACK_EXTERNAL_MODULE_pdfkit_default__ } from "pdfkit";
import { AsyncLocalStorage as __WEBPACK_EXTERNAL_MODULE_node_async_hooks_1fa35564_AsyncLocalStorage__ } from "node:async_hooks";
import { default as __WEBPACK_EXTERNAL_MODULE_cors_default__ } from "cors";
import { default as __WEBPACK_EXTERNAL_MODULE_express_rate_limit_c965cf1c_default__ } from "express-rate-limit";
import { randomUUID as __WEBPACK_EXTERNAL_MODULE_node_crypto_803ecaf5_randomUUID__ } from "node:crypto";
import { dirname as __WEBPACK_EXTERNAL_MODULE_node_path_02319fef_dirname__, join as __WEBPACK_EXTERNAL_MODULE_node_path_02319fef_join__ } from "node:path";
import { fileTypeFromBuffer as __WEBPACK_EXTERNAL_MODULE_file_type_732db32b_fileTypeFromBuffer__ } from "file-type";
import { default as __WEBPACK_EXTERNAL_MODULE_winston_default__ } from "winston";
import "winston-daily-rotate-file";
import { default as __WEBPACK_EXTERNAL_MODULE_chalk_default__ } from "chalk";
import { default as __WEBPACK_EXTERNAL_MODULE_swagger_jsdoc_4cc0b3b9_default__ } from "swagger-jsdoc";
/******/ var __webpack_modules__ = ({

/***/ 3139
(module, __unused_webpack_exports, __webpack_require__) {

var x = (y) => {
	var x = {}; __webpack_require__.d(x, y); return x
} 
var y = (x) => (() => (x))
module.exports = x({ ["default"]: () => (__WEBPACK_EXTERNAL_MODULE_bcryptjs__["default"]) });

/***/ },

/***/ 876
(module, __unused_webpack_exports, __webpack_require__) {

var x = (y) => {
	var x = {}; __webpack_require__.d(x, y); return x
} 
var y = (x) => (() => (x))
module.exports = x({ ["default"]: () => (__WEBPACK_EXTERNAL_MODULE_compression__["default"]) });

/***/ },

/***/ 3328
(module, __unused_webpack_exports, __webpack_require__) {

var x = (y) => {
	var x = {}; __webpack_require__.d(x, y); return x
} 
var y = (x) => (() => (x))
module.exports = x({ ["default"]: () => (__WEBPACK_EXTERNAL_MODULE_cookie_parser_591162dd__["default"]) });

/***/ },

/***/ 7823
(module, __unused_webpack_exports, __webpack_require__) {

var x = (y) => {
	var x = {}; __webpack_require__.d(x, y); return x
} 
var y = (x) => (() => (x))
module.exports = x({ ["default"]: () => (__WEBPACK_EXTERNAL_MODULE_crypto__["default"]) });

/***/ },

/***/ 5708
(module, __unused_webpack_exports, __webpack_require__) {

var x = (y) => {
	var x = {}; __webpack_require__.d(x, y); return x
} 
var y = (x) => (() => (x))
module.exports = x({ ["config"]: () => (__WEBPACK_EXTERNAL_MODULE_dotenv__.config), ["default"]: () => (__WEBPACK_EXTERNAL_MODULE_dotenv__["default"]) });

/***/ },

/***/ 2674
(module, __unused_webpack_exports, __webpack_require__) {

var x = (y) => {
	var x = {}; __webpack_require__.d(x, y); return x
} 
var y = (x) => (() => (x))
module.exports = x({ ["Router"]: () => (__WEBPACK_EXTERNAL_MODULE_express__.Router), ["default"]: () => (__WEBPACK_EXTERNAL_MODULE_express__["default"]) });

/***/ },

/***/ 1762
(module, __unused_webpack_exports, __webpack_require__) {

var x = (y) => {
	var x = {}; __webpack_require__.d(x, y); return x
} 
var y = (x) => (() => (x))
module.exports = x({ ["default"]: () => (__WEBPACK_EXTERNAL_MODULE_express_fileupload_7aacc68d__["default"]) });

/***/ },

/***/ 7979
(module, __unused_webpack_exports, __webpack_require__) {

var x = (y) => {
	var x = {}; __webpack_require__.d(x, y); return x
} 
var y = (x) => (() => (x))
module.exports = x({ ["default"]: () => (__WEBPACK_EXTERNAL_MODULE_helmet__["default"]) });

/***/ },

/***/ 7689
(module, __unused_webpack_exports, __webpack_require__) {

var x = (y) => {
	var x = {}; __webpack_require__.d(x, y); return x
} 
var y = (x) => (() => (x))
module.exports = x({ ["SignJWT"]: () => (__WEBPACK_EXTERNAL_MODULE_jose__.SignJWT), ["jwtVerify"]: () => (__WEBPACK_EXTERNAL_MODULE_jose__.jwtVerify) });

/***/ },

/***/ 8566
(module, __unused_webpack_exports, __webpack_require__) {

var x = (y) => {
	var x = {}; __webpack_require__.d(x, y); return x
} 
var y = (x) => (() => (x))
module.exports = x({ ["default"]: () => (__WEBPACK_EXTERNAL_MODULE_morgan__["default"]) });

/***/ },

/***/ 8298
(module, __unused_webpack_exports, __webpack_require__) {

var x = (y) => {
	var x = {}; __webpack_require__.d(x, y); return x
} 
var y = (x) => (() => (x))
module.exports = x({ ["mkdir"]: () => (__WEBPACK_EXTERNAL_MODULE_node_fs_promises_4a3ebc43__.mkdir), ["readFile"]: () => (__WEBPACK_EXTERNAL_MODULE_node_fs_promises_4a3ebc43__.readFile), ["unlink"]: () => (__WEBPACK_EXTERNAL_MODULE_node_fs_promises_4a3ebc43__.unlink), ["writeFile"]: () => (__WEBPACK_EXTERNAL_MODULE_node_fs_promises_4a3ebc43__.writeFile) });

/***/ },

/***/ 2521
(module, __unused_webpack_exports, __webpack_require__) {

var x = (y) => {
	var x = {}; __webpack_require__.d(x, y); return x
} 
var y = (x) => (() => (x))
module.exports = x({ ["default"]: () => (__WEBPACK_EXTERNAL_MODULE_path__["default"]), ["dirname"]: () => (__WEBPACK_EXTERNAL_MODULE_path__.dirname), ["join"]: () => (__WEBPACK_EXTERNAL_MODULE_path__.join) });

/***/ },

/***/ 8265
(module, __unused_webpack_exports, __webpack_require__) {

var x = (y) => {
	var x = {}; __webpack_require__.d(x, y); return x
} 
var y = (x) => (() => (x))
module.exports = x({ ["DataTypes"]: () => (__WEBPACK_EXTERNAL_MODULE_sequelize__.DataTypes), ["Op"]: () => (__WEBPACK_EXTERNAL_MODULE_sequelize__.Op), ["Sequelize"]: () => (__WEBPACK_EXTERNAL_MODULE_sequelize__.Sequelize) });

/***/ },

/***/ 3158
(module, __unused_webpack_exports, __webpack_require__) {

var x = (y) => {
	var x = {}; __webpack_require__.d(x, y); return x
} 
var y = (x) => (() => (x))
module.exports = x({ ["default"]: () => (__WEBPACK_EXTERNAL_MODULE_swagger_ui_express_613ebf08__["default"]) });

/***/ },

/***/ 2971
(module, __unused_webpack_exports, __webpack_require__) {

var x = (y) => {
	var x = {}; __webpack_require__.d(x, y); return x
} 
var y = (x) => (() => (x))
module.exports = x({ ["z"]: () => (__WEBPACK_EXTERNAL_MODULE_zod__.z) });

/***/ },

/***/ 777
(__unused_webpack___webpack_module__, __webpack_exports__, __webpack_require__) {

/* harmony export */ __webpack_require__.d(__webpack_exports__, {
/* harmony export */   A: () => (__WEBPACK_DEFAULT_EXPORT__)
/* harmony export */ });
/* harmony default export */ const __WEBPACK_DEFAULT_EXPORT__ = ({
  development: {
    nodeVersion: '24.14.0',
    env: {
      NODE_ENV: 'development',
      PORT: 3000,
      HOST: 'localhost'
    },
    build: {
      sourceMaps: false,
      minify: true,
      target: 'node24.0'
    }
  },
  production: {
    nodeVersion: '24.14.0',
    env: {
      NODE_ENV: 'production',
      PORT: process.env.PORT || process.env.PLESK_PORT || 3000,
      HOST: '0.0.0.0'
    },
    build: {
      sourceMaps: false,
      minify: true,
      target: 'node24.0'
    }
  },
  common: {
    appName: 'mezclas',
    logLevel: process.env.LOG_LEVEL || 'info',
    database: {
      dialect: 'mysql',
      logging: false
    }
  }
});

/***/ },

/***/ 9100
(__webpack_module__, __unused_webpack___webpack_exports__, __webpack_require__) {

__webpack_require__.a(__webpack_module__, async (__webpack_handle_async_dependencies__, __webpack_async_result__) => { try {
/* harmony import */ var _server_server_mjs__WEBPACK_IMPORTED_MODULE_0__ = __webpack_require__(2936);
/* harmony import */ var _config_env_mjs__WEBPACK_IMPORTED_MODULE_1__ = __webpack_require__(8754);
/* harmony import */ var _shared_utils_logger_js__WEBPACK_IMPORTED_MODULE_2__ = __webpack_require__(3176);
/* harmony import */ var _deploy_config_mjs__WEBPACK_IMPORTED_MODULE_3__ = __webpack_require__(777);
var __webpack_async_dependencies__ = __webpack_handle_async_dependencies__([_server_server_mjs__WEBPACK_IMPORTED_MODULE_0__]);
var __webpack_async_dependencies_result__ = (__webpack_async_dependencies__.then ? (await __webpack_async_dependencies__)() : __webpack_async_dependencies__);
_server_server_mjs__WEBPACK_IMPORTED_MODULE_0__ = __webpack_async_dependencies_result__[0];




const env = "production" || 0;
const config = {
  ..._deploy_config_mjs__WEBPACK_IMPORTED_MODULE_3__/* ["default"] */ .A.common,
  ..._deploy_config_mjs__WEBPACK_IMPORTED_MODULE_3__/* ["default"] */ .A[env]
};
async function bootstrap() {
  try {
    _shared_utils_logger_js__WEBPACK_IMPORTED_MODULE_2__/* ["default"] */ .A.info('Iniciando aplicación', {
      environment: env,
      nodeVersion: process.version,
      port: _config_env_mjs__WEBPACK_IMPORTED_MODULE_1__/* .envs */ .D.PORT
    });
    await (0,_server_server_mjs__WEBPACK_IMPORTED_MODULE_0__/* .startServer */ .U)({
      PORT: _config_env_mjs__WEBPACK_IMPORTED_MODULE_1__/* .envs */ .D.PORT,
      MODE: _config_env_mjs__WEBPACK_IMPORTED_MODULE_1__/* .envs */ .D.MODE,
      config
    });
    _shared_utils_logger_js__WEBPACK_IMPORTED_MODULE_2__/* ["default"] */ .A.info('✅ Servidor iniciado correctamente', {
      port: _config_env_mjs__WEBPACK_IMPORTED_MODULE_1__/* .envs */ .D.PORT,
      mode: _config_env_mjs__WEBPACK_IMPORTED_MODULE_1__/* .envs */ .D.MODE
    });
  } catch (error) {
    _shared_utils_logger_js__WEBPACK_IMPORTED_MODULE_2__/* ["default"] */ .A.error('Error al iniciar el servidor', {
      error: {
        message: error.message,
        stack: error.stack
      }
    });
    process.exit(1);
  }
}

// Manejo de errores no capturados
process.on('unhandledRejection', (reason, promise) => {
  _shared_utils_logger_js__WEBPACK_IMPORTED_MODULE_2__/* ["default"] */ .A.error('Unhandled Rejection', {
    reason,
    promise
  });
});
process.on('uncaughtException', error => {
  _shared_utils_logger_js__WEBPACK_IMPORTED_MODULE_2__/* ["default"] */ .A.error('Uncaught Exception', {
    error: {
      message: error.message,
      stack: error.stack
    }
  });
  process.exit(1);
});
bootstrap();
__webpack_async_result__();
} catch(e) { __webpack_async_result__(e); } });

/***/ },

/***/ 8754
(__unused_webpack___webpack_module__, __webpack_exports__, __webpack_require__) {


// EXPORTS
__webpack_require__.d(__webpack_exports__, {
  D: () => (/* binding */ envs)
});

// EXTERNAL MODULE: external "dotenv"
var external_dotenv_ = __webpack_require__(5708);
// EXTERNAL MODULE: external "path"
var external_path_ = __webpack_require__(2521);
;// ./src/config/nodeVersion.js
const versionAtLeast = (current, minimum) => {
  const parse = version => {
    const match = /^v?(\d+)\.(\d+)\.(\d+)/.exec(String(version));
    return match ? match.slice(1).map(Number) : null;
  };
  const actual = parse(current);
  const floor = parse(minimum);
  if (!actual || !floor) return false;
  for (let index = 0; index < 3; index += 1) {
    if (actual[index] > floor[index]) return true;
    if (actual[index] < floor[index]) return false;
  }
  return true;
};
;// ./src/config/env.mjs



const envPath = external_path_["default"].resolve(process.cwd(), '.env');
const validateNodeVersion = () => {
  const currentVersion = process.version;
  const isDevelopment = "production" === 'development';
  if (isDevelopment && !versionAtLeast(currentVersion, '21.6.2')) {
    console.warn('⚠️  Advertencia: Desarrollo requiere Node.js v21.6.2, pero se está usando', currentVersion);
    // throw new Error('Desarrollo requiere Node.js v21.6.2')
  }
  if (!isDevelopment && !versionAtLeast(currentVersion, '24.0.1')) {
    console.warn('⚠️  Advertencia: Producción requiere Node.js v24.0.1, pero se está usando', currentVersion);
    // throw new Error('Producción requiere Node.js v24.0.1')
  }
};

// Configuración según el entorno
const getEnvironmentConfig = () => {
  const isDevelopment = "production" === 'development';
  return {
    nodeVersion: isDevelopment ? '21.6.2' : '24.0.1',
    pool: {
      max: isDevelopment ? 10 : 20,
      min: isDevelopment ? 0 : 2,
      acquire: isDevelopment ? 120000 : 300000,
      idle: isDevelopment ? 20000 : 60000
    }
  };
};

// En src/config/env.mjs
const loadEnvVars = () => {
  if (false) // removed by dead control flow
{}
  const isPleskMode = process.env.PLESK_MODE === 'true';
  if (!isPleskMode) {
    external_dotenv_["default"].config({
      path: envPath
    });
    console.log('variables de desarrollo tomadas de archivo .env');
  } else {
    console.log('variables de entono del tomada del servidor:');
  }
  // Verificar variables críticas
};
// Cargar variables de entorno
loadEnvVars();

// este es un objeto que guarda nuestas variables de entorno para utilizarlas en nuestro proyecto
const envs = {
  PORT: parseInt(process.env.PORT),
  MODE: "production" || 0,
  CORS_ORIGINS: (process.env.CORS_ORIGINS ?? ( false ? 0 : '')).split(',').map(origin => origin.trim()).filter(Boolean),
  DB_CONFIG: {
    host: process.env.DB_HOST,
    user: process.env.DB_USER,
    password: process.env.DB_PASSWORD,
    database: process.env.DB_NAME,
    // Agregar configuración específica para Plesk
    ssl: process.env.DB_SSL_ENABLED === 'true' || false,
    pool: getEnvironmentConfig().pool
  },
  SECRET_JWT_KEY: process.env.SECRET_JWT_KEY,
  EMAIL_USER: process.env.EMAIL_USER,
  EMAIL_PASSWORD: process.env.EMAIL_PASSWORD,
  CRON_JOB_VALIDACIONES_PROGRAMADAS: process.env.CRON_JOB_VALIDACIONES_PROGRAMADAS,
  // Evolution API
  EVOLUTION_API_URL: process.env.EVOLUTION_API_URL,
  EVOLUTION_API_KEY: process.env.EVOLUTION_API_KEY,
  EVOLUTION_INSTANCE: process.env.EVOLUTION_INSTANCE,
  EVOAI_AGENT_TOKEN: process.env.EVOAI_AGENT_TOKEN,
  // Ollama
  OLLAMA_URL: process.env.OLLAMA_URL,
  OLLAMA_MODEL: process.env.OLLAMA_MODEL,
  // Backend URL para webhook
  MY_BACKEND_URL: process.env.MY_BACKEND_URL,
  // Agregar validación
  validate() {
    // Validar versión de Node.js
    validateNodeVersion();
    // Validar que SECRET_JWT_KEY sea una clave HMAC real, no un JWT
    if (this.SECRET_JWT_KEY && this.SECRET_JWT_KEY.startsWith('eyJ')) {
      throw new Error('SECRET_JWT_KEY parece ser un JWT, no una clave secreta. Genera una con crypto.randomBytes(64).toString("hex")');
    }
    if (!this.SECRET_JWT_KEY || this.SECRET_JWT_KEY.length < 32) {
      throw new Error('SECRET_JWT_KEY debe tener al menos 32 caracteres');
    }
  }
};

// Validar variables requeridas
envs.validate();

/***/ },

/***/ 9021
(__unused_webpack___webpack_module__, __webpack_exports__, __webpack_require__) {

/* harmony export */ __webpack_require__.d(__webpack_exports__, {
/* harmony export */   D: () => (/* binding */ loggerConfig)
/* harmony export */ });
const loggerConfig = {
  // Niveles de log por ambiente
  levels: {
    development: 'debug',
    test: 'info',
    production: 'warn'
  },
  levelColors: {
    error: 'red',
    logError: 'red',
    warn: 'yellow',
    info: 'blue',
    http: 'magenta',
    debug: 'gray',
    logModelOperation: 'gray'
  },
  logLevels: {
    error: 0,
    logError: 0,
    warn: 1,
    info: 2,
    http: 3,
    debug: 4,
    logModelOperation: 4
  },
  // Configuración de rotación de archivos
  rotation: {
    maxSize: '20m',
    maxFiles: '14d',
    compress: true
  },
  // Formato de salida
  format: {
    timestamp: 'YYYY-MM-DD HH:mm:ss',
    includeMeta: true,
    colorize: true
  },
  // Métricas y monitoreo
  metrics: {
    enabled: true,
    interval: 60000,
    // 1 minuto
    measurements: ['operationsPerSecond', 'errorRate', 'responseTime']
  },
  // Correlación de logs
  correlation: {
    enabled: true,
    headerName: 'X-Correlation-ID'
  }
};

/***/ },

/***/ 7364
(__webpack_module__, __webpack_exports__, __webpack_require__) {

__webpack_require__.a(__webpack_module__, async (__webpack_handle_async_dependencies__, __webpack_async_result__) => { try {
/* harmony export */ __webpack_require__.d(__webpack_exports__, {
/* harmony export */   i: () => (/* binding */ setupAssociations)
/* harmony export */ });
/* harmony import */ var _models_usuarios_js__WEBPACK_IMPORTED_MODULE_0__ = __webpack_require__(516);
/* harmony import */ var _models_roles_js__WEBPACK_IMPORTED_MODULE_1__ = __webpack_require__(7044);
/* harmony import */ var _models_permisos_js__WEBPACK_IMPORTED_MODULE_2__ = __webpack_require__(8309);
/* harmony import */ var _models_empresas_js__WEBPACK_IMPORTED_MODULE_3__ = __webpack_require__(2625);
/* harmony import */ var _models_usuario_empresas_js__WEBPACK_IMPORTED_MODULE_4__ = __webpack_require__(9496);
/* harmony import */ var _models_rol_permisos_js__WEBPACK_IMPORTED_MODULE_5__ = __webpack_require__(3587);
/* harmony import */ var _models_modulos_js__WEBPACK_IMPORTED_MODULE_6__ = __webpack_require__(3246);
/* harmony import */ var _models_acciones_js__WEBPACK_IMPORTED_MODULE_7__ = __webpack_require__(7860);
/* harmony import */ var _models_permiso_acciones_js__WEBPACK_IMPORTED_MODULE_8__ = __webpack_require__(5988);
/* harmony import */ var _models_proveedores_js__WEBPACK_IMPORTED_MODULE_9__ = __webpack_require__(247);
/* harmony import */ var _models_productos_js__WEBPACK_IMPORTED_MODULE_10__ = __webpack_require__(8780);
/* harmony import */ var _models_servicios_js__WEBPACK_IMPORTED_MODULE_11__ = __webpack_require__(2872);
/* harmony import */ var _models_almacenes_js__WEBPACK_IMPORTED_MODULE_12__ = __webpack_require__(5306);
/* harmony import */ var _models_centros_costos_js__WEBPACK_IMPORTED_MODULE_13__ = __webpack_require__(721);
/* harmony import */ var _models_condiciones_pago_js__WEBPACK_IMPORTED_MODULE_14__ = __webpack_require__(5155);
/* harmony import */ var _models_unidades_medidas_js__WEBPACK_IMPORTED_MODULE_15__ = __webpack_require__(4746);
/* harmony import */ var _models_proveedor_productos_js__WEBPACK_IMPORTED_MODULE_16__ = __webpack_require__(8157);
/* harmony import */ var _models_proveedor_servicios_js__WEBPACK_IMPORTED_MODULE_17__ = __webpack_require__(3249);
/* harmony import */ var _models_solicitudes_compras_js__WEBPACK_IMPORTED_MODULE_18__ = __webpack_require__(9259);
/* harmony import */ var _models_conceptos_solicituds_js__WEBPACK_IMPORTED_MODULE_19__ = __webpack_require__(2757);
/* harmony import */ var _models_conceptos_solicitud_impuestos_js__WEBPACK_IMPORTED_MODULE_20__ = __webpack_require__(5896);
/* harmony import */ var _models_temporadas_js__WEBPACK_IMPORTED_MODULE_21__ = __webpack_require__(8499);
/* harmony import */ var _models_solicitud_aprobaciones_js__WEBPACK_IMPORTED_MODULE_22__ = __webpack_require__(2004);
/* harmony import */ var _models_cotizaciones_js__WEBPACK_IMPORTED_MODULE_23__ = __webpack_require__(2396);
/* harmony import */ var _models_conceptos_cotizacion_js__WEBPACK_IMPORTED_MODULE_24__ = __webpack_require__(6483);
/* harmony import */ var _models_conceptos_cotizacion_impuestos_js__WEBPACK_IMPORTED_MODULE_25__ = __webpack_require__(6269);
/* harmony import */ var _models_presupuestos_centro_costo_js__WEBPACK_IMPORTED_MODULE_26__ = __webpack_require__(3356);
/* harmony import */ var _models_movimientos_presupuesto_js__WEBPACK_IMPORTED_MODULE_27__ = __webpack_require__(411);
/* harmony import */ var _models_distribuciones_centro_costo_js__WEBPACK_IMPORTED_MODULE_28__ = __webpack_require__(3443);
/* harmony import */ var _models_ordenes_compra_js__WEBPACK_IMPORTED_MODULE_29__ = __webpack_require__(4146);
/* harmony import */ var _models_orden_aprobaciones_js__WEBPACK_IMPORTED_MODULE_30__ = __webpack_require__(6670);
/* harmony import */ var _models_conceptos_orden_compra_js__WEBPACK_IMPORTED_MODULE_31__ = __webpack_require__(6137);
/* harmony import */ var _models_conceptos_orden_impuestos_js__WEBPACK_IMPORTED_MODULE_32__ = __webpack_require__(3090);
/* harmony import */ var _models_recepciones_js__WEBPACK_IMPORTED_MODULE_33__ = __webpack_require__(6087);
/* harmony import */ var _models_conceptos_recepcion_js__WEBPACK_IMPORTED_MODULE_34__ = __webpack_require__(2614);
/* harmony import */ var _models_facturas_proveedor_js__WEBPACK_IMPORTED_MODULE_35__ = __webpack_require__(5377);
/* harmony import */ var _models_conceptos_factura_js__WEBPACK_IMPORTED_MODULE_36__ = __webpack_require__(4260);
/* harmony import */ var _models_conceptos_factura_impuestos_js__WEBPACK_IMPORTED_MODULE_37__ = __webpack_require__(6334);
/* harmony import */ var _models_movimientos_inventario_js__WEBPACK_IMPORTED_MODULE_38__ = __webpack_require__(569);
/* harmony import */ var _models_inventario_existencias_js__WEBPACK_IMPORTED_MODULE_39__ = __webpack_require__(353);
/* harmony import */ var _models_solicitudes_inventario_js__WEBPACK_IMPORTED_MODULE_40__ = __webpack_require__(4417);
/* harmony import */ var _models_solicitudes_inventario_detalle_js__WEBPACK_IMPORTED_MODULE_41__ = __webpack_require__(401);
/* harmony import */ var _models_pagos_js__WEBPACK_IMPORTED_MODULE_42__ = __webpack_require__(1603);
/* harmony import */ var _models_aplicaciones_pago_js__WEBPACK_IMPORTED_MODULE_43__ = __webpack_require__(8172);
/* harmony import */ var _models_factura_documentos_js__WEBPACK_IMPORTED_MODULE_44__ = __webpack_require__(5671);
/* harmony import */ var _models_orden_documentos_js__WEBPACK_IMPORTED_MODULE_45__ = __webpack_require__(2811);
/* harmony import */ var _models_pago_documentos_js__WEBPACK_IMPORTED_MODULE_46__ = __webpack_require__(6664);
/* harmony import */ var _shared_utils_logger_js__WEBPACK_IMPORTED_MODULE_47__ = __webpack_require__(3176);
var __webpack_async_dependencies__ = __webpack_handle_async_dependencies__([_models_usuarios_js__WEBPACK_IMPORTED_MODULE_0__, _models_roles_js__WEBPACK_IMPORTED_MODULE_1__, _models_permisos_js__WEBPACK_IMPORTED_MODULE_2__, _models_empresas_js__WEBPACK_IMPORTED_MODULE_3__, _models_usuario_empresas_js__WEBPACK_IMPORTED_MODULE_4__, _models_rol_permisos_js__WEBPACK_IMPORTED_MODULE_5__, _models_modulos_js__WEBPACK_IMPORTED_MODULE_6__, _models_acciones_js__WEBPACK_IMPORTED_MODULE_7__, _models_permiso_acciones_js__WEBPACK_IMPORTED_MODULE_8__, _models_proveedores_js__WEBPACK_IMPORTED_MODULE_9__, _models_productos_js__WEBPACK_IMPORTED_MODULE_10__, _models_servicios_js__WEBPACK_IMPORTED_MODULE_11__, _models_almacenes_js__WEBPACK_IMPORTED_MODULE_12__, _models_centros_costos_js__WEBPACK_IMPORTED_MODULE_13__, _models_condiciones_pago_js__WEBPACK_IMPORTED_MODULE_14__, _models_unidades_medidas_js__WEBPACK_IMPORTED_MODULE_15__, _models_proveedor_productos_js__WEBPACK_IMPORTED_MODULE_16__, _models_proveedor_servicios_js__WEBPACK_IMPORTED_MODULE_17__, _models_solicitudes_compras_js__WEBPACK_IMPORTED_MODULE_18__, _models_conceptos_solicituds_js__WEBPACK_IMPORTED_MODULE_19__, _models_conceptos_solicitud_impuestos_js__WEBPACK_IMPORTED_MODULE_20__, _models_temporadas_js__WEBPACK_IMPORTED_MODULE_21__, _models_solicitud_aprobaciones_js__WEBPACK_IMPORTED_MODULE_22__, _models_cotizaciones_js__WEBPACK_IMPORTED_MODULE_23__, _models_conceptos_cotizacion_js__WEBPACK_IMPORTED_MODULE_24__, _models_conceptos_cotizacion_impuestos_js__WEBPACK_IMPORTED_MODULE_25__, _models_presupuestos_centro_costo_js__WEBPACK_IMPORTED_MODULE_26__, _models_movimientos_presupuesto_js__WEBPACK_IMPORTED_MODULE_27__, _models_distribuciones_centro_costo_js__WEBPACK_IMPORTED_MODULE_28__, _models_ordenes_compra_js__WEBPACK_IMPORTED_MODULE_29__, _models_orden_aprobaciones_js__WEBPACK_IMPORTED_MODULE_30__, _models_conceptos_orden_compra_js__WEBPACK_IMPORTED_MODULE_31__, _models_conceptos_orden_impuestos_js__WEBPACK_IMPORTED_MODULE_32__, _models_recepciones_js__WEBPACK_IMPORTED_MODULE_33__, _models_conceptos_recepcion_js__WEBPACK_IMPORTED_MODULE_34__, _models_facturas_proveedor_js__WEBPACK_IMPORTED_MODULE_35__, _models_conceptos_factura_js__WEBPACK_IMPORTED_MODULE_36__, _models_conceptos_factura_impuestos_js__WEBPACK_IMPORTED_MODULE_37__, _models_movimientos_inventario_js__WEBPACK_IMPORTED_MODULE_38__, _models_inventario_existencias_js__WEBPACK_IMPORTED_MODULE_39__, _models_solicitudes_inventario_js__WEBPACK_IMPORTED_MODULE_40__, _models_solicitudes_inventario_detalle_js__WEBPACK_IMPORTED_MODULE_41__, _models_pagos_js__WEBPACK_IMPORTED_MODULE_42__, _models_aplicaciones_pago_js__WEBPACK_IMPORTED_MODULE_43__, _models_factura_documentos_js__WEBPACK_IMPORTED_MODULE_44__, _models_orden_documentos_js__WEBPACK_IMPORTED_MODULE_45__, _models_pago_documentos_js__WEBPACK_IMPORTED_MODULE_46__]);
([_models_usuarios_js__WEBPACK_IMPORTED_MODULE_0__, _models_roles_js__WEBPACK_IMPORTED_MODULE_1__, _models_permisos_js__WEBPACK_IMPORTED_MODULE_2__, _models_empresas_js__WEBPACK_IMPORTED_MODULE_3__, _models_usuario_empresas_js__WEBPACK_IMPORTED_MODULE_4__, _models_rol_permisos_js__WEBPACK_IMPORTED_MODULE_5__, _models_modulos_js__WEBPACK_IMPORTED_MODULE_6__, _models_acciones_js__WEBPACK_IMPORTED_MODULE_7__, _models_permiso_acciones_js__WEBPACK_IMPORTED_MODULE_8__, _models_proveedores_js__WEBPACK_IMPORTED_MODULE_9__, _models_productos_js__WEBPACK_IMPORTED_MODULE_10__, _models_servicios_js__WEBPACK_IMPORTED_MODULE_11__, _models_almacenes_js__WEBPACK_IMPORTED_MODULE_12__, _models_centros_costos_js__WEBPACK_IMPORTED_MODULE_13__, _models_condiciones_pago_js__WEBPACK_IMPORTED_MODULE_14__, _models_unidades_medidas_js__WEBPACK_IMPORTED_MODULE_15__, _models_proveedor_productos_js__WEBPACK_IMPORTED_MODULE_16__, _models_proveedor_servicios_js__WEBPACK_IMPORTED_MODULE_17__, _models_solicitudes_compras_js__WEBPACK_IMPORTED_MODULE_18__, _models_conceptos_solicituds_js__WEBPACK_IMPORTED_MODULE_19__, _models_conceptos_solicitud_impuestos_js__WEBPACK_IMPORTED_MODULE_20__, _models_temporadas_js__WEBPACK_IMPORTED_MODULE_21__, _models_solicitud_aprobaciones_js__WEBPACK_IMPORTED_MODULE_22__, _models_cotizaciones_js__WEBPACK_IMPORTED_MODULE_23__, _models_conceptos_cotizacion_js__WEBPACK_IMPORTED_MODULE_24__, _models_conceptos_cotizacion_impuestos_js__WEBPACK_IMPORTED_MODULE_25__, _models_presupuestos_centro_costo_js__WEBPACK_IMPORTED_MODULE_26__, _models_movimientos_presupuesto_js__WEBPACK_IMPORTED_MODULE_27__, _models_distribuciones_centro_costo_js__WEBPACK_IMPORTED_MODULE_28__, _models_ordenes_compra_js__WEBPACK_IMPORTED_MODULE_29__, _models_orden_aprobaciones_js__WEBPACK_IMPORTED_MODULE_30__, _models_conceptos_orden_compra_js__WEBPACK_IMPORTED_MODULE_31__, _models_conceptos_orden_impuestos_js__WEBPACK_IMPORTED_MODULE_32__, _models_recepciones_js__WEBPACK_IMPORTED_MODULE_33__, _models_conceptos_recepcion_js__WEBPACK_IMPORTED_MODULE_34__, _models_facturas_proveedor_js__WEBPACK_IMPORTED_MODULE_35__, _models_conceptos_factura_js__WEBPACK_IMPORTED_MODULE_36__, _models_conceptos_factura_impuestos_js__WEBPACK_IMPORTED_MODULE_37__, _models_movimientos_inventario_js__WEBPACK_IMPORTED_MODULE_38__, _models_inventario_existencias_js__WEBPACK_IMPORTED_MODULE_39__, _models_solicitudes_inventario_js__WEBPACK_IMPORTED_MODULE_40__, _models_solicitudes_inventario_detalle_js__WEBPACK_IMPORTED_MODULE_41__, _models_pagos_js__WEBPACK_IMPORTED_MODULE_42__, _models_aplicaciones_pago_js__WEBPACK_IMPORTED_MODULE_43__, _models_factura_documentos_js__WEBPACK_IMPORTED_MODULE_44__, _models_orden_documentos_js__WEBPACK_IMPORTED_MODULE_45__, _models_pago_documentos_js__WEBPACK_IMPORTED_MODULE_46__] = __webpack_async_dependencies__.then ? (await __webpack_async_dependencies__)() : __webpack_async_dependencies__);
















































let associationsReady = false;
function setupAssociations() {
  if (associationsReady) return;
  _models_roles_js__WEBPACK_IMPORTED_MODULE_1__/* .Rol */ .m.hasMany(_models_usuarios_js__WEBPACK_IMPORTED_MODULE_0__/* .Usuario */ .P, {
    foreignKey: 'rol_id',
    as: 'usuarios'
  });
  _models_usuarios_js__WEBPACK_IMPORTED_MODULE_0__/* .Usuario */ .P.belongsTo(_models_roles_js__WEBPACK_IMPORTED_MODULE_1__/* .Rol */ .m, {
    foreignKey: 'rol_id',
    as: 'rol'
  });
  _models_usuarios_js__WEBPACK_IMPORTED_MODULE_0__/* .Usuario */ .P.belongsToMany(_models_empresas_js__WEBPACK_IMPORTED_MODULE_3__.Empresa, {
    through: {
      model: _models_usuario_empresas_js__WEBPACK_IMPORTED_MODULE_4__/* .UsuarioEmpresa */ .Q,
      attributes: []
    },
    foreignKey: 'usuario_id',
    otherKey: 'empresa_id',
    as: 'empresas'
  });
  _models_empresas_js__WEBPACK_IMPORTED_MODULE_3__.Empresa.belongsToMany(_models_usuarios_js__WEBPACK_IMPORTED_MODULE_0__/* .Usuario */ .P, {
    through: {
      model: _models_usuario_empresas_js__WEBPACK_IMPORTED_MODULE_4__/* .UsuarioEmpresa */ .Q,
      attributes: []
    },
    foreignKey: 'empresa_id',
    otherKey: 'usuario_id',
    as: 'usuarios'
  });
  _models_roles_js__WEBPACK_IMPORTED_MODULE_1__/* .Rol */ .m.belongsToMany(_models_permisos_js__WEBPACK_IMPORTED_MODULE_2__/* .Permiso */ .w, {
    through: {
      model: _models_rol_permisos_js__WEBPACK_IMPORTED_MODULE_5__/* .RolPermiso */ .f,
      attributes: []
    },
    foreignKey: 'rol_id',
    otherKey: 'permiso_id',
    as: 'permisos'
  });
  _models_permisos_js__WEBPACK_IMPORTED_MODULE_2__/* .Permiso */ .w.belongsToMany(_models_roles_js__WEBPACK_IMPORTED_MODULE_1__/* .Rol */ .m, {
    through: {
      model: _models_rol_permisos_js__WEBPACK_IMPORTED_MODULE_5__/* .RolPermiso */ .f,
      attributes: []
    },
    foreignKey: 'permiso_id',
    otherKey: 'rol_id',
    as: 'roles'
  });
  _models_permisos_js__WEBPACK_IMPORTED_MODULE_2__/* .Permiso */ .w.hasMany(_models_permiso_acciones_js__WEBPACK_IMPORTED_MODULE_8__/* .PermisoAccion */ .Z, {
    foreignKey: 'permiso_id',
    as: 'permisoAcciones'
  });
  _models_permiso_acciones_js__WEBPACK_IMPORTED_MODULE_8__/* .PermisoAccion */ .Z.belongsTo(_models_permisos_js__WEBPACK_IMPORTED_MODULE_2__/* .Permiso */ .w, {
    foreignKey: 'permiso_id',
    as: 'permiso'
  });
  _models_permiso_acciones_js__WEBPACK_IMPORTED_MODULE_8__/* .PermisoAccion */ .Z.belongsTo(_models_modulos_js__WEBPACK_IMPORTED_MODULE_6__/* .Modulo */ .n, {
    foreignKey: 'modulo_id',
    as: 'modulo'
  });
  _models_permiso_acciones_js__WEBPACK_IMPORTED_MODULE_8__/* .PermisoAccion */ .Z.belongsTo(_models_acciones_js__WEBPACK_IMPORTED_MODULE_7__/* .Accion */ .w, {
    foreignKey: 'accion_id',
    as: 'accion'
  });
  _models_modulos_js__WEBPACK_IMPORTED_MODULE_6__/* .Modulo */ .n.hasMany(_models_permiso_acciones_js__WEBPACK_IMPORTED_MODULE_8__/* .PermisoAccion */ .Z, {
    foreignKey: 'modulo_id',
    as: 'permisoAcciones'
  });
  _models_acciones_js__WEBPACK_IMPORTED_MODULE_7__/* .Accion */ .w.hasMany(_models_permiso_acciones_js__WEBPACK_IMPORTED_MODULE_8__/* .PermisoAccion */ .Z, {
    foreignKey: 'accion_id',
    as: 'permisoAcciones'
  });

  // Catálogos
  _models_proveedores_js__WEBPACK_IMPORTED_MODULE_9__/* .Proveedor */ .z.belongsTo(_models_condiciones_pago_js__WEBPACK_IMPORTED_MODULE_14__/* .CondicionPago */ .y, {
    foreignKey: 'condicion_pago_id',
    as: 'condicionPago'
  });
  _models_condiciones_pago_js__WEBPACK_IMPORTED_MODULE_14__/* .CondicionPago */ .y.hasMany(_models_proveedores_js__WEBPACK_IMPORTED_MODULE_9__/* .Proveedor */ .z, {
    foreignKey: 'condicion_pago_id',
    as: 'proveedores'
  });
  _models_productos_js__WEBPACK_IMPORTED_MODULE_10__/* .Producto */ .z.belongsTo(_models_empresas_js__WEBPACK_IMPORTED_MODULE_3__.Empresa, {
    foreignKey: 'empresa_id',
    as: 'empresa'
  });
  _models_productos_js__WEBPACK_IMPORTED_MODULE_10__/* .Producto */ .z.belongsTo(_models_unidades_medidas_js__WEBPACK_IMPORTED_MODULE_15__/* .UnidadMedida */ .Q, {
    foreignKey: 'unidad_medida_id',
    as: 'unidadMedida'
  });
  _models_servicios_js__WEBPACK_IMPORTED_MODULE_11__/* .Servicio */ .T.belongsTo(_models_empresas_js__WEBPACK_IMPORTED_MODULE_3__.Empresa, {
    foreignKey: 'empresa_id',
    as: 'empresa'
  });
  _models_servicios_js__WEBPACK_IMPORTED_MODULE_11__/* .Servicio */ .T.belongsTo(_models_unidades_medidas_js__WEBPACK_IMPORTED_MODULE_15__/* .UnidadMedida */ .Q, {
    foreignKey: 'unidad_medida_id',
    as: 'unidadMedida'
  });
  _models_almacenes_js__WEBPACK_IMPORTED_MODULE_12__/* .Almacen */ .C.belongsTo(_models_empresas_js__WEBPACK_IMPORTED_MODULE_3__.Empresa, {
    foreignKey: 'empresa_id',
    as: 'empresa'
  });
  _models_centros_costos_js__WEBPACK_IMPORTED_MODULE_13__/* .CentroCosto */ .K.belongsTo(_models_empresas_js__WEBPACK_IMPORTED_MODULE_3__.Empresa, {
    foreignKey: 'empresa_id',
    as: 'empresa'
  });
  _models_empresas_js__WEBPACK_IMPORTED_MODULE_3__.Empresa.hasMany(_models_productos_js__WEBPACK_IMPORTED_MODULE_10__/* .Producto */ .z, {
    foreignKey: 'empresa_id',
    as: 'productos'
  });
  _models_empresas_js__WEBPACK_IMPORTED_MODULE_3__.Empresa.hasMany(_models_servicios_js__WEBPACK_IMPORTED_MODULE_11__/* .Servicio */ .T, {
    foreignKey: 'empresa_id',
    as: 'servicios'
  });
  _models_empresas_js__WEBPACK_IMPORTED_MODULE_3__.Empresa.hasMany(_models_almacenes_js__WEBPACK_IMPORTED_MODULE_12__/* .Almacen */ .C, {
    foreignKey: 'empresa_id',
    as: 'almacenes'
  });
  _models_empresas_js__WEBPACK_IMPORTED_MODULE_3__.Empresa.hasMany(_models_centros_costos_js__WEBPACK_IMPORTED_MODULE_13__/* .CentroCosto */ .K, {
    foreignKey: 'empresa_id',
    as: 'centrosCostos'
  });
  _models_proveedor_productos_js__WEBPACK_IMPORTED_MODULE_16__/* .ProveedorProducto */ .j.belongsTo(_models_productos_js__WEBPACK_IMPORTED_MODULE_10__/* .Producto */ .z, {
    foreignKey: 'producto_id',
    as: 'producto'
  });
  _models_proveedor_servicios_js__WEBPACK_IMPORTED_MODULE_17__/* .ProveedorServicio */ .b.belongsTo(_models_servicios_js__WEBPACK_IMPORTED_MODULE_11__/* .Servicio */ .T, {
    foreignKey: 'servicio_id',
    as: 'servicio'
  });

  // Solicitudes de compra
  _models_solicitudes_compras_js__WEBPACK_IMPORTED_MODULE_18__/* .SolicitudCompra */ .P.belongsTo(_models_usuarios_js__WEBPACK_IMPORTED_MODULE_0__/* .Usuario */ .P, {
    foreignKey: 'solicitante_id',
    as: 'solicitante'
  });
  _models_solicitudes_compras_js__WEBPACK_IMPORTED_MODULE_18__/* .SolicitudCompra */ .P.belongsTo(_models_usuarios_js__WEBPACK_IMPORTED_MODULE_0__/* .Usuario */ .P, {
    foreignKey: 'autorizado_por',
    as: 'autorizado'
  });
  _models_solicitudes_compras_js__WEBPACK_IMPORTED_MODULE_18__/* .SolicitudCompra */ .P.belongsTo(_models_empresas_js__WEBPACK_IMPORTED_MODULE_3__.Empresa, {
    foreignKey: 'empresa_id',
    as: 'empresa'
  });
  _models_solicitudes_compras_js__WEBPACK_IMPORTED_MODULE_18__/* .SolicitudCompra */ .P.belongsTo(_models_centros_costos_js__WEBPACK_IMPORTED_MODULE_13__/* .CentroCosto */ .K, {
    foreignKey: 'centro_costo_id',
    as: 'centroCosto'
  });
  _models_solicitudes_compras_js__WEBPACK_IMPORTED_MODULE_18__/* .SolicitudCompra */ .P.belongsTo(_models_proveedores_js__WEBPACK_IMPORTED_MODULE_9__/* .Proveedor */ .z, {
    foreignKey: 'proveedor_id',
    as: 'proveedor'
  });
  _models_solicitudes_compras_js__WEBPACK_IMPORTED_MODULE_18__/* .SolicitudCompra */ .P.belongsTo(_models_temporadas_js__WEBPACK_IMPORTED_MODULE_21__/* .Temporada */ .S, {
    foreignKey: 'temporada_id',
    as: 'temporada'
  });
  _models_solicitudes_compras_js__WEBPACK_IMPORTED_MODULE_18__/* .SolicitudCompra */ .P.belongsTo(_models_condiciones_pago_js__WEBPACK_IMPORTED_MODULE_14__/* .CondicionPago */ .y, {
    foreignKey: 'condicion_pago_id',
    as: 'condicionPago'
  });
  _models_solicitudes_compras_js__WEBPACK_IMPORTED_MODULE_18__/* .SolicitudCompra */ .P.hasMany(_models_conceptos_solicituds_js__WEBPACK_IMPORTED_MODULE_19__/* .ConceptoSolicitud */ .i, {
    foreignKey: 'solicitud_id',
    as: 'conceptos'
  });
  _models_solicitudes_compras_js__WEBPACK_IMPORTED_MODULE_18__/* .SolicitudCompra */ .P.hasMany(_models_solicitud_aprobaciones_js__WEBPACK_IMPORTED_MODULE_22__/* .SolicitudAprobacion */ .h, {
    foreignKey: 'solicitud_id',
    as: 'aprobaciones'
  });
  _models_conceptos_solicituds_js__WEBPACK_IMPORTED_MODULE_19__/* .ConceptoSolicitud */ .i.belongsTo(_models_solicitudes_compras_js__WEBPACK_IMPORTED_MODULE_18__/* .SolicitudCompra */ .P, {
    foreignKey: 'solicitud_id',
    as: 'solicitud'
  });
  _models_conceptos_solicituds_js__WEBPACK_IMPORTED_MODULE_19__/* .ConceptoSolicitud */ .i.belongsTo(_models_unidades_medidas_js__WEBPACK_IMPORTED_MODULE_15__/* .UnidadMedida */ .Q, {
    foreignKey: 'unidad_medida_id',
    as: 'unidadMedida'
  });
  _models_conceptos_solicituds_js__WEBPACK_IMPORTED_MODULE_19__/* .ConceptoSolicitud */ .i.hasMany(_models_conceptos_solicitud_impuestos_js__WEBPACK_IMPORTED_MODULE_20__/* .ConceptoSolicitudImpuesto */ .W, {
    foreignKey: 'concepto_solicitud_id',
    as: 'impuestosDetalle'
  });
  _models_conceptos_solicitud_impuestos_js__WEBPACK_IMPORTED_MODULE_20__/* .ConceptoSolicitudImpuesto */ .W.belongsTo(_models_conceptos_solicituds_js__WEBPACK_IMPORTED_MODULE_19__/* .ConceptoSolicitud */ .i, {
    foreignKey: 'concepto_solicitud_id',
    as: 'conceptoSolicitud'
  });
  _models_solicitud_aprobaciones_js__WEBPACK_IMPORTED_MODULE_22__/* .SolicitudAprobacion */ .h.belongsTo(_models_solicitudes_compras_js__WEBPACK_IMPORTED_MODULE_18__/* .SolicitudCompra */ .P, {
    foreignKey: 'solicitud_id',
    as: 'solicitud'
  });
  _models_solicitud_aprobaciones_js__WEBPACK_IMPORTED_MODULE_22__/* .SolicitudAprobacion */ .h.belongsTo(_models_usuarios_js__WEBPACK_IMPORTED_MODULE_0__/* .Usuario */ .P, {
    foreignKey: 'aprobador_id',
    as: 'aprobador'
  });
  _models_usuarios_js__WEBPACK_IMPORTED_MODULE_0__/* .Usuario */ .P.hasMany(_models_solicitudes_compras_js__WEBPACK_IMPORTED_MODULE_18__/* .SolicitudCompra */ .P, {
    foreignKey: 'solicitante_id',
    as: 'solicitudes'
  });

  // Cotizaciones
  _models_cotizaciones_js__WEBPACK_IMPORTED_MODULE_23__/* .Cotizacion */ .K.belongsTo(_models_solicitudes_compras_js__WEBPACK_IMPORTED_MODULE_18__/* .SolicitudCompra */ .P, {
    foreignKey: 'solicitud_id',
    as: 'solicitud'
  });
  _models_cotizaciones_js__WEBPACK_IMPORTED_MODULE_23__/* .Cotizacion */ .K.belongsTo(_models_proveedores_js__WEBPACK_IMPORTED_MODULE_9__/* .Proveedor */ .z, {
    foreignKey: 'proveedor_id',
    as: 'proveedor'
  });
  _models_cotizaciones_js__WEBPACK_IMPORTED_MODULE_23__/* .Cotizacion */ .K.belongsTo(_models_condiciones_pago_js__WEBPACK_IMPORTED_MODULE_14__/* .CondicionPago */ .y, {
    foreignKey: 'condicion_pago_id',
    as: 'condicionPago'
  });
  _models_cotizaciones_js__WEBPACK_IMPORTED_MODULE_23__/* .Cotizacion */ .K.belongsTo(_models_cotizaciones_js__WEBPACK_IMPORTED_MODULE_23__/* .Cotizacion */ .K, {
    foreignKey: 'cotizacion_anterior_id',
    targetKey: 'id',
    as: 'cotizacionAnterior'
  });
  _models_cotizaciones_js__WEBPACK_IMPORTED_MODULE_23__/* .Cotizacion */ .K.hasMany(_models_cotizaciones_js__WEBPACK_IMPORTED_MODULE_23__/* .Cotizacion */ .K, {
    foreignKey: 'cotizacion_anterior_id',
    sourceKey: 'id',
    as: 'cotizacionesHijas'
  });
  _models_cotizaciones_js__WEBPACK_IMPORTED_MODULE_23__/* .Cotizacion */ .K.hasMany(_models_conceptos_cotizacion_js__WEBPACK_IMPORTED_MODULE_24__/* .ConceptoCotizacion */ .p, {
    foreignKey: 'cotizacion_id',
    as: 'conceptos'
  });
  _models_conceptos_cotizacion_js__WEBPACK_IMPORTED_MODULE_24__/* .ConceptoCotizacion */ .p.belongsTo(_models_cotizaciones_js__WEBPACK_IMPORTED_MODULE_23__/* .Cotizacion */ .K, {
    foreignKey: 'cotizacion_id',
    as: 'cotizacion'
  });
  _models_conceptos_cotizacion_js__WEBPACK_IMPORTED_MODULE_24__/* .ConceptoCotizacion */ .p.belongsTo(_models_conceptos_solicituds_js__WEBPACK_IMPORTED_MODULE_19__/* .ConceptoSolicitud */ .i, {
    foreignKey: 'concepto_solicitud_id',
    as: 'conceptoSolicitud'
  });
  _models_conceptos_cotizacion_js__WEBPACK_IMPORTED_MODULE_24__/* .ConceptoCotizacion */ .p.belongsTo(_models_unidades_medidas_js__WEBPACK_IMPORTED_MODULE_15__/* .UnidadMedida */ .Q, {
    foreignKey: 'unidad_medida_id',
    as: 'unidadMedida'
  });
  _models_conceptos_cotizacion_js__WEBPACK_IMPORTED_MODULE_24__/* .ConceptoCotizacion */ .p.hasMany(_models_conceptos_cotizacion_impuestos_js__WEBPACK_IMPORTED_MODULE_25__/* .ConceptoCotizacionImpuesto */ .l, {
    foreignKey: 'concepto_cotizacion_id',
    as: 'impuestosDetalle'
  });
  _models_conceptos_cotizacion_impuestos_js__WEBPACK_IMPORTED_MODULE_25__/* .ConceptoCotizacionImpuesto */ .l.belongsTo(_models_conceptos_cotizacion_js__WEBPACK_IMPORTED_MODULE_24__/* .ConceptoCotizacion */ .p, {
    foreignKey: 'concepto_cotizacion_id',
    as: 'conceptoCotizacion'
  });

  // Presupuestos
  _models_presupuestos_centro_costo_js__WEBPACK_IMPORTED_MODULE_26__/* .PresupuestoCentroCosto */ .d.belongsTo(_models_empresas_js__WEBPACK_IMPORTED_MODULE_3__.Empresa, {
    foreignKey: 'empresa_id',
    as: 'empresa'
  });
  _models_presupuestos_centro_costo_js__WEBPACK_IMPORTED_MODULE_26__/* .PresupuestoCentroCosto */ .d.belongsTo(_models_centros_costos_js__WEBPACK_IMPORTED_MODULE_13__/* .CentroCosto */ .K, {
    foreignKey: 'centro_costo_id',
    as: 'centroCosto'
  });
  _models_movimientos_presupuesto_js__WEBPACK_IMPORTED_MODULE_27__/* .MovimientoPresupuesto */ .n.belongsTo(_models_presupuestos_centro_costo_js__WEBPACK_IMPORTED_MODULE_26__/* .PresupuestoCentroCosto */ .d, {
    foreignKey: 'presupuesto_id',
    as: 'presupuesto'
  });
  _models_movimientos_presupuesto_js__WEBPACK_IMPORTED_MODULE_27__/* .MovimientoPresupuesto */ .n.belongsTo(_models_usuarios_js__WEBPACK_IMPORTED_MODULE_0__/* .Usuario */ .P, {
    foreignKey: 'usuario_id',
    as: 'usuario'
  });
  _models_distribuciones_centro_costo_js__WEBPACK_IMPORTED_MODULE_28__/* .DistribucionCentroCosto */ .B.belongsTo(_models_conceptos_solicituds_js__WEBPACK_IMPORTED_MODULE_19__/* .ConceptoSolicitud */ .i, {
    foreignKey: 'concepto_solicitud_id',
    as: 'concepto'
  });
  _models_conceptos_solicituds_js__WEBPACK_IMPORTED_MODULE_19__/* .ConceptoSolicitud */ .i.hasMany(_models_distribuciones_centro_costo_js__WEBPACK_IMPORTED_MODULE_28__/* .DistribucionCentroCosto */ .B, {
    foreignKey: 'concepto_solicitud_id',
    as: 'distribuciones'
  });
  _models_distribuciones_centro_costo_js__WEBPACK_IMPORTED_MODULE_28__/* .DistribucionCentroCosto */ .B.belongsTo(_models_centros_costos_js__WEBPACK_IMPORTED_MODULE_13__/* .CentroCosto */ .K, {
    foreignKey: 'centro_costo_id',
    as: 'centroCosto'
  });
  _models_distribuciones_centro_costo_js__WEBPACK_IMPORTED_MODULE_28__/* .DistribucionCentroCosto */ .B.belongsTo(_models_usuarios_js__WEBPACK_IMPORTED_MODULE_0__/* .Usuario */ .P, {
    foreignKey: 'created_by',
    as: 'creador'
  });

  // Órdenes de compra
  _models_ordenes_compra_js__WEBPACK_IMPORTED_MODULE_29__/* .OrdenCompra */ .r.belongsTo(_models_solicitudes_compras_js__WEBPACK_IMPORTED_MODULE_18__/* .SolicitudCompra */ .P, {
    foreignKey: 'solicitud_id',
    as: 'solicitud'
  });
  _models_ordenes_compra_js__WEBPACK_IMPORTED_MODULE_29__/* .OrdenCompra */ .r.belongsTo(_models_proveedores_js__WEBPACK_IMPORTED_MODULE_9__/* .Proveedor */ .z, {
    foreignKey: 'proveedor_id',
    as: 'proveedor'
  });
  _models_ordenes_compra_js__WEBPACK_IMPORTED_MODULE_29__/* .OrdenCompra */ .r.belongsTo(_models_cotizaciones_js__WEBPACK_IMPORTED_MODULE_23__/* .Cotizacion */ .K, {
    foreignKey: 'cotizacion_id',
    as: 'cotizacion'
  });
  _models_ordenes_compra_js__WEBPACK_IMPORTED_MODULE_29__/* .OrdenCompra */ .r.belongsTo(_models_condiciones_pago_js__WEBPACK_IMPORTED_MODULE_14__/* .CondicionPago */ .y, {
    foreignKey: 'condicion_pago_id',
    as: 'condicionPago'
  });
  _models_ordenes_compra_js__WEBPACK_IMPORTED_MODULE_29__/* .OrdenCompra */ .r.hasMany(_models_orden_aprobaciones_js__WEBPACK_IMPORTED_MODULE_30__/* .OrdenAprobacion */ .p, {
    foreignKey: 'orden_compra_id',
    as: 'aprobaciones'
  });
  _models_ordenes_compra_js__WEBPACK_IMPORTED_MODULE_29__/* .OrdenCompra */ .r.hasMany(_models_conceptos_orden_compra_js__WEBPACK_IMPORTED_MODULE_31__/* .ConceptoOrdenCompra */ .C, {
    foreignKey: 'orden_compra_id',
    as: 'conceptos'
  });
  _models_orden_aprobaciones_js__WEBPACK_IMPORTED_MODULE_30__/* .OrdenAprobacion */ .p.belongsTo(_models_ordenes_compra_js__WEBPACK_IMPORTED_MODULE_29__/* .OrdenCompra */ .r, {
    foreignKey: 'orden_compra_id',
    as: 'orden'
  });
  _models_orden_aprobaciones_js__WEBPACK_IMPORTED_MODULE_30__/* .OrdenAprobacion */ .p.belongsTo(_models_usuarios_js__WEBPACK_IMPORTED_MODULE_0__/* .Usuario */ .P, {
    foreignKey: 'aprobador_id',
    as: 'aprobador'
  });
  _models_conceptos_orden_compra_js__WEBPACK_IMPORTED_MODULE_31__/* .ConceptoOrdenCompra */ .C.belongsTo(_models_ordenes_compra_js__WEBPACK_IMPORTED_MODULE_29__/* .OrdenCompra */ .r, {
    foreignKey: 'orden_compra_id',
    as: 'orden'
  });
  _models_conceptos_orden_compra_js__WEBPACK_IMPORTED_MODULE_31__/* .ConceptoOrdenCompra */ .C.belongsTo(_models_cotizaciones_js__WEBPACK_IMPORTED_MODULE_23__/* .Cotizacion */ .K, {
    foreignKey: 'cotizacion_id',
    as: 'cotizacion'
  });
  _models_conceptos_orden_compra_js__WEBPACK_IMPORTED_MODULE_31__/* .ConceptoOrdenCompra */ .C.belongsTo(_models_conceptos_cotizacion_js__WEBPACK_IMPORTED_MODULE_24__/* .ConceptoCotizacion */ .p, {
    foreignKey: 'concepto_cotizacion_id',
    as: 'conceptoCotizacion'
  });
  _models_conceptos_orden_compra_js__WEBPACK_IMPORTED_MODULE_31__/* .ConceptoOrdenCompra */ .C.belongsTo(_models_unidades_medidas_js__WEBPACK_IMPORTED_MODULE_15__/* .UnidadMedida */ .Q, {
    foreignKey: 'unidad_medida_id',
    as: 'unidadMedida'
  });
  _models_conceptos_orden_compra_js__WEBPACK_IMPORTED_MODULE_31__/* .ConceptoOrdenCompra */ .C.hasMany(_models_conceptos_orden_impuestos_js__WEBPACK_IMPORTED_MODULE_32__/* .ConceptoOrdenImpuesto */ .G, {
    foreignKey: 'concepto_orden_id',
    as: 'impuestosDetalle'
  });
  _models_conceptos_orden_impuestos_js__WEBPACK_IMPORTED_MODULE_32__/* .ConceptoOrdenImpuesto */ .G.belongsTo(_models_conceptos_orden_compra_js__WEBPACK_IMPORTED_MODULE_31__/* .ConceptoOrdenCompra */ .C, {
    foreignKey: 'concepto_orden_id',
    as: 'conceptoOrden'
  });
  _models_conceptos_orden_impuestos_js__WEBPACK_IMPORTED_MODULE_32__/* .ConceptoOrdenImpuesto */ .G.belongsTo(_models_conceptos_cotizacion_impuestos_js__WEBPACK_IMPORTED_MODULE_25__/* .ConceptoCotizacionImpuesto */ .l, {
    foreignKey: 'concepto_cotizacion_impuesto_id',
    as: 'impuestoCotizacion'
  });

  // Facturas de proveedor
  _models_facturas_proveedor_js__WEBPACK_IMPORTED_MODULE_35__/* .FacturaProveedor */ .R.belongsTo(_models_empresas_js__WEBPACK_IMPORTED_MODULE_3__.Empresa, {
    foreignKey: 'empresa_id',
    as: 'empresa'
  });
  _models_facturas_proveedor_js__WEBPACK_IMPORTED_MODULE_35__/* .FacturaProveedor */ .R.belongsTo(_models_proveedores_js__WEBPACK_IMPORTED_MODULE_9__/* .Proveedor */ .z, {
    foreignKey: 'proveedor_id',
    as: 'proveedor'
  });
  _models_facturas_proveedor_js__WEBPACK_IMPORTED_MODULE_35__/* .FacturaProveedor */ .R.belongsTo(_models_ordenes_compra_js__WEBPACK_IMPORTED_MODULE_29__/* .OrdenCompra */ .r, {
    foreignKey: 'orden_compra_id',
    as: 'ordenCompra'
  });
  _models_facturas_proveedor_js__WEBPACK_IMPORTED_MODULE_35__/* .FacturaProveedor */ .R.belongsTo(_models_condiciones_pago_js__WEBPACK_IMPORTED_MODULE_14__/* .CondicionPago */ .y, {
    foreignKey: 'condicion_pago_id',
    as: 'condicionPago'
  });
  _models_facturas_proveedor_js__WEBPACK_IMPORTED_MODULE_35__/* .FacturaProveedor */ .R.belongsTo(_models_usuarios_js__WEBPACK_IMPORTED_MODULE_0__/* .Usuario */ .P, {
    foreignKey: 'revisado_por',
    as: 'revisador'
  });
  _models_facturas_proveedor_js__WEBPACK_IMPORTED_MODULE_35__/* .FacturaProveedor */ .R.hasMany(_models_conceptos_factura_js__WEBPACK_IMPORTED_MODULE_36__/* .ConceptoFactura */ .C, {
    foreignKey: 'factura_id',
    as: 'conceptos'
  });
  _models_conceptos_factura_js__WEBPACK_IMPORTED_MODULE_36__/* .ConceptoFactura */ .C.belongsTo(_models_facturas_proveedor_js__WEBPACK_IMPORTED_MODULE_35__/* .FacturaProveedor */ .R, {
    foreignKey: 'factura_id',
    as: 'factura'
  });
  _models_conceptos_factura_js__WEBPACK_IMPORTED_MODULE_36__/* .ConceptoFactura */ .C.belongsTo(_models_conceptos_orden_compra_js__WEBPACK_IMPORTED_MODULE_31__/* .ConceptoOrdenCompra */ .C, {
    foreignKey: 'concepto_orden_id',
    as: 'conceptoOrden'
  });
  _models_conceptos_factura_js__WEBPACK_IMPORTED_MODULE_36__/* .ConceptoFactura */ .C.belongsTo(_models_conceptos_orden_impuestos_js__WEBPACK_IMPORTED_MODULE_32__/* .ConceptoOrdenImpuesto */ .G, {
    foreignKey: 'concepto_orden_impuesto_id',
    as: 'conceptoOrdenImpuesto'
  });
  _models_conceptos_factura_js__WEBPACK_IMPORTED_MODULE_36__/* .ConceptoFactura */ .C.hasMany(_models_conceptos_factura_impuestos_js__WEBPACK_IMPORTED_MODULE_37__/* .ConceptoFacturaImpuesto */ .w, {
    foreignKey: 'concepto_factura_id',
    as: 'impuestosDetalle'
  });
  _models_conceptos_factura_impuestos_js__WEBPACK_IMPORTED_MODULE_37__/* .ConceptoFacturaImpuesto */ .w.belongsTo(_models_conceptos_factura_js__WEBPACK_IMPORTED_MODULE_36__/* .ConceptoFactura */ .C, {
    foreignKey: 'concepto_factura_id',
    as: 'concepto'
  });
  _models_conceptos_factura_impuestos_js__WEBPACK_IMPORTED_MODULE_37__/* .ConceptoFacturaImpuesto */ .w.belongsTo(_models_conceptos_orden_impuestos_js__WEBPACK_IMPORTED_MODULE_32__/* .ConceptoOrdenImpuesto */ .G, {
    foreignKey: 'concepto_orden_impuesto_id',
    as: 'conceptoOrdenImpuesto'
  });

  // Recepciones de compra
  _models_recepciones_js__WEBPACK_IMPORTED_MODULE_33__/* .Recepcion */ .f.belongsTo(_models_ordenes_compra_js__WEBPACK_IMPORTED_MODULE_29__/* .OrdenCompra */ .r, {
    foreignKey: 'orden_compra_id',
    as: 'orden'
  });
  _models_recepciones_js__WEBPACK_IMPORTED_MODULE_33__/* .Recepcion */ .f.belongsTo(_models_almacenes_js__WEBPACK_IMPORTED_MODULE_12__/* .Almacen */ .C, {
    foreignKey: 'almacen_id',
    as: 'almacen'
  });
  _models_recepciones_js__WEBPACK_IMPORTED_MODULE_33__/* .Recepcion */ .f.belongsTo(_models_usuarios_js__WEBPACK_IMPORTED_MODULE_0__/* .Usuario */ .P, {
    foreignKey: 'recibido_por',
    as: 'recibidoPor'
  });
  _models_recepciones_js__WEBPACK_IMPORTED_MODULE_33__/* .Recepcion */ .f.hasMany(_models_conceptos_recepcion_js__WEBPACK_IMPORTED_MODULE_34__/* .ConceptoRecepcion */ .E, {
    foreignKey: 'recepcion_id',
    as: 'conceptos'
  });
  _models_ordenes_compra_js__WEBPACK_IMPORTED_MODULE_29__/* .OrdenCompra */ .r.hasMany(_models_recepciones_js__WEBPACK_IMPORTED_MODULE_33__/* .Recepcion */ .f, {
    foreignKey: 'orden_compra_id',
    as: 'recepciones'
  });
  _models_conceptos_recepcion_js__WEBPACK_IMPORTED_MODULE_34__/* .ConceptoRecepcion */ .E.belongsTo(_models_recepciones_js__WEBPACK_IMPORTED_MODULE_33__/* .Recepcion */ .f, {
    foreignKey: 'recepcion_id',
    as: 'recepcion'
  });
  _models_conceptos_recepcion_js__WEBPACK_IMPORTED_MODULE_34__/* .ConceptoRecepcion */ .E.belongsTo(_models_ordenes_compra_js__WEBPACK_IMPORTED_MODULE_29__/* .OrdenCompra */ .r, {
    foreignKey: 'orden_compra_id',
    as: 'orden'
  });
  _models_conceptos_recepcion_js__WEBPACK_IMPORTED_MODULE_34__/* .ConceptoRecepcion */ .E.belongsTo(_models_conceptos_orden_compra_js__WEBPACK_IMPORTED_MODULE_31__/* .ConceptoOrdenCompra */ .C, {
    foreignKey: 'concepto_orden_id',
    as: 'conceptoOrden'
  });
  _models_ordenes_compra_js__WEBPACK_IMPORTED_MODULE_29__/* .OrdenCompra */ .r.hasMany(_models_conceptos_recepcion_js__WEBPACK_IMPORTED_MODULE_34__/* .ConceptoRecepcion */ .E, {
    foreignKey: 'orden_compra_id',
    as: 'conceptosRecepcion'
  });

  // Inventario (entradas desde recepcion + ajustes manuales)
  _models_movimientos_inventario_js__WEBPACK_IMPORTED_MODULE_38__/* .MovimientoInventario */ .T.belongsTo(_models_almacenes_js__WEBPACK_IMPORTED_MODULE_12__/* .Almacen */ .C, {
    foreignKey: 'almacen_id',
    as: 'almacen'
  });
  _models_movimientos_inventario_js__WEBPACK_IMPORTED_MODULE_38__/* .MovimientoInventario */ .T.belongsTo(_models_productos_js__WEBPACK_IMPORTED_MODULE_10__/* .Producto */ .z, {
    foreignKey: 'producto_id',
    as: 'producto'
  });
  _models_movimientos_inventario_js__WEBPACK_IMPORTED_MODULE_38__/* .MovimientoInventario */ .T.belongsTo(_models_conceptos_recepcion_js__WEBPACK_IMPORTED_MODULE_34__/* .ConceptoRecepcion */ .E, {
    foreignKey: 'concepto_recepcion_id',
    as: 'conceptoRecepcion'
  });
  _models_movimientos_inventario_js__WEBPACK_IMPORTED_MODULE_38__/* .MovimientoInventario */ .T.belongsTo(_models_usuarios_js__WEBPACK_IMPORTED_MODULE_0__/* .Usuario */ .P, {
    foreignKey: 'usuario_id',
    as: 'usuario'
  });
  _models_movimientos_inventario_js__WEBPACK_IMPORTED_MODULE_38__/* .MovimientoInventario */ .T.belongsTo(_models_centros_costos_js__WEBPACK_IMPORTED_MODULE_13__/* .CentroCosto */ .K, {
    foreignKey: 'centro_costo_id',
    as: 'centroCosto'
  });
  _models_almacenes_js__WEBPACK_IMPORTED_MODULE_12__/* .Almacen */ .C.hasMany(_models_movimientos_inventario_js__WEBPACK_IMPORTED_MODULE_38__/* .MovimientoInventario */ .T, {
    foreignKey: 'almacen_id',
    as: 'movimientosInventario'
  });
  _models_productos_js__WEBPACK_IMPORTED_MODULE_10__/* .Producto */ .z.hasMany(_models_movimientos_inventario_js__WEBPACK_IMPORTED_MODULE_38__/* .MovimientoInventario */ .T, {
    foreignKey: 'producto_id',
    as: 'movimientosInventario'
  });
  _models_conceptos_recepcion_js__WEBPACK_IMPORTED_MODULE_34__/* .ConceptoRecepcion */ .E.hasOne(_models_movimientos_inventario_js__WEBPACK_IMPORTED_MODULE_38__/* .MovimientoInventario */ .T, {
    foreignKey: 'concepto_recepcion_id',
    as: 'movimientoInventario'
  });
  _models_inventario_existencias_js__WEBPACK_IMPORTED_MODULE_39__/* .InventarioExistencia */ .t.belongsTo(_models_almacenes_js__WEBPACK_IMPORTED_MODULE_12__/* .Almacen */ .C, {
    foreignKey: 'almacen_id',
    as: 'almacen'
  });
  _models_inventario_existencias_js__WEBPACK_IMPORTED_MODULE_39__/* .InventarioExistencia */ .t.belongsTo(_models_productos_js__WEBPACK_IMPORTED_MODULE_10__/* .Producto */ .z, {
    foreignKey: 'producto_id',
    as: 'producto'
  });
  _models_almacenes_js__WEBPACK_IMPORTED_MODULE_12__/* .Almacen */ .C.hasMany(_models_inventario_existencias_js__WEBPACK_IMPORTED_MODULE_39__/* .InventarioExistencia */ .t, {
    foreignKey: 'almacen_id',
    as: 'existencias'
  });
  _models_productos_js__WEBPACK_IMPORTED_MODULE_10__/* .Producto */ .z.hasMany(_models_inventario_existencias_js__WEBPACK_IMPORTED_MODULE_39__/* .InventarioExistencia */ .t, {
    foreignKey: 'producto_id',
    as: 'existencias'
  });

  // Solicitudes internas de inventario (flujo B)
  _models_solicitudes_inventario_js__WEBPACK_IMPORTED_MODULE_40__/* .SolicitudInventario */ .G.belongsTo(_models_empresas_js__WEBPACK_IMPORTED_MODULE_3__.Empresa, {
    foreignKey: 'empresa_id',
    as: 'empresa'
  });
  _models_solicitudes_inventario_js__WEBPACK_IMPORTED_MODULE_40__/* .SolicitudInventario */ .G.belongsTo(_models_almacenes_js__WEBPACK_IMPORTED_MODULE_12__/* .Almacen */ .C, {
    foreignKey: 'almacen_origen_id',
    as: 'almacenOrigen'
  });
  _models_solicitudes_inventario_js__WEBPACK_IMPORTED_MODULE_40__/* .SolicitudInventario */ .G.belongsTo(_models_almacenes_js__WEBPACK_IMPORTED_MODULE_12__/* .Almacen */ .C, {
    foreignKey: 'almacen_destino_id',
    as: 'almacenDestino'
  });
  _models_solicitudes_inventario_js__WEBPACK_IMPORTED_MODULE_40__/* .SolicitudInventario */ .G.belongsTo(_models_centros_costos_js__WEBPACK_IMPORTED_MODULE_13__/* .CentroCosto */ .K, {
    foreignKey: 'centro_costo_id',
    as: 'centroCosto'
  });
  _models_solicitudes_inventario_js__WEBPACK_IMPORTED_MODULE_40__/* .SolicitudInventario */ .G.belongsTo(_models_usuarios_js__WEBPACK_IMPORTED_MODULE_0__/* .Usuario */ .P, {
    foreignKey: 'solicitante_id',
    as: 'solicitante'
  });
  _models_solicitudes_inventario_js__WEBPACK_IMPORTED_MODULE_40__/* .SolicitudInventario */ .G.belongsTo(_models_usuarios_js__WEBPACK_IMPORTED_MODULE_0__/* .Usuario */ .P, {
    foreignKey: 'decidido_por',
    as: 'decididoPor'
  });
  _models_solicitudes_inventario_js__WEBPACK_IMPORTED_MODULE_40__/* .SolicitudInventario */ .G.belongsTo(_models_usuarios_js__WEBPACK_IMPORTED_MODULE_0__/* .Usuario */ .P, {
    foreignKey: 'despachado_por',
    as: 'despachadoPor'
  });
  _models_solicitudes_inventario_js__WEBPACK_IMPORTED_MODULE_40__/* .SolicitudInventario */ .G.belongsTo(_models_usuarios_js__WEBPACK_IMPORTED_MODULE_0__/* .Usuario */ .P, {
    foreignKey: 'recibido_por',
    as: 'recibidoPor'
  });
  _models_solicitudes_inventario_js__WEBPACK_IMPORTED_MODULE_40__/* .SolicitudInventario */ .G.hasMany(_models_solicitudes_inventario_detalle_js__WEBPACK_IMPORTED_MODULE_41__/* .SolicitudInventarioDetalle */ .p, {
    foreignKey: 'solicitud_id',
    as: 'detalles'
  });
  _models_solicitudes_inventario_detalle_js__WEBPACK_IMPORTED_MODULE_41__/* .SolicitudInventarioDetalle */ .p.belongsTo(_models_solicitudes_inventario_js__WEBPACK_IMPORTED_MODULE_40__/* .SolicitudInventario */ .G, {
    foreignKey: 'solicitud_id',
    as: 'solicitud'
  });
  _models_solicitudes_inventario_detalle_js__WEBPACK_IMPORTED_MODULE_41__/* .SolicitudInventarioDetalle */ .p.belongsTo(_models_productos_js__WEBPACK_IMPORTED_MODULE_10__/* .Producto */ .z, {
    foreignKey: 'producto_id',
    as: 'producto'
  });
  _models_solicitudes_inventario_detalle_js__WEBPACK_IMPORTED_MODULE_41__/* .SolicitudInventarioDetalle */ .p.hasMany(_models_movimientos_inventario_js__WEBPACK_IMPORTED_MODULE_38__/* .MovimientoInventario */ .T, {
    foreignKey: 'solicitud_inventario_detalle_id',
    as: 'movimientos'
  });
  _models_movimientos_inventario_js__WEBPACK_IMPORTED_MODULE_38__/* .MovimientoInventario */ .T.belongsTo(_models_solicitudes_inventario_detalle_js__WEBPACK_IMPORTED_MODULE_41__/* .SolicitudInventarioDetalle */ .p, {
    foreignKey: 'solicitud_inventario_detalle_id',
    as: 'solicitudDetalle'
  });

  // Pagos / cuentas por pagar
  _models_pagos_js__WEBPACK_IMPORTED_MODULE_42__/* .Pago */ .Y.belongsTo(_models_empresas_js__WEBPACK_IMPORTED_MODULE_3__.Empresa, {
    foreignKey: 'empresa_id',
    as: 'empresa'
  });
  _models_pagos_js__WEBPACK_IMPORTED_MODULE_42__/* .Pago */ .Y.belongsTo(_models_proveedores_js__WEBPACK_IMPORTED_MODULE_9__/* .Proveedor */ .z, {
    foreignKey: 'proveedor_id',
    as: 'proveedor'
  });
  _models_pagos_js__WEBPACK_IMPORTED_MODULE_42__/* .Pago */ .Y.belongsTo(_models_usuarios_js__WEBPACK_IMPORTED_MODULE_0__/* .Usuario */ .P, {
    foreignKey: 'procesado_por',
    as: 'procesadoPor'
  });
  _models_pagos_js__WEBPACK_IMPORTED_MODULE_42__/* .Pago */ .Y.belongsTo(_models_usuarios_js__WEBPACK_IMPORTED_MODULE_0__/* .Usuario */ .P, {
    foreignKey: 'cancelado_por',
    as: 'canceladoPor'
  });
  _models_pagos_js__WEBPACK_IMPORTED_MODULE_42__/* .Pago */ .Y.belongsTo(_models_usuarios_js__WEBPACK_IMPORTED_MODULE_0__/* .Usuario */ .P, {
    foreignKey: 'created_by',
    as: 'creadoPor'
  });
  _models_pagos_js__WEBPACK_IMPORTED_MODULE_42__/* .Pago */ .Y.hasMany(_models_aplicaciones_pago_js__WEBPACK_IMPORTED_MODULE_43__/* .AplicacionPago */ .v, {
    foreignKey: 'pago_id',
    as: 'aplicaciones'
  });
  _models_aplicaciones_pago_js__WEBPACK_IMPORTED_MODULE_43__/* .AplicacionPago */ .v.belongsTo(_models_pagos_js__WEBPACK_IMPORTED_MODULE_42__/* .Pago */ .Y, {
    foreignKey: 'pago_id',
    as: 'pago'
  });
  _models_aplicaciones_pago_js__WEBPACK_IMPORTED_MODULE_43__/* .AplicacionPago */ .v.belongsTo(_models_facturas_proveedor_js__WEBPACK_IMPORTED_MODULE_35__/* .FacturaProveedor */ .R, {
    foreignKey: 'factura_id',
    as: 'factura'
  });
  _models_aplicaciones_pago_js__WEBPACK_IMPORTED_MODULE_43__/* .AplicacionPago */ .v.belongsTo(_models_usuarios_js__WEBPACK_IMPORTED_MODULE_0__/* .Usuario */ .P, {
    foreignKey: 'created_by',
    as: 'creador'
  });
  _models_facturas_proveedor_js__WEBPACK_IMPORTED_MODULE_35__/* .FacturaProveedor */ .R.hasMany(_models_aplicaciones_pago_js__WEBPACK_IMPORTED_MODULE_43__/* .AplicacionPago */ .v, {
    foreignKey: 'factura_id',
    as: 'aplicacionesPago'
  });

  // Adjuntos de factura (PDF / XML opcional)
  _models_facturas_proveedor_js__WEBPACK_IMPORTED_MODULE_35__/* .FacturaProveedor */ .R.hasMany(_models_factura_documentos_js__WEBPACK_IMPORTED_MODULE_44__/* .FacturaDocumento */ .Z, {
    foreignKey: 'factura_id',
    as: 'documentos'
  });
  _models_factura_documentos_js__WEBPACK_IMPORTED_MODULE_44__/* .FacturaDocumento */ .Z.belongsTo(_models_facturas_proveedor_js__WEBPACK_IMPORTED_MODULE_35__/* .FacturaProveedor */ .R, {
    foreignKey: 'factura_id',
    as: 'factura'
  });
  _models_factura_documentos_js__WEBPACK_IMPORTED_MODULE_44__/* .FacturaDocumento */ .Z.belongsTo(_models_usuarios_js__WEBPACK_IMPORTED_MODULE_0__/* .Usuario */ .P, {
    foreignKey: 'created_by',
    as: 'creadoPor'
  });

  // Adjuntos de orden y pago (mismo patron que factura)
  _models_ordenes_compra_js__WEBPACK_IMPORTED_MODULE_29__/* .OrdenCompra */ .r.hasMany(_models_orden_documentos_js__WEBPACK_IMPORTED_MODULE_45__/* .OrdenDocumento */ .n, {
    foreignKey: 'orden_compra_id',
    as: 'documentos'
  });
  _models_orden_documentos_js__WEBPACK_IMPORTED_MODULE_45__/* .OrdenDocumento */ .n.belongsTo(_models_ordenes_compra_js__WEBPACK_IMPORTED_MODULE_29__/* .OrdenCompra */ .r, {
    foreignKey: 'orden_compra_id',
    as: 'orden'
  });
  _models_orden_documentos_js__WEBPACK_IMPORTED_MODULE_45__/* .OrdenDocumento */ .n.belongsTo(_models_usuarios_js__WEBPACK_IMPORTED_MODULE_0__/* .Usuario */ .P, {
    foreignKey: 'created_by',
    as: 'creadoPor'
  });
  _models_pagos_js__WEBPACK_IMPORTED_MODULE_42__/* .Pago */ .Y.hasMany(_models_pago_documentos_js__WEBPACK_IMPORTED_MODULE_46__/* .PagoDocumento */ .k, {
    foreignKey: 'pago_id',
    as: 'documentos'
  });
  _models_pago_documentos_js__WEBPACK_IMPORTED_MODULE_46__/* .PagoDocumento */ .k.belongsTo(_models_pagos_js__WEBPACK_IMPORTED_MODULE_42__/* .Pago */ .Y, {
    foreignKey: 'pago_id',
    as: 'pago'
  });
  _models_pago_documentos_js__WEBPACK_IMPORTED_MODULE_46__/* .PagoDocumento */ .k.belongsTo(_models_usuarios_js__WEBPACK_IMPORTED_MODULE_0__/* .Usuario */ .P, {
    foreignKey: 'created_by',
    as: 'creadoPor'
  });
  associationsReady = true;
  _shared_utils_logger_js__WEBPACK_IMPORTED_MODULE_47__/* ["default"] */ .A.info('✔ Asociaciones configuradas correctamente');
}
__webpack_async_result__();
} catch(e) { __webpack_async_result__(e); } });

/***/ },

/***/ 1566
(__unused_webpack___webpack_module__, __webpack_exports__, __webpack_require__) {


// EXPORTS
__webpack_require__.d(__webpack_exports__, {
  f: () => (/* binding */ paths)
});

;// external "url"

// EXTERNAL MODULE: external "path"
var external_path_ = __webpack_require__(2521);
;// ./src/config/paths.js


const paths_filename = __WEBPACK_EXTERNAL_MODULE_url_fileURLToPath__("file:///C:/Users/ZARAGOZA051/Desktop/ORDENES_COMPRA/src/config/paths.js");
const paths_dirname = (0,external_path_.dirname)(paths_filename);
const paths = {
  root: (0,external_path_.join)(paths_dirname, '..', '..'),
  views: (0,external_path_.join)(paths_dirname, '..', 'views'),
  public: (0,external_path_.join)(paths_dirname, '..', '..', 'public'),
  uploads: (0,external_path_.join)(paths_dirname, '..', '..', 'uploads')
};

/***/ },

/***/ 9815
(__webpack_module__, __webpack_exports__, __webpack_require__) {

__webpack_require__.a(__webpack_module__, async (__webpack_handle_async_dependencies__, __webpack_async_result__) => { try {
/* harmony export */ __webpack_require__.d(__webpack_exports__, {
/* harmony export */   A: () => (__WEBPACK_DEFAULT_EXPORT__)
/* harmony export */ });
/* harmony import */ var sequelize__WEBPACK_IMPORTED_MODULE_0__ = __webpack_require__(8265);
/* harmony import */ var _config_env_mjs__WEBPACK_IMPORTED_MODULE_1__ = __webpack_require__(8754);
/* harmony import */ var _shared_utils_logger_js__WEBPACK_IMPORTED_MODULE_2__ = __webpack_require__(3176);
/* harmony import */ var _shared_utils_auditHooks_js__WEBPACK_IMPORTED_MODULE_3__ = __webpack_require__(6159);




const getConnectionConfig = () => {
  const config = {
    dialect: 'mysql',
    host: _config_env_mjs__WEBPACK_IMPORTED_MODULE_1__/* .envs */ .D.DB_CONFIG.host,
    port: 3306,
    username: _config_env_mjs__WEBPACK_IMPORTED_MODULE_1__/* .envs */ .D.DB_CONFIG.user,
    password: _config_env_mjs__WEBPACK_IMPORTED_MODULE_1__/* .envs */ .D.DB_CONFIG.password,
    database: _config_env_mjs__WEBPACK_IMPORTED_MODULE_1__/* .envs */ .D.DB_CONFIG.database,
    logging: false,
    // logging: msg => logger.debug(msg),
    define: {
      timestamps: false,
      freezeTableName: true,
      underscored: true
    },
    pool: _config_env_mjs__WEBPACK_IMPORTED_MODULE_1__/* .envs */ .D.DB_CONFIG.pool,
    dialectOptions: {
      connectTimeout: _config_env_mjs__WEBPACK_IMPORTED_MODULE_1__/* .envs */ .D.DB_CONFIG.pool.acquire
    }
  };

  // Log de configuración para debug
  _shared_utils_logger_js__WEBPACK_IMPORTED_MODULE_2__/* ["default"] */ .A.debug('Configuración de base de datos:', {
    host: config.host,
    database: config.database,
    user: config.username
  });
  return config;
};
const initializeConnection = async () => {
  try {
    const config = getConnectionConfig();
    const sequelize = new sequelize__WEBPACK_IMPORTED_MODULE_0__.Sequelize(config);
    (0,_shared_utils_auditHooks_js__WEBPACK_IMPORTED_MODULE_3__/* .registerAuditHooks */ .bd)(sequelize);
    await sequelize.authenticate();
    _shared_utils_logger_js__WEBPACK_IMPORTED_MODULE_2__/* ["default"] */ .A.info('✅ Conexión establecida correctamente');
    return sequelize;
  } catch (error) {
    _shared_utils_logger_js__WEBPACK_IMPORTED_MODULE_2__/* ["default"] */ .A.error('❌ Error conectando a la base de datos:', {
      message: error.message,
      code: error.original?.code,
      sqlMessage: error.original?.sqlMessage
    });
    throw error;
  }
};
const sequelize = await initializeConnection();
/* harmony default export */ const __WEBPACK_DEFAULT_EXPORT__ = (sequelize);
__webpack_async_result__();
} catch(e) { __webpack_async_result__(e); } }, 1);

/***/ },

/***/ 1028
(__unused_webpack___webpack_module__, __webpack_exports__, __webpack_require__) {


// EXPORTS
__webpack_require__.d(__webpack_exports__, {
  k: () => (/* binding */ enviarCorreo)
});

// EXTERNAL MODULE: ./src/config/env.mjs + 1 modules
var env = __webpack_require__(8754);
;// external "nodemailer"

// EXTERNAL MODULE: ./src/shared/utils/logger.js + 3 modules
var logger = __webpack_require__(3176);
// EXTERNAL MODULE: ./src/shared/utils/CustomError.js
var CustomError = __webpack_require__(4835);
;// ./src/emails/templates/ordenCompra.template.js
const money = (value, moneda) => Number(value ?? 0).toLocaleString('es-MX', {
  style: 'currency',
  currency: moneda
});
const escapeHtml = value => String(value ?? '').replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;');
const ordenCompraTemplate = ({
  folio,
  data
}) => ({
  from: '"Grupo LG" <mezclas.rancho@portalrancho.com.mx>',
  subject: `Orden de Compra ${escapeHtml(folio)}`,
  html: `<body style="font-family: Arial, sans-serif; line-height: 1.6; color: #333; max-width: 700px; margin: 0 auto; padding: 20px;">
    <div style="background-color: #1a2744; color: white; text-align: center; padding: 20px;">
        <h1 style="margin: 0;">Grupo LG</h1>
        <p style="margin: 5px 0 0;">Orden de Compra</p>
    </div>
    <div style="background-color: #f9f9f9; border-radius: 5px; padding: 20px; margin-top: 20px;">
        <h2 style="margin-top: 0;">Orden de Compra <b>${escapeHtml(folio)}</b></h2>
        <p>Estimado(a) ${escapeHtml(data.proveedor)},</p>
        <p>Le hacemos llegar la siguiente orden de compra para su atención:</p>

        <h4>Datos de la orden:</h4>
        <ul>
            <li><strong>Folio:</strong> ${escapeHtml(folio)}</li>
            <li><strong>Fecha de orden:</strong> ${escapeHtml(data.fechaOrden) || '—'}</li>
            <li><strong>Fecha de entrega:</strong> ${escapeHtml(data.fechaEntrega) || '—'}</li>
            <li><strong>Proveedor:</strong> ${escapeHtml(data.proveedor)}</li>
            <li><strong>Condición de pago:</strong> ${escapeHtml(data.condicion) || '—'}</li>
            <li><strong>Moneda:</strong> ${escapeHtml(data.moneda)}</li>
        </ul>

        <h4>Conceptos:</h4>
        <table style="width: 100%; border-collapse: collapse; font-size: 14px;">
            <thead>
                <tr style="background-color: #1a2744; color: white;">
                    <th style="padding: 8px; text-align: left;">Descripción</th>
                    <th style="padding: 8px; text-align: right;">Cantidad</th>
                    <th style="padding: 8px; text-align: right;">Precio</th>
                    <th style="padding: 8px; text-align: right;">Total</th>
                </tr>
            </thead>
            <tbody>
                ${data.conceptos.map(c => `
                <tr style="border-bottom: 1px solid #e0e0e0;">
                    <td style="padding: 8px;">${escapeHtml(c.descripcion)}</td>
                    <td style="padding: 8px; text-align: right;">${c.cantidad}</td>
                    <td style="padding: 8px; text-align: right;">${money(c.precioUnitario, data.moneda)}</td>
                    <td style="padding: 8px; text-align: right;">${money(c.total, data.moneda)}</td>
                </tr>`).join('')}
            </tbody>
        </table>

        <div style="text-align: right; margin-top: 16px; font-size: 14px;">
            <p style="margin: 4px 0;"><strong>Subtotal:</strong> ${money(data.subtotal, data.moneda)}</p>
            <p style="margin: 4px 0;"><strong>Impuestos:</strong> ${money(data.impuestos, data.moneda)}</p>
            <p style="margin: 4px 0;"><strong>Retenciones:</strong> ${money(data.retenciones, data.moneda)}</p>
            <p style="margin: 8px 0 0; font-size: 16px;"><strong>Total:</strong> <b>${money(data.total, data.moneda)}</b></p>
        </div>

        <p style="margin-top: 20px;">El documento en PDF va adjunto a este correo.</p>
        <p>Si tiene alguna pregunta, contacte a nuestro equipo de compras.</p>
        <p>Atentamente,<br>El equipo de Grupo LG</p>
    </div>
</body>`
});
;// ./src/emails/index.js





const createTransporter = () => {
  const transporter = __WEBPACK_EXTERNAL_MODULE_nodemailer_default__.createTransport({
    host: 'portalrancho.com.mx',
    port: 465,
    secure: true,
    auth: {
      user: env/* envs */.D.EMAIL_USER,
      pass: env/* envs */.D.EMAIL_PASSWORD
    },
    tls: {
      rejectUnauthorized: true,
      minVersion: 'TLSv1.2'
    },
    pool: true,
    debug: env/* envs */.D.MODE === 'development',
    logger: false
  });
  transporter.verify(error => {
    if (error) {
      logger/* default */.A.error('Error en verificación SMTP:', error);
    } else {
      logger/* default */.A.info('Servidor SMTP listo');
    }
  });
  return transporter;
};
const sendMail = async message => {
  const transporter = createTransporter();
  try {
    const info = await transporter.sendMail(message);
    logger/* default */.A.info('Correo enviado:', {
      messageId: info.messageId,
      response: info.response
    });
    return info;
  } catch (error) {
    logger/* default */.A.error('Error al enviar correo:', {
      error: error.message,
      code: error.code,
      command: error.command,
      response: error.response
    });
    throw error;
  }
};
const validateEmailData = (type, data) => {
  const requiredFields = {
    ordenCompra: ['email', 'folio', 'data']
  };
  const fields = requiredFields[type] || [];
  const missing = fields.filter(field => !data[field]);
  if (missing.length > 0) {
    throw new CustomError/* ValidationError */.yI(`Faltan campos requeridos para el tipo ${type}: ${missing.join(', ')}`);
  }
};
const templateFns = {
  ordenCompra: ordenCompraTemplate
};
const enviarCorreo = async params => {
  const {
    type,
    email,
    token = '',
    fechaSolicitud = '',
    nombre = 'Usuario',
    solicitudId = '',
    status = '',
    usuario = {},
    data = {},
    folio = '',
    attachments = []
  } = params;
  const DEV_EMAIL = 'zaragoza051@lgfrutas.com.mx';
  const PRODUCTION_MODE = 'production';
  validateEmailData(type, params);
  if (!email || !type) {
    throw new CustomError/* ValidationError */.yI('Email y tipo de mensaje son requeridos');
  }
  const templateFn = templateFns[type];
  if (!templateFn) {
    throw new CustomError/* ValidationError */.yI(`Tipo de mensaje "${type}" no válido`);
  }
  logger/* default */.A.debug('Enviando correo con los siguientes datos:', {
    MODE: env/* envs */.D.MODE,
    type,
    to: env/* envs */.D.MODE !== PRODUCTION_MODE ? DEV_EMAIL : email
  });
  const template = templateFn({
    nombre,
    solicitudId,
    status,
    fechaSolicitud,
    token,
    usuario,
    data,
    folio
  });
  const message = {
    ...template,
    to: env/* envs */.D.MODE !== PRODUCTION_MODE ? DEV_EMAIL : email,
    attachments
  };
  try {
    const result = await sendMail(message);
    return {
      success: true,
      messageId: result.messageId
    };
  } catch (error) {
    logger/* default */.A.error('Error en enviarCorreo:', error);
    throw error;
  }
};

/***/ },

/***/ 7499
(__unused_webpack___webpack_module__, __webpack_exports__, __webpack_require__) {


// EXPORTS
__webpack_require__.d(__webpack_exports__, {
  f: () => (/* binding */ generarOrdenPdf)
});

;// external "pdfkit"

;// ./src/emails/ordenCompraPdf.js

const money = (value, moneda) => Number(value ?? 0).toLocaleString('es-MX', {
  style: 'currency',
  currency: moneda
});
const COLUMNAS = [{
  titulo: 'Descripción',
  x: 40,
  width: 200
}, {
  titulo: 'Cant.',
  x: 245,
  width: 50
}, {
  titulo: 'Precio',
  x: 300,
  width: 75
}, {
  titulo: 'Impuestos',
  x: 380,
  width: 80
}, {
  titulo: 'Total',
  x: 465,
  width: 85
}];
const generarOrdenPdf = orden => new Promise((resolve, reject) => {
  const doc = new __WEBPACK_EXTERNAL_MODULE_pdfkit_default__({
    margin: 40,
    size: 'LETTER',
    compress: false
  });
  const chunks = [];
  doc.on('data', chunk => chunks.push(chunk));
  doc.on('end', () => resolve(Buffer.concat(chunks)));
  doc.on('error', reject);
  const {
    moneda
  } = orden;
  const margenInferior = () => doc.page.maxY();
  doc.fontSize(18).font('Helvetica-Bold').text(`Orden de Compra ${orden.folio}`, {
    align: 'left'
  });
  doc.moveDown(0.5);
  doc.fontSize(10).font('Helvetica');
  if (orden.empresa) {
    doc.font('Helvetica-Bold').text('Empresa:');
    doc.font('Helvetica');
    doc.text(`${orden.empresa.nombre || '—'}${orden.empresa.rfc ? ` · RFC ${orden.empresa.rfc}` : ''}`);
  }
  doc.moveDown(0.3);
  doc.font('Helvetica-Bold').text('Proveedor:');
  doc.font('Helvetica');
  const prov = orden.proveedorDetalle || {};
  doc.text(`${orden.proveedor || prov.razon_social || '—'}`);
  if (prov.nombre_comercial) doc.text(`Nombre comercial: ${prov.nombre_comercial}`);
  if (prov.rfc) doc.text(`RFC: ${prov.rfc}`);
  if (prov.contacto || prov.correo || prov.telefono) {
    doc.text([prov.contacto, prov.correo, prov.telefono].filter(Boolean).join(' · '));
  }
  const direccionProv = [prov.direccion, prov.ciudad, prov.estado].filter(Boolean).join(', ');
  if (direccionProv) doc.text(direccionProv);
  doc.moveDown(0.5);
  doc.text(`Solicitud: ${orden.solicitudFolio || '—'}`);
  doc.text(`Fecha de orden: ${orden.fechaOrden || '—'}`);
  doc.text(`Fecha de entrega: ${orden.fechaEntrega || '—'}`);
  if (orden.fechaRequerida) doc.text(`Fecha requerida: ${orden.fechaRequerida}`);
  if (orden.temporada) doc.text(`Temporada: ${orden.temporada}`);
  doc.text(`Moneda: ${orden.moneda}${Number(orden.tipoCambio) > 1 ? ` · Tipo de cambio ${orden.tipoCambio}` : ''}`);
  if (orden.condicion) doc.text(`Condición de pago: ${orden.condicion}`);
  if (orden.metodoPago) doc.text(`Método de pago: ${orden.metodoPago}`);
  if (orden.cotizacionNumero) {
    doc.text(`Cotización: ${orden.cotizacionNumero}${orden.cotizacionVigencia ? ` · Vigencia ${orden.cotizacionVigencia}` : ''}`);
  }
  if (orden.elaboradoPor) doc.text(`Elaboró: ${orden.elaboradoPor}`);
  doc.moveDown(1);
  const encabezadoTabla = y => {
    doc.font('Helvetica-Bold').fontSize(10);
    for (const col of COLUMNAS) {
      doc.text(col.titulo, col.x, y, {
        width: col.width
      });
    }
    let yy = y + 16;
    doc.moveTo(40, yy - 2).lineTo(550, yy - 2).strokeColor('#999999').lineWidth(0.5).stroke();
    return yy + 4;
  };
  let y = encabezadoTabla(doc.y);
  doc.font('Helvetica').fontSize(10);
  for (const concepto of orden.conceptos) {
    if (y > margenInferior() - 24) {
      doc.addPage();
      y = encabezadoTabla(doc.page.margins.top);
      doc.font('Helvetica').fontSize(10);
    }
    doc.text(concepto.unidad ? `${concepto.descripcion} (${concepto.unidad})` : concepto.descripcion, 40, y, {
      width: 200
    });
    doc.text(String(concepto.cantidad), 245, y, {
      width: 50
    });
    doc.text(money(concepto.precioUnitario, moneda), 300, y, {
      width: 75
    });
    doc.text(money(concepto.impuestos ?? 0, moneda), 380, y, {
      width: 80
    });
    doc.text(money(concepto.total, moneda), 465, y, {
      width: 85
    });
    y += 18;
  }
  if (y > margenInferior() - 110) {
    doc.addPage();
    y = doc.page.margins.top;
  }
  y += 10;
  doc.font('Helvetica-Bold').fontSize(10);
  doc.text(`Subtotal: ${money(orden.subtotal, moneda)}`, 340, y, {
    width: 210,
    align: 'right'
  });
  doc.text(`Impuestos: ${money(orden.impuestos, moneda)}`, 340, y += 16, {
    width: 210,
    align: 'right'
  });
  doc.text(`Retenciones: ${money(orden.retenciones, moneda)}`, 340, y += 16, {
    width: 210,
    align: 'right'
  });
  doc.fontSize(12).text(`Total: ${money(orden.total, moneda)}`, 340, y += 20, {
    width: 210,
    align: 'right'
  });
  y += 46;
  if (y > margenInferior() - 90) {
    doc.addPage();
    y = doc.page.margins.top;
  }
  doc.font('Helvetica-Bold').fontSize(10);
  doc.text('Firmas', 40, y);
  y += 34;
  doc.font('Helvetica').fontSize(9);
  const bloqueFirma = (x, titulo, nombre) => {
    doc.moveTo(x, y + 22).lineTo(x + 150, y + 22).strokeColor('#999999').lineWidth(0.5).stroke();
    doc.text(titulo, x, y + 28, {
      width: 150
    });
    if (nombre) doc.text(nombre, x, y + 40, {
      width: 150
    });
  };
  bloqueFirma(40, 'Elaboró', orden.elaboradoPor);
  bloqueFirma(220, 'Aprobó', orden.aprobadoPor);
  bloqueFirma(400, 'Proveedor (aceptación)', orden.proveedor);
  y += 70;
  doc.fontSize(8).font('Helvetica').fillColor('#666666').text('Documento generado desde el sistema de Órdenes de Compra', 40, y, {
    width: 510,
    align: 'center'
  });
  doc.end();
});

/***/ },

/***/ 7860
(__webpack_module__, __webpack_exports__, __webpack_require__) {

__webpack_require__.a(__webpack_module__, async (__webpack_handle_async_dependencies__, __webpack_async_result__) => { try {
/* harmony export */ __webpack_require__.d(__webpack_exports__, {
/* harmony export */   w: () => (/* binding */ Accion)
/* harmony export */ });
/* harmony import */ var sequelize__WEBPACK_IMPORTED_MODULE_0__ = __webpack_require__(8265);
/* harmony import */ var _db_db_js__WEBPACK_IMPORTED_MODULE_1__ = __webpack_require__(9815);
var __webpack_async_dependencies__ = __webpack_handle_async_dependencies__([_db_db_js__WEBPACK_IMPORTED_MODULE_1__]);
var __webpack_async_dependencies_result__ = (__webpack_async_dependencies__.then ? (await __webpack_async_dependencies__)() : __webpack_async_dependencies__);
_db_db_js__WEBPACK_IMPORTED_MODULE_1__ = __webpack_async_dependencies_result__[0];


const accionesConfig = {
  id: {
    type: sequelize__WEBPACK_IMPORTED_MODULE_0__.DataTypes.INTEGER,
    primaryKey: true,
    autoIncrement: true
  },
  nombre: {
    type: sequelize__WEBPACK_IMPORTED_MODULE_0__.DataTypes.STRING(30),
    allowNull: false,
    unique: true
  }
};
const Accion = _db_db_js__WEBPACK_IMPORTED_MODULE_1__/* ["default"] */ .A.define('acciones', accionesConfig, {
  tableName: 'acciones',
  timestamps: false,
  freezeTableName: true
});
__webpack_async_result__();
} catch(e) { __webpack_async_result__(e); } });

/***/ },

/***/ 5306
(__webpack_module__, __webpack_exports__, __webpack_require__) {

__webpack_require__.a(__webpack_module__, async (__webpack_handle_async_dependencies__, __webpack_async_result__) => { try {
/* harmony export */ __webpack_require__.d(__webpack_exports__, {
/* harmony export */   C: () => (/* binding */ Almacen)
/* harmony export */ });
/* harmony import */ var sequelize__WEBPACK_IMPORTED_MODULE_0__ = __webpack_require__(8265);
/* harmony import */ var _db_db_js__WEBPACK_IMPORTED_MODULE_1__ = __webpack_require__(9815);
var __webpack_async_dependencies__ = __webpack_handle_async_dependencies__([_db_db_js__WEBPACK_IMPORTED_MODULE_1__]);
var __webpack_async_dependencies_result__ = (__webpack_async_dependencies__.then ? (await __webpack_async_dependencies__)() : __webpack_async_dependencies__);
_db_db_js__WEBPACK_IMPORTED_MODULE_1__ = __webpack_async_dependencies_result__[0];


const almacenesConfig = {
  id: {
    type: sequelize__WEBPACK_IMPORTED_MODULE_0__.DataTypes.INTEGER,
    primaryKey: true,
    autoIncrement: true
  },
  empresa_id: {
    type: sequelize__WEBPACK_IMPORTED_MODULE_0__.DataTypes.INTEGER,
    allowNull: false
  },
  codigo: {
    type: sequelize__WEBPACK_IMPORTED_MODULE_0__.DataTypes.STRING(30),
    allowNull: false
  },
  nombre: {
    type: sequelize__WEBPACK_IMPORTED_MODULE_0__.DataTypes.STRING(150),
    allowNull: false
  },
  activo: {
    type: sequelize__WEBPACK_IMPORTED_MODULE_0__.DataTypes.BOOLEAN,
    allowNull: false,
    defaultValue: true
  },
  es_default: {
    type: sequelize__WEBPACK_IMPORTED_MODULE_0__.DataTypes.BOOLEAN,
    allowNull: false,
    defaultValue: false
  },
  created_at: {
    type: sequelize__WEBPACK_IMPORTED_MODULE_0__.DataTypes.DATE,
    allowNull: true,
    defaultValue: sequelize__WEBPACK_IMPORTED_MODULE_0__.DataTypes.NOW
  },
  updated_at: {
    type: sequelize__WEBPACK_IMPORTED_MODULE_0__.DataTypes.DATE,
    allowNull: true,
    defaultValue: sequelize__WEBPACK_IMPORTED_MODULE_0__.DataTypes.NOW
  }
};
const Almacen = _db_db_js__WEBPACK_IMPORTED_MODULE_1__/* ["default"] */ .A.define('almacenes', almacenesConfig, {
  tableName: 'almacenes',
  timestamps: false,
  freezeTableName: true,
  indexes: [{
    name: 'uq_almacen_empresa_codigo',
    unique: true,
    fields: ['empresa_id', 'codigo']
  }, {
    name: 'uq_almacen_empresa_id',
    unique: true,
    fields: ['empresa_id', 'id']
  }]
});
__webpack_async_result__();
} catch(e) { __webpack_async_result__(e); } });

/***/ },

/***/ 8172
(__webpack_module__, __webpack_exports__, __webpack_require__) {

__webpack_require__.a(__webpack_module__, async (__webpack_handle_async_dependencies__, __webpack_async_result__) => { try {
/* harmony export */ __webpack_require__.d(__webpack_exports__, {
/* harmony export */   v: () => (/* binding */ AplicacionPago)
/* harmony export */ });
/* harmony import */ var sequelize__WEBPACK_IMPORTED_MODULE_0__ = __webpack_require__(8265);
/* harmony import */ var _db_db_js__WEBPACK_IMPORTED_MODULE_1__ = __webpack_require__(9815);
var __webpack_async_dependencies__ = __webpack_handle_async_dependencies__([_db_db_js__WEBPACK_IMPORTED_MODULE_1__]);
var __webpack_async_dependencies_result__ = (__webpack_async_dependencies__.then ? (await __webpack_async_dependencies__)() : __webpack_async_dependencies__);
_db_db_js__WEBPACK_IMPORTED_MODULE_1__ = __webpack_async_dependencies_result__[0];


const modelConfig = {
  id: {
    type: sequelize__WEBPACK_IMPORTED_MODULE_0__.DataTypes.INTEGER,
    primaryKey: true,
    autoIncrement: true,
    allowNull: false
  },
  pago_id: {
    type: sequelize__WEBPACK_IMPORTED_MODULE_0__.DataTypes.INTEGER,
    allowNull: false
  },
  factura_id: {
    type: sequelize__WEBPACK_IMPORTED_MODULE_0__.DataTypes.UUID,
    allowNull: false
  },
  monto_aplicado: {
    type: sequelize__WEBPACK_IMPORTED_MODULE_0__.DataTypes.DECIMAL(14, 4),
    allowNull: false
  },
  created_at: {
    type: sequelize__WEBPACK_IMPORTED_MODULE_0__.DataTypes.DATE,
    allowNull: true,
    defaultValue: sequelize__WEBPACK_IMPORTED_MODULE_0__.DataTypes.NOW
  },
  created_by: {
    type: sequelize__WEBPACK_IMPORTED_MODULE_0__.DataTypes.INTEGER,
    allowNull: true
  }
};
const AplicacionPago = _db_db_js__WEBPACK_IMPORTED_MODULE_1__/* ["default"] */ .A.define('aplicaciones_pago', modelConfig, {
  tableName: 'aplicaciones_pago',
  timestamps: false,
  freezeTableName: true,
  indexes: [{
    name: 'uq_aplicacion_pago_factura',
    unique: true,
    fields: ['pago_id', 'factura_id']
  }]
});
__webpack_async_result__();
} catch(e) { __webpack_async_result__(e); } });

/***/ },

/***/ 721
(__webpack_module__, __webpack_exports__, __webpack_require__) {

__webpack_require__.a(__webpack_module__, async (__webpack_handle_async_dependencies__, __webpack_async_result__) => { try {
/* harmony export */ __webpack_require__.d(__webpack_exports__, {
/* harmony export */   K: () => (/* binding */ CentroCosto)
/* harmony export */ });
/* harmony import */ var sequelize__WEBPACK_IMPORTED_MODULE_0__ = __webpack_require__(8265);
/* harmony import */ var _db_db_js__WEBPACK_IMPORTED_MODULE_1__ = __webpack_require__(9815);
var __webpack_async_dependencies__ = __webpack_handle_async_dependencies__([_db_db_js__WEBPACK_IMPORTED_MODULE_1__]);
var __webpack_async_dependencies_result__ = (__webpack_async_dependencies__.then ? (await __webpack_async_dependencies__)() : __webpack_async_dependencies__);
_db_db_js__WEBPACK_IMPORTED_MODULE_1__ = __webpack_async_dependencies_result__[0];


const centrosCostosConfig = {
  id: {
    type: sequelize__WEBPACK_IMPORTED_MODULE_0__.DataTypes.INTEGER,
    primaryKey: true,
    autoIncrement: true
  },
  empresa_id: {
    type: sequelize__WEBPACK_IMPORTED_MODULE_0__.DataTypes.INTEGER,
    allowNull: false
  },
  clave: {
    type: sequelize__WEBPACK_IMPORTED_MODULE_0__.DataTypes.STRING(30),
    allowNull: false
  },
  nombre: {
    type: sequelize__WEBPACK_IMPORTED_MODULE_0__.DataTypes.STRING(150),
    allowNull: false
  },
  activo: {
    type: sequelize__WEBPACK_IMPORTED_MODULE_0__.DataTypes.BOOLEAN,
    allowNull: true,
    defaultValue: true
  },
  created_at: {
    type: sequelize__WEBPACK_IMPORTED_MODULE_0__.DataTypes.DATE,
    allowNull: true,
    defaultValue: sequelize__WEBPACK_IMPORTED_MODULE_0__.DataTypes.NOW
  },
  updated_at: {
    type: sequelize__WEBPACK_IMPORTED_MODULE_0__.DataTypes.DATE,
    allowNull: true,
    defaultValue: sequelize__WEBPACK_IMPORTED_MODULE_0__.DataTypes.NOW
  }
};
const CentroCosto = _db_db_js__WEBPACK_IMPORTED_MODULE_1__/* ["default"] */ .A.define('centros_costos', centrosCostosConfig, {
  tableName: 'centros_costos',
  timestamps: false,
  freezeTableName: true,
  indexes: [{
    name: 'uq_centro_empresa_clave',
    unique: true,
    fields: ['empresa_id', 'clave']
  }, {
    name: 'uq_centro_empresa_id',
    unique: true,
    fields: ['empresa_id', 'id']
  }]
});
__webpack_async_result__();
} catch(e) { __webpack_async_result__(e); } });

/***/ },

/***/ 6483
(__webpack_module__, __webpack_exports__, __webpack_require__) {

__webpack_require__.a(__webpack_module__, async (__webpack_handle_async_dependencies__, __webpack_async_result__) => { try {
/* harmony export */ __webpack_require__.d(__webpack_exports__, {
/* harmony export */   p: () => (/* binding */ ConceptoCotizacion)
/* harmony export */ });
/* harmony import */ var sequelize__WEBPACK_IMPORTED_MODULE_0__ = __webpack_require__(8265);
/* harmony import */ var _db_db_js__WEBPACK_IMPORTED_MODULE_1__ = __webpack_require__(9815);
var __webpack_async_dependencies__ = __webpack_handle_async_dependencies__([_db_db_js__WEBPACK_IMPORTED_MODULE_1__]);
var __webpack_async_dependencies_result__ = (__webpack_async_dependencies__.then ? (await __webpack_async_dependencies__)() : __webpack_async_dependencies__);
_db_db_js__WEBPACK_IMPORTED_MODULE_1__ = __webpack_async_dependencies_result__[0];


const conceptosCotizacionConfig = {
  id: {
    type: sequelize__WEBPACK_IMPORTED_MODULE_0__.DataTypes.INTEGER,
    primaryKey: true,
    autoIncrement: true
  },
  cotizacion_id: {
    type: sequelize__WEBPACK_IMPORTED_MODULE_0__.DataTypes.INTEGER,
    allowNull: false
  },
  concepto_solicitud_id: {
    type: sequelize__WEBPACK_IMPORTED_MODULE_0__.DataTypes.INTEGER,
    allowNull: true
  },
  descripcion: {
    type: sequelize__WEBPACK_IMPORTED_MODULE_0__.DataTypes.TEXT,
    allowNull: false
  },
  tipo_concepto: {
    type: sequelize__WEBPACK_IMPORTED_MODULE_0__.DataTypes.ENUM('producto', 'servicio'),
    allowNull: true
  },
  producto_id: {
    type: sequelize__WEBPACK_IMPORTED_MODULE_0__.DataTypes.INTEGER,
    allowNull: true
  },
  servicio_id: {
    type: sequelize__WEBPACK_IMPORTED_MODULE_0__.DataTypes.INTEGER,
    allowNull: true
  },
  unidad_medida_id: {
    type: sequelize__WEBPACK_IMPORTED_MODULE_0__.DataTypes.INTEGER,
    allowNull: true
  },
  cantidad: {
    type: sequelize__WEBPACK_IMPORTED_MODULE_0__.DataTypes.DECIMAL(12, 2),
    allowNull: false
  },
  precio_unitario: {
    type: sequelize__WEBPACK_IMPORTED_MODULE_0__.DataTypes.DECIMAL(14, 4),
    allowNull: false
  },
  impuestos: {
    type: sequelize__WEBPACK_IMPORTED_MODULE_0__.DataTypes.DECIMAL(14, 4),
    allowNull: false,
    defaultValue: 0
  },
  retenciones: {
    type: sequelize__WEBPACK_IMPORTED_MODULE_0__.DataTypes.DECIMAL(14, 4),
    allowNull: false,
    defaultValue: 0
  },
  total: {
    type: sequelize__WEBPACK_IMPORTED_MODULE_0__.DataTypes.DECIMAL(14, 4),
    allowNull: false
  },
  created_at: {
    type: sequelize__WEBPACK_IMPORTED_MODULE_0__.DataTypes.DATE,
    allowNull: true,
    defaultValue: sequelize__WEBPACK_IMPORTED_MODULE_0__.DataTypes.NOW
  },
  updated_at: {
    type: sequelize__WEBPACK_IMPORTED_MODULE_0__.DataTypes.DATE,
    allowNull: true,
    defaultValue: sequelize__WEBPACK_IMPORTED_MODULE_0__.DataTypes.NOW
  },
  deleted_at: {
    type: sequelize__WEBPACK_IMPORTED_MODULE_0__.DataTypes.DATE,
    allowNull: true
  },
  created_by: {
    type: sequelize__WEBPACK_IMPORTED_MODULE_0__.DataTypes.INTEGER,
    allowNull: true
  },
  updated_by: {
    type: sequelize__WEBPACK_IMPORTED_MODULE_0__.DataTypes.INTEGER,
    allowNull: true
  },
  deleted_by: {
    type: sequelize__WEBPACK_IMPORTED_MODULE_0__.DataTypes.INTEGER,
    allowNull: true
  }
};
const ConceptoCotizacion = _db_db_js__WEBPACK_IMPORTED_MODULE_1__/* ["default"] */ .A.define('conceptos_cotizacion', conceptosCotizacionConfig, {
  tableName: 'conceptos_cotizacion',
  timestamps: true,
  createdAt: 'created_at',
  updatedAt: 'updated_at',
  deletedAt: 'deleted_at',
  paranoid: true,
  freezeTableName: true,
  indexes: [{
    name: 'uq_cotizacion_concepto_solicitud',
    unique: true,
    fields: ['cotizacion_id', 'concepto_solicitud_id']
  }, {
    name: 'uq_concepto_cotizacion_id',
    unique: true,
    fields: ['id', 'cotizacion_id']
  }]
});
__webpack_async_result__();
} catch(e) { __webpack_async_result__(e); } });

/***/ },

/***/ 6269
(__webpack_module__, __webpack_exports__, __webpack_require__) {

__webpack_require__.a(__webpack_module__, async (__webpack_handle_async_dependencies__, __webpack_async_result__) => { try {
/* harmony export */ __webpack_require__.d(__webpack_exports__, {
/* harmony export */   l: () => (/* binding */ ConceptoCotizacionImpuesto)
/* harmony export */ });
/* harmony import */ var sequelize__WEBPACK_IMPORTED_MODULE_0__ = __webpack_require__(8265);
/* harmony import */ var _db_db_js__WEBPACK_IMPORTED_MODULE_1__ = __webpack_require__(9815);
var __webpack_async_dependencies__ = __webpack_handle_async_dependencies__([_db_db_js__WEBPACK_IMPORTED_MODULE_1__]);
var __webpack_async_dependencies_result__ = (__webpack_async_dependencies__.then ? (await __webpack_async_dependencies__)() : __webpack_async_dependencies__);
_db_db_js__WEBPACK_IMPORTED_MODULE_1__ = __webpack_async_dependencies_result__[0];


const conceptosCotizacionImpuestosConfig = {
  id: {
    type: sequelize__WEBPACK_IMPORTED_MODULE_0__.DataTypes.INTEGER,
    primaryKey: true,
    autoIncrement: true
  },
  concepto_cotizacion_id: {
    type: sequelize__WEBPACK_IMPORTED_MODULE_0__.DataTypes.INTEGER,
    allowNull: false
  },
  codigo_impuesto: {
    type: sequelize__WEBPACK_IMPORTED_MODULE_0__.DataTypes.STRING(10),
    allowNull: false
  },
  tipo_impuesto: {
    type: sequelize__WEBPACK_IMPORTED_MODULE_0__.DataTypes.ENUM('traslado', 'retencion'),
    allowNull: false
  },
  tipo_factor: {
    type: sequelize__WEBPACK_IMPORTED_MODULE_0__.DataTypes.ENUM('tasa', 'cuota', 'exento'),
    allowNull: false
  },
  tasa_cuota: {
    type: sequelize__WEBPACK_IMPORTED_MODULE_0__.DataTypes.DECIMAL(18, 8),
    allowNull: true
  },
  base: {
    type: sequelize__WEBPACK_IMPORTED_MODULE_0__.DataTypes.DECIMAL(14, 4),
    allowNull: false
  },
  importe: {
    type: sequelize__WEBPACK_IMPORTED_MODULE_0__.DataTypes.DECIMAL(14, 4),
    allowNull: false
  },
  created_at: {
    type: sequelize__WEBPACK_IMPORTED_MODULE_0__.DataTypes.DATE,
    allowNull: true,
    defaultValue: sequelize__WEBPACK_IMPORTED_MODULE_0__.DataTypes.NOW
  },
  updated_at: {
    type: sequelize__WEBPACK_IMPORTED_MODULE_0__.DataTypes.DATE,
    allowNull: true,
    defaultValue: sequelize__WEBPACK_IMPORTED_MODULE_0__.DataTypes.NOW
  }
};
const ConceptoCotizacionImpuesto = _db_db_js__WEBPACK_IMPORTED_MODULE_1__/* ["default"] */ .A.define('conceptos_cotizacion_impuestos', conceptosCotizacionImpuestosConfig, {
  tableName: 'conceptos_cotizacion_impuestos',
  timestamps: false,
  freezeTableName: true,
  indexes: [{
    name: 'uq_impuesto_cotizacion_concepto',
    unique: true,
    fields: ['concepto_cotizacion_id', 'codigo_impuesto', 'tipo_impuesto', 'tipo_factor']
  }]
});
__webpack_async_result__();
} catch(e) { __webpack_async_result__(e); } });

/***/ },

/***/ 4260
(__webpack_module__, __webpack_exports__, __webpack_require__) {

__webpack_require__.a(__webpack_module__, async (__webpack_handle_async_dependencies__, __webpack_async_result__) => { try {
/* harmony export */ __webpack_require__.d(__webpack_exports__, {
/* harmony export */   C: () => (/* binding */ ConceptoFactura)
/* harmony export */ });
/* harmony import */ var sequelize__WEBPACK_IMPORTED_MODULE_0__ = __webpack_require__(8265);
/* harmony import */ var _db_db_js__WEBPACK_IMPORTED_MODULE_1__ = __webpack_require__(9815);
var __webpack_async_dependencies__ = __webpack_handle_async_dependencies__([_db_db_js__WEBPACK_IMPORTED_MODULE_1__]);
var __webpack_async_dependencies_result__ = (__webpack_async_dependencies__.then ? (await __webpack_async_dependencies__)() : __webpack_async_dependencies__);
_db_db_js__WEBPACK_IMPORTED_MODULE_1__ = __webpack_async_dependencies_result__[0];


const round4 = value => Math.round(Number(value) * 10000) / 10000;
const modelConfig = {
  id: {
    type: sequelize__WEBPACK_IMPORTED_MODULE_0__.DataTypes.UUID,
    primaryKey: true,
    defaultValue: sequelize__WEBPACK_IMPORTED_MODULE_0__.DataTypes.UUIDV4,
    collate: 'utf8mb4_bin'
  },
  factura_id: {
    type: sequelize__WEBPACK_IMPORTED_MODULE_0__.DataTypes.UUID,
    allowNull: false,
    collate: 'utf8mb4_bin'
  },
  concepto_orden_id: {
    type: sequelize__WEBPACK_IMPORTED_MODULE_0__.DataTypes.INTEGER,
    allowNull: true
  },
  concepto_orden_impuesto_id: {
    type: sequelize__WEBPACK_IMPORTED_MODULE_0__.DataTypes.INTEGER,
    allowNull: true
  },
  cantidad: {
    type: sequelize__WEBPACK_IMPORTED_MODULE_0__.DataTypes.DECIMAL(14, 4),
    allowNull: false
  },
  precio_unitario: {
    type: sequelize__WEBPACK_IMPORTED_MODULE_0__.DataTypes.DECIMAL(14, 4),
    allowNull: false
  },
  impuestos: {
    type: sequelize__WEBPACK_IMPORTED_MODULE_0__.DataTypes.DECIMAL(14, 4),
    allowNull: false,
    defaultValue: 0
  },
  base: {
    type: sequelize__WEBPACK_IMPORTED_MODULE_0__.DataTypes.DECIMAL(14, 4),
    allowNull: false
  },
  importe: {
    type: sequelize__WEBPACK_IMPORTED_MODULE_0__.DataTypes.DECIMAL(14, 4),
    allowNull: false
  },
  traslado: {
    type: sequelize__WEBPACK_IMPORTED_MODULE_0__.DataTypes.DECIMAL(14, 4),
    allowNull: false,
    defaultValue: 0
  },
  retencion: {
    type: sequelize__WEBPACK_IMPORTED_MODULE_0__.DataTypes.DECIMAL(14, 4),
    allowNull: false,
    defaultValue: 0
  },
  impuesto_id: {
    type: sequelize__WEBPACK_IMPORTED_MODULE_0__.DataTypes.UUID,
    allowNull: true
  },
  created_at: {
    type: sequelize__WEBPACK_IMPORTED_MODULE_0__.DataTypes.DATE,
    allowNull: false,
    defaultValue: sequelize__WEBPACK_IMPORTED_MODULE_0__.DataTypes.NOW
  },
  updated_at: {
    type: sequelize__WEBPACK_IMPORTED_MODULE_0__.DataTypes.DATE,
    allowNull: false,
    defaultValue: sequelize__WEBPACK_IMPORTED_MODULE_0__.DataTypes.NOW
  }
};
const ConceptoFactura = _db_db_js__WEBPACK_IMPORTED_MODULE_1__/* ["default"] */ .A.define('conceptos_factura', modelConfig, {
  tableName: 'conceptos_factura',
  timestamps: false,
  freezeTableName: true,
  hooks: {
    beforeValidate: async instance => {
      if (instance.get('cantidad') !== undefined && instance.get('precio_unitario') !== undefined) {
        instance.set('base', round4(Number(instance.get('cantidad')) * Number(instance.get('precio_unitario'))));
      }
    }
  }
});
ConceptoFactura.prototype.getTotalLinea = function () {
  const base = Number(this.get('base') || 0);
  const impuestos = this.get('impuestos');
  const traslado = this.get('traslado');
  const retencion = Number(this.get('retencion') || 0);
  return round4(base + Number(impuestos ?? traslado ?? 0) - retencion);
};
ConceptoFactura.prototype.destroy = function () {
  throw new Error('Delete forbidden on conceptos_factura; replace draft lines');
};
__webpack_async_result__();
} catch(e) { __webpack_async_result__(e); } });

/***/ },

/***/ 6334
(__webpack_module__, __webpack_exports__, __webpack_require__) {

__webpack_require__.a(__webpack_module__, async (__webpack_handle_async_dependencies__, __webpack_async_result__) => { try {
/* harmony export */ __webpack_require__.d(__webpack_exports__, {
/* harmony export */   w: () => (/* binding */ ConceptoFacturaImpuesto)
/* harmony export */ });
/* harmony import */ var sequelize__WEBPACK_IMPORTED_MODULE_0__ = __webpack_require__(8265);
/* harmony import */ var _db_db_js__WEBPACK_IMPORTED_MODULE_1__ = __webpack_require__(9815);
var __webpack_async_dependencies__ = __webpack_handle_async_dependencies__([_db_db_js__WEBPACK_IMPORTED_MODULE_1__]);
var __webpack_async_dependencies_result__ = (__webpack_async_dependencies__.then ? (await __webpack_async_dependencies__)() : __webpack_async_dependencies__);
_db_db_js__WEBPACK_IMPORTED_MODULE_1__ = __webpack_async_dependencies_result__[0];


const modelConfig = {
  id: {
    type: sequelize__WEBPACK_IMPORTED_MODULE_0__.DataTypes.UUID,
    primaryKey: true,
    defaultValue: sequelize__WEBPACK_IMPORTED_MODULE_0__.DataTypes.UUIDV4,
    collate: 'utf8mb4_bin'
  },
  concepto_factura_id: {
    type: sequelize__WEBPACK_IMPORTED_MODULE_0__.DataTypes.UUID,
    allowNull: false,
    collate: 'utf8mb4_bin'
  },
  concepto_orden_impuesto_id: {
    type: sequelize__WEBPACK_IMPORTED_MODULE_0__.DataTypes.INTEGER,
    allowNull: true
  },
  tipo_impuesto: {
    type: sequelize__WEBPACK_IMPORTED_MODULE_0__.DataTypes.STRING(50),
    allowNull: false
  },
  naturaleza: {
    type: sequelize__WEBPACK_IMPORTED_MODULE_0__.DataTypes.ENUM('traslado', 'retencion'),
    allowNull: false,
    defaultValue: 'traslado'
  },
  tasa_o_cuota: {
    type: sequelize__WEBPACK_IMPORTED_MODULE_0__.DataTypes.DECIMAL(10, 4),
    allowNull: false
  },
  importe: {
    type: sequelize__WEBPACK_IMPORTED_MODULE_0__.DataTypes.DECIMAL(14, 4),
    allowNull: false
  },
  exento: {
    type: sequelize__WEBPACK_IMPORTED_MODULE_0__.DataTypes.BOOLEAN,
    allowNull: false,
    defaultValue: false
  },
  created_at: {
    type: sequelize__WEBPACK_IMPORTED_MODULE_0__.DataTypes.DATE,
    allowNull: false,
    defaultValue: sequelize__WEBPACK_IMPORTED_MODULE_0__.DataTypes.NOW
  },
  updated_at: {
    type: sequelize__WEBPACK_IMPORTED_MODULE_0__.DataTypes.DATE,
    allowNull: false,
    defaultValue: sequelize__WEBPACK_IMPORTED_MODULE_0__.DataTypes.NOW
  }
};
const ConceptoFacturaImpuesto = _db_db_js__WEBPACK_IMPORTED_MODULE_1__/* ["default"] */ .A.define('conceptos_factura_impuestos', modelConfig, {
  tableName: 'conceptos_factura_impuestos',
  timestamps: false,
  freezeTableName: true,
  indexes: [{
    name: 'uq_concepto_factura_tipo_impuesto',
    unique: true,
    fields: ['concepto_factura_id', 'tipo_impuesto', 'naturaleza']
  }],
  hooks: {
    beforeValidate: async instance => {
      const exento = instance.get('exento') === true;
      const tasaOCuota = Number(instance.get('tasa_o_cuota'));
      if (exento && tasaOCuota !== 0) {
        throw new Error('Cuando exento es true, tasa_o_cuota debe ser 0');
      }
      if (!exento && !(tasaOCuota > 0)) {
        throw new Error('tasa_o_cuota debe ser mayor a 0 cuando exento es false');
      }
    }
  }
});
ConceptoFacturaImpuesto.prototype.destroy = function () {
  throw new Error('Delete forbidden on conceptos_factura_impuestos; replace draft lines');
};
__webpack_async_result__();
} catch(e) { __webpack_async_result__(e); } });

/***/ },

/***/ 6137
(__webpack_module__, __webpack_exports__, __webpack_require__) {

__webpack_require__.a(__webpack_module__, async (__webpack_handle_async_dependencies__, __webpack_async_result__) => { try {
/* harmony export */ __webpack_require__.d(__webpack_exports__, {
/* harmony export */   C: () => (/* binding */ ConceptoOrdenCompra)
/* harmony export */ });
/* harmony import */ var sequelize__WEBPACK_IMPORTED_MODULE_0__ = __webpack_require__(8265);
/* harmony import */ var _db_db_js__WEBPACK_IMPORTED_MODULE_1__ = __webpack_require__(9815);
var __webpack_async_dependencies__ = __webpack_handle_async_dependencies__([_db_db_js__WEBPACK_IMPORTED_MODULE_1__]);
var __webpack_async_dependencies_result__ = (__webpack_async_dependencies__.then ? (await __webpack_async_dependencies__)() : __webpack_async_dependencies__);
_db_db_js__WEBPACK_IMPORTED_MODULE_1__ = __webpack_async_dependencies_result__[0];


const modelConfig = {
  id: {
    type: sequelize__WEBPACK_IMPORTED_MODULE_0__.DataTypes.INTEGER,
    primaryKey: true,
    autoIncrement: true,
    allowNull: false
  },
  orden_compra_id: {
    type: sequelize__WEBPACK_IMPORTED_MODULE_0__.DataTypes.INTEGER,
    allowNull: false
  },
  cotizacion_id: {
    type: sequelize__WEBPACK_IMPORTED_MODULE_0__.DataTypes.INTEGER,
    allowNull: false
  },
  concepto_cotizacion_id: {
    type: sequelize__WEBPACK_IMPORTED_MODULE_0__.DataTypes.INTEGER,
    allowNull: false
  },
  descripcion: {
    type: sequelize__WEBPACK_IMPORTED_MODULE_0__.DataTypes.TEXT,
    allowNull: false
  },
  tipo_concepto: {
    type: sequelize__WEBPACK_IMPORTED_MODULE_0__.DataTypes.ENUM('producto', 'servicio'),
    allowNull: true
  },
  producto_id: {
    type: sequelize__WEBPACK_IMPORTED_MODULE_0__.DataTypes.INTEGER,
    allowNull: true
  },
  servicio_id: {
    type: sequelize__WEBPACK_IMPORTED_MODULE_0__.DataTypes.INTEGER,
    allowNull: true
  },
  cantidad: {
    type: sequelize__WEBPACK_IMPORTED_MODULE_0__.DataTypes.DECIMAL(12, 2),
    allowNull: false
  },
  unidad_medida_id: {
    type: sequelize__WEBPACK_IMPORTED_MODULE_0__.DataTypes.INTEGER,
    allowNull: true
  },
  precio_unitario: {
    type: sequelize__WEBPACK_IMPORTED_MODULE_0__.DataTypes.DECIMAL(14, 4),
    allowNull: false
  },
  impuestos: {
    type: sequelize__WEBPACK_IMPORTED_MODULE_0__.DataTypes.DECIMAL(14, 4),
    allowNull: false,
    defaultValue: 0
  },
  retenciones: {
    type: sequelize__WEBPACK_IMPORTED_MODULE_0__.DataTypes.DECIMAL(14, 4),
    allowNull: false,
    defaultValue: 0
  },
  total: {
    type: sequelize__WEBPACK_IMPORTED_MODULE_0__.DataTypes.DECIMAL(14, 4),
    allowNull: false
  },
  created_at: {
    type: sequelize__WEBPACK_IMPORTED_MODULE_0__.DataTypes.DATE,
    allowNull: true,
    defaultValue: sequelize__WEBPACK_IMPORTED_MODULE_0__.DataTypes.NOW
  },
  updated_at: {
    type: sequelize__WEBPACK_IMPORTED_MODULE_0__.DataTypes.DATE,
    allowNull: true,
    defaultValue: sequelize__WEBPACK_IMPORTED_MODULE_0__.DataTypes.NOW
  },
  deleted_at: {
    type: sequelize__WEBPACK_IMPORTED_MODULE_0__.DataTypes.DATE,
    allowNull: true
  },
  created_by: {
    type: sequelize__WEBPACK_IMPORTED_MODULE_0__.DataTypes.INTEGER,
    allowNull: true
  },
  updated_by: {
    type: sequelize__WEBPACK_IMPORTED_MODULE_0__.DataTypes.INTEGER,
    allowNull: true
  },
  deleted_by: {
    type: sequelize__WEBPACK_IMPORTED_MODULE_0__.DataTypes.INTEGER,
    allowNull: true
  }
};
const ConceptoOrdenCompra = _db_db_js__WEBPACK_IMPORTED_MODULE_1__/* ["default"] */ .A.define('conceptos_orden_compra', modelConfig, {
  tableName: 'conceptos_orden_compra',
  timestamps: true,
  createdAt: 'created_at',
  updatedAt: 'updated_at',
  deletedAt: 'deleted_at',
  paranoid: true,
  freezeTableName: true,
  indexes: [{
    name: 'uq_orden_concepto_cotizacion',
    unique: true,
    fields: ['orden_compra_id', 'concepto_cotizacion_id']
  }, {
    name: 'uq_concepto_orden_id',
    unique: true,
    fields: ['id', 'orden_compra_id']
  }]
});
__webpack_async_result__();
} catch(e) { __webpack_async_result__(e); } });

/***/ },

/***/ 3090
(__webpack_module__, __webpack_exports__, __webpack_require__) {

__webpack_require__.a(__webpack_module__, async (__webpack_handle_async_dependencies__, __webpack_async_result__) => { try {
/* harmony export */ __webpack_require__.d(__webpack_exports__, {
/* harmony export */   G: () => (/* binding */ ConceptoOrdenImpuesto)
/* harmony export */ });
/* harmony import */ var sequelize__WEBPACK_IMPORTED_MODULE_0__ = __webpack_require__(8265);
/* harmony import */ var _db_db_js__WEBPACK_IMPORTED_MODULE_1__ = __webpack_require__(9815);
var __webpack_async_dependencies__ = __webpack_handle_async_dependencies__([_db_db_js__WEBPACK_IMPORTED_MODULE_1__]);
var __webpack_async_dependencies_result__ = (__webpack_async_dependencies__.then ? (await __webpack_async_dependencies__)() : __webpack_async_dependencies__);
_db_db_js__WEBPACK_IMPORTED_MODULE_1__ = __webpack_async_dependencies_result__[0];


const modelConfig = {
  id: {
    type: sequelize__WEBPACK_IMPORTED_MODULE_0__.DataTypes.INTEGER,
    primaryKey: true,
    autoIncrement: true,
    allowNull: false
  },
  concepto_orden_id: {
    type: sequelize__WEBPACK_IMPORTED_MODULE_0__.DataTypes.INTEGER,
    allowNull: false
  },
  concepto_cotizacion_impuesto_id: {
    type: sequelize__WEBPACK_IMPORTED_MODULE_0__.DataTypes.INTEGER,
    allowNull: false
  },
  codigo_impuesto: {
    type: sequelize__WEBPACK_IMPORTED_MODULE_0__.DataTypes.STRING(10),
    allowNull: false
  },
  tipo_impuesto: {
    type: sequelize__WEBPACK_IMPORTED_MODULE_0__.DataTypes.ENUM('traslado', 'retencion'),
    allowNull: false
  },
  tipo_factor: {
    type: sequelize__WEBPACK_IMPORTED_MODULE_0__.DataTypes.ENUM('tasa', 'cuota', 'exento'),
    allowNull: false
  },
  tasa_cuota: {
    type: sequelize__WEBPACK_IMPORTED_MODULE_0__.DataTypes.DECIMAL(18, 8),
    allowNull: true
  },
  base: {
    type: sequelize__WEBPACK_IMPORTED_MODULE_0__.DataTypes.DECIMAL(14, 4),
    allowNull: false
  },
  importe: {
    type: sequelize__WEBPACK_IMPORTED_MODULE_0__.DataTypes.DECIMAL(14, 4),
    allowNull: false
  },
  created_at: {
    type: sequelize__WEBPACK_IMPORTED_MODULE_0__.DataTypes.DATE,
    allowNull: true,
    defaultValue: sequelize__WEBPACK_IMPORTED_MODULE_0__.DataTypes.NOW
  },
  updated_at: {
    type: sequelize__WEBPACK_IMPORTED_MODULE_0__.DataTypes.DATE,
    allowNull: true,
    defaultValue: sequelize__WEBPACK_IMPORTED_MODULE_0__.DataTypes.NOW
  }
};
const ConceptoOrdenImpuesto = _db_db_js__WEBPACK_IMPORTED_MODULE_1__/* ["default"] */ .A.define('conceptos_orden_impuestos', modelConfig, {
  tableName: 'conceptos_orden_impuestos',
  timestamps: true,
  createdAt: 'created_at',
  updatedAt: 'updated_at',
  freezeTableName: true,
  indexes: [{
    name: 'uq_impuesto_orden_concepto',
    unique: true,
    fields: ['concepto_orden_id', 'concepto_cotizacion_impuesto_id']
  }]
});
__webpack_async_result__();
} catch(e) { __webpack_async_result__(e); } });

/***/ },

/***/ 2614
(__webpack_module__, __webpack_exports__, __webpack_require__) {

__webpack_require__.a(__webpack_module__, async (__webpack_handle_async_dependencies__, __webpack_async_result__) => { try {
/* harmony export */ __webpack_require__.d(__webpack_exports__, {
/* harmony export */   E: () => (/* binding */ ConceptoRecepcion)
/* harmony export */ });
/* harmony import */ var sequelize__WEBPACK_IMPORTED_MODULE_0__ = __webpack_require__(8265);
/* harmony import */ var _db_db_js__WEBPACK_IMPORTED_MODULE_1__ = __webpack_require__(9815);
var __webpack_async_dependencies__ = __webpack_handle_async_dependencies__([_db_db_js__WEBPACK_IMPORTED_MODULE_1__]);
var __webpack_async_dependencies_result__ = (__webpack_async_dependencies__.then ? (await __webpack_async_dependencies__)() : __webpack_async_dependencies__);
_db_db_js__WEBPACK_IMPORTED_MODULE_1__ = __webpack_async_dependencies_result__[0];


const modelConfig = {
  id: {
    type: sequelize__WEBPACK_IMPORTED_MODULE_0__.DataTypes.INTEGER,
    primaryKey: true,
    autoIncrement: true,
    allowNull: false
  },
  recepcion_id: {
    type: sequelize__WEBPACK_IMPORTED_MODULE_0__.DataTypes.INTEGER,
    allowNull: false
  },
  orden_compra_id: {
    type: sequelize__WEBPACK_IMPORTED_MODULE_0__.DataTypes.INTEGER,
    allowNull: false
  },
  concepto_orden_id: {
    type: sequelize__WEBPACK_IMPORTED_MODULE_0__.DataTypes.INTEGER,
    allowNull: false
  },
  cantidad_recibida: {
    type: sequelize__WEBPACK_IMPORTED_MODULE_0__.DataTypes.DECIMAL(12, 2),
    allowNull: false
  },
  cantidad_rechazada: {
    type: sequelize__WEBPACK_IMPORTED_MODULE_0__.DataTypes.DECIMAL(12, 2),
    allowNull: false,
    defaultValue: 0
  },
  observaciones: {
    type: sequelize__WEBPACK_IMPORTED_MODULE_0__.DataTypes.TEXT,
    allowNull: true
  }
};
const ConceptoRecepcion = _db_db_js__WEBPACK_IMPORTED_MODULE_1__/* ["default"] */ .A.define('conceptos_recepcion', modelConfig, {
  tableName: 'conceptos_recepcion',
  timestamps: false,
  freezeTableName: true,
  indexes: [{
    name: 'uq_recepcion_concepto_orden',
    unique: true,
    fields: ['recepcion_id', 'concepto_orden_id']
  }]
});
__webpack_async_result__();
} catch(e) { __webpack_async_result__(e); } });

/***/ },

/***/ 5896
(__webpack_module__, __webpack_exports__, __webpack_require__) {

__webpack_require__.a(__webpack_module__, async (__webpack_handle_async_dependencies__, __webpack_async_result__) => { try {
/* harmony export */ __webpack_require__.d(__webpack_exports__, {
/* harmony export */   W: () => (/* binding */ ConceptoSolicitudImpuesto)
/* harmony export */ });
/* harmony import */ var sequelize__WEBPACK_IMPORTED_MODULE_0__ = __webpack_require__(8265);
/* harmony import */ var _db_db_js__WEBPACK_IMPORTED_MODULE_1__ = __webpack_require__(9815);
var __webpack_async_dependencies__ = __webpack_handle_async_dependencies__([_db_db_js__WEBPACK_IMPORTED_MODULE_1__]);
var __webpack_async_dependencies_result__ = (__webpack_async_dependencies__.then ? (await __webpack_async_dependencies__)() : __webpack_async_dependencies__);
_db_db_js__WEBPACK_IMPORTED_MODULE_1__ = __webpack_async_dependencies_result__[0];


const conceptosSolicitudImpuestosConfig = {
  id: {
    type: sequelize__WEBPACK_IMPORTED_MODULE_0__.DataTypes.INTEGER,
    primaryKey: true,
    autoIncrement: true
  },
  concepto_solicitud_id: {
    type: sequelize__WEBPACK_IMPORTED_MODULE_0__.DataTypes.INTEGER,
    allowNull: false
  },
  codigo_impuesto: {
    type: sequelize__WEBPACK_IMPORTED_MODULE_0__.DataTypes.STRING(10),
    allowNull: false
  },
  tipo_impuesto: {
    type: sequelize__WEBPACK_IMPORTED_MODULE_0__.DataTypes.ENUM('traslado', 'retencion'),
    allowNull: false
  },
  tipo_factor: {
    type: sequelize__WEBPACK_IMPORTED_MODULE_0__.DataTypes.ENUM('tasa', 'cuota', 'exento'),
    allowNull: false
  },
  tasa_cuota: {
    type: sequelize__WEBPACK_IMPORTED_MODULE_0__.DataTypes.DECIMAL(18, 8),
    allowNull: true
  },
  base: {
    type: sequelize__WEBPACK_IMPORTED_MODULE_0__.DataTypes.DECIMAL(14, 4),
    allowNull: false
  },
  importe: {
    type: sequelize__WEBPACK_IMPORTED_MODULE_0__.DataTypes.DECIMAL(14, 4),
    allowNull: false
  },
  created_at: {
    type: sequelize__WEBPACK_IMPORTED_MODULE_0__.DataTypes.DATE,
    allowNull: true,
    defaultValue: sequelize__WEBPACK_IMPORTED_MODULE_0__.DataTypes.NOW
  },
  updated_at: {
    type: sequelize__WEBPACK_IMPORTED_MODULE_0__.DataTypes.DATE,
    allowNull: true,
    defaultValue: sequelize__WEBPACK_IMPORTED_MODULE_0__.DataTypes.NOW
  }
};
const ConceptoSolicitudImpuesto = _db_db_js__WEBPACK_IMPORTED_MODULE_1__/* ["default"] */ .A.define('conceptos_solicitud_impuestos', conceptosSolicitudImpuestosConfig, {
  tableName: 'conceptos_solicitud_impuestos',
  timestamps: false,
  freezeTableName: true,
  indexes: [{
    name: 'uq_impuesto_solicitud_concepto',
    unique: true,
    fields: ['concepto_solicitud_id', 'codigo_impuesto', 'tipo_impuesto', 'tipo_factor']
  }]
});
__webpack_async_result__();
} catch(e) { __webpack_async_result__(e); } });

/***/ },

/***/ 2757
(__webpack_module__, __webpack_exports__, __webpack_require__) {

__webpack_require__.a(__webpack_module__, async (__webpack_handle_async_dependencies__, __webpack_async_result__) => { try {
/* harmony export */ __webpack_require__.d(__webpack_exports__, {
/* harmony export */   i: () => (/* binding */ ConceptoSolicitud)
/* harmony export */ });
/* harmony import */ var sequelize__WEBPACK_IMPORTED_MODULE_0__ = __webpack_require__(8265);
/* harmony import */ var _db_db_js__WEBPACK_IMPORTED_MODULE_1__ = __webpack_require__(9815);
var __webpack_async_dependencies__ = __webpack_handle_async_dependencies__([_db_db_js__WEBPACK_IMPORTED_MODULE_1__]);
var __webpack_async_dependencies_result__ = (__webpack_async_dependencies__.then ? (await __webpack_async_dependencies__)() : __webpack_async_dependencies__);
_db_db_js__WEBPACK_IMPORTED_MODULE_1__ = __webpack_async_dependencies_result__[0];


const conceptosSolicitudConfig = {
  id: {
    type: sequelize__WEBPACK_IMPORTED_MODULE_0__.DataTypes.INTEGER,
    primaryKey: true,
    autoIncrement: true
  },
  solicitud_id: {
    type: sequelize__WEBPACK_IMPORTED_MODULE_0__.DataTypes.INTEGER,
    allowNull: false
  },
  descripcion: {
    type: sequelize__WEBPACK_IMPORTED_MODULE_0__.DataTypes.TEXT,
    allowNull: false
  },
  tipo_concepto: {
    type: sequelize__WEBPACK_IMPORTED_MODULE_0__.DataTypes.ENUM('producto', 'servicio'),
    allowNull: true
  },
  producto_id: {
    type: sequelize__WEBPACK_IMPORTED_MODULE_0__.DataTypes.INTEGER,
    allowNull: true
  },
  servicio_id: {
    type: sequelize__WEBPACK_IMPORTED_MODULE_0__.DataTypes.INTEGER,
    allowNull: true
  },
  cantidad: {
    type: sequelize__WEBPACK_IMPORTED_MODULE_0__.DataTypes.DECIMAL(12, 2),
    allowNull: false
  },
  unidad_medida_id: {
    type: sequelize__WEBPACK_IMPORTED_MODULE_0__.DataTypes.INTEGER,
    allowNull: true
  },
  precio_estimado: {
    type: sequelize__WEBPACK_IMPORTED_MODULE_0__.DataTypes.DECIMAL(14, 4),
    allowNull: true
  },
  moneda_estimacion: {
    type: sequelize__WEBPACK_IMPORTED_MODULE_0__.DataTypes.CHAR(3),
    allowNull: false,
    defaultValue: 'MXN'
  },
  tipo_cambio_mxn_estimado: {
    type: sequelize__WEBPACK_IMPORTED_MODULE_0__.DataTypes.DECIMAL(18, 8),
    allowNull: false,
    defaultValue: 1
  },
  created_at: {
    type: sequelize__WEBPACK_IMPORTED_MODULE_0__.DataTypes.DATE,
    allowNull: true,
    defaultValue: sequelize__WEBPACK_IMPORTED_MODULE_0__.DataTypes.NOW
  },
  updated_at: {
    type: sequelize__WEBPACK_IMPORTED_MODULE_0__.DataTypes.DATE,
    allowNull: true,
    defaultValue: sequelize__WEBPACK_IMPORTED_MODULE_0__.DataTypes.NOW
  },
  deleted_at: {
    type: sequelize__WEBPACK_IMPORTED_MODULE_0__.DataTypes.DATE,
    allowNull: true
  },
  created_by: {
    type: sequelize__WEBPACK_IMPORTED_MODULE_0__.DataTypes.INTEGER,
    allowNull: true
  },
  updated_by: {
    type: sequelize__WEBPACK_IMPORTED_MODULE_0__.DataTypes.INTEGER,
    allowNull: true
  },
  deleted_by: {
    type: sequelize__WEBPACK_IMPORTED_MODULE_0__.DataTypes.INTEGER,
    allowNull: true
  }
};
const ConceptoSolicitud = _db_db_js__WEBPACK_IMPORTED_MODULE_1__/* ["default"] */ .A.define('conceptos_solicitud', conceptosSolicitudConfig, {
  tableName: 'conceptos_solicitud',
  timestamps: true,
  createdAt: 'created_at',
  updatedAt: 'updated_at',
  deletedAt: 'deleted_at',
  paranoid: true,
  freezeTableName: true
});
__webpack_async_result__();
} catch(e) { __webpack_async_result__(e); } });

/***/ },

/***/ 5155
(__webpack_module__, __webpack_exports__, __webpack_require__) {

__webpack_require__.a(__webpack_module__, async (__webpack_handle_async_dependencies__, __webpack_async_result__) => { try {
/* harmony export */ __webpack_require__.d(__webpack_exports__, {
/* harmony export */   y: () => (/* binding */ CondicionPago)
/* harmony export */ });
/* harmony import */ var sequelize__WEBPACK_IMPORTED_MODULE_0__ = __webpack_require__(8265);
/* harmony import */ var _db_db_js__WEBPACK_IMPORTED_MODULE_1__ = __webpack_require__(9815);
var __webpack_async_dependencies__ = __webpack_handle_async_dependencies__([_db_db_js__WEBPACK_IMPORTED_MODULE_1__]);
var __webpack_async_dependencies_result__ = (__webpack_async_dependencies__.then ? (await __webpack_async_dependencies__)() : __webpack_async_dependencies__);
_db_db_js__WEBPACK_IMPORTED_MODULE_1__ = __webpack_async_dependencies_result__[0];


const condicionesPagoConfig = {
  id: {
    type: sequelize__WEBPACK_IMPORTED_MODULE_0__.DataTypes.INTEGER,
    primaryKey: true,
    autoIncrement: true
  },
  nombre: {
    type: sequelize__WEBPACK_IMPORTED_MODULE_0__.DataTypes.STRING(100),
    allowNull: false,
    unique: true
  },
  dias_credito: {
    type: sequelize__WEBPACK_IMPORTED_MODULE_0__.DataTypes.INTEGER,
    allowNull: true
  },
  activo: {
    type: sequelize__WEBPACK_IMPORTED_MODULE_0__.DataTypes.BOOLEAN,
    allowNull: true,
    defaultValue: true
  },
  created_at: {
    type: sequelize__WEBPACK_IMPORTED_MODULE_0__.DataTypes.DATE,
    allowNull: true,
    defaultValue: sequelize__WEBPACK_IMPORTED_MODULE_0__.DataTypes.NOW
  },
  updated_at: {
    type: sequelize__WEBPACK_IMPORTED_MODULE_0__.DataTypes.DATE,
    allowNull: true,
    defaultValue: sequelize__WEBPACK_IMPORTED_MODULE_0__.DataTypes.NOW
  }
};
const CondicionPago = _db_db_js__WEBPACK_IMPORTED_MODULE_1__/* ["default"] */ .A.define('condiciones_pago', condicionesPagoConfig, {
  tableName: 'condiciones_pago',
  timestamps: false,
  freezeTableName: true
});
__webpack_async_result__();
} catch(e) { __webpack_async_result__(e); } });

/***/ },

/***/ 2396
(__webpack_module__, __webpack_exports__, __webpack_require__) {

__webpack_require__.a(__webpack_module__, async (__webpack_handle_async_dependencies__, __webpack_async_result__) => { try {
/* harmony export */ __webpack_require__.d(__webpack_exports__, {
/* harmony export */   K: () => (/* binding */ Cotizacion)
/* harmony export */ });
/* harmony import */ var sequelize__WEBPACK_IMPORTED_MODULE_0__ = __webpack_require__(8265);
/* harmony import */ var _db_db_js__WEBPACK_IMPORTED_MODULE_1__ = __webpack_require__(9815);
var __webpack_async_dependencies__ = __webpack_handle_async_dependencies__([_db_db_js__WEBPACK_IMPORTED_MODULE_1__]);
var __webpack_async_dependencies_result__ = (__webpack_async_dependencies__.then ? (await __webpack_async_dependencies__)() : __webpack_async_dependencies__);
_db_db_js__WEBPACK_IMPORTED_MODULE_1__ = __webpack_async_dependencies_result__[0];


const cotizacionesConfig = {
  id: {
    type: sequelize__WEBPACK_IMPORTED_MODULE_0__.DataTypes.INTEGER,
    primaryKey: true,
    autoIncrement: true
  },
  solicitud_id: {
    type: sequelize__WEBPACK_IMPORTED_MODULE_0__.DataTypes.INTEGER,
    allowNull: false
  },
  proveedor_id: {
    type: sequelize__WEBPACK_IMPORTED_MODULE_0__.DataTypes.INTEGER,
    allowNull: false
  },
  numero_version: {
    type: sequelize__WEBPACK_IMPORTED_MODULE_0__.DataTypes.SMALLINT,
    allowNull: false,
    defaultValue: 1
  },
  cotizacion_anterior_id: {
    type: sequelize__WEBPACK_IMPORTED_MODULE_0__.DataTypes.INTEGER,
    allowNull: true
  },
  numero_cotizacion: {
    type: sequelize__WEBPACK_IMPORTED_MODULE_0__.DataTypes.STRING(50),
    allowNull: true
  },
  fecha_cotizacion: {
    type: sequelize__WEBPACK_IMPORTED_MODULE_0__.DataTypes.DATEONLY,
    allowNull: true
  },
  fecha_vigencia: {
    type: sequelize__WEBPACK_IMPORTED_MODULE_0__.DataTypes.DATEONLY,
    allowNull: true
  },
  dias_entrega: {
    type: sequelize__WEBPACK_IMPORTED_MODULE_0__.DataTypes.INTEGER,
    allowNull: true
  },
  condicion_pago_id: {
    type: sequelize__WEBPACK_IMPORTED_MODULE_0__.DataTypes.INTEGER,
    allowNull: true
  },
  moneda: {
    type: sequelize__WEBPACK_IMPORTED_MODULE_0__.DataTypes.CHAR(3),
    allowNull: false,
    defaultValue: 'MXN'
  },
  tipo_cambio_mxn: {
    type: sequelize__WEBPACK_IMPORTED_MODULE_0__.DataTypes.DECIMAL(18, 8),
    allowNull: false
  },
  subtotal: {
    type: sequelize__WEBPACK_IMPORTED_MODULE_0__.DataTypes.DECIMAL(14, 4),
    allowNull: false,
    defaultValue: 0
  },
  impuestos: {
    type: sequelize__WEBPACK_IMPORTED_MODULE_0__.DataTypes.DECIMAL(14, 4),
    allowNull: false,
    defaultValue: 0
  },
  retenciones: {
    type: sequelize__WEBPACK_IMPORTED_MODULE_0__.DataTypes.DECIMAL(14, 4),
    allowNull: false,
    defaultValue: 0
  },
  total: {
    type: sequelize__WEBPACK_IMPORTED_MODULE_0__.DataTypes.DECIMAL(14, 4),
    allowNull: false,
    defaultValue: 0
  },
  estado: {
    type: sequelize__WEBPACK_IMPORTED_MODULE_0__.DataTypes.ENUM('borrador', 'recibida', 'seleccionada', 'rechazada'),
    allowNull: false,
    defaultValue: 'borrador'
  },
  created_at: {
    type: sequelize__WEBPACK_IMPORTED_MODULE_0__.DataTypes.DATE,
    allowNull: true,
    defaultValue: sequelize__WEBPACK_IMPORTED_MODULE_0__.DataTypes.NOW
  },
  updated_at: {
    type: sequelize__WEBPACK_IMPORTED_MODULE_0__.DataTypes.DATE,
    allowNull: true,
    defaultValue: sequelize__WEBPACK_IMPORTED_MODULE_0__.DataTypes.NOW
  },
  deleted_at: {
    type: sequelize__WEBPACK_IMPORTED_MODULE_0__.DataTypes.DATE,
    allowNull: true
  },
  cotizacion_seleccionada_solicitud: {
    type: sequelize__WEBPACK_IMPORTED_MODULE_0__.DataTypes.INTEGER,
    allowNull: true
  },
  created_by: {
    type: sequelize__WEBPACK_IMPORTED_MODULE_0__.DataTypes.INTEGER,
    allowNull: true
  },
  updated_by: {
    type: sequelize__WEBPACK_IMPORTED_MODULE_0__.DataTypes.INTEGER,
    allowNull: true
  },
  deleted_by: {
    type: sequelize__WEBPACK_IMPORTED_MODULE_0__.DataTypes.INTEGER,
    allowNull: true
  }
};
const Cotizacion = _db_db_js__WEBPACK_IMPORTED_MODULE_1__/* ["default"] */ .A.define('cotizaciones', cotizacionesConfig, {
  tableName: 'cotizaciones',
  timestamps: true,
  createdAt: 'created_at',
  updatedAt: 'updated_at',
  deletedAt: 'deleted_at',
  paranoid: true,
  freezeTableName: true,
  indexes: [{
    name: 'idx_cotizaciones_solicitud',
    fields: ['solicitud_id']
  }, {
    name: 'uq_cotizacion_seleccionada_solicitud',
    unique: true,
    fields: ['cotizacion_seleccionada_solicitud']
  }, {
    name: 'uq_cotizacion_solicitud_proveedor',
    unique: true,
    fields: ['id', 'solicitud_id', 'proveedor_id']
  }, {
    name: 'uq_cotizacion_solicitud_proveedor_version',
    unique: true,
    fields: ['solicitud_id', 'proveedor_id', 'numero_version']
  }, {
    name: 'uq_cotizacion_version_hija',
    unique: true,
    fields: ['cotizacion_anterior_id']
  }, {
    name: 'idx_cotizacion_version_anterior',
    fields: ['cotizacion_anterior_id', 'solicitud_id', 'proveedor_id']
  }]
});
__webpack_async_result__();
} catch(e) { __webpack_async_result__(e); } });

/***/ },

/***/ 3443
(__webpack_module__, __webpack_exports__, __webpack_require__) {

__webpack_require__.a(__webpack_module__, async (__webpack_handle_async_dependencies__, __webpack_async_result__) => { try {
/* harmony export */ __webpack_require__.d(__webpack_exports__, {
/* harmony export */   B: () => (/* binding */ DistribucionCentroCosto)
/* harmony export */ });
/* harmony import */ var sequelize__WEBPACK_IMPORTED_MODULE_0__ = __webpack_require__(8265);
/* harmony import */ var _db_db_js__WEBPACK_IMPORTED_MODULE_1__ = __webpack_require__(9815);
var __webpack_async_dependencies__ = __webpack_handle_async_dependencies__([_db_db_js__WEBPACK_IMPORTED_MODULE_1__]);
var __webpack_async_dependencies_result__ = (__webpack_async_dependencies__.then ? (await __webpack_async_dependencies__)() : __webpack_async_dependencies__);
_db_db_js__WEBPACK_IMPORTED_MODULE_1__ = __webpack_async_dependencies_result__[0];


const modelConfig = {
  id: {
    type: sequelize__WEBPACK_IMPORTED_MODULE_0__.DataTypes.INTEGER,
    primaryKey: true,
    autoIncrement: true,
    allowNull: false
  },
  concepto_solicitud_id: {
    type: sequelize__WEBPACK_IMPORTED_MODULE_0__.DataTypes.INTEGER,
    allowNull: false
  },
  centro_costo_id: {
    type: sequelize__WEBPACK_IMPORTED_MODULE_0__.DataTypes.INTEGER,
    allowNull: false
  },
  porcentaje: {
    type: sequelize__WEBPACK_IMPORTED_MODULE_0__.DataTypes.DECIMAL(5, 2),
    allowNull: false
  },
  created_at: {
    type: sequelize__WEBPACK_IMPORTED_MODULE_0__.DataTypes.DATE,
    allowNull: true,
    defaultValue: sequelize__WEBPACK_IMPORTED_MODULE_0__.DataTypes.NOW
  },
  created_by: {
    type: sequelize__WEBPACK_IMPORTED_MODULE_0__.DataTypes.INTEGER,
    allowNull: true
  }
};
const DistribucionCentroCosto = _db_db_js__WEBPACK_IMPORTED_MODULE_1__/* ["default"] */ .A.define('distribuciones_centro_costo', modelConfig, {
  tableName: 'distribuciones_centro_costo',
  timestamps: true,
  createdAt: 'created_at',
  updatedAt: false,
  freezeTableName: true,
  indexes: [{
    name: 'uq_distribucion_concepto_centro',
    unique: true,
    fields: ['concepto_solicitud_id', 'centro_costo_id']
  }]
});
__webpack_async_result__();
} catch(e) { __webpack_async_result__(e); } });

/***/ },

/***/ 2625
(__webpack_module__, __webpack_exports__, __webpack_require__) {

__webpack_require__.a(__webpack_module__, async (__webpack_handle_async_dependencies__, __webpack_async_result__) => { try {
__webpack_require__.r(__webpack_exports__);
/* harmony export */ __webpack_require__.d(__webpack_exports__, {
/* harmony export */   Empresa: () => (/* binding */ Empresa)
/* harmony export */ });
/* harmony import */ var sequelize__WEBPACK_IMPORTED_MODULE_0__ = __webpack_require__(8265);
/* harmony import */ var _db_db_js__WEBPACK_IMPORTED_MODULE_1__ = __webpack_require__(9815);
var __webpack_async_dependencies__ = __webpack_handle_async_dependencies__([_db_db_js__WEBPACK_IMPORTED_MODULE_1__]);
var __webpack_async_dependencies_result__ = (__webpack_async_dependencies__.then ? (await __webpack_async_dependencies__)() : __webpack_async_dependencies__);
_db_db_js__WEBPACK_IMPORTED_MODULE_1__ = __webpack_async_dependencies_result__[0];


const empresaConfig = {
  id: {
    type: sequelize__WEBPACK_IMPORTED_MODULE_0__.DataTypes.INTEGER,
    primaryKey: true,
    autoIncrement: true
  },
  nombre: {
    type: sequelize__WEBPACK_IMPORTED_MODULE_0__.DataTypes.STRING(150),
    allowNull: false
  },
  razon_social: {
    type: sequelize__WEBPACK_IMPORTED_MODULE_0__.DataTypes.STRING(200),
    allowNull: true
  },
  rfc: {
    type: sequelize__WEBPACK_IMPORTED_MODULE_0__.DataTypes.STRING(20),
    allowNull: true
  },
  activo: {
    type: sequelize__WEBPACK_IMPORTED_MODULE_0__.DataTypes.BOOLEAN,
    allowNull: true,
    defaultValue: true
  },
  created_at: {
    type: sequelize__WEBPACK_IMPORTED_MODULE_0__.DataTypes.DATE,
    allowNull: true,
    defaultValue: sequelize__WEBPACK_IMPORTED_MODULE_0__.DataTypes.NOW
  },
  updated_at: {
    type: sequelize__WEBPACK_IMPORTED_MODULE_0__.DataTypes.DATE,
    allowNull: true,
    defaultValue: sequelize__WEBPACK_IMPORTED_MODULE_0__.DataTypes.NOW
  }
};
const Empresa = _db_db_js__WEBPACK_IMPORTED_MODULE_1__/* ["default"] */ .A.define('empresas', empresaConfig, {
  tableName: 'empresas',
  timestamps: false,
  freezeTableName: true,
  indexes: [{
    name: 'uq_empresas_rfc',
    unique: true,
    fields: ['rfc']
  }]
});
__webpack_async_result__();
} catch(e) { __webpack_async_result__(e); } });

/***/ },

/***/ 5671
(__webpack_module__, __webpack_exports__, __webpack_require__) {

__webpack_require__.a(__webpack_module__, async (__webpack_handle_async_dependencies__, __webpack_async_result__) => { try {
/* harmony export */ __webpack_require__.d(__webpack_exports__, {
/* harmony export */   Z: () => (/* binding */ FacturaDocumento)
/* harmony export */ });
/* harmony import */ var sequelize__WEBPACK_IMPORTED_MODULE_0__ = __webpack_require__(8265);
/* harmony import */ var _db_db_js__WEBPACK_IMPORTED_MODULE_1__ = __webpack_require__(9815);
var __webpack_async_dependencies__ = __webpack_handle_async_dependencies__([_db_db_js__WEBPACK_IMPORTED_MODULE_1__]);
var __webpack_async_dependencies_result__ = (__webpack_async_dependencies__.then ? (await __webpack_async_dependencies__)() : __webpack_async_dependencies__);
_db_db_js__WEBPACK_IMPORTED_MODULE_1__ = __webpack_async_dependencies_result__[0];


const modelConfig = {
  id: {
    type: sequelize__WEBPACK_IMPORTED_MODULE_0__.DataTypes.INTEGER,
    primaryKey: true,
    autoIncrement: true,
    allowNull: false
  },
  factura_id: {
    type: sequelize__WEBPACK_IMPORTED_MODULE_0__.DataTypes.UUID,
    allowNull: false
  },
  tipo: {
    type: sequelize__WEBPACK_IMPORTED_MODULE_0__.DataTypes.ENUM('pdf', 'xml'),
    allowNull: false
  },
  nombre_original: {
    type: sequelize__WEBPACK_IMPORTED_MODULE_0__.DataTypes.STRING(255),
    allowNull: false
  },
  ruta_relativa: {
    type: sequelize__WEBPACK_IMPORTED_MODULE_0__.DataTypes.STRING(500),
    allowNull: false
  },
  mime: {
    type: sequelize__WEBPACK_IMPORTED_MODULE_0__.DataTypes.STRING(100),
    allowNull: false
  },
  tamano_bytes: {
    type: sequelize__WEBPACK_IMPORTED_MODULE_0__.DataTypes.BIGINT,
    allowNull: false
  },
  created_at: {
    type: sequelize__WEBPACK_IMPORTED_MODULE_0__.DataTypes.DATE,
    defaultValue: sequelize__WEBPACK_IMPORTED_MODULE_0__.DataTypes.NOW
  },
  created_by: {
    type: sequelize__WEBPACK_IMPORTED_MODULE_0__.DataTypes.INTEGER,
    allowNull: false
  }
};
const FacturaDocumento = _db_db_js__WEBPACK_IMPORTED_MODULE_1__/* ["default"] */ .A.define('factura_documentos', modelConfig, {
  tableName: 'factura_documentos',
  timestamps: false,
  freezeTableName: true,
  indexes: [{
    name: 'idx_factura_documentos_factura',
    fields: ['factura_id']
  }]
});
__webpack_async_result__();
} catch(e) { __webpack_async_result__(e); } });

/***/ },

/***/ 5377
(__webpack_module__, __webpack_exports__, __webpack_require__) {

__webpack_require__.a(__webpack_module__, async (__webpack_handle_async_dependencies__, __webpack_async_result__) => { try {
/* harmony export */ __webpack_require__.d(__webpack_exports__, {
/* harmony export */   R: () => (/* binding */ FacturaProveedor)
/* harmony export */ });
/* harmony import */ var sequelize__WEBPACK_IMPORTED_MODULE_0__ = __webpack_require__(8265);
/* harmony import */ var _db_db_js__WEBPACK_IMPORTED_MODULE_1__ = __webpack_require__(9815);
var __webpack_async_dependencies__ = __webpack_handle_async_dependencies__([_db_db_js__WEBPACK_IMPORTED_MODULE_1__]);
var __webpack_async_dependencies_result__ = (__webpack_async_dependencies__.then ? (await __webpack_async_dependencies__)() : __webpack_async_dependencies__);
_db_db_js__WEBPACK_IMPORTED_MODULE_1__ = __webpack_async_dependencies_result__[0];


const modelConfig = {
  id: {
    type: sequelize__WEBPACK_IMPORTED_MODULE_0__.DataTypes.UUID,
    primaryKey: true,
    defaultValue: sequelize__WEBPACK_IMPORTED_MODULE_0__.DataTypes.UUIDV4,
    collate: 'utf8mb4_bin'
  },
  empresa_id: {
    type: sequelize__WEBPACK_IMPORTED_MODULE_0__.DataTypes.INTEGER,
    allowNull: false
  },
  proveedor_id: {
    type: sequelize__WEBPACK_IMPORTED_MODULE_0__.DataTypes.INTEGER,
    allowNull: false
  },
  orden_compra_id: {
    type: sequelize__WEBPACK_IMPORTED_MODULE_0__.DataTypes.INTEGER,
    allowNull: true
  },
  condicion_pago_id: {
    type: sequelize__WEBPACK_IMPORTED_MODULE_0__.DataTypes.INTEGER,
    allowNull: true
  },
  serie: {
    type: sequelize__WEBPACK_IMPORTED_MODULE_0__.DataTypes.STRING(20),
    allowNull: false
  },
  folio: {
    type: sequelize__WEBPACK_IMPORTED_MODULE_0__.DataTypes.STRING(20),
    allowNull: false
  },
  uuid_cfdi: {
    type: sequelize__WEBPACK_IMPORTED_MODULE_0__.DataTypes.STRING(36),
    allowNull: true
  },
  fecha_emision: {
    type: sequelize__WEBPACK_IMPORTED_MODULE_0__.DataTypes.DATEONLY,
    allowNull: false
  },
  fecha_vencimiento: {
    type: sequelize__WEBPACK_IMPORTED_MODULE_0__.DataTypes.DATEONLY,
    allowNull: false
  },
  moneda: {
    type: sequelize__WEBPACK_IMPORTED_MODULE_0__.DataTypes.STRING(3),
    allowNull: true
  },
  tipo_cambio_mxn: {
    type: sequelize__WEBPACK_IMPORTED_MODULE_0__.DataTypes.DECIMAL(18, 8),
    allowNull: true
  },
  subtotal: {
    type: sequelize__WEBPACK_IMPORTED_MODULE_0__.DataTypes.DECIMAL(14, 4),
    allowNull: false,
    defaultValue: 0
  },
  impuestos: {
    type: sequelize__WEBPACK_IMPORTED_MODULE_0__.DataTypes.DECIMAL(14, 4),
    allowNull: false,
    defaultValue: 0
  },
  retenciones: {
    type: sequelize__WEBPACK_IMPORTED_MODULE_0__.DataTypes.DECIMAL(14, 4),
    allowNull: false,
    defaultValue: 0
  },
  total: {
    type: sequelize__WEBPACK_IMPORTED_MODULE_0__.DataTypes.DECIMAL(14, 4),
    allowNull: false
  },
  estado: {
    type: sequelize__WEBPACK_IMPORTED_MODULE_0__.DataTypes.ENUM('borrador', 'pendiente_revision', 'aprobada', 'rechazada', 'cancelada'),
    allowNull: false,
    defaultValue: 'borrador'
  },
  emision_tipo: {
    type: sequelize__WEBPACK_IMPORTED_MODULE_0__.DataTypes.ENUM('normal', 'reimpresa', 'correccion'),
    allowNull: false,
    defaultValue: 'normal'
  },
  motivo_rechazo: {
    type: sequelize__WEBPACK_IMPORTED_MODULE_0__.DataTypes.TEXT,
    allowNull: true
  },
  motivo_cancelacion: {
    type: sequelize__WEBPACK_IMPORTED_MODULE_0__.DataTypes.TEXT,
    allowNull: true
  },
  revisado_por: {
    type: sequelize__WEBPACK_IMPORTED_MODULE_0__.DataTypes.INTEGER,
    allowNull: true
  },
  fecha_revision: {
    type: sequelize__WEBPACK_IMPORTED_MODULE_0__.DataTypes.DATE,
    allowNull: true
  },
  created_at: {
    type: sequelize__WEBPACK_IMPORTED_MODULE_0__.DataTypes.DATE,
    allowNull: false,
    defaultValue: sequelize__WEBPACK_IMPORTED_MODULE_0__.DataTypes.NOW
  },
  updated_at: {
    type: sequelize__WEBPACK_IMPORTED_MODULE_0__.DataTypes.DATE,
    allowNull: false,
    defaultValue: sequelize__WEBPACK_IMPORTED_MODULE_0__.DataTypes.NOW
  }
};
const FacturaProveedor = _db_db_js__WEBPACK_IMPORTED_MODULE_1__/* ["default"] */ .A.define('facturas_proveedor', modelConfig, {
  tableName: 'facturas_proveedor',
  timestamps: false,
  freezeTableName: true,
  indexes: [{
    name: 'uq_factura_proveedor_folio',
    unique: true,
    fields: ['empresa_id', 'proveedor_id', 'serie', 'folio']
  }, {
    name: 'uq_factura_uuid_cfdi',
    unique: true,
    fields: ['uuid_cfdi']
  }, {
    name: 'idx_facturas_orden',
    fields: ['orden_compra_id']
  }],
  hooks: {
    beforeValidate: async instance => {
      if (instance.get('total') === undefined || instance.get('total') === null) {
        const subtotal = Number(instance.get('subtotal') || 0);
        const impuestos = Number(instance.get('impuestos') || 0);
        const retenciones = Number(instance.get('retenciones') || 0);
        instance.set('total', Math.round((subtotal + impuestos - retenciones) * 10000) / 10000);
      }
    }
  }
});
FacturaProveedor.prototype.destroy = function () {
  throw new Error('Soft delete forbidden on facturas_proveedor');
};
FacturaProveedor.prototype.toJSON = function () {
  const values = {
    ...this.get({
      plain: true
    })
  };
  delete values.created_at;
  delete values.updated_at;
  return values;
};
__webpack_async_result__();
} catch(e) { __webpack_async_result__(e); } });

/***/ },

/***/ 9808
(__webpack_module__, __webpack_exports__, __webpack_require__) {

__webpack_require__.a(__webpack_module__, async (__webpack_handle_async_dependencies__, __webpack_async_result__) => { try {
/* harmony export */ __webpack_require__.d(__webpack_exports__, {
/* harmony export */   c: () => (/* binding */ HistorialEstado)
/* harmony export */ });
/* harmony import */ var sequelize__WEBPACK_IMPORTED_MODULE_0__ = __webpack_require__(8265);
/* harmony import */ var _db_db_js__WEBPACK_IMPORTED_MODULE_1__ = __webpack_require__(9815);
var __webpack_async_dependencies__ = __webpack_handle_async_dependencies__([_db_db_js__WEBPACK_IMPORTED_MODULE_1__]);
var __webpack_async_dependencies_result__ = (__webpack_async_dependencies__.then ? (await __webpack_async_dependencies__)() : __webpack_async_dependencies__);
_db_db_js__WEBPACK_IMPORTED_MODULE_1__ = __webpack_async_dependencies_result__[0];


const modelConfig = {
  id: {
    type: sequelize__WEBPACK_IMPORTED_MODULE_0__.DataTypes.INTEGER,
    primaryKey: true,
    autoIncrement: true,
    allowNull: false
  },
  entidad: {
    type: sequelize__WEBPACK_IMPORTED_MODULE_0__.DataTypes.STRING(40),
    allowNull: false
  },
  entidad_id: {
    type: sequelize__WEBPACK_IMPORTED_MODULE_0__.DataTypes.INTEGER,
    allowNull: true
  },
  entidad_uuid: {
    type: sequelize__WEBPACK_IMPORTED_MODULE_0__.DataTypes.STRING(36),
    allowNull: true
  },
  estado_anterior: {
    type: sequelize__WEBPACK_IMPORTED_MODULE_0__.DataTypes.STRING(50),
    allowNull: true
  },
  estado_nuevo: {
    type: sequelize__WEBPACK_IMPORTED_MODULE_0__.DataTypes.STRING(50),
    allowNull: false
  },
  usuario_id: {
    type: sequelize__WEBPACK_IMPORTED_MODULE_0__.DataTypes.INTEGER,
    allowNull: false
  },
  comentario: {
    type: sequelize__WEBPACK_IMPORTED_MODULE_0__.DataTypes.TEXT,
    allowNull: true
  },
  fecha: {
    type: sequelize__WEBPACK_IMPORTED_MODULE_0__.DataTypes.DATE,
    allowNull: true,
    defaultValue: sequelize__WEBPACK_IMPORTED_MODULE_0__.DataTypes.NOW
  }
};
const HistorialEstado = _db_db_js__WEBPACK_IMPORTED_MODULE_1__/* ["default"] */ .A.define('historial_estados', modelConfig, {
  tableName: 'historial_estados',
  timestamps: false,
  freezeTableName: true
});
__webpack_async_result__();
} catch(e) { __webpack_async_result__(e); } });

/***/ },

/***/ 353
(__webpack_module__, __webpack_exports__, __webpack_require__) {

__webpack_require__.a(__webpack_module__, async (__webpack_handle_async_dependencies__, __webpack_async_result__) => { try {
/* harmony export */ __webpack_require__.d(__webpack_exports__, {
/* harmony export */   t: () => (/* binding */ InventarioExistencia)
/* harmony export */ });
/* harmony import */ var sequelize__WEBPACK_IMPORTED_MODULE_0__ = __webpack_require__(8265);
/* harmony import */ var _db_db_js__WEBPACK_IMPORTED_MODULE_1__ = __webpack_require__(9815);
var __webpack_async_dependencies__ = __webpack_handle_async_dependencies__([_db_db_js__WEBPACK_IMPORTED_MODULE_1__]);
var __webpack_async_dependencies_result__ = (__webpack_async_dependencies__.then ? (await __webpack_async_dependencies__)() : __webpack_async_dependencies__);
_db_db_js__WEBPACK_IMPORTED_MODULE_1__ = __webpack_async_dependencies_result__[0];


const modelConfig = {
  almacen_id: {
    type: sequelize__WEBPACK_IMPORTED_MODULE_0__.DataTypes.INTEGER,
    primaryKey: true,
    allowNull: false
  },
  producto_id: {
    type: sequelize__WEBPACK_IMPORTED_MODULE_0__.DataTypes.INTEGER,
    primaryKey: true,
    allowNull: false
  },
  cantidad_existente: {
    type: sequelize__WEBPACK_IMPORTED_MODULE_0__.DataTypes.DECIMAL(14, 2),
    allowNull: false,
    defaultValue: 0
  },
  costo_promedio_mxn: {
    type: sequelize__WEBPACK_IMPORTED_MODULE_0__.DataTypes.DECIMAL(14, 4),
    allowNull: false,
    defaultValue: 0
  },
  updated_at: {
    type: sequelize__WEBPACK_IMPORTED_MODULE_0__.DataTypes.DATE,
    allowNull: true,
    defaultValue: sequelize__WEBPACK_IMPORTED_MODULE_0__.DataTypes.NOW
  }
};
const InventarioExistencia = _db_db_js__WEBPACK_IMPORTED_MODULE_1__/* ["default"] */ .A.define('inventario_existencias', modelConfig, {
  tableName: 'inventario_existencias',
  timestamps: false,
  freezeTableName: true
});
__webpack_async_result__();
} catch(e) { __webpack_async_result__(e); } });

/***/ },

/***/ 3246
(__webpack_module__, __webpack_exports__, __webpack_require__) {

__webpack_require__.a(__webpack_module__, async (__webpack_handle_async_dependencies__, __webpack_async_result__) => { try {
/* harmony export */ __webpack_require__.d(__webpack_exports__, {
/* harmony export */   n: () => (/* binding */ Modulo)
/* harmony export */ });
/* harmony import */ var sequelize__WEBPACK_IMPORTED_MODULE_0__ = __webpack_require__(8265);
/* harmony import */ var _db_db_js__WEBPACK_IMPORTED_MODULE_1__ = __webpack_require__(9815);
var __webpack_async_dependencies__ = __webpack_handle_async_dependencies__([_db_db_js__WEBPACK_IMPORTED_MODULE_1__]);
var __webpack_async_dependencies_result__ = (__webpack_async_dependencies__.then ? (await __webpack_async_dependencies__)() : __webpack_async_dependencies__);
_db_db_js__WEBPACK_IMPORTED_MODULE_1__ = __webpack_async_dependencies_result__[0];


const modulosConfig = {
  id: {
    type: sequelize__WEBPACK_IMPORTED_MODULE_0__.DataTypes.INTEGER,
    primaryKey: true,
    autoIncrement: true
  },
  nombre: {
    type: sequelize__WEBPACK_IMPORTED_MODULE_0__.DataTypes.STRING(100),
    allowNull: false,
    unique: true
  },
  descripcion: {
    type: sequelize__WEBPACK_IMPORTED_MODULE_0__.DataTypes.TEXT,
    allowNull: true
  },
  activo: {
    type: sequelize__WEBPACK_IMPORTED_MODULE_0__.DataTypes.BOOLEAN,
    allowNull: true,
    defaultValue: true
  },
  created_at: {
    type: sequelize__WEBPACK_IMPORTED_MODULE_0__.DataTypes.DATE,
    allowNull: true,
    defaultValue: sequelize__WEBPACK_IMPORTED_MODULE_0__.DataTypes.NOW
  },
  updated_at: {
    type: sequelize__WEBPACK_IMPORTED_MODULE_0__.DataTypes.DATE,
    allowNull: true,
    defaultValue: sequelize__WEBPACK_IMPORTED_MODULE_0__.DataTypes.NOW
  }
};
const Modulo = _db_db_js__WEBPACK_IMPORTED_MODULE_1__/* ["default"] */ .A.define('modulos', modulosConfig, {
  tableName: 'modulos',
  timestamps: false,
  freezeTableName: true
});
__webpack_async_result__();
} catch(e) { __webpack_async_result__(e); } });

/***/ },

/***/ 9142
(__webpack_module__, __webpack_exports__, __webpack_require__) {

__webpack_require__.a(__webpack_module__, async (__webpack_handle_async_dependencies__, __webpack_async_result__) => { try {
/* harmony export */ __webpack_require__.d(__webpack_exports__, {
/* harmony export */   j: () => (/* binding */ Moneda)
/* harmony export */ });
/* harmony import */ var sequelize__WEBPACK_IMPORTED_MODULE_0__ = __webpack_require__(8265);
/* harmony import */ var _db_db_js__WEBPACK_IMPORTED_MODULE_1__ = __webpack_require__(9815);
var __webpack_async_dependencies__ = __webpack_handle_async_dependencies__([_db_db_js__WEBPACK_IMPORTED_MODULE_1__]);
var __webpack_async_dependencies_result__ = (__webpack_async_dependencies__.then ? (await __webpack_async_dependencies__)() : __webpack_async_dependencies__);
_db_db_js__WEBPACK_IMPORTED_MODULE_1__ = __webpack_async_dependencies_result__[0];


const monedasConfig = {
  codigo: {
    type: sequelize__WEBPACK_IMPORTED_MODULE_0__.DataTypes.CHAR(3),
    primaryKey: true,
    allowNull: false
  },
  nombre: {
    type: sequelize__WEBPACK_IMPORTED_MODULE_0__.DataTypes.STRING(80),
    allowNull: false
  },
  simbolo: {
    type: sequelize__WEBPACK_IMPORTED_MODULE_0__.DataTypes.STRING(8),
    allowNull: true
  },
  tipo_cambio_mxn: {
    type: sequelize__WEBPACK_IMPORTED_MODULE_0__.DataTypes.DECIMAL(12, 4),
    allowNull: true
  },
  decimales: {
    type: sequelize__WEBPACK_IMPORTED_MODULE_0__.DataTypes.TINYINT,
    allowNull: false,
    defaultValue: 2
  },
  activo: {
    type: sequelize__WEBPACK_IMPORTED_MODULE_0__.DataTypes.BOOLEAN,
    allowNull: false,
    defaultValue: true
  }
};
const Moneda = _db_db_js__WEBPACK_IMPORTED_MODULE_1__/* ["default"] */ .A.define('monedas', monedasConfig, {
  tableName: 'monedas',
  timestamps: false,
  freezeTableName: true
});
__webpack_async_result__();
} catch(e) { __webpack_async_result__(e); } });

/***/ },

/***/ 569
(__webpack_module__, __webpack_exports__, __webpack_require__) {

__webpack_require__.a(__webpack_module__, async (__webpack_handle_async_dependencies__, __webpack_async_result__) => { try {
/* harmony export */ __webpack_require__.d(__webpack_exports__, {
/* harmony export */   T: () => (/* binding */ MovimientoInventario)
/* harmony export */ });
/* harmony import */ var sequelize__WEBPACK_IMPORTED_MODULE_0__ = __webpack_require__(8265);
/* harmony import */ var _db_db_js__WEBPACK_IMPORTED_MODULE_1__ = __webpack_require__(9815);
var __webpack_async_dependencies__ = __webpack_handle_async_dependencies__([_db_db_js__WEBPACK_IMPORTED_MODULE_1__]);
var __webpack_async_dependencies_result__ = (__webpack_async_dependencies__.then ? (await __webpack_async_dependencies__)() : __webpack_async_dependencies__);
_db_db_js__WEBPACK_IMPORTED_MODULE_1__ = __webpack_async_dependencies_result__[0];


const modelConfig = {
  id: {
    type: sequelize__WEBPACK_IMPORTED_MODULE_0__.DataTypes.INTEGER,
    primaryKey: true,
    autoIncrement: true,
    allowNull: false
  },
  almacen_id: {
    type: sequelize__WEBPACK_IMPORTED_MODULE_0__.DataTypes.INTEGER,
    allowNull: false
  },
  producto_id: {
    type: sequelize__WEBPACK_IMPORTED_MODULE_0__.DataTypes.INTEGER,
    allowNull: false
  },
  tipo: {
    type: sequelize__WEBPACK_IMPORTED_MODULE_0__.DataTypes.ENUM('entrada', 'salida', 'ajuste_positivo', 'ajuste_negativo', 'devolucion_proveedor'),
    allowNull: false
  },
  cantidad: {
    type: sequelize__WEBPACK_IMPORTED_MODULE_0__.DataTypes.DECIMAL(14, 2),
    allowNull: false
  },
  costo_unitario_mxn: {
    type: sequelize__WEBPACK_IMPORTED_MODULE_0__.DataTypes.DECIMAL(14, 4),
    allowNull: true
  },
  concepto_recepcion_id: {
    type: sequelize__WEBPACK_IMPORTED_MODULE_0__.DataTypes.INTEGER,
    allowNull: true
  },
  solicitud_inventario_detalle_id: {
    type: sequelize__WEBPACK_IMPORTED_MODULE_0__.DataTypes.INTEGER,
    allowNull: true
  },
  etapa_solicitud: {
    type: sequelize__WEBPACK_IMPORTED_MODULE_0__.DataTypes.ENUM('surtido', 'recepcion_traspaso'),
    allowNull: true
  },
  centro_costo_id: {
    type: sequelize__WEBPACK_IMPORTED_MODULE_0__.DataTypes.INTEGER,
    allowNull: true
  },
  usuario_id: {
    type: sequelize__WEBPACK_IMPORTED_MODULE_0__.DataTypes.INTEGER,
    allowNull: false
  },
  comentario: {
    type: sequelize__WEBPACK_IMPORTED_MODULE_0__.DataTypes.TEXT,
    allowNull: true
  },
  created_at: {
    type: sequelize__WEBPACK_IMPORTED_MODULE_0__.DataTypes.DATE,
    allowNull: true,
    defaultValue: sequelize__WEBPACK_IMPORTED_MODULE_0__.DataTypes.NOW
  }
};
const MovimientoInventario = _db_db_js__WEBPACK_IMPORTED_MODULE_1__/* ["default"] */ .A.define('movimientos_inventario', modelConfig, {
  tableName: 'movimientos_inventario',
  timestamps: false,
  freezeTableName: true,
  indexes: [{
    name: 'uq_movimiento_inventario_recepcion',
    unique: true,
    fields: ['concepto_recepcion_id']
  }, {
    name: 'uq_movimiento_inventario_solicitud_etapa',
    unique: true,
    fields: ['solicitud_inventario_detalle_id', 'etapa_solicitud']
  }]
});
__webpack_async_result__();
} catch(e) { __webpack_async_result__(e); } });

/***/ },

/***/ 411
(__webpack_module__, __webpack_exports__, __webpack_require__) {

__webpack_require__.a(__webpack_module__, async (__webpack_handle_async_dependencies__, __webpack_async_result__) => { try {
/* harmony export */ __webpack_require__.d(__webpack_exports__, {
/* harmony export */   n: () => (/* binding */ MovimientoPresupuesto)
/* harmony export */ });
/* harmony import */ var sequelize__WEBPACK_IMPORTED_MODULE_0__ = __webpack_require__(8265);
/* harmony import */ var _db_db_js__WEBPACK_IMPORTED_MODULE_1__ = __webpack_require__(9815);
var __webpack_async_dependencies__ = __webpack_handle_async_dependencies__([_db_db_js__WEBPACK_IMPORTED_MODULE_1__]);
var __webpack_async_dependencies_result__ = (__webpack_async_dependencies__.then ? (await __webpack_async_dependencies__)() : __webpack_async_dependencies__);
_db_db_js__WEBPACK_IMPORTED_MODULE_1__ = __webpack_async_dependencies_result__[0];


const modelConfig = {
  id: {
    type: sequelize__WEBPACK_IMPORTED_MODULE_0__.DataTypes.INTEGER,
    primaryKey: true,
    autoIncrement: true,
    allowNull: false
  },
  presupuesto_id: {
    type: sequelize__WEBPACK_IMPORTED_MODULE_0__.DataTypes.INTEGER,
    allowNull: false
  },
  orden_compra_id: {
    type: sequelize__WEBPACK_IMPORTED_MODULE_0__.DataTypes.INTEGER,
    allowNull: true
  },
  tipo: {
    type: sequelize__WEBPACK_IMPORTED_MODULE_0__.DataTypes.ENUM('reservado', 'liberacion_reserva', 'reserva_a_compromiso', 'comprometido', 'liberacion_compromiso', 'comprometido_a_real'),
    allowNull: false
  },
  entidad: {
    type: sequelize__WEBPACK_IMPORTED_MODULE_0__.DataTypes.STRING(40),
    allowNull: false
  },
  entidad_id: {
    type: sequelize__WEBPACK_IMPORTED_MODULE_0__.DataTypes.INTEGER,
    allowNull: false
  },
  monto: {
    type: sequelize__WEBPACK_IMPORTED_MODULE_0__.DataTypes.DECIMAL(14, 4),
    allowNull: false
  },
  usuario_id: {
    type: sequelize__WEBPACK_IMPORTED_MODULE_0__.DataTypes.INTEGER,
    allowNull: false
  },
  comentario: {
    type: sequelize__WEBPACK_IMPORTED_MODULE_0__.DataTypes.TEXT,
    allowNull: true
  },
  created_at: {
    type: sequelize__WEBPACK_IMPORTED_MODULE_0__.DataTypes.DATE,
    allowNull: true,
    defaultValue: sequelize__WEBPACK_IMPORTED_MODULE_0__.DataTypes.NOW
  }
};
const MovimientoPresupuesto = _db_db_js__WEBPACK_IMPORTED_MODULE_1__/* ["default"] */ .A.define('movimientos_presupuesto', modelConfig, {
  tableName: 'movimientos_presupuesto',
  timestamps: true,
  createdAt: 'created_at',
  updatedAt: false,
  freezeTableName: true
});
__webpack_async_result__();
} catch(e) { __webpack_async_result__(e); } });

/***/ },

/***/ 6670
(__webpack_module__, __webpack_exports__, __webpack_require__) {

__webpack_require__.a(__webpack_module__, async (__webpack_handle_async_dependencies__, __webpack_async_result__) => { try {
/* harmony export */ __webpack_require__.d(__webpack_exports__, {
/* harmony export */   p: () => (/* binding */ OrdenAprobacion)
/* harmony export */ });
/* harmony import */ var sequelize__WEBPACK_IMPORTED_MODULE_0__ = __webpack_require__(8265);
/* harmony import */ var _db_db_js__WEBPACK_IMPORTED_MODULE_1__ = __webpack_require__(9815);
var __webpack_async_dependencies__ = __webpack_handle_async_dependencies__([_db_db_js__WEBPACK_IMPORTED_MODULE_1__]);
var __webpack_async_dependencies_result__ = (__webpack_async_dependencies__.then ? (await __webpack_async_dependencies__)() : __webpack_async_dependencies__);
_db_db_js__WEBPACK_IMPORTED_MODULE_1__ = __webpack_async_dependencies_result__[0];


const modelConfig = {
  id: {
    type: sequelize__WEBPACK_IMPORTED_MODULE_0__.DataTypes.INTEGER,
    primaryKey: true,
    autoIncrement: true,
    allowNull: false
  },
  orden_compra_id: {
    type: sequelize__WEBPACK_IMPORTED_MODULE_0__.DataTypes.INTEGER,
    allowNull: false
  },
  nivel: {
    type: sequelize__WEBPACK_IMPORTED_MODULE_0__.DataTypes.SMALLINT,
    allowNull: false
  },
  aprobador_id: {
    type: sequelize__WEBPACK_IMPORTED_MODULE_0__.DataTypes.INTEGER,
    allowNull: false
  },
  estado: {
    type: sequelize__WEBPACK_IMPORTED_MODULE_0__.DataTypes.ENUM('pendiente', 'aprobada', 'rechazada'),
    allowNull: false,
    defaultValue: 'pendiente'
  },
  fecha_decision: {
    type: sequelize__WEBPACK_IMPORTED_MODULE_0__.DataTypes.DATE,
    allowNull: true
  },
  comentario: {
    type: sequelize__WEBPACK_IMPORTED_MODULE_0__.DataTypes.TEXT,
    allowNull: true
  },
  created_at: {
    type: sequelize__WEBPACK_IMPORTED_MODULE_0__.DataTypes.DATE,
    allowNull: true,
    defaultValue: sequelize__WEBPACK_IMPORTED_MODULE_0__.DataTypes.NOW
  },
  updated_at: {
    type: sequelize__WEBPACK_IMPORTED_MODULE_0__.DataTypes.DATE,
    allowNull: true,
    defaultValue: sequelize__WEBPACK_IMPORTED_MODULE_0__.DataTypes.NOW
  }
};
const OrdenAprobacion = _db_db_js__WEBPACK_IMPORTED_MODULE_1__/* ["default"] */ .A.define('orden_aprobaciones', modelConfig, {
  tableName: 'orden_aprobaciones',
  timestamps: true,
  createdAt: 'created_at',
  updatedAt: 'updated_at',
  freezeTableName: true,
  indexes: [{
    name: 'uq_orden_aprobacion_nivel',
    unique: true,
    fields: ['orden_compra_id', 'nivel']
  }]
});
__webpack_async_result__();
} catch(e) { __webpack_async_result__(e); } });

/***/ },

/***/ 2811
(__webpack_module__, __webpack_exports__, __webpack_require__) {

__webpack_require__.a(__webpack_module__, async (__webpack_handle_async_dependencies__, __webpack_async_result__) => { try {
/* harmony export */ __webpack_require__.d(__webpack_exports__, {
/* harmony export */   n: () => (/* binding */ OrdenDocumento)
/* harmony export */ });
/* harmony import */ var sequelize__WEBPACK_IMPORTED_MODULE_0__ = __webpack_require__(8265);
/* harmony import */ var _db_db_js__WEBPACK_IMPORTED_MODULE_1__ = __webpack_require__(9815);
var __webpack_async_dependencies__ = __webpack_handle_async_dependencies__([_db_db_js__WEBPACK_IMPORTED_MODULE_1__]);
var __webpack_async_dependencies_result__ = (__webpack_async_dependencies__.then ? (await __webpack_async_dependencies__)() : __webpack_async_dependencies__);
_db_db_js__WEBPACK_IMPORTED_MODULE_1__ = __webpack_async_dependencies_result__[0];


const modelConfig = {
  id: {
    type: sequelize__WEBPACK_IMPORTED_MODULE_0__.DataTypes.INTEGER,
    primaryKey: true,
    autoIncrement: true,
    allowNull: false
  },
  orden_compra_id: {
    type: sequelize__WEBPACK_IMPORTED_MODULE_0__.DataTypes.INTEGER,
    allowNull: false
  },
  tipo: {
    type: sequelize__WEBPACK_IMPORTED_MODULE_0__.DataTypes.ENUM('pdf', 'xml', 'imagen'),
    allowNull: false
  },
  nombre_original: {
    type: sequelize__WEBPACK_IMPORTED_MODULE_0__.DataTypes.STRING(255),
    allowNull: false
  },
  ruta_relativa: {
    type: sequelize__WEBPACK_IMPORTED_MODULE_0__.DataTypes.STRING(500),
    allowNull: false
  },
  mime: {
    type: sequelize__WEBPACK_IMPORTED_MODULE_0__.DataTypes.STRING(100),
    allowNull: false
  },
  tamano_bytes: {
    type: sequelize__WEBPACK_IMPORTED_MODULE_0__.DataTypes.BIGINT,
    allowNull: false
  },
  created_at: {
    type: sequelize__WEBPACK_IMPORTED_MODULE_0__.DataTypes.DATE,
    defaultValue: sequelize__WEBPACK_IMPORTED_MODULE_0__.DataTypes.NOW
  },
  created_by: {
    type: sequelize__WEBPACK_IMPORTED_MODULE_0__.DataTypes.INTEGER,
    allowNull: false
  }
};
const OrdenDocumento = _db_db_js__WEBPACK_IMPORTED_MODULE_1__/* ["default"] */ .A.define('orden_documentos', modelConfig, {
  tableName: 'orden_documentos',
  timestamps: false,
  freezeTableName: true,
  indexes: [{
    name: 'idx_orden_documentos_orden',
    fields: ['orden_compra_id']
  }]
});
__webpack_async_result__();
} catch(e) { __webpack_async_result__(e); } });

/***/ },

/***/ 4146
(__webpack_module__, __webpack_exports__, __webpack_require__) {

__webpack_require__.a(__webpack_module__, async (__webpack_handle_async_dependencies__, __webpack_async_result__) => { try {
/* harmony export */ __webpack_require__.d(__webpack_exports__, {
/* harmony export */   r: () => (/* binding */ OrdenCompra)
/* harmony export */ });
/* harmony import */ var sequelize__WEBPACK_IMPORTED_MODULE_0__ = __webpack_require__(8265);
/* harmony import */ var _db_db_js__WEBPACK_IMPORTED_MODULE_1__ = __webpack_require__(9815);
var __webpack_async_dependencies__ = __webpack_handle_async_dependencies__([_db_db_js__WEBPACK_IMPORTED_MODULE_1__]);
var __webpack_async_dependencies_result__ = (__webpack_async_dependencies__.then ? (await __webpack_async_dependencies__)() : __webpack_async_dependencies__);
_db_db_js__WEBPACK_IMPORTED_MODULE_1__ = __webpack_async_dependencies_result__[0];


const modelConfig = {
  id: {
    type: sequelize__WEBPACK_IMPORTED_MODULE_0__.DataTypes.INTEGER,
    primaryKey: true,
    autoIncrement: true,
    allowNull: false
  },
  folio: {
    type: sequelize__WEBPACK_IMPORTED_MODULE_0__.DataTypes.STRING(30),
    allowNull: false
  },
  solicitud_id: {
    type: sequelize__WEBPACK_IMPORTED_MODULE_0__.DataTypes.INTEGER,
    allowNull: false
  },
  proveedor_id: {
    type: sequelize__WEBPACK_IMPORTED_MODULE_0__.DataTypes.INTEGER,
    allowNull: false
  },
  cotizacion_id: {
    type: sequelize__WEBPACK_IMPORTED_MODULE_0__.DataTypes.INTEGER,
    allowNull: false
  },
  fecha_orden: {
    type: sequelize__WEBPACK_IMPORTED_MODULE_0__.DataTypes.DATEONLY,
    allowNull: false
  },
  subtotal: {
    type: sequelize__WEBPACK_IMPORTED_MODULE_0__.DataTypes.DECIMAL(14, 4),
    allowNull: false,
    defaultValue: 0
  },
  impuestos: {
    type: sequelize__WEBPACK_IMPORTED_MODULE_0__.DataTypes.DECIMAL(14, 4),
    allowNull: false,
    defaultValue: 0
  },
  retenciones: {
    type: sequelize__WEBPACK_IMPORTED_MODULE_0__.DataTypes.DECIMAL(14, 4),
    allowNull: false,
    defaultValue: 0
  },
  total: {
    type: sequelize__WEBPACK_IMPORTED_MODULE_0__.DataTypes.DECIMAL(14, 4),
    allowNull: false,
    defaultValue: 0
  },
  moneda: {
    type: sequelize__WEBPACK_IMPORTED_MODULE_0__.DataTypes.CHAR(3),
    allowNull: false,
    defaultValue: 'MXN'
  },
  tipo_cambio_mxn: {
    type: sequelize__WEBPACK_IMPORTED_MODULE_0__.DataTypes.DECIMAL(18, 8),
    allowNull: false
  },
  condicion_pago_id: {
    type: sequelize__WEBPACK_IMPORTED_MODULE_0__.DataTypes.INTEGER,
    allowNull: true
  },
  fecha_entrega: {
    type: sequelize__WEBPACK_IMPORTED_MODULE_0__.DataTypes.DATEONLY,
    allowNull: true
  },
  facturacion_cerrada_en: {
    type: sequelize__WEBPACK_IMPORTED_MODULE_0__.DataTypes.DATE,
    allowNull: true
  },
  facturacion_cerrada_por: {
    type: sequelize__WEBPACK_IMPORTED_MODULE_0__.DataTypes.INTEGER,
    allowNull: true
  },
  estado: {
    type: sequelize__WEBPACK_IMPORTED_MODULE_0__.DataTypes.ENUM('borrador', 'pendiente_aprobacion', 'generada', 'enviada', 'completada', 'rechazada', 'cancelada'),
    allowNull: false,
    defaultValue: 'borrador'
  },
  elaborado_por: {
    type: sequelize__WEBPACK_IMPORTED_MODULE_0__.DataTypes.INTEGER,
    allowNull: false
  },
  created_at: {
    type: sequelize__WEBPACK_IMPORTED_MODULE_0__.DataTypes.DATE,
    allowNull: true,
    defaultValue: sequelize__WEBPACK_IMPORTED_MODULE_0__.DataTypes.NOW
  },
  updated_at: {
    type: sequelize__WEBPACK_IMPORTED_MODULE_0__.DataTypes.DATE,
    allowNull: true,
    defaultValue: sequelize__WEBPACK_IMPORTED_MODULE_0__.DataTypes.NOW
  },
  deleted_at: {
    type: sequelize__WEBPACK_IMPORTED_MODULE_0__.DataTypes.DATE,
    allowNull: true
  },
  cotizacion_orden_activa: {
    type: sequelize__WEBPACK_IMPORTED_MODULE_0__.DataTypes.INTEGER,
    allowNull: true
  },
  created_by: {
    type: sequelize__WEBPACK_IMPORTED_MODULE_0__.DataTypes.INTEGER,
    allowNull: true
  },
  updated_by: {
    type: sequelize__WEBPACK_IMPORTED_MODULE_0__.DataTypes.INTEGER,
    allowNull: true
  },
  deleted_by: {
    type: sequelize__WEBPACK_IMPORTED_MODULE_0__.DataTypes.INTEGER,
    allowNull: true
  }
};
const OrdenCompra = _db_db_js__WEBPACK_IMPORTED_MODULE_1__/* ["default"] */ .A.define('ordenes_compra', modelConfig, {
  tableName: 'ordenes_compra',
  timestamps: true,
  createdAt: 'created_at',
  updatedAt: 'updated_at',
  deletedAt: 'deleted_at',
  paranoid: true,
  freezeTableName: true,
  indexes: [{
    name: 'uq_ordenes_folio',
    unique: true,
    fields: ['folio']
  }, {
    name: 'uq_orden_cotizacion_activa',
    unique: true,
    fields: ['cotizacion_orden_activa']
  }, {
    name: 'uq_orden_cotizacion',
    unique: true,
    fields: ['id', 'cotizacion_id']
  }, {
    name: 'idx_ordenes_estado',
    fields: ['estado']
  }]
});
__webpack_async_result__();
} catch(e) { __webpack_async_result__(e); } });

/***/ },

/***/ 6664
(__webpack_module__, __webpack_exports__, __webpack_require__) {

__webpack_require__.a(__webpack_module__, async (__webpack_handle_async_dependencies__, __webpack_async_result__) => { try {
/* harmony export */ __webpack_require__.d(__webpack_exports__, {
/* harmony export */   k: () => (/* binding */ PagoDocumento)
/* harmony export */ });
/* harmony import */ var sequelize__WEBPACK_IMPORTED_MODULE_0__ = __webpack_require__(8265);
/* harmony import */ var _db_db_js__WEBPACK_IMPORTED_MODULE_1__ = __webpack_require__(9815);
var __webpack_async_dependencies__ = __webpack_handle_async_dependencies__([_db_db_js__WEBPACK_IMPORTED_MODULE_1__]);
var __webpack_async_dependencies_result__ = (__webpack_async_dependencies__.then ? (await __webpack_async_dependencies__)() : __webpack_async_dependencies__);
_db_db_js__WEBPACK_IMPORTED_MODULE_1__ = __webpack_async_dependencies_result__[0];


const modelConfig = {
  id: {
    type: sequelize__WEBPACK_IMPORTED_MODULE_0__.DataTypes.INTEGER,
    primaryKey: true,
    autoIncrement: true,
    allowNull: false
  },
  pago_id: {
    type: sequelize__WEBPACK_IMPORTED_MODULE_0__.DataTypes.INTEGER,
    allowNull: false
  },
  tipo: {
    type: sequelize__WEBPACK_IMPORTED_MODULE_0__.DataTypes.ENUM('pdf', 'xml', 'imagen'),
    allowNull: false
  },
  nombre_original: {
    type: sequelize__WEBPACK_IMPORTED_MODULE_0__.DataTypes.STRING(255),
    allowNull: false
  },
  ruta_relativa: {
    type: sequelize__WEBPACK_IMPORTED_MODULE_0__.DataTypes.STRING(500),
    allowNull: false
  },
  mime: {
    type: sequelize__WEBPACK_IMPORTED_MODULE_0__.DataTypes.STRING(100),
    allowNull: false
  },
  tamano_bytes: {
    type: sequelize__WEBPACK_IMPORTED_MODULE_0__.DataTypes.BIGINT,
    allowNull: false
  },
  created_at: {
    type: sequelize__WEBPACK_IMPORTED_MODULE_0__.DataTypes.DATE,
    defaultValue: sequelize__WEBPACK_IMPORTED_MODULE_0__.DataTypes.NOW
  },
  created_by: {
    type: sequelize__WEBPACK_IMPORTED_MODULE_0__.DataTypes.INTEGER,
    allowNull: false
  }
};
const PagoDocumento = _db_db_js__WEBPACK_IMPORTED_MODULE_1__/* ["default"] */ .A.define('pago_documentos', modelConfig, {
  tableName: 'pago_documentos',
  timestamps: false,
  freezeTableName: true,
  indexes: [{
    name: 'idx_pago_documentos_pago',
    fields: ['pago_id']
  }]
});
__webpack_async_result__();
} catch(e) { __webpack_async_result__(e); } });

/***/ },

/***/ 1603
(__webpack_module__, __webpack_exports__, __webpack_require__) {

__webpack_require__.a(__webpack_module__, async (__webpack_handle_async_dependencies__, __webpack_async_result__) => { try {
/* harmony export */ __webpack_require__.d(__webpack_exports__, {
/* harmony export */   Y: () => (/* binding */ Pago)
/* harmony export */ });
/* harmony import */ var sequelize__WEBPACK_IMPORTED_MODULE_0__ = __webpack_require__(8265);
/* harmony import */ var _db_db_js__WEBPACK_IMPORTED_MODULE_1__ = __webpack_require__(9815);
var __webpack_async_dependencies__ = __webpack_handle_async_dependencies__([_db_db_js__WEBPACK_IMPORTED_MODULE_1__]);
var __webpack_async_dependencies_result__ = (__webpack_async_dependencies__.then ? (await __webpack_async_dependencies__)() : __webpack_async_dependencies__);
_db_db_js__WEBPACK_IMPORTED_MODULE_1__ = __webpack_async_dependencies_result__[0];


const modelConfig = {
  id: {
    type: sequelize__WEBPACK_IMPORTED_MODULE_0__.DataTypes.INTEGER,
    primaryKey: true,
    autoIncrement: true,
    allowNull: false
  },
  empresa_id: {
    type: sequelize__WEBPACK_IMPORTED_MODULE_0__.DataTypes.INTEGER,
    allowNull: false
  },
  proveedor_id: {
    type: sequelize__WEBPACK_IMPORTED_MODULE_0__.DataTypes.INTEGER,
    allowNull: false
  },
  folio: {
    type: sequelize__WEBPACK_IMPORTED_MODULE_0__.DataTypes.STRING(40),
    allowNull: false
  },
  fecha_pago: {
    type: sequelize__WEBPACK_IMPORTED_MODULE_0__.DataTypes.DATE,
    allowNull: false
  },
  monto: {
    type: sequelize__WEBPACK_IMPORTED_MODULE_0__.DataTypes.DECIMAL(14, 4),
    allowNull: false
  },
  moneda: {
    type: sequelize__WEBPACK_IMPORTED_MODULE_0__.DataTypes.CHAR(3),
    allowNull: false
  },
  tipo_cambio_mxn: {
    type: sequelize__WEBPACK_IMPORTED_MODULE_0__.DataTypes.DECIMAL(18, 8),
    allowNull: false
  },
  metodo: {
    type: sequelize__WEBPACK_IMPORTED_MODULE_0__.DataTypes.ENUM('transferencia', 'cheque', 'efectivo', 'tarjeta', 'otro'),
    allowNull: false
  },
  referencia_bancaria: {
    type: sequelize__WEBPACK_IMPORTED_MODULE_0__.DataTypes.STRING(100),
    allowNull: true
  },
  estado: {
    type: sequelize__WEBPACK_IMPORTED_MODULE_0__.DataTypes.ENUM('borrador', 'procesado', 'cancelado'),
    allowNull: false,
    defaultValue: 'borrador'
  },
  fecha_procesado: {
    type: sequelize__WEBPACK_IMPORTED_MODULE_0__.DataTypes.DATE,
    allowNull: true
  },
  procesado_por: {
    type: sequelize__WEBPACK_IMPORTED_MODULE_0__.DataTypes.INTEGER,
    allowNull: true
  },
  fecha_cancelado: {
    type: sequelize__WEBPACK_IMPORTED_MODULE_0__.DataTypes.DATE,
    allowNull: true
  },
  cancelado_por: {
    type: sequelize__WEBPACK_IMPORTED_MODULE_0__.DataTypes.INTEGER,
    allowNull: true
  },
  motivo_cancelacion: {
    type: sequelize__WEBPACK_IMPORTED_MODULE_0__.DataTypes.TEXT,
    allowNull: true
  },
  created_at: {
    type: sequelize__WEBPACK_IMPORTED_MODULE_0__.DataTypes.DATE,
    allowNull: true,
    defaultValue: sequelize__WEBPACK_IMPORTED_MODULE_0__.DataTypes.NOW
  },
  updated_at: {
    type: sequelize__WEBPACK_IMPORTED_MODULE_0__.DataTypes.DATE,
    allowNull: true,
    defaultValue: sequelize__WEBPACK_IMPORTED_MODULE_0__.DataTypes.NOW
  },
  created_by: {
    type: sequelize__WEBPACK_IMPORTED_MODULE_0__.DataTypes.INTEGER,
    allowNull: false
  }
};
const Pago = _db_db_js__WEBPACK_IMPORTED_MODULE_1__/* ["default"] */ .A.define('pagos', modelConfig, {
  tableName: 'pagos',
  timestamps: false,
  freezeTableName: true,
  indexes: [{
    name: 'uq_pago_empresa_folio',
    unique: true,
    fields: ['empresa_id', 'folio']
  }]
});
__webpack_async_result__();
} catch(e) { __webpack_async_result__(e); } });

/***/ },

/***/ 5988
(__webpack_module__, __webpack_exports__, __webpack_require__) {

__webpack_require__.a(__webpack_module__, async (__webpack_handle_async_dependencies__, __webpack_async_result__) => { try {
/* harmony export */ __webpack_require__.d(__webpack_exports__, {
/* harmony export */   Z: () => (/* binding */ PermisoAccion)
/* harmony export */ });
/* harmony import */ var sequelize__WEBPACK_IMPORTED_MODULE_0__ = __webpack_require__(8265);
/* harmony import */ var _db_db_js__WEBPACK_IMPORTED_MODULE_1__ = __webpack_require__(9815);
var __webpack_async_dependencies__ = __webpack_handle_async_dependencies__([_db_db_js__WEBPACK_IMPORTED_MODULE_1__]);
var __webpack_async_dependencies_result__ = (__webpack_async_dependencies__.then ? (await __webpack_async_dependencies__)() : __webpack_async_dependencies__);
_db_db_js__WEBPACK_IMPORTED_MODULE_1__ = __webpack_async_dependencies_result__[0];


const permisoAccionConfig = {
  permiso_id: {
    type: sequelize__WEBPACK_IMPORTED_MODULE_0__.DataTypes.INTEGER,
    primaryKey: true
  },
  modulo_id: {
    type: sequelize__WEBPACK_IMPORTED_MODULE_0__.DataTypes.INTEGER,
    primaryKey: true
  },
  accion_id: {
    type: sequelize__WEBPACK_IMPORTED_MODULE_0__.DataTypes.INTEGER,
    primaryKey: true
  }
};
const PermisoAccion = _db_db_js__WEBPACK_IMPORTED_MODULE_1__/* ["default"] */ .A.define('permiso_acciones', permisoAccionConfig, {
  timestamps: false,
  hooks: {}
});
__webpack_async_result__();
} catch(e) { __webpack_async_result__(e); } });

/***/ },

/***/ 8309
(__webpack_module__, __webpack_exports__, __webpack_require__) {

__webpack_require__.a(__webpack_module__, async (__webpack_handle_async_dependencies__, __webpack_async_result__) => { try {
/* harmony export */ __webpack_require__.d(__webpack_exports__, {
/* harmony export */   w: () => (/* binding */ Permiso)
/* harmony export */ });
/* harmony import */ var sequelize__WEBPACK_IMPORTED_MODULE_0__ = __webpack_require__(8265);
/* harmony import */ var _db_db_js__WEBPACK_IMPORTED_MODULE_1__ = __webpack_require__(9815);
var __webpack_async_dependencies__ = __webpack_handle_async_dependencies__([_db_db_js__WEBPACK_IMPORTED_MODULE_1__]);
var __webpack_async_dependencies_result__ = (__webpack_async_dependencies__.then ? (await __webpack_async_dependencies__)() : __webpack_async_dependencies__);
_db_db_js__WEBPACK_IMPORTED_MODULE_1__ = __webpack_async_dependencies_result__[0];


const permisosConfig = {
  id: {
    type: sequelize__WEBPACK_IMPORTED_MODULE_0__.DataTypes.INTEGER,
    primaryKey: true,
    autoIncrement: true
  },
  nombre: {
    type: sequelize__WEBPACK_IMPORTED_MODULE_0__.DataTypes.STRING(100),
    allowNull: false,
    unique: true
  },
  descripcion: {
    type: sequelize__WEBPACK_IMPORTED_MODULE_0__.DataTypes.TEXT,
    allowNull: true
  },
  created_at: {
    type: sequelize__WEBPACK_IMPORTED_MODULE_0__.DataTypes.DATE,
    allowNull: true,
    defaultValue: sequelize__WEBPACK_IMPORTED_MODULE_0__.DataTypes.NOW
  },
  updated_at: {
    type: sequelize__WEBPACK_IMPORTED_MODULE_0__.DataTypes.DATE,
    allowNull: true,
    defaultValue: sequelize__WEBPACK_IMPORTED_MODULE_0__.DataTypes.NOW
  }
};
const Permiso = _db_db_js__WEBPACK_IMPORTED_MODULE_1__/* ["default"] */ .A.define('permisos', permisosConfig, {
  tableName: 'permisos',
  timestamps: false,
  freezeTableName: true
});
__webpack_async_result__();
} catch(e) { __webpack_async_result__(e); } });

/***/ },

/***/ 3356
(__webpack_module__, __webpack_exports__, __webpack_require__) {

__webpack_require__.a(__webpack_module__, async (__webpack_handle_async_dependencies__, __webpack_async_result__) => { try {
/* harmony export */ __webpack_require__.d(__webpack_exports__, {
/* harmony export */   d: () => (/* binding */ PresupuestoCentroCosto)
/* harmony export */ });
/* harmony import */ var sequelize__WEBPACK_IMPORTED_MODULE_0__ = __webpack_require__(8265);
/* harmony import */ var _db_db_js__WEBPACK_IMPORTED_MODULE_1__ = __webpack_require__(9815);
var __webpack_async_dependencies__ = __webpack_handle_async_dependencies__([_db_db_js__WEBPACK_IMPORTED_MODULE_1__]);
var __webpack_async_dependencies_result__ = (__webpack_async_dependencies__.then ? (await __webpack_async_dependencies__)() : __webpack_async_dependencies__);
_db_db_js__WEBPACK_IMPORTED_MODULE_1__ = __webpack_async_dependencies_result__[0];


const modelConfig = {
  id: {
    type: sequelize__WEBPACK_IMPORTED_MODULE_0__.DataTypes.INTEGER,
    primaryKey: true,
    autoIncrement: true,
    allowNull: false
  },
  empresa_id: {
    type: sequelize__WEBPACK_IMPORTED_MODULE_0__.DataTypes.INTEGER,
    allowNull: false
  },
  centro_costo_id: {
    type: sequelize__WEBPACK_IMPORTED_MODULE_0__.DataTypes.INTEGER,
    allowNull: false
  },
  anio: {
    type: sequelize__WEBPACK_IMPORTED_MODULE_0__.DataTypes.INTEGER,
    allowNull: false
  },
  mes: {
    type: sequelize__WEBPACK_IMPORTED_MODULE_0__.DataTypes.TINYINT,
    allowNull: false,
    defaultValue: 0
  },
  monto_asignado: {
    type: sequelize__WEBPACK_IMPORTED_MODULE_0__.DataTypes.DECIMAL(14, 4),
    allowNull: false
  },
  monto_reservado: {
    type: sequelize__WEBPACK_IMPORTED_MODULE_0__.DataTypes.DECIMAL(14, 4),
    allowNull: false,
    defaultValue: 0
  },
  monto_comprometido: {
    type: sequelize__WEBPACK_IMPORTED_MODULE_0__.DataTypes.DECIMAL(14, 4),
    allowNull: false,
    defaultValue: 0
  },
  monto_real: {
    type: sequelize__WEBPACK_IMPORTED_MODULE_0__.DataTypes.DECIMAL(14, 4),
    allowNull: false,
    defaultValue: 0
  },
  activo: {
    type: sequelize__WEBPACK_IMPORTED_MODULE_0__.DataTypes.BOOLEAN,
    allowNull: true,
    defaultValue: true
  },
  created_at: {
    type: sequelize__WEBPACK_IMPORTED_MODULE_0__.DataTypes.DATE,
    allowNull: true,
    defaultValue: sequelize__WEBPACK_IMPORTED_MODULE_0__.DataTypes.NOW
  },
  updated_at: {
    type: sequelize__WEBPACK_IMPORTED_MODULE_0__.DataTypes.DATE,
    allowNull: true,
    defaultValue: sequelize__WEBPACK_IMPORTED_MODULE_0__.DataTypes.NOW
  }
};
const PresupuestoCentroCosto = _db_db_js__WEBPACK_IMPORTED_MODULE_1__/* ["default"] */ .A.define('presupuestos_centro_costo', modelConfig, {
  tableName: 'presupuestos_centro_costo',
  timestamps: true,
  createdAt: 'created_at',
  updatedAt: 'updated_at',
  freezeTableName: true,
  indexes: [{
    name: 'uq_presupuesto_centro_periodo',
    unique: true,
    fields: ['empresa_id', 'centro_costo_id', 'anio', 'mes']
  }]
});
__webpack_async_result__();
} catch(e) { __webpack_async_result__(e); } });

/***/ },

/***/ 8780
(__webpack_module__, __webpack_exports__, __webpack_require__) {

__webpack_require__.a(__webpack_module__, async (__webpack_handle_async_dependencies__, __webpack_async_result__) => { try {
/* harmony export */ __webpack_require__.d(__webpack_exports__, {
/* harmony export */   z: () => (/* binding */ Producto)
/* harmony export */ });
/* harmony import */ var sequelize__WEBPACK_IMPORTED_MODULE_0__ = __webpack_require__(8265);
/* harmony import */ var _db_db_js__WEBPACK_IMPORTED_MODULE_1__ = __webpack_require__(9815);
var __webpack_async_dependencies__ = __webpack_handle_async_dependencies__([_db_db_js__WEBPACK_IMPORTED_MODULE_1__]);
var __webpack_async_dependencies_result__ = (__webpack_async_dependencies__.then ? (await __webpack_async_dependencies__)() : __webpack_async_dependencies__);
_db_db_js__WEBPACK_IMPORTED_MODULE_1__ = __webpack_async_dependencies_result__[0];


const modelConfig = {
  id: {
    type: sequelize__WEBPACK_IMPORTED_MODULE_0__.DataTypes.INTEGER,
    primaryKey: true,
    autoIncrement: true,
    allowNull: false
  },
  empresa_id: {
    type: sequelize__WEBPACK_IMPORTED_MODULE_0__.DataTypes.INTEGER,
    allowNull: false
  },
  sku: {
    type: sequelize__WEBPACK_IMPORTED_MODULE_0__.DataTypes.STRING(50),
    allowNull: true
  },
  nombre: {
    type: sequelize__WEBPACK_IMPORTED_MODULE_0__.DataTypes.STRING(150),
    allowNull: false
  },
  descripcion: {
    type: sequelize__WEBPACK_IMPORTED_MODULE_0__.DataTypes.TEXT,
    allowNull: true
  },
  unidad_medida_id: {
    type: sequelize__WEBPACK_IMPORTED_MODULE_0__.DataTypes.INTEGER,
    allowNull: false
  },
  moneda: {
    type: sequelize__WEBPACK_IMPORTED_MODULE_0__.DataTypes.CHAR(3),
    allowNull: false,
    defaultValue: 'MXN'
  },
  controla_inventario: {
    type: sequelize__WEBPACK_IMPORTED_MODULE_0__.DataTypes.BOOLEAN,
    allowNull: false,
    defaultValue: true
  },
  clasificacion: {
    type: sequelize__WEBPACK_IMPORTED_MODULE_0__.DataTypes.ENUM('P', 'NP'),
    allowNull: false
  },
  activo: {
    type: sequelize__WEBPACK_IMPORTED_MODULE_0__.DataTypes.BOOLEAN,
    allowNull: true,
    defaultValue: true
  },
  created_at: {
    type: sequelize__WEBPACK_IMPORTED_MODULE_0__.DataTypes.DATE,
    allowNull: true,
    defaultValue: sequelize__WEBPACK_IMPORTED_MODULE_0__.DataTypes.NOW
  },
  updated_at: {
    type: sequelize__WEBPACK_IMPORTED_MODULE_0__.DataTypes.DATE,
    allowNull: true,
    defaultValue: sequelize__WEBPACK_IMPORTED_MODULE_0__.DataTypes.NOW
  }
};
const Producto = _db_db_js__WEBPACK_IMPORTED_MODULE_1__/* ["default"] */ .A.define('productos', modelConfig, {
  tableName: 'productos',
  timestamps: false,
  freezeTableName: true,
  indexes: [{
    name: 'uq_producto_empresa_sku',
    unique: true,
    fields: ['empresa_id', 'sku']
  }]
});
__webpack_async_result__();
} catch(e) { __webpack_async_result__(e); } });

/***/ },

/***/ 8157
(__webpack_module__, __webpack_exports__, __webpack_require__) {

__webpack_require__.a(__webpack_module__, async (__webpack_handle_async_dependencies__, __webpack_async_result__) => { try {
/* harmony export */ __webpack_require__.d(__webpack_exports__, {
/* harmony export */   j: () => (/* binding */ ProveedorProducto)
/* harmony export */ });
/* harmony import */ var sequelize__WEBPACK_IMPORTED_MODULE_0__ = __webpack_require__(8265);
/* harmony import */ var _db_db_js__WEBPACK_IMPORTED_MODULE_1__ = __webpack_require__(9815);
var __webpack_async_dependencies__ = __webpack_handle_async_dependencies__([_db_db_js__WEBPACK_IMPORTED_MODULE_1__]);
var __webpack_async_dependencies_result__ = (__webpack_async_dependencies__.then ? (await __webpack_async_dependencies__)() : __webpack_async_dependencies__);
_db_db_js__WEBPACK_IMPORTED_MODULE_1__ = __webpack_async_dependencies_result__[0];


const modelConfig = {
  proveedor_id: {
    type: sequelize__WEBPACK_IMPORTED_MODULE_0__.DataTypes.INTEGER,
    primaryKey: true,
    allowNull: false
  },
  producto_id: {
    type: sequelize__WEBPACK_IMPORTED_MODULE_0__.DataTypes.INTEGER,
    primaryKey: true,
    allowNull: false
  },
  codigo_producto_proveedor: {
    type: sequelize__WEBPACK_IMPORTED_MODULE_0__.DataTypes.STRING(80),
    allowNull: true
  },
  precio_unitario: {
    type: sequelize__WEBPACK_IMPORTED_MODULE_0__.DataTypes.DECIMAL(14, 4),
    allowNull: true
  },
  moneda: {
    type: sequelize__WEBPACK_IMPORTED_MODULE_0__.DataTypes.CHAR(3),
    allowNull: false,
    defaultValue: 'MXN'
  },
  dias_entrega: {
    type: sequelize__WEBPACK_IMPORTED_MODULE_0__.DataTypes.INTEGER,
    allowNull: true
  },
  cantidad_minima: {
    type: sequelize__WEBPACK_IMPORTED_MODULE_0__.DataTypes.DECIMAL(12, 2),
    allowNull: true
  },
  activo: {
    type: sequelize__WEBPACK_IMPORTED_MODULE_0__.DataTypes.BOOLEAN,
    allowNull: false,
    defaultValue: true
  },
  created_at: {
    type: sequelize__WEBPACK_IMPORTED_MODULE_0__.DataTypes.DATE,
    allowNull: true,
    defaultValue: sequelize__WEBPACK_IMPORTED_MODULE_0__.DataTypes.NOW
  },
  updated_at: {
    type: sequelize__WEBPACK_IMPORTED_MODULE_0__.DataTypes.DATE,
    allowNull: true,
    defaultValue: sequelize__WEBPACK_IMPORTED_MODULE_0__.DataTypes.NOW
  }
};
const ProveedorProducto = _db_db_js__WEBPACK_IMPORTED_MODULE_1__/* ["default"] */ .A.define('proveedor_productos', modelConfig, {
  tableName: 'proveedor_productos',
  timestamps: false,
  freezeTableName: true
});
__webpack_async_result__();
} catch(e) { __webpack_async_result__(e); } });

/***/ },

/***/ 3249
(__webpack_module__, __webpack_exports__, __webpack_require__) {

__webpack_require__.a(__webpack_module__, async (__webpack_handle_async_dependencies__, __webpack_async_result__) => { try {
/* harmony export */ __webpack_require__.d(__webpack_exports__, {
/* harmony export */   b: () => (/* binding */ ProveedorServicio)
/* harmony export */ });
/* harmony import */ var sequelize__WEBPACK_IMPORTED_MODULE_0__ = __webpack_require__(8265);
/* harmony import */ var _db_db_js__WEBPACK_IMPORTED_MODULE_1__ = __webpack_require__(9815);
var __webpack_async_dependencies__ = __webpack_handle_async_dependencies__([_db_db_js__WEBPACK_IMPORTED_MODULE_1__]);
var __webpack_async_dependencies_result__ = (__webpack_async_dependencies__.then ? (await __webpack_async_dependencies__)() : __webpack_async_dependencies__);
_db_db_js__WEBPACK_IMPORTED_MODULE_1__ = __webpack_async_dependencies_result__[0];


const modelConfig = {
  proveedor_id: {
    type: sequelize__WEBPACK_IMPORTED_MODULE_0__.DataTypes.INTEGER,
    primaryKey: true,
    allowNull: false
  },
  servicio_id: {
    type: sequelize__WEBPACK_IMPORTED_MODULE_0__.DataTypes.INTEGER,
    primaryKey: true,
    allowNull: false
  },
  codigo_servicio_proveedor: {
    type: sequelize__WEBPACK_IMPORTED_MODULE_0__.DataTypes.STRING(80),
    allowNull: true
  },
  precio_unitario: {
    type: sequelize__WEBPACK_IMPORTED_MODULE_0__.DataTypes.DECIMAL(14, 4),
    allowNull: true
  },
  moneda: {
    type: sequelize__WEBPACK_IMPORTED_MODULE_0__.DataTypes.CHAR(3),
    allowNull: false,
    defaultValue: 'MXN'
  },
  dias_entrega: {
    type: sequelize__WEBPACK_IMPORTED_MODULE_0__.DataTypes.INTEGER,
    allowNull: true
  },
  activo: {
    type: sequelize__WEBPACK_IMPORTED_MODULE_0__.DataTypes.BOOLEAN,
    allowNull: false,
    defaultValue: true
  },
  created_at: {
    type: sequelize__WEBPACK_IMPORTED_MODULE_0__.DataTypes.DATE,
    allowNull: true,
    defaultValue: sequelize__WEBPACK_IMPORTED_MODULE_0__.DataTypes.NOW
  },
  updated_at: {
    type: sequelize__WEBPACK_IMPORTED_MODULE_0__.DataTypes.DATE,
    allowNull: true,
    defaultValue: sequelize__WEBPACK_IMPORTED_MODULE_0__.DataTypes.NOW
  }
};
const ProveedorServicio = _db_db_js__WEBPACK_IMPORTED_MODULE_1__/* ["default"] */ .A.define('proveedor_servicios', modelConfig, {
  tableName: 'proveedor_servicios',
  timestamps: false,
  freezeTableName: true
});
__webpack_async_result__();
} catch(e) { __webpack_async_result__(e); } });

/***/ },

/***/ 247
(__webpack_module__, __webpack_exports__, __webpack_require__) {

__webpack_require__.a(__webpack_module__, async (__webpack_handle_async_dependencies__, __webpack_async_result__) => { try {
/* harmony export */ __webpack_require__.d(__webpack_exports__, {
/* harmony export */   z: () => (/* binding */ Proveedor)
/* harmony export */ });
/* harmony import */ var sequelize__WEBPACK_IMPORTED_MODULE_0__ = __webpack_require__(8265);
/* harmony import */ var _db_db_js__WEBPACK_IMPORTED_MODULE_1__ = __webpack_require__(9815);
var __webpack_async_dependencies__ = __webpack_handle_async_dependencies__([_db_db_js__WEBPACK_IMPORTED_MODULE_1__]);
var __webpack_async_dependencies_result__ = (__webpack_async_dependencies__.then ? (await __webpack_async_dependencies__)() : __webpack_async_dependencies__);
_db_db_js__WEBPACK_IMPORTED_MODULE_1__ = __webpack_async_dependencies_result__[0];


const proveedoresConfig = {
  id: {
    type: sequelize__WEBPACK_IMPORTED_MODULE_0__.DataTypes.INTEGER,
    primaryKey: true,
    autoIncrement: true
  },
  razon_social: {
    type: sequelize__WEBPACK_IMPORTED_MODULE_0__.DataTypes.STRING(200),
    allowNull: false
  },
  nombre_comercial: {
    type: sequelize__WEBPACK_IMPORTED_MODULE_0__.DataTypes.STRING(200),
    allowNull: true
  },
  rfc: {
    type: sequelize__WEBPACK_IMPORTED_MODULE_0__.DataTypes.STRING(20),
    allowNull: true
  },
  contacto: {
    type: sequelize__WEBPACK_IMPORTED_MODULE_0__.DataTypes.STRING(150),
    allowNull: true
  },
  telefono: {
    type: sequelize__WEBPACK_IMPORTED_MODULE_0__.DataTypes.STRING(30),
    allowNull: true
  },
  correo: {
    type: sequelize__WEBPACK_IMPORTED_MODULE_0__.DataTypes.STRING(150),
    allowNull: true
  },
  direccion: {
    type: sequelize__WEBPACK_IMPORTED_MODULE_0__.DataTypes.STRING(250),
    allowNull: true
  },
  ciudad: {
    type: sequelize__WEBPACK_IMPORTED_MODULE_0__.DataTypes.STRING(100),
    allowNull: true
  },
  estado: {
    type: sequelize__WEBPACK_IMPORTED_MODULE_0__.DataTypes.STRING(100),
    allowNull: true
  },
  condicion_pago_id: {
    type: sequelize__WEBPACK_IMPORTED_MODULE_0__.DataTypes.INTEGER,
    allowNull: true
  },
  cuenta_bancaria: {
    type: sequelize__WEBPACK_IMPORTED_MODULE_0__.DataTypes.STRING(50),
    allowNull: true
  },
  regimen_fiscal: {
    type: sequelize__WEBPACK_IMPORTED_MODULE_0__.DataTypes.STRING(150),
    allowNull: true
  },
  anexo_nombre: {
    type: sequelize__WEBPACK_IMPORTED_MODULE_0__.DataTypes.STRING(255),
    allowNull: true
  },
  anexo_ruta: {
    type: sequelize__WEBPACK_IMPORTED_MODULE_0__.DataTypes.STRING(255),
    allowNull: true
  },
  anexo_mime: {
    type: sequelize__WEBPACK_IMPORTED_MODULE_0__.DataTypes.STRING(100),
    allowNull: true
  },
  activo: {
    type: sequelize__WEBPACK_IMPORTED_MODULE_0__.DataTypes.BOOLEAN,
    allowNull: true,
    defaultValue: true
  },
  created_at: {
    type: sequelize__WEBPACK_IMPORTED_MODULE_0__.DataTypes.DATE,
    allowNull: true,
    defaultValue: sequelize__WEBPACK_IMPORTED_MODULE_0__.DataTypes.NOW
  },
  updated_at: {
    type: sequelize__WEBPACK_IMPORTED_MODULE_0__.DataTypes.DATE,
    allowNull: true,
    defaultValue: sequelize__WEBPACK_IMPORTED_MODULE_0__.DataTypes.NOW
  },
  deleted_at: {
    type: sequelize__WEBPACK_IMPORTED_MODULE_0__.DataTypes.DATE,
    allowNull: true
  },
  created_by: {
    type: sequelize__WEBPACK_IMPORTED_MODULE_0__.DataTypes.INTEGER,
    allowNull: true
  },
  updated_by: {
    type: sequelize__WEBPACK_IMPORTED_MODULE_0__.DataTypes.INTEGER,
    allowNull: true
  },
  deleted_by: {
    type: sequelize__WEBPACK_IMPORTED_MODULE_0__.DataTypes.INTEGER,
    allowNull: true
  }
};
const Proveedor = _db_db_js__WEBPACK_IMPORTED_MODULE_1__/* ["default"] */ .A.define('proveedores', proveedoresConfig, {
  tableName: 'proveedores',
  timestamps: true,
  createdAt: 'created_at',
  updatedAt: 'updated_at',
  deletedAt: 'deleted_at',
  paranoid: true,
  freezeTableName: true,
  indexes: [{
    name: 'uq_proveedores_rfc',
    unique: true,
    fields: ['rfc']
  }]
});
__webpack_async_result__();
} catch(e) { __webpack_async_result__(e); } });

/***/ },

/***/ 6087
(__webpack_module__, __webpack_exports__, __webpack_require__) {

__webpack_require__.a(__webpack_module__, async (__webpack_handle_async_dependencies__, __webpack_async_result__) => { try {
/* harmony export */ __webpack_require__.d(__webpack_exports__, {
/* harmony export */   f: () => (/* binding */ Recepcion)
/* harmony export */ });
/* harmony import */ var sequelize__WEBPACK_IMPORTED_MODULE_0__ = __webpack_require__(8265);
/* harmony import */ var _db_db_js__WEBPACK_IMPORTED_MODULE_1__ = __webpack_require__(9815);
var __webpack_async_dependencies__ = __webpack_handle_async_dependencies__([_db_db_js__WEBPACK_IMPORTED_MODULE_1__]);
var __webpack_async_dependencies_result__ = (__webpack_async_dependencies__.then ? (await __webpack_async_dependencies__)() : __webpack_async_dependencies__);
_db_db_js__WEBPACK_IMPORTED_MODULE_1__ = __webpack_async_dependencies_result__[0];


const modelConfig = {
  id: {
    type: sequelize__WEBPACK_IMPORTED_MODULE_0__.DataTypes.INTEGER,
    primaryKey: true,
    autoIncrement: true,
    allowNull: false
  },
  orden_compra_id: {
    type: sequelize__WEBPACK_IMPORTED_MODULE_0__.DataTypes.INTEGER,
    allowNull: false
  },
  almacen_id: {
    type: sequelize__WEBPACK_IMPORTED_MODULE_0__.DataTypes.INTEGER,
    allowNull: true
  },
  folio: {
    type: sequelize__WEBPACK_IMPORTED_MODULE_0__.DataTypes.STRING(30),
    allowNull: false
  },
  fecha_recepcion: {
    type: sequelize__WEBPACK_IMPORTED_MODULE_0__.DataTypes.DATE,
    allowNull: false
  },
  recibido_por: {
    type: sequelize__WEBPACK_IMPORTED_MODULE_0__.DataTypes.INTEGER,
    allowNull: false
  },
  observaciones: {
    type: sequelize__WEBPACK_IMPORTED_MODULE_0__.DataTypes.TEXT,
    allowNull: true
  },
  estado: {
    type: sequelize__WEBPACK_IMPORTED_MODULE_0__.DataTypes.ENUM('parcial', 'completa', 'rechazada'),
    allowNull: false,
    defaultValue: 'parcial'
  },
  created_at: {
    type: sequelize__WEBPACK_IMPORTED_MODULE_0__.DataTypes.DATE,
    allowNull: true,
    defaultValue: sequelize__WEBPACK_IMPORTED_MODULE_0__.DataTypes.NOW
  },
  updated_at: {
    type: sequelize__WEBPACK_IMPORTED_MODULE_0__.DataTypes.DATE,
    allowNull: true,
    defaultValue: sequelize__WEBPACK_IMPORTED_MODULE_0__.DataTypes.NOW
  },
  deleted_at: {
    type: sequelize__WEBPACK_IMPORTED_MODULE_0__.DataTypes.DATE,
    allowNull: true
  }
};
const Recepcion = _db_db_js__WEBPACK_IMPORTED_MODULE_1__/* ["default"] */ .A.define('recepciones', modelConfig, {
  tableName: 'recepciones',
  timestamps: true,
  createdAt: 'created_at',
  updatedAt: 'updated_at',
  deletedAt: 'deleted_at',
  paranoid: true,
  freezeTableName: true,
  indexes: [{
    name: 'uq_recepciones_folio',
    unique: true,
    fields: ['folio']
  }, {
    name: 'uq_recepcion_orden_id',
    unique: true,
    fields: ['id', 'orden_compra_id']
  }]
});
__webpack_async_result__();
} catch(e) { __webpack_async_result__(e); } });

/***/ },

/***/ 3587
(__webpack_module__, __webpack_exports__, __webpack_require__) {

__webpack_require__.a(__webpack_module__, async (__webpack_handle_async_dependencies__, __webpack_async_result__) => { try {
/* harmony export */ __webpack_require__.d(__webpack_exports__, {
/* harmony export */   f: () => (/* binding */ RolPermiso)
/* harmony export */ });
/* harmony import */ var sequelize__WEBPACK_IMPORTED_MODULE_0__ = __webpack_require__(8265);
/* harmony import */ var _db_db_js__WEBPACK_IMPORTED_MODULE_1__ = __webpack_require__(9815);
var __webpack_async_dependencies__ = __webpack_handle_async_dependencies__([_db_db_js__WEBPACK_IMPORTED_MODULE_1__]);
var __webpack_async_dependencies_result__ = (__webpack_async_dependencies__.then ? (await __webpack_async_dependencies__)() : __webpack_async_dependencies__);
_db_db_js__WEBPACK_IMPORTED_MODULE_1__ = __webpack_async_dependencies_result__[0];


const rolPermisoConfig = {
  rol_id: {
    type: sequelize__WEBPACK_IMPORTED_MODULE_0__.DataTypes.INTEGER,
    primaryKey: true
  },
  permiso_id: {
    type: sequelize__WEBPACK_IMPORTED_MODULE_0__.DataTypes.INTEGER,
    primaryKey: true
  }
};
const RolPermiso = _db_db_js__WEBPACK_IMPORTED_MODULE_1__/* ["default"] */ .A.define('rol_permisos', rolPermisoConfig, {
  timestamps: false,
  hooks: {}
});
__webpack_async_result__();
} catch(e) { __webpack_async_result__(e); } });

/***/ },

/***/ 7044
(__webpack_module__, __webpack_exports__, __webpack_require__) {

__webpack_require__.a(__webpack_module__, async (__webpack_handle_async_dependencies__, __webpack_async_result__) => { try {
/* harmony export */ __webpack_require__.d(__webpack_exports__, {
/* harmony export */   m: () => (/* binding */ Rol)
/* harmony export */ });
/* harmony import */ var sequelize__WEBPACK_IMPORTED_MODULE_0__ = __webpack_require__(8265);
/* harmony import */ var _db_db_js__WEBPACK_IMPORTED_MODULE_1__ = __webpack_require__(9815);
var __webpack_async_dependencies__ = __webpack_handle_async_dependencies__([_db_db_js__WEBPACK_IMPORTED_MODULE_1__]);
var __webpack_async_dependencies_result__ = (__webpack_async_dependencies__.then ? (await __webpack_async_dependencies__)() : __webpack_async_dependencies__);
_db_db_js__WEBPACK_IMPORTED_MODULE_1__ = __webpack_async_dependencies_result__[0];


const rolesConfig = {
  id: {
    type: sequelize__WEBPACK_IMPORTED_MODULE_0__.DataTypes.INTEGER,
    primaryKey: true,
    autoIncrement: true
  },
  nombre: {
    type: sequelize__WEBPACK_IMPORTED_MODULE_0__.DataTypes.STRING(100),
    allowNull: false,
    unique: true
  },
  descripcion: {
    type: sequelize__WEBPACK_IMPORTED_MODULE_0__.DataTypes.TEXT,
    allowNull: true
  },
  activo: {
    type: sequelize__WEBPACK_IMPORTED_MODULE_0__.DataTypes.BOOLEAN,
    allowNull: true,
    defaultValue: true
  },
  created_at: {
    type: sequelize__WEBPACK_IMPORTED_MODULE_0__.DataTypes.DATE,
    allowNull: true,
    defaultValue: sequelize__WEBPACK_IMPORTED_MODULE_0__.DataTypes.NOW
  },
  updated_at: {
    type: sequelize__WEBPACK_IMPORTED_MODULE_0__.DataTypes.DATE,
    allowNull: true,
    defaultValue: sequelize__WEBPACK_IMPORTED_MODULE_0__.DataTypes.NOW
  }
};
const Rol = _db_db_js__WEBPACK_IMPORTED_MODULE_1__/* ["default"] */ .A.define('roles', rolesConfig, {
  tableName: 'roles',
  timestamps: false,
  freezeTableName: true
});
__webpack_async_result__();
} catch(e) { __webpack_async_result__(e); } });

/***/ },

/***/ 2872
(__webpack_module__, __webpack_exports__, __webpack_require__) {

__webpack_require__.a(__webpack_module__, async (__webpack_handle_async_dependencies__, __webpack_async_result__) => { try {
/* harmony export */ __webpack_require__.d(__webpack_exports__, {
/* harmony export */   T: () => (/* binding */ Servicio)
/* harmony export */ });
/* harmony import */ var sequelize__WEBPACK_IMPORTED_MODULE_0__ = __webpack_require__(8265);
/* harmony import */ var _db_db_js__WEBPACK_IMPORTED_MODULE_1__ = __webpack_require__(9815);
var __webpack_async_dependencies__ = __webpack_handle_async_dependencies__([_db_db_js__WEBPACK_IMPORTED_MODULE_1__]);
var __webpack_async_dependencies_result__ = (__webpack_async_dependencies__.then ? (await __webpack_async_dependencies__)() : __webpack_async_dependencies__);
_db_db_js__WEBPACK_IMPORTED_MODULE_1__ = __webpack_async_dependencies_result__[0];


const modelConfig = {
  id: {
    type: sequelize__WEBPACK_IMPORTED_MODULE_0__.DataTypes.INTEGER,
    primaryKey: true,
    autoIncrement: true,
    allowNull: false
  },
  empresa_id: {
    type: sequelize__WEBPACK_IMPORTED_MODULE_0__.DataTypes.INTEGER,
    allowNull: false
  },
  codigo: {
    type: sequelize__WEBPACK_IMPORTED_MODULE_0__.DataTypes.STRING(50),
    allowNull: true
  },
  nombre: {
    type: sequelize__WEBPACK_IMPORTED_MODULE_0__.DataTypes.STRING(150),
    allowNull: false
  },
  descripcion: {
    type: sequelize__WEBPACK_IMPORTED_MODULE_0__.DataTypes.TEXT,
    allowNull: true
  },
  unidad_medida_id: {
    type: sequelize__WEBPACK_IMPORTED_MODULE_0__.DataTypes.INTEGER,
    allowNull: true
  },
  moneda: {
    type: sequelize__WEBPACK_IMPORTED_MODULE_0__.DataTypes.CHAR(3),
    allowNull: false,
    defaultValue: 'MXN'
  },
  activo: {
    type: sequelize__WEBPACK_IMPORTED_MODULE_0__.DataTypes.BOOLEAN,
    allowNull: true,
    defaultValue: true
  },
  created_at: {
    type: sequelize__WEBPACK_IMPORTED_MODULE_0__.DataTypes.DATE,
    allowNull: true,
    defaultValue: sequelize__WEBPACK_IMPORTED_MODULE_0__.DataTypes.NOW
  },
  updated_at: {
    type: sequelize__WEBPACK_IMPORTED_MODULE_0__.DataTypes.DATE,
    allowNull: true,
    defaultValue: sequelize__WEBPACK_IMPORTED_MODULE_0__.DataTypes.NOW
  }
};
const Servicio = _db_db_js__WEBPACK_IMPORTED_MODULE_1__/* ["default"] */ .A.define('servicios', modelConfig, {
  tableName: 'servicios',
  timestamps: false,
  freezeTableName: true,
  indexes: [{
    name: 'uq_servicio_empresa_codigo',
    unique: true,
    fields: ['empresa_id', 'codigo']
  }]
});
__webpack_async_result__();
} catch(e) { __webpack_async_result__(e); } });

/***/ },

/***/ 2004
(__webpack_module__, __webpack_exports__, __webpack_require__) {

__webpack_require__.a(__webpack_module__, async (__webpack_handle_async_dependencies__, __webpack_async_result__) => { try {
/* harmony export */ __webpack_require__.d(__webpack_exports__, {
/* harmony export */   h: () => (/* binding */ SolicitudAprobacion)
/* harmony export */ });
/* harmony import */ var sequelize__WEBPACK_IMPORTED_MODULE_0__ = __webpack_require__(8265);
/* harmony import */ var _db_db_js__WEBPACK_IMPORTED_MODULE_1__ = __webpack_require__(9815);
var __webpack_async_dependencies__ = __webpack_handle_async_dependencies__([_db_db_js__WEBPACK_IMPORTED_MODULE_1__]);
var __webpack_async_dependencies_result__ = (__webpack_async_dependencies__.then ? (await __webpack_async_dependencies__)() : __webpack_async_dependencies__);
_db_db_js__WEBPACK_IMPORTED_MODULE_1__ = __webpack_async_dependencies_result__[0];


const solicitudAprobacionesConfig = {
  id: {
    type: sequelize__WEBPACK_IMPORTED_MODULE_0__.DataTypes.INTEGER,
    primaryKey: true,
    autoIncrement: true
  },
  solicitud_id: {
    type: sequelize__WEBPACK_IMPORTED_MODULE_0__.DataTypes.INTEGER,
    allowNull: false
  },
  nivel: {
    type: sequelize__WEBPACK_IMPORTED_MODULE_0__.DataTypes.SMALLINT,
    allowNull: false
  },
  aprobador_id: {
    type: sequelize__WEBPACK_IMPORTED_MODULE_0__.DataTypes.INTEGER,
    allowNull: false
  },
  estado: {
    type: sequelize__WEBPACK_IMPORTED_MODULE_0__.DataTypes.ENUM('pendiente', 'aprobada', 'rechazada'),
    allowNull: false,
    defaultValue: 'pendiente'
  },
  fecha_decision: {
    type: sequelize__WEBPACK_IMPORTED_MODULE_0__.DataTypes.DATE,
    allowNull: true
  },
  comentario: {
    type: sequelize__WEBPACK_IMPORTED_MODULE_0__.DataTypes.TEXT,
    allowNull: true
  },
  created_at: {
    type: sequelize__WEBPACK_IMPORTED_MODULE_0__.DataTypes.DATE,
    allowNull: true,
    defaultValue: sequelize__WEBPACK_IMPORTED_MODULE_0__.DataTypes.NOW
  },
  updated_at: {
    type: sequelize__WEBPACK_IMPORTED_MODULE_0__.DataTypes.DATE,
    allowNull: true,
    defaultValue: sequelize__WEBPACK_IMPORTED_MODULE_0__.DataTypes.NOW
  }
};
const SolicitudAprobacion = _db_db_js__WEBPACK_IMPORTED_MODULE_1__/* ["default"] */ .A.define('solicitud_aprobaciones', solicitudAprobacionesConfig, {
  tableName: 'solicitud_aprobaciones',
  timestamps: false,
  freezeTableName: true,
  indexes: [{
    name: 'uq_solicitud_aprobacion_nivel',
    unique: true,
    fields: ['solicitud_id', 'nivel']
  }]
});
__webpack_async_result__();
} catch(e) { __webpack_async_result__(e); } });

/***/ },

/***/ 9259
(__webpack_module__, __webpack_exports__, __webpack_require__) {

__webpack_require__.a(__webpack_module__, async (__webpack_handle_async_dependencies__, __webpack_async_result__) => { try {
/* harmony export */ __webpack_require__.d(__webpack_exports__, {
/* harmony export */   P: () => (/* binding */ SolicitudCompra)
/* harmony export */ });
/* harmony import */ var sequelize__WEBPACK_IMPORTED_MODULE_0__ = __webpack_require__(8265);
/* harmony import */ var _db_db_js__WEBPACK_IMPORTED_MODULE_1__ = __webpack_require__(9815);
var __webpack_async_dependencies__ = __webpack_handle_async_dependencies__([_db_db_js__WEBPACK_IMPORTED_MODULE_1__]);
var __webpack_async_dependencies_result__ = (__webpack_async_dependencies__.then ? (await __webpack_async_dependencies__)() : __webpack_async_dependencies__);
_db_db_js__WEBPACK_IMPORTED_MODULE_1__ = __webpack_async_dependencies_result__[0];


const solicitudesComprasConfig = {
  id: {
    type: sequelize__WEBPACK_IMPORTED_MODULE_0__.DataTypes.INTEGER,
    primaryKey: true,
    autoIncrement: true
  },
  folio: {
    type: sequelize__WEBPACK_IMPORTED_MODULE_0__.DataTypes.STRING(30),
    allowNull: false
  },
  fecha_solicitud: {
    type: sequelize__WEBPACK_IMPORTED_MODULE_0__.DataTypes.DATEONLY,
    allowNull: false
  },
  solicitante_id: {
    type: sequelize__WEBPACK_IMPORTED_MODULE_0__.DataTypes.INTEGER,
    allowNull: false
  },
  empresa_id: {
    type: sequelize__WEBPACK_IMPORTED_MODULE_0__.DataTypes.INTEGER,
    allowNull: false
  },
  centro_costo_id: {
    type: sequelize__WEBPACK_IMPORTED_MODULE_0__.DataTypes.INTEGER,
    allowNull: false
  },
  temporada_id: {
    type: sequelize__WEBPACK_IMPORTED_MODULE_0__.DataTypes.INTEGER,
    allowNull: true
  },
  requiere_cotizacion: {
    type: sequelize__WEBPACK_IMPORTED_MODULE_0__.DataTypes.BOOLEAN,
    allowNull: false,
    defaultValue: true
  },
  proveedor_id: {
    type: sequelize__WEBPACK_IMPORTED_MODULE_0__.DataTypes.INTEGER,
    allowNull: true
  },
  metodo_pago: {
    type: sequelize__WEBPACK_IMPORTED_MODULE_0__.DataTypes.ENUM('transferencia', 'deposito', 'contado'),
    allowNull: true
  },
  condicion_pago_id: {
    type: sequelize__WEBPACK_IMPORTED_MODULE_0__.DataTypes.INTEGER,
    allowNull: true
  },
  moneda: {
    type: sequelize__WEBPACK_IMPORTED_MODULE_0__.DataTypes.CHAR(3),
    allowNull: true
  },
  tipo_cambio_mxn: {
    type: sequelize__WEBPACK_IMPORTED_MODULE_0__.DataTypes.DECIMAL(12, 4),
    allowNull: true
  },
  tipo: {
    type: sequelize__WEBPACK_IMPORTED_MODULE_0__.DataTypes.ENUM('material', 'servicio'),
    allowNull: false
  },
  descripcion: {
    type: sequelize__WEBPACK_IMPORTED_MODULE_0__.DataTypes.TEXT,
    allowNull: false
  },
  justificacion: {
    type: sequelize__WEBPACK_IMPORTED_MODULE_0__.DataTypes.TEXT,
    allowNull: false
  },
  fecha_requerida: {
    type: sequelize__WEBPACK_IMPORTED_MODULE_0__.DataTypes.DATEONLY,
    allowNull: true
  },
  estado: {
    type: sequelize__WEBPACK_IMPORTED_MODULE_0__.DataTypes.ENUM('pendiente_revision', 'aprobada', 'rechazada', 'en_cotizacion', 'proveedor_seleccionado', 'orden_generada', 'enviada_proveedor', 'completada'),
    allowNull: false,
    defaultValue: 'pendiente_revision'
  },
  autorizado_por: {
    type: sequelize__WEBPACK_IMPORTED_MODULE_0__.DataTypes.INTEGER,
    allowNull: true
  },
  fecha_autorizacion: {
    type: sequelize__WEBPACK_IMPORTED_MODULE_0__.DataTypes.DATE,
    allowNull: true
  },
  motivo_rechazo: {
    type: sequelize__WEBPACK_IMPORTED_MODULE_0__.DataTypes.TEXT,
    allowNull: true
  },
  created_at: {
    type: sequelize__WEBPACK_IMPORTED_MODULE_0__.DataTypes.DATE,
    allowNull: true,
    defaultValue: sequelize__WEBPACK_IMPORTED_MODULE_0__.DataTypes.NOW
  },
  updated_at: {
    type: sequelize__WEBPACK_IMPORTED_MODULE_0__.DataTypes.DATE,
    allowNull: true,
    defaultValue: sequelize__WEBPACK_IMPORTED_MODULE_0__.DataTypes.NOW
  },
  deleted_at: {
    type: sequelize__WEBPACK_IMPORTED_MODULE_0__.DataTypes.DATE,
    allowNull: true
  },
  created_by: {
    type: sequelize__WEBPACK_IMPORTED_MODULE_0__.DataTypes.INTEGER,
    allowNull: true
  },
  updated_by: {
    type: sequelize__WEBPACK_IMPORTED_MODULE_0__.DataTypes.INTEGER,
    allowNull: true
  },
  deleted_by: {
    type: sequelize__WEBPACK_IMPORTED_MODULE_0__.DataTypes.INTEGER,
    allowNull: true
  }
};
const SolicitudCompra = _db_db_js__WEBPACK_IMPORTED_MODULE_1__/* ["default"] */ .A.define('solicitudes_compra', solicitudesComprasConfig, {
  tableName: 'solicitudes_compra',
  timestamps: true,
  createdAt: 'created_at',
  updatedAt: 'updated_at',
  deletedAt: 'deleted_at',
  paranoid: true,
  freezeTableName: true,
  indexes: [{
    name: 'uq_solicitudes_folio',
    unique: true,
    fields: ['folio']
  }, {
    name: 'idx_solicitudes_empresa_estado',
    fields: ['empresa_id', 'estado']
  }]
});
__webpack_async_result__();
} catch(e) { __webpack_async_result__(e); } });

/***/ },

/***/ 4417
(__webpack_module__, __webpack_exports__, __webpack_require__) {

__webpack_require__.a(__webpack_module__, async (__webpack_handle_async_dependencies__, __webpack_async_result__) => { try {
/* harmony export */ __webpack_require__.d(__webpack_exports__, {
/* harmony export */   G: () => (/* binding */ SolicitudInventario)
/* harmony export */ });
/* harmony import */ var sequelize__WEBPACK_IMPORTED_MODULE_0__ = __webpack_require__(8265);
/* harmony import */ var _db_db_js__WEBPACK_IMPORTED_MODULE_1__ = __webpack_require__(9815);
var __webpack_async_dependencies__ = __webpack_handle_async_dependencies__([_db_db_js__WEBPACK_IMPORTED_MODULE_1__]);
var __webpack_async_dependencies_result__ = (__webpack_async_dependencies__.then ? (await __webpack_async_dependencies__)() : __webpack_async_dependencies__);
_db_db_js__WEBPACK_IMPORTED_MODULE_1__ = __webpack_async_dependencies_result__[0];


const modelConfig = {
  id: {
    type: sequelize__WEBPACK_IMPORTED_MODULE_0__.DataTypes.INTEGER,
    primaryKey: true,
    autoIncrement: true,
    allowNull: false
  },
  folio: {
    type: sequelize__WEBPACK_IMPORTED_MODULE_0__.DataTypes.STRING(30),
    allowNull: false
  },
  empresa_id: {
    type: sequelize__WEBPACK_IMPORTED_MODULE_0__.DataTypes.INTEGER,
    allowNull: false
  },
  tipo: {
    type: sequelize__WEBPACK_IMPORTED_MODULE_0__.DataTypes.ENUM('consumo_interno', 'traspaso'),
    allowNull: false
  },
  almacen_origen_id: {
    type: sequelize__WEBPACK_IMPORTED_MODULE_0__.DataTypes.INTEGER,
    allowNull: false
  },
  almacen_destino_id: {
    type: sequelize__WEBPACK_IMPORTED_MODULE_0__.DataTypes.INTEGER,
    allowNull: true
  },
  centro_costo_id: {
    type: sequelize__WEBPACK_IMPORTED_MODULE_0__.DataTypes.INTEGER,
    allowNull: true
  },
  solicitante_id: {
    type: sequelize__WEBPACK_IMPORTED_MODULE_0__.DataTypes.INTEGER,
    allowNull: false
  },
  fecha_solicitud: {
    type: sequelize__WEBPACK_IMPORTED_MODULE_0__.DataTypes.DATE,
    allowNull: false,
    defaultValue: sequelize__WEBPACK_IMPORTED_MODULE_0__.DataTypes.NOW
  },
  estado: {
    type: sequelize__WEBPACK_IMPORTED_MODULE_0__.DataTypes.ENUM('pendiente_aprobacion', 'aprobada', 'rechazada', 'en_transito', 'completada', 'completada_parcial', 'cancelada'),
    allowNull: false,
    defaultValue: 'pendiente_aprobacion'
  },
  decidido_por: {
    type: sequelize__WEBPACK_IMPORTED_MODULE_0__.DataTypes.INTEGER,
    allowNull: true
  },
  fecha_decision: {
    type: sequelize__WEBPACK_IMPORTED_MODULE_0__.DataTypes.DATE,
    allowNull: true
  },
  motivo_rechazo: {
    type: sequelize__WEBPACK_IMPORTED_MODULE_0__.DataTypes.TEXT,
    allowNull: true
  },
  despachado_por: {
    type: sequelize__WEBPACK_IMPORTED_MODULE_0__.DataTypes.INTEGER,
    allowNull: true
  },
  fecha_despacho: {
    type: sequelize__WEBPACK_IMPORTED_MODULE_0__.DataTypes.DATE,
    allowNull: true
  },
  recibido_por: {
    type: sequelize__WEBPACK_IMPORTED_MODULE_0__.DataTypes.INTEGER,
    allowNull: true
  },
  fecha_recepcion: {
    type: sequelize__WEBPACK_IMPORTED_MODULE_0__.DataTypes.DATE,
    allowNull: true
  },
  motivo_cancelacion: {
    type: sequelize__WEBPACK_IMPORTED_MODULE_0__.DataTypes.TEXT,
    allowNull: true
  },
  comentario: {
    type: sequelize__WEBPACK_IMPORTED_MODULE_0__.DataTypes.TEXT,
    allowNull: true
  },
  created_at: {
    type: sequelize__WEBPACK_IMPORTED_MODULE_0__.DataTypes.DATE,
    allowNull: true,
    defaultValue: sequelize__WEBPACK_IMPORTED_MODULE_0__.DataTypes.NOW
  },
  updated_at: {
    type: sequelize__WEBPACK_IMPORTED_MODULE_0__.DataTypes.DATE,
    allowNull: true,
    defaultValue: sequelize__WEBPACK_IMPORTED_MODULE_0__.DataTypes.NOW
  },
  created_by: {
    type: sequelize__WEBPACK_IMPORTED_MODULE_0__.DataTypes.INTEGER,
    allowNull: false
  },
  updated_by: {
    type: sequelize__WEBPACK_IMPORTED_MODULE_0__.DataTypes.INTEGER,
    allowNull: true
  }
};
const SolicitudInventario = _db_db_js__WEBPACK_IMPORTED_MODULE_1__/* ["default"] */ .A.define('solicitudes_inventario', modelConfig, {
  tableName: 'solicitudes_inventario',
  timestamps: false,
  freezeTableName: true,
  indexes: [{
    name: 'uq_solicitud_inventario_folio',
    unique: true,
    fields: ['empresa_id', 'folio']
  }]
});
__webpack_async_result__();
} catch(e) { __webpack_async_result__(e); } });

/***/ },

/***/ 401
(__webpack_module__, __webpack_exports__, __webpack_require__) {

__webpack_require__.a(__webpack_module__, async (__webpack_handle_async_dependencies__, __webpack_async_result__) => { try {
/* harmony export */ __webpack_require__.d(__webpack_exports__, {
/* harmony export */   p: () => (/* binding */ SolicitudInventarioDetalle)
/* harmony export */ });
/* harmony import */ var sequelize__WEBPACK_IMPORTED_MODULE_0__ = __webpack_require__(8265);
/* harmony import */ var _db_db_js__WEBPACK_IMPORTED_MODULE_1__ = __webpack_require__(9815);
var __webpack_async_dependencies__ = __webpack_handle_async_dependencies__([_db_db_js__WEBPACK_IMPORTED_MODULE_1__]);
var __webpack_async_dependencies_result__ = (__webpack_async_dependencies__.then ? (await __webpack_async_dependencies__)() : __webpack_async_dependencies__);
_db_db_js__WEBPACK_IMPORTED_MODULE_1__ = __webpack_async_dependencies_result__[0];


const modelConfig = {
  id: {
    type: sequelize__WEBPACK_IMPORTED_MODULE_0__.DataTypes.INTEGER,
    primaryKey: true,
    autoIncrement: true,
    allowNull: false
  },
  solicitud_id: {
    type: sequelize__WEBPACK_IMPORTED_MODULE_0__.DataTypes.INTEGER,
    allowNull: false
  },
  producto_id: {
    type: sequelize__WEBPACK_IMPORTED_MODULE_0__.DataTypes.INTEGER,
    allowNull: false
  },
  cantidad_solicitada: {
    type: sequelize__WEBPACK_IMPORTED_MODULE_0__.DataTypes.DECIMAL(14, 2),
    allowNull: false
  },
  descripcion: {
    type: sequelize__WEBPACK_IMPORTED_MODULE_0__.DataTypes.TEXT,
    allowNull: true
  },
  created_at: {
    type: sequelize__WEBPACK_IMPORTED_MODULE_0__.DataTypes.DATE,
    allowNull: true,
    defaultValue: sequelize__WEBPACK_IMPORTED_MODULE_0__.DataTypes.NOW
  },
  updated_at: {
    type: sequelize__WEBPACK_IMPORTED_MODULE_0__.DataTypes.DATE,
    allowNull: true,
    defaultValue: sequelize__WEBPACK_IMPORTED_MODULE_0__.DataTypes.NOW
  }
};
const SolicitudInventarioDetalle = _db_db_js__WEBPACK_IMPORTED_MODULE_1__/* ["default"] */ .A.define('solicitudes_inventario_detalle', modelConfig, {
  tableName: 'solicitudes_inventario_detalle',
  timestamps: false,
  freezeTableName: true
});
__webpack_async_result__();
} catch(e) { __webpack_async_result__(e); } });

/***/ },

/***/ 8499
(__webpack_module__, __webpack_exports__, __webpack_require__) {

__webpack_require__.a(__webpack_module__, async (__webpack_handle_async_dependencies__, __webpack_async_result__) => { try {
/* harmony export */ __webpack_require__.d(__webpack_exports__, {
/* harmony export */   S: () => (/* binding */ Temporada)
/* harmony export */ });
/* harmony import */ var sequelize__WEBPACK_IMPORTED_MODULE_0__ = __webpack_require__(8265);
/* harmony import */ var _db_db_js__WEBPACK_IMPORTED_MODULE_1__ = __webpack_require__(9815);
var __webpack_async_dependencies__ = __webpack_handle_async_dependencies__([_db_db_js__WEBPACK_IMPORTED_MODULE_1__]);
var __webpack_async_dependencies_result__ = (__webpack_async_dependencies__.then ? (await __webpack_async_dependencies__)() : __webpack_async_dependencies__);
_db_db_js__WEBPACK_IMPORTED_MODULE_1__ = __webpack_async_dependencies_result__[0];


const temporadasConfig = {
  id: {
    type: sequelize__WEBPACK_IMPORTED_MODULE_0__.DataTypes.INTEGER,
    primaryKey: true,
    autoIncrement: true
  },
  temporada: {
    type: sequelize__WEBPACK_IMPORTED_MODULE_0__.DataTypes.STRING(20),
    allowNull: false,
    unique: true
  },
  activo: {
    type: sequelize__WEBPACK_IMPORTED_MODULE_0__.DataTypes.BOOLEAN,
    allowNull: true,
    defaultValue: true
  },
  created_at: {
    type: sequelize__WEBPACK_IMPORTED_MODULE_0__.DataTypes.DATE,
    allowNull: true,
    defaultValue: sequelize__WEBPACK_IMPORTED_MODULE_0__.DataTypes.NOW
  },
  updated_at: {
    type: sequelize__WEBPACK_IMPORTED_MODULE_0__.DataTypes.DATE,
    allowNull: true,
    defaultValue: sequelize__WEBPACK_IMPORTED_MODULE_0__.DataTypes.NOW
  }
};
const Temporada = _db_db_js__WEBPACK_IMPORTED_MODULE_1__/* ["default"] */ .A.define('temporadas', temporadasConfig, {
  tableName: 'temporadas',
  timestamps: false,
  freezeTableName: true
});
__webpack_async_result__();
} catch(e) { __webpack_async_result__(e); } });

/***/ },

/***/ 4746
(__webpack_module__, __webpack_exports__, __webpack_require__) {

__webpack_require__.a(__webpack_module__, async (__webpack_handle_async_dependencies__, __webpack_async_result__) => { try {
/* harmony export */ __webpack_require__.d(__webpack_exports__, {
/* harmony export */   Q: () => (/* binding */ UnidadMedida)
/* harmony export */ });
/* harmony import */ var sequelize__WEBPACK_IMPORTED_MODULE_0__ = __webpack_require__(8265);
/* harmony import */ var _db_db_js__WEBPACK_IMPORTED_MODULE_1__ = __webpack_require__(9815);
var __webpack_async_dependencies__ = __webpack_handle_async_dependencies__([_db_db_js__WEBPACK_IMPORTED_MODULE_1__]);
var __webpack_async_dependencies_result__ = (__webpack_async_dependencies__.then ? (await __webpack_async_dependencies__)() : __webpack_async_dependencies__);
_db_db_js__WEBPACK_IMPORTED_MODULE_1__ = __webpack_async_dependencies_result__[0];


const unidadesMedidaConfig = {
  id: {
    type: sequelize__WEBPACK_IMPORTED_MODULE_0__.DataTypes.INTEGER,
    primaryKey: true,
    autoIncrement: true
  },
  codigo: {
    type: sequelize__WEBPACK_IMPORTED_MODULE_0__.DataTypes.STRING(20),
    allowNull: false,
    unique: true
  },
  nombre: {
    type: sequelize__WEBPACK_IMPORTED_MODULE_0__.DataTypes.STRING(100),
    allowNull: false,
    unique: true
  },
  activo: {
    type: sequelize__WEBPACK_IMPORTED_MODULE_0__.DataTypes.BOOLEAN,
    allowNull: true,
    defaultValue: true
  },
  created_at: {
    type: sequelize__WEBPACK_IMPORTED_MODULE_0__.DataTypes.DATE,
    allowNull: true,
    defaultValue: sequelize__WEBPACK_IMPORTED_MODULE_0__.DataTypes.NOW
  },
  updated_at: {
    type: sequelize__WEBPACK_IMPORTED_MODULE_0__.DataTypes.DATE,
    allowNull: true,
    defaultValue: sequelize__WEBPACK_IMPORTED_MODULE_0__.DataTypes.NOW
  }
};
const UnidadMedida = _db_db_js__WEBPACK_IMPORTED_MODULE_1__/* ["default"] */ .A.define('unidades_medida', unidadesMedidaConfig, {
  tableName: 'unidades_medida',
  timestamps: false,
  freezeTableName: true
});
__webpack_async_result__();
} catch(e) { __webpack_async_result__(e); } });

/***/ },

/***/ 9496
(__webpack_module__, __webpack_exports__, __webpack_require__) {

__webpack_require__.a(__webpack_module__, async (__webpack_handle_async_dependencies__, __webpack_async_result__) => { try {
/* harmony export */ __webpack_require__.d(__webpack_exports__, {
/* harmony export */   Q: () => (/* binding */ UsuarioEmpresa)
/* harmony export */ });
/* harmony import */ var sequelize__WEBPACK_IMPORTED_MODULE_0__ = __webpack_require__(8265);
/* harmony import */ var _db_db_js__WEBPACK_IMPORTED_MODULE_1__ = __webpack_require__(9815);
var __webpack_async_dependencies__ = __webpack_handle_async_dependencies__([_db_db_js__WEBPACK_IMPORTED_MODULE_1__]);
var __webpack_async_dependencies_result__ = (__webpack_async_dependencies__.then ? (await __webpack_async_dependencies__)() : __webpack_async_dependencies__);
_db_db_js__WEBPACK_IMPORTED_MODULE_1__ = __webpack_async_dependencies_result__[0];


const usuarioEmpresasConfig = {
  usuario_id: {
    type: sequelize__WEBPACK_IMPORTED_MODULE_0__.DataTypes.INTEGER,
    primaryKey: true,
    allowNull: false
  },
  empresa_id: {
    type: sequelize__WEBPACK_IMPORTED_MODULE_0__.DataTypes.INTEGER,
    primaryKey: true,
    allowNull: false
  }
};
const UsuarioEmpresa = _db_db_js__WEBPACK_IMPORTED_MODULE_1__/* ["default"] */ .A.define('usuario_empresas', usuarioEmpresasConfig, {
  tableName: 'usuario_empresas',
  timestamps: false,
  freezeTableName: true
});
__webpack_async_result__();
} catch(e) { __webpack_async_result__(e); } });

/***/ },

/***/ 516
(__webpack_module__, __webpack_exports__, __webpack_require__) {

__webpack_require__.a(__webpack_module__, async (__webpack_handle_async_dependencies__, __webpack_async_result__) => { try {
/* harmony export */ __webpack_require__.d(__webpack_exports__, {
/* harmony export */   P: () => (/* binding */ Usuario)
/* harmony export */ });
/* harmony import */ var sequelize__WEBPACK_IMPORTED_MODULE_0__ = __webpack_require__(8265);
/* harmony import */ var _db_db_js__WEBPACK_IMPORTED_MODULE_1__ = __webpack_require__(9815);
/* harmony import */ var bcryptjs__WEBPACK_IMPORTED_MODULE_2__ = __webpack_require__(3139);
var __webpack_async_dependencies__ = __webpack_handle_async_dependencies__([_db_db_js__WEBPACK_IMPORTED_MODULE_1__]);
var __webpack_async_dependencies_result__ = (__webpack_async_dependencies__.then ? (await __webpack_async_dependencies__)() : __webpack_async_dependencies__);
_db_db_js__WEBPACK_IMPORTED_MODULE_1__ = __webpack_async_dependencies_result__[0];



const usuarioConfig = {
  id: {
    type: sequelize__WEBPACK_IMPORTED_MODULE_0__.DataTypes.INTEGER,
    primaryKey: true,
    autoIncrement: true
  },
  nombre_completo: {
    type: sequelize__WEBPACK_IMPORTED_MODULE_0__.DataTypes.STRING(150),
    allowNull: false
  },
  correo: {
    type: sequelize__WEBPACK_IMPORTED_MODULE_0__.DataTypes.STRING(150),
    allowNull: true,
    unique: true
  },
  departamento: {
    type: sequelize__WEBPACK_IMPORTED_MODULE_0__.DataTypes.STRING(100),
    allowNull: true
  },
  rol_id: {
    type: sequelize__WEBPACK_IMPORTED_MODULE_0__.DataTypes.INTEGER,
    allowNull: false
  },
  usuario: {
    type: sequelize__WEBPACK_IMPORTED_MODULE_0__.DataTypes.STRING(50),
    allowNull: false,
    unique: true
  },
  password: {
    type: sequelize__WEBPACK_IMPORTED_MODULE_0__.DataTypes.STRING(255),
    allowNull: false
  },
  activo: {
    type: sequelize__WEBPACK_IMPORTED_MODULE_0__.DataTypes.BOOLEAN,
    allowNull: true,
    defaultValue: true
  },
  created_at: {
    type: sequelize__WEBPACK_IMPORTED_MODULE_0__.DataTypes.DATE,
    allowNull: true,
    defaultValue: sequelize__WEBPACK_IMPORTED_MODULE_0__.DataTypes.NOW
  },
  updated_at: {
    type: sequelize__WEBPACK_IMPORTED_MODULE_0__.DataTypes.DATE,
    allowNull: true,
    defaultValue: sequelize__WEBPACK_IMPORTED_MODULE_0__.DataTypes.NOW
  }
};
const Usuario = _db_db_js__WEBPACK_IMPORTED_MODULE_1__/* ["default"] */ .A.define('usuarios', usuarioConfig, {
  tableName: 'usuarios',
  timestamps: false,
  freezeTableName: true,
  hooks: {
    beforeCreate: async usuario => {
      const salt = await bcryptjs__WEBPACK_IMPORTED_MODULE_2__["default"].genSalt(10);
      usuario.password = await bcryptjs__WEBPACK_IMPORTED_MODULE_2__["default"].hash(usuario.password, salt);
    },
    beforeUpdate: async usuario => {
      if (usuario.changed('password')) {
        const salt = await bcryptjs__WEBPACK_IMPORTED_MODULE_2__["default"].genSalt(10);
        usuario.password = await bcryptjs__WEBPACK_IMPORTED_MODULE_2__["default"].hash(usuario.password, salt);
      }
    }
  }
});
__webpack_async_result__();
} catch(e) { __webpack_async_result__(e); } });

/***/ },

/***/ 8940
(__webpack_module__, __webpack_exports__, __webpack_require__) {

__webpack_require__.a(__webpack_module__, async (__webpack_handle_async_dependencies__, __webpack_async_result__) => { try {
/* harmony export */ __webpack_require__.d(__webpack_exports__, {
/* harmony export */   y: () => (/* binding */ almacenesController)
/* harmony export */ });
/* harmony import */ var _services_almacenes_service_js__WEBPACK_IMPORTED_MODULE_0__ = __webpack_require__(1864);
/* harmony import */ var _shared_utils_response_js__WEBPACK_IMPORTED_MODULE_1__ = __webpack_require__(8053);
var __webpack_async_dependencies__ = __webpack_handle_async_dependencies__([_services_almacenes_service_js__WEBPACK_IMPORTED_MODULE_0__]);
var __webpack_async_dependencies_result__ = (__webpack_async_dependencies__.then ? (await __webpack_async_dependencies__)() : __webpack_async_dependencies__);
_services_almacenes_service_js__WEBPACK_IMPORTED_MODULE_0__ = __webpack_async_dependencies_result__[0];


const almacenesController = {
  async opciones(req, res) {
    return (0,_shared_utils_response_js__WEBPACK_IMPORTED_MODULE_1__/* .success */ .kX)(res, await (0,_services_almacenes_service_js__WEBPACK_IMPORTED_MODULE_0__/* .almacenesOpciones */ .uh)(req.currentUser.id, req.query.empresa_id));
  },
  async list(req, res) {
    const {
      rows,
      count,
      page,
      limit
    } = await (0,_services_almacenes_service_js__WEBPACK_IMPORTED_MODULE_0__/* .listAlmacenes */ .Su)(req.query, req.currentUser.id);
    return (0,_shared_utils_response_js__WEBPACK_IMPORTED_MODULE_1__/* .paginated */ .od)(res, rows, count, page, limit);
  },
  async getOne(req, res) {
    return (0,_shared_utils_response_js__WEBPACK_IMPORTED_MODULE_1__/* .success */ .kX)(res, await (0,_services_almacenes_service_js__WEBPACK_IMPORTED_MODULE_0__/* .getAlmacen */ .S3)(req.params.id, req.currentUser.id));
  },
  async create(req, res) {
    return (0,_shared_utils_response_js__WEBPACK_IMPORTED_MODULE_1__/* .created */ .zu)(res, await (0,_services_almacenes_service_js__WEBPACK_IMPORTED_MODULE_0__/* .createAlmacen */ .Ez)(req.body, req.currentUser.id), 'Almacén creado exitosamente');
  },
  async update(req, res) {
    return (0,_shared_utils_response_js__WEBPACK_IMPORTED_MODULE_1__/* .updated */ .C2)(res, await (0,_services_almacenes_service_js__WEBPACK_IMPORTED_MODULE_0__/* .updateAlmacen */ .Nb)(req.params.id, req.body, req.currentUser.id), 'Almacén actualizado correctamente');
  },
  async remove(req, res) {
    await (0,_services_almacenes_service_js__WEBPACK_IMPORTED_MODULE_0__/* .deactivateAlmacen */ .Ug)(req.params.id, req.currentUser.id);
    return (0,_shared_utils_response_js__WEBPACK_IMPORTED_MODULE_1__/* .removed */ .rq)(res, 'Almacén desactivado correctamente');
  }
};
__webpack_async_result__();
} catch(e) { __webpack_async_result__(e); } });

/***/ },

/***/ 6363
(__webpack_module__, __webpack_exports__, __webpack_require__) {

__webpack_require__.a(__webpack_module__, async (__webpack_handle_async_dependencies__, __webpack_async_result__) => { try {
/* harmony export */ __webpack_require__.d(__webpack_exports__, {
/* harmony export */   d: () => (/* binding */ centrosController)
/* harmony export */ });
/* harmony import */ var _services_centros_service_js__WEBPACK_IMPORTED_MODULE_0__ = __webpack_require__(5841);
/* harmony import */ var _shared_utils_response_js__WEBPACK_IMPORTED_MODULE_1__ = __webpack_require__(8053);
var __webpack_async_dependencies__ = __webpack_handle_async_dependencies__([_services_centros_service_js__WEBPACK_IMPORTED_MODULE_0__]);
var __webpack_async_dependencies_result__ = (__webpack_async_dependencies__.then ? (await __webpack_async_dependencies__)() : __webpack_async_dependencies__);
_services_centros_service_js__WEBPACK_IMPORTED_MODULE_0__ = __webpack_async_dependencies_result__[0];


const centrosController = {
  async opciones(req, res) {
    return (0,_shared_utils_response_js__WEBPACK_IMPORTED_MODULE_1__/* .success */ .kX)(res, await (0,_services_centros_service_js__WEBPACK_IMPORTED_MODULE_0__/* .centrosOpciones */ .b0)(req.currentUser.id, req.query.empresa_id));
  },
  async list(req, res) {
    const {
      rows,
      count,
      page,
      limit
    } = await (0,_services_centros_service_js__WEBPACK_IMPORTED_MODULE_0__/* .listCentrosCosto */ .Xv)(req.query, req.currentUser.id);
    return (0,_shared_utils_response_js__WEBPACK_IMPORTED_MODULE_1__/* .paginated */ .od)(res, rows, count, page, limit);
  },
  async getOne(req, res) {
    return (0,_shared_utils_response_js__WEBPACK_IMPORTED_MODULE_1__/* .success */ .kX)(res, await (0,_services_centros_service_js__WEBPACK_IMPORTED_MODULE_0__/* .getCentroCosto */ .cp)(req.params.id, req.currentUser.id));
  },
  async create(req, res) {
    return (0,_shared_utils_response_js__WEBPACK_IMPORTED_MODULE_1__/* .created */ .zu)(res, await (0,_services_centros_service_js__WEBPACK_IMPORTED_MODULE_0__/* .createCentroCosto */ .Cf)(req.body, req.currentUser.id), 'Centro de costo creado exitosamente');
  },
  async update(req, res) {
    return (0,_shared_utils_response_js__WEBPACK_IMPORTED_MODULE_1__/* .updated */ .C2)(res, await (0,_services_centros_service_js__WEBPACK_IMPORTED_MODULE_0__/* .updateCentroCosto */ .Vi)(req.params.id, req.body, req.currentUser.id), 'Centro de costo actualizado correctamente');
  },
  async remove(req, res) {
    await (0,_services_centros_service_js__WEBPACK_IMPORTED_MODULE_0__/* .deactivateCentroCosto */ .ai)(req.params.id, req.currentUser.id);
    return (0,_shared_utils_response_js__WEBPACK_IMPORTED_MODULE_1__/* .removed */ .rq)(res, 'Centro de costo desactivado correctamente');
  }
};
__webpack_async_result__();
} catch(e) { __webpack_async_result__(e); } });

/***/ },

/***/ 9083
(__webpack_module__, __webpack_exports__, __webpack_require__) {

__webpack_require__.a(__webpack_module__, async (__webpack_handle_async_dependencies__, __webpack_async_result__) => { try {
/* harmony export */ __webpack_require__.d(__webpack_exports__, {
/* harmony export */   B: () => (/* binding */ condicionesController)
/* harmony export */ });
/* harmony import */ var _services_condiciones_service_js__WEBPACK_IMPORTED_MODULE_0__ = __webpack_require__(7521);
/* harmony import */ var _shared_utils_response_js__WEBPACK_IMPORTED_MODULE_1__ = __webpack_require__(8053);
var __webpack_async_dependencies__ = __webpack_handle_async_dependencies__([_services_condiciones_service_js__WEBPACK_IMPORTED_MODULE_0__]);
var __webpack_async_dependencies_result__ = (__webpack_async_dependencies__.then ? (await __webpack_async_dependencies__)() : __webpack_async_dependencies__);
_services_condiciones_service_js__WEBPACK_IMPORTED_MODULE_0__ = __webpack_async_dependencies_result__[0];


const condicionesController = {
  async list(req, res) {
    const {
      rows,
      count,
      page,
      limit
    } = await (0,_services_condiciones_service_js__WEBPACK_IMPORTED_MODULE_0__/* .listCondicionesPago */ .E7)(req.query);
    return (0,_shared_utils_response_js__WEBPACK_IMPORTED_MODULE_1__/* .paginated */ .od)(res, rows, count, page, limit);
  },
  async getOne(req, res) {
    return (0,_shared_utils_response_js__WEBPACK_IMPORTED_MODULE_1__/* .success */ .kX)(res, await (0,_services_condiciones_service_js__WEBPACK_IMPORTED_MODULE_0__/* .getCondicionPago */ .iV)(req.params.id));
  },
  async create(req, res) {
    return (0,_shared_utils_response_js__WEBPACK_IMPORTED_MODULE_1__/* .created */ .zu)(res, await (0,_services_condiciones_service_js__WEBPACK_IMPORTED_MODULE_0__/* .createCondicionPago */ .Gq)(req.body), 'Condición de pago creada exitosamente');
  },
  async update(req, res) {
    return (0,_shared_utils_response_js__WEBPACK_IMPORTED_MODULE_1__/* .updated */ .C2)(res, await (0,_services_condiciones_service_js__WEBPACK_IMPORTED_MODULE_0__/* .updateCondicionPago */ .r)(req.params.id, req.body), 'Condición de pago actualizada correctamente');
  },
  async remove(req, res) {
    await (0,_services_condiciones_service_js__WEBPACK_IMPORTED_MODULE_0__/* .deactivateCondicionPago */ .iD)(req.params.id);
    return (0,_shared_utils_response_js__WEBPACK_IMPORTED_MODULE_1__/* .removed */ .rq)(res, 'Condición de pago desactivada correctamente');
  },
  async opciones(_req, res) {
    return (0,_shared_utils_response_js__WEBPACK_IMPORTED_MODULE_1__/* .success */ .kX)(res, await (0,_services_condiciones_service_js__WEBPACK_IMPORTED_MODULE_0__/* .condicionesOpciones */ .H4)());
  }
};
__webpack_async_result__();
} catch(e) { __webpack_async_result__(e); } });

/***/ },

/***/ 9608
(__webpack_module__, __webpack_exports__, __webpack_require__) {

__webpack_require__.a(__webpack_module__, async (__webpack_handle_async_dependencies__, __webpack_async_result__) => { try {
/* harmony export */ __webpack_require__.d(__webpack_exports__, {
/* harmony export */   k: () => (/* binding */ monedasController)
/* harmony export */ });
/* harmony import */ var _services_monedas_service_js__WEBPACK_IMPORTED_MODULE_0__ = __webpack_require__(9336);
/* harmony import */ var _shared_utils_response_js__WEBPACK_IMPORTED_MODULE_1__ = __webpack_require__(8053);
var __webpack_async_dependencies__ = __webpack_handle_async_dependencies__([_services_monedas_service_js__WEBPACK_IMPORTED_MODULE_0__]);
var __webpack_async_dependencies_result__ = (__webpack_async_dependencies__.then ? (await __webpack_async_dependencies__)() : __webpack_async_dependencies__);
_services_monedas_service_js__WEBPACK_IMPORTED_MODULE_0__ = __webpack_async_dependencies_result__[0];


const monedasController = {
  async list(req, res) {
    const {
      rows,
      count,
      page,
      limit
    } = await (0,_services_monedas_service_js__WEBPACK_IMPORTED_MODULE_0__/* .listMonedas */ .Gc)(req.query);
    return (0,_shared_utils_response_js__WEBPACK_IMPORTED_MODULE_1__/* .paginated */ .od)(res, rows, count, page, limit);
  },
  async getOne(req, res) {
    return (0,_shared_utils_response_js__WEBPACK_IMPORTED_MODULE_1__/* .success */ .kX)(res, await (0,_services_monedas_service_js__WEBPACK_IMPORTED_MODULE_0__/* .getMoneda */ .Zk)(req.params.codigo));
  },
  async create(req, res) {
    return (0,_shared_utils_response_js__WEBPACK_IMPORTED_MODULE_1__/* .created */ .zu)(res, await (0,_services_monedas_service_js__WEBPACK_IMPORTED_MODULE_0__/* .createMoneda */ .hZ)(req.body), 'Moneda creada exitosamente');
  },
  async update(req, res) {
    return (0,_shared_utils_response_js__WEBPACK_IMPORTED_MODULE_1__/* .updated */ .C2)(res, await (0,_services_monedas_service_js__WEBPACK_IMPORTED_MODULE_0__/* .updateMoneda */ .iv)(req.params.codigo, req.body), 'Moneda actualizada correctamente');
  },
  async remove(req, res) {
    await (0,_services_monedas_service_js__WEBPACK_IMPORTED_MODULE_0__/* .deactivateMoneda */ .ps)(req.params.codigo);
    return (0,_shared_utils_response_js__WEBPACK_IMPORTED_MODULE_1__/* .removed */ .rq)(res, 'Moneda desactivada correctamente');
  },
  async opciones(_req, res) {
    return (0,_shared_utils_response_js__WEBPACK_IMPORTED_MODULE_1__/* .success */ .kX)(res, await (0,_services_monedas_service_js__WEBPACK_IMPORTED_MODULE_0__/* .monedasOpciones */ .yn)());
  }
};
__webpack_async_result__();
} catch(e) { __webpack_async_result__(e); } });

/***/ },

/***/ 8256
(__webpack_module__, __webpack_exports__, __webpack_require__) {

__webpack_require__.a(__webpack_module__, async (__webpack_handle_async_dependencies__, __webpack_async_result__) => { try {
/* harmony export */ __webpack_require__.d(__webpack_exports__, {
/* harmony export */   A: () => (/* binding */ preciosController)
/* harmony export */ });
/* harmony import */ var _services_precios_service_js__WEBPACK_IMPORTED_MODULE_0__ = __webpack_require__(6544);
/* harmony import */ var _shared_utils_response_js__WEBPACK_IMPORTED_MODULE_1__ = __webpack_require__(8053);
var __webpack_async_dependencies__ = __webpack_handle_async_dependencies__([_services_precios_service_js__WEBPACK_IMPORTED_MODULE_0__]);
var __webpack_async_dependencies_result__ = (__webpack_async_dependencies__.then ? (await __webpack_async_dependencies__)() : __webpack_async_dependencies__);
_services_precios_service_js__WEBPACK_IMPORTED_MODULE_0__ = __webpack_async_dependencies_result__[0];


const preciosController = {
  async listProductos(req, res) {
    return (0,_shared_utils_response_js__WEBPACK_IMPORTED_MODULE_1__/* .success */ .kX)(res, await (0,_services_precios_service_js__WEBPACK_IMPORTED_MODULE_0__/* .listPrecioProductos */ .Wk)(req.params.id, req.currentUser.id));
  },
  async createProducto(req, res) {
    return (0,_shared_utils_response_js__WEBPACK_IMPORTED_MODULE_1__/* .created */ .zu)(res, await (0,_services_precios_service_js__WEBPACK_IMPORTED_MODULE_0__/* .addPrecioProducto */ .C7)(req.params.id, req.body, req.currentUser.id), 'Precio agregado exitosamente');
  },
  async updateProducto(req, res) {
    return (0,_shared_utils_response_js__WEBPACK_IMPORTED_MODULE_1__/* .updated */ .C2)(res, await (0,_services_precios_service_js__WEBPACK_IMPORTED_MODULE_0__/* .updatePrecioProducto */ .YQ)(req.params.id, req.params.productoId, req.body, req.currentUser.id), 'Precio actualizado correctamente');
  },
  async removeProducto(req, res) {
    await (0,_services_precios_service_js__WEBPACK_IMPORTED_MODULE_0__/* .deactivatePrecioProducto */ .RM)(req.params.id, req.params.productoId, req.currentUser.id);
    return (0,_shared_utils_response_js__WEBPACK_IMPORTED_MODULE_1__/* .removed */ .rq)(res, 'Precio desactivado correctamente');
  },
  async listServicios(req, res) {
    return (0,_shared_utils_response_js__WEBPACK_IMPORTED_MODULE_1__/* .success */ .kX)(res, await (0,_services_precios_service_js__WEBPACK_IMPORTED_MODULE_0__/* .listPrecioServicios */ .i_)(req.params.id, req.currentUser.id));
  },
  async createServicio(req, res) {
    return (0,_shared_utils_response_js__WEBPACK_IMPORTED_MODULE_1__/* .created */ .zu)(res, await (0,_services_precios_service_js__WEBPACK_IMPORTED_MODULE_0__/* .addPrecioServicio */ .s4)(req.params.id, req.body, req.currentUser.id), 'Precio agregado exitosamente');
  },
  async updateServicio(req, res) {
    return (0,_shared_utils_response_js__WEBPACK_IMPORTED_MODULE_1__/* .updated */ .C2)(res, await (0,_services_precios_service_js__WEBPACK_IMPORTED_MODULE_0__/* .updatePrecioServicio */ .cq)(req.params.id, req.params.servicioId, req.body, req.currentUser.id), 'Precio actualizado correctamente');
  },
  async removeServicio(req, res) {
    await (0,_services_precios_service_js__WEBPACK_IMPORTED_MODULE_0__/* .deactivatePrecioServicio */ .pY)(req.params.id, req.params.servicioId, req.currentUser.id);
    return (0,_shared_utils_response_js__WEBPACK_IMPORTED_MODULE_1__/* .removed */ .rq)(res, 'Precio desactivado correctamente');
  }
};
__webpack_async_result__();
} catch(e) { __webpack_async_result__(e); } });

/***/ },

/***/ 9878
(__webpack_module__, __webpack_exports__, __webpack_require__) {

__webpack_require__.a(__webpack_module__, async (__webpack_handle_async_dependencies__, __webpack_async_result__) => { try {
/* harmony export */ __webpack_require__.d(__webpack_exports__, {
/* harmony export */   Q: () => (/* binding */ productosController)
/* harmony export */ });
/* harmony import */ var _services_productos_service_js__WEBPACK_IMPORTED_MODULE_0__ = __webpack_require__(7222);
/* harmony import */ var _services_referencias_service_js__WEBPACK_IMPORTED_MODULE_1__ = __webpack_require__(6718);
/* harmony import */ var _shared_utils_response_js__WEBPACK_IMPORTED_MODULE_2__ = __webpack_require__(8053);
var __webpack_async_dependencies__ = __webpack_handle_async_dependencies__([_services_productos_service_js__WEBPACK_IMPORTED_MODULE_0__, _services_referencias_service_js__WEBPACK_IMPORTED_MODULE_1__]);
([_services_productos_service_js__WEBPACK_IMPORTED_MODULE_0__, _services_referencias_service_js__WEBPACK_IMPORTED_MODULE_1__] = __webpack_async_dependencies__.then ? (await __webpack_async_dependencies__)() : __webpack_async_dependencies__);



const productosController = {
  async opciones(req, res) {
    return (0,_shared_utils_response_js__WEBPACK_IMPORTED_MODULE_2__/* .success */ .kX)(res, await (0,_services_referencias_service_js__WEBPACK_IMPORTED_MODULE_1__/* .productosOpciones */ .o)(req.currentUser.id, req.query.empresa_id));
  },
  async list(req, res) {
    const {
      rows,
      count,
      page,
      limit
    } = await (0,_services_productos_service_js__WEBPACK_IMPORTED_MODULE_0__/* .listProductos */ .Kh)(req.query, req.currentUser.id);
    return (0,_shared_utils_response_js__WEBPACK_IMPORTED_MODULE_2__/* .paginated */ .od)(res, rows, count, page, limit);
  },
  async getOne(req, res) {
    return (0,_shared_utils_response_js__WEBPACK_IMPORTED_MODULE_2__/* .success */ .kX)(res, await (0,_services_productos_service_js__WEBPACK_IMPORTED_MODULE_0__/* .getProducto */ .ry)(req.params.id, req.currentUser.id));
  },
  async create(req, res) {
    return (0,_shared_utils_response_js__WEBPACK_IMPORTED_MODULE_2__/* .created */ .zu)(res, await (0,_services_productos_service_js__WEBPACK_IMPORTED_MODULE_0__/* .createProducto */ .Lf)(req.body, req.currentUser.id), 'Producto creado exitosamente');
  },
  async update(req, res) {
    return (0,_shared_utils_response_js__WEBPACK_IMPORTED_MODULE_2__/* .updated */ .C2)(res, await (0,_services_productos_service_js__WEBPACK_IMPORTED_MODULE_0__/* .updateProducto */ .sJ)(req.params.id, req.body, req.currentUser.id), 'Producto actualizado correctamente');
  },
  async remove(req, res) {
    await (0,_services_productos_service_js__WEBPACK_IMPORTED_MODULE_0__/* .deactivateProducto */ .t$)(req.params.id, req.currentUser.id);
    return (0,_shared_utils_response_js__WEBPACK_IMPORTED_MODULE_2__/* .removed */ .rq)(res, 'Producto desactivado correctamente');
  }
};
__webpack_async_result__();
} catch(e) { __webpack_async_result__(e); } });

/***/ },

/***/ 8507
(__webpack_module__, __webpack_exports__, __webpack_require__) {

__webpack_require__.a(__webpack_module__, async (__webpack_handle_async_dependencies__, __webpack_async_result__) => { try {
/* harmony export */ __webpack_require__.d(__webpack_exports__, {
/* harmony export */   b: () => (/* binding */ proveedoresController)
/* harmony export */ });
/* harmony import */ var _services_proveedores_service_js__WEBPACK_IMPORTED_MODULE_0__ = __webpack_require__(6585);
/* harmony import */ var _shared_utils_response_js__WEBPACK_IMPORTED_MODULE_1__ = __webpack_require__(8053);
/* harmony import */ var _compras_services_adjuntos_service_js__WEBPACK_IMPORTED_MODULE_2__ = __webpack_require__(8180);
/* harmony import */ var _shared_utils_CustomError_js__WEBPACK_IMPORTED_MODULE_3__ = __webpack_require__(4835);
var __webpack_async_dependencies__ = __webpack_handle_async_dependencies__([_services_proveedores_service_js__WEBPACK_IMPORTED_MODULE_0__, _compras_services_adjuntos_service_js__WEBPACK_IMPORTED_MODULE_2__]);
([_services_proveedores_service_js__WEBPACK_IMPORTED_MODULE_0__, _compras_services_adjuntos_service_js__WEBPACK_IMPORTED_MODULE_2__] = __webpack_async_dependencies__.then ? (await __webpack_async_dependencies__)() : __webpack_async_dependencies__);




const proveedoresController = {
  async opciones(_req, res) {
    return (0,_shared_utils_response_js__WEBPACK_IMPORTED_MODULE_1__/* .success */ .kX)(res, await (0,_services_proveedores_service_js__WEBPACK_IMPORTED_MODULE_0__/* .proveedoresOpciones */ .Fr)());
  },
  async list(req, res) {
    const {
      rows,
      count,
      page,
      limit
    } = await (0,_services_proveedores_service_js__WEBPACK_IMPORTED_MODULE_0__/* .listProveedores */ .XR)(req.query);
    return (0,_shared_utils_response_js__WEBPACK_IMPORTED_MODULE_1__/* .paginated */ .od)(res, rows, count, page, limit);
  },
  async getOne(req, res) {
    return (0,_shared_utils_response_js__WEBPACK_IMPORTED_MODULE_1__/* .success */ .kX)(res, await (0,_services_proveedores_service_js__WEBPACK_IMPORTED_MODULE_0__/* .getProveedor */ .je)(req.params.id));
  },
  async create(req, res) {
    return (0,_shared_utils_response_js__WEBPACK_IMPORTED_MODULE_1__/* .created */ .zu)(res, await (0,_services_proveedores_service_js__WEBPACK_IMPORTED_MODULE_0__/* .createProveedor */ .V_)(req.body, req.currentUser.id), 'Proveedor creado exitosamente');
  },
  async update(req, res) {
    return (0,_shared_utils_response_js__WEBPACK_IMPORTED_MODULE_1__/* .updated */ .C2)(res, await (0,_services_proveedores_service_js__WEBPACK_IMPORTED_MODULE_0__/* .updateProveedor */ .WL)(req.params.id, req.body, req.currentUser.id), 'Proveedor actualizado correctamente');
  },
  async subirAnexo(req, res) {
    const crudo = req.files?.archivo;
    const archivo = Array.isArray(crudo) ? crudo[0] : crudo;
    if (!archivo) throw new _shared_utils_CustomError_js__WEBPACK_IMPORTED_MODULE_3__/* .ValidationError */ .yI('Debe enviar un archivo');
    return (0,_shared_utils_response_js__WEBPACK_IMPORTED_MODULE_1__/* .updated */ .C2)(res, await (0,_services_proveedores_service_js__WEBPACK_IMPORTED_MODULE_0__/* .subirAnexoProveedor */ .Pt)(req.params.id, archivo, req.currentUser.id), 'Anexo registrado');
  },
  async descargarAnexo(req, res) {
    return (0,_compras_services_adjuntos_service_js__WEBPACK_IMPORTED_MODULE_2__/* .enviarDescarga */ .q)(res, await (0,_services_proveedores_service_js__WEBPACK_IMPORTED_MODULE_0__/* .obtenerAnexoProveedor */ .Rv)(req.params.id));
  },
  async eliminarAnexo(req, res) {
    return (0,_shared_utils_response_js__WEBPACK_IMPORTED_MODULE_1__/* .updated */ .C2)(res, await (0,_services_proveedores_service_js__WEBPACK_IMPORTED_MODULE_0__/* .eliminarAnexoProveedor */ .TJ)(req.params.id, req.currentUser.id), 'Anexo eliminado');
  },
  async remove(req, res) {
    await (0,_services_proveedores_service_js__WEBPACK_IMPORTED_MODULE_0__/* .deactivateProveedor */ .Zh)(req.params.id, req.currentUser.id);
    return (0,_shared_utils_response_js__WEBPACK_IMPORTED_MODULE_1__/* .removed */ .rq)(res, 'Proveedor desactivado correctamente');
  }
};
__webpack_async_result__();
} catch(e) { __webpack_async_result__(e); } });

/***/ },

/***/ 4366
(__webpack_module__, __webpack_exports__, __webpack_require__) {

__webpack_require__.a(__webpack_module__, async (__webpack_handle_async_dependencies__, __webpack_async_result__) => { try {
/* harmony export */ __webpack_require__.d(__webpack_exports__, {
/* harmony export */   e: () => (/* binding */ serviciosController)
/* harmony export */ });
/* harmony import */ var _services_servicios_service_js__WEBPACK_IMPORTED_MODULE_0__ = __webpack_require__(6198);
/* harmony import */ var _services_referencias_service_js__WEBPACK_IMPORTED_MODULE_1__ = __webpack_require__(6718);
/* harmony import */ var _shared_utils_response_js__WEBPACK_IMPORTED_MODULE_2__ = __webpack_require__(8053);
var __webpack_async_dependencies__ = __webpack_handle_async_dependencies__([_services_servicios_service_js__WEBPACK_IMPORTED_MODULE_0__, _services_referencias_service_js__WEBPACK_IMPORTED_MODULE_1__]);
([_services_servicios_service_js__WEBPACK_IMPORTED_MODULE_0__, _services_referencias_service_js__WEBPACK_IMPORTED_MODULE_1__] = __webpack_async_dependencies__.then ? (await __webpack_async_dependencies__)() : __webpack_async_dependencies__);



const serviciosController = {
  async opciones(req, res) {
    return (0,_shared_utils_response_js__WEBPACK_IMPORTED_MODULE_2__/* .success */ .kX)(res, await (0,_services_referencias_service_js__WEBPACK_IMPORTED_MODULE_1__/* .serviciosOpciones */ .s)(req.currentUser.id, req.query.empresa_id));
  },
  async list(req, res) {
    const {
      rows,
      count,
      page,
      limit
    } = await (0,_services_servicios_service_js__WEBPACK_IMPORTED_MODULE_0__/* .listServicios */ .Kf)(req.query, req.currentUser.id);
    return (0,_shared_utils_response_js__WEBPACK_IMPORTED_MODULE_2__/* .paginated */ .od)(res, rows, count, page, limit);
  },
  async getOne(req, res) {
    return (0,_shared_utils_response_js__WEBPACK_IMPORTED_MODULE_2__/* .success */ .kX)(res, await (0,_services_servicios_service_js__WEBPACK_IMPORTED_MODULE_0__/* .getServicio */ .t9)(req.params.id, req.currentUser.id));
  },
  async create(req, res) {
    return (0,_shared_utils_response_js__WEBPACK_IMPORTED_MODULE_2__/* .created */ .zu)(res, await (0,_services_servicios_service_js__WEBPACK_IMPORTED_MODULE_0__/* .createServicio */ .ds)(req.body, req.currentUser.id), 'Servicio creado exitosamente');
  },
  async update(req, res) {
    return (0,_shared_utils_response_js__WEBPACK_IMPORTED_MODULE_2__/* .updated */ .C2)(res, await (0,_services_servicios_service_js__WEBPACK_IMPORTED_MODULE_0__/* .updateServicio */ .K0)(req.params.id, req.body, req.currentUser.id), 'Servicio actualizado correctamente');
  },
  async remove(req, res) {
    await (0,_services_servicios_service_js__WEBPACK_IMPORTED_MODULE_0__/* .deactivateServicio */ .Hc)(req.params.id, req.currentUser.id);
    return (0,_shared_utils_response_js__WEBPACK_IMPORTED_MODULE_2__/* .removed */ .rq)(res, 'Servicio desactivado correctamente');
  }
};
__webpack_async_result__();
} catch(e) { __webpack_async_result__(e); } });

/***/ },

/***/ 5983
(__webpack_module__, __webpack_exports__, __webpack_require__) {

__webpack_require__.a(__webpack_module__, async (__webpack_handle_async_dependencies__, __webpack_async_result__) => { try {
/* harmony export */ __webpack_require__.d(__webpack_exports__, {
/* harmony export */   f: () => (/* binding */ temporadasController)
/* harmony export */ });
/* harmony import */ var _services_temporadas_service_js__WEBPACK_IMPORTED_MODULE_0__ = __webpack_require__(3411);
/* harmony import */ var _shared_utils_response_js__WEBPACK_IMPORTED_MODULE_1__ = __webpack_require__(8053);
var __webpack_async_dependencies__ = __webpack_handle_async_dependencies__([_services_temporadas_service_js__WEBPACK_IMPORTED_MODULE_0__]);
var __webpack_async_dependencies_result__ = (__webpack_async_dependencies__.then ? (await __webpack_async_dependencies__)() : __webpack_async_dependencies__);
_services_temporadas_service_js__WEBPACK_IMPORTED_MODULE_0__ = __webpack_async_dependencies_result__[0];


const temporadasController = {
  async list(req, res) {
    const {
      rows,
      count,
      page,
      limit
    } = await (0,_services_temporadas_service_js__WEBPACK_IMPORTED_MODULE_0__/* .listTemporadas */ .x3)(req.query);
    return (0,_shared_utils_response_js__WEBPACK_IMPORTED_MODULE_1__/* .paginated */ .od)(res, rows, count, page, limit);
  },
  async getOne(req, res) {
    return (0,_shared_utils_response_js__WEBPACK_IMPORTED_MODULE_1__/* .success */ .kX)(res, await (0,_services_temporadas_service_js__WEBPACK_IMPORTED_MODULE_0__/* .getTemporada */ .AJ)(req.params.id));
  },
  async create(req, res) {
    return (0,_shared_utils_response_js__WEBPACK_IMPORTED_MODULE_1__/* .created */ .zu)(res, await (0,_services_temporadas_service_js__WEBPACK_IMPORTED_MODULE_0__/* .createTemporada */ .Eg)(req.body), 'Temporada creada exitosamente');
  },
  async update(req, res) {
    return (0,_shared_utils_response_js__WEBPACK_IMPORTED_MODULE_1__/* .updated */ .C2)(res, await (0,_services_temporadas_service_js__WEBPACK_IMPORTED_MODULE_0__/* .updateTemporada */ .lm)(req.params.id, req.body), 'Temporada actualizada correctamente');
  },
  async remove(req, res) {
    await (0,_services_temporadas_service_js__WEBPACK_IMPORTED_MODULE_0__/* .deactivateTemporada */ .eI)(req.params.id);
    return (0,_shared_utils_response_js__WEBPACK_IMPORTED_MODULE_1__/* .removed */ .rq)(res, 'Temporada desactivada correctamente');
  },
  async opciones(_req, res) {
    return (0,_shared_utils_response_js__WEBPACK_IMPORTED_MODULE_1__/* .success */ .kX)(res, await (0,_services_temporadas_service_js__WEBPACK_IMPORTED_MODULE_0__/* .temporadasOpciones */ .BA)());
  }
};
__webpack_async_result__();
} catch(e) { __webpack_async_result__(e); } });

/***/ },

/***/ 8084
(__webpack_module__, __webpack_exports__, __webpack_require__) {

__webpack_require__.a(__webpack_module__, async (__webpack_handle_async_dependencies__, __webpack_async_result__) => { try {
/* harmony export */ __webpack_require__.d(__webpack_exports__, {
/* harmony export */   i: () => (/* binding */ unidadesController)
/* harmony export */ });
/* harmony import */ var _services_unidades_service_js__WEBPACK_IMPORTED_MODULE_0__ = __webpack_require__(9346);
/* harmony import */ var _shared_utils_response_js__WEBPACK_IMPORTED_MODULE_1__ = __webpack_require__(8053);
var __webpack_async_dependencies__ = __webpack_handle_async_dependencies__([_services_unidades_service_js__WEBPACK_IMPORTED_MODULE_0__]);
var __webpack_async_dependencies_result__ = (__webpack_async_dependencies__.then ? (await __webpack_async_dependencies__)() : __webpack_async_dependencies__);
_services_unidades_service_js__WEBPACK_IMPORTED_MODULE_0__ = __webpack_async_dependencies_result__[0];


const unidadesController = {
  async list(req, res) {
    const {
      rows,
      count,
      page,
      limit
    } = await (0,_services_unidades_service_js__WEBPACK_IMPORTED_MODULE_0__/* .listUnidadesMedida */ .Qx)(req.query);
    return (0,_shared_utils_response_js__WEBPACK_IMPORTED_MODULE_1__/* .paginated */ .od)(res, rows, count, page, limit);
  },
  async getOne(req, res) {
    return (0,_shared_utils_response_js__WEBPACK_IMPORTED_MODULE_1__/* .success */ .kX)(res, await (0,_services_unidades_service_js__WEBPACK_IMPORTED_MODULE_0__/* .getUnidadMedida */ .S5)(req.params.id));
  },
  async create(req, res) {
    return (0,_shared_utils_response_js__WEBPACK_IMPORTED_MODULE_1__/* .created */ .zu)(res, await (0,_services_unidades_service_js__WEBPACK_IMPORTED_MODULE_0__/* .createUnidadMedida */ .OS)(req.body), 'Unidad de medida creada exitosamente');
  },
  async update(req, res) {
    return (0,_shared_utils_response_js__WEBPACK_IMPORTED_MODULE_1__/* .updated */ .C2)(res, await (0,_services_unidades_service_js__WEBPACK_IMPORTED_MODULE_0__/* .updateUnidadMedida */ .$9)(req.params.id, req.body), 'Unidad de medida actualizada correctamente');
  },
  async remove(req, res) {
    await (0,_services_unidades_service_js__WEBPACK_IMPORTED_MODULE_0__/* .deactivateUnidadMedida */ .GP)(req.params.id);
    return (0,_shared_utils_response_js__WEBPACK_IMPORTED_MODULE_1__/* .removed */ .rq)(res, 'Unidad de medida desactivada correctamente');
  },
  async opciones(_req, res) {
    return (0,_shared_utils_response_js__WEBPACK_IMPORTED_MODULE_1__/* .success */ .kX)(res, await (0,_services_unidades_service_js__WEBPACK_IMPORTED_MODULE_0__/* .unidadesOpciones */ .k1)());
  }
};
__webpack_async_result__();
} catch(e) { __webpack_async_result__(e); } });

/***/ },

/***/ 2391
(__webpack_module__, __webpack_exports__, __webpack_require__) {

__webpack_require__.a(__webpack_module__, async (__webpack_handle_async_dependencies__, __webpack_async_result__) => { try {
/* harmony export */ __webpack_require__.d(__webpack_exports__, {
/* harmony export */   r: () => (/* binding */ almacenesRouter)
/* harmony export */ });
/* harmony import */ var express__WEBPACK_IMPORTED_MODULE_0__ = __webpack_require__(2674);
/* harmony import */ var _controllers_almacenes_controller_js__WEBPACK_IMPORTED_MODULE_1__ = __webpack_require__(8940);
/* harmony import */ var _shared_middleware_authMiddleware_js__WEBPACK_IMPORTED_MODULE_2__ = __webpack_require__(869);
/* harmony import */ var _shared_middleware_loadActiveUser_js__WEBPACK_IMPORTED_MODULE_3__ = __webpack_require__(4046);
/* harmony import */ var _shared_middleware_requirePermission_js__WEBPACK_IMPORTED_MODULE_4__ = __webpack_require__(5387);
/* harmony import */ var _shared_middleware_requireAnyPermission_js__WEBPACK_IMPORTED_MODULE_5__ = __webpack_require__(5339);
/* harmony import */ var _shared_middleware_validateSchema_js__WEBPACK_IMPORTED_MODULE_6__ = __webpack_require__(8926);
/* harmony import */ var _validation_catalog_schema_js__WEBPACK_IMPORTED_MODULE_7__ = __webpack_require__(833);
var __webpack_async_dependencies__ = __webpack_handle_async_dependencies__([_controllers_almacenes_controller_js__WEBPACK_IMPORTED_MODULE_1__, _shared_middleware_loadActiveUser_js__WEBPACK_IMPORTED_MODULE_3__, _shared_middleware_requirePermission_js__WEBPACK_IMPORTED_MODULE_4__, _shared_middleware_requireAnyPermission_js__WEBPACK_IMPORTED_MODULE_5__]);
([_controllers_almacenes_controller_js__WEBPACK_IMPORTED_MODULE_1__, _shared_middleware_loadActiveUser_js__WEBPACK_IMPORTED_MODULE_3__, _shared_middleware_requirePermission_js__WEBPACK_IMPORTED_MODULE_4__, _shared_middleware_requireAnyPermission_js__WEBPACK_IMPORTED_MODULE_5__] = __webpack_async_dependencies__.then ? (await __webpack_async_dependencies__)() : __webpack_async_dependencies__);








const almacenesRouter = (0,express__WEBPACK_IMPORTED_MODULE_0__.Router)();
almacenesRouter.use(_shared_middleware_authMiddleware_js__WEBPACK_IMPORTED_MODULE_2__/* .authenticate */ .Q, _shared_middleware_loadActiveUser_js__WEBPACK_IMPORTED_MODULE_3__/* .loadActiveUser */ .o);
almacenesRouter.get('/opciones', (0,_shared_middleware_requireAnyPermission_js__WEBPACK_IMPORTED_MODULE_5__/* .requireAnyPermission */ .H)(['almacenes:gestionar', 'inventario:gestionar', 'recepciones:gestionar']), _controllers_almacenes_controller_js__WEBPACK_IMPORTED_MODULE_1__/* .almacenesController */ .y.opciones);
almacenesRouter.get('/', (0,_shared_middleware_requirePermission_js__WEBPACK_IMPORTED_MODULE_4__/* .requirePermission */ .P)('almacenes:gestionar'), _controllers_almacenes_controller_js__WEBPACK_IMPORTED_MODULE_1__/* .almacenesController */ .y.list);
almacenesRouter.get('/:id', (0,_shared_middleware_requirePermission_js__WEBPACK_IMPORTED_MODULE_4__/* .requirePermission */ .P)('almacenes:gestionar'), _controllers_almacenes_controller_js__WEBPACK_IMPORTED_MODULE_1__/* .almacenesController */ .y.getOne);
almacenesRouter.post('/', (0,_shared_middleware_requirePermission_js__WEBPACK_IMPORTED_MODULE_4__/* .requirePermission */ .P)('almacenes:gestionar'), (0,_shared_middleware_validateSchema_js__WEBPACK_IMPORTED_MODULE_6__/* .validateSchema */ .i)(_validation_catalog_schema_js__WEBPACK_IMPORTED_MODULE_7__/* .createAlmacenSchema */ .f), _controllers_almacenes_controller_js__WEBPACK_IMPORTED_MODULE_1__/* .almacenesController */ .y.create);
almacenesRouter.patch('/:id', (0,_shared_middleware_requirePermission_js__WEBPACK_IMPORTED_MODULE_4__/* .requirePermission */ .P)('almacenes:gestionar'), (0,_shared_middleware_validateSchema_js__WEBPACK_IMPORTED_MODULE_6__/* .validateSchema */ .i)(_validation_catalog_schema_js__WEBPACK_IMPORTED_MODULE_7__/* .updateAlmacenSchema */ ._Q), _controllers_almacenes_controller_js__WEBPACK_IMPORTED_MODULE_1__/* .almacenesController */ .y.update);
almacenesRouter.delete('/:id', (0,_shared_middleware_requirePermission_js__WEBPACK_IMPORTED_MODULE_4__/* .requirePermission */ .P)('almacenes:gestionar'), _controllers_almacenes_controller_js__WEBPACK_IMPORTED_MODULE_1__/* .almacenesController */ .y.remove);
__webpack_async_result__();
} catch(e) { __webpack_async_result__(e); } });

/***/ },

/***/ 7652
(__webpack_module__, __webpack_exports__, __webpack_require__) {

__webpack_require__.a(__webpack_module__, async (__webpack_handle_async_dependencies__, __webpack_async_result__) => { try {
/* harmony export */ __webpack_require__.d(__webpack_exports__, {
/* harmony export */   O: () => (/* binding */ centrosRouter)
/* harmony export */ });
/* harmony import */ var express__WEBPACK_IMPORTED_MODULE_0__ = __webpack_require__(2674);
/* harmony import */ var _controllers_centros_controller_js__WEBPACK_IMPORTED_MODULE_1__ = __webpack_require__(6363);
/* harmony import */ var _shared_middleware_authMiddleware_js__WEBPACK_IMPORTED_MODULE_2__ = __webpack_require__(869);
/* harmony import */ var _shared_middleware_loadActiveUser_js__WEBPACK_IMPORTED_MODULE_3__ = __webpack_require__(4046);
/* harmony import */ var _shared_middleware_requirePermission_js__WEBPACK_IMPORTED_MODULE_4__ = __webpack_require__(5387);
/* harmony import */ var _shared_middleware_requireAnyPermission_js__WEBPACK_IMPORTED_MODULE_5__ = __webpack_require__(5339);
/* harmony import */ var _shared_middleware_validateSchema_js__WEBPACK_IMPORTED_MODULE_6__ = __webpack_require__(8926);
/* harmony import */ var _validation_catalog_schema_js__WEBPACK_IMPORTED_MODULE_7__ = __webpack_require__(833);
var __webpack_async_dependencies__ = __webpack_handle_async_dependencies__([_controllers_centros_controller_js__WEBPACK_IMPORTED_MODULE_1__, _shared_middleware_loadActiveUser_js__WEBPACK_IMPORTED_MODULE_3__, _shared_middleware_requirePermission_js__WEBPACK_IMPORTED_MODULE_4__, _shared_middleware_requireAnyPermission_js__WEBPACK_IMPORTED_MODULE_5__]);
([_controllers_centros_controller_js__WEBPACK_IMPORTED_MODULE_1__, _shared_middleware_loadActiveUser_js__WEBPACK_IMPORTED_MODULE_3__, _shared_middleware_requirePermission_js__WEBPACK_IMPORTED_MODULE_4__, _shared_middleware_requireAnyPermission_js__WEBPACK_IMPORTED_MODULE_5__] = __webpack_async_dependencies__.then ? (await __webpack_async_dependencies__)() : __webpack_async_dependencies__);








const centrosRouter = (0,express__WEBPACK_IMPORTED_MODULE_0__.Router)();
centrosRouter.use(_shared_middleware_authMiddleware_js__WEBPACK_IMPORTED_MODULE_2__/* .authenticate */ .Q, _shared_middleware_loadActiveUser_js__WEBPACK_IMPORTED_MODULE_3__/* .loadActiveUser */ .o);
centrosRouter.get('/opciones', (0,_shared_middleware_requireAnyPermission_js__WEBPACK_IMPORTED_MODULE_5__/* .requireAnyPermission */ .H)(['solicitudes:gestionar', 'centros_costos:gestionar', 'presupuestos:gestionar', 'inventario:gestionar']), _controllers_centros_controller_js__WEBPACK_IMPORTED_MODULE_1__/* .centrosController */ .d.opciones);
centrosRouter.get('/', (0,_shared_middleware_requirePermission_js__WEBPACK_IMPORTED_MODULE_4__/* .requirePermission */ .P)('centros_costos:gestionar'), _controllers_centros_controller_js__WEBPACK_IMPORTED_MODULE_1__/* .centrosController */ .d.list);
centrosRouter.get('/:id', (0,_shared_middleware_requirePermission_js__WEBPACK_IMPORTED_MODULE_4__/* .requirePermission */ .P)('centros_costos:gestionar'), _controllers_centros_controller_js__WEBPACK_IMPORTED_MODULE_1__/* .centrosController */ .d.getOne);
centrosRouter.post('/', (0,_shared_middleware_requirePermission_js__WEBPACK_IMPORTED_MODULE_4__/* .requirePermission */ .P)('centros_costos:gestionar'), (0,_shared_middleware_validateSchema_js__WEBPACK_IMPORTED_MODULE_6__/* .validateSchema */ .i)(_validation_catalog_schema_js__WEBPACK_IMPORTED_MODULE_7__/* .createCentroCostoSchema */ .Pd), _controllers_centros_controller_js__WEBPACK_IMPORTED_MODULE_1__/* .centrosController */ .d.create);
centrosRouter.patch('/:id', (0,_shared_middleware_requirePermission_js__WEBPACK_IMPORTED_MODULE_4__/* .requirePermission */ .P)('centros_costos:gestionar'), (0,_shared_middleware_validateSchema_js__WEBPACK_IMPORTED_MODULE_6__/* .validateSchema */ .i)(_validation_catalog_schema_js__WEBPACK_IMPORTED_MODULE_7__/* .updateCentroCostoSchema */ .Cz), _controllers_centros_controller_js__WEBPACK_IMPORTED_MODULE_1__/* .centrosController */ .d.update);
centrosRouter.delete('/:id', (0,_shared_middleware_requirePermission_js__WEBPACK_IMPORTED_MODULE_4__/* .requirePermission */ .P)('centros_costos:gestionar'), _controllers_centros_controller_js__WEBPACK_IMPORTED_MODULE_1__/* .centrosController */ .d.remove);
__webpack_async_result__();
} catch(e) { __webpack_async_result__(e); } });

/***/ },

/***/ 7628
(__webpack_module__, __webpack_exports__, __webpack_require__) {

__webpack_require__.a(__webpack_module__, async (__webpack_handle_async_dependencies__, __webpack_async_result__) => { try {
/* harmony export */ __webpack_require__.d(__webpack_exports__, {
/* harmony export */   U: () => (/* binding */ condicionesRouter)
/* harmony export */ });
/* harmony import */ var express__WEBPACK_IMPORTED_MODULE_0__ = __webpack_require__(2674);
/* harmony import */ var _controllers_condiciones_controller_js__WEBPACK_IMPORTED_MODULE_1__ = __webpack_require__(9083);
/* harmony import */ var _shared_middleware_authMiddleware_js__WEBPACK_IMPORTED_MODULE_2__ = __webpack_require__(869);
/* harmony import */ var _shared_middleware_loadActiveUser_js__WEBPACK_IMPORTED_MODULE_3__ = __webpack_require__(4046);
/* harmony import */ var _shared_middleware_requirePermission_js__WEBPACK_IMPORTED_MODULE_4__ = __webpack_require__(5387);
/* harmony import */ var _shared_middleware_requireAnyPermission_js__WEBPACK_IMPORTED_MODULE_5__ = __webpack_require__(5339);
/* harmony import */ var _shared_middleware_validateSchema_js__WEBPACK_IMPORTED_MODULE_6__ = __webpack_require__(8926);
/* harmony import */ var _validation_catalog_schema_js__WEBPACK_IMPORTED_MODULE_7__ = __webpack_require__(833);
var __webpack_async_dependencies__ = __webpack_handle_async_dependencies__([_controllers_condiciones_controller_js__WEBPACK_IMPORTED_MODULE_1__, _shared_middleware_loadActiveUser_js__WEBPACK_IMPORTED_MODULE_3__, _shared_middleware_requirePermission_js__WEBPACK_IMPORTED_MODULE_4__, _shared_middleware_requireAnyPermission_js__WEBPACK_IMPORTED_MODULE_5__]);
([_controllers_condiciones_controller_js__WEBPACK_IMPORTED_MODULE_1__, _shared_middleware_loadActiveUser_js__WEBPACK_IMPORTED_MODULE_3__, _shared_middleware_requirePermission_js__WEBPACK_IMPORTED_MODULE_4__, _shared_middleware_requireAnyPermission_js__WEBPACK_IMPORTED_MODULE_5__] = __webpack_async_dependencies__.then ? (await __webpack_async_dependencies__)() : __webpack_async_dependencies__);








const condicionesRouter = (0,express__WEBPACK_IMPORTED_MODULE_0__.Router)();
condicionesRouter.use(_shared_middleware_authMiddleware_js__WEBPACK_IMPORTED_MODULE_2__/* .authenticate */ .Q, _shared_middleware_loadActiveUser_js__WEBPACK_IMPORTED_MODULE_3__/* .loadActiveUser */ .o);
condicionesRouter.get('/opciones', (0,_shared_middleware_requireAnyPermission_js__WEBPACK_IMPORTED_MODULE_5__/* .requireAnyPermission */ .H)(['proveedores:gestionar', 'cotizaciones:gestionar', 'solicitudes:gestionar']), _controllers_condiciones_controller_js__WEBPACK_IMPORTED_MODULE_1__/* .condicionesController */ .B.opciones);
condicionesRouter.get('/', (0,_shared_middleware_requirePermission_js__WEBPACK_IMPORTED_MODULE_4__/* .requirePermission */ .P)('condiciones_pago:gestionar'), _controllers_condiciones_controller_js__WEBPACK_IMPORTED_MODULE_1__/* .condicionesController */ .B.list);
condicionesRouter.get('/:id', (0,_shared_middleware_requirePermission_js__WEBPACK_IMPORTED_MODULE_4__/* .requirePermission */ .P)('condiciones_pago:gestionar'), _controllers_condiciones_controller_js__WEBPACK_IMPORTED_MODULE_1__/* .condicionesController */ .B.getOne);
condicionesRouter.post('/', (0,_shared_middleware_requirePermission_js__WEBPACK_IMPORTED_MODULE_4__/* .requirePermission */ .P)('condiciones_pago:gestionar'), (0,_shared_middleware_validateSchema_js__WEBPACK_IMPORTED_MODULE_6__/* .validateSchema */ .i)(_validation_catalog_schema_js__WEBPACK_IMPORTED_MODULE_7__/* .createCondicionPagoSchema */ .Pe), _controllers_condiciones_controller_js__WEBPACK_IMPORTED_MODULE_1__/* .condicionesController */ .B.create);
condicionesRouter.patch('/:id', (0,_shared_middleware_requirePermission_js__WEBPACK_IMPORTED_MODULE_4__/* .requirePermission */ .P)('condiciones_pago:gestionar'), (0,_shared_middleware_validateSchema_js__WEBPACK_IMPORTED_MODULE_6__/* .validateSchema */ .i)(_validation_catalog_schema_js__WEBPACK_IMPORTED_MODULE_7__/* .updateCondicionPagoSchema */ .e4), _controllers_condiciones_controller_js__WEBPACK_IMPORTED_MODULE_1__/* .condicionesController */ .B.update);
condicionesRouter.delete('/:id', (0,_shared_middleware_requirePermission_js__WEBPACK_IMPORTED_MODULE_4__/* .requirePermission */ .P)('condiciones_pago:gestionar'), _controllers_condiciones_controller_js__WEBPACK_IMPORTED_MODULE_1__/* .condicionesController */ .B.remove);
__webpack_async_result__();
} catch(e) { __webpack_async_result__(e); } });

/***/ },

/***/ 6890
(__webpack_module__, __webpack_exports__, __webpack_require__) {

__webpack_require__.a(__webpack_module__, async (__webpack_handle_async_dependencies__, __webpack_async_result__) => { try {
/* harmony export */ __webpack_require__.d(__webpack_exports__, {
/* harmony export */   m: () => (/* binding */ empresasOpcionesRouter)
/* harmony export */ });
/* harmony import */ var express__WEBPACK_IMPORTED_MODULE_0__ = __webpack_require__(2674);
/* harmony import */ var _services_empresas_opciones_service_js__WEBPACK_IMPORTED_MODULE_1__ = __webpack_require__(3519);
/* harmony import */ var _shared_middleware_authMiddleware_js__WEBPACK_IMPORTED_MODULE_2__ = __webpack_require__(869);
/* harmony import */ var _shared_middleware_loadActiveUser_js__WEBPACK_IMPORTED_MODULE_3__ = __webpack_require__(4046);
/* harmony import */ var _shared_middleware_requireAnyPermission_js__WEBPACK_IMPORTED_MODULE_4__ = __webpack_require__(5339);
/* harmony import */ var _shared_utils_response_js__WEBPACK_IMPORTED_MODULE_5__ = __webpack_require__(8053);
var __webpack_async_dependencies__ = __webpack_handle_async_dependencies__([_services_empresas_opciones_service_js__WEBPACK_IMPORTED_MODULE_1__, _shared_middleware_loadActiveUser_js__WEBPACK_IMPORTED_MODULE_3__, _shared_middleware_requireAnyPermission_js__WEBPACK_IMPORTED_MODULE_4__]);
([_services_empresas_opciones_service_js__WEBPACK_IMPORTED_MODULE_1__, _shared_middleware_loadActiveUser_js__WEBPACK_IMPORTED_MODULE_3__, _shared_middleware_requireAnyPermission_js__WEBPACK_IMPORTED_MODULE_4__] = __webpack_async_dependencies__.then ? (await __webpack_async_dependencies__)() : __webpack_async_dependencies__);






const empresasOpcionesRouter = (0,express__WEBPACK_IMPORTED_MODULE_0__.Router)();
empresasOpcionesRouter.use(_shared_middleware_authMiddleware_js__WEBPACK_IMPORTED_MODULE_2__/* .authenticate */ .Q, _shared_middleware_loadActiveUser_js__WEBPACK_IMPORTED_MODULE_3__/* .loadActiveUser */ .o);
empresasOpcionesRouter.get('/opciones', (0,_shared_middleware_requireAnyPermission_js__WEBPACK_IMPORTED_MODULE_4__/* .requireAnyPermission */ .H)(['productos:gestionar', 'servicios:gestionar', 'almacenes:gestionar', 'centros_costos:gestionar', 'solicitudes:gestionar', 'presupuestos:gestionar']), async (req, res) => {
  return (0,_shared_utils_response_js__WEBPACK_IMPORTED_MODULE_5__/* .success */ .kX)(res, await (0,_services_empresas_opciones_service_js__WEBPACK_IMPORTED_MODULE_1__/* .empresasOpciones */ .P)(req.currentUser.id));
});
__webpack_async_result__();
} catch(e) { __webpack_async_result__(e); } });

/***/ },

/***/ 7519
(__webpack_module__, __webpack_exports__, __webpack_require__) {

__webpack_require__.a(__webpack_module__, async (__webpack_handle_async_dependencies__, __webpack_async_result__) => { try {
/* harmony export */ __webpack_require__.d(__webpack_exports__, {
/* harmony export */   P: () => (/* binding */ monedasRouter)
/* harmony export */ });
/* harmony import */ var express__WEBPACK_IMPORTED_MODULE_0__ = __webpack_require__(2674);
/* harmony import */ var _controllers_monedas_controller_js__WEBPACK_IMPORTED_MODULE_1__ = __webpack_require__(9608);
/* harmony import */ var _shared_middleware_authMiddleware_js__WEBPACK_IMPORTED_MODULE_2__ = __webpack_require__(869);
/* harmony import */ var _shared_middleware_loadActiveUser_js__WEBPACK_IMPORTED_MODULE_3__ = __webpack_require__(4046);
/* harmony import */ var _shared_middleware_requirePermission_js__WEBPACK_IMPORTED_MODULE_4__ = __webpack_require__(5387);
/* harmony import */ var _shared_middleware_requireAnyPermission_js__WEBPACK_IMPORTED_MODULE_5__ = __webpack_require__(5339);
/* harmony import */ var _shared_middleware_validateSchema_js__WEBPACK_IMPORTED_MODULE_6__ = __webpack_require__(8926);
/* harmony import */ var _validation_catalog_schema_js__WEBPACK_IMPORTED_MODULE_7__ = __webpack_require__(833);
var __webpack_async_dependencies__ = __webpack_handle_async_dependencies__([_controllers_monedas_controller_js__WEBPACK_IMPORTED_MODULE_1__, _shared_middleware_loadActiveUser_js__WEBPACK_IMPORTED_MODULE_3__, _shared_middleware_requirePermission_js__WEBPACK_IMPORTED_MODULE_4__, _shared_middleware_requireAnyPermission_js__WEBPACK_IMPORTED_MODULE_5__]);
([_controllers_monedas_controller_js__WEBPACK_IMPORTED_MODULE_1__, _shared_middleware_loadActiveUser_js__WEBPACK_IMPORTED_MODULE_3__, _shared_middleware_requirePermission_js__WEBPACK_IMPORTED_MODULE_4__, _shared_middleware_requireAnyPermission_js__WEBPACK_IMPORTED_MODULE_5__] = __webpack_async_dependencies__.then ? (await __webpack_async_dependencies__)() : __webpack_async_dependencies__);








const monedasRouter = (0,express__WEBPACK_IMPORTED_MODULE_0__.Router)();
monedasRouter.use(_shared_middleware_authMiddleware_js__WEBPACK_IMPORTED_MODULE_2__/* .authenticate */ .Q, _shared_middleware_loadActiveUser_js__WEBPACK_IMPORTED_MODULE_3__/* .loadActiveUser */ .o);
monedasRouter.get('/opciones', (0,_shared_middleware_requireAnyPermission_js__WEBPACK_IMPORTED_MODULE_5__/* .requireAnyPermission */ .H)(['productos:gestionar', 'servicios:gestionar', 'proveedores:gestionar', 'cotizaciones:gestionar']), _controllers_monedas_controller_js__WEBPACK_IMPORTED_MODULE_1__/* .monedasController */ .k.opciones);
monedasRouter.get('/', (0,_shared_middleware_requirePermission_js__WEBPACK_IMPORTED_MODULE_4__/* .requirePermission */ .P)('monedas:gestionar'), _controllers_monedas_controller_js__WEBPACK_IMPORTED_MODULE_1__/* .monedasController */ .k.list);
monedasRouter.get('/:codigo', (0,_shared_middleware_requirePermission_js__WEBPACK_IMPORTED_MODULE_4__/* .requirePermission */ .P)('monedas:gestionar'), _controllers_monedas_controller_js__WEBPACK_IMPORTED_MODULE_1__/* .monedasController */ .k.getOne);
monedasRouter.post('/', (0,_shared_middleware_requirePermission_js__WEBPACK_IMPORTED_MODULE_4__/* .requirePermission */ .P)('monedas:gestionar'), (0,_shared_middleware_validateSchema_js__WEBPACK_IMPORTED_MODULE_6__/* .validateSchema */ .i)(_validation_catalog_schema_js__WEBPACK_IMPORTED_MODULE_7__/* .createMonedaSchema */ .e8), _controllers_monedas_controller_js__WEBPACK_IMPORTED_MODULE_1__/* .monedasController */ .k.create);
monedasRouter.patch('/:codigo', (0,_shared_middleware_requirePermission_js__WEBPACK_IMPORTED_MODULE_4__/* .requirePermission */ .P)('monedas:gestionar'), (0,_shared_middleware_validateSchema_js__WEBPACK_IMPORTED_MODULE_6__/* .validateSchema */ .i)(_validation_catalog_schema_js__WEBPACK_IMPORTED_MODULE_7__/* .updateMonedaSchema */ .vl), _controllers_monedas_controller_js__WEBPACK_IMPORTED_MODULE_1__/* .monedasController */ .k.update);
monedasRouter.delete('/:codigo', (0,_shared_middleware_requirePermission_js__WEBPACK_IMPORTED_MODULE_4__/* .requirePermission */ .P)('monedas:gestionar'), _controllers_monedas_controller_js__WEBPACK_IMPORTED_MODULE_1__/* .monedasController */ .k.remove);
__webpack_async_result__();
} catch(e) { __webpack_async_result__(e); } });

/***/ },

/***/ 4323
(__webpack_module__, __webpack_exports__, __webpack_require__) {

__webpack_require__.a(__webpack_module__, async (__webpack_handle_async_dependencies__, __webpack_async_result__) => { try {
/* harmony export */ __webpack_require__.d(__webpack_exports__, {
/* harmony export */   x: () => (/* binding */ preciosRouter)
/* harmony export */ });
/* harmony import */ var express__WEBPACK_IMPORTED_MODULE_0__ = __webpack_require__(2674);
/* harmony import */ var _controllers_precios_controller_js__WEBPACK_IMPORTED_MODULE_1__ = __webpack_require__(8256);
/* harmony import */ var _shared_middleware_authMiddleware_js__WEBPACK_IMPORTED_MODULE_2__ = __webpack_require__(869);
/* harmony import */ var _shared_middleware_loadActiveUser_js__WEBPACK_IMPORTED_MODULE_3__ = __webpack_require__(4046);
/* harmony import */ var _shared_middleware_requirePermission_js__WEBPACK_IMPORTED_MODULE_4__ = __webpack_require__(5387);
/* harmony import */ var _shared_middleware_requireAnyPermission_js__WEBPACK_IMPORTED_MODULE_5__ = __webpack_require__(5339);
/* harmony import */ var _shared_middleware_validateSchema_js__WEBPACK_IMPORTED_MODULE_6__ = __webpack_require__(8926);
/* harmony import */ var _validation_catalog_schema_js__WEBPACK_IMPORTED_MODULE_7__ = __webpack_require__(833);
var __webpack_async_dependencies__ = __webpack_handle_async_dependencies__([_controllers_precios_controller_js__WEBPACK_IMPORTED_MODULE_1__, _shared_middleware_loadActiveUser_js__WEBPACK_IMPORTED_MODULE_3__, _shared_middleware_requirePermission_js__WEBPACK_IMPORTED_MODULE_4__, _shared_middleware_requireAnyPermission_js__WEBPACK_IMPORTED_MODULE_5__]);
([_controllers_precios_controller_js__WEBPACK_IMPORTED_MODULE_1__, _shared_middleware_loadActiveUser_js__WEBPACK_IMPORTED_MODULE_3__, _shared_middleware_requirePermission_js__WEBPACK_IMPORTED_MODULE_4__, _shared_middleware_requireAnyPermission_js__WEBPACK_IMPORTED_MODULE_5__] = __webpack_async_dependencies__.then ? (await __webpack_async_dependencies__)() : __webpack_async_dependencies__);








const preciosRouter = (0,express__WEBPACK_IMPORTED_MODULE_0__.Router)();
preciosRouter.use(_shared_middleware_authMiddleware_js__WEBPACK_IMPORTED_MODULE_2__/* .authenticate */ .Q, _shared_middleware_loadActiveUser_js__WEBPACK_IMPORTED_MODULE_3__/* .loadActiveUser */ .o);
preciosRouter.get('/:id/productos', (0,_shared_middleware_requireAnyPermission_js__WEBPACK_IMPORTED_MODULE_5__/* .requireAnyPermission */ .H)(['proveedores:gestionar', 'cotizaciones:gestionar']), _controllers_precios_controller_js__WEBPACK_IMPORTED_MODULE_1__/* .preciosController */ .A.listProductos);
preciosRouter.post('/:id/productos', (0,_shared_middleware_requirePermission_js__WEBPACK_IMPORTED_MODULE_4__/* .requirePermission */ .P)('proveedores:gestionar'), (0,_shared_middleware_validateSchema_js__WEBPACK_IMPORTED_MODULE_6__/* .validateSchema */ .i)(_validation_catalog_schema_js__WEBPACK_IMPORTED_MODULE_7__/* .createProveedorProductoSchema */ .Ye), _controllers_precios_controller_js__WEBPACK_IMPORTED_MODULE_1__/* .preciosController */ .A.createProducto);
preciosRouter.patch('/:id/productos/:productoId', (0,_shared_middleware_requirePermission_js__WEBPACK_IMPORTED_MODULE_4__/* .requirePermission */ .P)('proveedores:gestionar'), (0,_shared_middleware_validateSchema_js__WEBPACK_IMPORTED_MODULE_6__/* .validateSchema */ .i)(_validation_catalog_schema_js__WEBPACK_IMPORTED_MODULE_7__/* .updateProveedorProductoSchema */ .Fm), _controllers_precios_controller_js__WEBPACK_IMPORTED_MODULE_1__/* .preciosController */ .A.updateProducto);
preciosRouter.delete('/:id/productos/:productoId', (0,_shared_middleware_requirePermission_js__WEBPACK_IMPORTED_MODULE_4__/* .requirePermission */ .P)('proveedores:gestionar'), _controllers_precios_controller_js__WEBPACK_IMPORTED_MODULE_1__/* .preciosController */ .A.removeProducto);
preciosRouter.get('/:id/servicios', (0,_shared_middleware_requireAnyPermission_js__WEBPACK_IMPORTED_MODULE_5__/* .requireAnyPermission */ .H)(['proveedores:gestionar', 'cotizaciones:gestionar']), _controllers_precios_controller_js__WEBPACK_IMPORTED_MODULE_1__/* .preciosController */ .A.listServicios);
preciosRouter.post('/:id/servicios', (0,_shared_middleware_requirePermission_js__WEBPACK_IMPORTED_MODULE_4__/* .requirePermission */ .P)('proveedores:gestionar'), (0,_shared_middleware_validateSchema_js__WEBPACK_IMPORTED_MODULE_6__/* .validateSchema */ .i)(_validation_catalog_schema_js__WEBPACK_IMPORTED_MODULE_7__/* .createProveedorServicioSchema */ .Cx), _controllers_precios_controller_js__WEBPACK_IMPORTED_MODULE_1__/* .preciosController */ .A.createServicio);
preciosRouter.patch('/:id/servicios/:servicioId', (0,_shared_middleware_requirePermission_js__WEBPACK_IMPORTED_MODULE_4__/* .requirePermission */ .P)('proveedores:gestionar'), (0,_shared_middleware_validateSchema_js__WEBPACK_IMPORTED_MODULE_6__/* .validateSchema */ .i)(_validation_catalog_schema_js__WEBPACK_IMPORTED_MODULE_7__/* .updateProveedorServicioSchema */ .tS), _controllers_precios_controller_js__WEBPACK_IMPORTED_MODULE_1__/* .preciosController */ .A.updateServicio);
preciosRouter.delete('/:id/servicios/:servicioId', (0,_shared_middleware_requirePermission_js__WEBPACK_IMPORTED_MODULE_4__/* .requirePermission */ .P)('proveedores:gestionar'), _controllers_precios_controller_js__WEBPACK_IMPORTED_MODULE_1__/* .preciosController */ .A.removeServicio);
__webpack_async_result__();
} catch(e) { __webpack_async_result__(e); } });

/***/ },

/***/ 5373
(__webpack_module__, __webpack_exports__, __webpack_require__) {

__webpack_require__.a(__webpack_module__, async (__webpack_handle_async_dependencies__, __webpack_async_result__) => { try {
/* harmony export */ __webpack_require__.d(__webpack_exports__, {
/* harmony export */   j: () => (/* binding */ productosRouter)
/* harmony export */ });
/* harmony import */ var express__WEBPACK_IMPORTED_MODULE_0__ = __webpack_require__(2674);
/* harmony import */ var _controllers_productos_controller_js__WEBPACK_IMPORTED_MODULE_1__ = __webpack_require__(9878);
/* harmony import */ var _shared_middleware_authMiddleware_js__WEBPACK_IMPORTED_MODULE_2__ = __webpack_require__(869);
/* harmony import */ var _shared_middleware_loadActiveUser_js__WEBPACK_IMPORTED_MODULE_3__ = __webpack_require__(4046);
/* harmony import */ var _shared_middleware_requirePermission_js__WEBPACK_IMPORTED_MODULE_4__ = __webpack_require__(5387);
/* harmony import */ var _shared_middleware_requireAnyPermission_js__WEBPACK_IMPORTED_MODULE_5__ = __webpack_require__(5339);
/* harmony import */ var _shared_middleware_validateSchema_js__WEBPACK_IMPORTED_MODULE_6__ = __webpack_require__(8926);
/* harmony import */ var _validation_catalog_schema_js__WEBPACK_IMPORTED_MODULE_7__ = __webpack_require__(833);
var __webpack_async_dependencies__ = __webpack_handle_async_dependencies__([_controllers_productos_controller_js__WEBPACK_IMPORTED_MODULE_1__, _shared_middleware_loadActiveUser_js__WEBPACK_IMPORTED_MODULE_3__, _shared_middleware_requirePermission_js__WEBPACK_IMPORTED_MODULE_4__, _shared_middleware_requireAnyPermission_js__WEBPACK_IMPORTED_MODULE_5__]);
([_controllers_productos_controller_js__WEBPACK_IMPORTED_MODULE_1__, _shared_middleware_loadActiveUser_js__WEBPACK_IMPORTED_MODULE_3__, _shared_middleware_requirePermission_js__WEBPACK_IMPORTED_MODULE_4__, _shared_middleware_requireAnyPermission_js__WEBPACK_IMPORTED_MODULE_5__] = __webpack_async_dependencies__.then ? (await __webpack_async_dependencies__)() : __webpack_async_dependencies__);








const productosRouter = (0,express__WEBPACK_IMPORTED_MODULE_0__.Router)();
productosRouter.use(_shared_middleware_authMiddleware_js__WEBPACK_IMPORTED_MODULE_2__/* .authenticate */ .Q, _shared_middleware_loadActiveUser_js__WEBPACK_IMPORTED_MODULE_3__/* .loadActiveUser */ .o);
productosRouter.get('/opciones', (0,_shared_middleware_requireAnyPermission_js__WEBPACK_IMPORTED_MODULE_5__/* .requireAnyPermission */ .H)(['proveedores:gestionar', 'productos:gestionar', 'solicitudes:gestionar', 'cotizaciones:gestionar']), _controllers_productos_controller_js__WEBPACK_IMPORTED_MODULE_1__/* .productosController */ .Q.opciones);
productosRouter.get('/', (0,_shared_middleware_requirePermission_js__WEBPACK_IMPORTED_MODULE_4__/* .requirePermission */ .P)('productos:gestionar'), _controllers_productos_controller_js__WEBPACK_IMPORTED_MODULE_1__/* .productosController */ .Q.list);
productosRouter.get('/:id', (0,_shared_middleware_requirePermission_js__WEBPACK_IMPORTED_MODULE_4__/* .requirePermission */ .P)('productos:gestionar'), _controllers_productos_controller_js__WEBPACK_IMPORTED_MODULE_1__/* .productosController */ .Q.getOne);
productosRouter.post('/', (0,_shared_middleware_requirePermission_js__WEBPACK_IMPORTED_MODULE_4__/* .requirePermission */ .P)('productos:gestionar'), (0,_shared_middleware_validateSchema_js__WEBPACK_IMPORTED_MODULE_6__/* .validateSchema */ .i)(_validation_catalog_schema_js__WEBPACK_IMPORTED_MODULE_7__/* .createProductoSchema */ .k6), _controllers_productos_controller_js__WEBPACK_IMPORTED_MODULE_1__/* .productosController */ .Q.create);
productosRouter.patch('/:id', (0,_shared_middleware_requirePermission_js__WEBPACK_IMPORTED_MODULE_4__/* .requirePermission */ .P)('productos:gestionar'), (0,_shared_middleware_validateSchema_js__WEBPACK_IMPORTED_MODULE_6__/* .validateSchema */ .i)(_validation_catalog_schema_js__WEBPACK_IMPORTED_MODULE_7__/* .updateProductoSchema */ .jc), _controllers_productos_controller_js__WEBPACK_IMPORTED_MODULE_1__/* .productosController */ .Q.update);
productosRouter.delete('/:id', (0,_shared_middleware_requirePermission_js__WEBPACK_IMPORTED_MODULE_4__/* .requirePermission */ .P)('productos:gestionar'), _controllers_productos_controller_js__WEBPACK_IMPORTED_MODULE_1__/* .productosController */ .Q.remove);
__webpack_async_result__();
} catch(e) { __webpack_async_result__(e); } });

/***/ },

/***/ 8360
(__webpack_module__, __webpack_exports__, __webpack_require__) {

__webpack_require__.a(__webpack_module__, async (__webpack_handle_async_dependencies__, __webpack_async_result__) => { try {
/* harmony export */ __webpack_require__.d(__webpack_exports__, {
/* harmony export */   y: () => (/* binding */ proveedoresRouter)
/* harmony export */ });
/* harmony import */ var express__WEBPACK_IMPORTED_MODULE_0__ = __webpack_require__(2674);
/* harmony import */ var _controllers_proveedores_controller_js__WEBPACK_IMPORTED_MODULE_1__ = __webpack_require__(8507);
/* harmony import */ var _shared_middleware_authMiddleware_js__WEBPACK_IMPORTED_MODULE_2__ = __webpack_require__(869);
/* harmony import */ var _shared_middleware_loadActiveUser_js__WEBPACK_IMPORTED_MODULE_3__ = __webpack_require__(4046);
/* harmony import */ var _shared_middleware_requirePermission_js__WEBPACK_IMPORTED_MODULE_4__ = __webpack_require__(5387);
/* harmony import */ var _shared_middleware_requireAnyPermission_js__WEBPACK_IMPORTED_MODULE_5__ = __webpack_require__(5339);
/* harmony import */ var _shared_middleware_validateSchema_js__WEBPACK_IMPORTED_MODULE_6__ = __webpack_require__(8926);
/* harmony import */ var _validation_catalog_schema_js__WEBPACK_IMPORTED_MODULE_7__ = __webpack_require__(833);
var __webpack_async_dependencies__ = __webpack_handle_async_dependencies__([_controllers_proveedores_controller_js__WEBPACK_IMPORTED_MODULE_1__, _shared_middleware_loadActiveUser_js__WEBPACK_IMPORTED_MODULE_3__, _shared_middleware_requirePermission_js__WEBPACK_IMPORTED_MODULE_4__, _shared_middleware_requireAnyPermission_js__WEBPACK_IMPORTED_MODULE_5__]);
([_controllers_proveedores_controller_js__WEBPACK_IMPORTED_MODULE_1__, _shared_middleware_loadActiveUser_js__WEBPACK_IMPORTED_MODULE_3__, _shared_middleware_requirePermission_js__WEBPACK_IMPORTED_MODULE_4__, _shared_middleware_requireAnyPermission_js__WEBPACK_IMPORTED_MODULE_5__] = __webpack_async_dependencies__.then ? (await __webpack_async_dependencies__)() : __webpack_async_dependencies__);








const proveedoresRouter = (0,express__WEBPACK_IMPORTED_MODULE_0__.Router)();
proveedoresRouter.use(_shared_middleware_authMiddleware_js__WEBPACK_IMPORTED_MODULE_2__/* .authenticate */ .Q, _shared_middleware_loadActiveUser_js__WEBPACK_IMPORTED_MODULE_3__/* .loadActiveUser */ .o);
proveedoresRouter.get('/opciones', (0,_shared_middleware_requireAnyPermission_js__WEBPACK_IMPORTED_MODULE_5__/* .requireAnyPermission */ .H)(['cotizaciones:gestionar', 'proveedores:gestionar']), _controllers_proveedores_controller_js__WEBPACK_IMPORTED_MODULE_1__/* .proveedoresController */ .b.opciones);
proveedoresRouter.get('/', (0,_shared_middleware_requirePermission_js__WEBPACK_IMPORTED_MODULE_4__/* .requirePermission */ .P)('proveedores:gestionar'), _controllers_proveedores_controller_js__WEBPACK_IMPORTED_MODULE_1__/* .proveedoresController */ .b.list);
proveedoresRouter.get('/:id', (0,_shared_middleware_requirePermission_js__WEBPACK_IMPORTED_MODULE_4__/* .requirePermission */ .P)('proveedores:gestionar'), _controllers_proveedores_controller_js__WEBPACK_IMPORTED_MODULE_1__/* .proveedoresController */ .b.getOne);
proveedoresRouter.post('/', (0,_shared_middleware_requirePermission_js__WEBPACK_IMPORTED_MODULE_4__/* .requirePermission */ .P)('proveedores:gestionar'), (0,_shared_middleware_validateSchema_js__WEBPACK_IMPORTED_MODULE_6__/* .validateSchema */ .i)(_validation_catalog_schema_js__WEBPACK_IMPORTED_MODULE_7__/* .createProveedorSchema */ .EK), _controllers_proveedores_controller_js__WEBPACK_IMPORTED_MODULE_1__/* .proveedoresController */ .b.create);
proveedoresRouter.patch('/:id', (0,_shared_middleware_requirePermission_js__WEBPACK_IMPORTED_MODULE_4__/* .requirePermission */ .P)('proveedores:gestionar'), (0,_shared_middleware_validateSchema_js__WEBPACK_IMPORTED_MODULE_6__/* .validateSchema */ .i)(_validation_catalog_schema_js__WEBPACK_IMPORTED_MODULE_7__/* .updateProveedorSchema */ .$3), _controllers_proveedores_controller_js__WEBPACK_IMPORTED_MODULE_1__/* .proveedoresController */ .b.update);
proveedoresRouter.delete('/:id', (0,_shared_middleware_requirePermission_js__WEBPACK_IMPORTED_MODULE_4__/* .requirePermission */ .P)('proveedores:gestionar'), _controllers_proveedores_controller_js__WEBPACK_IMPORTED_MODULE_1__/* .proveedoresController */ .b.remove);
proveedoresRouter.post('/:id/anexo', (0,_shared_middleware_requirePermission_js__WEBPACK_IMPORTED_MODULE_4__/* .requirePermission */ .P)('proveedores:gestionar'), _controllers_proveedores_controller_js__WEBPACK_IMPORTED_MODULE_1__/* .proveedoresController */ .b.subirAnexo);
proveedoresRouter.get('/:id/anexo/descargar', (0,_shared_middleware_requirePermission_js__WEBPACK_IMPORTED_MODULE_4__/* .requirePermission */ .P)('proveedores:gestionar'), _controllers_proveedores_controller_js__WEBPACK_IMPORTED_MODULE_1__/* .proveedoresController */ .b.descargarAnexo);
proveedoresRouter.delete('/:id/anexo', (0,_shared_middleware_requirePermission_js__WEBPACK_IMPORTED_MODULE_4__/* .requirePermission */ .P)('proveedores:gestionar'), _controllers_proveedores_controller_js__WEBPACK_IMPORTED_MODULE_1__/* .proveedoresController */ .b.eliminarAnexo);
__webpack_async_result__();
} catch(e) { __webpack_async_result__(e); } });

/***/ },

/***/ 4865
(__webpack_module__, __webpack_exports__, __webpack_require__) {

__webpack_require__.a(__webpack_module__, async (__webpack_handle_async_dependencies__, __webpack_async_result__) => { try {
/* harmony export */ __webpack_require__.d(__webpack_exports__, {
/* harmony export */   V: () => (/* binding */ serviciosRouter)
/* harmony export */ });
/* harmony import */ var express__WEBPACK_IMPORTED_MODULE_0__ = __webpack_require__(2674);
/* harmony import */ var _controllers_servicios_controller_js__WEBPACK_IMPORTED_MODULE_1__ = __webpack_require__(4366);
/* harmony import */ var _shared_middleware_authMiddleware_js__WEBPACK_IMPORTED_MODULE_2__ = __webpack_require__(869);
/* harmony import */ var _shared_middleware_loadActiveUser_js__WEBPACK_IMPORTED_MODULE_3__ = __webpack_require__(4046);
/* harmony import */ var _shared_middleware_requirePermission_js__WEBPACK_IMPORTED_MODULE_4__ = __webpack_require__(5387);
/* harmony import */ var _shared_middleware_requireAnyPermission_js__WEBPACK_IMPORTED_MODULE_5__ = __webpack_require__(5339);
/* harmony import */ var _shared_middleware_validateSchema_js__WEBPACK_IMPORTED_MODULE_6__ = __webpack_require__(8926);
/* harmony import */ var _validation_catalog_schema_js__WEBPACK_IMPORTED_MODULE_7__ = __webpack_require__(833);
var __webpack_async_dependencies__ = __webpack_handle_async_dependencies__([_controllers_servicios_controller_js__WEBPACK_IMPORTED_MODULE_1__, _shared_middleware_loadActiveUser_js__WEBPACK_IMPORTED_MODULE_3__, _shared_middleware_requirePermission_js__WEBPACK_IMPORTED_MODULE_4__, _shared_middleware_requireAnyPermission_js__WEBPACK_IMPORTED_MODULE_5__]);
([_controllers_servicios_controller_js__WEBPACK_IMPORTED_MODULE_1__, _shared_middleware_loadActiveUser_js__WEBPACK_IMPORTED_MODULE_3__, _shared_middleware_requirePermission_js__WEBPACK_IMPORTED_MODULE_4__, _shared_middleware_requireAnyPermission_js__WEBPACK_IMPORTED_MODULE_5__] = __webpack_async_dependencies__.then ? (await __webpack_async_dependencies__)() : __webpack_async_dependencies__);








const serviciosRouter = (0,express__WEBPACK_IMPORTED_MODULE_0__.Router)();
serviciosRouter.use(_shared_middleware_authMiddleware_js__WEBPACK_IMPORTED_MODULE_2__/* .authenticate */ .Q, _shared_middleware_loadActiveUser_js__WEBPACK_IMPORTED_MODULE_3__/* .loadActiveUser */ .o);
serviciosRouter.get('/opciones', (0,_shared_middleware_requireAnyPermission_js__WEBPACK_IMPORTED_MODULE_5__/* .requireAnyPermission */ .H)(['proveedores:gestionar', 'servicios:gestionar', 'solicitudes:gestionar', 'cotizaciones:gestionar']), _controllers_servicios_controller_js__WEBPACK_IMPORTED_MODULE_1__/* .serviciosController */ .e.opciones);
serviciosRouter.get('/', (0,_shared_middleware_requirePermission_js__WEBPACK_IMPORTED_MODULE_4__/* .requirePermission */ .P)('servicios:gestionar'), _controllers_servicios_controller_js__WEBPACK_IMPORTED_MODULE_1__/* .serviciosController */ .e.list);
serviciosRouter.get('/:id', (0,_shared_middleware_requirePermission_js__WEBPACK_IMPORTED_MODULE_4__/* .requirePermission */ .P)('servicios:gestionar'), _controllers_servicios_controller_js__WEBPACK_IMPORTED_MODULE_1__/* .serviciosController */ .e.getOne);
serviciosRouter.post('/', (0,_shared_middleware_requirePermission_js__WEBPACK_IMPORTED_MODULE_4__/* .requirePermission */ .P)('servicios:gestionar'), (0,_shared_middleware_validateSchema_js__WEBPACK_IMPORTED_MODULE_6__/* .validateSchema */ .i)(_validation_catalog_schema_js__WEBPACK_IMPORTED_MODULE_7__/* .createServicioSchema */ .kC), _controllers_servicios_controller_js__WEBPACK_IMPORTED_MODULE_1__/* .serviciosController */ .e.create);
serviciosRouter.patch('/:id', (0,_shared_middleware_requirePermission_js__WEBPACK_IMPORTED_MODULE_4__/* .requirePermission */ .P)('servicios:gestionar'), (0,_shared_middleware_validateSchema_js__WEBPACK_IMPORTED_MODULE_6__/* .validateSchema */ .i)(_validation_catalog_schema_js__WEBPACK_IMPORTED_MODULE_7__/* .updateServicioSchema */ .D), _controllers_servicios_controller_js__WEBPACK_IMPORTED_MODULE_1__/* .serviciosController */ .e.update);
serviciosRouter.delete('/:id', (0,_shared_middleware_requirePermission_js__WEBPACK_IMPORTED_MODULE_4__/* .requirePermission */ .P)('servicios:gestionar'), _controllers_servicios_controller_js__WEBPACK_IMPORTED_MODULE_1__/* .serviciosController */ .e.remove);
__webpack_async_result__();
} catch(e) { __webpack_async_result__(e); } });

/***/ },

/***/ 146
(__webpack_module__, __webpack_exports__, __webpack_require__) {

__webpack_require__.a(__webpack_module__, async (__webpack_handle_async_dependencies__, __webpack_async_result__) => { try {
/* harmony export */ __webpack_require__.d(__webpack_exports__, {
/* harmony export */   k: () => (/* binding */ temporadasRouter)
/* harmony export */ });
/* harmony import */ var express__WEBPACK_IMPORTED_MODULE_0__ = __webpack_require__(2674);
/* harmony import */ var _controllers_temporadas_controller_js__WEBPACK_IMPORTED_MODULE_1__ = __webpack_require__(5983);
/* harmony import */ var _shared_middleware_authMiddleware_js__WEBPACK_IMPORTED_MODULE_2__ = __webpack_require__(869);
/* harmony import */ var _shared_middleware_loadActiveUser_js__WEBPACK_IMPORTED_MODULE_3__ = __webpack_require__(4046);
/* harmony import */ var _shared_middleware_requirePermission_js__WEBPACK_IMPORTED_MODULE_4__ = __webpack_require__(5387);
/* harmony import */ var _shared_middleware_requireAnyPermission_js__WEBPACK_IMPORTED_MODULE_5__ = __webpack_require__(5339);
/* harmony import */ var _shared_middleware_validateSchema_js__WEBPACK_IMPORTED_MODULE_6__ = __webpack_require__(8926);
/* harmony import */ var _validation_catalog_schema_js__WEBPACK_IMPORTED_MODULE_7__ = __webpack_require__(833);
var __webpack_async_dependencies__ = __webpack_handle_async_dependencies__([_controllers_temporadas_controller_js__WEBPACK_IMPORTED_MODULE_1__, _shared_middleware_loadActiveUser_js__WEBPACK_IMPORTED_MODULE_3__, _shared_middleware_requirePermission_js__WEBPACK_IMPORTED_MODULE_4__, _shared_middleware_requireAnyPermission_js__WEBPACK_IMPORTED_MODULE_5__]);
([_controllers_temporadas_controller_js__WEBPACK_IMPORTED_MODULE_1__, _shared_middleware_loadActiveUser_js__WEBPACK_IMPORTED_MODULE_3__, _shared_middleware_requirePermission_js__WEBPACK_IMPORTED_MODULE_4__, _shared_middleware_requireAnyPermission_js__WEBPACK_IMPORTED_MODULE_5__] = __webpack_async_dependencies__.then ? (await __webpack_async_dependencies__)() : __webpack_async_dependencies__);








const temporadasRouter = (0,express__WEBPACK_IMPORTED_MODULE_0__.Router)();
temporadasRouter.use(_shared_middleware_authMiddleware_js__WEBPACK_IMPORTED_MODULE_2__/* .authenticate */ .Q, _shared_middleware_loadActiveUser_js__WEBPACK_IMPORTED_MODULE_3__/* .loadActiveUser */ .o);
temporadasRouter.get('/opciones', (0,_shared_middleware_requireAnyPermission_js__WEBPACK_IMPORTED_MODULE_5__/* .requireAnyPermission */ .H)(['temporadas:gestionar', 'solicitudes:gestionar']), _controllers_temporadas_controller_js__WEBPACK_IMPORTED_MODULE_1__/* .temporadasController */ .f.opciones);
temporadasRouter.get('/', (0,_shared_middleware_requirePermission_js__WEBPACK_IMPORTED_MODULE_4__/* .requirePermission */ .P)('temporadas:gestionar'), _controllers_temporadas_controller_js__WEBPACK_IMPORTED_MODULE_1__/* .temporadasController */ .f.list);
temporadasRouter.get('/:id', (0,_shared_middleware_requirePermission_js__WEBPACK_IMPORTED_MODULE_4__/* .requirePermission */ .P)('temporadas:gestionar'), _controllers_temporadas_controller_js__WEBPACK_IMPORTED_MODULE_1__/* .temporadasController */ .f.getOne);
temporadasRouter.post('/', (0,_shared_middleware_requirePermission_js__WEBPACK_IMPORTED_MODULE_4__/* .requirePermission */ .P)('temporadas:gestionar'), (0,_shared_middleware_validateSchema_js__WEBPACK_IMPORTED_MODULE_6__/* .validateSchema */ .i)(_validation_catalog_schema_js__WEBPACK_IMPORTED_MODULE_7__/* .createTemporadaSchema */ .po), _controllers_temporadas_controller_js__WEBPACK_IMPORTED_MODULE_1__/* .temporadasController */ .f.create);
temporadasRouter.patch('/:id', (0,_shared_middleware_requirePermission_js__WEBPACK_IMPORTED_MODULE_4__/* .requirePermission */ .P)('temporadas:gestionar'), (0,_shared_middleware_validateSchema_js__WEBPACK_IMPORTED_MODULE_6__/* .validateSchema */ .i)(_validation_catalog_schema_js__WEBPACK_IMPORTED_MODULE_7__/* .updateTemporadaSchema */ .Uu), _controllers_temporadas_controller_js__WEBPACK_IMPORTED_MODULE_1__/* .temporadasController */ .f.update);
temporadasRouter.delete('/:id', (0,_shared_middleware_requirePermission_js__WEBPACK_IMPORTED_MODULE_4__/* .requirePermission */ .P)('temporadas:gestionar'), _controllers_temporadas_controller_js__WEBPACK_IMPORTED_MODULE_1__/* .temporadasController */ .f.remove);
__webpack_async_result__();
} catch(e) { __webpack_async_result__(e); } });

/***/ },

/***/ 5793
(__webpack_module__, __webpack_exports__, __webpack_require__) {

__webpack_require__.a(__webpack_module__, async (__webpack_handle_async_dependencies__, __webpack_async_result__) => { try {
/* harmony export */ __webpack_require__.d(__webpack_exports__, {
/* harmony export */   t: () => (/* binding */ unidadesRouter)
/* harmony export */ });
/* harmony import */ var express__WEBPACK_IMPORTED_MODULE_0__ = __webpack_require__(2674);
/* harmony import */ var _controllers_unidades_controller_js__WEBPACK_IMPORTED_MODULE_1__ = __webpack_require__(8084);
/* harmony import */ var _shared_middleware_authMiddleware_js__WEBPACK_IMPORTED_MODULE_2__ = __webpack_require__(869);
/* harmony import */ var _shared_middleware_loadActiveUser_js__WEBPACK_IMPORTED_MODULE_3__ = __webpack_require__(4046);
/* harmony import */ var _shared_middleware_requirePermission_js__WEBPACK_IMPORTED_MODULE_4__ = __webpack_require__(5387);
/* harmony import */ var _shared_middleware_requireAnyPermission_js__WEBPACK_IMPORTED_MODULE_5__ = __webpack_require__(5339);
/* harmony import */ var _shared_middleware_validateSchema_js__WEBPACK_IMPORTED_MODULE_6__ = __webpack_require__(8926);
/* harmony import */ var _validation_catalog_schema_js__WEBPACK_IMPORTED_MODULE_7__ = __webpack_require__(833);
var __webpack_async_dependencies__ = __webpack_handle_async_dependencies__([_controllers_unidades_controller_js__WEBPACK_IMPORTED_MODULE_1__, _shared_middleware_loadActiveUser_js__WEBPACK_IMPORTED_MODULE_3__, _shared_middleware_requirePermission_js__WEBPACK_IMPORTED_MODULE_4__, _shared_middleware_requireAnyPermission_js__WEBPACK_IMPORTED_MODULE_5__]);
([_controllers_unidades_controller_js__WEBPACK_IMPORTED_MODULE_1__, _shared_middleware_loadActiveUser_js__WEBPACK_IMPORTED_MODULE_3__, _shared_middleware_requirePermission_js__WEBPACK_IMPORTED_MODULE_4__, _shared_middleware_requireAnyPermission_js__WEBPACK_IMPORTED_MODULE_5__] = __webpack_async_dependencies__.then ? (await __webpack_async_dependencies__)() : __webpack_async_dependencies__);








const unidadesRouter = (0,express__WEBPACK_IMPORTED_MODULE_0__.Router)();
unidadesRouter.use(_shared_middleware_authMiddleware_js__WEBPACK_IMPORTED_MODULE_2__/* .authenticate */ .Q, _shared_middleware_loadActiveUser_js__WEBPACK_IMPORTED_MODULE_3__/* .loadActiveUser */ .o);
unidadesRouter.get('/opciones', (0,_shared_middleware_requireAnyPermission_js__WEBPACK_IMPORTED_MODULE_5__/* .requireAnyPermission */ .H)(['productos:gestionar', 'servicios:gestionar', 'solicitudes:gestionar']), _controllers_unidades_controller_js__WEBPACK_IMPORTED_MODULE_1__/* .unidadesController */ .i.opciones);
unidadesRouter.get('/', (0,_shared_middleware_requirePermission_js__WEBPACK_IMPORTED_MODULE_4__/* .requirePermission */ .P)('unidades_medida:gestionar'), _controllers_unidades_controller_js__WEBPACK_IMPORTED_MODULE_1__/* .unidadesController */ .i.list);
unidadesRouter.get('/:id', (0,_shared_middleware_requirePermission_js__WEBPACK_IMPORTED_MODULE_4__/* .requirePermission */ .P)('unidades_medida:gestionar'), _controllers_unidades_controller_js__WEBPACK_IMPORTED_MODULE_1__/* .unidadesController */ .i.getOne);
unidadesRouter.post('/', (0,_shared_middleware_requirePermission_js__WEBPACK_IMPORTED_MODULE_4__/* .requirePermission */ .P)('unidades_medida:gestionar'), (0,_shared_middleware_validateSchema_js__WEBPACK_IMPORTED_MODULE_6__/* .validateSchema */ .i)(_validation_catalog_schema_js__WEBPACK_IMPORTED_MODULE_7__/* .createUnidadMedidaSchema */ .nM), _controllers_unidades_controller_js__WEBPACK_IMPORTED_MODULE_1__/* .unidadesController */ .i.create);
unidadesRouter.patch('/:id', (0,_shared_middleware_requirePermission_js__WEBPACK_IMPORTED_MODULE_4__/* .requirePermission */ .P)('unidades_medida:gestionar'), (0,_shared_middleware_validateSchema_js__WEBPACK_IMPORTED_MODULE_6__/* .validateSchema */ .i)(_validation_catalog_schema_js__WEBPACK_IMPORTED_MODULE_7__/* .updateUnidadMedidaSchema */ .gq), _controllers_unidades_controller_js__WEBPACK_IMPORTED_MODULE_1__/* .unidadesController */ .i.update);
unidadesRouter.delete('/:id', (0,_shared_middleware_requirePermission_js__WEBPACK_IMPORTED_MODULE_4__/* .requirePermission */ .P)('unidades_medida:gestionar'), _controllers_unidades_controller_js__WEBPACK_IMPORTED_MODULE_1__/* .unidadesController */ .i.remove);
__webpack_async_result__();
} catch(e) { __webpack_async_result__(e); } });

/***/ },

/***/ 1864
(__webpack_module__, __webpack_exports__, __webpack_require__) {

__webpack_require__.a(__webpack_module__, async (__webpack_handle_async_dependencies__, __webpack_async_result__) => { try {
/* harmony export */ __webpack_require__.d(__webpack_exports__, {
/* harmony export */   Ez: () => (/* binding */ createAlmacen),
/* harmony export */   Nb: () => (/* binding */ updateAlmacen),
/* harmony export */   S3: () => (/* binding */ getAlmacen),
/* harmony export */   Su: () => (/* binding */ listAlmacenes),
/* harmony export */   Ug: () => (/* binding */ deactivateAlmacen),
/* harmony export */   uh: () => (/* binding */ almacenesOpciones)
/* harmony export */ });
/* harmony import */ var sequelize__WEBPACK_IMPORTED_MODULE_0__ = __webpack_require__(8265);
/* harmony import */ var _models_almacenes_js__WEBPACK_IMPORTED_MODULE_1__ = __webpack_require__(5306);
/* harmony import */ var _models_empresas_js__WEBPACK_IMPORTED_MODULE_2__ = __webpack_require__(2625);
/* harmony import */ var _shared_utils_listQuery_js__WEBPACK_IMPORTED_MODULE_3__ = __webpack_require__(3632);
/* harmony import */ var _shared_utils_toConflict_js__WEBPACK_IMPORTED_MODULE_4__ = __webpack_require__(997);
/* harmony import */ var _shared_utils_empresaAccess_js__WEBPACK_IMPORTED_MODULE_5__ = __webpack_require__(3657);
/* harmony import */ var _shared_utils_CustomError_js__WEBPACK_IMPORTED_MODULE_6__ = __webpack_require__(4835);
var __webpack_async_dependencies__ = __webpack_handle_async_dependencies__([_models_almacenes_js__WEBPACK_IMPORTED_MODULE_1__, _models_empresas_js__WEBPACK_IMPORTED_MODULE_2__, _shared_utils_empresaAccess_js__WEBPACK_IMPORTED_MODULE_5__]);
([_models_almacenes_js__WEBPACK_IMPORTED_MODULE_1__, _models_empresas_js__WEBPACK_IMPORTED_MODULE_2__, _shared_utils_empresaAccess_js__WEBPACK_IMPORTED_MODULE_5__] = __webpack_async_dependencies__.then ? (await __webpack_async_dependencies__)() : __webpack_async_dependencies__);







const almacenInclude = [{
  model: _models_empresas_js__WEBPACK_IMPORTED_MODULE_2__.Empresa,
  as: 'empresa',
  attributes: ['id', 'nombre']
}];
async function listAlmacenes(query, userId) {
  const scope = await (0,_shared_utils_empresaAccess_js__WEBPACK_IMPORTED_MODULE_5__/* .empresaScope */ .cR)(userId, query.empresa_id);
  const {
    page,
    limit,
    offset,
    where,
    order
  } = (0,_shared_utils_listQuery_js__WEBPACK_IMPORTED_MODULE_3__/* .parseListQuery */ .A)(query, {
    allowedFilters: ['activo'],
    allowedSorts: ['id', 'codigo', 'nombre'],
    defaultSort: [['id', 'DESC']]
  });
  if (where.activo !== undefined) {
    where.activo = where.activo === true || ['true', '1'].includes(String(where.activo));
  }
  if (query.search) {
    const term = `%${query.search}%`;
    where[sequelize__WEBPACK_IMPORTED_MODULE_0__.Op.or] = [{
      nombre: {
        [sequelize__WEBPACK_IMPORTED_MODULE_0__.Op.like]: term
      }
    }, {
      codigo: {
        [sequelize__WEBPACK_IMPORTED_MODULE_0__.Op.like]: term
      }
    }];
  }
  if (scope.vacio) return {
    rows: [],
    count: 0,
    page,
    limit
  };
  where.empresa_id = scope.ids;
  const {
    rows,
    count
  } = await _models_almacenes_js__WEBPACK_IMPORTED_MODULE_1__/* .Almacen */ .C.findAndCountAll({
    where,
    order,
    limit,
    offset,
    include: almacenInclude
  });
  return {
    rows,
    count,
    page,
    limit
  };
}
async function getAlmacen(id, userId) {
  const almacen = await _models_almacenes_js__WEBPACK_IMPORTED_MODULE_1__/* .Almacen */ .C.findByPk(id, {
    include: almacenInclude
  });
  if (!almacen) throw new _shared_utils_CustomError_js__WEBPACK_IMPORTED_MODULE_6__/* .NotFoundError */ .m_('Almacén no encontrado', {
    id
  });
  await (0,_shared_utils_empresaAccess_js__WEBPACK_IMPORTED_MODULE_5__/* .assertEmpresaAsignada */ .Ky)(almacen.empresa_id, userId);
  return almacen;
}
const limpiarDefaultsOtros = async (empresaId, exceptoId) => {
  await _models_almacenes_js__WEBPACK_IMPORTED_MODULE_1__/* .Almacen */ .C.update({
    es_default: false
  }, {
    where: {
      empresa_id: empresaId,
      id: {
        [sequelize__WEBPACK_IMPORTED_MODULE_0__.Op.ne]: exceptoId
      }
    }
  });
};
async function createAlmacen(data, userId) {
  await (0,_shared_utils_empresaAccess_js__WEBPACK_IMPORTED_MODULE_5__/* .assertEmpresaAsignada */ .Ky)(data.empresa_id, userId);
  try {
    const almacen = await _models_almacenes_js__WEBPACK_IMPORTED_MODULE_1__/* .Almacen */ .C.create(data);
    if (data.es_default) await limpiarDefaultsOtros(data.empresa_id, almacen.id);
    return getAlmacen(almacen.id, userId);
  } catch (error) {
    throw (0,_shared_utils_toConflict_js__WEBPACK_IMPORTED_MODULE_4__/* .toConflict */ .w)(error, 'El código de almacén ya existe para esta empresa');
  }
}
async function updateAlmacen(id, data, userId) {
  const almacen = await getAlmacen(id, userId);
  if (data.empresa_id !== undefined) {
    await (0,_shared_utils_empresaAccess_js__WEBPACK_IMPORTED_MODULE_5__/* .assertEmpresaAsignada */ .Ky)(data.empresa_id, userId);
  }
  Object.assign(almacen, data);
  almacen.updated_at = new Date();
  try {
    await almacen.save();
    if (data.es_default === true) {
      await limpiarDefaultsOtros(almacen.empresa_id, almacen.id);
    }
    return getAlmacen(id, userId);
  } catch (error) {
    throw (0,_shared_utils_toConflict_js__WEBPACK_IMPORTED_MODULE_4__/* .toConflict */ .w)(error, 'El código de almacén ya existe para esta empresa');
  }
}
async function almacenesOpciones(userId, empresaId) {
  const scope = await (0,_shared_utils_empresaAccess_js__WEBPACK_IMPORTED_MODULE_5__/* .empresaScope */ .cR)(userId, empresaId);
  if (scope.vacio) return [];
  return _models_almacenes_js__WEBPACK_IMPORTED_MODULE_1__/* .Almacen */ .C.findAll({
    where: {
      empresa_id: scope.ids,
      activo: true
    },
    order: [['codigo', 'ASC']],
    attributes: ['id', 'codigo', 'nombre', 'es_default']
  });
}
async function deactivateAlmacen(id, userId) {
  const almacen = await getAlmacen(id, userId);
  almacen.activo = false;
  almacen.updated_at = new Date();
  await almacen.save();
  return almacen;
}
__webpack_async_result__();
} catch(e) { __webpack_async_result__(e); } });

/***/ },

/***/ 5841
(__webpack_module__, __webpack_exports__, __webpack_require__) {

__webpack_require__.a(__webpack_module__, async (__webpack_handle_async_dependencies__, __webpack_async_result__) => { try {
/* harmony export */ __webpack_require__.d(__webpack_exports__, {
/* harmony export */   Cf: () => (/* binding */ createCentroCosto),
/* harmony export */   Vi: () => (/* binding */ updateCentroCosto),
/* harmony export */   Xv: () => (/* binding */ listCentrosCosto),
/* harmony export */   ai: () => (/* binding */ deactivateCentroCosto),
/* harmony export */   b0: () => (/* binding */ centrosOpciones),
/* harmony export */   cp: () => (/* binding */ getCentroCosto)
/* harmony export */ });
/* harmony import */ var sequelize__WEBPACK_IMPORTED_MODULE_0__ = __webpack_require__(8265);
/* harmony import */ var _models_centros_costos_js__WEBPACK_IMPORTED_MODULE_1__ = __webpack_require__(721);
/* harmony import */ var _models_empresas_js__WEBPACK_IMPORTED_MODULE_2__ = __webpack_require__(2625);
/* harmony import */ var _shared_utils_listQuery_js__WEBPACK_IMPORTED_MODULE_3__ = __webpack_require__(3632);
/* harmony import */ var _shared_utils_toConflict_js__WEBPACK_IMPORTED_MODULE_4__ = __webpack_require__(997);
/* harmony import */ var _shared_utils_empresaAccess_js__WEBPACK_IMPORTED_MODULE_5__ = __webpack_require__(3657);
/* harmony import */ var _shared_utils_CustomError_js__WEBPACK_IMPORTED_MODULE_6__ = __webpack_require__(4835);
var __webpack_async_dependencies__ = __webpack_handle_async_dependencies__([_models_centros_costos_js__WEBPACK_IMPORTED_MODULE_1__, _models_empresas_js__WEBPACK_IMPORTED_MODULE_2__, _shared_utils_empresaAccess_js__WEBPACK_IMPORTED_MODULE_5__]);
([_models_centros_costos_js__WEBPACK_IMPORTED_MODULE_1__, _models_empresas_js__WEBPACK_IMPORTED_MODULE_2__, _shared_utils_empresaAccess_js__WEBPACK_IMPORTED_MODULE_5__] = __webpack_async_dependencies__.then ? (await __webpack_async_dependencies__)() : __webpack_async_dependencies__);







const centroInclude = [{
  model: _models_empresas_js__WEBPACK_IMPORTED_MODULE_2__.Empresa,
  as: 'empresa',
  attributes: ['id', 'nombre']
}];
async function listCentrosCosto(query, userId) {
  const scope = await (0,_shared_utils_empresaAccess_js__WEBPACK_IMPORTED_MODULE_5__/* .empresaScope */ .cR)(userId, query.empresa_id);
  const {
    page,
    limit,
    offset,
    where,
    order
  } = (0,_shared_utils_listQuery_js__WEBPACK_IMPORTED_MODULE_3__/* .parseListQuery */ .A)(query, {
    allowedFilters: ['activo'],
    allowedSorts: ['id', 'clave', 'nombre'],
    defaultSort: [['id', 'DESC']]
  });
  if (where.activo !== undefined) {
    where.activo = where.activo === true || ['true', '1'].includes(String(where.activo));
  }
  if (query.search) {
    const term = `%${query.search}%`;
    where[sequelize__WEBPACK_IMPORTED_MODULE_0__.Op.or] = [{
      nombre: {
        [sequelize__WEBPACK_IMPORTED_MODULE_0__.Op.like]: term
      }
    }, {
      clave: {
        [sequelize__WEBPACK_IMPORTED_MODULE_0__.Op.like]: term
      }
    }];
  }
  if (scope.vacio) return {
    rows: [],
    count: 0,
    page,
    limit
  };
  where.empresa_id = scope.ids;
  const {
    rows,
    count
  } = await _models_centros_costos_js__WEBPACK_IMPORTED_MODULE_1__/* .CentroCosto */ .K.findAndCountAll({
    where,
    order,
    limit,
    offset,
    include: centroInclude
  });
  return {
    rows,
    count,
    page,
    limit
  };
}
async function getCentroCosto(id, userId) {
  const centro = await _models_centros_costos_js__WEBPACK_IMPORTED_MODULE_1__/* .CentroCosto */ .K.findByPk(id, {
    include: centroInclude
  });
  if (!centro) throw new _shared_utils_CustomError_js__WEBPACK_IMPORTED_MODULE_6__/* .NotFoundError */ .m_('Centro de costo no encontrado', {
    id
  });
  await (0,_shared_utils_empresaAccess_js__WEBPACK_IMPORTED_MODULE_5__/* .assertEmpresaAsignada */ .Ky)(centro.empresa_id, userId);
  return centro;
}
async function createCentroCosto(data, userId) {
  await (0,_shared_utils_empresaAccess_js__WEBPACK_IMPORTED_MODULE_5__/* .assertEmpresaAsignada */ .Ky)(data.empresa_id, userId);
  try {
    const centro = await _models_centros_costos_js__WEBPACK_IMPORTED_MODULE_1__/* .CentroCosto */ .K.create(data);
    return getCentroCosto(centro.id, userId);
  } catch (error) {
    throw (0,_shared_utils_toConflict_js__WEBPACK_IMPORTED_MODULE_4__/* .toConflict */ .w)(error, 'La clave ya existe para esta empresa');
  }
}
async function updateCentroCosto(id, data, userId) {
  const centro = await getCentroCosto(id, userId);
  if (data.empresa_id !== undefined) {
    await (0,_shared_utils_empresaAccess_js__WEBPACK_IMPORTED_MODULE_5__/* .assertEmpresaAsignada */ .Ky)(data.empresa_id, userId);
  }
  Object.assign(centro, data);
  centro.updated_at = new Date();
  try {
    await centro.save();
    return getCentroCosto(id, userId);
  } catch (error) {
    throw (0,_shared_utils_toConflict_js__WEBPACK_IMPORTED_MODULE_4__/* .toConflict */ .w)(error, 'La clave ya existe para esta empresa');
  }
}
async function deactivateCentroCosto(id, userId) {
  const centro = await getCentroCosto(id, userId);
  centro.activo = false;
  centro.updated_at = new Date();
  await centro.save();
  return centro;
}
async function centrosOpciones(userId, empresaId) {
  const scope = await (0,_shared_utils_empresaAccess_js__WEBPACK_IMPORTED_MODULE_5__/* .empresaScope */ .cR)(userId, empresaId);
  if (scope.vacio) return [];
  return _models_centros_costos_js__WEBPACK_IMPORTED_MODULE_1__/* .CentroCosto */ .K.findAll({
    where: {
      empresa_id: scope.ids,
      activo: true
    },
    order: [['nombre', 'ASC']],
    attributes: ['id', 'clave', 'nombre']
  });
}
__webpack_async_result__();
} catch(e) { __webpack_async_result__(e); } });

/***/ },

/***/ 7521
(__webpack_module__, __webpack_exports__, __webpack_require__) {

__webpack_require__.a(__webpack_module__, async (__webpack_handle_async_dependencies__, __webpack_async_result__) => { try {
/* harmony export */ __webpack_require__.d(__webpack_exports__, {
/* harmony export */   E7: () => (/* binding */ listCondicionesPago),
/* harmony export */   Gq: () => (/* binding */ createCondicionPago),
/* harmony export */   H4: () => (/* binding */ condicionesOpciones),
/* harmony export */   iD: () => (/* binding */ deactivateCondicionPago),
/* harmony export */   iV: () => (/* binding */ getCondicionPago),
/* harmony export */   r: () => (/* binding */ updateCondicionPago)
/* harmony export */ });
/* harmony import */ var sequelize__WEBPACK_IMPORTED_MODULE_0__ = __webpack_require__(8265);
/* harmony import */ var _models_condiciones_pago_js__WEBPACK_IMPORTED_MODULE_1__ = __webpack_require__(5155);
/* harmony import */ var _shared_utils_listQuery_js__WEBPACK_IMPORTED_MODULE_2__ = __webpack_require__(3632);
/* harmony import */ var _shared_utils_toConflict_js__WEBPACK_IMPORTED_MODULE_3__ = __webpack_require__(997);
/* harmony import */ var _shared_utils_CustomError_js__WEBPACK_IMPORTED_MODULE_4__ = __webpack_require__(4835);
var __webpack_async_dependencies__ = __webpack_handle_async_dependencies__([_models_condiciones_pago_js__WEBPACK_IMPORTED_MODULE_1__]);
var __webpack_async_dependencies_result__ = (__webpack_async_dependencies__.then ? (await __webpack_async_dependencies__)() : __webpack_async_dependencies__);
_models_condiciones_pago_js__WEBPACK_IMPORTED_MODULE_1__ = __webpack_async_dependencies_result__[0];





async function listCondicionesPago(query = {}) {
  const {
    page,
    limit,
    offset,
    where,
    order
  } = (0,_shared_utils_listQuery_js__WEBPACK_IMPORTED_MODULE_2__/* .parseListQuery */ .A)(query, {
    allowedFilters: ['activo'],
    allowedSorts: ['nombre', 'dias_credito'],
    defaultSort: [['nombre', 'ASC']]
  });
  if (where.activo !== undefined) {
    where.activo = where.activo === true || ['true', '1'].includes(String(where.activo));
  }
  if (query.search) {
    where.nombre = {
      [sequelize__WEBPACK_IMPORTED_MODULE_0__.Op.like]: `%${query.search}%`
    };
  }
  const {
    rows,
    count
  } = await _models_condiciones_pago_js__WEBPACK_IMPORTED_MODULE_1__/* .CondicionPago */ .y.findAndCountAll({
    where,
    order,
    limit,
    offset
  });
  return {
    rows,
    count,
    page,
    limit
  };
}
async function getCondicionPago(id) {
  const condicion = await _models_condiciones_pago_js__WEBPACK_IMPORTED_MODULE_1__/* .CondicionPago */ .y.findByPk(id);
  if (!condicion) throw new _shared_utils_CustomError_js__WEBPACK_IMPORTED_MODULE_4__/* .NotFoundError */ .m_('Condición de pago no encontrada', {
    id
  });
  return condicion;
}
async function createCondicionPago(data) {
  try {
    return await _models_condiciones_pago_js__WEBPACK_IMPORTED_MODULE_1__/* .CondicionPago */ .y.create(data);
  } catch (error) {
    throw (0,_shared_utils_toConflict_js__WEBPACK_IMPORTED_MODULE_3__/* .toConflict */ .w)(error, 'La condición de pago ya existe');
  }
}
async function updateCondicionPago(id, data) {
  const condicion = await getCondicionPago(id);
  Object.assign(condicion, data);
  condicion.updated_at = new Date();
  try {
    await condicion.save();
    return condicion;
  } catch (error) {
    throw (0,_shared_utils_toConflict_js__WEBPACK_IMPORTED_MODULE_3__/* .toConflict */ .w)(error, 'La condición de pago ya existe');
  }
}
async function deactivateCondicionPago(id) {
  const condicion = await getCondicionPago(id);
  condicion.activo = false;
  condicion.updated_at = new Date();
  await condicion.save();
  return condicion;
}
async function condicionesOpciones() {
  return _models_condiciones_pago_js__WEBPACK_IMPORTED_MODULE_1__/* .CondicionPago */ .y.findAll({
    where: {
      activo: true
    },
    order: [['nombre', 'ASC']],
    attributes: ['id', 'nombre', 'dias_credito']
  });
}
__webpack_async_result__();
} catch(e) { __webpack_async_result__(e); } });

/***/ },

/***/ 3519
(__webpack_module__, __webpack_exports__, __webpack_require__) {

__webpack_require__.a(__webpack_module__, async (__webpack_handle_async_dependencies__, __webpack_async_result__) => { try {
/* harmony export */ __webpack_require__.d(__webpack_exports__, {
/* harmony export */   P: () => (/* binding */ empresasOpciones)
/* harmony export */ });
/* harmony import */ var _models_empresas_js__WEBPACK_IMPORTED_MODULE_0__ = __webpack_require__(2625);
/* harmony import */ var _shared_utils_empresaAccess_js__WEBPACK_IMPORTED_MODULE_1__ = __webpack_require__(3657);
var __webpack_async_dependencies__ = __webpack_handle_async_dependencies__([_models_empresas_js__WEBPACK_IMPORTED_MODULE_0__, _shared_utils_empresaAccess_js__WEBPACK_IMPORTED_MODULE_1__]);
([_models_empresas_js__WEBPACK_IMPORTED_MODULE_0__, _shared_utils_empresaAccess_js__WEBPACK_IMPORTED_MODULE_1__] = __webpack_async_dependencies__.then ? (await __webpack_async_dependencies__)() : __webpack_async_dependencies__);


async function empresasOpciones(userId) {
  const ids = await (0,_shared_utils_empresaAccess_js__WEBPACK_IMPORTED_MODULE_1__/* .empresaIdsDeUsuario */ .$u)(userId);
  if (!ids.length) return [];
  return _models_empresas_js__WEBPACK_IMPORTED_MODULE_0__.Empresa.findAll({
    where: {
      id: ids,
      activo: true
    },
    order: [['nombre', 'ASC']],
    attributes: ['id', 'nombre']
  });
}
__webpack_async_result__();
} catch(e) { __webpack_async_result__(e); } });

/***/ },

/***/ 9336
(__webpack_module__, __webpack_exports__, __webpack_require__) {

__webpack_require__.a(__webpack_module__, async (__webpack_handle_async_dependencies__, __webpack_async_result__) => { try {
/* harmony export */ __webpack_require__.d(__webpack_exports__, {
/* harmony export */   Gc: () => (/* binding */ listMonedas),
/* harmony export */   LD: () => (/* binding */ resolverMonedaYTipoCambio),
/* harmony export */   Zk: () => (/* binding */ getMoneda),
/* harmony export */   hZ: () => (/* binding */ createMoneda),
/* harmony export */   iv: () => (/* binding */ updateMoneda),
/* harmony export */   ps: () => (/* binding */ deactivateMoneda),
/* harmony export */   yn: () => (/* binding */ monedasOpciones)
/* harmony export */ });
/* harmony import */ var sequelize__WEBPACK_IMPORTED_MODULE_0__ = __webpack_require__(8265);
/* harmony import */ var _models_monedas_js__WEBPACK_IMPORTED_MODULE_1__ = __webpack_require__(9142);
/* harmony import */ var _shared_utils_listQuery_js__WEBPACK_IMPORTED_MODULE_2__ = __webpack_require__(3632);
/* harmony import */ var _shared_utils_toConflict_js__WEBPACK_IMPORTED_MODULE_3__ = __webpack_require__(997);
/* harmony import */ var _shared_utils_CustomError_js__WEBPACK_IMPORTED_MODULE_4__ = __webpack_require__(4835);
var __webpack_async_dependencies__ = __webpack_handle_async_dependencies__([_models_monedas_js__WEBPACK_IMPORTED_MODULE_1__]);
var __webpack_async_dependencies_result__ = (__webpack_async_dependencies__.then ? (await __webpack_async_dependencies__)() : __webpack_async_dependencies__);
_models_monedas_js__WEBPACK_IMPORTED_MODULE_1__ = __webpack_async_dependencies_result__[0];





async function listMonedas(query = {}) {
  const {
    page,
    limit,
    offset,
    where,
    order
  } = (0,_shared_utils_listQuery_js__WEBPACK_IMPORTED_MODULE_2__/* .parseListQuery */ .A)(query, {
    allowedFilters: ['activo'],
    allowedSorts: ['codigo', 'nombre'],
    defaultSort: [['codigo', 'ASC']]
  });
  if (where.activo !== undefined) {
    where.activo = where.activo === true || ['true', '1'].includes(String(where.activo));
  }
  if (query.search) {
    const term = `%${query.search}%`;
    where[sequelize__WEBPACK_IMPORTED_MODULE_0__.Op.or] = [{
      codigo: {
        [sequelize__WEBPACK_IMPORTED_MODULE_0__.Op.like]: term
      }
    }, {
      nombre: {
        [sequelize__WEBPACK_IMPORTED_MODULE_0__.Op.like]: term
      }
    }];
  }
  const {
    rows,
    count
  } = await _models_monedas_js__WEBPACK_IMPORTED_MODULE_1__/* .Moneda */ .j.findAndCountAll({
    where,
    order,
    limit,
    offset
  });
  return {
    rows,
    count,
    page,
    limit
  };
}
async function getMoneda(codigo) {
  const moneda = await _models_monedas_js__WEBPACK_IMPORTED_MODULE_1__/* .Moneda */ .j.findByPk(codigo);
  if (!moneda) throw new _shared_utils_CustomError_js__WEBPACK_IMPORTED_MODULE_4__/* .NotFoundError */ .m_('Moneda no encontrada', {
    codigo
  });
  return moneda;
}
async function resolverMonedaYTipoCambio(codigo) {
  const cod = String(codigo || 'MXN').trim().toUpperCase();
  const moneda = await _models_monedas_js__WEBPACK_IMPORTED_MODULE_1__/* .Moneda */ .j.findByPk(cod);
  if (!moneda) throw new _shared_utils_CustomError_js__WEBPACK_IMPORTED_MODULE_4__/* .NotFoundError */ .m_('Moneda no encontrada', {
    codigo: cod
  });
  if (!moneda.activo) throw new _shared_utils_CustomError_js__WEBPACK_IMPORTED_MODULE_4__/* .ValidationError */ .yI('La moneda está inactiva');
  if (cod === 'MXN') return {
    moneda: moneda.toJSON(),
    tipo_cambio_mxn: 1
  };
  const tipoCambio = Number(moneda.tipo_cambio_mxn);
  if (!(tipoCambio > 0)) {
    throw new _shared_utils_CustomError_js__WEBPACK_IMPORTED_MODULE_4__/* .ValidationError */ .yI(`Configura el tipo de cambio de ${cod} en el catálogo de Monedas`);
  }
  return {
    moneda: moneda.toJSON(),
    tipo_cambio_mxn: Number(tipoCambio.toFixed(4))
  };
}
async function createMoneda(data) {
  if (data.codigo === 'MXN') data.tipo_cambio_mxn = 1;
  try {
    return await _models_monedas_js__WEBPACK_IMPORTED_MODULE_1__/* .Moneda */ .j.create(data);
  } catch (error) {
    throw (0,_shared_utils_toConflict_js__WEBPACK_IMPORTED_MODULE_3__/* .toConflict */ .w)(error, 'La moneda ya existe');
  }
}
async function updateMoneda(codigo, data) {
  const moneda = await getMoneda(codigo);
  if (data.codigo !== undefined && data.codigo !== moneda.codigo) {
    throw new _shared_utils_CustomError_js__WEBPACK_IMPORTED_MODULE_4__/* .ValidationError */ .yI('El código de la moneda no se puede cambiar');
  }
  delete data.codigo;
  if (moneda.codigo === 'MXN') data.tipo_cambio_mxn = 1;
  Object.assign(moneda, data);
  try {
    await moneda.save();
    return moneda;
  } catch (error) {
    throw (0,_shared_utils_toConflict_js__WEBPACK_IMPORTED_MODULE_3__/* .toConflict */ .w)(error, 'La moneda ya existe');
  }
}
async function deactivateMoneda(codigo) {
  const moneda = await getMoneda(codigo);
  moneda.activo = false;
  await moneda.save();
  return moneda;
}
async function monedasOpciones() {
  return _models_monedas_js__WEBPACK_IMPORTED_MODULE_1__/* .Moneda */ .j.findAll({
    where: {
      activo: true
    },
    order: [['codigo', 'ASC']],
    attributes: ['codigo', 'nombre', 'simbolo', 'tipo_cambio_mxn']
  });
}
__webpack_async_result__();
} catch(e) { __webpack_async_result__(e); } });

/***/ },

/***/ 6544
(__webpack_module__, __webpack_exports__, __webpack_require__) {

__webpack_require__.a(__webpack_module__, async (__webpack_handle_async_dependencies__, __webpack_async_result__) => { try {
/* harmony export */ __webpack_require__.d(__webpack_exports__, {
/* harmony export */   C7: () => (/* binding */ addPrecioProducto),
/* harmony export */   RM: () => (/* binding */ deactivatePrecioProducto),
/* harmony export */   Wk: () => (/* binding */ listPrecioProductos),
/* harmony export */   YQ: () => (/* binding */ updatePrecioProducto),
/* harmony export */   cq: () => (/* binding */ updatePrecioServicio),
/* harmony export */   i_: () => (/* binding */ listPrecioServicios),
/* harmony export */   pY: () => (/* binding */ deactivatePrecioServicio),
/* harmony export */   s4: () => (/* binding */ addPrecioServicio)
/* harmony export */ });
/* harmony import */ var _models_proveedor_productos_js__WEBPACK_IMPORTED_MODULE_0__ = __webpack_require__(8157);
/* harmony import */ var _models_proveedor_servicios_js__WEBPACK_IMPORTED_MODULE_1__ = __webpack_require__(3249);
/* harmony import */ var _models_proveedores_js__WEBPACK_IMPORTED_MODULE_2__ = __webpack_require__(247);
/* harmony import */ var _models_productos_js__WEBPACK_IMPORTED_MODULE_3__ = __webpack_require__(8780);
/* harmony import */ var _models_servicios_js__WEBPACK_IMPORTED_MODULE_4__ = __webpack_require__(2872);
/* harmony import */ var _shared_utils_toConflict_js__WEBPACK_IMPORTED_MODULE_5__ = __webpack_require__(997);
/* harmony import */ var _shared_utils_empresaAccess_js__WEBPACK_IMPORTED_MODULE_6__ = __webpack_require__(3657);
/* harmony import */ var _shared_utils_CustomError_js__WEBPACK_IMPORTED_MODULE_7__ = __webpack_require__(4835);
var __webpack_async_dependencies__ = __webpack_handle_async_dependencies__([_models_proveedor_productos_js__WEBPACK_IMPORTED_MODULE_0__, _models_proveedor_servicios_js__WEBPACK_IMPORTED_MODULE_1__, _models_proveedores_js__WEBPACK_IMPORTED_MODULE_2__, _models_productos_js__WEBPACK_IMPORTED_MODULE_3__, _models_servicios_js__WEBPACK_IMPORTED_MODULE_4__, _shared_utils_empresaAccess_js__WEBPACK_IMPORTED_MODULE_6__]);
([_models_proveedor_productos_js__WEBPACK_IMPORTED_MODULE_0__, _models_proveedor_servicios_js__WEBPACK_IMPORTED_MODULE_1__, _models_proveedores_js__WEBPACK_IMPORTED_MODULE_2__, _models_productos_js__WEBPACK_IMPORTED_MODULE_3__, _models_servicios_js__WEBPACK_IMPORTED_MODULE_4__, _shared_utils_empresaAccess_js__WEBPACK_IMPORTED_MODULE_6__] = __webpack_async_dependencies__.then ? (await __webpack_async_dependencies__)() : __webpack_async_dependencies__);








const productoInclude = [{
  model: _models_productos_js__WEBPACK_IMPORTED_MODULE_3__/* .Producto */ .z,
  as: 'producto',
  attributes: ['id', 'sku', 'nombre', 'empresa_id']
}];
const servicioInclude = [{
  model: _models_servicios_js__WEBPACK_IMPORTED_MODULE_4__/* .Servicio */ .T,
  as: 'servicio',
  attributes: ['id', 'codigo', 'nombre', 'empresa_id']
}];
const assertProveedor = async proveedorId => {
  const proveedor = await _models_proveedores_js__WEBPACK_IMPORTED_MODULE_2__/* .Proveedor */ .z.findByPk(proveedorId);
  if (!proveedor) throw new _shared_utils_CustomError_js__WEBPACK_IMPORTED_MODULE_7__/* .NotFoundError */ .m_('Proveedor no encontrado', {
    id: proveedorId
  });
  return proveedor;
};

// ---- Productos ----

async function listPrecioProductos(proveedorId, userId) {
  await assertProveedor(proveedorId);
  const empresaIds = await (0,_shared_utils_empresaAccess_js__WEBPACK_IMPORTED_MODULE_6__/* .empresaIdsDeUsuario */ .$u)(userId);
  if (!empresaIds.length) return [];
  const rows = await _models_proveedor_productos_js__WEBPACK_IMPORTED_MODULE_0__/* .ProveedorProducto */ .j.findAll({
    where: {
      proveedor_id: proveedorId
    },
    include: productoInclude,
    order: [['producto_id', 'ASC']]
  });
  return rows.filter(row => empresaIds.includes(row.producto.empresa_id));
}
async function addPrecioProducto(proveedorId, data, userId) {
  await assertProveedor(proveedorId);
  const producto = await _models_productos_js__WEBPACK_IMPORTED_MODULE_3__/* .Producto */ .z.findByPk(data.producto_id);
  if (!producto) throw new _shared_utils_CustomError_js__WEBPACK_IMPORTED_MODULE_7__/* .NotFoundError */ .m_('Producto no encontrado', {
    id: data.producto_id
  });
  await (0,_shared_utils_empresaAccess_js__WEBPACK_IMPORTED_MODULE_6__/* .assertEmpresaAsignada */ .Ky)(producto.empresa_id, userId);
  try {
    return await _models_proveedor_productos_js__WEBPACK_IMPORTED_MODULE_0__/* .ProveedorProducto */ .j.create({
      ...data,
      proveedor_id: proveedorId
    });
  } catch (error) {
    throw (0,_shared_utils_toConflict_js__WEBPACK_IMPORTED_MODULE_5__/* .toConflict */ .w)(error, 'Este producto ya tiene precio para este proveedor');
  }
}
async function updatePrecioProducto(proveedorId, productoId, data, userId) {
  await assertProveedor(proveedorId);
  const row = await _models_proveedor_productos_js__WEBPACK_IMPORTED_MODULE_0__/* .ProveedorProducto */ .j.findOne({
    where: {
      proveedor_id: proveedorId,
      producto_id: productoId
    },
    include: productoInclude
  });
  if (!row || row.proveedor_id !== Number(proveedorId)) {
    throw new _shared_utils_CustomError_js__WEBPACK_IMPORTED_MODULE_7__/* .NotFoundError */ .m_('Precio de producto no encontrado', {
      productoId
    });
  }
  await (0,_shared_utils_empresaAccess_js__WEBPACK_IMPORTED_MODULE_6__/* .assertEmpresaAsignada */ .Ky)(row.producto.empresa_id, userId);
  const {
    producto_id: _producto_id,
    ...fields
  } = data;
  Object.assign(row, fields);
  row.updated_at = new Date();
  try {
    await row.save();
    return row;
  } catch (error) {
    throw (0,_shared_utils_toConflict_js__WEBPACK_IMPORTED_MODULE_5__/* .toConflict */ .w)(error, 'No se pudo actualizar el precio');
  }
}
async function deactivatePrecioProducto(proveedorId, productoId, userId) {
  await assertProveedor(proveedorId);
  const row = await _models_proveedor_productos_js__WEBPACK_IMPORTED_MODULE_0__/* .ProveedorProducto */ .j.findOne({
    where: {
      proveedor_id: proveedorId,
      producto_id: productoId
    },
    include: productoInclude
  });
  if (!row || row.proveedor_id !== Number(proveedorId)) {
    throw new _shared_utils_CustomError_js__WEBPACK_IMPORTED_MODULE_7__/* .NotFoundError */ .m_('Precio de producto no encontrado', {
      productoId
    });
  }
  await (0,_shared_utils_empresaAccess_js__WEBPACK_IMPORTED_MODULE_6__/* .assertEmpresaAsignada */ .Ky)(row.producto.empresa_id, userId);
  row.activo = false;
  row.updated_at = new Date();
  await row.save();
  return row;
}

// ---- Servicios ----

async function listPrecioServicios(proveedorId, userId) {
  await assertProveedor(proveedorId);
  const empresaIds = await (0,_shared_utils_empresaAccess_js__WEBPACK_IMPORTED_MODULE_6__/* .empresaIdsDeUsuario */ .$u)(userId);
  if (!empresaIds.length) return [];
  const rows = await _models_proveedor_servicios_js__WEBPACK_IMPORTED_MODULE_1__/* .ProveedorServicio */ .b.findAll({
    where: {
      proveedor_id: proveedorId
    },
    include: servicioInclude,
    order: [['servicio_id', 'ASC']]
  });
  return rows.filter(row => empresaIds.includes(row.servicio.empresa_id));
}
async function addPrecioServicio(proveedorId, data, userId) {
  await assertProveedor(proveedorId);
  const servicio = await _models_servicios_js__WEBPACK_IMPORTED_MODULE_4__/* .Servicio */ .T.findByPk(data.servicio_id);
  if (!servicio) throw new _shared_utils_CustomError_js__WEBPACK_IMPORTED_MODULE_7__/* .NotFoundError */ .m_('Servicio no encontrado', {
    id: data.servicio_id
  });
  await (0,_shared_utils_empresaAccess_js__WEBPACK_IMPORTED_MODULE_6__/* .assertEmpresaAsignada */ .Ky)(servicio.empresa_id, userId);
  try {
    return await _models_proveedor_servicios_js__WEBPACK_IMPORTED_MODULE_1__/* .ProveedorServicio */ .b.create({
      ...data,
      proveedor_id: proveedorId
    });
  } catch (error) {
    throw (0,_shared_utils_toConflict_js__WEBPACK_IMPORTED_MODULE_5__/* .toConflict */ .w)(error, 'Este servicio ya tiene precio para este proveedor');
  }
}
async function updatePrecioServicio(proveedorId, servicioId, data, userId) {
  await assertProveedor(proveedorId);
  const row = await _models_proveedor_servicios_js__WEBPACK_IMPORTED_MODULE_1__/* .ProveedorServicio */ .b.findOne({
    where: {
      proveedor_id: proveedorId,
      servicio_id: servicioId
    },
    include: servicioInclude
  });
  if (!row || row.proveedor_id !== Number(proveedorId)) {
    throw new _shared_utils_CustomError_js__WEBPACK_IMPORTED_MODULE_7__/* .NotFoundError */ .m_('Precio de servicio no encontrado', {
      servicioId
    });
  }
  await (0,_shared_utils_empresaAccess_js__WEBPACK_IMPORTED_MODULE_6__/* .assertEmpresaAsignada */ .Ky)(row.servicio.empresa_id, userId);
  const {
    servicio_id: _servicio_id,
    ...fields
  } = data;
  Object.assign(row, fields);
  row.updated_at = new Date();
  try {
    await row.save();
    return row;
  } catch (error) {
    throw (0,_shared_utils_toConflict_js__WEBPACK_IMPORTED_MODULE_5__/* .toConflict */ .w)(error, 'No se pudo actualizar el precio');
  }
}
async function deactivatePrecioServicio(proveedorId, servicioId, userId) {
  await assertProveedor(proveedorId);
  const row = await _models_proveedor_servicios_js__WEBPACK_IMPORTED_MODULE_1__/* .ProveedorServicio */ .b.findOne({
    where: {
      proveedor_id: proveedorId,
      servicio_id: servicioId
    },
    include: servicioInclude
  });
  if (!row || row.proveedor_id !== Number(proveedorId)) {
    throw new _shared_utils_CustomError_js__WEBPACK_IMPORTED_MODULE_7__/* .NotFoundError */ .m_('Precio de servicio no encontrado', {
      servicioId
    });
  }
  await (0,_shared_utils_empresaAccess_js__WEBPACK_IMPORTED_MODULE_6__/* .assertEmpresaAsignada */ .Ky)(row.servicio.empresa_id, userId);
  row.activo = false;
  row.updated_at = new Date();
  await row.save();
  return row;
}
__webpack_async_result__();
} catch(e) { __webpack_async_result__(e); } });

/***/ },

/***/ 7222
(__webpack_module__, __webpack_exports__, __webpack_require__) {

__webpack_require__.a(__webpack_module__, async (__webpack_handle_async_dependencies__, __webpack_async_result__) => { try {
/* harmony export */ __webpack_require__.d(__webpack_exports__, {
/* harmony export */   Kh: () => (/* binding */ listProductos),
/* harmony export */   Lf: () => (/* binding */ createProducto),
/* harmony export */   ry: () => (/* binding */ getProducto),
/* harmony export */   sJ: () => (/* binding */ updateProducto),
/* harmony export */   t$: () => (/* binding */ deactivateProducto)
/* harmony export */ });
/* harmony import */ var sequelize__WEBPACK_IMPORTED_MODULE_0__ = __webpack_require__(8265);
/* harmony import */ var _models_productos_js__WEBPACK_IMPORTED_MODULE_1__ = __webpack_require__(8780);
/* harmony import */ var _models_empresas_js__WEBPACK_IMPORTED_MODULE_2__ = __webpack_require__(2625);
/* harmony import */ var _models_unidades_medidas_js__WEBPACK_IMPORTED_MODULE_3__ = __webpack_require__(4746);
/* harmony import */ var _shared_utils_listQuery_js__WEBPACK_IMPORTED_MODULE_4__ = __webpack_require__(3632);
/* harmony import */ var _shared_utils_toConflict_js__WEBPACK_IMPORTED_MODULE_5__ = __webpack_require__(997);
/* harmony import */ var _shared_utils_empresaAccess_js__WEBPACK_IMPORTED_MODULE_6__ = __webpack_require__(3657);
/* harmony import */ var _shared_utils_CustomError_js__WEBPACK_IMPORTED_MODULE_7__ = __webpack_require__(4835);
var __webpack_async_dependencies__ = __webpack_handle_async_dependencies__([_models_productos_js__WEBPACK_IMPORTED_MODULE_1__, _models_empresas_js__WEBPACK_IMPORTED_MODULE_2__, _models_unidades_medidas_js__WEBPACK_IMPORTED_MODULE_3__, _shared_utils_empresaAccess_js__WEBPACK_IMPORTED_MODULE_6__]);
([_models_productos_js__WEBPACK_IMPORTED_MODULE_1__, _models_empresas_js__WEBPACK_IMPORTED_MODULE_2__, _models_unidades_medidas_js__WEBPACK_IMPORTED_MODULE_3__, _shared_utils_empresaAccess_js__WEBPACK_IMPORTED_MODULE_6__] = __webpack_async_dependencies__.then ? (await __webpack_async_dependencies__)() : __webpack_async_dependencies__);








const productoInclude = [{
  model: _models_empresas_js__WEBPACK_IMPORTED_MODULE_2__.Empresa,
  as: 'empresa',
  attributes: ['id', 'nombre']
}, {
  model: _models_unidades_medidas_js__WEBPACK_IMPORTED_MODULE_3__/* .UnidadMedida */ .Q,
  as: 'unidadMedida',
  attributes: ['id', 'codigo', 'nombre']
}];
async function listProductos(query, userId) {
  const scope = await (0,_shared_utils_empresaAccess_js__WEBPACK_IMPORTED_MODULE_6__/* .empresaScope */ .cR)(userId, query.empresa_id);
  const {
    page,
    limit,
    offset,
    where,
    order
  } = (0,_shared_utils_listQuery_js__WEBPACK_IMPORTED_MODULE_4__/* .parseListQuery */ .A)(query, {
    allowedFilters: ['activo'],
    allowedSorts: ['id', 'nombre', 'sku'],
    defaultSort: [['id', 'DESC']]
  });
  if (where.activo !== undefined) {
    where.activo = where.activo === true || ['true', '1'].includes(String(where.activo));
  }
  if (query.search) {
    const term = `%${query.search}%`;
    where[sequelize__WEBPACK_IMPORTED_MODULE_0__.Op.or] = [{
      nombre: {
        [sequelize__WEBPACK_IMPORTED_MODULE_0__.Op.like]: term
      }
    }, {
      sku: {
        [sequelize__WEBPACK_IMPORTED_MODULE_0__.Op.like]: term
      }
    }];
  }
  if (scope.vacio) return {
    rows: [],
    count: 0,
    page,
    limit
  };
  where.empresa_id = scope.ids;
  const {
    rows,
    count
  } = await _models_productos_js__WEBPACK_IMPORTED_MODULE_1__/* .Producto */ .z.findAndCountAll({
    where,
    order,
    limit,
    offset,
    include: productoInclude
  });
  return {
    rows,
    count,
    page,
    limit
  };
}
async function getProducto(id, userId) {
  const producto = await _models_productos_js__WEBPACK_IMPORTED_MODULE_1__/* .Producto */ .z.findByPk(id, {
    include: productoInclude
  });
  if (!producto) throw new _shared_utils_CustomError_js__WEBPACK_IMPORTED_MODULE_7__/* .NotFoundError */ .m_('Producto no encontrado', {
    id
  });
  await (0,_shared_utils_empresaAccess_js__WEBPACK_IMPORTED_MODULE_6__/* .assertEmpresaAsignada */ .Ky)(producto.empresa_id, userId);
  return producto;
}
async function createProducto(data, userId) {
  await (0,_shared_utils_empresaAccess_js__WEBPACK_IMPORTED_MODULE_6__/* .assertEmpresaAsignada */ .Ky)(data.empresa_id, userId);
  try {
    const producto = await _models_productos_js__WEBPACK_IMPORTED_MODULE_1__/* .Producto */ .z.create(data);
    return getProducto(producto.id, userId);
  } catch (error) {
    throw (0,_shared_utils_toConflict_js__WEBPACK_IMPORTED_MODULE_5__/* .toConflict */ .w)(error, 'El SKU ya existe para esta empresa');
  }
}
async function updateProducto(id, data, userId) {
  const producto = await getProducto(id, userId);
  if (data.empresa_id !== undefined) {
    await (0,_shared_utils_empresaAccess_js__WEBPACK_IMPORTED_MODULE_6__/* .assertEmpresaAsignada */ .Ky)(data.empresa_id, userId);
  }
  Object.assign(producto, data);
  producto.updated_at = new Date();
  try {
    await producto.save();
    return getProducto(id, userId);
  } catch (error) {
    throw (0,_shared_utils_toConflict_js__WEBPACK_IMPORTED_MODULE_5__/* .toConflict */ .w)(error, 'El SKU ya existe para esta empresa');
  }
}
async function deactivateProducto(id, userId) {
  const producto = await getProducto(id, userId);
  producto.activo = false;
  producto.updated_at = new Date();
  await producto.save();
  return producto;
}
__webpack_async_result__();
} catch(e) { __webpack_async_result__(e); } });

/***/ },

/***/ 6585
(__webpack_module__, __webpack_exports__, __webpack_require__) {

__webpack_require__.a(__webpack_module__, async (__webpack_handle_async_dependencies__, __webpack_async_result__) => { try {
/* harmony export */ __webpack_require__.d(__webpack_exports__, {
/* harmony export */   Fr: () => (/* binding */ proveedoresOpciones),
/* harmony export */   Pt: () => (/* binding */ subirAnexoProveedor),
/* harmony export */   Rv: () => (/* binding */ obtenerAnexoProveedor),
/* harmony export */   TJ: () => (/* binding */ eliminarAnexoProveedor),
/* harmony export */   V_: () => (/* binding */ createProveedor),
/* harmony export */   WL: () => (/* binding */ updateProveedor),
/* harmony export */   XR: () => (/* binding */ listProveedores),
/* harmony export */   Zh: () => (/* binding */ deactivateProveedor),
/* harmony export */   je: () => (/* binding */ getProveedor)
/* harmony export */ });
/* harmony import */ var sequelize__WEBPACK_IMPORTED_MODULE_0__ = __webpack_require__(8265);
/* harmony import */ var _models_proveedores_js__WEBPACK_IMPORTED_MODULE_1__ = __webpack_require__(247);
/* harmony import */ var _models_condiciones_pago_js__WEBPACK_IMPORTED_MODULE_2__ = __webpack_require__(5155);
/* harmony import */ var _shared_utils_listQuery_js__WEBPACK_IMPORTED_MODULE_3__ = __webpack_require__(3632);
/* harmony import */ var _shared_utils_toConflict_js__WEBPACK_IMPORTED_MODULE_4__ = __webpack_require__(997);
/* harmony import */ var node_fs_promises__WEBPACK_IMPORTED_MODULE_5__ = __webpack_require__(8298);
/* harmony import */ var _shared_utils_CustomError_js__WEBPACK_IMPORTED_MODULE_6__ = __webpack_require__(4835);
/* harmony import */ var _shared_utils_documentosArchivo_js__WEBPACK_IMPORTED_MODULE_7__ = __webpack_require__(2372);
var __webpack_async_dependencies__ = __webpack_handle_async_dependencies__([_models_proveedores_js__WEBPACK_IMPORTED_MODULE_1__, _models_condiciones_pago_js__WEBPACK_IMPORTED_MODULE_2__]);
([_models_proveedores_js__WEBPACK_IMPORTED_MODULE_1__, _models_condiciones_pago_js__WEBPACK_IMPORTED_MODULE_2__] = __webpack_async_dependencies__.then ? (await __webpack_async_dependencies__)() : __webpack_async_dependencies__);








const proveedorInclude = [{
  model: _models_condiciones_pago_js__WEBPACK_IMPORTED_MODULE_2__/* .CondicionPago */ .y,
  as: 'condicionPago',
  attributes: ['id', 'nombre', 'dias_credito']
}];
async function listProveedores(query = {}) {
  const {
    page,
    limit,
    offset,
    where,
    order
  } = (0,_shared_utils_listQuery_js__WEBPACK_IMPORTED_MODULE_3__/* .parseListQuery */ .A)(query, {
    allowedFilters: ['activo'],
    allowedSorts: ['id', 'razon_social', 'rfc'],
    defaultSort: [['id', 'DESC']]
  });
  if (where.activo !== undefined) {
    where.activo = where.activo === true || ['true', '1'].includes(String(where.activo));
  }
  if (query.search) {
    const term = `%${query.search}%`;
    where[sequelize__WEBPACK_IMPORTED_MODULE_0__.Op.or] = [{
      razon_social: {
        [sequelize__WEBPACK_IMPORTED_MODULE_0__.Op.like]: term
      }
    }, {
      nombre_comercial: {
        [sequelize__WEBPACK_IMPORTED_MODULE_0__.Op.like]: term
      }
    }, {
      rfc: {
        [sequelize__WEBPACK_IMPORTED_MODULE_0__.Op.like]: term
      }
    }];
  }
  const {
    rows,
    count
  } = await _models_proveedores_js__WEBPACK_IMPORTED_MODULE_1__/* .Proveedor */ .z.findAndCountAll({
    where,
    order,
    limit,
    offset,
    include: proveedorInclude
  });
  return {
    rows,
    count,
    page,
    limit
  };
}
async function getProveedor(id) {
  const proveedor = await _models_proveedores_js__WEBPACK_IMPORTED_MODULE_1__/* .Proveedor */ .z.findByPk(id, {
    include: proveedorInclude
  });
  if (!proveedor) throw new _shared_utils_CustomError_js__WEBPACK_IMPORTED_MODULE_6__/* .NotFoundError */ .m_('Proveedor no encontrado', {
    id
  });
  return proveedor;
}
async function createProveedor(data, userId) {
  try {
    const proveedor = await _models_proveedores_js__WEBPACK_IMPORTED_MODULE_1__/* .Proveedor */ .z.create({
      ...data,
      created_by: userId ?? null
    });
    return getProveedor(proveedor.id);
  } catch (error) {
    throw (0,_shared_utils_toConflict_js__WEBPACK_IMPORTED_MODULE_4__/* .toConflict */ .w)(error, 'El RFC ya existe');
  }
}
async function updateProveedor(id, data, userId) {
  const proveedor = await getProveedor(id);
  Object.assign(proveedor, data);
  proveedor.updated_at = new Date();
  if (userId !== undefined) proveedor.updated_by = userId;
  try {
    await proveedor.save();
    return getProveedor(id);
  } catch (error) {
    throw (0,_shared_utils_toConflict_js__WEBPACK_IMPORTED_MODULE_4__/* .toConflict */ .w)(error, 'El RFC ya existe');
  }
}
async function deactivateProveedor(id, userId) {
  const proveedor = await getProveedor(id);
  proveedor.activo = false;
  proveedor.updated_at = new Date();
  if (userId !== undefined) proveedor.deleted_by = userId;
  await proveedor.save();
  return proveedor;
}
async function subirAnexoProveedor(id, archivo, userId) {
  let buffer = archivo?.data?.length ? archivo.data : null;
  if (!buffer && archivo?.tempFilePath) {
    try {
      buffer = await (0,node_fs_promises__WEBPACK_IMPORTED_MODULE_5__.readFile)(archivo.tempFilePath);
    } catch {
      buffer = null;
    } finally {
      await (0,_shared_utils_documentosArchivo_js__WEBPACK_IMPORTED_MODULE_7__/* .borrarArchivo */ .VR)(archivo.tempFilePath);
    }
  }
  if (!buffer?.length) throw new _shared_utils_CustomError_js__WEBPACK_IMPORTED_MODULE_6__/* .ValidationError */ .yI('Debe enviar un archivo');
  if (buffer.length > _shared_utils_documentosArchivo_js__WEBPACK_IMPORTED_MODULE_7__/* .MAX_BYTES_DOCUMENTO */ .eg) {
    throw new _shared_utils_CustomError_js__WEBPACK_IMPORTED_MODULE_6__/* .ValidationError */ .yI('El archivo excede el máximo de 10 MB');
  }
  const detectado = await (0,_shared_utils_documentosArchivo_js__WEBPACK_IMPORTED_MODULE_7__/* .detectarDocumento */ .h0)(buffer);
  if (!detectado) throw new _shared_utils_CustomError_js__WEBPACK_IMPORTED_MODULE_6__/* .ValidationError */ .yI('Solo se aceptan archivos PDF, XML o imagen');
  const proveedor = await getProveedor(id);
  const rutaAnterior = proveedor.anexo_ruta ? (0,_shared_utils_documentosArchivo_js__WEBPACK_IMPORTED_MODULE_7__/* .rutaAbsolutaDe */ .Fw)(proveedor.anexo_ruta) : null;
  const guardado = await (0,_shared_utils_documentosArchivo_js__WEBPACK_IMPORTED_MODULE_7__/* .guardarArchivo */ .$K)('proveedores', proveedor.id, detectado.tipo, buffer);
  proveedor.anexo_nombre = (0,_shared_utils_documentosArchivo_js__WEBPACK_IMPORTED_MODULE_7__/* .nombreSeguro */ .rE)(archivo.name);
  proveedor.anexo_ruta = guardado.rutaRelativa;
  proveedor.anexo_mime = detectado.mime;
  proveedor.updated_at = new Date();
  if (userId !== undefined) proveedor.updated_by = userId;
  await proveedor.save();
  if (rutaAnterior && rutaAnterior !== guardado.rutaAbsoluta) await (0,_shared_utils_documentosArchivo_js__WEBPACK_IMPORTED_MODULE_7__/* .borrarArchivo */ .VR)(rutaAnterior);
  return getProveedor(id);
}
async function obtenerAnexoProveedor(id) {
  const proveedor = await getProveedor(id);
  if (!proveedor.anexo_ruta) throw new _shared_utils_CustomError_js__WEBPACK_IMPORTED_MODULE_6__/* .NotFoundError */ .m_('El proveedor no tiene anexo', {
    id
  });
  return {
    rutaAbsoluta: (0,_shared_utils_documentosArchivo_js__WEBPACK_IMPORTED_MODULE_7__/* .rutaAbsolutaDe */ .Fw)(proveedor.anexo_ruta),
    nombreDescarga: (0,_shared_utils_documentosArchivo_js__WEBPACK_IMPORTED_MODULE_7__/* .nombreSeguro */ .rE)(proveedor.anexo_nombre || 'anexo'),
    mime: proveedor.anexo_mime || 'application/octet-stream'
  };
}
async function eliminarAnexoProveedor(id, userId) {
  const proveedor = await getProveedor(id);
  const ruta = proveedor.anexo_ruta ? (0,_shared_utils_documentosArchivo_js__WEBPACK_IMPORTED_MODULE_7__/* .rutaAbsolutaDe */ .Fw)(proveedor.anexo_ruta) : null;
  proveedor.anexo_nombre = null;
  proveedor.anexo_ruta = null;
  proveedor.anexo_mime = null;
  proveedor.updated_at = new Date();
  if (userId !== undefined) proveedor.updated_by = userId;
  await proveedor.save();
  if (ruta) await (0,_shared_utils_documentosArchivo_js__WEBPACK_IMPORTED_MODULE_7__/* .borrarArchivo */ .VR)(ruta);
  return getProveedor(id);
}
async function proveedoresOpciones() {
  return _models_proveedores_js__WEBPACK_IMPORTED_MODULE_1__/* .Proveedor */ .z.findAll({
    where: {
      activo: true
    },
    order: [['razon_social', 'ASC']],
    attributes: ['id', 'razon_social', 'nombre_comercial']
  });
}
__webpack_async_result__();
} catch(e) { __webpack_async_result__(e); } });

/***/ },

/***/ 6718
(__webpack_module__, __webpack_exports__, __webpack_require__) {

__webpack_require__.a(__webpack_module__, async (__webpack_handle_async_dependencies__, __webpack_async_result__) => { try {
/* harmony export */ __webpack_require__.d(__webpack_exports__, {
/* harmony export */   o: () => (/* binding */ productosOpciones),
/* harmony export */   s: () => (/* binding */ serviciosOpciones)
/* harmony export */ });
/* harmony import */ var _models_productos_js__WEBPACK_IMPORTED_MODULE_0__ = __webpack_require__(8780);
/* harmony import */ var _models_servicios_js__WEBPACK_IMPORTED_MODULE_1__ = __webpack_require__(2872);
/* harmony import */ var _models_empresas_js__WEBPACK_IMPORTED_MODULE_2__ = __webpack_require__(2625);
/* harmony import */ var _shared_utils_empresaAccess_js__WEBPACK_IMPORTED_MODULE_3__ = __webpack_require__(3657);
var __webpack_async_dependencies__ = __webpack_handle_async_dependencies__([_models_productos_js__WEBPACK_IMPORTED_MODULE_0__, _models_servicios_js__WEBPACK_IMPORTED_MODULE_1__, _models_empresas_js__WEBPACK_IMPORTED_MODULE_2__, _shared_utils_empresaAccess_js__WEBPACK_IMPORTED_MODULE_3__]);
([_models_productos_js__WEBPACK_IMPORTED_MODULE_0__, _models_servicios_js__WEBPACK_IMPORTED_MODULE_1__, _models_empresas_js__WEBPACK_IMPORTED_MODULE_2__, _shared_utils_empresaAccess_js__WEBPACK_IMPORTED_MODULE_3__] = __webpack_async_dependencies__.then ? (await __webpack_async_dependencies__)() : __webpack_async_dependencies__);




const empresaInclude = [{
  model: _models_empresas_js__WEBPACK_IMPORTED_MODULE_2__.Empresa,
  as: 'empresa',
  attributes: ['id', 'nombre']
}];

// empresaId opcional: si viene, se filtra a esa empresa (solo si el usuario la tiene
// asignada; si no, lista vacía — nunca filtra a empresas ajenas al usuario).
const scopeIds = async (userId, empresaId) => {
  const ids = await (0,_shared_utils_empresaAccess_js__WEBPACK_IMPORTED_MODULE_3__/* .empresaIdsDeUsuario */ .$u)(userId);
  if (!empresaId) return ids;
  return ids.filter(id => String(id) === String(empresaId));
};
async function productosOpciones(userId, empresaId) {
  const ids = await scopeIds(userId, empresaId);
  if (!ids.length) return [];
  return _models_productos_js__WEBPACK_IMPORTED_MODULE_0__/* .Producto */ .z.findAll({
    where: {
      empresa_id: ids,
      activo: true
    },
    order: [['nombre', 'ASC']],
    attributes: ['id', 'sku', 'nombre', 'descripcion', 'unidad_medida_id', 'controla_inventario'],
    include: empresaInclude
  });
}
async function serviciosOpciones(userId, empresaId) {
  const ids = await scopeIds(userId, empresaId);
  if (!ids.length) return [];
  return _models_servicios_js__WEBPACK_IMPORTED_MODULE_1__/* .Servicio */ .T.findAll({
    where: {
      empresa_id: ids,
      activo: true
    },
    order: [['nombre', 'ASC']],
    attributes: ['id', 'codigo', 'nombre', 'descripcion', 'unidad_medida_id'],
    include: empresaInclude
  });
}
__webpack_async_result__();
} catch(e) { __webpack_async_result__(e); } });

/***/ },

/***/ 6198
(__webpack_module__, __webpack_exports__, __webpack_require__) {

__webpack_require__.a(__webpack_module__, async (__webpack_handle_async_dependencies__, __webpack_async_result__) => { try {
/* harmony export */ __webpack_require__.d(__webpack_exports__, {
/* harmony export */   Hc: () => (/* binding */ deactivateServicio),
/* harmony export */   K0: () => (/* binding */ updateServicio),
/* harmony export */   Kf: () => (/* binding */ listServicios),
/* harmony export */   ds: () => (/* binding */ createServicio),
/* harmony export */   t9: () => (/* binding */ getServicio)
/* harmony export */ });
/* harmony import */ var sequelize__WEBPACK_IMPORTED_MODULE_0__ = __webpack_require__(8265);
/* harmony import */ var _models_servicios_js__WEBPACK_IMPORTED_MODULE_1__ = __webpack_require__(2872);
/* harmony import */ var _models_empresas_js__WEBPACK_IMPORTED_MODULE_2__ = __webpack_require__(2625);
/* harmony import */ var _shared_utils_listQuery_js__WEBPACK_IMPORTED_MODULE_3__ = __webpack_require__(3632);
/* harmony import */ var _shared_utils_toConflict_js__WEBPACK_IMPORTED_MODULE_4__ = __webpack_require__(997);
/* harmony import */ var _shared_utils_empresaAccess_js__WEBPACK_IMPORTED_MODULE_5__ = __webpack_require__(3657);
/* harmony import */ var _shared_utils_CustomError_js__WEBPACK_IMPORTED_MODULE_6__ = __webpack_require__(4835);
var __webpack_async_dependencies__ = __webpack_handle_async_dependencies__([_models_servicios_js__WEBPACK_IMPORTED_MODULE_1__, _models_empresas_js__WEBPACK_IMPORTED_MODULE_2__, _shared_utils_empresaAccess_js__WEBPACK_IMPORTED_MODULE_5__]);
([_models_servicios_js__WEBPACK_IMPORTED_MODULE_1__, _models_empresas_js__WEBPACK_IMPORTED_MODULE_2__, _shared_utils_empresaAccess_js__WEBPACK_IMPORTED_MODULE_5__] = __webpack_async_dependencies__.then ? (await __webpack_async_dependencies__)() : __webpack_async_dependencies__);







const servicioInclude = [{
  model: _models_empresas_js__WEBPACK_IMPORTED_MODULE_2__.Empresa,
  as: 'empresa',
  attributes: ['id', 'nombre']
}];
async function listServicios(query, userId) {
  const scope = await (0,_shared_utils_empresaAccess_js__WEBPACK_IMPORTED_MODULE_5__/* .empresaScope */ .cR)(userId, query.empresa_id);
  const {
    page,
    limit,
    offset,
    where,
    order
  } = (0,_shared_utils_listQuery_js__WEBPACK_IMPORTED_MODULE_3__/* .parseListQuery */ .A)(query, {
    allowedFilters: ['activo'],
    allowedSorts: ['id', 'nombre', 'codigo'],
    defaultSort: [['id', 'DESC']]
  });
  if (where.activo !== undefined) {
    where.activo = where.activo === true || ['true', '1'].includes(String(where.activo));
  }
  if (query.search) {
    const term = `%${query.search}%`;
    where[sequelize__WEBPACK_IMPORTED_MODULE_0__.Op.or] = [{
      nombre: {
        [sequelize__WEBPACK_IMPORTED_MODULE_0__.Op.like]: term
      }
    }, {
      codigo: {
        [sequelize__WEBPACK_IMPORTED_MODULE_0__.Op.like]: term
      }
    }];
  }
  if (scope.vacio) return {
    rows: [],
    count: 0,
    page,
    limit
  };
  where.empresa_id = scope.ids;
  const {
    rows,
    count
  } = await _models_servicios_js__WEBPACK_IMPORTED_MODULE_1__/* .Servicio */ .T.findAndCountAll({
    where,
    order,
    limit,
    offset,
    include: servicioInclude
  });
  return {
    rows,
    count,
    page,
    limit
  };
}
async function getServicio(id, userId) {
  const servicio = await _models_servicios_js__WEBPACK_IMPORTED_MODULE_1__/* .Servicio */ .T.findByPk(id, {
    include: servicioInclude
  });
  if (!servicio) throw new _shared_utils_CustomError_js__WEBPACK_IMPORTED_MODULE_6__/* .NotFoundError */ .m_('Servicio no encontrado', {
    id
  });
  await (0,_shared_utils_empresaAccess_js__WEBPACK_IMPORTED_MODULE_5__/* .assertEmpresaAsignada */ .Ky)(servicio.empresa_id, userId);
  return servicio;
}
async function createServicio(data, userId) {
  await (0,_shared_utils_empresaAccess_js__WEBPACK_IMPORTED_MODULE_5__/* .assertEmpresaAsignada */ .Ky)(data.empresa_id, userId);
  try {
    const servicio = await _models_servicios_js__WEBPACK_IMPORTED_MODULE_1__/* .Servicio */ .T.create(data);
    return getServicio(servicio.id, userId);
  } catch (error) {
    throw (0,_shared_utils_toConflict_js__WEBPACK_IMPORTED_MODULE_4__/* .toConflict */ .w)(error, 'El código ya existe para esta empresa');
  }
}
async function updateServicio(id, data, userId) {
  const servicio = await getServicio(id, userId);
  if (data.empresa_id !== undefined) {
    await (0,_shared_utils_empresaAccess_js__WEBPACK_IMPORTED_MODULE_5__/* .assertEmpresaAsignada */ .Ky)(data.empresa_id, userId);
  }
  Object.assign(servicio, data);
  servicio.updated_at = new Date();
  try {
    await servicio.save();
    return getServicio(id, userId);
  } catch (error) {
    throw (0,_shared_utils_toConflict_js__WEBPACK_IMPORTED_MODULE_4__/* .toConflict */ .w)(error, 'El código ya existe para esta empresa');
  }
}
async function deactivateServicio(id, userId) {
  const servicio = await getServicio(id, userId);
  servicio.activo = false;
  servicio.updated_at = new Date();
  await servicio.save();
  return servicio;
}
__webpack_async_result__();
} catch(e) { __webpack_async_result__(e); } });

/***/ },

/***/ 3411
(__webpack_module__, __webpack_exports__, __webpack_require__) {

__webpack_require__.a(__webpack_module__, async (__webpack_handle_async_dependencies__, __webpack_async_result__) => { try {
/* harmony export */ __webpack_require__.d(__webpack_exports__, {
/* harmony export */   AJ: () => (/* binding */ getTemporada),
/* harmony export */   BA: () => (/* binding */ temporadasOpciones),
/* harmony export */   Eg: () => (/* binding */ createTemporada),
/* harmony export */   eI: () => (/* binding */ deactivateTemporada),
/* harmony export */   lm: () => (/* binding */ updateTemporada),
/* harmony export */   qB: () => (/* binding */ assertTemporadaActiva),
/* harmony export */   x3: () => (/* binding */ listTemporadas)
/* harmony export */ });
/* harmony import */ var sequelize__WEBPACK_IMPORTED_MODULE_0__ = __webpack_require__(8265);
/* harmony import */ var _models_temporadas_js__WEBPACK_IMPORTED_MODULE_1__ = __webpack_require__(8499);
/* harmony import */ var _shared_utils_listQuery_js__WEBPACK_IMPORTED_MODULE_2__ = __webpack_require__(3632);
/* harmony import */ var _shared_utils_toConflict_js__WEBPACK_IMPORTED_MODULE_3__ = __webpack_require__(997);
/* harmony import */ var _shared_utils_CustomError_js__WEBPACK_IMPORTED_MODULE_4__ = __webpack_require__(4835);
var __webpack_async_dependencies__ = __webpack_handle_async_dependencies__([_models_temporadas_js__WEBPACK_IMPORTED_MODULE_1__]);
var __webpack_async_dependencies_result__ = (__webpack_async_dependencies__.then ? (await __webpack_async_dependencies__)() : __webpack_async_dependencies__);
_models_temporadas_js__WEBPACK_IMPORTED_MODULE_1__ = __webpack_async_dependencies_result__[0];





async function listTemporadas(query = {}) {
  const {
    page,
    limit,
    offset,
    where,
    order
  } = (0,_shared_utils_listQuery_js__WEBPACK_IMPORTED_MODULE_2__/* .parseListQuery */ .A)(query, {
    allowedFilters: ['activo'],
    allowedSorts: ['temporada'],
    defaultSort: [['temporada', 'ASC']]
  });
  if (where.activo !== undefined) {
    where.activo = where.activo === true || ['true', '1'].includes(String(where.activo));
  }
  if (query.search) {
    where.temporada = {
      [sequelize__WEBPACK_IMPORTED_MODULE_0__.Op.like]: `%${query.search}%`
    };
  }
  const {
    rows,
    count
  } = await _models_temporadas_js__WEBPACK_IMPORTED_MODULE_1__/* .Temporada */ .S.findAndCountAll({
    where,
    order,
    limit,
    offset
  });
  return {
    rows,
    count,
    page,
    limit
  };
}
async function getTemporada(id) {
  const temporada = await _models_temporadas_js__WEBPACK_IMPORTED_MODULE_1__/* .Temporada */ .S.findByPk(id);
  if (!temporada) throw new _shared_utils_CustomError_js__WEBPACK_IMPORTED_MODULE_4__/* .NotFoundError */ .m_('Temporada no encontrada', {
    id
  });
  return temporada;
}
async function assertTemporadaActiva(temporadaId) {
  if (temporadaId == null) {
    throw new _shared_utils_CustomError_js__WEBPACK_IMPORTED_MODULE_4__/* .ValidationError */ .yI('temporada_id es requerido');
  }
  const temporada = await _models_temporadas_js__WEBPACK_IMPORTED_MODULE_1__/* .Temporada */ .S.findByPk(temporadaId);
  if (!temporada) throw new _shared_utils_CustomError_js__WEBPACK_IMPORTED_MODULE_4__/* .ValidationError */ .yI('La temporada no existe');
  if (!temporada.activo) throw new _shared_utils_CustomError_js__WEBPACK_IMPORTED_MODULE_4__/* .ValidationError */ .yI('La temporada está inactiva');
  return temporada;
}
async function createTemporada(data) {
  try {
    return await _models_temporadas_js__WEBPACK_IMPORTED_MODULE_1__/* .Temporada */ .S.create(data);
  } catch (error) {
    throw (0,_shared_utils_toConflict_js__WEBPACK_IMPORTED_MODULE_3__/* .toConflict */ .w)(error, 'La temporada ya existe');
  }
}
async function updateTemporada(id, data) {
  const temporada = await getTemporada(id);
  if (data.temporada !== undefined && data.temporada !== temporada.temporada) {
    throw new _shared_utils_CustomError_js__WEBPACK_IMPORTED_MODULE_4__/* .ValidationError */ .yI('La temporada no se puede cambiar');
  }
  delete data.temporada;
  Object.assign(temporada, data);
  temporada.updated_at = new Date();
  try {
    await temporada.save();
    return temporada;
  } catch (error) {
    throw (0,_shared_utils_toConflict_js__WEBPACK_IMPORTED_MODULE_3__/* .toConflict */ .w)(error, 'La temporada ya existe');
  }
}
async function deactivateTemporada(id) {
  const temporada = await getTemporada(id);
  temporada.activo = false;
  temporada.updated_at = new Date();
  await temporada.save();
  return temporada;
}
async function temporadasOpciones() {
  return _models_temporadas_js__WEBPACK_IMPORTED_MODULE_1__/* .Temporada */ .S.findAll({
    where: {
      activo: true
    },
    order: [['temporada', 'ASC']],
    attributes: ['id', 'temporada']
  });
}
__webpack_async_result__();
} catch(e) { __webpack_async_result__(e); } });

/***/ },

/***/ 9346
(__webpack_module__, __webpack_exports__, __webpack_require__) {

__webpack_require__.a(__webpack_module__, async (__webpack_handle_async_dependencies__, __webpack_async_result__) => { try {
/* harmony export */ __webpack_require__.d(__webpack_exports__, {
/* harmony export */   $9: () => (/* binding */ updateUnidadMedida),
/* harmony export */   GP: () => (/* binding */ deactivateUnidadMedida),
/* harmony export */   OS: () => (/* binding */ createUnidadMedida),
/* harmony export */   Qx: () => (/* binding */ listUnidadesMedida),
/* harmony export */   S5: () => (/* binding */ getUnidadMedida),
/* harmony export */   k1: () => (/* binding */ unidadesOpciones)
/* harmony export */ });
/* harmony import */ var sequelize__WEBPACK_IMPORTED_MODULE_0__ = __webpack_require__(8265);
/* harmony import */ var _models_unidades_medidas_js__WEBPACK_IMPORTED_MODULE_1__ = __webpack_require__(4746);
/* harmony import */ var _shared_utils_listQuery_js__WEBPACK_IMPORTED_MODULE_2__ = __webpack_require__(3632);
/* harmony import */ var _shared_utils_toConflict_js__WEBPACK_IMPORTED_MODULE_3__ = __webpack_require__(997);
/* harmony import */ var _shared_utils_CustomError_js__WEBPACK_IMPORTED_MODULE_4__ = __webpack_require__(4835);
var __webpack_async_dependencies__ = __webpack_handle_async_dependencies__([_models_unidades_medidas_js__WEBPACK_IMPORTED_MODULE_1__]);
var __webpack_async_dependencies_result__ = (__webpack_async_dependencies__.then ? (await __webpack_async_dependencies__)() : __webpack_async_dependencies__);
_models_unidades_medidas_js__WEBPACK_IMPORTED_MODULE_1__ = __webpack_async_dependencies_result__[0];





async function listUnidadesMedida(query = {}) {
  const {
    page,
    limit,
    offset,
    where,
    order
  } = (0,_shared_utils_listQuery_js__WEBPACK_IMPORTED_MODULE_2__/* .parseListQuery */ .A)(query, {
    allowedFilters: ['activo'],
    allowedSorts: ['codigo', 'nombre'],
    defaultSort: [['codigo', 'ASC']]
  });
  if (where.activo !== undefined) {
    where.activo = where.activo === true || ['true', '1'].includes(String(where.activo));
  }
  if (query.search) {
    const term = `%${query.search}%`;
    where[sequelize__WEBPACK_IMPORTED_MODULE_0__.Op.or] = [{
      codigo: {
        [sequelize__WEBPACK_IMPORTED_MODULE_0__.Op.like]: term
      }
    }, {
      nombre: {
        [sequelize__WEBPACK_IMPORTED_MODULE_0__.Op.like]: term
      }
    }];
  }
  const {
    rows,
    count
  } = await _models_unidades_medidas_js__WEBPACK_IMPORTED_MODULE_1__/* .UnidadMedida */ .Q.findAndCountAll({
    where,
    order,
    limit,
    offset
  });
  return {
    rows,
    count,
    page,
    limit
  };
}
async function getUnidadMedida(id) {
  const unidad = await _models_unidades_medidas_js__WEBPACK_IMPORTED_MODULE_1__/* .UnidadMedida */ .Q.findByPk(id);
  if (!unidad) throw new _shared_utils_CustomError_js__WEBPACK_IMPORTED_MODULE_4__/* .NotFoundError */ .m_('Unidad de medida no encontrada', {
    id
  });
  return unidad;
}
async function createUnidadMedida(data) {
  try {
    return await _models_unidades_medidas_js__WEBPACK_IMPORTED_MODULE_1__/* .UnidadMedida */ .Q.create(data);
  } catch (error) {
    throw (0,_shared_utils_toConflict_js__WEBPACK_IMPORTED_MODULE_3__/* .toConflict */ .w)(error, 'La unidad de medida ya existe');
  }
}
async function updateUnidadMedida(id, data) {
  const unidad = await getUnidadMedida(id);
  if (data.codigo !== undefined && data.codigo !== unidad.codigo) {
    throw new _shared_utils_CustomError_js__WEBPACK_IMPORTED_MODULE_4__/* .ValidationError */ .yI('El código de la unidad no se puede cambiar');
  }
  delete data.codigo;
  Object.assign(unidad, data);
  unidad.updated_at = new Date();
  try {
    await unidad.save();
    return unidad;
  } catch (error) {
    throw (0,_shared_utils_toConflict_js__WEBPACK_IMPORTED_MODULE_3__/* .toConflict */ .w)(error, 'La unidad de medida ya existe');
  }
}
async function deactivateUnidadMedida(id) {
  const unidad = await getUnidadMedida(id);
  unidad.activo = false;
  unidad.updated_at = new Date();
  await unidad.save();
  return unidad;
}
async function unidadesOpciones() {
  return _models_unidades_medidas_js__WEBPACK_IMPORTED_MODULE_1__/* .UnidadMedida */ .Q.findAll({
    where: {
      activo: true
    },
    order: [['codigo', 'ASC']],
    attributes: ['id', 'codigo', 'nombre']
  });
}
__webpack_async_result__();
} catch(e) { __webpack_async_result__(e); } });

/***/ },

/***/ 833
(__unused_webpack___webpack_module__, __webpack_exports__, __webpack_require__) {

/* harmony export */ __webpack_require__.d(__webpack_exports__, {
/* harmony export */   $3: () => (/* binding */ updateProveedorSchema),
/* harmony export */   Cx: () => (/* binding */ createProveedorServicioSchema),
/* harmony export */   Cz: () => (/* binding */ updateCentroCostoSchema),
/* harmony export */   D: () => (/* binding */ updateServicioSchema),
/* harmony export */   EK: () => (/* binding */ createProveedorSchema),
/* harmony export */   Fm: () => (/* binding */ updateProveedorProductoSchema),
/* harmony export */   Pd: () => (/* binding */ createCentroCostoSchema),
/* harmony export */   Pe: () => (/* binding */ createCondicionPagoSchema),
/* harmony export */   Uu: () => (/* binding */ updateTemporadaSchema),
/* harmony export */   Ye: () => (/* binding */ createProveedorProductoSchema),
/* harmony export */   _Q: () => (/* binding */ updateAlmacenSchema),
/* harmony export */   e4: () => (/* binding */ updateCondicionPagoSchema),
/* harmony export */   e8: () => (/* binding */ createMonedaSchema),
/* harmony export */   f: () => (/* binding */ createAlmacenSchema),
/* harmony export */   gq: () => (/* binding */ updateUnidadMedidaSchema),
/* harmony export */   jc: () => (/* binding */ updateProductoSchema),
/* harmony export */   k6: () => (/* binding */ createProductoSchema),
/* harmony export */   kC: () => (/* binding */ createServicioSchema),
/* harmony export */   nM: () => (/* binding */ createUnidadMedidaSchema),
/* harmony export */   po: () => (/* binding */ createTemporadaSchema),
/* harmony export */   tS: () => (/* binding */ updateProveedorServicioSchema),
/* harmony export */   vl: () => (/* binding */ updateMonedaSchema)
/* harmony export */ });
/* harmony import */ var zod__WEBPACK_IMPORTED_MODULE_0__ = __webpack_require__(2971);
/* harmony import */ var _users_validation_common_schema_js__WEBPACK_IMPORTED_MODULE_1__ = __webpack_require__(2457);


const createMonedaSchema = zod__WEBPACK_IMPORTED_MODULE_0__.z.object({
  codigo: zod__WEBPACK_IMPORTED_MODULE_0__.z.string().trim().regex(/^[A-Z]{3}$/, 'Debe ser de3 letras mayúsculas'),
  nombre: zod__WEBPACK_IMPORTED_MODULE_0__.z.string().trim().min(1).max(80),
  simbolo: zod__WEBPACK_IMPORTED_MODULE_0__.z.string().trim().max(8).nullable().optional(),
  tipo_cambio_mxn: zod__WEBPACK_IMPORTED_MODULE_0__.z.number().gt(0).nullable().optional(),
  decimales: zod__WEBPACK_IMPORTED_MODULE_0__.z.number().int().min(0).max(4).optional(),
  activo: zod__WEBPACK_IMPORTED_MODULE_0__.z.boolean().optional()
});
const updateMonedaSchema = createMonedaSchema.partial().refine(_users_validation_common_schema_js__WEBPACK_IMPORTED_MODULE_1__/* .requireAtLeastOneKey */ .P$, {
  message: 'Debe enviar al menos un campo'
});
const createUnidadMedidaSchema = zod__WEBPACK_IMPORTED_MODULE_0__.z.object({
  codigo: zod__WEBPACK_IMPORTED_MODULE_0__.z.string().trim().min(1).max(20).regex(/^[A-Za-z0-9_-]+$/),
  nombre: zod__WEBPACK_IMPORTED_MODULE_0__.z.string().trim().min(1).max(100),
  activo: zod__WEBPACK_IMPORTED_MODULE_0__.z.boolean().optional()
});
const updateUnidadMedidaSchema = createUnidadMedidaSchema.partial().refine(_users_validation_common_schema_js__WEBPACK_IMPORTED_MODULE_1__/* .requireAtLeastOneKey */ .P$, {
  message: 'Debe enviar al menos un campo'
});
const createTemporadaSchema = zod__WEBPACK_IMPORTED_MODULE_0__.z.object({
  temporada: zod__WEBPACK_IMPORTED_MODULE_0__.z.string().trim().min(1).max(20),
  activo: zod__WEBPACK_IMPORTED_MODULE_0__.z.boolean().optional()
});
const updateTemporadaSchema = createTemporadaSchema.partial().refine(_users_validation_common_schema_js__WEBPACK_IMPORTED_MODULE_1__/* .requireAtLeastOneKey */ .P$, {
  message: 'Debe enviar al menos un campo'
});
const createCondicionPagoSchema = zod__WEBPACK_IMPORTED_MODULE_0__.z.object({
  nombre: zod__WEBPACK_IMPORTED_MODULE_0__.z.string().trim().min(1).max(100),
  dias_credito: zod__WEBPACK_IMPORTED_MODULE_0__.z.number().int().min(0).nullable().optional(),
  activo: zod__WEBPACK_IMPORTED_MODULE_0__.z.boolean().optional()
});
const updateCondicionPagoSchema = createCondicionPagoSchema.partial().refine(_users_validation_common_schema_js__WEBPACK_IMPORTED_MODULE_1__/* .requireAtLeastOneKey */ .P$, {
  message: 'Debe enviar al menos un campo'
});
const createProductoSchema = zod__WEBPACK_IMPORTED_MODULE_0__.z.object({
  empresa_id: _users_validation_common_schema_js__WEBPACK_IMPORTED_MODULE_1__/* .idSchema */ .fY,
  sku: zod__WEBPACK_IMPORTED_MODULE_0__.z.string().trim().min(1).max(50).nullable().optional(),
  nombre: zod__WEBPACK_IMPORTED_MODULE_0__.z.string().trim().min(1).max(150),
  descripcion: zod__WEBPACK_IMPORTED_MODULE_0__.z.string().trim().max(2000).nullable().optional(),
  unidad_medida_id: _users_validation_common_schema_js__WEBPACK_IMPORTED_MODULE_1__/* .idSchema */ .fY,
  moneda: zod__WEBPACK_IMPORTED_MODULE_0__.z.string().trim().regex(/^[A-Z]{3}$/).optional(),
  controla_inventario: zod__WEBPACK_IMPORTED_MODULE_0__.z.boolean().optional(),
  clasificacion: zod__WEBPACK_IMPORTED_MODULE_0__.z.enum(['P', 'NP']),
  activo: zod__WEBPACK_IMPORTED_MODULE_0__.z.boolean().optional()
});
const updateProductoSchema = createProductoSchema.partial().refine(_users_validation_common_schema_js__WEBPACK_IMPORTED_MODULE_1__/* .requireAtLeastOneKey */ .P$, {
  message: 'Debe enviar al menos un campo'
});
const createServicioSchema = zod__WEBPACK_IMPORTED_MODULE_0__.z.object({
  empresa_id: _users_validation_common_schema_js__WEBPACK_IMPORTED_MODULE_1__/* .idSchema */ .fY,
  codigo: zod__WEBPACK_IMPORTED_MODULE_0__.z.string().trim().min(1).max(50).nullable().optional(),
  nombre: zod__WEBPACK_IMPORTED_MODULE_0__.z.string().trim().min(1).max(150),
  descripcion: zod__WEBPACK_IMPORTED_MODULE_0__.z.string().trim().max(2000).nullable().optional(),
  unidad_medida_id: _users_validation_common_schema_js__WEBPACK_IMPORTED_MODULE_1__/* .idSchema */ .fY.nullable().optional(),
  moneda: zod__WEBPACK_IMPORTED_MODULE_0__.z.string().trim().regex(/^[A-Z]{3}$/).optional(),
  activo: zod__WEBPACK_IMPORTED_MODULE_0__.z.boolean().optional()
});
const updateServicioSchema = createServicioSchema.partial().refine(_users_validation_common_schema_js__WEBPACK_IMPORTED_MODULE_1__/* .requireAtLeastOneKey */ .P$, {
  message: 'Debe enviar al menos un campo'
});
const createAlmacenSchema = zod__WEBPACK_IMPORTED_MODULE_0__.z.object({
  empresa_id: _users_validation_common_schema_js__WEBPACK_IMPORTED_MODULE_1__/* .idSchema */ .fY,
  codigo: zod__WEBPACK_IMPORTED_MODULE_0__.z.string().trim().min(1).max(30),
  nombre: zod__WEBPACK_IMPORTED_MODULE_0__.z.string().trim().min(1).max(150),
  activo: zod__WEBPACK_IMPORTED_MODULE_0__.z.boolean().optional(),
  es_default: zod__WEBPACK_IMPORTED_MODULE_0__.z.boolean().optional()
});
const updateAlmacenSchema = createAlmacenSchema.partial().refine(_users_validation_common_schema_js__WEBPACK_IMPORTED_MODULE_1__/* .requireAtLeastOneKey */ .P$, {
  message: 'Debe enviar al menos un campo'
});
const createCentroCostoSchema = zod__WEBPACK_IMPORTED_MODULE_0__.z.object({
  empresa_id: _users_validation_common_schema_js__WEBPACK_IMPORTED_MODULE_1__/* .idSchema */ .fY,
  clave: zod__WEBPACK_IMPORTED_MODULE_0__.z.string().trim().min(1).max(30),
  nombre: zod__WEBPACK_IMPORTED_MODULE_0__.z.string().trim().min(1).max(150),
  activo: zod__WEBPACK_IMPORTED_MODULE_0__.z.boolean().optional()
});
const updateCentroCostoSchema = createCentroCostoSchema.partial().refine(_users_validation_common_schema_js__WEBPACK_IMPORTED_MODULE_1__/* .requireAtLeastOneKey */ .P$, {
  message: 'Debe enviar al menos un campo'
});
const createProveedorSchema = zod__WEBPACK_IMPORTED_MODULE_0__.z.object({
  razon_social: zod__WEBPACK_IMPORTED_MODULE_0__.z.string().trim().min(1).max(200),
  nombre_comercial: zod__WEBPACK_IMPORTED_MODULE_0__.z.string().trim().max(200).nullable().optional(),
  rfc: zod__WEBPACK_IMPORTED_MODULE_0__.z.string().trim().max(20).nullable().optional(),
  contacto: zod__WEBPACK_IMPORTED_MODULE_0__.z.string().trim().max(150).nullable().optional(),
  telefono: zod__WEBPACK_IMPORTED_MODULE_0__.z.string().trim().max(30).nullable().optional(),
  correo: zod__WEBPACK_IMPORTED_MODULE_0__.z.string().trim().max(150).nullable().optional(),
  direccion: zod__WEBPACK_IMPORTED_MODULE_0__.z.string().trim().max(250).nullable().optional(),
  ciudad: zod__WEBPACK_IMPORTED_MODULE_0__.z.string().trim().max(100).nullable().optional(),
  estado: zod__WEBPACK_IMPORTED_MODULE_0__.z.string().trim().max(100).nullable().optional(),
  condicion_pago_id: _users_validation_common_schema_js__WEBPACK_IMPORTED_MODULE_1__/* .idSchema */ .fY.nullable().optional(),
  cuenta_bancaria: zod__WEBPACK_IMPORTED_MODULE_0__.z.string().trim().max(50).nullable().optional(),
  regimen_fiscal: zod__WEBPACK_IMPORTED_MODULE_0__.z.string().trim().max(150).nullable().optional(),
  activo: zod__WEBPACK_IMPORTED_MODULE_0__.z.boolean().optional()
});
const updateProveedorSchema = createProveedorSchema.partial().refine(_users_validation_common_schema_js__WEBPACK_IMPORTED_MODULE_1__/* .requireAtLeastOneKey */ .P$, {
  message: 'Debe enviar al menos un campo'
});
const precioBase = {
  codigo_producto_proveedor: zod__WEBPACK_IMPORTED_MODULE_0__.z.string().trim().max(80).nullable().optional(),
  precio_unitario: zod__WEBPACK_IMPORTED_MODULE_0__.z.number().min(0).nullable().optional(),
  moneda: zod__WEBPACK_IMPORTED_MODULE_0__.z.string().trim().regex(/^[A-Z]{3}$/).optional(),
  dias_entrega: zod__WEBPACK_IMPORTED_MODULE_0__.z.number().int().min(0).nullable().optional(),
  cantidad_minima: zod__WEBPACK_IMPORTED_MODULE_0__.z.number().min(0).nullable().optional()
};
const createProveedorProductoSchema = zod__WEBPACK_IMPORTED_MODULE_0__.z.object({
  producto_id: _users_validation_common_schema_js__WEBPACK_IMPORTED_MODULE_1__/* .idSchema */ .fY,
  ...precioBase
});
const updateProveedorProductoSchema = zod__WEBPACK_IMPORTED_MODULE_0__.z.object({
  codigo_producto_proveedor: precioBase.codigo_producto_proveedor,
  precio_unitario: precioBase.precio_unitario,
  moneda: precioBase.moneda,
  dias_entrega: precioBase.dias_entrega,
  cantidad_minima: precioBase.cantidad_minima,
  activo: zod__WEBPACK_IMPORTED_MODULE_0__.z.boolean().optional()
}).refine(_users_validation_common_schema_js__WEBPACK_IMPORTED_MODULE_1__/* .requireAtLeastOneKey */ .P$, {
  message: 'Debe enviar al menos un campo'
});
const createProveedorServicioSchema = zod__WEBPACK_IMPORTED_MODULE_0__.z.object({
  servicio_id: _users_validation_common_schema_js__WEBPACK_IMPORTED_MODULE_1__/* .idSchema */ .fY,
  codigo_servicio_proveedor: zod__WEBPACK_IMPORTED_MODULE_0__.z.string().trim().max(80).nullable().optional(),
  precio_unitario: zod__WEBPACK_IMPORTED_MODULE_0__.z.number().min(0).nullable().optional(),
  moneda: zod__WEBPACK_IMPORTED_MODULE_0__.z.string().trim().regex(/^[A-Z]{3}$/).optional(),
  dias_entrega: zod__WEBPACK_IMPORTED_MODULE_0__.z.number().int().min(0).nullable().optional()
});
const updateProveedorServicioSchema = zod__WEBPACK_IMPORTED_MODULE_0__.z.object({
  codigo_servicio_proveedor: zod__WEBPACK_IMPORTED_MODULE_0__.z.string().trim().max(80).nullable().optional(),
  precio_unitario: zod__WEBPACK_IMPORTED_MODULE_0__.z.number().min(0).nullable().optional(),
  moneda: zod__WEBPACK_IMPORTED_MODULE_0__.z.string().trim().regex(/^[A-Z]{3}$/).optional(),
  dias_entrega: zod__WEBPACK_IMPORTED_MODULE_0__.z.number().int().min(0).nullable().optional(),
  activo: zod__WEBPACK_IMPORTED_MODULE_0__.z.boolean().optional()
}).refine(_users_validation_common_schema_js__WEBPACK_IMPORTED_MODULE_1__/* .requireAtLeastOneKey */ .P$, {
  message: 'Debe enviar al menos un campo'
});

/***/ },

/***/ 3227
(__webpack_module__, __webpack_exports__, __webpack_require__) {

__webpack_require__.a(__webpack_module__, async (__webpack_handle_async_dependencies__, __webpack_async_result__) => { try {
/* harmony export */ __webpack_require__.d(__webpack_exports__, {
/* harmony export */   a: () => (/* binding */ cotizacionesController)
/* harmony export */ });
/* harmony import */ var _services_cotizaciones_service_js__WEBPACK_IMPORTED_MODULE_0__ = __webpack_require__(5225);
/* harmony import */ var _shared_utils_response_js__WEBPACK_IMPORTED_MODULE_1__ = __webpack_require__(8053);
var __webpack_async_dependencies__ = __webpack_handle_async_dependencies__([_services_cotizaciones_service_js__WEBPACK_IMPORTED_MODULE_0__]);
var __webpack_async_dependencies_result__ = (__webpack_async_dependencies__.then ? (await __webpack_async_dependencies__)() : __webpack_async_dependencies__);
_services_cotizaciones_service_js__WEBPACK_IMPORTED_MODULE_0__ = __webpack_async_dependencies_result__[0];


const cotizacionesController = {
  async list(req, res) {
    const {
      rows,
      count,
      page,
      limit
    } = await (0,_services_cotizaciones_service_js__WEBPACK_IMPORTED_MODULE_0__/* .listCotizaciones */ .KS)(req.query, req.currentUser.id);
    return (0,_shared_utils_response_js__WEBPACK_IMPORTED_MODULE_1__/* .paginated */ .od)(res, rows, count, page, limit);
  },
  async getOne(req, res) {
    return (0,_shared_utils_response_js__WEBPACK_IMPORTED_MODULE_1__/* .success */ .kX)(res, await (0,_services_cotizaciones_service_js__WEBPACK_IMPORTED_MODULE_0__/* .getCotizacion */ .UU)(req.params.id, req.currentUser.id));
  },
  async create(req, res) {
    return (0,_shared_utils_response_js__WEBPACK_IMPORTED_MODULE_1__/* .created */ .zu)(res, await (0,_services_cotizaciones_service_js__WEBPACK_IMPORTED_MODULE_0__/* .createCotizacion */ .w9)(req.body, req.currentUser.id), 'Cotización creada exitosamente');
  },
  async update(req, res) {
    return (0,_shared_utils_response_js__WEBPACK_IMPORTED_MODULE_1__/* .updated */ .C2)(res, await (0,_services_cotizaciones_service_js__WEBPACK_IMPORTED_MODULE_0__/* .updateCotizacion */ .Vu)(req.params.id, req.body, req.currentUser.id), 'Cotización actualizada correctamente');
  },
  async remove(req, res) {
    await (0,_services_cotizaciones_service_js__WEBPACK_IMPORTED_MODULE_0__/* .deleteCotizacion */ .Xu)(req.params.id, req.currentUser.id);
    return (0,_shared_utils_response_js__WEBPACK_IMPORTED_MODULE_1__/* .removed */ .rq)(res, 'Cotización eliminada correctamente');
  },
  async seleccionar(req, res) {
    return (0,_shared_utils_response_js__WEBPACK_IMPORTED_MODULE_1__/* .updated */ .C2)(res, await (0,_services_cotizaciones_service_js__WEBPACK_IMPORTED_MODULE_0__/* .seleccionarCotizacion */ .iQ)(req.params.id, req.currentUser.id), 'Cotización seleccionada');
  },
  async rechazar(req, res) {
    return (0,_shared_utils_response_js__WEBPACK_IMPORTED_MODULE_1__/* .updated */ .C2)(res, await (0,_services_cotizaciones_service_js__WEBPACK_IMPORTED_MODULE_0__/* .rechazarCotizacion */ .Y4)(req.params.id, req.currentUser.id), 'Cotización rechazada');
  },
  async recibir(req, res) {
    return (0,_shared_utils_response_js__WEBPACK_IMPORTED_MODULE_1__/* .updated */ .C2)(res, await (0,_services_cotizaciones_service_js__WEBPACK_IMPORTED_MODULE_0__/* .recibirCotizacion */ .Qp)(req.params.id, req.currentUser.id), 'Cotización recibida');
  },
  async nuevaVersion(req, res) {
    return (0,_shared_utils_response_js__WEBPACK_IMPORTED_MODULE_1__/* .created */ .zu)(res, await (0,_services_cotizaciones_service_js__WEBPACK_IMPORTED_MODULE_0__/* .nuevaVersionCotizacion */ .L4)(req.params.id, req.currentUser.id), 'Nueva versión creada');
  },
  async solicitudesOpciones(req, res) {
    return (0,_shared_utils_response_js__WEBPACK_IMPORTED_MODULE_1__/* .success */ .kX)(res, await (0,_services_cotizaciones_service_js__WEBPACK_IMPORTED_MODULE_0__/* .solicitudesOpciones */ .fk)(req.currentUser.id));
  }
};
__webpack_async_result__();
} catch(e) { __webpack_async_result__(e); } });

/***/ },

/***/ 360
(__webpack_module__, __webpack_exports__, __webpack_require__) {

__webpack_require__.a(__webpack_module__, async (__webpack_handle_async_dependencies__, __webpack_async_result__) => { try {
/* harmony export */ __webpack_require__.d(__webpack_exports__, {
/* harmony export */   k: () => (/* binding */ facturaDocumentosController)
/* harmony export */ });
/* harmony import */ var _services_factura_documentos_service_js__WEBPACK_IMPORTED_MODULE_0__ = __webpack_require__(4964);
/* harmony import */ var _services_adjuntos_service_js__WEBPACK_IMPORTED_MODULE_1__ = __webpack_require__(8180);
/* harmony import */ var _shared_utils_response_js__WEBPACK_IMPORTED_MODULE_2__ = __webpack_require__(8053);
/* harmony import */ var _shared_utils_CustomError_js__WEBPACK_IMPORTED_MODULE_3__ = __webpack_require__(4835);
var __webpack_async_dependencies__ = __webpack_handle_async_dependencies__([_services_factura_documentos_service_js__WEBPACK_IMPORTED_MODULE_0__, _services_adjuntos_service_js__WEBPACK_IMPORTED_MODULE_1__]);
([_services_factura_documentos_service_js__WEBPACK_IMPORTED_MODULE_0__, _services_adjuntos_service_js__WEBPACK_IMPORTED_MODULE_1__] = __webpack_async_dependencies__.then ? (await __webpack_async_dependencies__)() : __webpack_async_dependencies__);




const facturaDocumentosController = {
  async subir(req, res) {
    const crudo = req.files?.archivo;
    const archivo = Array.isArray(crudo) ? crudo[0] : crudo;
    if (!archivo) throw new _shared_utils_CustomError_js__WEBPACK_IMPORTED_MODULE_3__/* .ValidationError */ .yI('Debe enviar un archivo');
    return (0,_shared_utils_response_js__WEBPACK_IMPORTED_MODULE_2__/* .created */ .zu)(res, await (0,_services_factura_documentos_service_js__WEBPACK_IMPORTED_MODULE_0__/* .subirDocumento */ .YT)(req.params.id, archivo, req.currentUser.id), 'Documento adjunto registrado');
  },
  async descargar(req, res) {
    const descarga = await (0,_services_factura_documentos_service_js__WEBPACK_IMPORTED_MODULE_0__/* .obtenerDescarga */ .e1)(req.params.id, req.params.documentoId, req.currentUser.id);
    return (0,_services_adjuntos_service_js__WEBPACK_IMPORTED_MODULE_1__/* .enviarDescarga */ .q)(res, descarga);
  },
  async eliminar(req, res) {
    return (0,_shared_utils_response_js__WEBPACK_IMPORTED_MODULE_2__/* .updated */ .C2)(res, await (0,_services_factura_documentos_service_js__WEBPACK_IMPORTED_MODULE_0__/* .eliminarDocumento */ .Q3)(req.params.id, req.params.documentoId, req.currentUser.id), 'Documento eliminado');
  }
};
__webpack_async_result__();
} catch(e) { __webpack_async_result__(e); } });

/***/ },

/***/ 3123
(__webpack_module__, __webpack_exports__, __webpack_require__) {

__webpack_require__.a(__webpack_module__, async (__webpack_handle_async_dependencies__, __webpack_async_result__) => { try {
/* harmony export */ __webpack_require__.d(__webpack_exports__, {
/* harmony export */   s: () => (/* binding */ facturasController)
/* harmony export */ });
/* harmony import */ var _services_facturas_service_js__WEBPACK_IMPORTED_MODULE_0__ = __webpack_require__(6937);
/* harmony import */ var _shared_utils_response_js__WEBPACK_IMPORTED_MODULE_1__ = __webpack_require__(8053);
var __webpack_async_dependencies__ = __webpack_handle_async_dependencies__([_services_facturas_service_js__WEBPACK_IMPORTED_MODULE_0__]);
var __webpack_async_dependencies_result__ = (__webpack_async_dependencies__.then ? (await __webpack_async_dependencies__)() : __webpack_async_dependencies__);
_services_facturas_service_js__WEBPACK_IMPORTED_MODULE_0__ = __webpack_async_dependencies_result__[0];


const facturasController = {
  async opcionesOrdenes(req, res) {
    return (0,_shared_utils_response_js__WEBPACK_IMPORTED_MODULE_1__/* .success */ .kX)(res, await (0,_services_facturas_service_js__WEBPACK_IMPORTED_MODULE_0__/* .opcionesOrdenes */ .VM)(req.currentUser.id));
  },
  async list(req, res) {
    const {
      rows,
      count,
      page,
      limit
    } = await (0,_services_facturas_service_js__WEBPACK_IMPORTED_MODULE_0__/* .listFacturas */ .Q1)(req.query, req.currentUser.id);
    return (0,_shared_utils_response_js__WEBPACK_IMPORTED_MODULE_1__/* .paginated */ .od)(res, rows, count, page, limit);
  },
  async getOne(req, res) {
    return (0,_shared_utils_response_js__WEBPACK_IMPORTED_MODULE_1__/* .success */ .kX)(res, await (0,_services_facturas_service_js__WEBPACK_IMPORTED_MODULE_0__/* .getFactura */ .$v)(req.params.id, req.currentUser.id));
  },
  async create(req, res) {
    return (0,_shared_utils_response_js__WEBPACK_IMPORTED_MODULE_1__/* .created */ .zu)(res, await (0,_services_facturas_service_js__WEBPACK_IMPORTED_MODULE_0__/* .createFactura */ .hv)(req.body, req.currentUser.id), 'Factura creada exitosamente');
  },
  async update(req, res) {
    return (0,_shared_utils_response_js__WEBPACK_IMPORTED_MODULE_1__/* .updated */ .C2)(res, await (0,_services_facturas_service_js__WEBPACK_IMPORTED_MODULE_0__/* .updateFactura */ .st)(req.params.id, req.body, req.currentUser.id), 'Factura actualizada correctamente');
  },
  async send(req, res) {
    return (0,_shared_utils_response_js__WEBPACK_IMPORTED_MODULE_1__/* .success */ .kX)(res, await (0,_services_facturas_service_js__WEBPACK_IMPORTED_MODULE_0__/* .sendFactura */ .Hh)(req.params.id, req.currentUser.id));
  },
  async approve(req, res) {
    return (0,_shared_utils_response_js__WEBPACK_IMPORTED_MODULE_1__/* .success */ .kX)(res, await (0,_services_facturas_service_js__WEBPACK_IMPORTED_MODULE_0__/* .approveFactura */ .U8)(req.params.id, req.currentUser.id));
  },
  async reject(req, res) {
    return (0,_shared_utils_response_js__WEBPACK_IMPORTED_MODULE_1__/* .success */ .kX)(res, await (0,_services_facturas_service_js__WEBPACK_IMPORTED_MODULE_0__/* .rejectFactura */ .Cv)(req.params.id, req.currentUser.id, req.body.motivo));
  },
  async cancel(req, res) {
    return (0,_shared_utils_response_js__WEBPACK_IMPORTED_MODULE_1__/* .success */ .kX)(res, await (0,_services_facturas_service_js__WEBPACK_IMPORTED_MODULE_0__/* .cancelFactura */ .bT)(req.params.id, req.currentUser.id, req.body.motivo));
  },
  async cerrarFacturacion(req, res) {
    return (0,_shared_utils_response_js__WEBPACK_IMPORTED_MODULE_1__/* .success */ .kX)(res, await (0,_services_facturas_service_js__WEBPACK_IMPORTED_MODULE_0__/* .cerrarFacturacionOrden */ .Hr)(req.params.ordenId, req.currentUser.id));
  }
};
__webpack_async_result__();
} catch(e) { __webpack_async_result__(e); } });

/***/ },

/***/ 1204
(__webpack_module__, __webpack_exports__, __webpack_require__) {

__webpack_require__.a(__webpack_module__, async (__webpack_handle_async_dependencies__, __webpack_async_result__) => { try {
/* harmony export */ __webpack_require__.d(__webpack_exports__, {
/* harmony export */   a: () => (/* binding */ ordenDocumentosController)
/* harmony export */ });
/* harmony import */ var _services_orden_documentos_service_js__WEBPACK_IMPORTED_MODULE_0__ = __webpack_require__(7192);
/* harmony import */ var _services_adjuntos_service_js__WEBPACK_IMPORTED_MODULE_1__ = __webpack_require__(8180);
/* harmony import */ var _shared_utils_response_js__WEBPACK_IMPORTED_MODULE_2__ = __webpack_require__(8053);
/* harmony import */ var _shared_utils_CustomError_js__WEBPACK_IMPORTED_MODULE_3__ = __webpack_require__(4835);
var __webpack_async_dependencies__ = __webpack_handle_async_dependencies__([_services_orden_documentos_service_js__WEBPACK_IMPORTED_MODULE_0__, _services_adjuntos_service_js__WEBPACK_IMPORTED_MODULE_1__]);
([_services_orden_documentos_service_js__WEBPACK_IMPORTED_MODULE_0__, _services_adjuntos_service_js__WEBPACK_IMPORTED_MODULE_1__] = __webpack_async_dependencies__.then ? (await __webpack_async_dependencies__)() : __webpack_async_dependencies__);




const ordenDocumentosController = {
  async subir(req, res) {
    const crudo = req.files?.archivo;
    const archivo = Array.isArray(crudo) ? crudo[0] : crudo;
    if (!archivo) throw new _shared_utils_CustomError_js__WEBPACK_IMPORTED_MODULE_3__/* .ValidationError */ .yI('Debe enviar un archivo');
    return (0,_shared_utils_response_js__WEBPACK_IMPORTED_MODULE_2__/* .created */ .zu)(res, await (0,_services_orden_documentos_service_js__WEBPACK_IMPORTED_MODULE_0__/* .subirDocumento */ .YT)(req.params.id, archivo, req.currentUser.id), 'Documento adjunto registrado');
  },
  async descargar(req, res) {
    const descarga = await (0,_services_orden_documentos_service_js__WEBPACK_IMPORTED_MODULE_0__/* .obtenerDescarga */ .e1)(req.params.id, req.params.documentoId, req.currentUser.id);
    return (0,_services_adjuntos_service_js__WEBPACK_IMPORTED_MODULE_1__/* .enviarDescarga */ .q)(res, descarga);
  },
  async eliminar(req, res) {
    return (0,_shared_utils_response_js__WEBPACK_IMPORTED_MODULE_2__/* .updated */ .C2)(res, await (0,_services_orden_documentos_service_js__WEBPACK_IMPORTED_MODULE_0__/* .eliminarDocumento */ .Q3)(req.params.id, req.params.documentoId, req.currentUser.id), 'Documento eliminado');
  }
};
__webpack_async_result__();
} catch(e) { __webpack_async_result__(e); } });

/***/ },

/***/ 5686
(__webpack_module__, __webpack_exports__, __webpack_require__) {

__webpack_require__.a(__webpack_module__, async (__webpack_handle_async_dependencies__, __webpack_async_result__) => { try {
/* harmony export */ __webpack_require__.d(__webpack_exports__, {
/* harmony export */   z: () => (/* binding */ ordenesController)
/* harmony export */ });
/* harmony import */ var _services_ordenes_service_js__WEBPACK_IMPORTED_MODULE_0__ = __webpack_require__(8028);
/* harmony import */ var _validation_orden_schema_js__WEBPACK_IMPORTED_MODULE_1__ = __webpack_require__(2613);
/* harmony import */ var _shared_utils_response_js__WEBPACK_IMPORTED_MODULE_2__ = __webpack_require__(8053);
var __webpack_async_dependencies__ = __webpack_handle_async_dependencies__([_services_ordenes_service_js__WEBPACK_IMPORTED_MODULE_0__]);
var __webpack_async_dependencies_result__ = (__webpack_async_dependencies__.then ? (await __webpack_async_dependencies__)() : __webpack_async_dependencies__);
_services_ordenes_service_js__WEBPACK_IMPORTED_MODULE_0__ = __webpack_async_dependencies_result__[0];



const ordenesController = {
  async list(req, res) {
    const {
      rows,
      count,
      page,
      limit
    } = await (0,_services_ordenes_service_js__WEBPACK_IMPORTED_MODULE_0__/* .listOrdenes */ .P2)(req.query, req.currentUser.id);
    return (0,_shared_utils_response_js__WEBPACK_IMPORTED_MODULE_2__/* .paginated */ .od)(res, rows, count, page, limit);
  },
  async getOne(req, res) {
    return (0,_shared_utils_response_js__WEBPACK_IMPORTED_MODULE_2__/* .success */ .kX)(res, await (0,_services_ordenes_service_js__WEBPACK_IMPORTED_MODULE_0__/* .getOrden */ .r5)(req.params.id, req.currentUser.id));
  },
  async create(req, res) {
    return (0,_shared_utils_response_js__WEBPACK_IMPORTED_MODULE_2__/* .created */ .zu)(res, await (0,_services_ordenes_service_js__WEBPACK_IMPORTED_MODULE_0__/* .createOrden */ .tf)(req.body, req.currentUser.id), 'Orden creada exitosamente');
  },
  async createDesdeSolicitud(req, res) {
    return (0,_shared_utils_response_js__WEBPACK_IMPORTED_MODULE_2__/* .created */ .zu)(res, await (0,_services_ordenes_service_js__WEBPACK_IMPORTED_MODULE_0__/* .createOrdenDesdeSolicitudDirecta */ ._Q)(req.body, req.currentUser.id), 'Orden creada exitosamente');
  },
  async update(req, res) {
    return (0,_shared_utils_response_js__WEBPACK_IMPORTED_MODULE_2__/* .updated */ .C2)(res, await (0,_services_ordenes_service_js__WEBPACK_IMPORTED_MODULE_0__/* .updateOrden */ .iG)(req.params.id, req.body, req.currentUser.id), 'Orden actualizada correctamente');
  },
  async remove(req, res) {
    await (0,_services_ordenes_service_js__WEBPACK_IMPORTED_MODULE_0__/* .deleteOrden */ .aV)(req.params.id, req.currentUser.id);
    return (0,_shared_utils_response_js__WEBPACK_IMPORTED_MODULE_2__/* .removed */ .rq)(res, 'Orden eliminada correctamente');
  },
  async asignarAprobadores(req, res) {
    return (0,_shared_utils_response_js__WEBPACK_IMPORTED_MODULE_2__/* .updated */ .C2)(res, await (0,_services_ordenes_service_js__WEBPACK_IMPORTED_MODULE_0__/* .asignarAprobaciones */ .K4)(req.params.id, req.body, req.currentUser.id), 'Aprobadores asignados');
  },
  async enviarAprobacion(req, res) {
    return (0,_shared_utils_response_js__WEBPACK_IMPORTED_MODULE_2__/* .updated */ .C2)(res, await (0,_services_ordenes_service_js__WEBPACK_IMPORTED_MODULE_0__/* .enviarAprobacion */ .Mg)(req.params.id, req.currentUser.id), 'Orden enviada a aprobacion');
  },
  async decidir(req, res) {
    return (0,_shared_utils_response_js__WEBPACK_IMPORTED_MODULE_2__/* .updated */ .C2)(res, await (0,_services_ordenes_service_js__WEBPACK_IMPORTED_MODULE_0__/* .decidirAprobacion */ .zo)(req.params.id, Number(req.params.nivel), req.body, req.currentUser.id), 'Decision registrada');
  },
  async enviar(req, res) {
    return (0,_shared_utils_response_js__WEBPACK_IMPORTED_MODULE_2__/* .updated */ .C2)(res, await (0,_services_ordenes_service_js__WEBPACK_IMPORTED_MODULE_0__/* .enviarOrden */ .gn)(req.params.id, req.currentUser.id), 'Orden enviada');
  },
  async completar(req, res) {
    return (0,_shared_utils_response_js__WEBPACK_IMPORTED_MODULE_2__/* .updated */ .C2)(res, await (0,_services_ordenes_service_js__WEBPACK_IMPORTED_MODULE_0__/* .completarOrden */ .Wy)(req.params.id, req.currentUser.id), 'Orden completada');
  },
  async enviarProveedor(req, res) {
    return (0,_shared_utils_response_js__WEBPACK_IMPORTED_MODULE_2__/* .updated */ .C2)(res, await (0,_services_ordenes_service_js__WEBPACK_IMPORTED_MODULE_0__/* .enviarOrdenProveedor */ .IM)(req.params.id, req.currentUser.id), 'Correo enviado al proveedor');
  },
  async descargarPdf(req, res) {
    const {
      folio,
      pdf
    } = await (0,_services_ordenes_service_js__WEBPACK_IMPORTED_MODULE_0__/* .getOrdenPdf */ .h4)(req.params.id, req.currentUser.id);
    res.setHeader('Content-Type', 'application/pdf');
    res.setHeader('Content-Disposition', `attachment; filename="OrdenCompra-${folio}.pdf"`);
    return res.status(200).send(pdf);
  },
  async cancelar(req, res) {
    return (0,_shared_utils_response_js__WEBPACK_IMPORTED_MODULE_2__/* .updated */ .C2)(res, await (0,_services_ordenes_service_js__WEBPACK_IMPORTED_MODULE_0__/* .cancelarOrden */ .SQ)(req.params.id, req.currentUser.id), 'Orden cancelada');
  },
  async opcionesSolicitudes(req, res) {
    return (0,_shared_utils_response_js__WEBPACK_IMPORTED_MODULE_2__/* .success */ .kX)(res, await (0,_services_ordenes_service_js__WEBPACK_IMPORTED_MODULE_0__/* .ordenesOpcionesSolicitudes */ .L3)(req.currentUser.id));
  },
  async aprobadoresOpciones(req, res) {
    const parsed = _validation_orden_schema_js__WEBPACK_IMPORTED_MODULE_1__/* .aprobadoresOpcionesSchema */ .cW.safeParse(req.query);
    if (!parsed.success) {
      return res.status(400).json({
        error: 'VALIDATION_ERROR',
        message: 'Datos inválidos',
        details: parsed.error.issues.map(issue => ({
          field: issue.path?.join('.'),
          message: issue.message
        }))
      });
    }
    return (0,_shared_utils_response_js__WEBPACK_IMPORTED_MODULE_2__/* .success */ .kX)(res, await (0,_services_ordenes_service_js__WEBPACK_IMPORTED_MODULE_0__/* .ordenesAprobadoresOpciones */ .Hm)(parsed.data.empresa_id, req.currentUser.id));
  }
};
__webpack_async_result__();
} catch(e) { __webpack_async_result__(e); } });

/***/ },

/***/ 8515
(__webpack_module__, __webpack_exports__, __webpack_require__) {

__webpack_require__.a(__webpack_module__, async (__webpack_handle_async_dependencies__, __webpack_async_result__) => { try {
/* harmony export */ __webpack_require__.d(__webpack_exports__, {
/* harmony export */   b: () => (/* binding */ pagoDocumentosController)
/* harmony export */ });
/* harmony import */ var _services_pago_documentos_service_js__WEBPACK_IMPORTED_MODULE_0__ = __webpack_require__(5551);
/* harmony import */ var _services_adjuntos_service_js__WEBPACK_IMPORTED_MODULE_1__ = __webpack_require__(8180);
/* harmony import */ var _shared_utils_response_js__WEBPACK_IMPORTED_MODULE_2__ = __webpack_require__(8053);
/* harmony import */ var _shared_utils_CustomError_js__WEBPACK_IMPORTED_MODULE_3__ = __webpack_require__(4835);
var __webpack_async_dependencies__ = __webpack_handle_async_dependencies__([_services_pago_documentos_service_js__WEBPACK_IMPORTED_MODULE_0__, _services_adjuntos_service_js__WEBPACK_IMPORTED_MODULE_1__]);
([_services_pago_documentos_service_js__WEBPACK_IMPORTED_MODULE_0__, _services_adjuntos_service_js__WEBPACK_IMPORTED_MODULE_1__] = __webpack_async_dependencies__.then ? (await __webpack_async_dependencies__)() : __webpack_async_dependencies__);




const pagoDocumentosController = {
  async subir(req, res) {
    const crudo = req.files?.archivo;
    const archivo = Array.isArray(crudo) ? crudo[0] : crudo;
    if (!archivo) throw new _shared_utils_CustomError_js__WEBPACK_IMPORTED_MODULE_3__/* .ValidationError */ .yI('Debe enviar un archivo');
    return (0,_shared_utils_response_js__WEBPACK_IMPORTED_MODULE_2__/* .created */ .zu)(res, await (0,_services_pago_documentos_service_js__WEBPACK_IMPORTED_MODULE_0__/* .subirDocumento */ .YT)(req.params.id, archivo, req.currentUser.id), 'Documento adjunto registrado');
  },
  async descargar(req, res) {
    const descarga = await (0,_services_pago_documentos_service_js__WEBPACK_IMPORTED_MODULE_0__/* .obtenerDescarga */ .e1)(req.params.id, req.params.documentoId, req.currentUser.id);
    return (0,_services_adjuntos_service_js__WEBPACK_IMPORTED_MODULE_1__/* .enviarDescarga */ .q)(res, descarga);
  },
  async eliminar(req, res) {
    return (0,_shared_utils_response_js__WEBPACK_IMPORTED_MODULE_2__/* .updated */ .C2)(res, await (0,_services_pago_documentos_service_js__WEBPACK_IMPORTED_MODULE_0__/* .eliminarDocumento */ .Q3)(req.params.id, req.params.documentoId, req.currentUser.id), 'Documento eliminado');
  }
};
__webpack_async_result__();
} catch(e) { __webpack_async_result__(e); } });

/***/ },

/***/ 7420
(__webpack_module__, __webpack_exports__, __webpack_require__) {

__webpack_require__.a(__webpack_module__, async (__webpack_handle_async_dependencies__, __webpack_async_result__) => { try {
/* harmony export */ __webpack_require__.d(__webpack_exports__, {
/* harmony export */   H: () => (/* binding */ pagosController)
/* harmony export */ });
/* harmony import */ var _services_pagos_service_js__WEBPACK_IMPORTED_MODULE_0__ = __webpack_require__(9718);
/* harmony import */ var _shared_utils_response_js__WEBPACK_IMPORTED_MODULE_1__ = __webpack_require__(8053);
var __webpack_async_dependencies__ = __webpack_handle_async_dependencies__([_services_pagos_service_js__WEBPACK_IMPORTED_MODULE_0__]);
var __webpack_async_dependencies_result__ = (__webpack_async_dependencies__.then ? (await __webpack_async_dependencies__)() : __webpack_async_dependencies__);
_services_pagos_service_js__WEBPACK_IMPORTED_MODULE_0__ = __webpack_async_dependencies_result__[0];


const pagosController = {
  async list(req, res) {
    const {
      rows,
      count,
      page,
      limit
    } = await (0,_services_pagos_service_js__WEBPACK_IMPORTED_MODULE_0__/* .listPagos */ .rT)(req.query, req.currentUser.id);
    return (0,_shared_utils_response_js__WEBPACK_IMPORTED_MODULE_1__/* .paginated */ .od)(res, rows, count, page, limit);
  },
  async getOne(req, res) {
    return (0,_shared_utils_response_js__WEBPACK_IMPORTED_MODULE_1__/* .success */ .kX)(res, await (0,_services_pagos_service_js__WEBPACK_IMPORTED_MODULE_0__/* .getPago */ .Wv)(req.params.id, req.currentUser.id));
  },
  async create(req, res) {
    return (0,_shared_utils_response_js__WEBPACK_IMPORTED_MODULE_1__/* .created */ .zu)(res, await (0,_services_pagos_service_js__WEBPACK_IMPORTED_MODULE_0__/* .createPago */ ._c)(req.body, req.currentUser.id), 'Pago creado exitosamente');
  },
  async update(req, res) {
    return (0,_shared_utils_response_js__WEBPACK_IMPORTED_MODULE_1__/* .updated */ .C2)(res, await (0,_services_pagos_service_js__WEBPACK_IMPORTED_MODULE_0__/* .updatePago */ .Xr)(req.params.id, req.body, req.currentUser.id), 'Pago actualizado exitosamente');
  },
  async aplicar(req, res) {
    return (0,_shared_utils_response_js__WEBPACK_IMPORTED_MODULE_1__/* .created */ .zu)(res, await (0,_services_pagos_service_js__WEBPACK_IMPORTED_MODULE_0__/* .aplicarPago */ .Uo)(req.params.id, req.body, req.currentUser.id), 'Aplicación registrada');
  },
  async quitarAplicacion(req, res) {
    return (0,_shared_utils_response_js__WEBPACK_IMPORTED_MODULE_1__/* .updated */ .C2)(res, await (0,_services_pagos_service_js__WEBPACK_IMPORTED_MODULE_0__/* .quitarAplicacion */ .wI)(req.params.id, req.params.aplicacionId, req.currentUser.id), 'Aplicación eliminada');
  },
  async procesar(req, res) {
    return (0,_shared_utils_response_js__WEBPACK_IMPORTED_MODULE_1__/* .updated */ .C2)(res, await (0,_services_pagos_service_js__WEBPACK_IMPORTED_MODULE_0__/* .procesarPago */ .lz)(req.params.id, req.currentUser.id), 'Pago procesado');
  },
  async cancelar(req, res) {
    return (0,_shared_utils_response_js__WEBPACK_IMPORTED_MODULE_1__/* .updated */ .C2)(res, await (0,_services_pagos_service_js__WEBPACK_IMPORTED_MODULE_0__/* .cancelarPago */ .Bc)(req.params.id, req.body.motivo_cancelacion, req.currentUser.id), 'Pago cancelado');
  },
  async disponibles(req, res) {
    return (0,_shared_utils_response_js__WEBPACK_IMPORTED_MODULE_1__/* .success */ .kX)(res, await (0,_services_pagos_service_js__WEBPACK_IMPORTED_MODULE_0__/* .listFacturasDisponibles */ .s_)(req.query, req.currentUser.id));
  }
};
__webpack_async_result__();
} catch(e) { __webpack_async_result__(e); } });

/***/ },

/***/ 1632
(__webpack_module__, __webpack_exports__, __webpack_require__) {

__webpack_require__.a(__webpack_module__, async (__webpack_handle_async_dependencies__, __webpack_async_result__) => { try {
/* harmony export */ __webpack_require__.d(__webpack_exports__, {
/* harmony export */   p: () => (/* binding */ presupuestosController)
/* harmony export */ });
/* harmony import */ var _services_presupuestos_service_js__WEBPACK_IMPORTED_MODULE_0__ = __webpack_require__(8896);
/* harmony import */ var _shared_utils_response_js__WEBPACK_IMPORTED_MODULE_1__ = __webpack_require__(8053);
var __webpack_async_dependencies__ = __webpack_handle_async_dependencies__([_services_presupuestos_service_js__WEBPACK_IMPORTED_MODULE_0__]);
var __webpack_async_dependencies_result__ = (__webpack_async_dependencies__.then ? (await __webpack_async_dependencies__)() : __webpack_async_dependencies__);
_services_presupuestos_service_js__WEBPACK_IMPORTED_MODULE_0__ = __webpack_async_dependencies_result__[0];


const presupuestosController = {
  async list(req, res) {
    const {
      rows,
      count,
      page,
      limit
    } = await (0,_services_presupuestos_service_js__WEBPACK_IMPORTED_MODULE_0__/* .listPresupuestos */ .Fi)(req.query, req.currentUser.id);
    return (0,_shared_utils_response_js__WEBPACK_IMPORTED_MODULE_1__/* .paginated */ .od)(res, rows, count, page, limit);
  },
  async getOne(req, res) {
    return (0,_shared_utils_response_js__WEBPACK_IMPORTED_MODULE_1__/* .success */ .kX)(res, await (0,_services_presupuestos_service_js__WEBPACK_IMPORTED_MODULE_0__/* .getPresupuesto */ .gs)(req.params.id, req.currentUser.id));
  },
  async create(req, res) {
    return (0,_shared_utils_response_js__WEBPACK_IMPORTED_MODULE_1__/* .created */ .zu)(res, await (0,_services_presupuestos_service_js__WEBPACK_IMPORTED_MODULE_0__/* .createPresupuesto */ .QL)(req.body, req.currentUser.id), 'Presupuesto creado exitosamente');
  },
  async update(req, res) {
    return (0,_shared_utils_response_js__WEBPACK_IMPORTED_MODULE_1__/* .updated */ .C2)(res, await (0,_services_presupuestos_service_js__WEBPACK_IMPORTED_MODULE_0__/* .updatePresupuesto */ .bS)(req.params.id, req.body, req.currentUser.id), 'Presupuesto actualizado correctamente');
  },
  async remove(req, res) {
    await (0,_services_presupuestos_service_js__WEBPACK_IMPORTED_MODULE_0__/* .deletePresupuesto */ .VO)(req.params.id, req.currentUser.id);
    return (0,_shared_utils_response_js__WEBPACK_IMPORTED_MODULE_1__/* .removed */ .rq)(res, 'Presupuesto eliminado correctamente');
  },
  async movimientos(req, res) {
    return (0,_shared_utils_response_js__WEBPACK_IMPORTED_MODULE_1__/* .success */ .kX)(res, await (0,_services_presupuestos_service_js__WEBPACK_IMPORTED_MODULE_0__/* .listMovimientosPresupuesto */ .q)(req.params.id, req.currentUser.id));
  }
};
__webpack_async_result__();
} catch(e) { __webpack_async_result__(e); } });

/***/ },

/***/ 9536
(__webpack_module__, __webpack_exports__, __webpack_require__) {

__webpack_require__.a(__webpack_module__, async (__webpack_handle_async_dependencies__, __webpack_async_result__) => { try {
/* harmony export */ __webpack_require__.d(__webpack_exports__, {
/* harmony export */   F: () => (/* binding */ recepcionesController)
/* harmony export */ });
/* harmony import */ var _services_recepciones_service_js__WEBPACK_IMPORTED_MODULE_0__ = __webpack_require__(2314);
/* harmony import */ var _shared_utils_response_js__WEBPACK_IMPORTED_MODULE_1__ = __webpack_require__(8053);
var __webpack_async_dependencies__ = __webpack_handle_async_dependencies__([_services_recepciones_service_js__WEBPACK_IMPORTED_MODULE_0__]);
var __webpack_async_dependencies_result__ = (__webpack_async_dependencies__.then ? (await __webpack_async_dependencies__)() : __webpack_async_dependencies__);
_services_recepciones_service_js__WEBPACK_IMPORTED_MODULE_0__ = __webpack_async_dependencies_result__[0];


const recepcionesController = {
  async opcionesOrdenes(req, res) {
    return (0,_shared_utils_response_js__WEBPACK_IMPORTED_MODULE_1__/* .success */ .kX)(res, await (0,_services_recepciones_service_js__WEBPACK_IMPORTED_MODULE_0__/* .recepcionesOpcionesOrdenes */ .l_)(req.query, req.currentUser.id));
  },
  async list(req, res) {
    const {
      rows,
      count,
      page,
      limit
    } = await (0,_services_recepciones_service_js__WEBPACK_IMPORTED_MODULE_0__/* .listRecepciones */ .xS)(req.query, req.currentUser.id);
    return (0,_shared_utils_response_js__WEBPACK_IMPORTED_MODULE_1__/* .paginated */ .od)(res, rows, count, page, limit);
  },
  async getOne(req, res) {
    return (0,_shared_utils_response_js__WEBPACK_IMPORTED_MODULE_1__/* .success */ .kX)(res, await (0,_services_recepciones_service_js__WEBPACK_IMPORTED_MODULE_0__/* .getRecepcion */ .vO)(req.params.id, req.currentUser.id));
  },
  async create(req, res) {
    return (0,_shared_utils_response_js__WEBPACK_IMPORTED_MODULE_1__/* .created */ .zu)(res, await (0,_services_recepciones_service_js__WEBPACK_IMPORTED_MODULE_0__/* .createRecepcion */ .BY)(req.body, req.currentUser.id), 'Recepcion creada exitosamente');
  },
  async update(req, res) {
    return (0,_shared_utils_response_js__WEBPACK_IMPORTED_MODULE_1__/* .updated */ .C2)(res, await (0,_services_recepciones_service_js__WEBPACK_IMPORTED_MODULE_0__/* .updateRecepcion */ .c2)(req.params.id, req.body, req.currentUser.id), 'Recepcion actualizada correctamente');
  },
  async remove(req, res) {
    await (0,_services_recepciones_service_js__WEBPACK_IMPORTED_MODULE_0__/* .deleteRecepcion */ .uM)(req.params.id, req.currentUser.id);
    return (0,_shared_utils_response_js__WEBPACK_IMPORTED_MODULE_1__/* .removed */ .rq)(res, 'Recepcion eliminada correctamente');
  }
};
__webpack_async_result__();
} catch(e) { __webpack_async_result__(e); } });

/***/ },

/***/ 4440
(__webpack_module__, __webpack_exports__, __webpack_require__) {

__webpack_require__.a(__webpack_module__, async (__webpack_handle_async_dependencies__, __webpack_async_result__) => { try {
/* harmony export */ __webpack_require__.d(__webpack_exports__, {
/* harmony export */   P: () => (/* binding */ solicitudesController)
/* harmony export */ });
/* harmony import */ var _services_solicitudes_service_js__WEBPACK_IMPORTED_MODULE_0__ = __webpack_require__(1006);
/* harmony import */ var _shared_utils_response_js__WEBPACK_IMPORTED_MODULE_1__ = __webpack_require__(8053);
var __webpack_async_dependencies__ = __webpack_handle_async_dependencies__([_services_solicitudes_service_js__WEBPACK_IMPORTED_MODULE_0__]);
var __webpack_async_dependencies_result__ = (__webpack_async_dependencies__.then ? (await __webpack_async_dependencies__)() : __webpack_async_dependencies__);
_services_solicitudes_service_js__WEBPACK_IMPORTED_MODULE_0__ = __webpack_async_dependencies_result__[0];


const solicitudesController = {
  async list(req, res) {
    const {
      rows,
      count,
      page,
      limit
    } = await (0,_services_solicitudes_service_js__WEBPACK_IMPORTED_MODULE_0__/* .listSolicitudes */ .Bk)(req.query, req.currentUser.id);
    return (0,_shared_utils_response_js__WEBPACK_IMPORTED_MODULE_1__/* .paginated */ .od)(res, rows, count, page, limit);
  },
  async getOne(req, res) {
    return (0,_shared_utils_response_js__WEBPACK_IMPORTED_MODULE_1__/* .success */ .kX)(res, await (0,_services_solicitudes_service_js__WEBPACK_IMPORTED_MODULE_0__/* .getSolicitud */ .bI)(req.params.id, req.currentUser.id));
  },
  async create(req, res) {
    return (0,_shared_utils_response_js__WEBPACK_IMPORTED_MODULE_1__/* .created */ .zu)(res, await (0,_services_solicitudes_service_js__WEBPACK_IMPORTED_MODULE_0__/* .createSolicitud */ .$7)(req.body, req.currentUser.id), 'Solicitud creada exitosamente');
  },
  async update(req, res) {
    return (0,_shared_utils_response_js__WEBPACK_IMPORTED_MODULE_1__/* .updated */ .C2)(res, await (0,_services_solicitudes_service_js__WEBPACK_IMPORTED_MODULE_0__/* .updateSolicitud */ .si)(req.params.id, req.body, req.currentUser.id), 'Solicitud actualizada correctamente');
  },
  async remove(req, res) {
    await (0,_services_solicitudes_service_js__WEBPACK_IMPORTED_MODULE_0__/* .deleteSolicitud */ .ct)(req.params.id, req.currentUser.id);
    return (0,_shared_utils_response_js__WEBPACK_IMPORTED_MODULE_1__/* .removed */ .rq)(res, 'Solicitud eliminada correctamente');
  },
  async aprobar(req, res) {
    return (0,_shared_utils_response_js__WEBPACK_IMPORTED_MODULE_1__/* .updated */ .C2)(res, await (0,_services_solicitudes_service_js__WEBPACK_IMPORTED_MODULE_0__/* .aprobarSolicitud */ .AU)(req.params.id, req.currentUser.id), 'Solicitud aprobada');
  },
  async rechazar(req, res) {
    return (0,_shared_utils_response_js__WEBPACK_IMPORTED_MODULE_1__/* .updated */ .C2)(res, await (0,_services_solicitudes_service_js__WEBPACK_IMPORTED_MODULE_0__/* .rechazarSolicitud */ .$K)(req.params.id, req.currentUser.id, req.body.motivo_rechazo), 'Solicitud rechazada');
  },
  async distribuciones(req, res) {
    return (0,_shared_utils_response_js__WEBPACK_IMPORTED_MODULE_1__/* .updated */ .C2)(res, await (0,_services_solicitudes_service_js__WEBPACK_IMPORTED_MODULE_0__/* .setDistribuciones */ .oA)(req.params.id, req.body, req.currentUser.id), 'Distribuciones actualizadas');
  }
};
__webpack_async_result__();
} catch(e) { __webpack_async_result__(e); } });

/***/ },

/***/ 8352
(__webpack_module__, __webpack_exports__, __webpack_require__) {

__webpack_require__.a(__webpack_module__, async (__webpack_handle_async_dependencies__, __webpack_async_result__) => { try {
/* harmony export */ __webpack_require__.d(__webpack_exports__, {
/* harmony export */   x: () => (/* binding */ cotizacionesRouter)
/* harmony export */ });
/* harmony import */ var express__WEBPACK_IMPORTED_MODULE_0__ = __webpack_require__(2674);
/* harmony import */ var _controllers_cotizaciones_controller_js__WEBPACK_IMPORTED_MODULE_1__ = __webpack_require__(3227);
/* harmony import */ var _shared_middleware_authMiddleware_js__WEBPACK_IMPORTED_MODULE_2__ = __webpack_require__(869);
/* harmony import */ var _shared_middleware_loadActiveUser_js__WEBPACK_IMPORTED_MODULE_3__ = __webpack_require__(4046);
/* harmony import */ var _shared_middleware_requirePermission_js__WEBPACK_IMPORTED_MODULE_4__ = __webpack_require__(5387);
/* harmony import */ var _shared_middleware_requireAnyPermission_js__WEBPACK_IMPORTED_MODULE_5__ = __webpack_require__(5339);
/* harmony import */ var _shared_middleware_validateSchema_js__WEBPACK_IMPORTED_MODULE_6__ = __webpack_require__(8926);
/* harmony import */ var _validation_cotizacion_schema_js__WEBPACK_IMPORTED_MODULE_7__ = __webpack_require__(5848);
var __webpack_async_dependencies__ = __webpack_handle_async_dependencies__([_controllers_cotizaciones_controller_js__WEBPACK_IMPORTED_MODULE_1__, _shared_middleware_loadActiveUser_js__WEBPACK_IMPORTED_MODULE_3__, _shared_middleware_requirePermission_js__WEBPACK_IMPORTED_MODULE_4__, _shared_middleware_requireAnyPermission_js__WEBPACK_IMPORTED_MODULE_5__]);
([_controllers_cotizaciones_controller_js__WEBPACK_IMPORTED_MODULE_1__, _shared_middleware_loadActiveUser_js__WEBPACK_IMPORTED_MODULE_3__, _shared_middleware_requirePermission_js__WEBPACK_IMPORTED_MODULE_4__, _shared_middleware_requireAnyPermission_js__WEBPACK_IMPORTED_MODULE_5__] = __webpack_async_dependencies__.then ? (await __webpack_async_dependencies__)() : __webpack_async_dependencies__);








const cotizacionesRouter = (0,express__WEBPACK_IMPORTED_MODULE_0__.Router)();
cotizacionesRouter.use(_shared_middleware_authMiddleware_js__WEBPACK_IMPORTED_MODULE_2__/* .authenticate */ .Q, _shared_middleware_loadActiveUser_js__WEBPACK_IMPORTED_MODULE_3__/* .loadActiveUser */ .o);
cotizacionesRouter.get('/', (0,_shared_middleware_requireAnyPermission_js__WEBPACK_IMPORTED_MODULE_5__/* .requireAnyPermission */ .H)(['cotizaciones:gestionar', 'cotizaciones:seleccionar']), _controllers_cotizaciones_controller_js__WEBPACK_IMPORTED_MODULE_1__/* .cotizacionesController */ .a.list);
cotizacionesRouter.post('/', (0,_shared_middleware_requirePermission_js__WEBPACK_IMPORTED_MODULE_4__/* .requirePermission */ .P)('cotizaciones:gestionar'), (0,_shared_middleware_validateSchema_js__WEBPACK_IMPORTED_MODULE_6__/* .validateSchema */ .i)(_validation_cotizacion_schema_js__WEBPACK_IMPORTED_MODULE_7__/* .createCotizacionSchema */ .L), _controllers_cotizaciones_controller_js__WEBPACK_IMPORTED_MODULE_1__/* .cotizacionesController */ .a.create);
cotizacionesRouter.post('/:id/seleccionar', (0,_shared_middleware_requirePermission_js__WEBPACK_IMPORTED_MODULE_4__/* .requirePermission */ .P)('cotizaciones:seleccionar'), _controllers_cotizaciones_controller_js__WEBPACK_IMPORTED_MODULE_1__/* .cotizacionesController */ .a.seleccionar);
cotizacionesRouter.post('/:id/rechazar', (0,_shared_middleware_requirePermission_js__WEBPACK_IMPORTED_MODULE_4__/* .requirePermission */ .P)('cotizaciones:seleccionar'), _controllers_cotizaciones_controller_js__WEBPACK_IMPORTED_MODULE_1__/* .cotizacionesController */ .a.rechazar);
cotizacionesRouter.post('/:id/nueva-version', (0,_shared_middleware_requirePermission_js__WEBPACK_IMPORTED_MODULE_4__/* .requirePermission */ .P)('cotizaciones:gestionar'), _controllers_cotizaciones_controller_js__WEBPACK_IMPORTED_MODULE_1__/* .cotizacionesController */ .a.nuevaVersion);
cotizacionesRouter.post('/:id/recibir', (0,_shared_middleware_requirePermission_js__WEBPACK_IMPORTED_MODULE_4__/* .requirePermission */ .P)('cotizaciones:gestionar'), _controllers_cotizaciones_controller_js__WEBPACK_IMPORTED_MODULE_1__/* .cotizacionesController */ .a.recibir);
cotizacionesRouter.get('/:id', (0,_shared_middleware_requireAnyPermission_js__WEBPACK_IMPORTED_MODULE_5__/* .requireAnyPermission */ .H)(['cotizaciones:gestionar', 'cotizaciones:seleccionar']), _controllers_cotizaciones_controller_js__WEBPACK_IMPORTED_MODULE_1__/* .cotizacionesController */ .a.getOne);
cotizacionesRouter.patch('/:id', (0,_shared_middleware_requirePermission_js__WEBPACK_IMPORTED_MODULE_4__/* .requirePermission */ .P)('cotizaciones:gestionar'), (0,_shared_middleware_validateSchema_js__WEBPACK_IMPORTED_MODULE_6__/* .validateSchema */ .i)(_validation_cotizacion_schema_js__WEBPACK_IMPORTED_MODULE_7__/* .updateCotizacionSchema */ .m), _controllers_cotizaciones_controller_js__WEBPACK_IMPORTED_MODULE_1__/* .cotizacionesController */ .a.update);
cotizacionesRouter.delete('/:id', (0,_shared_middleware_requirePermission_js__WEBPACK_IMPORTED_MODULE_4__/* .requirePermission */ .P)('cotizaciones:gestionar'), _controllers_cotizaciones_controller_js__WEBPACK_IMPORTED_MODULE_1__/* .cotizacionesController */ .a.remove);
__webpack_async_result__();
} catch(e) { __webpack_async_result__(e); } });

/***/ },

/***/ 4612
(__webpack_module__, __webpack_exports__, __webpack_require__) {

__webpack_require__.a(__webpack_module__, async (__webpack_handle_async_dependencies__, __webpack_async_result__) => { try {
/* harmony export */ __webpack_require__.d(__webpack_exports__, {
/* harmony export */   t: () => (/* binding */ facturasRouter)
/* harmony export */ });
/* harmony import */ var express__WEBPACK_IMPORTED_MODULE_0__ = __webpack_require__(2674);
/* harmony import */ var _controllers_facturas_controller_js__WEBPACK_IMPORTED_MODULE_1__ = __webpack_require__(3123);
/* harmony import */ var _controllers_factura_documentos_controller_js__WEBPACK_IMPORTED_MODULE_2__ = __webpack_require__(360);
/* harmony import */ var _shared_middleware_authMiddleware_js__WEBPACK_IMPORTED_MODULE_3__ = __webpack_require__(869);
/* harmony import */ var _shared_middleware_loadActiveUser_js__WEBPACK_IMPORTED_MODULE_4__ = __webpack_require__(4046);
/* harmony import */ var _shared_middleware_requireAnyPermission_js__WEBPACK_IMPORTED_MODULE_5__ = __webpack_require__(5339);
/* harmony import */ var _shared_middleware_requirePermission_js__WEBPACK_IMPORTED_MODULE_6__ = __webpack_require__(5387);
/* harmony import */ var _shared_middleware_validateSchema_js__WEBPACK_IMPORTED_MODULE_7__ = __webpack_require__(8926);
/* harmony import */ var _validation_factura_schema_mjs__WEBPACK_IMPORTED_MODULE_8__ = __webpack_require__(4648);
var __webpack_async_dependencies__ = __webpack_handle_async_dependencies__([_controllers_facturas_controller_js__WEBPACK_IMPORTED_MODULE_1__, _controllers_factura_documentos_controller_js__WEBPACK_IMPORTED_MODULE_2__, _shared_middleware_loadActiveUser_js__WEBPACK_IMPORTED_MODULE_4__, _shared_middleware_requireAnyPermission_js__WEBPACK_IMPORTED_MODULE_5__, _shared_middleware_requirePermission_js__WEBPACK_IMPORTED_MODULE_6__]);
([_controllers_facturas_controller_js__WEBPACK_IMPORTED_MODULE_1__, _controllers_factura_documentos_controller_js__WEBPACK_IMPORTED_MODULE_2__, _shared_middleware_loadActiveUser_js__WEBPACK_IMPORTED_MODULE_4__, _shared_middleware_requireAnyPermission_js__WEBPACK_IMPORTED_MODULE_5__, _shared_middleware_requirePermission_js__WEBPACK_IMPORTED_MODULE_6__] = __webpack_async_dependencies__.then ? (await __webpack_async_dependencies__)() : __webpack_async_dependencies__);









const facturasRouter = (0,express__WEBPACK_IMPORTED_MODULE_0__.Router)();
facturasRouter.use(_shared_middleware_authMiddleware_js__WEBPACK_IMPORTED_MODULE_3__/* .authenticate */ .Q, _shared_middleware_loadActiveUser_js__WEBPACK_IMPORTED_MODULE_4__/* .loadActiveUser */ .o);
facturasRouter.get('/opciones-ordenes', (0,_shared_middleware_requireAnyPermission_js__WEBPACK_IMPORTED_MODULE_5__/* .requireAnyPermission */ .H)(['facturas:gestionar', 'facturas:aprobar']), _controllers_facturas_controller_js__WEBPACK_IMPORTED_MODULE_1__/* .facturasController */ .s.opcionesOrdenes);
facturasRouter.get('/', (0,_shared_middleware_requireAnyPermission_js__WEBPACK_IMPORTED_MODULE_5__/* .requireAnyPermission */ .H)(['facturas:gestionar', 'facturas:aprobar']), _controllers_facturas_controller_js__WEBPACK_IMPORTED_MODULE_1__/* .facturasController */ .s.list);
facturasRouter.post('/', (0,_shared_middleware_requirePermission_js__WEBPACK_IMPORTED_MODULE_6__/* .requirePermission */ .P)('facturas:gestionar'), (0,_shared_middleware_validateSchema_js__WEBPACK_IMPORTED_MODULE_7__/* .validateSchema */ .i)(_validation_factura_schema_mjs__WEBPACK_IMPORTED_MODULE_8__/* .createFacturaSchema */ .m6), _controllers_facturas_controller_js__WEBPACK_IMPORTED_MODULE_1__/* .facturasController */ .s.create);
facturasRouter.post('/:id/documentos', (0,_shared_middleware_requirePermission_js__WEBPACK_IMPORTED_MODULE_6__/* .requirePermission */ .P)('facturas:gestionar'), _controllers_factura_documentos_controller_js__WEBPACK_IMPORTED_MODULE_2__/* .facturaDocumentosController */ .k.subir);
facturasRouter.get('/:id/documentos/:documentoId/descargar', (0,_shared_middleware_requireAnyPermission_js__WEBPACK_IMPORTED_MODULE_5__/* .requireAnyPermission */ .H)(['facturas:gestionar', 'facturas:aprobar']), _controllers_factura_documentos_controller_js__WEBPACK_IMPORTED_MODULE_2__/* .facturaDocumentosController */ .k.descargar);
facturasRouter.delete('/:id/documentos/:documentoId', (0,_shared_middleware_requirePermission_js__WEBPACK_IMPORTED_MODULE_6__/* .requirePermission */ .P)('facturas:gestionar'), _controllers_factura_documentos_controller_js__WEBPACK_IMPORTED_MODULE_2__/* .facturaDocumentosController */ .k.eliminar);
facturasRouter.get('/:id', (0,_shared_middleware_requireAnyPermission_js__WEBPACK_IMPORTED_MODULE_5__/* .requireAnyPermission */ .H)(['facturas:gestionar', 'facturas:aprobar']), _controllers_facturas_controller_js__WEBPACK_IMPORTED_MODULE_1__/* .facturasController */ .s.getOne);
facturasRouter.patch('/:id', (0,_shared_middleware_requirePermission_js__WEBPACK_IMPORTED_MODULE_6__/* .requirePermission */ .P)('facturas:gestionar'), (0,_shared_middleware_validateSchema_js__WEBPACK_IMPORTED_MODULE_7__/* .validateSchema */ .i)(_validation_factura_schema_mjs__WEBPACK_IMPORTED_MODULE_8__/* .updateFacturaSchema */ .T8), _controllers_facturas_controller_js__WEBPACK_IMPORTED_MODULE_1__/* .facturasController */ .s.update);
facturasRouter.post('/:id/enviar', (0,_shared_middleware_requirePermission_js__WEBPACK_IMPORTED_MODULE_6__/* .requirePermission */ .P)('facturas:gestionar'), _controllers_facturas_controller_js__WEBPACK_IMPORTED_MODULE_1__/* .facturasController */ .s.send);
facturasRouter.post('/:id/aprobar', (0,_shared_middleware_requirePermission_js__WEBPACK_IMPORTED_MODULE_6__/* .requirePermission */ .P)('facturas:aprobar'), _controllers_facturas_controller_js__WEBPACK_IMPORTED_MODULE_1__/* .facturasController */ .s.approve);
facturasRouter.post('/:id/rechazar', (0,_shared_middleware_requirePermission_js__WEBPACK_IMPORTED_MODULE_6__/* .requirePermission */ .P)('facturas:aprobar'), (0,_shared_middleware_validateSchema_js__WEBPACK_IMPORTED_MODULE_7__/* .validateSchema */ .i)(_validation_factura_schema_mjs__WEBPACK_IMPORTED_MODULE_8__/* .motivoSchema */ .Mc), _controllers_facturas_controller_js__WEBPACK_IMPORTED_MODULE_1__/* .facturasController */ .s.reject);
facturasRouter.post('/:id/cancelar', (0,_shared_middleware_requirePermission_js__WEBPACK_IMPORTED_MODULE_6__/* .requirePermission */ .P)('facturas:gestionar'), (0,_shared_middleware_validateSchema_js__WEBPACK_IMPORTED_MODULE_7__/* .validateSchema */ .i)(_validation_factura_schema_mjs__WEBPACK_IMPORTED_MODULE_8__/* .motivoSchema */ .Mc), _controllers_facturas_controller_js__WEBPACK_IMPORTED_MODULE_1__/* .facturasController */ .s.cancel);
facturasRouter.post('/ordenes/:ordenId/cerrar-facturacion', (0,_shared_middleware_requirePermission_js__WEBPACK_IMPORTED_MODULE_6__/* .requirePermission */ .P)('facturas:gestionar'), _controllers_facturas_controller_js__WEBPACK_IMPORTED_MODULE_1__/* .facturasController */ .s.cerrarFacturacion);
__webpack_async_result__();
} catch(e) { __webpack_async_result__(e); } });

/***/ },

/***/ 1615
(__webpack_module__, __webpack_exports__, __webpack_require__) {

__webpack_require__.a(__webpack_module__, async (__webpack_handle_async_dependencies__, __webpack_async_result__) => { try {
/* harmony export */ __webpack_require__.d(__webpack_exports__, {
/* harmony export */   y: () => (/* binding */ ordenesRouter)
/* harmony export */ });
/* harmony import */ var express__WEBPACK_IMPORTED_MODULE_0__ = __webpack_require__(2674);
/* harmony import */ var _controllers_ordenes_controller_js__WEBPACK_IMPORTED_MODULE_1__ = __webpack_require__(5686);
/* harmony import */ var _controllers_orden_documentos_controller_js__WEBPACK_IMPORTED_MODULE_2__ = __webpack_require__(1204);
/* harmony import */ var _shared_middleware_authMiddleware_js__WEBPACK_IMPORTED_MODULE_3__ = __webpack_require__(869);
/* harmony import */ var _shared_middleware_loadActiveUser_js__WEBPACK_IMPORTED_MODULE_4__ = __webpack_require__(4046);
/* harmony import */ var _shared_middleware_requirePermission_js__WEBPACK_IMPORTED_MODULE_5__ = __webpack_require__(5387);
/* harmony import */ var _shared_middleware_requireAnyPermission_js__WEBPACK_IMPORTED_MODULE_6__ = __webpack_require__(5339);
/* harmony import */ var _shared_middleware_validateSchema_js__WEBPACK_IMPORTED_MODULE_7__ = __webpack_require__(8926);
/* harmony import */ var _validation_orden_schema_js__WEBPACK_IMPORTED_MODULE_8__ = __webpack_require__(2613);
var __webpack_async_dependencies__ = __webpack_handle_async_dependencies__([_controllers_ordenes_controller_js__WEBPACK_IMPORTED_MODULE_1__, _controllers_orden_documentos_controller_js__WEBPACK_IMPORTED_MODULE_2__, _shared_middleware_loadActiveUser_js__WEBPACK_IMPORTED_MODULE_4__, _shared_middleware_requirePermission_js__WEBPACK_IMPORTED_MODULE_5__, _shared_middleware_requireAnyPermission_js__WEBPACK_IMPORTED_MODULE_6__]);
([_controllers_ordenes_controller_js__WEBPACK_IMPORTED_MODULE_1__, _controllers_orden_documentos_controller_js__WEBPACK_IMPORTED_MODULE_2__, _shared_middleware_loadActiveUser_js__WEBPACK_IMPORTED_MODULE_4__, _shared_middleware_requirePermission_js__WEBPACK_IMPORTED_MODULE_5__, _shared_middleware_requireAnyPermission_js__WEBPACK_IMPORTED_MODULE_6__] = __webpack_async_dependencies__.then ? (await __webpack_async_dependencies__)() : __webpack_async_dependencies__);









const ordenesRouter = (0,express__WEBPACK_IMPORTED_MODULE_0__.Router)();
ordenesRouter.use(_shared_middleware_authMiddleware_js__WEBPACK_IMPORTED_MODULE_3__/* .authenticate */ .Q, _shared_middleware_loadActiveUser_js__WEBPACK_IMPORTED_MODULE_4__/* .loadActiveUser */ .o);

// Rutas específicas ANTES de /:id (si no, ':id' capturaría estos segmentos)
ordenesRouter.get('/opciones-solicitudes', (0,_shared_middleware_requireAnyPermission_js__WEBPACK_IMPORTED_MODULE_6__/* .requireAnyPermission */ .H)(['ordenes:gestionar', 'ordenes:aprobar']), _controllers_ordenes_controller_js__WEBPACK_IMPORTED_MODULE_1__/* .ordenesController */ .z.opcionesSolicitudes);
ordenesRouter.get('/aprobadores-opciones', (0,_shared_middleware_requireAnyPermission_js__WEBPACK_IMPORTED_MODULE_6__/* .requireAnyPermission */ .H)(['ordenes:gestionar', 'ordenes:aprobar']), _controllers_ordenes_controller_js__WEBPACK_IMPORTED_MODULE_1__/* .ordenesController */ .z.aprobadoresOpciones);
ordenesRouter.get('/', (0,_shared_middleware_requireAnyPermission_js__WEBPACK_IMPORTED_MODULE_6__/* .requireAnyPermission */ .H)(['ordenes:gestionar', 'ordenes:aprobar']), _controllers_ordenes_controller_js__WEBPACK_IMPORTED_MODULE_1__/* .ordenesController */ .z.list);
ordenesRouter.post('/', (0,_shared_middleware_requirePermission_js__WEBPACK_IMPORTED_MODULE_5__/* .requirePermission */ .P)('ordenes:gestionar'), (0,_shared_middleware_validateSchema_js__WEBPACK_IMPORTED_MODULE_7__/* .validateSchema */ .i)(_validation_orden_schema_js__WEBPACK_IMPORTED_MODULE_8__/* .createOrdenSchema */ .Id), _controllers_ordenes_controller_js__WEBPACK_IMPORTED_MODULE_1__/* .ordenesController */ .z.create);
ordenesRouter.post('/desde-solicitud', (0,_shared_middleware_requirePermission_js__WEBPACK_IMPORTED_MODULE_5__/* .requirePermission */ .P)('ordenes:gestionar'), (0,_shared_middleware_validateSchema_js__WEBPACK_IMPORTED_MODULE_7__/* .validateSchema */ .i)(_validation_orden_schema_js__WEBPACK_IMPORTED_MODULE_8__/* .createOrdenDirectaSchema */ ._l), _controllers_ordenes_controller_js__WEBPACK_IMPORTED_MODULE_1__/* .ordenesController */ .z.createDesdeSolicitud);
ordenesRouter.get('/:id', (0,_shared_middleware_requireAnyPermission_js__WEBPACK_IMPORTED_MODULE_6__/* .requireAnyPermission */ .H)(['ordenes:gestionar', 'ordenes:aprobar']), _controllers_ordenes_controller_js__WEBPACK_IMPORTED_MODULE_1__/* .ordenesController */ .z.getOne);
ordenesRouter.get('/:id/pdf', (0,_shared_middleware_requireAnyPermission_js__WEBPACK_IMPORTED_MODULE_6__/* .requireAnyPermission */ .H)(['ordenes:gestionar', 'ordenes:aprobar']), _controllers_ordenes_controller_js__WEBPACK_IMPORTED_MODULE_1__/* .ordenesController */ .z.descargarPdf);
ordenesRouter.patch('/:id', (0,_shared_middleware_requirePermission_js__WEBPACK_IMPORTED_MODULE_5__/* .requirePermission */ .P)('ordenes:gestionar'), (0,_shared_middleware_validateSchema_js__WEBPACK_IMPORTED_MODULE_7__/* .validateSchema */ .i)(_validation_orden_schema_js__WEBPACK_IMPORTED_MODULE_8__/* .updateOrdenSchema */ .ht), _controllers_ordenes_controller_js__WEBPACK_IMPORTED_MODULE_1__/* .ordenesController */ .z.update);
ordenesRouter.delete('/:id', (0,_shared_middleware_requirePermission_js__WEBPACK_IMPORTED_MODULE_5__/* .requirePermission */ .P)('ordenes:gestionar'), _controllers_ordenes_controller_js__WEBPACK_IMPORTED_MODULE_1__/* .ordenesController */ .z.remove);
ordenesRouter.post('/:id/documentos', (0,_shared_middleware_requirePermission_js__WEBPACK_IMPORTED_MODULE_5__/* .requirePermission */ .P)('ordenes:gestionar'), _controllers_orden_documentos_controller_js__WEBPACK_IMPORTED_MODULE_2__/* .ordenDocumentosController */ .a.subir);
ordenesRouter.get('/:id/documentos/:documentoId/descargar', (0,_shared_middleware_requireAnyPermission_js__WEBPACK_IMPORTED_MODULE_6__/* .requireAnyPermission */ .H)(['ordenes:gestionar', 'ordenes:aprobar']), _controllers_orden_documentos_controller_js__WEBPACK_IMPORTED_MODULE_2__/* .ordenDocumentosController */ .a.descargar);
ordenesRouter.delete('/:id/documentos/:documentoId', (0,_shared_middleware_requirePermission_js__WEBPACK_IMPORTED_MODULE_5__/* .requirePermission */ .P)('ordenes:gestionar'), _controllers_orden_documentos_controller_js__WEBPACK_IMPORTED_MODULE_2__/* .ordenDocumentosController */ .a.eliminar);

// ============ Aprobaciones y transiciones ============
ordenesRouter.put('/:id/aprobadores', (0,_shared_middleware_requirePermission_js__WEBPACK_IMPORTED_MODULE_5__/* .requirePermission */ .P)('ordenes:gestionar'), (0,_shared_middleware_validateSchema_js__WEBPACK_IMPORTED_MODULE_7__/* .validateSchema */ .i)(_validation_orden_schema_js__WEBPACK_IMPORTED_MODULE_8__/* .asignarAprobacionesSchema */ .jc), _controllers_ordenes_controller_js__WEBPACK_IMPORTED_MODULE_1__/* .ordenesController */ .z.asignarAprobadores);
ordenesRouter.post('/:id/enviar-aprobacion', (0,_shared_middleware_requirePermission_js__WEBPACK_IMPORTED_MODULE_5__/* .requirePermission */ .P)('ordenes:gestionar'), _controllers_ordenes_controller_js__WEBPACK_IMPORTED_MODULE_1__/* .ordenesController */ .z.enviarAprobacion);
ordenesRouter.post('/:id/aprobaciones/:nivel/decidir', (0,_shared_middleware_requirePermission_js__WEBPACK_IMPORTED_MODULE_5__/* .requirePermission */ .P)('ordenes:aprobar'), (0,_shared_middleware_validateSchema_js__WEBPACK_IMPORTED_MODULE_7__/* .validateSchema */ .i)(_validation_orden_schema_js__WEBPACK_IMPORTED_MODULE_8__/* .decidirAprobacionSchema */ .wF), _controllers_ordenes_controller_js__WEBPACK_IMPORTED_MODULE_1__/* .ordenesController */ .z.decidir);
ordenesRouter.post('/:id/enviar', (0,_shared_middleware_requirePermission_js__WEBPACK_IMPORTED_MODULE_5__/* .requirePermission */ .P)('ordenes:gestionar'), _controllers_ordenes_controller_js__WEBPACK_IMPORTED_MODULE_1__/* .ordenesController */ .z.enviar);
ordenesRouter.post('/:id/completar', (0,_shared_middleware_requirePermission_js__WEBPACK_IMPORTED_MODULE_5__/* .requirePermission */ .P)('ordenes:gestionar'), _controllers_ordenes_controller_js__WEBPACK_IMPORTED_MODULE_1__/* .ordenesController */ .z.completar);
ordenesRouter.post('/:id/enviar-proveedor', (0,_shared_middleware_requirePermission_js__WEBPACK_IMPORTED_MODULE_5__/* .requirePermission */ .P)('ordenes:gestionar'), _controllers_ordenes_controller_js__WEBPACK_IMPORTED_MODULE_1__/* .ordenesController */ .z.enviarProveedor);
ordenesRouter.post('/:id/cancelar', (0,_shared_middleware_requirePermission_js__WEBPACK_IMPORTED_MODULE_5__/* .requirePermission */ .P)('ordenes:gestionar'), _controllers_ordenes_controller_js__WEBPACK_IMPORTED_MODULE_1__/* .ordenesController */ .z.cancelar);
__webpack_async_result__();
} catch(e) { __webpack_async_result__(e); } });

/***/ },

/***/ 3250
(__webpack_module__, __webpack_exports__, __webpack_require__) {

__webpack_require__.a(__webpack_module__, async (__webpack_handle_async_dependencies__, __webpack_async_result__) => { try {
/* harmony export */ __webpack_require__.d(__webpack_exports__, {
/* harmony export */   e: () => (/* binding */ pagosRouter)
/* harmony export */ });
/* harmony import */ var express__WEBPACK_IMPORTED_MODULE_0__ = __webpack_require__(2674);
/* harmony import */ var _controllers_pagos_controller_js__WEBPACK_IMPORTED_MODULE_1__ = __webpack_require__(7420);
/* harmony import */ var _controllers_pago_documentos_controller_js__WEBPACK_IMPORTED_MODULE_2__ = __webpack_require__(8515);
/* harmony import */ var _shared_middleware_authMiddleware_js__WEBPACK_IMPORTED_MODULE_3__ = __webpack_require__(869);
/* harmony import */ var _shared_middleware_loadActiveUser_js__WEBPACK_IMPORTED_MODULE_4__ = __webpack_require__(4046);
/* harmony import */ var _shared_middleware_requirePermission_js__WEBPACK_IMPORTED_MODULE_5__ = __webpack_require__(5387);
/* harmony import */ var _shared_middleware_validateSchema_js__WEBPACK_IMPORTED_MODULE_6__ = __webpack_require__(8926);
/* harmony import */ var _validation_pago_schema_js__WEBPACK_IMPORTED_MODULE_7__ = __webpack_require__(4663);
var __webpack_async_dependencies__ = __webpack_handle_async_dependencies__([_controllers_pagos_controller_js__WEBPACK_IMPORTED_MODULE_1__, _controllers_pago_documentos_controller_js__WEBPACK_IMPORTED_MODULE_2__, _shared_middleware_loadActiveUser_js__WEBPACK_IMPORTED_MODULE_4__, _shared_middleware_requirePermission_js__WEBPACK_IMPORTED_MODULE_5__]);
([_controllers_pagos_controller_js__WEBPACK_IMPORTED_MODULE_1__, _controllers_pago_documentos_controller_js__WEBPACK_IMPORTED_MODULE_2__, _shared_middleware_loadActiveUser_js__WEBPACK_IMPORTED_MODULE_4__, _shared_middleware_requirePermission_js__WEBPACK_IMPORTED_MODULE_5__] = __webpack_async_dependencies__.then ? (await __webpack_async_dependencies__)() : __webpack_async_dependencies__);








const pagosRouter = (0,express__WEBPACK_IMPORTED_MODULE_0__.Router)();
pagosRouter.use(_shared_middleware_authMiddleware_js__WEBPACK_IMPORTED_MODULE_3__/* .authenticate */ .Q, _shared_middleware_loadActiveUser_js__WEBPACK_IMPORTED_MODULE_4__/* .loadActiveUser */ .o);
pagosRouter.get('/facturas-disponibles', (0,_shared_middleware_requirePermission_js__WEBPACK_IMPORTED_MODULE_5__/* .requirePermission */ .P)('pagos:gestionar'), _controllers_pagos_controller_js__WEBPACK_IMPORTED_MODULE_1__/* .pagosController */ .H.disponibles);
pagosRouter.get('/', (0,_shared_middleware_requirePermission_js__WEBPACK_IMPORTED_MODULE_5__/* .requirePermission */ .P)('pagos:gestionar'), _controllers_pagos_controller_js__WEBPACK_IMPORTED_MODULE_1__/* .pagosController */ .H.list);
pagosRouter.post('/', (0,_shared_middleware_requirePermission_js__WEBPACK_IMPORTED_MODULE_5__/* .requirePermission */ .P)('pagos:gestionar'), (0,_shared_middleware_validateSchema_js__WEBPACK_IMPORTED_MODULE_6__/* .validateSchema */ .i)(_validation_pago_schema_js__WEBPACK_IMPORTED_MODULE_7__/* .createPagoSchema */ .bq), _controllers_pagos_controller_js__WEBPACK_IMPORTED_MODULE_1__/* .pagosController */ .H.create);
pagosRouter.get('/:id', (0,_shared_middleware_requirePermission_js__WEBPACK_IMPORTED_MODULE_5__/* .requirePermission */ .P)('pagos:gestionar'), _controllers_pagos_controller_js__WEBPACK_IMPORTED_MODULE_1__/* .pagosController */ .H.getOne);
pagosRouter.patch('/:id', (0,_shared_middleware_requirePermission_js__WEBPACK_IMPORTED_MODULE_5__/* .requirePermission */ .P)('pagos:gestionar'), (0,_shared_middleware_validateSchema_js__WEBPACK_IMPORTED_MODULE_6__/* .validateSchema */ .i)(_validation_pago_schema_js__WEBPACK_IMPORTED_MODULE_7__/* .updatePagoSchema */ .Kz), _controllers_pagos_controller_js__WEBPACK_IMPORTED_MODULE_1__/* .pagosController */ .H.update);
pagosRouter.post('/:id/aplicar', (0,_shared_middleware_requirePermission_js__WEBPACK_IMPORTED_MODULE_5__/* .requirePermission */ .P)('pagos:gestionar'), (0,_shared_middleware_validateSchema_js__WEBPACK_IMPORTED_MODULE_6__/* .validateSchema */ .i)(_validation_pago_schema_js__WEBPACK_IMPORTED_MODULE_7__/* .aplicarPagoSchema */ .dG), _controllers_pagos_controller_js__WEBPACK_IMPORTED_MODULE_1__/* .pagosController */ .H.aplicar);
pagosRouter.delete('/:id/aplicaciones/:aplicacionId', (0,_shared_middleware_requirePermission_js__WEBPACK_IMPORTED_MODULE_5__/* .requirePermission */ .P)('pagos:gestionar'), _controllers_pagos_controller_js__WEBPACK_IMPORTED_MODULE_1__/* .pagosController */ .H.quitarAplicacion);
pagosRouter.post('/:id/procesar', (0,_shared_middleware_requirePermission_js__WEBPACK_IMPORTED_MODULE_5__/* .requirePermission */ .P)('pagos:gestionar'), _controllers_pagos_controller_js__WEBPACK_IMPORTED_MODULE_1__/* .pagosController */ .H.procesar);
pagosRouter.post('/:id/documentos', (0,_shared_middleware_requirePermission_js__WEBPACK_IMPORTED_MODULE_5__/* .requirePermission */ .P)('pagos:gestionar'), _controllers_pago_documentos_controller_js__WEBPACK_IMPORTED_MODULE_2__/* .pagoDocumentosController */ .b.subir);
pagosRouter.get('/:id/documentos/:documentoId/descargar', (0,_shared_middleware_requirePermission_js__WEBPACK_IMPORTED_MODULE_5__/* .requirePermission */ .P)('pagos:gestionar'), _controllers_pago_documentos_controller_js__WEBPACK_IMPORTED_MODULE_2__/* .pagoDocumentosController */ .b.descargar);
pagosRouter.delete('/:id/documentos/:documentoId', (0,_shared_middleware_requirePermission_js__WEBPACK_IMPORTED_MODULE_5__/* .requirePermission */ .P)('pagos:gestionar'), _controllers_pago_documentos_controller_js__WEBPACK_IMPORTED_MODULE_2__/* .pagoDocumentosController */ .b.eliminar);
pagosRouter.post('/:id/cancelar', (0,_shared_middleware_requirePermission_js__WEBPACK_IMPORTED_MODULE_5__/* .requirePermission */ .P)('pagos:gestionar'), (0,_shared_middleware_validateSchema_js__WEBPACK_IMPORTED_MODULE_6__/* .validateSchema */ .i)(_validation_pago_schema_js__WEBPACK_IMPORTED_MODULE_7__/* .cancelarPagoSchema */ .w_), _controllers_pagos_controller_js__WEBPACK_IMPORTED_MODULE_1__/* .pagosController */ .H.cancelar);
__webpack_async_result__();
} catch(e) { __webpack_async_result__(e); } });

/***/ },

/***/ 7835
(__webpack_module__, __webpack_exports__, __webpack_require__) {

__webpack_require__.a(__webpack_module__, async (__webpack_handle_async_dependencies__, __webpack_async_result__) => { try {
/* harmony export */ __webpack_require__.d(__webpack_exports__, {
/* harmony export */   g: () => (/* binding */ presupuestosRouter)
/* harmony export */ });
/* harmony import */ var express__WEBPACK_IMPORTED_MODULE_0__ = __webpack_require__(2674);
/* harmony import */ var _controllers_presupuestos_controller_js__WEBPACK_IMPORTED_MODULE_1__ = __webpack_require__(1632);
/* harmony import */ var _shared_middleware_authMiddleware_js__WEBPACK_IMPORTED_MODULE_2__ = __webpack_require__(869);
/* harmony import */ var _shared_middleware_loadActiveUser_js__WEBPACK_IMPORTED_MODULE_3__ = __webpack_require__(4046);
/* harmony import */ var _shared_middleware_requirePermission_js__WEBPACK_IMPORTED_MODULE_4__ = __webpack_require__(5387);
/* harmony import */ var _shared_middleware_validateSchema_js__WEBPACK_IMPORTED_MODULE_5__ = __webpack_require__(8926);
/* harmony import */ var _validation_presupuesto_schema_js__WEBPACK_IMPORTED_MODULE_6__ = __webpack_require__(5488);
var __webpack_async_dependencies__ = __webpack_handle_async_dependencies__([_controllers_presupuestos_controller_js__WEBPACK_IMPORTED_MODULE_1__, _shared_middleware_loadActiveUser_js__WEBPACK_IMPORTED_MODULE_3__, _shared_middleware_requirePermission_js__WEBPACK_IMPORTED_MODULE_4__]);
([_controllers_presupuestos_controller_js__WEBPACK_IMPORTED_MODULE_1__, _shared_middleware_loadActiveUser_js__WEBPACK_IMPORTED_MODULE_3__, _shared_middleware_requirePermission_js__WEBPACK_IMPORTED_MODULE_4__] = __webpack_async_dependencies__.then ? (await __webpack_async_dependencies__)() : __webpack_async_dependencies__);







const presupuestosRouter = (0,express__WEBPACK_IMPORTED_MODULE_0__.Router)();
presupuestosRouter.use(_shared_middleware_authMiddleware_js__WEBPACK_IMPORTED_MODULE_2__/* .authenticate */ .Q, _shared_middleware_loadActiveUser_js__WEBPACK_IMPORTED_MODULE_3__/* .loadActiveUser */ .o);
presupuestosRouter.get('/', (0,_shared_middleware_requirePermission_js__WEBPACK_IMPORTED_MODULE_4__/* .requirePermission */ .P)('presupuestos:gestionar'), _controllers_presupuestos_controller_js__WEBPACK_IMPORTED_MODULE_1__/* .presupuestosController */ .p.list);
presupuestosRouter.post('/', (0,_shared_middleware_requirePermission_js__WEBPACK_IMPORTED_MODULE_4__/* .requirePermission */ .P)('presupuestos:gestionar'), (0,_shared_middleware_validateSchema_js__WEBPACK_IMPORTED_MODULE_5__/* .validateSchema */ .i)(_validation_presupuesto_schema_js__WEBPACK_IMPORTED_MODULE_6__/* .createPresupuestoSchema */ .P), _controllers_presupuestos_controller_js__WEBPACK_IMPORTED_MODULE_1__/* .presupuestosController */ .p.create);
presupuestosRouter.get('/:id/movimientos', (0,_shared_middleware_requirePermission_js__WEBPACK_IMPORTED_MODULE_4__/* .requirePermission */ .P)('presupuestos:gestionar'), _controllers_presupuestos_controller_js__WEBPACK_IMPORTED_MODULE_1__/* .presupuestosController */ .p.movimientos);
presupuestosRouter.get('/:id', (0,_shared_middleware_requirePermission_js__WEBPACK_IMPORTED_MODULE_4__/* .requirePermission */ .P)('presupuestos:gestionar'), _controllers_presupuestos_controller_js__WEBPACK_IMPORTED_MODULE_1__/* .presupuestosController */ .p.getOne);
presupuestosRouter.patch('/:id', (0,_shared_middleware_requirePermission_js__WEBPACK_IMPORTED_MODULE_4__/* .requirePermission */ .P)('presupuestos:gestionar'), (0,_shared_middleware_validateSchema_js__WEBPACK_IMPORTED_MODULE_5__/* .validateSchema */ .i)(_validation_presupuesto_schema_js__WEBPACK_IMPORTED_MODULE_6__/* .updatePresupuestoSchema */ .m), _controllers_presupuestos_controller_js__WEBPACK_IMPORTED_MODULE_1__/* .presupuestosController */ .p.update);
presupuestosRouter.delete('/:id', (0,_shared_middleware_requirePermission_js__WEBPACK_IMPORTED_MODULE_4__/* .requirePermission */ .P)('presupuestos:gestionar'), _controllers_presupuestos_controller_js__WEBPACK_IMPORTED_MODULE_1__/* .presupuestosController */ .p.remove);
__webpack_async_result__();
} catch(e) { __webpack_async_result__(e); } });

/***/ },

/***/ 7085
(__webpack_module__, __webpack_exports__, __webpack_require__) {

__webpack_require__.a(__webpack_module__, async (__webpack_handle_async_dependencies__, __webpack_async_result__) => { try {
/* harmony export */ __webpack_require__.d(__webpack_exports__, {
/* harmony export */   g: () => (/* binding */ recepcionesRouter)
/* harmony export */ });
/* harmony import */ var express__WEBPACK_IMPORTED_MODULE_0__ = __webpack_require__(2674);
/* harmony import */ var _controllers_recepciones_controller_js__WEBPACK_IMPORTED_MODULE_1__ = __webpack_require__(9536);
/* harmony import */ var _shared_middleware_authMiddleware_js__WEBPACK_IMPORTED_MODULE_2__ = __webpack_require__(869);
/* harmony import */ var _shared_middleware_loadActiveUser_js__WEBPACK_IMPORTED_MODULE_3__ = __webpack_require__(4046);
/* harmony import */ var _shared_middleware_requirePermission_js__WEBPACK_IMPORTED_MODULE_4__ = __webpack_require__(5387);
/* harmony import */ var _shared_middleware_validateSchema_js__WEBPACK_IMPORTED_MODULE_5__ = __webpack_require__(8926);
/* harmony import */ var _validation_recepcion_schema_js__WEBPACK_IMPORTED_MODULE_6__ = __webpack_require__(9163);
var __webpack_async_dependencies__ = __webpack_handle_async_dependencies__([_controllers_recepciones_controller_js__WEBPACK_IMPORTED_MODULE_1__, _shared_middleware_loadActiveUser_js__WEBPACK_IMPORTED_MODULE_3__, _shared_middleware_requirePermission_js__WEBPACK_IMPORTED_MODULE_4__]);
([_controllers_recepciones_controller_js__WEBPACK_IMPORTED_MODULE_1__, _shared_middleware_loadActiveUser_js__WEBPACK_IMPORTED_MODULE_3__, _shared_middleware_requirePermission_js__WEBPACK_IMPORTED_MODULE_4__] = __webpack_async_dependencies__.then ? (await __webpack_async_dependencies__)() : __webpack_async_dependencies__);







const recepcionesRouter = (0,express__WEBPACK_IMPORTED_MODULE_0__.Router)();
recepcionesRouter.use(_shared_middleware_authMiddleware_js__WEBPACK_IMPORTED_MODULE_2__/* .authenticate */ .Q, _shared_middleware_loadActiveUser_js__WEBPACK_IMPORTED_MODULE_3__/* .loadActiveUser */ .o);
recepcionesRouter.get('/opciones-ordenes', (0,_shared_middleware_requirePermission_js__WEBPACK_IMPORTED_MODULE_4__/* .requirePermission */ .P)('recepciones:gestionar'), _controllers_recepciones_controller_js__WEBPACK_IMPORTED_MODULE_1__/* .recepcionesController */ .F.opcionesOrdenes);
recepcionesRouter.get('/', (0,_shared_middleware_requirePermission_js__WEBPACK_IMPORTED_MODULE_4__/* .requirePermission */ .P)('recepciones:gestionar'), _controllers_recepciones_controller_js__WEBPACK_IMPORTED_MODULE_1__/* .recepcionesController */ .F.list);
recepcionesRouter.post('/', (0,_shared_middleware_requirePermission_js__WEBPACK_IMPORTED_MODULE_4__/* .requirePermission */ .P)('recepciones:gestionar'), (0,_shared_middleware_validateSchema_js__WEBPACK_IMPORTED_MODULE_5__/* .validateSchema */ .i)(_validation_recepcion_schema_js__WEBPACK_IMPORTED_MODULE_6__/* .createRecepcionSchema */ .m), _controllers_recepciones_controller_js__WEBPACK_IMPORTED_MODULE_1__/* .recepcionesController */ .F.create);
recepcionesRouter.get('/:id', (0,_shared_middleware_requirePermission_js__WEBPACK_IMPORTED_MODULE_4__/* .requirePermission */ .P)('recepciones:gestionar'), _controllers_recepciones_controller_js__WEBPACK_IMPORTED_MODULE_1__/* .recepcionesController */ .F.getOne);
recepcionesRouter.patch('/:id', (0,_shared_middleware_requirePermission_js__WEBPACK_IMPORTED_MODULE_4__/* .requirePermission */ .P)('recepciones:gestionar'), (0,_shared_middleware_validateSchema_js__WEBPACK_IMPORTED_MODULE_5__/* .validateSchema */ .i)(_validation_recepcion_schema_js__WEBPACK_IMPORTED_MODULE_6__/* .updateRecepcionSchema */ .B), _controllers_recepciones_controller_js__WEBPACK_IMPORTED_MODULE_1__/* .recepcionesController */ .F.update);
recepcionesRouter.delete('/:id', (0,_shared_middleware_requirePermission_js__WEBPACK_IMPORTED_MODULE_4__/* .requirePermission */ .P)('recepciones:gestionar'), _controllers_recepciones_controller_js__WEBPACK_IMPORTED_MODULE_1__/* .recepcionesController */ .F.remove);
__webpack_async_result__();
} catch(e) { __webpack_async_result__(e); } });

/***/ },

/***/ 1521
(__webpack_module__, __webpack_exports__, __webpack_require__) {

__webpack_require__.a(__webpack_module__, async (__webpack_handle_async_dependencies__, __webpack_async_result__) => { try {
/* harmony export */ __webpack_require__.d(__webpack_exports__, {
/* harmony export */   C: () => (/* binding */ solicitudesRouter)
/* harmony export */ });
/* harmony import */ var express__WEBPACK_IMPORTED_MODULE_0__ = __webpack_require__(2674);
/* harmony import */ var _controllers_solicitudes_controller_js__WEBPACK_IMPORTED_MODULE_1__ = __webpack_require__(4440);
/* harmony import */ var _controllers_cotizaciones_controller_js__WEBPACK_IMPORTED_MODULE_2__ = __webpack_require__(3227);
/* harmony import */ var _shared_middleware_authMiddleware_js__WEBPACK_IMPORTED_MODULE_3__ = __webpack_require__(869);
/* harmony import */ var _shared_middleware_loadActiveUser_js__WEBPACK_IMPORTED_MODULE_4__ = __webpack_require__(4046);
/* harmony import */ var _shared_middleware_requirePermission_js__WEBPACK_IMPORTED_MODULE_5__ = __webpack_require__(5387);
/* harmony import */ var _shared_middleware_requireAnyPermission_js__WEBPACK_IMPORTED_MODULE_6__ = __webpack_require__(5339);
/* harmony import */ var _shared_middleware_validateSchema_js__WEBPACK_IMPORTED_MODULE_7__ = __webpack_require__(8926);
/* harmony import */ var _validation_solicitud_schema_js__WEBPACK_IMPORTED_MODULE_8__ = __webpack_require__(4379);
var __webpack_async_dependencies__ = __webpack_handle_async_dependencies__([_controllers_solicitudes_controller_js__WEBPACK_IMPORTED_MODULE_1__, _controllers_cotizaciones_controller_js__WEBPACK_IMPORTED_MODULE_2__, _shared_middleware_loadActiveUser_js__WEBPACK_IMPORTED_MODULE_4__, _shared_middleware_requirePermission_js__WEBPACK_IMPORTED_MODULE_5__, _shared_middleware_requireAnyPermission_js__WEBPACK_IMPORTED_MODULE_6__]);
([_controllers_solicitudes_controller_js__WEBPACK_IMPORTED_MODULE_1__, _controllers_cotizaciones_controller_js__WEBPACK_IMPORTED_MODULE_2__, _shared_middleware_loadActiveUser_js__WEBPACK_IMPORTED_MODULE_4__, _shared_middleware_requirePermission_js__WEBPACK_IMPORTED_MODULE_5__, _shared_middleware_requireAnyPermission_js__WEBPACK_IMPORTED_MODULE_6__] = __webpack_async_dependencies__.then ? (await __webpack_async_dependencies__)() : __webpack_async_dependencies__);









const solicitudesRouter = (0,express__WEBPACK_IMPORTED_MODULE_0__.Router)();
solicitudesRouter.use(_shared_middleware_authMiddleware_js__WEBPACK_IMPORTED_MODULE_3__/* .authenticate */ .Q, _shared_middleware_loadActiveUser_js__WEBPACK_IMPORTED_MODULE_4__/* .loadActiveUser */ .o);
solicitudesRouter.get('/opciones', (0,_shared_middleware_requireAnyPermission_js__WEBPACK_IMPORTED_MODULE_6__/* .requireAnyPermission */ .H)(['cotizaciones:gestionar', 'solicitudes:gestionar']), _controllers_cotizaciones_controller_js__WEBPACK_IMPORTED_MODULE_2__/* .cotizacionesController */ .a.solicitudesOpciones);
solicitudesRouter.get('/', (0,_shared_middleware_requireAnyPermission_js__WEBPACK_IMPORTED_MODULE_6__/* .requireAnyPermission */ .H)(['solicitudes:gestionar', 'solicitudes:aprobar']), _controllers_solicitudes_controller_js__WEBPACK_IMPORTED_MODULE_1__/* .solicitudesController */ .P.list);
solicitudesRouter.post('/', (0,_shared_middleware_requirePermission_js__WEBPACK_IMPORTED_MODULE_5__/* .requirePermission */ .P)('solicitudes:gestionar'), (0,_shared_middleware_validateSchema_js__WEBPACK_IMPORTED_MODULE_7__/* .validateSchema */ .i)(_validation_solicitud_schema_js__WEBPACK_IMPORTED_MODULE_8__/* .createSolicitudSchema */ .Cv), _controllers_solicitudes_controller_js__WEBPACK_IMPORTED_MODULE_1__/* .solicitudesController */ .P.create);
solicitudesRouter.post('/:id/aprobar', (0,_shared_middleware_requirePermission_js__WEBPACK_IMPORTED_MODULE_5__/* .requirePermission */ .P)('solicitudes:aprobar'), _controllers_solicitudes_controller_js__WEBPACK_IMPORTED_MODULE_1__/* .solicitudesController */ .P.aprobar);
solicitudesRouter.post('/:id/rechazar', (0,_shared_middleware_requirePermission_js__WEBPACK_IMPORTED_MODULE_5__/* .requirePermission */ .P)('solicitudes:aprobar'), (0,_shared_middleware_validateSchema_js__WEBPACK_IMPORTED_MODULE_7__/* .validateSchema */ .i)(_validation_solicitud_schema_js__WEBPACK_IMPORTED_MODULE_8__/* .rechazarSchema */ .a0), _controllers_solicitudes_controller_js__WEBPACK_IMPORTED_MODULE_1__/* .solicitudesController */ .P.rechazar);
solicitudesRouter.get('/:id', (0,_shared_middleware_requireAnyPermission_js__WEBPACK_IMPORTED_MODULE_6__/* .requireAnyPermission */ .H)(['solicitudes:gestionar', 'solicitudes:aprobar']), _controllers_solicitudes_controller_js__WEBPACK_IMPORTED_MODULE_1__/* .solicitudesController */ .P.getOne);
solicitudesRouter.patch('/:id', (0,_shared_middleware_requirePermission_js__WEBPACK_IMPORTED_MODULE_5__/* .requirePermission */ .P)('solicitudes:gestionar'), (0,_shared_middleware_validateSchema_js__WEBPACK_IMPORTED_MODULE_7__/* .validateSchema */ .i)(_validation_solicitud_schema_js__WEBPACK_IMPORTED_MODULE_8__/* .updateSolicitudSchema */ .dW), _controllers_solicitudes_controller_js__WEBPACK_IMPORTED_MODULE_1__/* .solicitudesController */ .P.update);
solicitudesRouter.put('/:id/distribuciones', (0,_shared_middleware_requirePermission_js__WEBPACK_IMPORTED_MODULE_5__/* .requirePermission */ .P)('solicitudes:gestionar'), (0,_shared_middleware_validateSchema_js__WEBPACK_IMPORTED_MODULE_7__/* .validateSchema */ .i)(_validation_solicitud_schema_js__WEBPACK_IMPORTED_MODULE_8__/* .distribucionesSchema */ .zQ), _controllers_solicitudes_controller_js__WEBPACK_IMPORTED_MODULE_1__/* .solicitudesController */ .P.distribuciones);
solicitudesRouter.delete('/:id', (0,_shared_middleware_requirePermission_js__WEBPACK_IMPORTED_MODULE_5__/* .requirePermission */ .P)('solicitudes:gestionar'), _controllers_solicitudes_controller_js__WEBPACK_IMPORTED_MODULE_1__/* .solicitudesController */ .P.remove);
__webpack_async_result__();
} catch(e) { __webpack_async_result__(e); } });

/***/ },

/***/ 8180
(__webpack_module__, __webpack_exports__, __webpack_require__) {

__webpack_require__.a(__webpack_module__, async (__webpack_handle_async_dependencies__, __webpack_async_result__) => { try {
/* harmony export */ __webpack_require__.d(__webpack_exports__, {
/* harmony export */   o: () => (/* binding */ crearServicioAdjuntos),
/* harmony export */   q: () => (/* binding */ enviarDescarga)
/* harmony export */ });
/* harmony import */ var node_fs_promises__WEBPACK_IMPORTED_MODULE_0__ = __webpack_require__(8298);
/* harmony import */ var _db_db_js__WEBPACK_IMPORTED_MODULE_1__ = __webpack_require__(9815);
/* harmony import */ var _shared_utils_empresaAccess_js__WEBPACK_IMPORTED_MODULE_2__ = __webpack_require__(3657);
/* harmony import */ var _shared_utils_CustomError_js__WEBPACK_IMPORTED_MODULE_3__ = __webpack_require__(4835);
/* harmony import */ var _shared_utils_logger_js__WEBPACK_IMPORTED_MODULE_4__ = __webpack_require__(3176);
/* harmony import */ var _shared_utils_documentosArchivo_js__WEBPACK_IMPORTED_MODULE_5__ = __webpack_require__(2372);
var __webpack_async_dependencies__ = __webpack_handle_async_dependencies__([_db_db_js__WEBPACK_IMPORTED_MODULE_1__, _shared_utils_empresaAccess_js__WEBPACK_IMPORTED_MODULE_2__]);
([_db_db_js__WEBPACK_IMPORTED_MODULE_1__, _shared_utils_empresaAccess_js__WEBPACK_IMPORTED_MODULE_2__] = __webpack_async_dependencies__.then ? (await __webpack_async_dependencies__)() : __webpack_async_dependencies__);







// Servicio de adjuntos PDF/XML parametrizable por entidad (factura, orden, pago).
// config: { ModeloDocumento, fkCampo, carpeta, estadosSubida, cargar(tx,id,lock)->{entidad,empresaId}, validarXml? }
function crearServicioAdjuntos(config) {
  const {
    ModeloDocumento,
    fkCampo,
    carpeta,
    estadosSubida,
    cargar,
    validarXml,
    tiposPermitidos = ['pdf', 'xml']
  } = config;
  const sinRuta = documento => {
    const {
      ruta_relativa: _ruta,
      ...safe
    } = documento.toJSON();
    return safe;
  };
  const cargarDocumento = async (entidadId, documentoId, userId, transaction, lock = false) => {
    const {
      entidad,
      empresaId
    } = await cargar(transaction, entidadId, lock);
    await (0,_shared_utils_empresaAccess_js__WEBPACK_IMPORTED_MODULE_2__/* .assertEmpresaAsignada */ .Ky)(empresaId, userId);
    const documento = await ModeloDocumento.findOne({
      where: {
        id: documentoId,
        [fkCampo]: entidad.id
      },
      ...(lock ? {
        lock: transaction.LOCK.UPDATE
      } : {}),
      transaction
    });
    if (!documento) throw new _shared_utils_CustomError_js__WEBPACK_IMPORTED_MODULE_3__/* .NotFoundError */ .m_('Documento no encontrado', {
      id: documentoId
    });
    return {
      entidad,
      documento
    };
  };
  async function subir(entidadId, archivo, userId) {
    // express-fileupload en prod usa temp files: data viene vacío y el
    // contenido está en tempFilePath (en tests con memoria, en data).
    let buffer = archivo?.data?.length ? archivo.data : null;
    if (!buffer && archivo?.tempFilePath) {
      try {
        buffer = await (0,node_fs_promises__WEBPACK_IMPORTED_MODULE_0__.readFile)(archivo.tempFilePath);
      } catch {
        buffer = null;
      } finally {
        await (0,_shared_utils_documentosArchivo_js__WEBPACK_IMPORTED_MODULE_5__/* .borrarArchivo */ .VR)(archivo.tempFilePath);
      }
    }
    if (!buffer?.length) {
      throw new _shared_utils_CustomError_js__WEBPACK_IMPORTED_MODULE_3__/* .ValidationError */ .yI('Debe enviar un archivo');
    }
    if (buffer.length > _shared_utils_documentosArchivo_js__WEBPACK_IMPORTED_MODULE_5__/* .MAX_BYTES_DOCUMENTO */ .eg) {
      throw new _shared_utils_CustomError_js__WEBPACK_IMPORTED_MODULE_3__/* .ValidationError */ .yI('El archivo excede el máximo de 10 MB');
    }
    const detectado = await (0,_shared_utils_documentosArchivo_js__WEBPACK_IMPORTED_MODULE_5__/* .detectarDocumento */ .h0)(buffer);
    if (!detectado || !tiposPermitidos.includes(detectado.tipo)) {
      throw new _shared_utils_CustomError_js__WEBPACK_IMPORTED_MODULE_3__/* .ValidationError */ .yI(tiposPermitidos.includes('imagen') ? 'Solo se aceptan archivos PDF, XML o imagen' : 'Solo se aceptan archivos PDF o XML');
    }
    let rutaAbsoluta = null;
    try {
      return await _db_db_js__WEBPACK_IMPORTED_MODULE_1__/* ["default"] */ .A.transaction(async transaction => {
        const {
          entidad,
          empresaId
        } = await cargar(transaction, entidadId, true);
        await (0,_shared_utils_empresaAccess_js__WEBPACK_IMPORTED_MODULE_2__/* .assertEmpresaAsignada */ .Ky)(empresaId, userId);
        if (!estadosSubida.includes(entidad.estado)) {
          throw new _shared_utils_CustomError_js__WEBPACK_IMPORTED_MODULE_3__/* .ConflictError */ .fK('No se pueden adjuntar documentos en este estado');
        }
        if (detectado.tipo === 'xml' && validarXml) {
          await validarXml({
            entidad,
            buffer
          }, transaction);
        }
        const guardado = await (0,_shared_utils_documentosArchivo_js__WEBPACK_IMPORTED_MODULE_5__/* .guardarArchivo */ .$K)(carpeta, entidad.id, detectado.tipo, buffer);
        rutaAbsoluta = guardado.rutaAbsoluta;
        const documento = await ModeloDocumento.create({
          [fkCampo]: entidad.id,
          tipo: detectado.tipo,
          nombre_original: (0,_shared_utils_documentosArchivo_js__WEBPACK_IMPORTED_MODULE_5__/* .nombreSeguro */ .rE)(archivo.name),
          ruta_relativa: guardado.rutaRelativa,
          mime: detectado.mime,
          tamano_bytes: buffer.length,
          created_by: userId
        }, {
          transaction
        });
        return sinRuta(documento);
      });
    } catch (error) {
      if (rutaAbsoluta) await (0,_shared_utils_documentosArchivo_js__WEBPACK_IMPORTED_MODULE_5__/* .borrarArchivo */ .VR)(rutaAbsoluta);
      throw error;
    }
  }
  async function descargar(entidadId, documentoId, userId) {
    const {
      documento
    } = await cargarDocumento(entidadId, documentoId, userId);
    return {
      rutaAbsoluta: (0,_shared_utils_documentosArchivo_js__WEBPACK_IMPORTED_MODULE_5__/* .rutaAbsolutaDe */ .Fw)(documento.ruta_relativa),
      nombreDescarga: (0,_shared_utils_documentosArchivo_js__WEBPACK_IMPORTED_MODULE_5__/* .nombreSeguro */ .rE)(documento.nombre_original),
      mime: documento.mime
    };
  }
  async function eliminar(entidadId, documentoId, userId) {
    let rutaAbsoluta = null;
    await _db_db_js__WEBPACK_IMPORTED_MODULE_1__/* ["default"] */ .A.transaction(async transaction => {
      const {
        entidad,
        documento
      } = await cargarDocumento(entidadId, documentoId, userId, transaction, true);
      if (entidad.estado !== 'borrador') {
        throw new _shared_utils_CustomError_js__WEBPACK_IMPORTED_MODULE_3__/* .ConflictError */ .fK('Solo se pueden eliminar documentos en estado borrador');
      }
      rutaAbsoluta = (0,_shared_utils_documentosArchivo_js__WEBPACK_IMPORTED_MODULE_5__/* .rutaAbsolutaDe */ .Fw)(documento.ruta_relativa);
      await documento.destroy({
        transaction
      });
    });
    if (rutaAbsoluta) {
      await (0,_shared_utils_documentosArchivo_js__WEBPACK_IMPORTED_MODULE_5__/* .borrarArchivo */ .VR)(rutaAbsoluta).catch(error => _shared_utils_logger_js__WEBPACK_IMPORTED_MODULE_4__/* ["default"] */ .A.warn('No se pudo borrar archivo adjunto', {
        rutaAbsoluta,
        error: error.message
      }));
    }
    return {
      id: documentoId,
      eliminado: true
    };
  }
  return {
    subir,
    descargar,
    eliminar
  };
}

// Respuesta de descarga: inline (PDF legible en navegador) + nosniff
function enviarDescarga(res, {
  rutaAbsoluta,
  nombreDescarga,
  mime
}) {
  const nombreAscii = nombreDescarga.replace(/[^\x20-\x7E"]/g, '_').replaceAll('"', '');
  res.set('Content-Type', mime);
  res.set('Content-Disposition', `inline; filename="${nombreAscii}"`);
  res.set('X-Content-Type-Options', 'nosniff');
  return res.sendFile(rutaAbsoluta);
}
__webpack_async_result__();
} catch(e) { __webpack_async_result__(e); } });

/***/ },

/***/ 5225
(__webpack_module__, __webpack_exports__, __webpack_require__) {

__webpack_require__.a(__webpack_module__, async (__webpack_handle_async_dependencies__, __webpack_async_result__) => { try {
/* harmony export */ __webpack_require__.d(__webpack_exports__, {
/* harmony export */   KS: () => (/* binding */ listCotizaciones),
/* harmony export */   L4: () => (/* binding */ nuevaVersionCotizacion),
/* harmony export */   Qp: () => (/* binding */ recibirCotizacion),
/* harmony export */   UU: () => (/* binding */ getCotizacion),
/* harmony export */   Vu: () => (/* binding */ updateCotizacion),
/* harmony export */   Xu: () => (/* binding */ deleteCotizacion),
/* harmony export */   Y4: () => (/* binding */ rechazarCotizacion),
/* harmony export */   fk: () => (/* binding */ solicitudesOpciones),
/* harmony export */   iQ: () => (/* binding */ seleccionarCotizacion),
/* harmony export */   w9: () => (/* binding */ createCotizacion)
/* harmony export */ });
/* harmony import */ var sequelize__WEBPACK_IMPORTED_MODULE_0__ = __webpack_require__(8265);
/* harmony import */ var _db_db_js__WEBPACK_IMPORTED_MODULE_1__ = __webpack_require__(9815);
/* harmony import */ var _models_cotizaciones_js__WEBPACK_IMPORTED_MODULE_2__ = __webpack_require__(2396);
/* harmony import */ var _models_ordenes_compra_js__WEBPACK_IMPORTED_MODULE_3__ = __webpack_require__(4146);
/* harmony import */ var _models_conceptos_cotizacion_js__WEBPACK_IMPORTED_MODULE_4__ = __webpack_require__(6483);
/* harmony import */ var _models_conceptos_cotizacion_impuestos_js__WEBPACK_IMPORTED_MODULE_5__ = __webpack_require__(6269);
/* harmony import */ var _models_conceptos_solicituds_js__WEBPACK_IMPORTED_MODULE_6__ = __webpack_require__(2757);
/* harmony import */ var _models_solicitudes_compras_js__WEBPACK_IMPORTED_MODULE_7__ = __webpack_require__(9259);
/* harmony import */ var _models_proveedores_js__WEBPACK_IMPORTED_MODULE_8__ = __webpack_require__(247);
/* harmony import */ var _models_condiciones_pago_js__WEBPACK_IMPORTED_MODULE_9__ = __webpack_require__(5155);
/* harmony import */ var _models_historial_estados_js__WEBPACK_IMPORTED_MODULE_10__ = __webpack_require__(9808);
/* harmony import */ var _models_unidades_medidas_js__WEBPACK_IMPORTED_MODULE_11__ = __webpack_require__(4746);
/* harmony import */ var _shared_utils_listQuery_js__WEBPACK_IMPORTED_MODULE_12__ = __webpack_require__(3632);
/* harmony import */ var _shared_utils_empresaAccess_js__WEBPACK_IMPORTED_MODULE_13__ = __webpack_require__(3657);
/* harmony import */ var _shared_utils_toConflict_js__WEBPACK_IMPORTED_MODULE_14__ = __webpack_require__(997);
/* harmony import */ var _catalogs_services_monedas_service_js__WEBPACK_IMPORTED_MODULE_15__ = __webpack_require__(9336);
/* harmony import */ var _shared_utils_CustomError_js__WEBPACK_IMPORTED_MODULE_16__ = __webpack_require__(4835);
var __webpack_async_dependencies__ = __webpack_handle_async_dependencies__([_db_db_js__WEBPACK_IMPORTED_MODULE_1__, _models_cotizaciones_js__WEBPACK_IMPORTED_MODULE_2__, _models_ordenes_compra_js__WEBPACK_IMPORTED_MODULE_3__, _models_conceptos_cotizacion_js__WEBPACK_IMPORTED_MODULE_4__, _models_conceptos_cotizacion_impuestos_js__WEBPACK_IMPORTED_MODULE_5__, _models_conceptos_solicituds_js__WEBPACK_IMPORTED_MODULE_6__, _models_solicitudes_compras_js__WEBPACK_IMPORTED_MODULE_7__, _models_proveedores_js__WEBPACK_IMPORTED_MODULE_8__, _models_condiciones_pago_js__WEBPACK_IMPORTED_MODULE_9__, _models_historial_estados_js__WEBPACK_IMPORTED_MODULE_10__, _models_unidades_medidas_js__WEBPACK_IMPORTED_MODULE_11__, _shared_utils_empresaAccess_js__WEBPACK_IMPORTED_MODULE_13__, _catalogs_services_monedas_service_js__WEBPACK_IMPORTED_MODULE_15__]);
([_db_db_js__WEBPACK_IMPORTED_MODULE_1__, _models_cotizaciones_js__WEBPACK_IMPORTED_MODULE_2__, _models_ordenes_compra_js__WEBPACK_IMPORTED_MODULE_3__, _models_conceptos_cotizacion_js__WEBPACK_IMPORTED_MODULE_4__, _models_conceptos_cotizacion_impuestos_js__WEBPACK_IMPORTED_MODULE_5__, _models_conceptos_solicituds_js__WEBPACK_IMPORTED_MODULE_6__, _models_solicitudes_compras_js__WEBPACK_IMPORTED_MODULE_7__, _models_proveedores_js__WEBPACK_IMPORTED_MODULE_8__, _models_condiciones_pago_js__WEBPACK_IMPORTED_MODULE_9__, _models_historial_estados_js__WEBPACK_IMPORTED_MODULE_10__, _models_unidades_medidas_js__WEBPACK_IMPORTED_MODULE_11__, _shared_utils_empresaAccess_js__WEBPACK_IMPORTED_MODULE_13__, _catalogs_services_monedas_service_js__WEBPACK_IMPORTED_MODULE_15__] = __webpack_async_dependencies__.then ? (await __webpack_async_dependencies__)() : __webpack_async_dependencies__);

















const round4 = value => Number(value.toFixed(4));
const cotizacionInclude = [{
  model: _models_solicitudes_compras_js__WEBPACK_IMPORTED_MODULE_7__/* .SolicitudCompra */ .P,
  as: 'solicitud',
  attributes: ['id', 'folio', 'estado', 'empresa_id']
}, {
  model: _models_proveedores_js__WEBPACK_IMPORTED_MODULE_8__/* .Proveedor */ .z,
  as: 'proveedor',
  attributes: ['id', 'razon_social', 'nombre_comercial']
}, {
  model: _models_condiciones_pago_js__WEBPACK_IMPORTED_MODULE_9__/* .CondicionPago */ .y,
  as: 'condicionPago',
  attributes: ['id', 'nombre']
}];
const detailInclude = [...cotizacionInclude, {
  model: _models_conceptos_cotizacion_js__WEBPACK_IMPORTED_MODULE_4__/* .ConceptoCotizacion */ .p,
  as: 'conceptos',
  include: [{
    model: _models_conceptos_cotizacion_impuestos_js__WEBPACK_IMPORTED_MODULE_5__/* .ConceptoCotizacionImpuesto */ .l,
    as: 'impuestosDetalle'
  }, {
    model: _models_unidades_medidas_js__WEBPACK_IMPORTED_MODULE_11__/* .UnidadMedida */ .Q,
    as: 'unidadMedida',
    attributes: ['id', 'codigo', 'nombre']
  }, {
    model: _models_conceptos_solicituds_js__WEBPACK_IMPORTED_MODULE_6__/* .ConceptoSolicitud */ .i,
    as: 'conceptoSolicitud',
    attributes: ['id', 'descripcion']
  }]
}];
const writeHistorial = (entidad, entidadId, anterior, nuevo, userId, comentario, transaction) => _models_historial_estados_js__WEBPACK_IMPORTED_MODULE_10__/* .HistorialEstado */ .c.create({
  entidad,
  entidad_id: entidadId,
  estado_anterior: anterior,
  estado_nuevo: nuevo,
  usuario_id: userId,
  comentario: comentario ?? null
}, {
  transaction
});
const importeDeImpuesto = impuesto => {
  if (impuesto.tipo_factor === 'exento') return 0;
  if (impuesto.tipo_factor === 'cuota') return round4(impuesto.base * impuesto.tasa_cuota);
  return round4(impuesto.base * impuesto.tasa_cuota / 100);
};
const buildConceptos = conceptosInput => conceptosInput.map(concepto => {
  const base = round4(concepto.cantidad * concepto.precio_unitario);
  // I11: el servidor deriva la base; el `base` del cliente se ignora
  const impuestos = (concepto.impuestos || []).map(impuesto => ({
    ...impuesto,
    base,
    importe: importeDeImpuesto({
      ...impuesto,
      base
    })
  }));
  const impuestosSum = round4(impuestos.filter(imp => imp.tipo_impuesto === 'traslado').reduce((acc, imp) => acc + imp.importe, 0));
  const retencionesSum = round4(impuestos.filter(imp => imp.tipo_impuesto === 'retencion').reduce((acc, imp) => acc + imp.importe, 0));
  return {
    data: {
      concepto_solicitud_id: concepto.concepto_solicitud_id ?? null,
      unidad_medida_id: concepto.unidad_medida_id ?? null,
      tipo_concepto: concepto.tipo_concepto,
      producto_id: concepto.producto_id ?? null,
      servicio_id: concepto.servicio_id ?? null,
      descripcion: concepto.descripcion,
      cantidad: concepto.cantidad,
      precio_unitario: concepto.precio_unitario,
      impuestos: impuestosSum,
      retenciones: retencionesSum,
      total: round4(base + impuestosSum - retencionesSum)
    },
    impuestos,
    base
  };
});
const assertSolicitudCotizable = async (solicitudId, userId) => {
  const solicitud = await _models_solicitudes_compras_js__WEBPACK_IMPORTED_MODULE_7__/* .SolicitudCompra */ .P.findByPk(solicitudId);
  if (!solicitud) throw new _shared_utils_CustomError_js__WEBPACK_IMPORTED_MODULE_16__/* .NotFoundError */ .m_('Solicitud no encontrada', {
    id: solicitudId
  });
  await (0,_shared_utils_empresaAccess_js__WEBPACK_IMPORTED_MODULE_13__/* .assertEmpresaAsignada */ .Ky)(solicitud.empresa_id, userId);
  if (!['aprobada', 'en_cotizacion'].includes(solicitud.estado)) {
    throw new _shared_utils_CustomError_js__WEBPACK_IMPORTED_MODULE_16__/* .ValidationError */ .yI('La solicitud debe estar aprobada o en cotización');
  }
  if (solicitud.requiere_cotizacion === false) {
    throw new _shared_utils_CustomError_js__WEBPACK_IMPORTED_MODULE_16__/* .ConflictError */ .fK('La solicitud directa no requiere cotización');
  }
  return solicitud;
};
const assertCitasValidas = async (solicitudId, conceptosInput) => {
  const sinCita = conceptosInput.filter(concepto => concepto.concepto_solicitud_id == null);
  if (sinCita.length) {
    throw new _shared_utils_CustomError_js__WEBPACK_IMPORTED_MODULE_16__/* .ValidationError */ .yI('Todos los conceptos deben citar un renglón de la solicitud');
  }
  const propios = await _models_conceptos_solicituds_js__WEBPACK_IMPORTED_MODULE_6__/* .ConceptoSolicitud */ .i.findAll({
    where: {
      solicitud_id: solicitudId
    },
    attributes: ['id', 'cantidad', 'tipo_concepto', 'producto_id', 'servicio_id']
  });
  const porId = new Map(propios.map(concepto => [Number(concepto.id), concepto]));
  for (const concepto of conceptosInput) {
    const propio = porId.get(Number(concepto.concepto_solicitud_id));
    if (!propio) {
      throw new _shared_utils_CustomError_js__WEBPACK_IMPORTED_MODULE_16__/* .ValidationError */ .yI('El renglón citado no pertenece a la solicitud');
    }
    if (Number(concepto.cantidad) > Number(propio.cantidad)) {
      throw new _shared_utils_CustomError_js__WEBPACK_IMPORTED_MODULE_16__/* .ValidationError */ .yI('La cantidad no puede exceder la cantidad del renglón de la solicitud');
    }
    if (concepto.tipo_concepto !== propio.tipo_concepto) {
      throw new _shared_utils_CustomError_js__WEBPACK_IMPORTED_MODULE_16__/* .ValidationError */ .yI('El tipo de concepto debe coincidir con el renglón de la solicitud');
    }
    const referencia = concepto.tipo_concepto === 'producto' ? concepto.producto_id : concepto.servicio_id;
    const referenciaPropia = propio.tipo_concepto === 'producto' ? propio.producto_id : propio.servicio_id;
    if (Number(referencia) !== Number(referenciaPropia)) {
      throw new _shared_utils_CustomError_js__WEBPACK_IMPORTED_MODULE_16__/* .ValidationError */ .yI('El producto/servicio debe coincidir con el renglón de la solicitud');
    }
  }
};
async function listCotizaciones(query, userId) {
  const scope = await (0,_shared_utils_empresaAccess_js__WEBPACK_IMPORTED_MODULE_13__/* .empresaScope */ .cR)(userId, query.empresa_id);
  const {
    page,
    limit,
    offset,
    where,
    order
  } = (0,_shared_utils_listQuery_js__WEBPACK_IMPORTED_MODULE_12__/* .parseListQuery */ .A)(query, {
    allowedFilters: ['estado'],
    allowedSorts: ['id', 'fecha_cotizacion', 'numero_cotizacion'],
    defaultSort: [['id', 'DESC']]
  });
  if (scope.vacio) return {
    rows: [],
    count: 0,
    page,
    limit
  };
  const solicitudes = await _models_solicitudes_compras_js__WEBPACK_IMPORTED_MODULE_7__/* .SolicitudCompra */ .P.findAll({
    attributes: ['id'],
    where: {
      empresa_id: scope.ids
    }
  });
  const solicitudIds = solicitudes.map(s => s.id);
  if (!solicitudIds.length) return {
    rows: [],
    count: 0,
    page,
    limit
  };
  where.solicitud_id = solicitudIds;
  if (query.search) {
    const term = `%${query.search}%`;
    where[sequelize__WEBPACK_IMPORTED_MODULE_0__.Op.or] = [{
      numero_cotizacion: {
        [sequelize__WEBPACK_IMPORTED_MODULE_0__.Op.like]: term
      }
    }, {
      '$proveedor.razon_social$': {
        [sequelize__WEBPACK_IMPORTED_MODULE_0__.Op.like]: term
      }
    }];
  }
  const {
    rows,
    count
  } = await _models_cotizaciones_js__WEBPACK_IMPORTED_MODULE_2__/* .Cotizacion */ .K.findAndCountAll({
    where,
    order,
    limit,
    offset,
    include: cotizacionInclude
  });
  return {
    rows,
    count,
    page,
    limit
  };
}
async function getCotizacion(id, userId, transaction) {
  const cotizacion = await _models_cotizaciones_js__WEBPACK_IMPORTED_MODULE_2__/* .Cotizacion */ .K.findByPk(id, {
    include: detailInclude,
    transaction
  });
  if (!cotizacion) throw new _shared_utils_CustomError_js__WEBPACK_IMPORTED_MODULE_16__/* .NotFoundError */ .m_('Cotización no encontrada', {
    id
  });
  await (0,_shared_utils_empresaAccess_js__WEBPACK_IMPORTED_MODULE_13__/* .assertEmpresaAsignada */ .Ky)(cotizacion.solicitud.empresa_id, userId);
  const historial = await _models_historial_estados_js__WEBPACK_IMPORTED_MODULE_10__/* .HistorialEstado */ .c.findAll({
    where: {
      entidad: 'cotizacion',
      entidad_id: id
    },
    order: [['fecha', 'DESC'], ['id', 'DESC']],
    transaction
  });
  return {
    ...cotizacion.toJSON(),
    historial
  };
}
async function createCotizacion(data, userId) {
  const solicitud = await assertSolicitudCotizable(data.solicitud_id, userId);
  await assertCitasValidas(solicitud.id, data.conceptos);
  const proveedor = await _models_proveedores_js__WEBPACK_IMPORTED_MODULE_8__/* .Proveedor */ .z.findByPk(data.proveedor_id);
  if (!proveedor) throw new _shared_utils_CustomError_js__WEBPACK_IMPORTED_MODULE_16__/* .NotFoundError */ .m_('Proveedor no encontrado', {
    id: data.proveedor_id
  });
  if (!proveedor.activo) throw new _shared_utils_CustomError_js__WEBPACK_IMPORTED_MODULE_16__/* .ValidationError */ .yI('El proveedor está inactivo');
  const {
    tipo_cambio_mxn: tipoCambio
  } = await (0,_catalogs_services_monedas_service_js__WEBPACK_IMPORTED_MODULE_15__/* .resolverMonedaYTipoCambio */ .LD)(data.moneda || 'MXN');
  const moneda = String(data.moneda || 'MXN').trim().toUpperCase();
  const built = buildConceptos(data.conceptos);
  const subtotal = round4(built.reduce((acc, c) => acc + c.base, 0));
  const impuestos = round4(built.reduce((acc, c) => acc + c.data.impuestos, 0));
  const retenciones = round4(built.reduce((acc, c) => acc + c.data.retenciones, 0));
  const total = round4(subtotal + impuestos - retenciones);
  return _db_db_js__WEBPACK_IMPORTED_MODULE_1__/* ["default"] */ .A.transaction(async transaction => {
    // Re-read + lock de la solicitud dentro de tx: si cambió a rechazada/aprobada
    // concurrentemente →409 en vez de crear con estado obsoleto (T1 TOCTOU)
    const solicitudActual = await _models_solicitudes_compras_js__WEBPACK_IMPORTED_MODULE_7__/* .SolicitudCompra */ .P.findByPk(solicitud.id, {
      transaction,
      lock: transaction.LOCK.UPDATE
    });
    if (!solicitudActual || !['aprobada', 'en_cotizacion'].includes(solicitudActual.estado)) {
      throw new _shared_utils_CustomError_js__WEBPACK_IMPORTED_MODULE_16__/* .ConflictError */ .fK('La solicitud cambio de estado, intente de nuevo');
    }
    const duplicada = await _models_cotizaciones_js__WEBPACK_IMPORTED_MODULE_2__/* .Cotizacion */ .K.findOne({
      where: {
        solicitud_id: solicitudActual.id,
        proveedor_id: proveedor.id
      },
      transaction
    });
    if (duplicada) {
      throw new _shared_utils_CustomError_js__WEBPACK_IMPORTED_MODULE_16__/* .ConflictError */ .fK('El proveedor ya tiene una cotización para esta solicitud');
    }
    const cotizacion = await _models_cotizaciones_js__WEBPACK_IMPORTED_MODULE_2__/* .Cotizacion */ .K.create({
      solicitud_id: solicitudActual.id,
      proveedor_id: proveedor.id,
      numero_cotizacion: data.numero_cotizacion ?? null,
      fecha_cotizacion: data.fecha_cotizacion ?? null,
      fecha_vigencia: data.fecha_vigencia ?? null,
      dias_entrega: data.dias_entrega ?? null,
      condicion_pago_id: data.condicion_pago_id ?? null,
      moneda,
      tipo_cambio_mxn: tipoCambio,
      subtotal,
      impuestos,
      retenciones,
      total,
      estado: 'borrador'
    }, {
      transaction
    });
    for (const item of built) {
      const concepto = await _models_conceptos_cotizacion_js__WEBPACK_IMPORTED_MODULE_4__/* .ConceptoCotizacion */ .p.create({
        ...item.data,
        cotizacion_id: cotizacion.id
      }, {
        transaction
      });
      if (item.impuestos.length) {
        await _models_conceptos_cotizacion_impuestos_js__WEBPACK_IMPORTED_MODULE_5__/* .ConceptoCotizacionImpuesto */ .l.bulkCreate(item.impuestos.map(imp => ({
          ...imp,
          concepto_cotizacion_id: concepto.id
        })), {
          transaction
        });
      }
    }
    if (solicitudActual.estado === 'aprobada') {
      solicitudActual.estado = 'en_cotizacion';
      solicitudActual.updated_at = new Date();
      await solicitudActual.save({
        transaction
      });
      await writeHistorial('solicitud', solicitudActual.id, 'aprobada', 'en_cotizacion', userId, 'Primera cotización creada', transaction);
    }
    await writeHistorial('cotizacion', cotizacion.id, null, 'borrador', userId, 'Cotización creada', transaction);
    return getCotizacion(cotizacion.id, userId, transaction);
  }).catch(error => {
    throw (0,_shared_utils_toConflict_js__WEBPACK_IMPORTED_MODULE_14__/* .toConflict */ .w)(error, 'Renglón duplicado: cada renglón de la solicitud solo se cotiza una vez');
  });
}

// Nueva versión (dump trg_cotizaciones_validacion_bi): derivada de la última
// recibida/rechazada sin orden, numero_version = anterior + 1, un solo hijo.
async function nuevaVersionCotizacion(id, userId) {
  try {
    return await _db_db_js__WEBPACK_IMPORTED_MODULE_1__/* ["default"] */ .A.transaction(async transaction => {
      const previa = await _models_cotizaciones_js__WEBPACK_IMPORTED_MODULE_2__/* .Cotizacion */ .K.findByPk(id, {
        attributes: ['solicitud_id'],
        transaction
      });
      if (!previa) throw new _shared_utils_CustomError_js__WEBPACK_IMPORTED_MODULE_16__/* .NotFoundError */ .m_('Cotización no encontrada', {
        id
      });

      // Lock orden global solicitud→cotización (paridad create/seleccionar)
      const solicitudActual = await _models_solicitudes_compras_js__WEBPACK_IMPORTED_MODULE_7__/* .SolicitudCompra */ .P.findByPk(previa.solicitud_id, {
        transaction,
        lock: transaction.LOCK.UPDATE
      });
      await (0,_shared_utils_empresaAccess_js__WEBPACK_IMPORTED_MODULE_13__/* .assertEmpresaAsignada */ .Ky)(solicitudActual.empresa_id, userId);
      if (!['aprobada', 'en_cotizacion'].includes(solicitudActual.estado)) {
        throw new _shared_utils_CustomError_js__WEBPACK_IMPORTED_MODULE_16__/* .ValidationError */ .yI('La solicitud debe estar aprobada o en cotización');
      }
      const anterior = await _models_cotizaciones_js__WEBPACK_IMPORTED_MODULE_2__/* .Cotizacion */ .K.findByPk(id, {
        include: [{
          model: _models_conceptos_cotizacion_js__WEBPACK_IMPORTED_MODULE_4__/* .ConceptoCotizacion */ .p,
          as: 'conceptos',
          include: [{
            model: _models_conceptos_cotizacion_impuestos_js__WEBPACK_IMPORTED_MODULE_5__/* .ConceptoCotizacionImpuesto */ .l,
            as: 'impuestosDetalle'
          }]
        }],
        transaction,
        lock: transaction.LOCK.UPDATE
      });
      if (!['recibida', 'rechazada'].includes(anterior.estado)) {
        throw new _shared_utils_CustomError_js__WEBPACK_IMPORTED_MODULE_16__/* .ConflictError */ .fK('Solo se puede crear una nueva versión desde una cotización recibida o rechazada');
      }
      const conOrden = await _models_ordenes_compra_js__WEBPACK_IMPORTED_MODULE_3__/* .OrdenCompra */ .r.count({
        where: {
          cotizacion_id: anterior.id
        },
        transaction
      });
      if (conOrden > 0) {
        throw new _shared_utils_CustomError_js__WEBPACK_IMPORTED_MODULE_16__/* .ConflictError */ .fK('La cotización ya tiene una orden; no se puede versionar');
      }
      const hija = await _models_cotizaciones_js__WEBPACK_IMPORTED_MODULE_2__/* .Cotizacion */ .K.findOne({
        where: {
          cotizacion_anterior_id: anterior.id
        },
        transaction
      });
      if (hija) {
        throw new _shared_utils_CustomError_js__WEBPACK_IMPORTED_MODULE_16__/* .ConflictError */ .fK('Esta cotización ya tiene una nueva versión');
      }
      const conceptosInput = anterior.conceptos.map(c => ({
        concepto_solicitud_id: c.concepto_solicitud_id ?? null,
        unidad_medida_id: c.unidad_medida_id ?? null,
        tipo_concepto: c.tipo_concepto,
        producto_id: c.producto_id ?? null,
        servicio_id: c.servicio_id ?? null,
        descripcion: c.descripcion,
        cantidad: Number(c.cantidad),
        precio_unitario: Number(c.precio_unitario),
        impuestos: (c.impuestosDetalle || []).map(imp => ({
          codigo_impuesto: imp.codigo_impuesto,
          tipo_impuesto: imp.tipo_impuesto,
          tipo_factor: imp.tipo_factor,
          tasa_cuota: imp.tasa_cuota != null ? Number(imp.tasa_cuota) : null,
          base: Number(imp.base)
        }))
      }));
      await assertCitasValidas(anterior.solicitud_id, conceptosInput);
      const built = buildConceptos(conceptosInput);
      const subtotal = round4(built.reduce((acc, c) => acc + c.base, 0));
      const impuestos = round4(built.reduce((acc, c) => acc + c.data.impuestos, 0));
      const retenciones = round4(built.reduce((acc, c) => acc + c.data.retenciones, 0));
      const nueva = await _models_cotizaciones_js__WEBPACK_IMPORTED_MODULE_2__/* .Cotizacion */ .K.create({
        solicitud_id: anterior.solicitud_id,
        proveedor_id: anterior.proveedor_id,
        numero_version: anterior.numero_version + 1,
        cotizacion_anterior_id: anterior.id,
        numero_cotizacion: anterior.numero_cotizacion,
        fecha_cotizacion: new Date().toISOString().slice(0, 10),
        fecha_vigencia: anterior.fecha_vigencia,
        dias_entrega: anterior.dias_entrega,
        condicion_pago_id: anterior.condicion_pago_id,
        moneda: anterior.moneda,
        tipo_cambio_mxn: anterior.tipo_cambio_mxn,
        subtotal,
        impuestos,
        retenciones,
        total: round4(subtotal + impuestos - retenciones),
        estado: 'borrador',
        created_by: userId
      }, {
        transaction
      });
      for (const item of built) {
        const concepto = await _models_conceptos_cotizacion_js__WEBPACK_IMPORTED_MODULE_4__/* .ConceptoCotizacion */ .p.create({
          ...item.data,
          cotizacion_id: nueva.id
        }, {
          transaction
        });
        if (item.impuestos.length) {
          await _models_conceptos_cotizacion_impuestos_js__WEBPACK_IMPORTED_MODULE_5__/* .ConceptoCotizacionImpuesto */ .l.bulkCreate(item.impuestos.map(imp => ({
            ...imp,
            concepto_cotizacion_id: concepto.id
          })), {
            transaction
          });
        }
      }
      await writeHistorial('cotizacion', nueva.id, null, 'borrador', userId, `Nueva versión de cotización ${anterior.id}`, transaction);
      return getCotizacion(nueva.id, userId, transaction);
    });
  } catch (error) {
    throw (0,_shared_utils_toConflict_js__WEBPACK_IMPORTED_MODULE_14__/* .toConflict */ .w)(error, 'Esta cotización ya tiene una nueva versión');
  }
}
async function updateCotizacion(id, data, userId) {
  return _db_db_js__WEBPACK_IMPORTED_MODULE_1__/* ["default"] */ .A.transaction(async transaction => {
    // Re-read + lock dentro de tx: un cambio de estado concurrente →409 (T1 TOCTOU)
    const cotizacion = await _models_cotizaciones_js__WEBPACK_IMPORTED_MODULE_2__/* .Cotizacion */ .K.findByPk(id, {
      include: cotizacionInclude,
      transaction,
      lock: transaction.LOCK.UPDATE
    });
    if (!cotizacion) throw new _shared_utils_CustomError_js__WEBPACK_IMPORTED_MODULE_16__/* .NotFoundError */ .m_('Cotización no encontrada', {
      id
    });
    await (0,_shared_utils_empresaAccess_js__WEBPACK_IMPORTED_MODULE_13__/* .assertEmpresaAsignada */ .Ky)(cotizacion.solicitud.empresa_id, userId);
    if (cotizacion.estado !== 'borrador') {
      throw new _shared_utils_CustomError_js__WEBPACK_IMPORTED_MODULE_16__/* .ConflictError */ .fK('Solo se puede editar una cotización en borrador');
    }
    if (data.conceptos) {
      await assertCitasValidas(cotizacion.solicitud_id, data.conceptos);
    }
    const moneda = String(data.moneda ?? cotizacion.moneda).trim().toUpperCase();
    const {
      tipo_cambio_mxn: tipoCambio
    } = await (0,_catalogs_services_monedas_service_js__WEBPACK_IMPORTED_MODULE_15__/* .resolverMonedaYTipoCambio */ .LD)(moneda);
    const built = data.conceptos ? buildConceptos(data.conceptos) : null;
    const subtotal = built ? round4(built.reduce((acc, c) => acc + c.base, 0)) : Number(cotizacion.subtotal);
    const impuestos = built ? round4(built.reduce((acc, c) => acc + c.data.impuestos, 0)) : Number(cotizacion.impuestos);
    const retenciones = built ? round4(built.reduce((acc, c) => acc + c.data.retenciones, 0)) : Number(cotizacion.retenciones);
    const total = round4(subtotal + impuestos - retenciones);
    const fields = {
      ...data
    };
    delete fields.conceptos;
    Object.assign(cotizacion, fields, {
      moneda,
      tipo_cambio_mxn: tipoCambio,
      subtotal,
      impuestos,
      retenciones,
      total
    });
    cotizacion.updated_at = new Date();
    await cotizacion.save({
      transaction
    });
    if (built) {
      await _models_conceptos_cotizacion_js__WEBPACK_IMPORTED_MODULE_4__/* .ConceptoCotizacion */ .p.destroy({
        where: {
          cotizacion_id: cotizacion.id
        },
        force: true,
        transaction
      });
      for (const item of built) {
        const concepto = await _models_conceptos_cotizacion_js__WEBPACK_IMPORTED_MODULE_4__/* .ConceptoCotizacion */ .p.create({
          ...item.data,
          cotizacion_id: cotizacion.id
        }, {
          transaction
        });
        if (item.impuestos.length) {
          await _models_conceptos_cotizacion_impuestos_js__WEBPACK_IMPORTED_MODULE_5__/* .ConceptoCotizacionImpuesto */ .l.bulkCreate(item.impuestos.map(imp => ({
            ...imp,
            concepto_cotizacion_id: concepto.id
          })), {
            transaction
          });
        }
      }
    }
    return getCotizacion(cotizacion.id, userId, transaction);
  });
}
async function deleteCotizacion(id, userId) {
  return _db_db_js__WEBPACK_IMPORTED_MODULE_1__/* ["default"] */ .A.transaction(async transaction => {
    const cotizacion = await _models_cotizaciones_js__WEBPACK_IMPORTED_MODULE_2__/* .Cotizacion */ .K.findByPk(id, {
      include: cotizacionInclude,
      transaction,
      lock: transaction.LOCK.UPDATE
    });
    if (!cotizacion) throw new _shared_utils_CustomError_js__WEBPACK_IMPORTED_MODULE_16__/* .NotFoundError */ .m_('Cotización no encontrada', {
      id
    });
    await (0,_shared_utils_empresaAccess_js__WEBPACK_IMPORTED_MODULE_13__/* .assertEmpresaAsignada */ .Ky)(cotizacion.solicitud.empresa_id, userId);
    if (cotizacion.estado !== 'borrador') {
      throw new _shared_utils_CustomError_js__WEBPACK_IMPORTED_MODULE_16__/* .ConflictError */ .fK('Solo se puede eliminar una cotización en borrador');
    }
    const hija = await _models_cotizaciones_js__WEBPACK_IMPORTED_MODULE_2__/* .Cotizacion */ .K.findOne({
      where: {
        cotizacion_anterior_id: cotizacion.id
      },
      transaction
    });
    if (hija) {
      throw new _shared_utils_CustomError_js__WEBPACK_IMPORTED_MODULE_16__/* .ConflictError */ .fK('No se puede eliminar una cotización con nueva versión');
    }
    const conceptos = await _models_conceptos_cotizacion_js__WEBPACK_IMPORTED_MODULE_4__/* .ConceptoCotizacion */ .p.findAll({
      where: {
        cotizacion_id: cotizacion.id
      },
      attributes: ['id'],
      transaction
    });
    const conceptoIds = conceptos.map(concepto => concepto.id);
    if (conceptoIds.length) {
      await _models_conceptos_cotizacion_impuestos_js__WEBPACK_IMPORTED_MODULE_5__/* .ConceptoCotizacionImpuesto */ .l.destroy({
        where: {
          concepto_cotizacion_id: conceptoIds
        },
        transaction
      });
      await _models_conceptos_cotizacion_js__WEBPACK_IMPORTED_MODULE_4__/* .ConceptoCotizacion */ .p.destroy({
        where: {
          id: conceptoIds
        },
        transaction
      });
    }
    await cotizacion.destroy({
      transaction
    });
    return cotizacion;
  });
}
async function seleccionarCotizacion(id, userId) {
  return _db_db_js__WEBPACK_IMPORTED_MODULE_1__/* ["default"] */ .A.transaction(async transaction => {
    // Orden de locks global solicitud→quote (paridad createOrden/decidir; sin deadlocks)
    const quoteInicial = await _models_cotizaciones_js__WEBPACK_IMPORTED_MODULE_2__/* .Cotizacion */ .K.findByPk(id, {
      attributes: ['id', 'solicitud_id'],
      transaction
    });
    if (!quoteInicial) throw new _shared_utils_CustomError_js__WEBPACK_IMPORTED_MODULE_16__/* .NotFoundError */ .m_('Cotización no encontrada', {
      id
    });
    const solicitud = await _models_solicitudes_compras_js__WEBPACK_IMPORTED_MODULE_7__/* .SolicitudCompra */ .P.findByPk(quoteInicial.solicitud_id, {
      transaction,
      lock: transaction.LOCK.UPDATE
    });
    if (!solicitud) throw new _shared_utils_CustomError_js__WEBPACK_IMPORTED_MODULE_16__/* .NotFoundError */ .m_('Solicitud no encontrada', {
      id: quoteInicial.solicitud_id
    });
    const cotizacion = await _models_cotizaciones_js__WEBPACK_IMPORTED_MODULE_2__/* .Cotizacion */ .K.findByPk(id, {
      include: cotizacionInclude,
      transaction,
      lock: transaction.LOCK.UPDATE
    });
    if (!cotizacion) throw new _shared_utils_CustomError_js__WEBPACK_IMPORTED_MODULE_16__/* .NotFoundError */ .m_('Cotización no encontrada', {
      id
    });
    await (0,_shared_utils_empresaAccess_js__WEBPACK_IMPORTED_MODULE_13__/* .assertEmpresaAsignada */ .Ky)(cotizacion.solicitud.empresa_id, userId);
    if (cotizacion.estado !== 'recibida') {
      throw new _shared_utils_CustomError_js__WEBPACK_IMPORTED_MODULE_16__/* .ConflictError */ .fK('Solo se puede seleccionar una cotización recibida');
    }
    if (!['en_cotizacion', 'proveedor_seleccionado'].includes(solicitud.estado)) {
      throw new _shared_utils_CustomError_js__WEBPACK_IMPORTED_MODULE_16__/* .ConflictError */ .fK('La solicitud no admite cambios de cotización en su estado actual');
    }

    // Libera el UNIQUE de "una seleccionada por solicitud" y deja historial del demote (I16)
    const anteriores = await _models_cotizaciones_js__WEBPACK_IMPORTED_MODULE_2__/* .Cotizacion */ .K.findAll({
      where: {
        solicitud_id: cotizacion.solicitud_id,
        estado: 'seleccionada',
        id: {
          [sequelize__WEBPACK_IMPORTED_MODULE_0__.Op.ne]: cotizacion.id
        }
      },
      transaction
    });
    // Guard paridad trg_cotizacion_validacion_bu: ninguna quote ligada a una
    // orden activa puede cambiar de estado (target ni demote)
    const quoteIds = [cotizacion.id, ...anteriores.map(a => a.id)];
    const conOrdenActiva = await _models_ordenes_compra_js__WEBPACK_IMPORTED_MODULE_3__/* .OrdenCompra */ .r.findAll({
      where: {
        cotizacion_id: quoteIds,
        estado: {
          [sequelize__WEBPACK_IMPORTED_MODULE_0__.Op.notIn]: ['cancelada', 'rechazada']
        }
      },
      attributes: ['id'],
      transaction
    });
    if (conOrdenActiva.length) {
      throw new _shared_utils_CustomError_js__WEBPACK_IMPORTED_MODULE_16__/* .ConflictError */ .fK('No se puede cambiar el estado de una cotizacion ligada a una orden');
    }
    for (const previa of anteriores) {
      previa.estado = 'rechazada';
      previa.updated_at = new Date();
      await previa.save({
        transaction
      });
      await writeHistorial('cotizacion', previa.id, 'seleccionada', 'rechazada', userId, 'Desplazada por otra selección', transaction);
    }
    const anterior = cotizacion.estado;
    cotizacion.estado = 'seleccionada';
    cotizacion.updated_at = new Date();
    await cotizacion.save({
      transaction
    });
    await writeHistorial('cotizacion', cotizacion.id, anterior, 'seleccionada', userId, null, transaction);
    if (solicitud.estado !== 'proveedor_seleccionado') {
      const prev = solicitud.estado;
      solicitud.estado = 'proveedor_seleccionado';
      solicitud.updated_at = new Date();
      await solicitud.save({
        transaction
      });
      await writeHistorial('solicitud', solicitud.id, prev, 'proveedor_seleccionado', userId, 'Cotización seleccionada', transaction);
    }
    return getCotizacion(cotizacion.id, userId, transaction);
  });
}
async function rechazarCotizacion(id, userId) {
  return _db_db_js__WEBPACK_IMPORTED_MODULE_1__/* ["default"] */ .A.transaction(async transaction => {
    const cotizacion = await _models_cotizaciones_js__WEBPACK_IMPORTED_MODULE_2__/* .Cotizacion */ .K.findByPk(id, {
      include: cotizacionInclude,
      transaction,
      lock: transaction.LOCK.UPDATE
    });
    if (!cotizacion) throw new _shared_utils_CustomError_js__WEBPACK_IMPORTED_MODULE_16__/* .NotFoundError */ .m_('Cotización no encontrada', {
      id
    });
    await (0,_shared_utils_empresaAccess_js__WEBPACK_IMPORTED_MODULE_13__/* .assertEmpresaAsignada */ .Ky)(cotizacion.solicitud.empresa_id, userId);
    if (!['borrador', 'recibida'].includes(cotizacion.estado)) {
      throw new _shared_utils_CustomError_js__WEBPACK_IMPORTED_MODULE_16__/* .ConflictError */ .fK('Solo se puede rechazar una cotización en borrador o recibida');
    }
    const anterior = cotizacion.estado;
    cotizacion.estado = 'rechazada';
    cotizacion.updated_at = new Date();
    await cotizacion.save({
      transaction
    });
    await writeHistorial('cotizacion', cotizacion.id, anterior, 'rechazada', userId, null, transaction);
    return getCotizacion(cotizacion.id, userId, transaction);
  });
}
async function recibirCotizacion(id, userId) {
  return _db_db_js__WEBPACK_IMPORTED_MODULE_1__/* ["default"] */ .A.transaction(async transaction => {
    const cotizacion = await _models_cotizaciones_js__WEBPACK_IMPORTED_MODULE_2__/* .Cotizacion */ .K.findByPk(id, {
      include: cotizacionInclude,
      transaction,
      lock: transaction.LOCK.UPDATE
    });
    if (!cotizacion) throw new _shared_utils_CustomError_js__WEBPACK_IMPORTED_MODULE_16__/* .NotFoundError */ .m_('Cotización no encontrada', {
      id
    });
    await (0,_shared_utils_empresaAccess_js__WEBPACK_IMPORTED_MODULE_13__/* .assertEmpresaAsignada */ .Ky)(cotizacion.solicitud.empresa_id, userId);
    if (cotizacion.estado !== 'borrador') {
      throw new _shared_utils_CustomError_js__WEBPACK_IMPORTED_MODULE_16__/* .ConflictError */ .fK('Solo se puede recibir una cotización en borrador');
    }
    const totalConceptos = await _models_conceptos_cotizacion_js__WEBPACK_IMPORTED_MODULE_4__/* .ConceptoCotizacion */ .p.count({
      where: {
        cotizacion_id: cotizacion.id
      },
      transaction
    });
    if (!totalConceptos) {
      throw new _shared_utils_CustomError_js__WEBPACK_IMPORTED_MODULE_16__/* .ValidationError */ .yI('La cotizacion debe tener al menos un concepto antes de recibirse');
    }
    const faltantes = [];
    if (!cotizacion.fecha_vigencia) faltantes.push('vigencia');
    if (cotizacion.dias_entrega == null) faltantes.push('días de entrega');
    if (!cotizacion.condicion_pago_id) faltantes.push('condición de pago');
    if (cotizacion.moneda !== 'MXN' && !(Number(cotizacion.tipo_cambio_mxn) > 0)) {
      faltantes.push('tipo de cambio');
    }
    if (faltantes.length) {
      throw new _shared_utils_CustomError_js__WEBPACK_IMPORTED_MODULE_16__/* .ValidationError */ .yI(`Faltan términos para recibir la cotización: ${faltantes.join(', ')}`);
    }
    cotizacion.estado = 'recibida';
    cotizacion.updated_at = new Date();
    await cotizacion.save({
      transaction
    });
    await writeHistorial('cotizacion', cotizacion.id, 'borrador', 'recibida', userId, null, transaction);
    return getCotizacion(cotizacion.id, userId, transaction);
  });
}
async function solicitudesOpciones(userId) {
  const scope = await (0,_shared_utils_empresaAccess_js__WEBPACK_IMPORTED_MODULE_13__/* .empresaScope */ .cR)(userId, undefined);
  if (scope.vacio) return [];
  const solicitudes = await _models_solicitudes_compras_js__WEBPACK_IMPORTED_MODULE_7__/* .SolicitudCompra */ .P.findAll({
    where: {
      empresa_id: scope.ids,
      estado: {
        [sequelize__WEBPACK_IMPORTED_MODULE_0__.Op.in]: ['aprobada', 'en_cotizacion']
      }
    },
    order: [['id', 'DESC']],
    include: [{
      model: (await Promise.resolve(/* import() */).then(__webpack_require__.bind(__webpack_require__, 2625))).Empresa,
      as: 'empresa',
      attributes: ['id', 'nombre']
    }, {
      model: _models_conceptos_solicituds_js__WEBPACK_IMPORTED_MODULE_6__/* .ConceptoSolicitud */ .i,
      as: 'conceptos',
      attributes: ['id', 'descripcion', 'cantidad', 'unidad_medida_id', 'precio_estimado', 'tipo_concepto', 'producto_id', 'servicio_id']
    }]
  });
  return solicitudes;
}
__webpack_async_result__();
} catch(e) { __webpack_async_result__(e); } });

/***/ },

/***/ 4964
(__webpack_module__, __webpack_exports__, __webpack_require__) {

__webpack_require__.a(__webpack_module__, async (__webpack_handle_async_dependencies__, __webpack_async_result__) => { try {
/* harmony export */ __webpack_require__.d(__webpack_exports__, {
/* harmony export */   Q3: () => (/* binding */ eliminarDocumento),
/* harmony export */   YT: () => (/* binding */ subirDocumento),
/* harmony export */   e1: () => (/* binding */ obtenerDescarga)
/* harmony export */ });
/* harmony import */ var _models_facturas_proveedor_js__WEBPACK_IMPORTED_MODULE_0__ = __webpack_require__(5377);
/* harmony import */ var _models_factura_documentos_js__WEBPACK_IMPORTED_MODULE_1__ = __webpack_require__(5671);
/* harmony import */ var _shared_utils_CustomError_js__WEBPACK_IMPORTED_MODULE_2__ = __webpack_require__(4835);
/* harmony import */ var _shared_utils_documentosArchivo_js__WEBPACK_IMPORTED_MODULE_3__ = __webpack_require__(2372);
/* harmony import */ var _adjuntos_service_js__WEBPACK_IMPORTED_MODULE_4__ = __webpack_require__(8180);
var __webpack_async_dependencies__ = __webpack_handle_async_dependencies__([_models_facturas_proveedor_js__WEBPACK_IMPORTED_MODULE_0__, _models_factura_documentos_js__WEBPACK_IMPORTED_MODULE_1__, _adjuntos_service_js__WEBPACK_IMPORTED_MODULE_4__]);
([_models_facturas_proveedor_js__WEBPACK_IMPORTED_MODULE_0__, _models_factura_documentos_js__WEBPACK_IMPORTED_MODULE_1__, _adjuntos_service_js__WEBPACK_IMPORTED_MODULE_4__] = __webpack_async_dependencies__.then ? (await __webpack_async_dependencies__)() : __webpack_async_dependencies__);





const servicio = (0,_adjuntos_service_js__WEBPACK_IMPORTED_MODULE_4__/* .crearServicioAdjuntos */ .o)({
  ModeloDocumento: _models_factura_documentos_js__WEBPACK_IMPORTED_MODULE_1__/* .FacturaDocumento */ .Z,
  fkCampo: 'factura_id',
  carpeta: 'facturas',
  estadosSubida: ['borrador', 'pendiente_revision', 'aprobada'],
  cargar: async (transaction, id, lock) => {
    const factura = await _models_facturas_proveedor_js__WEBPACK_IMPORTED_MODULE_0__/* .FacturaProveedor */ .R.findByPk(id, {
      transaction,
      ...(lock ? {
        lock: transaction.LOCK.UPDATE
      } : {})
    });
    if (!factura) throw new _shared_utils_CustomError_js__WEBPACK_IMPORTED_MODULE_2__/* .NotFoundError */ .m_('Factura no encontrada', {
      id
    });
    return {
      entidad: factura,
      empresaId: factura.empresa_id
    };
  },
  validarXml: async ({
    entidad,
    buffer
  }, transaction) => {
    const uuidXml = (0,_shared_utils_documentosArchivo_js__WEBPACK_IMPORTED_MODULE_3__/* .extraerUuidXml */ .AW)(buffer);
    if (!uuidXml) return;
    if (entidad.uuid_cfdi && uuidXml !== String(entidad.uuid_cfdi).toUpperCase()) {
      throw new _shared_utils_CustomError_js__WEBPACK_IMPORTED_MODULE_2__/* .ValidationError */ .yI('El UUID del XML no coincide con el UUID de la factura');
    }
    if (!entidad.uuid_cfdi) {
      entidad.uuid_cfdi = uuidXml;
      entidad.updated_at = new Date();
      await entidad.save({
        transaction
      });
    }
  }
});
const subirDocumento = (facturaId, archivo, userId) => servicio.subir(facturaId, archivo, userId);
const obtenerDescarga = (facturaId, documentoId, userId) => servicio.descargar(facturaId, documentoId, userId);
const eliminarDocumento = (facturaId, documentoId, userId) => servicio.eliminar(facturaId, documentoId, userId);
__webpack_async_result__();
} catch(e) { __webpack_async_result__(e); } });

/***/ },

/***/ 621
(__unused_webpack___webpack_module__, __webpack_exports__, __webpack_require__) {

/* harmony export */ __webpack_require__.d(__webpack_exports__, {
/* harmony export */   X4: () => (/* binding */ round2),
/* harmony export */   XP: () => (/* binding */ round4),
/* harmony export */   YH: () => (/* binding */ calcularTotales),
/* harmony export */   dP: () => (/* binding */ calcularLinea)
/* harmony export */ });
const toNumber = value => {
  const number = Number(value);
  return Number.isFinite(number) ? number : 0;
};
const round4 = value => Math.round((toNumber(value) + Number.EPSILON) * 10000) / 10000;
const round2 = value => Math.round((toNumber(value) + Number.EPSILON) * 100) / 100;
const importeImpuesto = ({
  base,
  cantidad,
  tasa,
  exento,
  tipoFactor
}) => {
  if (exento || tipoFactor === 'exento') return 0;
  if (tipoFactor === 'cuota') return round4(cantidad * tasa);
  return round4(base * tasa / 100);
};
function calcularLinea(concepto, {
  impuestosOC = []
} = {}) {
  const cantidad = toNumber(concepto.cantidad);
  const precioUnitario = toNumber(concepto.precio_unitario);
  const base = round4(cantidad * precioUnitario);
  const detalle = Array.isArray(concepto.impuestosDetalle) ? concepto.impuestosDetalle : [];
  let impuestosDetalle;
  if (detalle.length > 0) {
    impuestosDetalle = detalle.map(impuesto => {
      const exento = impuesto.exento === true;
      const tasa = toNumber(impuesto.tasa_o_cuota);
      const tipoFactor = impuesto.tipo_factor ?? (exento ? 'exento' : impuesto.concepto_orden_impuesto_id ? 'tasa' : 'tasa');
      return {
        concepto_orden_impuesto_id: impuesto.concepto_orden_impuesto_id ?? null,
        tipo_impuesto: impuesto.tipo_impuesto,
        naturaleza: impuesto.naturaleza ?? 'traslado',
        tasa_o_cuota: tasa,
        exento,
        importe: importeImpuesto({
          base,
          cantidad,
          tasa,
          exento,
          tipoFactor
        })
      };
    });
  } else {
    impuestosDetalle = impuestosOC.map(impuesto => {
      const exento = impuesto.tipo_factor === 'exento';
      const tasa = exento ? 0 : toNumber(impuesto.tasa_cuota);
      return {
        concepto_orden_impuesto_id: impuesto.id,
        tipo_impuesto: impuesto.codigo_impuesto,
        naturaleza: impuesto.tipo_impuesto,
        tasa_o_cuota: tasa,
        exento,
        importe: importeImpuesto({
          base,
          cantidad,
          tasa,
          exento,
          tipoFactor: impuesto.tipo_factor
        })
      };
    });
  }
  const traslado = round4(impuestosDetalle.filter(impuesto => impuesto.naturaleza === 'traslado').reduce((total, impuesto) => total + impuesto.importe, 0));
  const retencion = round4(impuestosDetalle.filter(impuesto => impuesto.naturaleza === 'retencion').reduce((total, impuesto) => total + impuesto.importe, 0));
  const importe = round4(base + traslado - retencion);
  return {
    concepto_orden_id: concepto.concepto_orden_id ?? null,
    cantidad,
    precio_unitario: precioUnitario,
    base,
    impuestos: traslado,
    traslado,
    retencion,
    importe,
    totalLinea: importe,
    impuestosDetalle
  };
}
function calcularTotales(lineas) {
  const calculadas = lineas.map(linea => linea.impuestosDetalle ? linea : calcularLinea(linea, {
    impuestosOC: linea.impuestosOC ?? []
  }));
  const subtotal = round4(calculadas.reduce((total, linea) => total + toNumber(linea.base), 0));
  const impuestos = round4(calculadas.reduce((total, linea) => total + toNumber(linea.traslado ?? linea.impuestos), 0));
  const retenciones = round4(calculadas.reduce((total, linea) => total + toNumber(linea.retencion), 0));
  return {
    subtotal,
    impuestos,
    retenciones,
    total: round4(subtotal + impuestos - retenciones),
    lineas: calculadas
  };
}

/***/ },

/***/ 6937
(__webpack_module__, __webpack_exports__, __webpack_require__) {

__webpack_require__.a(__webpack_module__, async (__webpack_handle_async_dependencies__, __webpack_async_result__) => { try {
/* harmony export */ __webpack_require__.d(__webpack_exports__, {
/* harmony export */   $v: () => (/* binding */ getFactura),
/* harmony export */   Cv: () => (/* binding */ rejectFactura),
/* harmony export */   Hh: () => (/* binding */ sendFactura),
/* harmony export */   Hr: () => (/* binding */ cerrarFacturacionOrden),
/* harmony export */   Q1: () => (/* binding */ listFacturas),
/* harmony export */   U8: () => (/* binding */ approveFactura),
/* harmony export */   VM: () => (/* binding */ opcionesOrdenes),
/* harmony export */   bT: () => (/* binding */ cancelFactura),
/* harmony export */   hv: () => (/* binding */ createFactura),
/* harmony export */   st: () => (/* binding */ updateFactura)
/* harmony export */ });
/* harmony import */ var sequelize__WEBPACK_IMPORTED_MODULE_0__ = __webpack_require__(8265);
/* harmony import */ var _db_db_js__WEBPACK_IMPORTED_MODULE_1__ = __webpack_require__(9815);
/* harmony import */ var _models_facturas_proveedor_js__WEBPACK_IMPORTED_MODULE_2__ = __webpack_require__(5377);
/* harmony import */ var _models_conceptos_factura_js__WEBPACK_IMPORTED_MODULE_3__ = __webpack_require__(4260);
/* harmony import */ var _models_conceptos_factura_impuestos_js__WEBPACK_IMPORTED_MODULE_4__ = __webpack_require__(6334);
/* harmony import */ var _models_ordenes_compra_js__WEBPACK_IMPORTED_MODULE_5__ = __webpack_require__(4146);
/* harmony import */ var _models_solicitudes_compras_js__WEBPACK_IMPORTED_MODULE_6__ = __webpack_require__(9259);
/* harmony import */ var _models_proveedores_js__WEBPACK_IMPORTED_MODULE_7__ = __webpack_require__(247);
/* harmony import */ var _models_usuarios_js__WEBPACK_IMPORTED_MODULE_8__ = __webpack_require__(516);
/* harmony import */ var _models_conceptos_orden_compra_js__WEBPACK_IMPORTED_MODULE_9__ = __webpack_require__(6137);
/* harmony import */ var _models_conceptos_orden_impuestos_js__WEBPACK_IMPORTED_MODULE_10__ = __webpack_require__(3090);
/* harmony import */ var _models_conceptos_cotizacion_js__WEBPACK_IMPORTED_MODULE_11__ = __webpack_require__(6483);
/* harmony import */ var _models_distribuciones_centro_costo_js__WEBPACK_IMPORTED_MODULE_12__ = __webpack_require__(3443);
/* harmony import */ var _models_presupuestos_centro_costo_js__WEBPACK_IMPORTED_MODULE_13__ = __webpack_require__(3356);
/* harmony import */ var _models_historial_estados_js__WEBPACK_IMPORTED_MODULE_14__ = __webpack_require__(9808);
/* harmony import */ var _shared_utils_listQuery_js__WEBPACK_IMPORTED_MODULE_15__ = __webpack_require__(3632);
/* harmony import */ var _shared_utils_empresaAccess_js__WEBPACK_IMPORTED_MODULE_16__ = __webpack_require__(3657);
/* harmony import */ var _shared_utils_CustomError_js__WEBPACK_IMPORTED_MODULE_17__ = __webpack_require__(4835);
/* harmony import */ var _shared_utils_toConflict_js__WEBPACK_IMPORTED_MODULE_18__ = __webpack_require__(997);
/* harmony import */ var _facturas_calc_js__WEBPACK_IMPORTED_MODULE_19__ = __webpack_require__(621);
/* harmony import */ var _presupuestos_service_js__WEBPACK_IMPORTED_MODULE_20__ = __webpack_require__(8896);
/* harmony import */ var _models_aplicaciones_pago_js__WEBPACK_IMPORTED_MODULE_21__ = __webpack_require__(8172);
/* harmony import */ var _models_factura_documentos_js__WEBPACK_IMPORTED_MODULE_22__ = __webpack_require__(5671);
/* harmony import */ var _models_pagos_js__WEBPACK_IMPORTED_MODULE_23__ = __webpack_require__(1603);
/* harmony import */ var _models_centros_costos_js__WEBPACK_IMPORTED_MODULE_24__ = __webpack_require__(721);
var __webpack_async_dependencies__ = __webpack_handle_async_dependencies__([_db_db_js__WEBPACK_IMPORTED_MODULE_1__, _models_facturas_proveedor_js__WEBPACK_IMPORTED_MODULE_2__, _models_conceptos_factura_js__WEBPACK_IMPORTED_MODULE_3__, _models_conceptos_factura_impuestos_js__WEBPACK_IMPORTED_MODULE_4__, _models_ordenes_compra_js__WEBPACK_IMPORTED_MODULE_5__, _models_solicitudes_compras_js__WEBPACK_IMPORTED_MODULE_6__, _models_proveedores_js__WEBPACK_IMPORTED_MODULE_7__, _models_usuarios_js__WEBPACK_IMPORTED_MODULE_8__, _models_conceptos_orden_compra_js__WEBPACK_IMPORTED_MODULE_9__, _models_conceptos_orden_impuestos_js__WEBPACK_IMPORTED_MODULE_10__, _models_conceptos_cotizacion_js__WEBPACK_IMPORTED_MODULE_11__, _models_distribuciones_centro_costo_js__WEBPACK_IMPORTED_MODULE_12__, _models_presupuestos_centro_costo_js__WEBPACK_IMPORTED_MODULE_13__, _models_historial_estados_js__WEBPACK_IMPORTED_MODULE_14__, _shared_utils_empresaAccess_js__WEBPACK_IMPORTED_MODULE_16__, _presupuestos_service_js__WEBPACK_IMPORTED_MODULE_20__, _models_aplicaciones_pago_js__WEBPACK_IMPORTED_MODULE_21__, _models_factura_documentos_js__WEBPACK_IMPORTED_MODULE_22__, _models_pagos_js__WEBPACK_IMPORTED_MODULE_23__, _models_centros_costos_js__WEBPACK_IMPORTED_MODULE_24__]);
([_db_db_js__WEBPACK_IMPORTED_MODULE_1__, _models_facturas_proveedor_js__WEBPACK_IMPORTED_MODULE_2__, _models_conceptos_factura_js__WEBPACK_IMPORTED_MODULE_3__, _models_conceptos_factura_impuestos_js__WEBPACK_IMPORTED_MODULE_4__, _models_ordenes_compra_js__WEBPACK_IMPORTED_MODULE_5__, _models_solicitudes_compras_js__WEBPACK_IMPORTED_MODULE_6__, _models_proveedores_js__WEBPACK_IMPORTED_MODULE_7__, _models_usuarios_js__WEBPACK_IMPORTED_MODULE_8__, _models_conceptos_orden_compra_js__WEBPACK_IMPORTED_MODULE_9__, _models_conceptos_orden_impuestos_js__WEBPACK_IMPORTED_MODULE_10__, _models_conceptos_cotizacion_js__WEBPACK_IMPORTED_MODULE_11__, _models_distribuciones_centro_costo_js__WEBPACK_IMPORTED_MODULE_12__, _models_presupuestos_centro_costo_js__WEBPACK_IMPORTED_MODULE_13__, _models_historial_estados_js__WEBPACK_IMPORTED_MODULE_14__, _shared_utils_empresaAccess_js__WEBPACK_IMPORTED_MODULE_16__, _presupuestos_service_js__WEBPACK_IMPORTED_MODULE_20__, _models_aplicaciones_pago_js__WEBPACK_IMPORTED_MODULE_21__, _models_factura_documentos_js__WEBPACK_IMPORTED_MODULE_22__, _models_pagos_js__WEBPACK_IMPORTED_MODULE_23__, _models_centros_costos_js__WEBPACK_IMPORTED_MODULE_24__] = __webpack_async_dependencies__.then ? (await __webpack_async_dependencies__)() : __webpack_async_dependencies__);

























const facturaInclude = [{
  model: _models_proveedores_js__WEBPACK_IMPORTED_MODULE_7__/* .Proveedor */ .z,
  as: 'proveedor',
  attributes: ['id', 'razon_social', 'rfc']
}, {
  model: _models_ordenes_compra_js__WEBPACK_IMPORTED_MODULE_5__/* .OrdenCompra */ .r,
  as: 'ordenCompra',
  attributes: ['id', 'folio', 'estado', 'moneda', 'tipo_cambio_mxn', 'facturacion_cerrada_en']
}, {
  model: _models_usuarios_js__WEBPACK_IMPORTED_MODULE_8__/* .Usuario */ .P,
  as: 'revisador',
  attributes: ['id', 'nombre_completo']
}, {
  model: _models_conceptos_factura_js__WEBPACK_IMPORTED_MODULE_3__/* .ConceptoFactura */ .C,
  as: 'conceptos',
  include: [{
    model: _models_conceptos_factura_impuestos_js__WEBPACK_IMPORTED_MODULE_4__/* .ConceptoFacturaImpuesto */ .w,
    as: 'impuestosDetalle'
  }, {
    model: _models_conceptos_orden_compra_js__WEBPACK_IMPORTED_MODULE_9__/* .ConceptoOrdenCompra */ .C,
    as: 'conceptoOrden',
    attributes: ['id', 'descripcion', 'cantidad', 'concepto_cotizacion_id']
  }]
}, {
  model: _models_aplicaciones_pago_js__WEBPACK_IMPORTED_MODULE_21__/* .AplicacionPago */ .v,
  as: 'aplicacionesPago',
  attributes: ['id', 'pago_id', 'factura_id', 'monto_aplicado'],
  include: [{
    model: _models_pagos_js__WEBPACK_IMPORTED_MODULE_23__/* .Pago */ .Y,
    as: 'pago',
    attributes: ['id', 'folio', 'estado']
  }]
}];
const documentosInclude = [{
  model: _models_factura_documentos_js__WEBPACK_IMPORTED_MODULE_22__/* .FacturaDocumento */ .Z,
  as: 'documentos',
  attributes: ['id', 'tipo', 'nombre_original', 'mime', 'tamano_bytes', 'created_at', 'created_by'],
  include: [{
    model: _models_usuarios_js__WEBPACK_IMPORTED_MODULE_8__/* .Usuario */ .P,
    as: 'creadoPor',
    attributes: ['id', 'usuario', 'nombre_completo']
  }]
}];

// Pagado/saldo derivados de aplicaciones a pagos no cancelados (centavos enteros)
const conSaldo = facturaJson => {
  const aplicadoC = (facturaJson.aplicacionesPago || []).filter(a => a.pago && a.pago.estado !== 'cancelado').reduce((acc, a) => acc + Math.round(Number(a.monto_aplicado) * 100), 0);
  const aplicado = aplicadoC / 100;
  return {
    ...facturaJson,
    aplicado,
    saldo: Math.round((Number(facturaJson.total) - aplicado) * 100) / 100
  };
};
const getUserEmpresa = async (empresaId, userId) => {
  await (0,_shared_utils_empresaAccess_js__WEBPACK_IMPORTED_MODULE_16__/* .assertEmpresaAsignada */ .Ky)(empresaId, userId);
};
const cargarOrdenConSolicitud = async (ordenId, transaction, lock = true) => {
  const orden = await _models_ordenes_compra_js__WEBPACK_IMPORTED_MODULE_5__/* .OrdenCompra */ .r.findByPk(ordenId, {
    include: [{
      model: _models_solicitudes_compras_js__WEBPACK_IMPORTED_MODULE_6__/* .SolicitudCompra */ .P,
      as: 'solicitud',
      attributes: ['id', 'empresa_id', 'fecha_solicitud', 'fecha_requerida']
    }],
    transaction,
    lock: lock ? transaction.LOCK.UPDATE : undefined
  });
  if (!orden) throw new _shared_utils_CustomError_js__WEBPACK_IMPORTED_MODULE_17__/* .NotFoundError */ .m_('Orden no encontrada', {
    id: ordenId
  });
  return orden;
};
const validarFacturaContraOrden = (data, orden) => {
  if (Number(data.empresa_id) !== Number(orden.solicitud.empresa_id)) {
    throw new _shared_utils_CustomError_js__WEBPACK_IMPORTED_MODULE_17__/* .ValidationError */ .yI('La empresa de la factura no coincide con la orden');
  }
  if (Number(data.proveedor_id) !== Number(orden.proveedor_id)) {
    throw new _shared_utils_CustomError_js__WEBPACK_IMPORTED_MODULE_17__/* .ValidationError */ .yI('El proveedor de la factura no coincide con la orden');
  }
  if (!['generada', 'enviada', 'completada'].includes(orden.estado)) {
    throw new _shared_utils_CustomError_js__WEBPACK_IMPORTED_MODULE_17__/* .ConflictError */ .fK('Solo se pueden facturar ordenes generadas, enviadas o completadas');
  }
  if (orden.facturacion_cerrada_en) {
    throw new _shared_utils_CustomError_js__WEBPACK_IMPORTED_MODULE_17__/* .ConflictError */ .fK('La facturacion de la orden ya fue cerrada');
  }
};
const crearLineasCalculadas = async (orden, lineas, transaction) => {
  if (!Array.isArray(lineas) || lineas.length === 0) return [];
  const ids = lineas.map(linea => linea.concepto_orden_id);
  if (new Set(ids).size !== ids.length) {
    throw new _shared_utils_CustomError_js__WEBPACK_IMPORTED_MODULE_17__/* .ValidationError */ .yI('No se puede repetir un concepto en la factura');
  }
  const conceptosOrden = await _models_conceptos_orden_compra_js__WEBPACK_IMPORTED_MODULE_9__/* .ConceptoOrdenCompra */ .C.findAll({
    where: {
      id: ids,
      orden_compra_id: orden.id
    },
    include: [{
      model: _models_conceptos_orden_impuestos_js__WEBPACK_IMPORTED_MODULE_10__/* .ConceptoOrdenImpuesto */ .G,
      as: 'impuestosDetalle'
    }],
    transaction
  });
  if (conceptosOrden.length !== ids.length) {
    throw new _shared_utils_CustomError_js__WEBPACK_IMPORTED_MODULE_17__/* .ValidationError */ .yI('Los conceptos deben pertenecer a la orden');
  }
  const porId = new Map(conceptosOrden.map(concepto => [concepto.id, concepto]));
  return lineas.map(linea => {
    const conceptoOrden = porId.get(linea.concepto_orden_id);
    if (Number(linea.cantidad) > Number(conceptoOrden.cantidad)) {
      throw new _shared_utils_CustomError_js__WEBPACK_IMPORTED_MODULE_17__/* .ValidationError */ .yI('La cantidad facturada excede la cantidad ordenada');
    }
    if (linea.impuestosDetalle?.length) {
      const impuestosValidos = new Set((conceptoOrden.impuestosDetalle || []).map(impuesto => impuesto.id));
      for (const impuesto of linea.impuestosDetalle) {
        if (impuesto.concepto_orden_impuesto_id != null && !impuestosValidos.has(Number(impuesto.concepto_orden_impuesto_id))) {
          throw new _shared_utils_CustomError_js__WEBPACK_IMPORTED_MODULE_17__/* .ValidationError */ .yI('El impuesto no pertenece al concepto de la orden');
        }
      }
    }
    return (0,_facturas_calc_js__WEBPACK_IMPORTED_MODULE_19__/* .calcularLinea */ .dP)(linea, {
      impuestosOC: conceptoOrden.impuestosDetalle || []
    });
  });
};
const persistirLineas = async (facturaId, lineas, transaction) => {
  const now = new Date();
  for (const linea of lineas) {
    const concepto = await _models_conceptos_factura_js__WEBPACK_IMPORTED_MODULE_3__/* .ConceptoFactura */ .C.create({
      factura_id: facturaId,
      concepto_orden_id: linea.concepto_orden_id,
      concepto_orden_impuesto_id: linea.impuestosDetalle[0]?.concepto_orden_impuesto_id ?? null,
      cantidad: linea.cantidad,
      precio_unitario: linea.precio_unitario,
      impuestos: linea.traslado,
      base: linea.base,
      importe: linea.importe,
      traslado: linea.traslado,
      retencion: linea.retencion,
      impuesto_id: null,
      created_at: now,
      updated_at: now
    }, {
      transaction
    });
    if (linea.impuestosDetalle.length) {
      await _models_conceptos_factura_impuestos_js__WEBPACK_IMPORTED_MODULE_4__/* .ConceptoFacturaImpuesto */ .w.bulkCreate(linea.impuestosDetalle.map(impuesto => ({
        ...impuesto,
        concepto_factura_id: concepto.id,
        created_at: now,
        updated_at: now
      })), {
        transaction
      });
    }
  }
};
const borrarLineas = async (facturaId, transaction) => {
  const conceptos = await _models_conceptos_factura_js__WEBPACK_IMPORTED_MODULE_3__/* .ConceptoFactura */ .C.findAll({
    where: {
      factura_id: facturaId
    },
    attributes: ['id'],
    transaction
  });
  const ids = conceptos.map(concepto => concepto.id);
  if (ids.length) {
    await _models_conceptos_factura_impuestos_js__WEBPACK_IMPORTED_MODULE_4__/* .ConceptoFacturaImpuesto */ .w.destroy({
      where: {
        concepto_factura_id: ids
      },
      force: true,
      transaction
    });
    await _models_conceptos_factura_js__WEBPACK_IMPORTED_MODULE_3__/* .ConceptoFactura */ .C.destroy({
      where: {
        id: ids
      },
      force: true,
      transaction
    });
  }
};
const escribirHistorialFactura = (facturaId, anterior, nuevo, userId, comentario, transaction) => _models_historial_estados_js__WEBPACK_IMPORTED_MODULE_14__/* .HistorialEstado */ .c.create({
  entidad: 'factura_proveedor',
  entidad_id: null,
  entidad_uuid: facturaId,
  estado_anterior: anterior,
  estado_nuevo: nuevo,
  usuario_id: userId,
  comentario: comentario ?? null
}, {
  transaction
});
const distribucionesPorConceptoCotizacion = async (conceptoCotizacionIds, transaction) => {
  const porConceptoCotizacion = new Map();
  const ids = [...new Set((conceptoCotizacionIds || []).filter(Boolean))];
  if (!ids.length) return porConceptoCotizacion;
  const cotizaciones = await _models_conceptos_cotizacion_js__WEBPACK_IMPORTED_MODULE_11__/* .ConceptoCotizacion */ .p.findAll({
    where: {
      id: {
        [sequelize__WEBPACK_IMPORTED_MODULE_0__.Op.in]: ids
      }
    },
    attributes: ['id', 'concepto_solicitud_id'],
    transaction
  });
  const solPorCot = new Map(cotizaciones.map(c => [c.id, c.concepto_solicitud_id]));
  const solIds = [...new Set(solPorCot.values())];
  if (!solIds.length) return porConceptoCotizacion;
  const dists = await _models_distribuciones_centro_costo_js__WEBPACK_IMPORTED_MODULE_12__/* .DistribucionCentroCosto */ .B.findAll({
    where: {
      concepto_solicitud_id: {
        [sequelize__WEBPACK_IMPORTED_MODULE_0__.Op.in]: solIds
      }
    },
    attributes: ['concepto_solicitud_id', 'centro_costo_id', 'porcentaje'],
    include: [{
      model: _models_centros_costos_js__WEBPACK_IMPORTED_MODULE_24__/* .CentroCosto */ .K,
      as: 'centroCosto',
      attributes: ['id', 'clave', 'nombre']
    }],
    order: [['centro_costo_id', 'ASC']],
    transaction
  });
  const porSolicitud = new Map();
  for (const d of dists) {
    const entry = {
      centro_costo_id: d.centro_costo_id,
      clave: d.centroCosto?.clave ?? null,
      nombre: d.centroCosto?.nombre ?? null,
      porcentaje: Number(d.porcentaje)
    };
    porSolicitud.set(d.concepto_solicitud_id, [...(porSolicitud.get(d.concepto_solicitud_id) || []), entry]);
  }
  for (const [cotId, solId] of solPorCot) {
    porConceptoCotizacion.set(cotId, porSolicitud.get(solId) || []);
  }
  return porConceptoCotizacion;
};
const facturaCargada = async (id, userId, transaction) => {
  const factura = await _models_facturas_proveedor_js__WEBPACK_IMPORTED_MODULE_2__/* .FacturaProveedor */ .R.findByPk(id, {
    include: [...facturaInclude, ...documentosInclude],
    order: [[{
      model: _models_factura_documentos_js__WEBPACK_IMPORTED_MODULE_22__/* .FacturaDocumento */ .Z,
      as: 'documentos'
    }, 'created_at', 'ASC']],
    transaction
  });
  if (!factura) throw new _shared_utils_CustomError_js__WEBPACK_IMPORTED_MODULE_17__/* .NotFoundError */ .m_('Factura no encontrada', {
    id
  });
  await getUserEmpresa(factura.empresa_id, userId);
  const historial = await _models_historial_estados_js__WEBPACK_IMPORTED_MODULE_14__/* .HistorialEstado */ .c.findAll({
    where: {
      entidad: 'factura_proveedor',
      entidad_uuid: factura.id
    },
    order: [['fecha', 'DESC'], ['id', 'DESC']],
    transaction
  });
  const json = factura.toJSON();
  const conceptoOrdenIds = (json.conceptos || []).map(c => c.concepto_orden_id).filter(Boolean);
  const comprometidoPorConcepto = await comprometidoPorConceptoOrden(conceptoOrdenIds, transaction);
  const recibidoPorConcepto = await recibidoPorConceptoOrden(conceptoOrdenIds, transaction);
  const distPorCot = await distribucionesPorConceptoCotizacion((json.conceptos || []).map(c => c.conceptoOrden?.concepto_cotizacion_id), transaction);
  json.conceptos = (json.conceptos || []).map(c => ({
    ...c,
    cantidad_recibida: c.concepto_orden_id ? Number(recibidoPorConcepto.get(c.concepto_orden_id) || 0) : Number(c.cantidad),
    cantidad_pendiente: c.concepto_orden_id ? Math.max(0, (0,_facturas_calc_js__WEBPACK_IMPORTED_MODULE_19__/* .round4 */ .XP)(Math.min(Number(c.conceptoOrden?.cantidad ?? 0), recibidoPorConcepto.get(c.concepto_orden_id) || 0) - (comprometidoPorConcepto.get(c.concepto_orden_id) || 0))) : Number(c.cantidad),
    distribuciones: (distPorCot.get(c.conceptoOrden?.concepto_cotizacion_id) || []).map(d => ({
      ...d,
      monto: (0,_facturas_calc_js__WEBPACK_IMPORTED_MODULE_19__/* .round4 */ .XP)(Number(c.importe || 0) * d.porcentaje / 100)
    }))
  }));
  return {
    ...conSaldo(json),
    historial
  };
};
async function getFactura(id, userId, transaction) {
  return facturaCargada(id, userId, transaction);
}
async function listFacturas(query, userId) {
  const scope = await (0,_shared_utils_empresaAccess_js__WEBPACK_IMPORTED_MODULE_16__/* .empresaScope */ .cR)(userId, query.empresa_id);
  const {
    page,
    limit,
    offset,
    where,
    order
  } = (0,_shared_utils_listQuery_js__WEBPACK_IMPORTED_MODULE_15__/* .parseListQuery */ .A)(query, {
    allowedFilters: ['estado', 'orden_compra_id'],
    allowedSorts: ['created_at', 'fecha_emision', 'fecha_vencimiento', 'folio', 'total'],
    defaultSort: [['created_at', 'DESC'], ['id', 'DESC']]
  });
  if (scope.vacio) return {
    rows: [],
    count: 0,
    page,
    limit
  };
  where.empresa_id = scope.ids;
  if (query.orden_compra_id !== undefined && query.orden_compra_id !== '') {
    const ordenId = Number(query.orden_compra_id);
    if (!Number.isInteger(ordenId) || ordenId <= 0) {
      throw new _shared_utils_CustomError_js__WEBPACK_IMPORTED_MODULE_17__/* .ValidationError */ .yI('Filtro orden_compra_id invalido');
    }
    where.orden_compra_id = ordenId;
  }
  if (query.search) {
    const search = `%${String(query.search).trim()}%`;
    where[sequelize__WEBPACK_IMPORTED_MODULE_0__.Op.or] = [{
      serie: {
        [sequelize__WEBPACK_IMPORTED_MODULE_0__.Op.like]: search
      }
    }, {
      folio: {
        [sequelize__WEBPACK_IMPORTED_MODULE_0__.Op.like]: search
      }
    }, {
      uuid_cfdi: {
        [sequelize__WEBPACK_IMPORTED_MODULE_0__.Op.like]: search
      }
    }, {
      '$proveedor.razon_social$': {
        [sequelize__WEBPACK_IMPORTED_MODULE_0__.Op.like]: search
      }
    }];
  }
  const {
    rows,
    count
  } = await _models_facturas_proveedor_js__WEBPACK_IMPORTED_MODULE_2__/* .FacturaProveedor */ .R.findAndCountAll({
    where,
    include: facturaInclude,
    order,
    limit,
    offset,
    distinct: true,
    subQuery: false
  });
  return {
    rows: rows.map(r => conSaldo(r.toJSON())),
    count,
    page,
    limit
  };
}
const comprometidoPorConceptoOrden = async (conceptoIds, transaction) => {
  const comprometidoPorConcepto = new Map();
  if (!conceptoIds.length) return comprometidoPorConcepto;
  const rows = await _models_conceptos_factura_js__WEBPACK_IMPORTED_MODULE_3__/* .ConceptoFactura */ .C.findAll({
    where: {
      concepto_orden_id: {
        [sequelize__WEBPACK_IMPORTED_MODULE_0__.Op.in]: conceptoIds
      }
    },
    attributes: ['concepto_orden_id', 'cantidad'],
    include: [{
      model: _models_facturas_proveedor_js__WEBPACK_IMPORTED_MODULE_2__/* .FacturaProveedor */ .R,
      as: 'factura',
      attributes: ['estado'],
      where: {
        estado: {
          [sequelize__WEBPACK_IMPORTED_MODULE_0__.Op.in]: ['aprobada', 'pendiente_revision']
        }
      }
    }],
    transaction
  });
  for (const row of rows) {
    const id = row.concepto_orden_id;
    comprometidoPorConcepto.set(id, (0,_facturas_calc_js__WEBPACK_IMPORTED_MODULE_19__/* .round4 */ .XP)((comprometidoPorConcepto.get(id) || 0) + Number(row.cantidad)));
  }
  return comprometidoPorConcepto;
};
const recibidoPorConceptoOrden = async (conceptoIds, transaction) => {
  const recibidoPorConcepto = new Map();
  if (!conceptoIds.length) return recibidoPorConcepto;
  const [rows] = await _db_db_js__WEBPACK_IMPORTED_MODULE_1__/* ["default"] */ .A.query(`SELECT cr.concepto_orden_id, COALESCE(SUM(cr.cantidad_recibida), 0) AS recibido
     FROM conceptos_recepcion cr
     JOIN recepciones r ON r.id = cr.recepcion_id
     WHERE cr.concepto_orden_id IN (:ids)
       AND r.estado <> 'rechazada'
       AND r.deleted_at IS NULL
     GROUP BY cr.concepto_orden_id`, {
    replacements: {
      ids: conceptoIds
    },
    transaction
  });
  for (const row of rows) recibidoPorConcepto.set(row.concepto_orden_id, Number(row.recibido));
  return recibidoPorConcepto;
};
async function opcionesOrdenes(userId) {
  const scope = await (0,_shared_utils_empresaAccess_js__WEBPACK_IMPORTED_MODULE_16__/* .empresaScope */ .cR)(userId);
  if (scope.vacio) return [];
  const ordenes = await _models_ordenes_compra_js__WEBPACK_IMPORTED_MODULE_5__/* .OrdenCompra */ .r.findAll({
    where: {
      estado: {
        [sequelize__WEBPACK_IMPORTED_MODULE_0__.Op.in]: ['generada', 'enviada', 'completada']
      },
      facturacion_cerrada_en: null
    },
    attributes: ['id', 'folio', 'estado', 'moneda', 'tipo_cambio_mxn', 'fecha_orden'],
    include: [{
      model: _models_solicitudes_compras_js__WEBPACK_IMPORTED_MODULE_6__/* .SolicitudCompra */ .P,
      as: 'solicitud',
      attributes: ['id', 'folio', 'empresa_id'],
      required: true,
      where: {
        empresa_id: scope.ids
      }
    }, {
      model: _models_proveedores_js__WEBPACK_IMPORTED_MODULE_7__/* .Proveedor */ .z,
      as: 'proveedor',
      attributes: ['id', 'razon_social']
    }, {
      model: _models_conceptos_orden_compra_js__WEBPACK_IMPORTED_MODULE_9__/* .ConceptoOrdenCompra */ .C,
      as: 'conceptos',
      attributes: ['id', 'descripcion', 'cantidad', 'precio_unitario', 'concepto_cotizacion_id'],
      include: [{
        model: _models_conceptos_orden_impuestos_js__WEBPACK_IMPORTED_MODULE_10__/* .ConceptoOrdenImpuesto */ .G,
        as: 'impuestosDetalle',
        attributes: ['id', 'codigo_impuesto', 'tipo_impuesto', 'tipo_factor', 'tasa_cuota', 'base', 'importe']
      }]
    }],
    order: [['id', 'DESC']]
  });
  const conceptoIds = ordenes.flatMap(orden => (orden.conceptos || []).map(c => c.id));
  const comprometidoPorConcepto = await comprometidoPorConceptoOrden(conceptoIds);
  const recibidoPorConcepto = await recibidoPorConceptoOrden(conceptoIds);
  const distPorCot = await distribucionesPorConceptoCotizacion(ordenes.flatMap(orden => (orden.conceptos || []).map(c => c.concepto_cotizacion_id)));
  return ordenes.map(orden => ({
    id: orden.id,
    folio: orden.folio,
    estado: orden.estado,
    moneda: orden.moneda,
    tipo_cambio_mxn: Number(orden.tipo_cambio_mxn),
    fecha_orden: orden.fecha_orden,
    solicitud: orden.solicitud,
    proveedor: orden.proveedor,
    conceptos: (orden.conceptos || []).map(concepto => ({
      id: concepto.id,
      descripcion: concepto.descripcion,
      cantidad: Number(concepto.cantidad),
      cantidad_recibida: Number(recibidoPorConcepto.get(concepto.id) || 0),
      cantidad_pendiente: Math.max(0, (0,_facturas_calc_js__WEBPACK_IMPORTED_MODULE_19__/* .round4 */ .XP)(Math.min(Number(concepto.cantidad), recibidoPorConcepto.get(concepto.id) || 0) - (comprometidoPorConcepto.get(concepto.id) || 0))),
      precio_unitario: Number(concepto.precio_unitario),
      distribuciones: distPorCot.get(concepto.concepto_cotizacion_id) || [],
      impuestosDetalle: (concepto.impuestosDetalle || []).map(impuesto => ({
        id: impuesto.id,
        codigo_impuesto: impuesto.codigo_impuesto,
        tipo_impuesto: impuesto.tipo_impuesto,
        tipo_factor: impuesto.tipo_factor,
        tasa_cuota: impuesto.tasa_cuota === null ? 0 : Number(impuesto.tasa_cuota),
        base: Number(impuesto.base),
        importe: Number(impuesto.importe)
      }))
    }))
  }));
}
async function createFactura(data, userId) {
  try {
    const facturaId = await _db_db_js__WEBPACK_IMPORTED_MODULE_1__/* ["default"] */ .A.transaction(async transaction => {
      const orden = await cargarOrdenConSolicitud(data.orden_compra_id, transaction);
      await getUserEmpresa(orden.solicitud.empresa_id, userId);
      validarFacturaContraOrden(data, orden);
      const lineas = await crearLineasCalculadas(orden, data.conceptos || [], transaction);
      const totales = (0,_facturas_calc_js__WEBPACK_IMPORTED_MODULE_19__/* .calcularTotales */ .YH)(lineas);
      const factura = await _models_facturas_proveedor_js__WEBPACK_IMPORTED_MODULE_2__/* .FacturaProveedor */ .R.create({
        empresa_id: orden.solicitud.empresa_id,
        proveedor_id: orden.proveedor_id,
        orden_compra_id: orden.id,
        condicion_pago_id: data.condicion_pago_id ?? null,
        serie: data.serie,
        folio: data.folio,
        uuid_cfdi: data.uuid_cfdi || null,
        fecha_emision: data.fecha_emision,
        fecha_vencimiento: data.fecha_vencimiento,
        moneda: orden.moneda,
        tipo_cambio_mxn: orden.tipo_cambio_mxn,
        subtotal: totales.subtotal,
        impuestos: totales.impuestos,
        retenciones: totales.retenciones,
        total: totales.total,
        estado: 'borrador',
        emision_tipo: data.emision_tipo ?? 'normal',
        created_at: new Date(),
        updated_at: new Date()
      }, {
        transaction
      });
      await persistirLineas(factura.id, lineas, transaction);
      return factura.id;
    });
    return getFactura(facturaId, userId);
  } catch (error) {
    throw (0,_shared_utils_toConflict_js__WEBPACK_IMPORTED_MODULE_18__/* .toConflict */ .w)(error, 'Ya existe factura con ese folio/UUID CFDI');
  }
}
async function updateFactura(id, data, userId) {
  try {
    await _db_db_js__WEBPACK_IMPORTED_MODULE_1__/* ["default"] */ .A.transaction(async transaction => {
      const factura = await _models_facturas_proveedor_js__WEBPACK_IMPORTED_MODULE_2__/* .FacturaProveedor */ .R.findByPk(id, {
        transaction,
        lock: transaction.LOCK.UPDATE
      });
      if (!factura) throw new _shared_utils_CustomError_js__WEBPACK_IMPORTED_MODULE_17__/* .NotFoundError */ .m_('Factura no encontrada', {
        id
      });
      await getUserEmpresa(factura.empresa_id, userId);
      if (!['borrador', 'rechazada'].includes(factura.estado)) {
        throw new _shared_utils_CustomError_js__WEBPACK_IMPORTED_MODULE_17__/* .ConflictError */ .fK('Solo se pueden editar facturas en borrador o rechazada');
      }
      const orden = await cargarOrdenConSolicitud(factura.orden_compra_id, transaction);
      await getUserEmpresa(orden.solicitud.empresa_id, userId);
      if (!['generada', 'enviada', 'completada'].includes(orden.estado)) {
        throw new _shared_utils_CustomError_js__WEBPACK_IMPORTED_MODULE_17__/* .ConflictError */ .fK('Solo se pueden facturar ordenes generadas, enviadas o completadas');
      }
      if (orden.facturacion_cerrada_en) {
        throw new _shared_utils_CustomError_js__WEBPACK_IMPORTED_MODULE_17__/* .ConflictError */ .fK('La facturacion de la orden ya fue cerrada');
      }
      const fechaEmision = data.fecha_emision ?? factura.fecha_emision;
      const fechaVencimiento = data.fecha_vencimiento ?? factura.fecha_vencimiento;
      if (fechaVencimiento < fechaEmision) {
        throw new _shared_utils_CustomError_js__WEBPACK_IMPORTED_MODULE_17__/* .ValidationError */ .yI('fecha_vencimiento debe ser >= fecha_emision');
      }
      let totales;
      if (data.conceptos !== undefined) {
        const lineas = await crearLineasCalculadas(orden, data.conceptos, transaction);
        totales = (0,_facturas_calc_js__WEBPACK_IMPORTED_MODULE_19__/* .calcularTotales */ .YH)(lineas);
        await borrarLineas(factura.id, transaction);
        await persistirLineas(factura.id, lineas, transaction);
      }
      const cambios = {
        // La orden manda: alinea empresa/proveedor guardados (filas demo/legacy).
        empresa_id: orden.solicitud.empresa_id,
        proveedor_id: orden.proveedor_id,
        ...(data.serie !== undefined ? {
          serie: data.serie
        } : {}),
        ...(data.folio !== undefined ? {
          folio: data.folio
        } : {}),
        ...(data.uuid_cfdi !== undefined ? {
          uuid_cfdi: data.uuid_cfdi || null
        } : {}),
        ...(data.fecha_emision !== undefined ? {
          fecha_emision: data.fecha_emision
        } : {}),
        ...(data.fecha_vencimiento !== undefined ? {
          fecha_vencimiento: data.fecha_vencimiento
        } : {}),
        ...(data.condicion_pago_id !== undefined ? {
          condicion_pago_id: data.condicion_pago_id
        } : {}),
        ...(data.emision_tipo !== undefined ? {
          emision_tipo: data.emision_tipo
        } : {}),
        ...(totales ? {
          subtotal: totales.subtotal,
          impuestos: totales.impuestos,
          retenciones: totales.retenciones,
          total: totales.total
        } : {}),
        updated_at: new Date()
      };
      if (factura.estado === 'rechazada') {
        cambios.estado = 'borrador';
        cambios.motivo_rechazo = null;
        cambios.revisado_por = null;
        cambios.fecha_revision = null;
      }
      await factura.update(cambios, {
        transaction
      });
    });
    return getFactura(id, userId);
  } catch (error) {
    throw (0,_shared_utils_toConflict_js__WEBPACK_IMPORTED_MODULE_18__/* .toConflict */ .w)(error, 'Ya existe factura con ese folio/UUID CFDI');
  }
}
const findPresupuestoDestino = async (solicitud, centroCostoId, transaction) => {
  const fecha = solicitud.fecha_requerida || solicitud.fecha_solicitud;
  const anio = Number(String(fecha).slice(0, 4));
  const mes = Number(String(fecha).slice(5, 7));
  const mensual = await _models_presupuestos_centro_costo_js__WEBPACK_IMPORTED_MODULE_13__/* .PresupuestoCentroCosto */ .d.findOne({
    where: {
      empresa_id: solicitud.empresa_id,
      centro_costo_id: centroCostoId,
      anio,
      mes,
      activo: true
    },
    transaction
  });
  if (mensual) return mensual;
  return _models_presupuestos_centro_costo_js__WEBPACK_IMPORTED_MODULE_13__/* .PresupuestoCentroCosto */ .d.findOne({
    where: {
      empresa_id: solicitud.empresa_id,
      centro_costo_id: centroCostoId,
      anio,
      mes: 0,
      activo: true
    },
    transaction
  });
};
const aplicarCostoReal = async (factura, orden, userId, transaction) => {
  const conceptos = await _models_conceptos_factura_js__WEBPACK_IMPORTED_MODULE_3__/* .ConceptoFactura */ .C.findAll({
    where: {
      factura_id: factura.id
    },
    transaction
  });
  const totales = new Map();
  for (const concepto of conceptos) {
    const conceptoOrden = await _models_conceptos_orden_compra_js__WEBPACK_IMPORTED_MODULE_9__/* .ConceptoOrdenCompra */ .C.findByPk(concepto.concepto_orden_id, {
      transaction
    });
    if (!conceptoOrden) {
      throw new _shared_utils_CustomError_js__WEBPACK_IMPORTED_MODULE_17__/* .ValidationError */ .yI('Los conceptos de la factura deben pertenecer a la orden');
    }
    const conceptoCotizacion = await _models_conceptos_cotizacion_js__WEBPACK_IMPORTED_MODULE_11__/* .ConceptoCotizacion */ .p.findByPk(conceptoOrden.concepto_cotizacion_id, {
      transaction
    });
    if (!conceptoCotizacion || !conceptoCotizacion.concepto_solicitud_id) {
      throw new _shared_utils_CustomError_js__WEBPACK_IMPORTED_MODULE_17__/* .ValidationError */ .yI('Los conceptos de la factura deben corresponder a conceptos validos de la cotizacion');
    }
    const distribuciones = await _models_distribuciones_centro_costo_js__WEBPACK_IMPORTED_MODULE_12__/* .DistribucionCentroCosto */ .B.findAll({
      where: {
        concepto_solicitud_id: conceptoCotizacion.concepto_solicitud_id
      },
      transaction
    });
    if (!distribuciones.length) continue;
    const baseMonto = (0,_facturas_calc_js__WEBPACK_IMPORTED_MODULE_19__/* .round4 */ .XP)(Number(concepto.base) + Number(concepto.traslado));
    for (const distribucion of distribuciones) {
      const destino = await findPresupuestoDestino(orden.solicitud, distribucion.centro_costo_id, transaction);
      if (!destino) continue;
      const monto = (0,_facturas_calc_js__WEBPACK_IMPORTED_MODULE_19__/* .round2 */ .X4)(baseMonto * Number(orden.tipo_cambio_mxn) * (Number(distribucion.porcentaje) / 100));
      totales.set(destino.id, (0,_facturas_calc_js__WEBPACK_IMPORTED_MODULE_19__/* .round2 */ .X4)((totales.get(destino.id) || 0) + monto));
    }
  }
  let costoReal = 0;
  for (const [presupuestoId, monto] of totales) {
    const redondeado = (0,_facturas_calc_js__WEBPACK_IMPORTED_MODULE_19__/* .round2 */ .X4)(monto);
    if (redondeado <= 0) continue;
    await (0,_presupuestos_service_js__WEBPACK_IMPORTED_MODULE_20__/* .registrarMovimiento */ .pG)({
      presupuesto_id: presupuestoId,
      tipo: 'comprometido_a_real',
      orden_compra_id: orden.id,
      entidad: 'orden',
      entidad_id: orden.id,
      monto: redondeado,
      usuario_id: userId,
      comentario: `Factura ${factura.serie}-${factura.folio} (${factura.id})`
    }, transaction);
    costoReal = (0,_facturas_calc_js__WEBPACK_IMPORTED_MODULE_19__/* .round2 */ .X4)(costoReal + redondeado);
  }
  return costoReal;
};
const validarCantidadesAprobacion = async (factura, orden, transaction) => {
  const conceptosFactura = await _models_conceptos_factura_js__WEBPACK_IMPORTED_MODULE_3__/* .ConceptoFactura */ .C.findAll({
    where: {
      factura_id: factura.id
    },
    transaction
  });
  if (conceptosFactura.length === 0) {
    throw new _shared_utils_CustomError_js__WEBPACK_IMPORTED_MODULE_17__/* .ValidationError */ .yI('La factura debe tener al menos un concepto');
  }
  const ids = conceptosFactura.map(concepto => concepto.concepto_orden_id);
  const conceptosOrden = await _models_conceptos_orden_compra_js__WEBPACK_IMPORTED_MODULE_9__/* .ConceptoOrdenCompra */ .C.findAll({
    where: {
      id: ids,
      orden_compra_id: orden.id
    },
    attributes: ['id', 'cantidad'],
    transaction
  });
  if (conceptosOrden.length !== new Set(ids).size) {
    throw new _shared_utils_CustomError_js__WEBPACK_IMPORTED_MODULE_17__/* .ValidationError */ .yI('Los conceptos deben pertenecer a la orden');
  }
  const ordenadoPorConcepto = new Map(conceptosOrden.map(concepto => [Number(concepto.id), Number(concepto.cantidad)]));
  const [recibidos] = await _db_db_js__WEBPACK_IMPORTED_MODULE_1__/* ["default"] */ .A.query(`SELECT cr.concepto_orden_id, COALESCE(SUM(cr.cantidad_recibida), 0) AS recibido
     FROM conceptos_recepcion cr
     JOIN recepciones r ON r.id = cr.recepcion_id
     WHERE r.orden_compra_id = :ordenId
       AND r.estado <> 'rechazada'
       AND r.deleted_at IS NULL
     GROUP BY cr.concepto_orden_id`, {
    replacements: {
      ordenId: orden.id
    },
    transaction
  });
  const recibidoPorConcepto = new Map(recibidos.map(row => [Number(row.concepto_orden_id), Number(row.recibido)]));
  const [aprobados] = await _db_db_js__WEBPACK_IMPORTED_MODULE_1__/* ["default"] */ .A.query(`SELECT cf.concepto_orden_id, COALESCE(SUM(cf.cantidad), 0) AS cantidad
     FROM conceptos_factura cf
     JOIN facturas_proveedor f ON f.id = cf.factura_id
     WHERE f.orden_compra_id = :ordenId
       AND f.estado = 'aprobada'
     GROUP BY cf.concepto_orden_id`, {
    replacements: {
      ordenId: orden.id
    },
    transaction
  });
  const aprobadoPorConcepto = new Map(aprobados.map(row => [Number(row.concepto_orden_id), Number(row.cantidad)]));
  for (const concepto of conceptosFactura) {
    const conceptoOrdenId = Number(concepto.concepto_orden_id);
    const cantidad = Number(concepto.cantidad);
    const ordenado = ordenadoPorConcepto.get(conceptoOrdenId) || 0;
    const recibido = recibidoPorConcepto.get(conceptoOrdenId) || 0;
    const aprobado = aprobadoPorConcepto.get(conceptoOrdenId) || 0;
    if (cantidad > ordenado) {
      throw new _shared_utils_CustomError_js__WEBPACK_IMPORTED_MODULE_17__/* .ValidationError */ .yI('La cantidad facturada excede la cantidad ordenada');
    }
    if ((0,_facturas_calc_js__WEBPACK_IMPORTED_MODULE_19__/* .round4 */ .XP)(aprobado + cantidad) > (0,_facturas_calc_js__WEBPACK_IMPORTED_MODULE_19__/* .round4 */ .XP)(recibido)) {
      throw new _shared_utils_CustomError_js__WEBPACK_IMPORTED_MODULE_17__/* .ValidationError */ .yI('La cantidad facturada acumulada excede la cantidad recibida');
    }
  }
};
async function approveFactura(id, userId) {
  const costoReal = await _db_db_js__WEBPACK_IMPORTED_MODULE_1__/* ["default"] */ .A.transaction(async transaction => {
    const inicial = await _models_facturas_proveedor_js__WEBPACK_IMPORTED_MODULE_2__/* .FacturaProveedor */ .R.findByPk(id, {
      attributes: ['id', 'orden_compra_id'],
      transaction
    });
    if (!inicial) throw new _shared_utils_CustomError_js__WEBPACK_IMPORTED_MODULE_17__/* .NotFoundError */ .m_('Factura no encontrada', {
      id
    });
    if (!inicial.orden_compra_id) {
      throw new _shared_utils_CustomError_js__WEBPACK_IMPORTED_MODULE_17__/* .ValidationError */ .yI('La factura no tiene orden de compra');
    }
    const orden = await cargarOrdenConSolicitud(inicial.orden_compra_id, transaction, true);
    await getUserEmpresa(orden.solicitud.empresa_id, userId);
    const factura = await _models_facturas_proveedor_js__WEBPACK_IMPORTED_MODULE_2__/* .FacturaProveedor */ .R.findByPk(id, {
      transaction,
      lock: transaction.LOCK.UPDATE
    });
    if (!factura) throw new _shared_utils_CustomError_js__WEBPACK_IMPORTED_MODULE_17__/* .NotFoundError */ .m_('Factura no encontrada', {
      id
    });
    if (Number(factura.orden_compra_id) !== Number(orden.id)) {
      throw new _shared_utils_CustomError_js__WEBPACK_IMPORTED_MODULE_17__/* .ValidationError */ .yI('La factura no pertenece a la orden indicada');
    }
    if (factura.estado !== 'pendiente_revision') {
      throw new _shared_utils_CustomError_js__WEBPACK_IMPORTED_MODULE_17__/* .ConflictError */ .fK('Solo se pueden aprobar facturas pendientes de revision');
    }
    if (!['generada', 'enviada', 'completada'].includes(orden.estado)) {
      throw new _shared_utils_CustomError_js__WEBPACK_IMPORTED_MODULE_17__/* .ConflictError */ .fK('Solo se pueden aprobar facturas de ordenes generadas, enviadas o completadas');
    }
    if (orden.facturacion_cerrada_en) {
      throw new _shared_utils_CustomError_js__WEBPACK_IMPORTED_MODULE_17__/* .ConflictError */ .fK('La facturacion de la orden ya fue cerrada');
    }
    await validarCantidadesAprobacion(factura, orden, transaction);
    const costo = await aplicarCostoReal(factura, orden, userId, transaction);
    await factura.update({
      estado: 'aprobada',
      revisado_por: userId,
      fecha_revision: new Date(),
      updated_at: new Date()
    }, {
      transaction
    });
    await escribirHistorialFactura(factura.id, 'pendiente_revision', 'aprobada', userId, 'Factura aprobada', transaction);
    return costo;
  });
  return {
    ...(await getFactura(id, userId)),
    costo_real: costoReal
  };
}
async function rejectFactura(id, userId, motivo) {
  await _db_db_js__WEBPACK_IMPORTED_MODULE_1__/* ["default"] */ .A.transaction(async transaction => {
    const factura = await _models_facturas_proveedor_js__WEBPACK_IMPORTED_MODULE_2__/* .FacturaProveedor */ .R.findByPk(id, {
      transaction,
      lock: transaction.LOCK.UPDATE
    });
    if (!factura) throw new _shared_utils_CustomError_js__WEBPACK_IMPORTED_MODULE_17__/* .NotFoundError */ .m_('Factura no encontrada', {
      id
    });
    await getUserEmpresa(factura.empresa_id, userId);
    if (factura.estado !== 'pendiente_revision') {
      throw new _shared_utils_CustomError_js__WEBPACK_IMPORTED_MODULE_17__/* .ConflictError */ .fK('Solo se pueden rechazar facturas pendientes de revision');
    }
    await factura.update({
      estado: 'rechazada',
      motivo_rechazo: motivo,
      revisado_por: userId,
      fecha_revision: new Date(),
      updated_at: new Date()
    }, {
      transaction
    });
    await escribirHistorialFactura(factura.id, 'pendiente_revision', 'rechazada', userId, motivo, transaction);
  });
  return getFactura(id, userId);
}
async function cancelFactura(id, userId, motivo) {
  await _db_db_js__WEBPACK_IMPORTED_MODULE_1__/* ["default"] */ .A.transaction(async transaction => {
    const factura = await _models_facturas_proveedor_js__WEBPACK_IMPORTED_MODULE_2__/* .FacturaProveedor */ .R.findByPk(id, {
      transaction,
      lock: transaction.LOCK.UPDATE
    });
    if (!factura) throw new _shared_utils_CustomError_js__WEBPACK_IMPORTED_MODULE_17__/* .NotFoundError */ .m_('Factura no encontrada', {
      id
    });
    await getUserEmpresa(factura.empresa_id, userId);
    if (!['borrador', 'pendiente_revision', 'rechazada'].includes(factura.estado)) {
      throw new _shared_utils_CustomError_js__WEBPACK_IMPORTED_MODULE_17__/* .ConflictError */ .fK('No se puede cancelar una factura en este estado');
    }
    const anterior = factura.estado;
    await factura.update({
      estado: 'cancelada',
      motivo_cancelacion: motivo,
      updated_at: new Date()
    }, {
      transaction
    });
    await escribirHistorialFactura(factura.id, anterior, 'cancelada', userId, motivo, transaction);
  });
  return getFactura(id, userId);
}
async function cerrarFacturacionOrden(ordenId, userId) {
  return _db_db_js__WEBPACK_IMPORTED_MODULE_1__/* ["default"] */ .A.transaction(async transaction => {
    const orden = await _models_ordenes_compra_js__WEBPACK_IMPORTED_MODULE_5__/* .OrdenCompra */ .r.findByPk(ordenId, {
      include: [{
        model: _models_solicitudes_compras_js__WEBPACK_IMPORTED_MODULE_6__/* .SolicitudCompra */ .P,
        as: 'solicitud',
        attributes: ['id', 'empresa_id']
      }],
      transaction,
      lock: transaction.LOCK.UPDATE
    });
    if (!orden) throw new _shared_utils_CustomError_js__WEBPACK_IMPORTED_MODULE_17__/* .NotFoundError */ .m_('Orden no encontrada', {
      id: ordenId
    });
    await getUserEmpresa(orden.solicitud.empresa_id, userId);
    if (orden.estado !== 'completada') {
      throw new _shared_utils_CustomError_js__WEBPACK_IMPORTED_MODULE_17__/* .ConflictError */ .fK('Solo se puede cerrar facturacion de ordenes completadas');
    }
    if (orden.facturacion_cerrada_en) {
      throw new _shared_utils_CustomError_js__WEBPACK_IMPORTED_MODULE_17__/* .ConflictError */ .fK('La facturacion de la orden ya fue cerrada');
    }
    const abiertas = await _models_facturas_proveedor_js__WEBPACK_IMPORTED_MODULE_2__/* .FacturaProveedor */ .R.count({
      where: {
        orden_compra_id: orden.id,
        estado: {
          [sequelize__WEBPACK_IMPORTED_MODULE_0__.Op.in]: ['borrador', 'pendiente_revision']
        }
      },
      transaction
    });
    if (abiertas > 0) {
      throw new _shared_utils_CustomError_js__WEBPACK_IMPORTED_MODULE_17__/* .ConflictError */ .fK('No se puede cerrar facturacion con facturas abiertas');
    }
    const [residuales] = await _db_db_js__WEBPACK_IMPORTED_MODULE_1__/* ["default"] */ .A.query(`SELECT presupuesto_id,
         SUM(CASE tipo
               WHEN 'comprometido' THEN monto
               WHEN 'comprometido_a_real' THEN -monto
               WHEN 'liberacion_compromiso' THEN -monto
               ELSE 0
             END) AS vivo
       FROM movimientos_presupuesto
       WHERE entidad = 'orden' AND entidad_id = :ordenId
       GROUP BY presupuesto_id
       HAVING vivo > 0`, {
      replacements: {
        ordenId: orden.id
      },
      transaction
    });
    for (const fila of residuales) {
      const monto = (0,_facturas_calc_js__WEBPACK_IMPORTED_MODULE_19__/* .round2 */ .X4)(fila.vivo);
      if (monto <= 0) continue;
      await (0,_presupuestos_service_js__WEBPACK_IMPORTED_MODULE_20__/* .registrarMovimiento */ .pG)({
        presupuesto_id: fila.presupuesto_id,
        tipo: 'liberacion_compromiso',
        entidad: 'orden',
        entidad_id: orden.id,
        orden_compra_id: orden.id,
        monto,
        usuario_id: userId,
        comentario: `Cierre facturacion OC ${orden.folio}`
      }, transaction);
    }
    await orden.update({
      facturacion_cerrada_en: new Date(),
      facturacion_cerrada_por: userId,
      updated_at: new Date()
    }, {
      transaction
    });
    return orden.toJSON();
  });
}
async function sendFactura(id, userId) {
  await _db_db_js__WEBPACK_IMPORTED_MODULE_1__/* ["default"] */ .A.transaction(async transaction => {
    const factura = await _models_facturas_proveedor_js__WEBPACK_IMPORTED_MODULE_2__/* .FacturaProveedor */ .R.findByPk(id, {
      transaction,
      lock: transaction.LOCK.UPDATE
    });
    if (!factura) throw new _shared_utils_CustomError_js__WEBPACK_IMPORTED_MODULE_17__/* .NotFoundError */ .m_('Factura no encontrada', {
      id
    });
    await getUserEmpresa(factura.empresa_id, userId);
    if (factura.estado !== 'borrador') {
      throw new _shared_utils_CustomError_js__WEBPACK_IMPORTED_MODULE_17__/* .ConflictError */ .fK('Solo se pueden enviar facturas en borrador');
    }
    if (Number(factura.total) <= 0) {
      throw new _shared_utils_CustomError_js__WEBPACK_IMPORTED_MODULE_17__/* .ValidationError */ .yI('La factura debe tener total > 0');
    }
    const conceptos = await _models_conceptos_factura_js__WEBPACK_IMPORTED_MODULE_3__/* .ConceptoFactura */ .C.findAll({
      where: {
        factura_id: factura.id
      },
      transaction
    });
    if (conceptos.length === 0) {
      throw new _shared_utils_CustomError_js__WEBPACK_IMPORTED_MODULE_17__/* .ValidationError */ .yI('La factura debe tener al menos un concepto');
    }
    const orden = await cargarOrdenConSolicitud(factura.orden_compra_id, transaction, false);
    if (orden.facturacion_cerrada_en) {
      throw new _shared_utils_CustomError_js__WEBPACK_IMPORTED_MODULE_17__/* .ConflictError */ .fK('La facturacion de la orden ya fue cerrada');
    }
    const [recibidos] = await _db_db_js__WEBPACK_IMPORTED_MODULE_1__/* ["default"] */ .A.query(`SELECT cr.concepto_orden_id, COALESCE(SUM(cr.cantidad_recibida), 0) AS recibido
       FROM conceptos_recepcion cr
       JOIN recepciones r ON r.id = cr.recepcion_id
       WHERE r.orden_compra_id = :ordenId
         AND r.estado <> 'rechazada'
         AND r.deleted_at IS NULL
       GROUP BY cr.concepto_orden_id`, {
      replacements: {
        ordenId: orden.id
      },
      transaction
    });
    const recibidoPorConcepto = new Map(recibidos.map(row => [Number(row.concepto_orden_id), Number(row.recibido)]));
    const [comprometidos] = await _db_db_js__WEBPACK_IMPORTED_MODULE_1__/* ["default"] */ .A.query(`SELECT cf.concepto_orden_id, COALESCE(SUM(cf.cantidad), 0) AS cantidad
       FROM conceptos_factura cf
       JOIN facturas_proveedor f ON f.id = cf.factura_id
       WHERE f.orden_compra_id = :ordenId
         AND f.estado IN ('aprobada', 'pendiente_revision')
         AND f.id <> :facturaId
       GROUP BY cf.concepto_orden_id`, {
      replacements: {
        ordenId: orden.id,
        facturaId: factura.id
      },
      transaction
    });
    const comprometidoPorConcepto = new Map(comprometidos.map(row => [Number(row.concepto_orden_id), Number(row.cantidad)]));
    const conceptosOrden = await _models_conceptos_orden_compra_js__WEBPACK_IMPORTED_MODULE_9__/* .ConceptoOrdenCompra */ .C.findAll({
      where: {
        orden_compra_id: orden.id
      },
      attributes: ['id', 'cantidad', 'descripcion'],
      transaction
    });
    const ordenadoPorConcepto = new Map(conceptosOrden.map(concepto => [concepto.id, Number(concepto.cantidad)]));
    const descripcionPorConcepto = new Map(conceptosOrden.map(concepto => [concepto.id, concepto.descripcion]));
    for (const concepto of conceptos) {
      const cantidad = Number(concepto.cantidad);
      const recibido = recibidoPorConcepto.get(concepto.concepto_orden_id) || 0;
      const ordenado = ordenadoPorConcepto.get(concepto.concepto_orden_id) || 0;
      const descripcion = descripcionPorConcepto.get(concepto.concepto_orden_id) || 'concepto';
      if (cantidad > recibido) {
        throw new _shared_utils_CustomError_js__WEBPACK_IMPORTED_MODULE_17__/* .ValidationError */ .yI(`La cantidad facturada (${cantidad}) excede la cantidad recibida (${recibido}) en "${descripcion}". Se recibió menos de lo ordenado (${ordenado}); ajusta la cantidad en Editar antes de enviar.`);
      }
      if (cantidad > ordenado) {
        throw new _shared_utils_CustomError_js__WEBPACK_IMPORTED_MODULE_17__/* .ValidationError */ .yI(`La cantidad facturada (${cantidad}) excede la cantidad ordenada (${ordenado}) en "${descripcion}".`);
      }
      const comprometido = comprometidoPorConcepto.get(concepto.concepto_orden_id) || 0;
      if ((0,_facturas_calc_js__WEBPACK_IMPORTED_MODULE_19__/* .round4 */ .XP)(comprometido + cantidad) > (0,_facturas_calc_js__WEBPACK_IMPORTED_MODULE_19__/* .round4 */ .XP)(recibido)) {
        throw new _shared_utils_CustomError_js__WEBPACK_IMPORTED_MODULE_17__/* .ValidationError */ .yI(`La cantidad facturada acumulada (${(0,_facturas_calc_js__WEBPACK_IMPORTED_MODULE_19__/* .round4 */ .XP)(comprometido + cantidad)}) excede la cantidad recibida (${recibido}) en "${descripcion}". Se recibió menos de lo ordenado (${ordenado}); ajusta la cantidad en Editar antes de enviar.`);
      }
    }
    await factura.update({
      estado: 'pendiente_revision',
      updated_at: new Date()
    }, {
      transaction
    });
    await escribirHistorialFactura(factura.id, 'borrador', 'pendiente_revision', userId, 'Factura enviada a revision', transaction);
  });
  return getFactura(id, userId);
}
__webpack_async_result__();
} catch(e) { __webpack_async_result__(e); } });

/***/ },

/***/ 7192
(__webpack_module__, __webpack_exports__, __webpack_require__) {

__webpack_require__.a(__webpack_module__, async (__webpack_handle_async_dependencies__, __webpack_async_result__) => { try {
/* harmony export */ __webpack_require__.d(__webpack_exports__, {
/* harmony export */   Q3: () => (/* binding */ eliminarDocumento),
/* harmony export */   YT: () => (/* binding */ subirDocumento),
/* harmony export */   e1: () => (/* binding */ obtenerDescarga)
/* harmony export */ });
/* harmony import */ var _models_ordenes_compra_js__WEBPACK_IMPORTED_MODULE_0__ = __webpack_require__(4146);
/* harmony import */ var _models_solicitudes_compras_js__WEBPACK_IMPORTED_MODULE_1__ = __webpack_require__(9259);
/* harmony import */ var _models_orden_documentos_js__WEBPACK_IMPORTED_MODULE_2__ = __webpack_require__(2811);
/* harmony import */ var _shared_utils_CustomError_js__WEBPACK_IMPORTED_MODULE_3__ = __webpack_require__(4835);
/* harmony import */ var _adjuntos_service_js__WEBPACK_IMPORTED_MODULE_4__ = __webpack_require__(8180);
var __webpack_async_dependencies__ = __webpack_handle_async_dependencies__([_models_ordenes_compra_js__WEBPACK_IMPORTED_MODULE_0__, _models_solicitudes_compras_js__WEBPACK_IMPORTED_MODULE_1__, _models_orden_documentos_js__WEBPACK_IMPORTED_MODULE_2__, _adjuntos_service_js__WEBPACK_IMPORTED_MODULE_4__]);
([_models_ordenes_compra_js__WEBPACK_IMPORTED_MODULE_0__, _models_solicitudes_compras_js__WEBPACK_IMPORTED_MODULE_1__, _models_orden_documentos_js__WEBPACK_IMPORTED_MODULE_2__, _adjuntos_service_js__WEBPACK_IMPORTED_MODULE_4__] = __webpack_async_dependencies__.then ? (await __webpack_async_dependencies__)() : __webpack_async_dependencies__);





const servicio = (0,_adjuntos_service_js__WEBPACK_IMPORTED_MODULE_4__/* .crearServicioAdjuntos */ .o)({
  ModeloDocumento: _models_orden_documentos_js__WEBPACK_IMPORTED_MODULE_2__/* .OrdenDocumento */ .n,
  fkCampo: 'orden_compra_id',
  carpeta: 'ordenes',
  estadosSubida: ['borrador', 'pendiente_aprobacion', 'generada', 'enviada', 'completada'],
  tiposPermitidos: ['pdf', 'xml', 'imagen'],
  cargar: async (transaction, id, lock) => {
    const orden = await _models_ordenes_compra_js__WEBPACK_IMPORTED_MODULE_0__/* .OrdenCompra */ .r.findByPk(id, {
      include: [{
        model: _models_solicitudes_compras_js__WEBPACK_IMPORTED_MODULE_1__/* .SolicitudCompra */ .P,
        as: 'solicitud',
        attributes: ['id', 'empresa_id']
      }],
      transaction,
      ...(lock ? {
        lock: transaction.LOCK.UPDATE
      } : {})
    });
    if (!orden) throw new _shared_utils_CustomError_js__WEBPACK_IMPORTED_MODULE_3__/* .NotFoundError */ .m_('Orden no encontrada', {
      id
    });
    return {
      entidad: orden,
      empresaId: orden.solicitud.empresa_id
    };
  }
});
const subirDocumento = (ordenId, archivo, userId) => servicio.subir(ordenId, archivo, userId);
const obtenerDescarga = (ordenId, documentoId, userId) => servicio.descargar(ordenId, documentoId, userId);
const eliminarDocumento = (ordenId, documentoId, userId) => servicio.eliminar(ordenId, documentoId, userId);
__webpack_async_result__();
} catch(e) { __webpack_async_result__(e); } });

/***/ },

/***/ 8028
(__webpack_module__, __webpack_exports__, __webpack_require__) {

__webpack_require__.a(__webpack_module__, async (__webpack_handle_async_dependencies__, __webpack_async_result__) => { try {
/* harmony export */ __webpack_require__.d(__webpack_exports__, {
/* harmony export */   Hm: () => (/* binding */ ordenesAprobadoresOpciones),
/* harmony export */   IM: () => (/* binding */ enviarOrdenProveedor),
/* harmony export */   K4: () => (/* binding */ asignarAprobaciones),
/* harmony export */   L3: () => (/* binding */ ordenesOpcionesSolicitudes),
/* harmony export */   Mg: () => (/* binding */ enviarAprobacion),
/* harmony export */   P2: () => (/* binding */ listOrdenes),
/* harmony export */   SQ: () => (/* binding */ cancelarOrden),
/* harmony export */   Wy: () => (/* binding */ completarOrden),
/* harmony export */   _Q: () => (/* binding */ createOrdenDesdeSolicitudDirecta),
/* harmony export */   aV: () => (/* binding */ deleteOrden),
/* harmony export */   gn: () => (/* binding */ enviarOrden),
/* harmony export */   h4: () => (/* binding */ getOrdenPdf),
/* harmony export */   iG: () => (/* binding */ updateOrden),
/* harmony export */   r5: () => (/* binding */ getOrden),
/* harmony export */   tf: () => (/* binding */ createOrden),
/* harmony export */   zo: () => (/* binding */ decidirAprobacion)
/* harmony export */ });
/* harmony import */ var sequelize__WEBPACK_IMPORTED_MODULE_0__ = __webpack_require__(8265);
/* harmony import */ var _db_db_js__WEBPACK_IMPORTED_MODULE_1__ = __webpack_require__(9815);
/* harmony import */ var _models_ordenes_compra_js__WEBPACK_IMPORTED_MODULE_2__ = __webpack_require__(4146);
/* harmony import */ var _models_orden_aprobaciones_js__WEBPACK_IMPORTED_MODULE_3__ = __webpack_require__(6670);
/* harmony import */ var _models_conceptos_orden_compra_js__WEBPACK_IMPORTED_MODULE_4__ = __webpack_require__(6137);
/* harmony import */ var _models_conceptos_orden_impuestos_js__WEBPACK_IMPORTED_MODULE_5__ = __webpack_require__(3090);
/* harmony import */ var _models_orden_documentos_js__WEBPACK_IMPORTED_MODULE_6__ = __webpack_require__(2811);
/* harmony import */ var _models_cotizaciones_js__WEBPACK_IMPORTED_MODULE_7__ = __webpack_require__(2396);
/* harmony import */ var _models_conceptos_cotizacion_js__WEBPACK_IMPORTED_MODULE_8__ = __webpack_require__(6483);
/* harmony import */ var _models_conceptos_cotizacion_impuestos_js__WEBPACK_IMPORTED_MODULE_9__ = __webpack_require__(6269);
/* harmony import */ var _models_solicitudes_compras_js__WEBPACK_IMPORTED_MODULE_10__ = __webpack_require__(9259);
/* harmony import */ var _models_conceptos_solicituds_js__WEBPACK_IMPORTED_MODULE_11__ = __webpack_require__(2757);
/* harmony import */ var _models_conceptos_solicitud_impuestos_js__WEBPACK_IMPORTED_MODULE_12__ = __webpack_require__(5896);
/* harmony import */ var _models_temporadas_js__WEBPACK_IMPORTED_MODULE_13__ = __webpack_require__(8499);
/* harmony import */ var _models_distribuciones_centro_costo_js__WEBPACK_IMPORTED_MODULE_14__ = __webpack_require__(3443);
/* harmony import */ var _models_presupuestos_centro_costo_js__WEBPACK_IMPORTED_MODULE_15__ = __webpack_require__(3356);
/* harmony import */ var _models_historial_estados_js__WEBPACK_IMPORTED_MODULE_16__ = __webpack_require__(9808);
/* harmony import */ var _models_proveedores_js__WEBPACK_IMPORTED_MODULE_17__ = __webpack_require__(247);
/* harmony import */ var _models_empresas_js__WEBPACK_IMPORTED_MODULE_18__ = __webpack_require__(2625);
/* harmony import */ var _models_roles_js__WEBPACK_IMPORTED_MODULE_19__ = __webpack_require__(7044);
/* harmony import */ var _models_permisos_js__WEBPACK_IMPORTED_MODULE_20__ = __webpack_require__(8309);
/* harmony import */ var _models_usuarios_js__WEBPACK_IMPORTED_MODULE_21__ = __webpack_require__(516);
/* harmony import */ var _presupuestos_service_js__WEBPACK_IMPORTED_MODULE_22__ = __webpack_require__(8896);
/* harmony import */ var _shared_utils_listQuery_js__WEBPACK_IMPORTED_MODULE_23__ = __webpack_require__(3632);
/* harmony import */ var _shared_utils_empresaAccess_js__WEBPACK_IMPORTED_MODULE_24__ = __webpack_require__(3657);
/* harmony import */ var _shared_utils_toConflict_js__WEBPACK_IMPORTED_MODULE_25__ = __webpack_require__(997);
/* harmony import */ var _shared_utils_CustomError_js__WEBPACK_IMPORTED_MODULE_26__ = __webpack_require__(4835);
/* harmony import */ var _shared_utils_logger_js__WEBPACK_IMPORTED_MODULE_27__ = __webpack_require__(3176);
/* harmony import */ var _emails_index_js__WEBPACK_IMPORTED_MODULE_28__ = __webpack_require__(1028);
/* harmony import */ var _emails_ordenCompraPdf_js__WEBPACK_IMPORTED_MODULE_29__ = __webpack_require__(7499);
/* harmony import */ var _models_condiciones_pago_js__WEBPACK_IMPORTED_MODULE_30__ = __webpack_require__(5155);
/* harmony import */ var _models_unidades_medidas_js__WEBPACK_IMPORTED_MODULE_31__ = __webpack_require__(4746);
/* harmony import */ var _models_facturas_proveedor_js__WEBPACK_IMPORTED_MODULE_32__ = __webpack_require__(5377);
var __webpack_async_dependencies__ = __webpack_handle_async_dependencies__([_db_db_js__WEBPACK_IMPORTED_MODULE_1__, _models_ordenes_compra_js__WEBPACK_IMPORTED_MODULE_2__, _models_orden_aprobaciones_js__WEBPACK_IMPORTED_MODULE_3__, _models_conceptos_orden_compra_js__WEBPACK_IMPORTED_MODULE_4__, _models_conceptos_orden_impuestos_js__WEBPACK_IMPORTED_MODULE_5__, _models_orden_documentos_js__WEBPACK_IMPORTED_MODULE_6__, _models_cotizaciones_js__WEBPACK_IMPORTED_MODULE_7__, _models_conceptos_cotizacion_js__WEBPACK_IMPORTED_MODULE_8__, _models_conceptos_cotizacion_impuestos_js__WEBPACK_IMPORTED_MODULE_9__, _models_solicitudes_compras_js__WEBPACK_IMPORTED_MODULE_10__, _models_conceptos_solicituds_js__WEBPACK_IMPORTED_MODULE_11__, _models_conceptos_solicitud_impuestos_js__WEBPACK_IMPORTED_MODULE_12__, _models_temporadas_js__WEBPACK_IMPORTED_MODULE_13__, _models_distribuciones_centro_costo_js__WEBPACK_IMPORTED_MODULE_14__, _models_presupuestos_centro_costo_js__WEBPACK_IMPORTED_MODULE_15__, _models_historial_estados_js__WEBPACK_IMPORTED_MODULE_16__, _models_proveedores_js__WEBPACK_IMPORTED_MODULE_17__, _models_empresas_js__WEBPACK_IMPORTED_MODULE_18__, _models_roles_js__WEBPACK_IMPORTED_MODULE_19__, _models_permisos_js__WEBPACK_IMPORTED_MODULE_20__, _models_usuarios_js__WEBPACK_IMPORTED_MODULE_21__, _presupuestos_service_js__WEBPACK_IMPORTED_MODULE_22__, _shared_utils_empresaAccess_js__WEBPACK_IMPORTED_MODULE_24__, _models_condiciones_pago_js__WEBPACK_IMPORTED_MODULE_30__, _models_unidades_medidas_js__WEBPACK_IMPORTED_MODULE_31__, _models_facturas_proveedor_js__WEBPACK_IMPORTED_MODULE_32__]);
([_db_db_js__WEBPACK_IMPORTED_MODULE_1__, _models_ordenes_compra_js__WEBPACK_IMPORTED_MODULE_2__, _models_orden_aprobaciones_js__WEBPACK_IMPORTED_MODULE_3__, _models_conceptos_orden_compra_js__WEBPACK_IMPORTED_MODULE_4__, _models_conceptos_orden_impuestos_js__WEBPACK_IMPORTED_MODULE_5__, _models_orden_documentos_js__WEBPACK_IMPORTED_MODULE_6__, _models_cotizaciones_js__WEBPACK_IMPORTED_MODULE_7__, _models_conceptos_cotizacion_js__WEBPACK_IMPORTED_MODULE_8__, _models_conceptos_cotizacion_impuestos_js__WEBPACK_IMPORTED_MODULE_9__, _models_solicitudes_compras_js__WEBPACK_IMPORTED_MODULE_10__, _models_conceptos_solicituds_js__WEBPACK_IMPORTED_MODULE_11__, _models_conceptos_solicitud_impuestos_js__WEBPACK_IMPORTED_MODULE_12__, _models_temporadas_js__WEBPACK_IMPORTED_MODULE_13__, _models_distribuciones_centro_costo_js__WEBPACK_IMPORTED_MODULE_14__, _models_presupuestos_centro_costo_js__WEBPACK_IMPORTED_MODULE_15__, _models_historial_estados_js__WEBPACK_IMPORTED_MODULE_16__, _models_proveedores_js__WEBPACK_IMPORTED_MODULE_17__, _models_empresas_js__WEBPACK_IMPORTED_MODULE_18__, _models_roles_js__WEBPACK_IMPORTED_MODULE_19__, _models_permisos_js__WEBPACK_IMPORTED_MODULE_20__, _models_usuarios_js__WEBPACK_IMPORTED_MODULE_21__, _presupuestos_service_js__WEBPACK_IMPORTED_MODULE_22__, _shared_utils_empresaAccess_js__WEBPACK_IMPORTED_MODULE_24__, _models_condiciones_pago_js__WEBPACK_IMPORTED_MODULE_30__, _models_unidades_medidas_js__WEBPACK_IMPORTED_MODULE_31__, _models_facturas_proveedor_js__WEBPACK_IMPORTED_MODULE_32__] = __webpack_async_dependencies__.then ? (await __webpack_async_dependencies__)() : __webpack_async_dependencies__);

































const round4 = value => Number(value.toFixed(4));
const ordenInclude = [{
  model: _models_solicitudes_compras_js__WEBPACK_IMPORTED_MODULE_10__/* .SolicitudCompra */ .P,
  as: 'solicitud',
  attributes: ['id', 'folio', 'estado', 'empresa_id', 'fecha_requerida', 'fecha_solicitud', 'temporada_id', 'metodo_pago', 'condicion_pago_id'],
  include: [{
    model: _models_temporadas_js__WEBPACK_IMPORTED_MODULE_13__/* .Temporada */ .S,
    as: 'temporada',
    attributes: ['id', 'temporada']
  }, {
    model: _models_condiciones_pago_js__WEBPACK_IMPORTED_MODULE_30__/* .CondicionPago */ .y,
    as: 'condicionPago',
    attributes: ['id', 'nombre']
  }]
}, {
  model: _models_proveedores_js__WEBPACK_IMPORTED_MODULE_17__/* .Proveedor */ .z,
  as: 'proveedor',
  attributes: ['id', 'razon_social', 'nombre_comercial', 'rfc', 'contacto', 'telefono', 'correo', 'direccion', 'ciudad', 'estado']
}, {
  model: _models_cotizaciones_js__WEBPACK_IMPORTED_MODULE_7__/* .Cotizacion */ .K,
  as: 'cotizacion',
  attributes: ['id', 'numero_cotizacion', 'moneda', 'tipo_cambio_mxn', 'fecha_vigencia'],
  include: [{
    model: _models_condiciones_pago_js__WEBPACK_IMPORTED_MODULE_30__/* .CondicionPago */ .y,
    as: 'condicionPago',
    attributes: ['id', 'nombre']
  }]
}, {
  model: _models_condiciones_pago_js__WEBPACK_IMPORTED_MODULE_30__/* .CondicionPago */ .y,
  as: 'condicionPago',
  attributes: ['id', 'nombre']
}, {
  model: _models_conceptos_orden_compra_js__WEBPACK_IMPORTED_MODULE_4__/* .ConceptoOrdenCompra */ .C,
  as: 'conceptos',
  include: [{
    model: _models_conceptos_orden_impuestos_js__WEBPACK_IMPORTED_MODULE_5__/* .ConceptoOrdenImpuesto */ .G,
    as: 'impuestosDetalle'
  }, {
    model: _models_unidades_medidas_js__WEBPACK_IMPORTED_MODULE_31__/* .UnidadMedida */ .Q,
    as: 'unidadMedida',
    attributes: ['id', 'codigo', 'nombre']
  }]
}, {
  model: _models_orden_aprobaciones_js__WEBPACK_IMPORTED_MODULE_3__/* .OrdenAprobacion */ .p,
  as: 'aprobaciones',
  attributes: ['id', 'nivel', 'aprobador_id', 'estado', 'fecha_decision', 'comentario'],
  include: [{
    model: _models_usuarios_js__WEBPACK_IMPORTED_MODULE_21__/* .Usuario */ .P,
    as: 'aprobador',
    attributes: ['id', 'nombre_completo']
  }]
}];
const estatusFacturaDeOrden = facturas => {
  if (!facturas?.length) return 'pendiente';
  if (facturas.some(f => f.estado === 'aprobada')) return 'facturada';
  if (facturas.some(f => f.estado === 'pendiente_revision')) return 'en_revision';
  if (facturas.some(f => ['borrador', 'rechazada'].includes(f.estado))) return 'registrada';
  return 'pendiente';
};
const adjuntarEstatusFactura = async ordenesJson => {
  const ids = (ordenesJson || []).map(o => o.id);
  if (!ids.length) return ordenesJson;
  const facturas = await _models_facturas_proveedor_js__WEBPACK_IMPORTED_MODULE_32__/* .FacturaProveedor */ .R.findAll({
    where: {
      orden_compra_id: {
        [sequelize__WEBPACK_IMPORTED_MODULE_0__.Op.in]: ids
      }
    },
    attributes: ['orden_compra_id', 'estado']
  });
  const porOrden = new Map();
  for (const f of facturas) {
    porOrden.set(f.orden_compra_id, [...(porOrden.get(f.orden_compra_id) || []), f]);
  }
  return ordenesJson.map(o => ({
    ...o,
    factura_estatus: estatusFacturaDeOrden(porOrden.get(o.id))
  }));
};
const nextFolioOrden = async transaction => {
  const year = new Date().getFullYear();
  // SQL crudo a propósito: incluye filas soft-deleted para no reusar folios
  const [rows] = await _db_db_js__WEBPACK_IMPORTED_MODULE_1__/* ["default"] */ .A.query('SELECT folio FROM ordenes_compra WHERE folio LIKE :pat', {
    replacements: {
      pat: `OC-${year}-%`
    },
    transaction
  });
  const max = rows.reduce((acc, row) => {
    const n = Number(String(row.folio).split('-')[2]);
    return Number.isInteger(n) && n > acc ? n : acc;
  }, 0);
  return `OC-${year}-${String(max + 1).padStart(4, '0')}`;
};
const documentosIncludeOrden = [{
  model: _models_orden_documentos_js__WEBPACK_IMPORTED_MODULE_6__/* .OrdenDocumento */ .n,
  as: 'documentos',
  attributes: ['id', 'tipo', 'nombre_original', 'mime', 'tamano_bytes', 'created_at', 'created_by'],
  include: [{
    model: _models_usuarios_js__WEBPACK_IMPORTED_MODULE_21__/* .Usuario */ .P,
    as: 'creadoPor',
    attributes: ['id', 'usuario', 'nombre_completo']
  }]
}];
async function getOrden(id, userId, transaction) {
  const orden = await _models_ordenes_compra_js__WEBPACK_IMPORTED_MODULE_2__/* .OrdenCompra */ .r.findByPk(id, {
    include: [...ordenInclude, ...documentosIncludeOrden],
    transaction
  });
  if (!orden) throw new _shared_utils_CustomError_js__WEBPACK_IMPORTED_MODULE_26__/* .NotFoundError */ .m_('Orden no encontrada', {
    id
  });
  await (0,_shared_utils_empresaAccess_js__WEBPACK_IMPORTED_MODULE_24__/* .assertEmpresaAsignada */ .Ky)(orden.solicitud.empresa_id, userId);
  // Historial de la orden + de sus decisiones de aprobación (spec: detalle con historial)
  const aprobIds = (orden.aprobaciones || []).map(a => a.id);
  const whereHistorial = aprobIds.length ? {
    [sequelize__WEBPACK_IMPORTED_MODULE_0__.Op.or]: [{
      entidad: 'orden_compra',
      entidad_id: id
    }, {
      entidad: 'orden_aprobacion',
      entidad_id: aprobIds
    }]
  } : {
    entidad: 'orden_compra',
    entidad_id: id
  };
  const historial = await _models_historial_estados_js__WEBPACK_IMPORTED_MODULE_16__/* .HistorialEstado */ .c.findAll({
    where: whereHistorial,
    order: [['fecha', 'DESC'], ['id', 'DESC']],
    transaction
  });
  const [conEstatus] = await adjuntarEstatusFactura([orden.toJSON()]);
  return {
    ...conEstatus,
    historial
  };
}

// Copia una linea de cotizacion a orden: catalogo/precio inmutables del servidor,
// cantidades editables <= cotizada, impuestos prorrateados (paridad trg_concepto_orden_catalogo)
const buildConceptosOrden = async (items, cotizacion, ordenId, transaction) => {
  let subtotal = 0;
  let impuestosTotal = 0;
  let retencionesTotal = 0;
  for (const item of items) {
    const cc = await _models_conceptos_cotizacion_js__WEBPACK_IMPORTED_MODULE_8__/* .ConceptoCotizacion */ .p.findOne({
      where: {
        id: item.concepto_cotizacion_id,
        cotizacion_id: cotizacion.id
      },
      transaction
    });
    if (!cc) {
      throw new _shared_utils_CustomError_js__WEBPACK_IMPORTED_MODULE_26__/* .ValidationError */ .yI('El renglon no pertenece a la cotizacion seleccionada');
    }
    if (!(Number(item.cantidad) > 0 && Number(item.cantidad) <= Number(cc.cantidad))) {
      throw new _shared_utils_CustomError_js__WEBPACK_IMPORTED_MODULE_26__/* .ValidationError */ .yI('La cantidad no puede exceder la cantidad cotizada');
    }

    // Redondeo half-up a4 dec exacto (paridad ROUND de MySQL): el producto se
    // computa en enteros (cant2dec × precio4dec = unidades de1e-6) y se redondea
    // con +50/100 → enteros de1e-4. Evita el caso half-case0.25×1.0002=0.25005
    // donde ROUND(MySQL)=0.2501 pero toFixed(JS)=0.2500 → CHECK violation →500.
    const cantInt = BigInt(Math.round(Number(item.cantidad) * 100));
    const precioInt = BigInt(Math.round(Number(cc.precio_unitario) * 10000));
    const base4 = (cantInt * precioInt + 50n) / 100n;
    const base = Number(base4) / 10000;
    const ratio = Number(item.cantidad) / Number(cc.cantidad);
    const ccImpuestos = await _models_conceptos_cotizacion_impuestos_js__WEBPACK_IMPORTED_MODULE_9__/* .ConceptoCotizacionImpuesto */ .l.findAll({
      where: {
        concepto_cotizacion_id: cc.id
      },
      transaction
    });
    let impuestosSum = 0;
    let retencionesSum = 0;
    const detalle = [];
    for (const imp of ccImpuestos) {
      const baseProrrateada = round4(Number(imp.base) * ratio);
      let importe = 0;
      if (imp.tipo_factor === 'tasa') {
        importe = round4(baseProrrateada * Number(imp.tasa_cuota) / 100);
      } else if (imp.tipo_factor === 'cuota') {
        importe = round4(baseProrrateada * Number(imp.tasa_cuota));
      }
      if (imp.tipo_impuesto === 'retencion') {
        retencionesSum += importe;
      } else {
        impuestosSum += importe;
      }
      detalle.push({
        concepto_cotizacion_impuesto_id: imp.id,
        codigo_impuesto: imp.codigo_impuesto,
        tipo_impuesto: imp.tipo_impuesto,
        tipo_factor: imp.tipo_factor,
        tasa_cuota: imp.tasa_cuota,
        base: baseProrrateada,
        importe
      });
    }
    impuestosSum = round4(impuestosSum);
    retencionesSum = round4(retencionesSum);
    const total4 = base4 + BigInt(Math.round(impuestosSum * 10000)) - BigInt(Math.round(retencionesSum * 10000));
    const total = Number(total4) / 10000;
    const conceptoOrden = await _models_conceptos_orden_compra_js__WEBPACK_IMPORTED_MODULE_4__/* .ConceptoOrdenCompra */ .C.create({
      orden_compra_id: ordenId,
      cotizacion_id: cotizacion.id,
      concepto_cotizacion_id: cc.id,
      descripcion: cc.descripcion,
      tipo_concepto: cc.tipo_concepto,
      producto_id: cc.producto_id,
      servicio_id: cc.servicio_id,
      cantidad: item.cantidad,
      unidad_medida_id: cc.unidad_medida_id,
      precio_unitario: cc.precio_unitario,
      impuestos: impuestosSum,
      retenciones: retencionesSum,
      total
    }, {
      transaction
    });
    for (const fila of detalle) {
      await _models_conceptos_orden_impuestos_js__WEBPACK_IMPORTED_MODULE_5__/* .ConceptoOrdenImpuesto */ .G.create({
        ...fila,
        concepto_orden_id: conceptoOrden.id
      }, {
        transaction
      });
    }
    subtotal += base;
    impuestosTotal += impuestosSum;
    retencionesTotal += retencionesSum;
  }
  return {
    subtotal: round4(subtotal),
    impuestos: round4(impuestosTotal),
    retenciones: round4(retencionesTotal),
    total: round4(round4(subtotal) + round4(impuestosTotal) - round4(retencionesTotal))
  };
};
async function createOrden(data, userId) {
  for (let attempt = 0; attempt < 2; attempt += 1) {
    try {
      return await _db_db_js__WEBPACK_IMPORTED_MODULE_1__/* ["default"] */ .A.transaction(async transaction => {
        // Orden de locks global solicitud→quote→(lecturas): evita deadlock con
        // decidirAprobacion/seleccionar (review: lock-order inversion →1213 →500)
        const quoteInicial = await _models_cotizaciones_js__WEBPACK_IMPORTED_MODULE_7__/* .Cotizacion */ .K.findByPk(data.cotizacion_id, {
          attributes: ['id', 'solicitud_id'],
          transaction
        });
        if (!quoteInicial) {
          throw new _shared_utils_CustomError_js__WEBPACK_IMPORTED_MODULE_26__/* .NotFoundError */ .m_('Cotización no encontrada', {
            id: data.cotizacion_id
          });
        }
        const solicitud = await _models_solicitudes_compras_js__WEBPACK_IMPORTED_MODULE_10__/* .SolicitudCompra */ .P.findByPk(quoteInicial.solicitud_id, {
          transaction,
          lock: transaction.LOCK.UPDATE
        });
        if (!solicitud) {
          throw new _shared_utils_CustomError_js__WEBPACK_IMPORTED_MODULE_26__/* .NotFoundError */ .m_('Solicitud no encontrada', {
            id: quoteInicial.solicitud_id
          });
        }
        const cotizacion = await _models_cotizaciones_js__WEBPACK_IMPORTED_MODULE_7__/* .Cotizacion */ .K.findByPk(data.cotizacion_id, {
          include: [{
            model: _models_solicitudes_compras_js__WEBPACK_IMPORTED_MODULE_10__/* .SolicitudCompra */ .P,
            as: 'solicitud'
          }],
          transaction,
          lock: transaction.LOCK.UPDATE
        });
        if (!cotizacion || cotizacion.solicitud_id !== solicitud.id) {
          throw new _shared_utils_CustomError_js__WEBPACK_IMPORTED_MODULE_26__/* .NotFoundError */ .m_('Cotización no encontrada', {
            id: data.cotizacion_id
          });
        }
        await (0,_shared_utils_empresaAccess_js__WEBPACK_IMPORTED_MODULE_24__/* .assertEmpresaAsignada */ .Ky)(cotizacion.solicitud.empresa_id, userId);
        if (cotizacion.estado !== 'seleccionada') {
          throw new _shared_utils_CustomError_js__WEBPACK_IMPORTED_MODULE_26__/* .ValidationError */ .yI('La orden debe usar la cotizacion seleccionada de una solicitud validada');
        }
        if (cotizacion.solicitud.estado !== 'proveedor_seleccionado') {
          throw new _shared_utils_CustomError_js__WEBPACK_IMPORTED_MODULE_26__/* .ConflictError */ .fK('La solicitud ya no esta disponible para generar una orden');
        }
        if (cotizacion.fecha_vigencia && cotizacion.fecha_vigencia < data.fecha_orden) {
          throw new _shared_utils_CustomError_js__WEBPACK_IMPORTED_MODULE_26__/* .ValidationError */ .yI('La cotizacion esta vencida para la fecha de la orden');
        }

        // Sin FOR UPDATE: el lock de solicitud serializa creates concurrentes;
        // uq_orden_cotizacion_activa es el backstop
        const ordenActiva = await _models_ordenes_compra_js__WEBPACK_IMPORTED_MODULE_2__/* .OrdenCompra */ .r.findOne({
          where: {
            solicitud_id: cotizacion.solicitud_id,
            estado: {
              [sequelize__WEBPACK_IMPORTED_MODULE_0__.Op.notIn]: ['cancelada', 'rechazada']
            }
          },
          transaction
        });
        if (ordenActiva) {
          throw new _shared_utils_CustomError_js__WEBPACK_IMPORTED_MODULE_26__/* .ConflictError */ .fK('La solicitud ya tiene una orden de compra activa');
        }
        const folio = await nextFolioOrden(transaction);
        const orden = await _models_ordenes_compra_js__WEBPACK_IMPORTED_MODULE_2__/* .OrdenCompra */ .r.create({
          folio,
          solicitud_id: cotizacion.solicitud_id,
          proveedor_id: cotizacion.proveedor_id,
          cotizacion_id: cotizacion.id,
          fecha_orden: data.fecha_orden,
          subtotal: 0,
          impuestos: 0,
          retenciones: 0,
          total: 0,
          moneda: cotizacion.moneda,
          tipo_cambio_mxn: cotizacion.tipo_cambio_mxn,
          condicion_pago_id: cotizacion.condicion_pago_id,
          fecha_entrega: data.fecha_entrega ?? null,
          estado: 'borrador',
          elaborado_por: userId
        }, {
          transaction
        });
        const totales = await buildConceptosOrden(data.conceptos, cotizacion, orden.id, transaction);
        Object.assign(orden, totales);
        orden.updated_at = new Date();
        await orden.save({
          transaction
        });
        await writeHistorialOrden('orden_compra', orden.id, null, 'borrador', userId, 'Orden creada', transaction);
        // Sin asignación manual: quien crea la orden es su aprobador (nivel 1)
        await _models_orden_aprobaciones_js__WEBPACK_IMPORTED_MODULE_3__/* .OrdenAprobacion */ .p.create({
          orden_compra_id: orden.id,
          aprobador_id: userId,
          nivel: 1,
          estado: 'pendiente'
        }, {
          transaction
        });
        return getOrden(orden.id, userId, transaction);
      });
    } catch (error) {
      // Reintentar en transacción nueva: con REPEATABLE-READ la consulta MAX+1
      // conserva snapshot viejo; repetir dentro de la misma tx reutiliza el folio.
      if (error?.name === 'SequelizeUniqueConstraintError' && attempt === 0) continue;
      throw (0,_shared_utils_toConflict_js__WEBPACK_IMPORTED_MODULE_25__/* .toConflict */ .w)(error, 'No se pudo generar el folio, intente de nuevo');
    }
  }
  throw new _shared_utils_CustomError_js__WEBPACK_IMPORTED_MODULE_26__/* .ConflictError */ .fK('No se pudo generar el folio, intente de nuevo');
}
async function createOrdenDesdeSolicitudDirecta(data, userId) {
  const cotizacionInterna = await _db_db_js__WEBPACK_IMPORTED_MODULE_1__/* ["default"] */ .A.transaction(async transaction => {
    const solicitud = await _models_solicitudes_compras_js__WEBPACK_IMPORTED_MODULE_10__/* .SolicitudCompra */ .P.findByPk(data.solicitud_id, {
      include: [{
        model: _models_conceptos_solicituds_js__WEBPACK_IMPORTED_MODULE_11__/* .ConceptoSolicitud */ .i,
        as: 'conceptos'
      }],
      transaction,
      lock: transaction.LOCK.UPDATE
    });
    if (!solicitud) throw new _shared_utils_CustomError_js__WEBPACK_IMPORTED_MODULE_26__/* .NotFoundError */ .m_('Solicitud no encontrada', {
      id: data.solicitud_id
    });
    await (0,_shared_utils_empresaAccess_js__WEBPACK_IMPORTED_MODULE_24__/* .assertEmpresaAsignada */ .Ky)(solicitud.empresa_id, userId);
    if (solicitud.requiere_cotizacion) {
      throw new _shared_utils_CustomError_js__WEBPACK_IMPORTED_MODULE_26__/* .ValidationError */ .yI('La solicitud requiere cotización; no aplica orden directa');
    }
    if (!['aprobada', 'proveedor_seleccionado'].includes(solicitud.estado)) {
      throw new _shared_utils_CustomError_js__WEBPACK_IMPORTED_MODULE_26__/* .ConflictError */ .fK('La solicitud debe estar aprobada para generar orden directa');
    }
    if (solicitud.proveedor_id == null) {
      throw new _shared_utils_CustomError_js__WEBPACK_IMPORTED_MODULE_26__/* .ValidationError */ .yI('proveedor_id es requerido en solicitud directa');
    }
    const ordenActiva = await _models_ordenes_compra_js__WEBPACK_IMPORTED_MODULE_2__/* .OrdenCompra */ .r.findOne({
      where: {
        solicitud_id: solicitud.id,
        estado: {
          [sequelize__WEBPACK_IMPORTED_MODULE_0__.Op.notIn]: ['cancelada', 'rechazada']
        }
      },
      transaction
    });
    if (ordenActiva) {
      throw new _shared_utils_CustomError_js__WEBPACK_IMPORTED_MODULE_26__/* .ConflictError */ .fK('La solicitud ya tiene una orden de compra activa');
    }
    const conceptos = solicitud.conceptos || [];
    if (!conceptos.length) {
      throw new _shared_utils_CustomError_js__WEBPACK_IMPORTED_MODULE_26__/* .ValidationError */ .yI('La solicitud debe contener al menos un concepto');
    }
    if (conceptos.some(c => c.precio_estimado == null || Number(c.precio_estimado) <= 0)) {
      throw new _shared_utils_CustomError_js__WEBPACK_IMPORTED_MODULE_26__/* .ValidationError */ .yI('Todos los conceptos directos requieren precio mayor a 0');
    }
    const numeroCotizacion = `DIRECTA-${solicitud.folio}`;
    let cotizacion = await _models_cotizaciones_js__WEBPACK_IMPORTED_MODULE_7__/* .Cotizacion */ .K.findOne({
      where: {
        solicitud_id: solicitud.id,
        numero_cotizacion: numeroCotizacion
      },
      transaction
    });
    if (!cotizacion) {
      const subtotal = round4(conceptos.reduce((acc, c) => acc + Number(c.cantidad) * Number(c.precio_estimado), 0));
      cotizacion = await _models_cotizaciones_js__WEBPACK_IMPORTED_MODULE_7__/* .Cotizacion */ .K.create({
        solicitud_id: solicitud.id,
        proveedor_id: solicitud.proveedor_id,
        numero_cotizacion: numeroCotizacion,
        fecha_cotizacion: data.fecha_orden,
        fecha_vigencia: null,
        dias_entrega: null,
        condicion_pago_id: solicitud.condicion_pago_id ?? null,
        moneda: solicitud.moneda || conceptos[0].moneda_estimacion || 'MXN',
        tipo_cambio_mxn: solicitud.tipo_cambio_mxn || conceptos[0].tipo_cambio_mxn_estimado || 1,
        subtotal,
        impuestos: 0,
        retenciones: 0,
        total: subtotal,
        estado: 'seleccionada'
      }, {
        transaction
      });
      const conceptosCotizacionCreados = await _models_conceptos_cotizacion_js__WEBPACK_IMPORTED_MODULE_8__/* .ConceptoCotizacion */ .p.bulkCreate(conceptos.map(c => ({
        cotizacion_id: cotizacion.id,
        concepto_solicitud_id: c.id,
        tipo_concepto: c.tipo_concepto,
        producto_id: c.producto_id ?? null,
        servicio_id: c.servicio_id ?? null,
        unidad_medida_id: c.unidad_medida_id ?? null,
        descripcion: c.descripcion,
        cantidad: c.cantidad,
        precio_unitario: c.precio_estimado,
        impuestos: 0,
        retenciones: 0,
        total: round4(Number(c.cantidad) * Number(c.precio_estimado))
      })), {
        transaction
      });
      const impuestosSolicitud = await _models_conceptos_solicitud_impuestos_js__WEBPACK_IMPORTED_MODULE_12__/* .ConceptoSolicitudImpuesto */ .W.findAll({
        where: {
          concepto_solicitud_id: conceptos.map(c => c.id)
        },
        transaction
      });
      if (impuestosSolicitud.length) {
        const cotPorSolicitud = new Map(conceptosCotizacionCreados.map(cc => [cc.concepto_solicitud_id, cc]));
        await _models_conceptos_cotizacion_impuestos_js__WEBPACK_IMPORTED_MODULE_9__/* .ConceptoCotizacionImpuesto */ .l.bulkCreate(impuestosSolicitud.map(imp => {
          const cc = cotPorSolicitud.get(imp.concepto_solicitud_id);
          const base = round4(Number(cc.cantidad) * Number(cc.precio_unitario));
          let importe = 0;
          if (imp.tipo_factor === 'tasa') {
            importe = round4(base * Number(imp.tasa_cuota || 0) / 100);
          } else if (imp.tipo_factor === 'cuota') {
            importe = round4(base * Number(imp.tasa_cuota || 0));
          }
          return {
            concepto_cotizacion_id: cc.id,
            codigo_impuesto: imp.codigo_impuesto,
            tipo_impuesto: imp.tipo_impuesto,
            tipo_factor: imp.tipo_factor,
            tasa_cuota: imp.tasa_cuota,
            base,
            importe
          };
        }), {
          transaction
        });
      }
      await writeHistorialOrden('cotizacion', cotizacion.id, null, 'seleccionada', userId, 'Cotización interna de solicitud directa', transaction);
    }
    if (solicitud.estado === 'aprobada') {
      const anterior = solicitud.estado;
      solicitud.estado = 'proveedor_seleccionado';
      await solicitud.save({
        transaction
      });
      await writeHistorialOrden('solicitud', solicitud.id, anterior, 'proveedor_seleccionado', userId, 'Solicitud directa lista para orden', transaction);
    }
    return cotizacion;
  });
  const conceptosCotizacion = await _models_conceptos_cotizacion_js__WEBPACK_IMPORTED_MODULE_8__/* .ConceptoCotizacion */ .p.findAll({
    where: {
      cotizacion_id: cotizacionInterna.id
    },
    attributes: ['id', 'concepto_solicitud_id', 'cantidad']
  });
  const cantidadPorSolicitud = new Map((data.conceptos || []).map(c => [Number(c.concepto_solicitud_id), Number(c.cantidad)]));
  return createOrden({
    cotizacion_id: cotizacionInterna.id,
    fecha_orden: data.fecha_orden,
    fecha_entrega: data.fecha_entrega ?? null,
    conceptos: conceptosCotizacion.map(c => ({
      concepto_cotizacion_id: c.id,
      cantidad: cantidadPorSolicitud.get(Number(c.concepto_solicitud_id)) ?? Number(c.cantidad)
    }))
  }, userId);
}
async function listOrdenes(query, userId) {
  const scope = await (0,_shared_utils_empresaAccess_js__WEBPACK_IMPORTED_MODULE_24__/* .empresaScope */ .cR)(userId, query.empresa_id);
  const {
    page,
    limit,
    offset,
    where,
    order
  } = (0,_shared_utils_listQuery_js__WEBPACK_IMPORTED_MODULE_23__/* .parseListQuery */ .A)(query, {
    allowedFilters: ['estado'],
    allowedSorts: ['id', 'fecha_orden', 'folio'],
    defaultSort: [['id', 'DESC']]
  });
  if (scope.vacio) return {
    rows: [],
    count: 0,
    page,
    limit
  };
  const solicitudes = await _models_solicitudes_compras_js__WEBPACK_IMPORTED_MODULE_10__/* .SolicitudCompra */ .P.findAll({
    attributes: ['id'],
    where: {
      empresa_id: scope.ids
    }
  });
  const solicitudIds = solicitudes.map(s => s.id);
  if (!solicitudIds.length) return {
    rows: [],
    count: 0,
    page,
    limit
  };
  where.solicitud_id = solicitudIds;
  if (query.search) {
    const term = `%${query.search}%`;
    // Sin $solicitud.folio$: el count con limit rompe el alias del join (Sequelize)
    const foliosMatch = await _models_solicitudes_compras_js__WEBPACK_IMPORTED_MODULE_10__/* .SolicitudCompra */ .P.findAll({
      attributes: ['id'],
      where: {
        folio: {
          [sequelize__WEBPACK_IMPORTED_MODULE_0__.Op.like]: term
        }
      }
    });
    where[sequelize__WEBPACK_IMPORTED_MODULE_0__.Op.or] = [{
      folio: {
        [sequelize__WEBPACK_IMPORTED_MODULE_0__.Op.like]: term
      }
    }, {
      solicitud_id: foliosMatch.map(s => s.id)
    }];
  }
  const {
    rows,
    count
  } = await _models_ordenes_compra_js__WEBPACK_IMPORTED_MODULE_2__/* .OrdenCompra */ .r.findAndCountAll({
    where,
    order,
    limit,
    offset,
    include: ordenInclude
  });
  return {
    rows: await adjuntarEstatusFactura((rows || []).map(r => r.toJSON())),
    count,
    page,
    limit
  };
}
async function updateOrden(id, data, userId) {
  return _db_db_js__WEBPACK_IMPORTED_MODULE_1__/* ["default"] */ .A.transaction(async transaction => {
    const orden = await _models_ordenes_compra_js__WEBPACK_IMPORTED_MODULE_2__/* .OrdenCompra */ .r.findByPk(id, {
      include: ordenInclude,
      transaction,
      lock: transaction.LOCK.UPDATE
    });
    if (!orden) throw new _shared_utils_CustomError_js__WEBPACK_IMPORTED_MODULE_26__/* .NotFoundError */ .m_('Orden no encontrada', {
      id
    });
    await (0,_shared_utils_empresaAccess_js__WEBPACK_IMPORTED_MODULE_24__/* .assertEmpresaAsignada */ .Ky)(orden.solicitud.empresa_id, userId);
    if (orden.estado !== 'borrador') {
      throw new _shared_utils_CustomError_js__WEBPACK_IMPORTED_MODULE_26__/* .ConflictError */ .fK('Solo se puede editar una orden en borrador');
    }
    if (data.fecha_orden !== undefined) orden.fecha_orden = data.fecha_orden;
    if (data.fecha_entrega !== undefined) orden.fecha_entrega = data.fecha_entrega;
    if (data.conceptos) {
      const conceptosPrevios = await _models_conceptos_orden_compra_js__WEBPACK_IMPORTED_MODULE_4__/* .ConceptoOrdenCompra */ .C.findAll({
        where: {
          orden_compra_id: orden.id
        },
        attributes: ['id'],
        transaction
      });
      const previosIds = conceptosPrevios.map(c => c.id);
      if (previosIds.length) {
        await _models_conceptos_orden_impuestos_js__WEBPACK_IMPORTED_MODULE_5__/* .ConceptoOrdenImpuesto */ .G.destroy({
          where: {
            concepto_orden_id: previosIds
          },
          transaction
        });
        await _models_conceptos_orden_compra_js__WEBPACK_IMPORTED_MODULE_4__/* .ConceptoOrdenCompra */ .C.destroy({
          where: {
            id: previosIds
          },
          force: true,
          transaction
        });
      }
      const cotizacion = await _models_cotizaciones_js__WEBPACK_IMPORTED_MODULE_7__/* .Cotizacion */ .K.findByPk(orden.cotizacion_id, {
        transaction
      });
      const totales = await buildConceptosOrden(data.conceptos, cotizacion, orden.id, transaction);
      Object.assign(orden, totales);
    }
    orden.updated_at = new Date();
    await orden.save({
      transaction
    });
    return getOrden(orden.id, userId, transaction);
  });
}
async function deleteOrden(id, userId) {
  return _db_db_js__WEBPACK_IMPORTED_MODULE_1__/* ["default"] */ .A.transaction(async transaction => {
    const orden = await _models_ordenes_compra_js__WEBPACK_IMPORTED_MODULE_2__/* .OrdenCompra */ .r.findByPk(id, {
      include: ordenInclude,
      transaction,
      lock: transaction.LOCK.UPDATE
    });
    if (!orden) throw new _shared_utils_CustomError_js__WEBPACK_IMPORTED_MODULE_26__/* .NotFoundError */ .m_('Orden no encontrada', {
      id
    });
    await (0,_shared_utils_empresaAccess_js__WEBPACK_IMPORTED_MODULE_24__/* .assertEmpresaAsignada */ .Ky)(orden.solicitud.empresa_id, userId);
    if (orden.estado !== 'borrador') {
      throw new _shared_utils_CustomError_js__WEBPACK_IMPORTED_MODULE_26__/* .ConflictError */ .fK('Solo se puede eliminar una orden en borrador');
    }
    const conceptos = await _models_conceptos_orden_compra_js__WEBPACK_IMPORTED_MODULE_4__/* .ConceptoOrdenCompra */ .C.findAll({
      where: {
        orden_compra_id: orden.id
      },
      attributes: ['id'],
      transaction
    });
    const conceptoIds = conceptos.map(c => c.id);
    if (conceptoIds.length) {
      await _models_conceptos_orden_impuestos_js__WEBPACK_IMPORTED_MODULE_5__/* .ConceptoOrdenImpuesto */ .G.destroy({
        where: {
          concepto_orden_id: conceptoIds
        },
        transaction
      });
      await _models_conceptos_orden_compra_js__WEBPACK_IMPORTED_MODULE_4__/* .ConceptoOrdenCompra */ .C.destroy({
        where: {
          id: conceptoIds
        },
        force: true,
        transaction
      });
    }
    await orden.destroy({
      transaction
    });
    return orden;
  });
}

// ============ Aprobaciones multi-nivel + transiciones + compromiso ============

const writeHistorialOrden = (entidad, entidadId, anterior, nuevo, userId, comentario, transaction) => _models_historial_estados_js__WEBPACK_IMPORTED_MODULE_16__/* .HistorialEstado */ .c.create({
  entidad,
  entidad_id: entidadId,
  estado_anterior: anterior,
  estado_nuevo: nuevo,
  usuario_id: userId,
  comentario: comentario ?? null
}, {
  transaction
});

// Paridad schema: lookup presupuesto mensual -> anual (mes=0), activo, empresa
const findPresupuestoDestino = async (solicitud, centroCostoId, transaction) => {
  const fecha = solicitud.fecha_requerida || solicitud.fecha_solicitud;
  const anio = Number(String(fecha).slice(0, 4));
  const mes = Number(String(fecha).slice(5, 7));
  const mensual = await _models_presupuestos_centro_costo_js__WEBPACK_IMPORTED_MODULE_15__/* .PresupuestoCentroCosto */ .d.findOne({
    where: {
      empresa_id: solicitud.empresa_id,
      centro_costo_id: centroCostoId,
      anio,
      mes,
      activo: true
    },
    transaction
  });
  if (mensual) return mensual;
  return _models_presupuestos_centro_costo_js__WEBPACK_IMPORTED_MODULE_15__/* .PresupuestoCentroCosto */ .d.findOne({
    where: {
      empresa_id: solicitud.empresa_id,
      centro_costo_id: centroCostoId,
      anio,
      mes: 0,
      activo: true
    },
    transaction
  });
};

// Paridad trg_ordenes_presupuesto_au: libera reserva viva + compromete por distribución
const compromisoPresupuestal = async (orden, userId, transaction) => {
  const [reservas] = await _db_db_js__WEBPACK_IMPORTED_MODULE_1__/* ["default"] */ .A.query(`SELECT presupuesto_id,
       SUM(CASE WHEN tipo = 'reservado' THEN monto
                WHEN tipo = 'liberacion_reserva' THEN -monto ELSE 0 END) AS vivo
     FROM movimientos_presupuesto
     WHERE entidad = 'solicitud' AND entidad_id = :solicitudId
     GROUP BY presupuesto_id
     HAVING vivo > 0`, {
    replacements: {
      solicitudId: orden.solicitud_id
    },
    transaction
  });
  for (const fila of reservas) {
    await (0,_presupuestos_service_js__WEBPACK_IMPORTED_MODULE_22__/* .registrarMovimiento */ .pG)({
      presupuesto_id: fila.presupuesto_id,
      tipo: 'liberacion_reserva',
      entidad: 'solicitud',
      entidad_id: orden.solicitud_id,
      monto: Number(fila.vivo),
      usuario_id: userId,
      comentario: 'Liberacion de reserva al generar la orden'
    }, transaction);
  }
  const conceptosOrden = await _models_conceptos_orden_compra_js__WEBPACK_IMPORTED_MODULE_4__/* .ConceptoOrdenCompra */ .C.findAll({
    where: {
      orden_compra_id: orden.id
    },
    transaction
  });
  const totales = new Map(); // presupuestoId -> monto
  for (const conceptoOrden of conceptosOrden) {
    const cc = await _models_conceptos_cotizacion_js__WEBPACK_IMPORTED_MODULE_8__/* .ConceptoCotizacion */ .p.findByPk(conceptoOrden.concepto_cotizacion_id, {
      transaction
    });
    if (!cc || !cc.concepto_solicitud_id) {
      // paridad trg_ordenes_presupuesto_au: sin cita al renglón de solicitud no hay compromiso posible
      throw new _shared_utils_CustomError_js__WEBPACK_IMPORTED_MODULE_26__/* .ValidationError */ .yI('Los conceptos de la orden deben corresponder a conceptos validos de la cotizacion');
    }
    const dists = await _models_distribuciones_centro_costo_js__WEBPACK_IMPORTED_MODULE_14__/* .DistribucionCentroCosto */ .B.findAll({
      where: {
        concepto_solicitud_id: cc.concepto_solicitud_id
      },
      transaction
    });
    if (!dists.length) continue;
    const baseMonto = round4(Number(conceptoOrden.cantidad) * Number(conceptoOrden.precio_unitario)) + Number(conceptoOrden.impuestos);
    for (const dist of dists) {
      const destino = await findPresupuestoDestino(orden.solicitud, dist.centro_costo_id, transaction);
      if (!destino) continue;
      const monto = baseMonto * Number(orden.tipo_cambio_mxn) * (Number(dist.porcentaje) / 100);
      totales.set(destino.id, (totales.get(destino.id) || 0) + monto);
    }
  }
  for (const [presupuestoId, monto] of totales) {
    const redondeado = Math.round(monto * 100) / 100;
    if (redondeado > 0) {
      await (0,_presupuestos_service_js__WEBPACK_IMPORTED_MODULE_22__/* .registrarMovimiento */ .pG)({
        presupuesto_id: presupuestoId,
        tipo: 'comprometido',
        orden_compra_id: orden.id,
        entidad: 'orden',
        entidad_id: orden.id,
        monto: redondeado,
        usuario_id: userId,
        comentario: 'Compromiso presupuestal al generar la orden'
      }, transaction);
    }
  }
};
async function asignarAprobaciones(ordenId, data, userId) {
  return _db_db_js__WEBPACK_IMPORTED_MODULE_1__/* ["default"] */ .A.transaction(async transaction => {
    const orden = await _models_ordenes_compra_js__WEBPACK_IMPORTED_MODULE_2__/* .OrdenCompra */ .r.findByPk(ordenId, {
      include: [{
        model: _models_solicitudes_compras_js__WEBPACK_IMPORTED_MODULE_10__/* .SolicitudCompra */ .P,
        as: 'solicitud',
        attributes: ['id', 'empresa_id']
      }],
      transaction,
      lock: transaction.LOCK.UPDATE
    });
    if (!orden) throw new _shared_utils_CustomError_js__WEBPACK_IMPORTED_MODULE_26__/* .NotFoundError */ .m_('Orden no encontrada', {
      id: ordenId
    });
    await (0,_shared_utils_empresaAccess_js__WEBPACK_IMPORTED_MODULE_24__/* .assertEmpresaAsignada */ .Ky)(orden.solicitud.empresa_id, userId);
    if (orden.estado !== 'borrador') {
      throw new _shared_utils_CustomError_js__WEBPACK_IMPORTED_MODULE_26__/* .ConflictError */ .fK('Solo se pueden asignar aprobadores en borrador');
    }
    const niveles = data.aprobadores.map(a => a.nivel).sort((a, b) => a - b);
    const consecutivos = new Set(niveles).size === niveles.length && niveles.every((nivel, i) => nivel === i + 1);
    if (!consecutivos) {
      throw new _shared_utils_CustomError_js__WEBPACK_IMPORTED_MODULE_26__/* .ValidationError */ .yI('Los niveles de aprobacion deben ser consecutivos desde el1');
    }
    for (const a of data.aprobadores) {
      const [candidato] = await _db_db_js__WEBPACK_IMPORTED_MODULE_1__/* ["default"] */ .A.query(`SELECT u.id FROM usuarios u
         JOIN usuario_empresas ue ON ue.usuario_id = u.id AND ue.empresa_id = :empresa
         JOIN rol_permisos rp ON rp.rol_id = u.rol_id
         JOIN permisos p ON p.id = rp.permiso_id AND p.nombre = 'ordenes:aprobar'
         WHERE u.id = :id AND u.activo = true`, {
        replacements: {
          empresa: orden.solicitud.empresa_id,
          id: a.aprobador_id
        },
        transaction
      });
      if (!candidato.length) {
        throw new _shared_utils_CustomError_js__WEBPACK_IMPORTED_MODULE_26__/* .ValidationError */ .yI('El aprobador debe ser usuario activo de la empresa con permiso de aprobacion');
      }
    }
    await _models_orden_aprobaciones_js__WEBPACK_IMPORTED_MODULE_3__/* .OrdenAprobacion */ .p.destroy({
      where: {
        orden_compra_id: orden.id
      },
      transaction
    });
    await _models_orden_aprobaciones_js__WEBPACK_IMPORTED_MODULE_3__/* .OrdenAprobacion */ .p.bulkCreate(data.aprobadores.map(a => ({
      orden_compra_id: orden.id,
      aprobador_id: a.aprobador_id,
      nivel: a.nivel,
      estado: 'pendiente'
    })), {
      transaction
    });
    return getOrden(orden.id, userId, transaction);
  });
}
async function enviarAprobacion(ordenId, userId) {
  return _db_db_js__WEBPACK_IMPORTED_MODULE_1__/* ["default"] */ .A.transaction(async transaction => {
    const orden = await _models_ordenes_compra_js__WEBPACK_IMPORTED_MODULE_2__/* .OrdenCompra */ .r.findByPk(ordenId, {
      include: ordenInclude,
      transaction,
      lock: transaction.LOCK.UPDATE
    });
    if (!orden) throw new _shared_utils_CustomError_js__WEBPACK_IMPORTED_MODULE_26__/* .NotFoundError */ .m_('Orden no encontrada', {
      id: ordenId
    });
    await (0,_shared_utils_empresaAccess_js__WEBPACK_IMPORTED_MODULE_24__/* .assertEmpresaAsignada */ .Ky)(orden.solicitud.empresa_id, userId);
    if (orden.estado !== 'borrador') {
      throw new _shared_utils_CustomError_js__WEBPACK_IMPORTED_MODULE_26__/* .ConflictError */ .fK('Solo se puede enviar a aprobacion una orden en borrador');
    }
    const conceptos = await _models_conceptos_orden_compra_js__WEBPACK_IMPORTED_MODULE_4__/* .ConceptoOrdenCompra */ .C.count({
      where: {
        orden_compra_id: orden.id
      },
      transaction
    });
    if (!conceptos) {
      throw new _shared_utils_CustomError_js__WEBPACK_IMPORTED_MODULE_26__/* .ValidationError */ .yI('La orden requiere al menos un concepto para solicitar aprobacion');
    }
    let aprobaciones = await _models_orden_aprobaciones_js__WEBPACK_IMPORTED_MODULE_3__/* .OrdenAprobacion */ .p.findAll({
      where: {
        orden_compra_id: orden.id
      },
      order: [['nivel', 'ASC']],
      transaction
    });
    if (!aprobaciones.length) {
      // Órdenes viejas sin niveles: el creador/el que envía queda como aprobador
      await _models_orden_aprobaciones_js__WEBPACK_IMPORTED_MODULE_3__/* .OrdenAprobacion */ .p.create({
        orden_compra_id: orden.id,
        aprobador_id: orden.elaborado_por || userId,
        nivel: 1,
        estado: 'pendiente'
      }, {
        transaction
      });
      aprobaciones = await _models_orden_aprobaciones_js__WEBPACK_IMPORTED_MODULE_3__/* .OrdenAprobacion */ .p.findAll({
        where: {
          orden_compra_id: orden.id
        },
        order: [['nivel', 'ASC']],
        transaction
      });
    }
    const nivelesOk = aprobaciones.length > 0 && aprobaciones.every((a, i) => a.estado === 'pendiente' && a.nivel === i + 1);
    if (!nivelesOk) {
      throw new _shared_utils_CustomError_js__WEBPACK_IMPORTED_MODULE_26__/* .ValidationError */ .yI('La orden requiere niveles de aprobacion consecutivos y pendientes');
    }
    const anterior = orden.estado;
    orden.estado = 'pendiente_aprobacion';
    orden.updated_at = new Date();
    await orden.save({
      transaction
    });
    await writeHistorialOrden('orden_compra', orden.id, anterior, 'pendiente_aprobacion', userId, 'Enviada a aprobacion', transaction);
    return getOrden(orden.id, userId, transaction);
  });
}
async function decidirAprobacion(ordenId, nivel, data, userId) {
  return _db_db_js__WEBPACK_IMPORTED_MODULE_1__/* ["default"] */ .A.transaction(async transaction => {
    const orden = await _models_ordenes_compra_js__WEBPACK_IMPORTED_MODULE_2__/* .OrdenCompra */ .r.findByPk(ordenId, {
      include: ordenInclude,
      transaction,
      lock: transaction.LOCK.UPDATE
    });
    if (!orden) throw new _shared_utils_CustomError_js__WEBPACK_IMPORTED_MODULE_26__/* .NotFoundError */ .m_('Orden no encontrada', {
      id: ordenId
    });
    await (0,_shared_utils_empresaAccess_js__WEBPACK_IMPORTED_MODULE_24__/* .assertEmpresaAsignada */ .Ky)(orden.solicitud.empresa_id, userId);
    if (!['borrador', 'pendiente_aprobacion'].includes(orden.estado)) {
      throw new _shared_utils_CustomError_js__WEBPACK_IMPORTED_MODULE_26__/* .ConflictError */ .fK('Solo se pueden registrar decisiones mientras la orden esta en borrador o pendiente de aprobacion');
    }
    if (orden.estado === 'borrador') {
      const existeNivel = await _models_orden_aprobaciones_js__WEBPACK_IMPORTED_MODULE_3__/* .OrdenAprobacion */ .p.findOne({
        where: {
          orden_compra_id: orden.id,
          nivel
        },
        attributes: ['id'],
        transaction
      });
      if (!existeNivel) {
        await _models_orden_aprobaciones_js__WEBPACK_IMPORTED_MODULE_3__/* .OrdenAprobacion */ .p.create({
          orden_compra_id: orden.id,
          aprobador_id: orden.elaborado_por || userId,
          nivel,
          estado: 'pendiente'
        }, {
          transaction
        });
      }
    }
    const aprobacion = await _models_orden_aprobaciones_js__WEBPACK_IMPORTED_MODULE_3__/* .OrdenAprobacion */ .p.findOne({
      where: {
        orden_compra_id: orden.id,
        nivel
      },
      transaction,
      lock: transaction.LOCK.UPDATE
    });
    if (!aprobacion) throw new _shared_utils_CustomError_js__WEBPACK_IMPORTED_MODULE_26__/* .NotFoundError */ .m_('Nivel de aprobacion no encontrado', {
      nivel
    });
    if (Number(aprobacion.aprobador_id) !== Number(userId)) {
      throw new _shared_utils_CustomError_js__WEBPACK_IMPORTED_MODULE_26__/* .ForbiddenError */ .qQ('Solo el aprobador asignado de este nivel puede decidir');
    }
    if (aprobacion.estado !== 'pendiente') {
      throw new _shared_utils_CustomError_js__WEBPACK_IMPORTED_MODULE_26__/* .ConflictError */ .fK('La decision de aprobacion no permite esta transicion');
    }
    const [anterioresNoAprobados] = await _db_db_js__WEBPACK_IMPORTED_MODULE_1__/* ["default"] */ .A.query(`SELECT COUNT(*) AS n FROM orden_aprobaciones
       WHERE orden_compra_id = :orden AND nivel < :nivel AND estado <> 'aprobada'`, {
      replacements: {
        orden: orden.id,
        nivel
      },
      transaction
    });
    if (Number(anterioresNoAprobados[0].n) > 0) {
      throw new _shared_utils_CustomError_js__WEBPACK_IMPORTED_MODULE_26__/* .ConflictError */ .fK('Primero deben aprobarse los niveles anteriores de la orden');
    }
    aprobacion.estado = data.estado;
    aprobacion.fecha_decision = new Date();
    aprobacion.comentario = data.comentario ?? null;
    await aprobacion.save({
      transaction
    });
    await writeHistorialOrden('orden_aprobacion', aprobacion.id, 'pendiente', data.estado, userId, data.comentario ?? null, transaction);
    if (data.estado === 'rechazada') {
      const anterior = orden.estado;
      orden.estado = 'rechazada';
      orden.updated_at = new Date();
      await orden.save({
        transaction
      });
      await writeHistorialOrden('orden_compra', orden.id, anterior, 'rechazada', userId, 'Aprobacion rechazada', transaction);
      return getOrden(orden.id, userId, transaction);
    }
    const [pendientes] = await _db_db_js__WEBPACK_IMPORTED_MODULE_1__/* ["default"] */ .A.query(`SELECT COUNT(*) AS n FROM orden_aprobaciones
       WHERE orden_compra_id = :orden AND estado = 'pendiente'`, {
      replacements: {
        orden: orden.id
      },
      transaction
    });
    if (Number(pendientes[0].n) === 0) {
      // Última aprobación -> generar + compromiso presupuestal (mismo tx)
      const anterior = orden.estado;
      orden.estado = 'generada';
      orden.updated_at = new Date();
      await orden.save({
        transaction
      });
      await writeHistorialOrden('orden_compra', orden.id, anterior, 'generada', userId, 'Orden generada', transaction);
      await compromisoPresupuestal(orden, userId, transaction);
      if (orden.solicitud.estado === 'proveedor_seleccionado') {
        const solicitud = await _models_solicitudes_compras_js__WEBPACK_IMPORTED_MODULE_10__/* .SolicitudCompra */ .P.findByPk(orden.solicitud_id, {
          transaction,
          lock: transaction.LOCK.UPDATE
        });
        if (solicitud && solicitud.estado === 'proveedor_seleccionado') {
          solicitud.estado = 'orden_generada';
          solicitud.updated_at = new Date();
          await solicitud.save({
            transaction
          });
          await writeHistorialOrden('solicitud', solicitud.id, 'proveedor_seleccionado', 'orden_generada', userId, 'Orden de compra generada', transaction);
        }
      }
    }
    return getOrden(orden.id, userId, transaction);
  });
}
async function enviarOrden(id, userId) {
  return _db_db_js__WEBPACK_IMPORTED_MODULE_1__/* ["default"] */ .A.transaction(async transaction => {
    const orden = await _models_ordenes_compra_js__WEBPACK_IMPORTED_MODULE_2__/* .OrdenCompra */ .r.findByPk(id, {
      include: ordenInclude,
      transaction,
      lock: transaction.LOCK.UPDATE
    });
    if (!orden) throw new _shared_utils_CustomError_js__WEBPACK_IMPORTED_MODULE_26__/* .NotFoundError */ .m_('Orden no encontrada', {
      id
    });
    await (0,_shared_utils_empresaAccess_js__WEBPACK_IMPORTED_MODULE_24__/* .assertEmpresaAsignada */ .Ky)(orden.solicitud.empresa_id, userId);
    if (orden.estado !== 'generada') {
      throw new _shared_utils_CustomError_js__WEBPACK_IMPORTED_MODULE_26__/* .ConflictError */ .fK('Solo se puede enviar una orden generada');
    }
    const anterior = orden.estado;
    orden.estado = 'enviada';
    orden.updated_at = new Date();
    await orden.save({
      transaction
    });
    await writeHistorialOrden('orden_compra', orden.id, anterior, 'enviada', userId, null, transaction);
    const solicitud = await _models_solicitudes_compras_js__WEBPACK_IMPORTED_MODULE_10__/* .SolicitudCompra */ .P.findByPk(orden.solicitud_id, {
      transaction,
      lock: transaction.LOCK.UPDATE
    });
    if (solicitud && solicitud.estado === 'orden_generada') {
      solicitud.estado = 'enviada_proveedor';
      solicitud.updated_at = new Date();
      await solicitud.save({
        transaction
      });
      await writeHistorialOrden('solicitud', solicitud.id, 'orden_generada', 'enviada_proveedor', userId, 'Orden enviada al proveedor', transaction);
    }
    return getOrden(orden.id, userId, transaction);
  });
}
async function completarOrden(id, userId) {
  return _db_db_js__WEBPACK_IMPORTED_MODULE_1__/* ["default"] */ .A.transaction(async transaction => {
    const orden = await _models_ordenes_compra_js__WEBPACK_IMPORTED_MODULE_2__/* .OrdenCompra */ .r.findByPk(id, {
      include: ordenInclude,
      transaction,
      lock: transaction.LOCK.UPDATE
    });
    if (!orden) throw new _shared_utils_CustomError_js__WEBPACK_IMPORTED_MODULE_26__/* .NotFoundError */ .m_('Orden no encontrada', {
      id
    });
    await (0,_shared_utils_empresaAccess_js__WEBPACK_IMPORTED_MODULE_24__/* .assertEmpresaAsignada */ .Ky)(orden.solicitud.empresa_id, userId);
    if (orden.estado !== 'enviada') {
      throw new _shared_utils_CustomError_js__WEBPACK_IMPORTED_MODULE_26__/* .ConflictError */ .fK('Solo se puede completar una orden enviada');
    }
    // Paridad trg_ordenes_validacion_bu: todas las cantidades recibidas (módulo recepciones)
    const conceptosVivos = await _models_conceptos_orden_compra_js__WEBPACK_IMPORTED_MODULE_4__/* .ConceptoOrdenCompra */ .C.findAll({
      where: {
        orden_compra_id: orden.id
      },
      transaction
    });
    for (const concepto of conceptosVivos) {
      const [rows] = await _db_db_js__WEBPACK_IMPORTED_MODULE_1__/* ["default"] */ .A.query(`SELECT COALESCE(SUM(cr.cantidad_recibida), 0) AS recibido
         FROM conceptos_recepcion cr
         JOIN recepciones r ON r.id = cr.recepcion_id
         WHERE cr.concepto_orden_id = :co
           AND r.orden_compra_id = :ord
           AND r.estado <> 'rechazada'
           AND r.deleted_at IS NULL`, {
        replacements: {
          co: concepto.id,
          ord: orden.id
        },
        transaction
      });
      if (Number(rows[0].recibido) < Number(concepto.cantidad)) {
        throw new _shared_utils_CustomError_js__WEBPACK_IMPORTED_MODULE_26__/* .ValidationError */ .yI('La orden no tiene todas las cantidades recibidas');
      }
    }
    const anterior = orden.estado;
    orden.estado = 'completada';
    orden.updated_at = new Date();
    await orden.save({
      transaction
    });
    await writeHistorialOrden('orden_compra', orden.id, anterior, 'completada', userId, null, transaction);
    const solicitud = await _models_solicitudes_compras_js__WEBPACK_IMPORTED_MODULE_10__/* .SolicitudCompra */ .P.findByPk(orden.solicitud_id, {
      transaction,
      lock: transaction.LOCK.UPDATE
    });
    if (solicitud && solicitud.estado === 'enviada_proveedor') {
      solicitud.estado = 'completada';
      solicitud.updated_at = new Date();
      await solicitud.save({
        transaction
      });
      await writeHistorialOrden('solicitud', solicitud.id, 'enviada_proveedor', 'completada', userId, 'Orden completada', transaction);
    }
    return getOrden(orden.id, userId, transaction);
  });
}
const construirDatosOrden = async orden => {
  const condicion = orden.condicion_pago_id ? await _models_condiciones_pago_js__WEBPACK_IMPORTED_MODULE_30__/* .CondicionPago */ .y.findByPk(orden.condicion_pago_id) : null;
  const empresa = orden.solicitud?.empresa_id ? await _models_empresas_js__WEBPACK_IMPORTED_MODULE_18__.Empresa.findByPk(orden.solicitud.empresa_id) : null;
  const elaborador = orden.elaborado_por ? await _models_usuarios_js__WEBPACK_IMPORTED_MODULE_21__/* .Usuario */ .P.findByPk(orden.elaborado_por, {
    attributes: ['id', 'nombre_completo']
  }) : null;
  const aprobacionAprobada = (orden.aprobaciones || []).find(a => a.estado === 'aprobada');
  const etiquetasMetodo = {
    transferencia: 'Transferencia',
    deposito: 'Depósito',
    contado: 'Contado'
  };
  return {
    folio: orden.folio,
    fechaOrden: orden.fecha_orden,
    fechaEntrega: orden.fecha_entrega || null,
    fechaRequerida: orden.solicitud?.fecha_requerida || null,
    solicitudFolio: orden.solicitud?.folio || null,
    empresa: empresa ? {
      nombre: empresa.razon_social || empresa.nombre,
      rfc: empresa.rfc || null
    } : null,
    proveedor: orden.proveedor.razon_social,
    proveedorDetalle: orden.proveedor,
    condicion: condicion?.nombre || orden.solicitud?.condicionPago?.nombre || null,
    metodoPago: orden.solicitud?.metodo_pago ? etiquetasMetodo[orden.solicitud.metodo_pago] || orden.solicitud.metodo_pago : null,
    temporada: orden.solicitud?.temporada?.temporada || null,
    cotizacionNumero: orden.cotizacion?.numero_cotizacion || null,
    cotizacionVigencia: orden.cotizacion?.fecha_vigencia || null,
    tipoCambio: orden.tipo_cambio_mxn,
    elaboradoPor: elaborador?.nombre_completo || null,
    aprobadoPor: aprobacionAprobada?.aprobador?.nombre_completo || null,
    moneda: orden.moneda,
    conceptos: (orden.conceptos || []).map(c => ({
      descripcion: c.descripcion,
      unidad: c.unidadMedida?.nombre || c.unidadMedida?.codigo || null,
      cantidad: c.cantidad,
      precioUnitario: c.precio_unitario,
      impuestos: c.impuestos,
      retenciones: c.retenciones,
      total: c.total
    })),
    subtotal: orden.subtotal,
    impuestos: orden.impuestos,
    retenciones: orden.retenciones,
    total: orden.total
  };
};
async function getOrdenPdf(ordenId, userId) {
  const orden = await getOrden(ordenId, userId);
  const data = await construirDatosOrden(orden);
  const pdf = await (0,_emails_ordenCompraPdf_js__WEBPACK_IMPORTED_MODULE_29__/* .generarOrdenPdf */ .f)(data);
  return {
    folio: orden.folio,
    pdf
  };
}
async function enviarOrdenProveedor(ordenId, userId) {
  const orden = await getOrden(ordenId, userId);
  if (!['generada', 'enviada'].includes(orden.estado)) {
    throw new _shared_utils_CustomError_js__WEBPACK_IMPORTED_MODULE_26__/* .ConflictError */ .fK('Solo se puede enviar la orden en estado generada o enviada');
  }
  if (!orden.proveedor?.correo) {
    throw new _shared_utils_CustomError_js__WEBPACK_IMPORTED_MODULE_26__/* .ValidationError */ .yI('El proveedor no tiene correo registrado');
  }
  const data = await construirDatosOrden(orden);
  const pdf = await (0,_emails_ordenCompraPdf_js__WEBPACK_IMPORTED_MODULE_29__/* .generarOrdenPdf */ .f)(data);
  let resultado;
  try {
    resultado = await (0,_emails_index_js__WEBPACK_IMPORTED_MODULE_28__/* .enviarCorreo */ .k)({
      type: 'ordenCompra',
      email: orden.proveedor.correo,
      folio: orden.folio,
      nombre: orden.proveedor.razon_social,
      data,
      attachments: [{
        filename: `OrdenCompra-${orden.folio}.pdf`,
        content: pdf
      }]
    });
  } catch (error) {
    throw new _shared_utils_CustomError_js__WEBPACK_IMPORTED_MODULE_26__/* .InternalServerError */ .PO(`No se pudo enviar el correo al proveedor: ${error.message}`);
  }
  try {
    await _db_db_js__WEBPACK_IMPORTED_MODULE_1__/* ["default"] */ .A.transaction(async transaction => {
      // Correo enviado desde `generada` ⇒ la orden queda `enviada` automáticamente
      // (mismo efecto que Marcar enviada manual, que sigue para envíos fuera del sistema).
      if (orden.estado === 'generada') {
        const ordenLock = await _models_ordenes_compra_js__WEBPACK_IMPORTED_MODULE_2__/* .OrdenCompra */ .r.findByPk(orden.id, {
          transaction,
          lock: transaction.LOCK.UPDATE
        });
        if (ordenLock && ordenLock.estado === 'generada') {
          ordenLock.estado = 'enviada';
          ordenLock.updated_at = new Date();
          await ordenLock.save({
            transaction
          });
          await writeHistorialOrden('orden_compra', orden.id, 'generada', 'enviada', userId, 'Correo enviado al proveedor', transaction);
          const solicitud = await _models_solicitudes_compras_js__WEBPACK_IMPORTED_MODULE_10__/* .SolicitudCompra */ .P.findByPk(ordenLock.solicitud_id, {
            transaction,
            lock: transaction.LOCK.UPDATE
          });
          if (solicitud && solicitud.estado === 'orden_generada') {
            solicitud.estado = 'enviada_proveedor';
            solicitud.updated_at = new Date();
            await solicitud.save({
              transaction
            });
            await writeHistorialOrden('solicitud', solicitud.id, 'orden_generada', 'enviada_proveedor', userId, 'Orden enviada al proveedor', transaction);
          }
          return;
        }
      }
      await writeHistorialOrden('orden_compra', orden.id, orden.estado, orden.estado, userId, 'Correo enviado al proveedor', transaction);
    });
  } catch (error) {
    // el correo ya salió: no fallar la petición ni provocar reenvíos
    _shared_utils_logger_js__WEBPACK_IMPORTED_MODULE_27__/* ["default"] */ .A.error('Historial de correo al proveedor no registrado', {
      ordenId: orden.id,
      error: error.message
    });
  }
  return {
    success: true,
    messageId: resultado.messageId
  };
}
async function cancelarOrden(id, userId) {
  return _db_db_js__WEBPACK_IMPORTED_MODULE_1__/* ["default"] */ .A.transaction(async transaction => {
    const orden = await _models_ordenes_compra_js__WEBPACK_IMPORTED_MODULE_2__/* .OrdenCompra */ .r.findByPk(id, {
      include: ordenInclude,
      transaction,
      lock: transaction.LOCK.UPDATE
    });
    if (!orden) throw new _shared_utils_CustomError_js__WEBPACK_IMPORTED_MODULE_26__/* .NotFoundError */ .m_('Orden no encontrada', {
      id
    });
    await (0,_shared_utils_empresaAccess_js__WEBPACK_IMPORTED_MODULE_24__/* .assertEmpresaAsignada */ .Ky)(orden.solicitud.empresa_id, userId);
    if (!['borrador', 'pendiente_aprobacion'].includes(orden.estado)) {
      throw new _shared_utils_CustomError_js__WEBPACK_IMPORTED_MODULE_26__/* .ConflictError */ .fK('Solo se puede cancelar una orden en borrador o pendiente de aprobacion');
    }
    const anterior = orden.estado;
    orden.estado = 'cancelada';
    orden.updated_at = new Date();
    await orden.save({
      transaction
    });
    await writeHistorialOrden('orden_compra', orden.id, anterior, 'cancelada', userId, null, transaction);
    return getOrden(orden.id, userId, transaction);
  });
}
async function ordenesOpcionesSolicitudes(userId) {
  const scope = await (0,_shared_utils_empresaAccess_js__WEBPACK_IMPORTED_MODULE_24__/* .empresaScope */ .cR)(userId, undefined);
  if (scope.vacio) return [];
  const solicitudes = await _models_solicitudes_compras_js__WEBPACK_IMPORTED_MODULE_10__/* .SolicitudCompra */ .P.findAll({
    where: {
      empresa_id: scope.ids,
      estado: {
        [sequelize__WEBPACK_IMPORTED_MODULE_0__.Op.in]: ['proveedor_seleccionado', 'aprobada']
      }
    },
    attributes: ['id', 'folio', 'empresa_id', 'requiere_cotizacion', 'proveedor_id', 'fecha_solicitud', 'temporada_id', 'metodo_pago', 'condicion_pago_id'],
    include: [{
      model: _models_temporadas_js__WEBPACK_IMPORTED_MODULE_13__/* .Temporada */ .S,
      as: 'temporada',
      attributes: ['id', 'temporada']
    }, {
      model: _models_condiciones_pago_js__WEBPACK_IMPORTED_MODULE_30__/* .CondicionPago */ .y,
      as: 'condicionPago',
      attributes: ['id', 'nombre']
    }],
    order: [['id', 'DESC']]
  });
  if (!solicitudes.length) return [];
  const solicitudIds = solicitudes.map(s => s.id);

  // Cotizaciones seleccionadas de esas solicitudes
  const hoy = new Date().toISOString().slice(0, 10);
  const quotes = await _models_cotizaciones_js__WEBPACK_IMPORTED_MODULE_7__/* .Cotizacion */ .K.findAll({
    where: {
      solicitud_id: solicitudIds,
      estado: 'seleccionada',
      // vigentes: sin fecha o no vencidas (evita entradas muertas que harían400)
      [sequelize__WEBPACK_IMPORTED_MODULE_0__.Op.or]: [{
        fecha_vigencia: null
      }, {
        fecha_vigencia: {
          [sequelize__WEBPACK_IMPORTED_MODULE_0__.Op.gte]: hoy
        }
      }]
    },
    attributes: ['id', 'solicitud_id', 'proveedor_id', 'numero_cotizacion', 'moneda', 'tipo_cambio_mxn', 'condicion_pago_id', 'fecha_cotizacion', 'fecha_vigencia'],
    include: [{
      model: _models_proveedores_js__WEBPACK_IMPORTED_MODULE_17__/* .Proveedor */ .z,
      as: 'proveedor',
      attributes: ['id', 'razon_social']
    }, {
      model: _models_condiciones_pago_js__WEBPACK_IMPORTED_MODULE_30__/* .CondicionPago */ .y,
      as: 'condicionPago',
      attributes: ['id', 'nombre']
    }]
  });
  // Excluir solicitudes con orden activa (evita entradas que harían409)
  const conOrden = await _models_ordenes_compra_js__WEBPACK_IMPORTED_MODULE_2__/* .OrdenCompra */ .r.findAll({
    where: {
      solicitud_id: solicitudIds,
      estado: {
        [sequelize__WEBPACK_IMPORTED_MODULE_0__.Op.notIn]: ['cancelada', 'rechazada']
      }
    },
    attributes: ['solicitud_id']
  });
  const bloqueadas = new Set(conOrden.map(o => o.solicitud_id));
  const quotesValidas = quotes.filter(q => !bloqueadas.has(q.solicitud_id));
  const quoteIds = quotesValidas.map(q => q.id);
  const conceptos = await _models_conceptos_cotizacion_js__WEBPACK_IMPORTED_MODULE_8__/* .ConceptoCotizacion */ .p.findAll({
    where: {
      cotizacion_id: quoteIds
    },
    attributes: ['id', 'cotizacion_id', 'concepto_solicitud_id', 'descripcion', 'cantidad', 'tipo_concepto', 'producto_id', 'servicio_id', 'precio_unitario', 'unidad_medida_id'],
    include: [{
      model: _models_conceptos_cotizacion_impuestos_js__WEBPACK_IMPORTED_MODULE_9__/* .ConceptoCotizacionImpuesto */ .l,
      as: 'impuestosDetalle'
    }]
  });
  const solicitudesPorId = new Map(solicitudes.map(s => [s.id, s]));
  const conceptosPorQuote = new Map();
  for (const concepto of conceptos) {
    const key = concepto.cotizacion_id;
    if (!conceptosPorQuote.has(key)) conceptosPorQuote.set(key, []);
    conceptosPorQuote.get(key).push(concepto.toJSON());
  }
  const resultado = quotesValidas.map(quote => {
    const solicitud = solicitudesPorId.get(quote.solicitud_id);
    return {
      solicitud_id: quote.solicitud_id,
      folio: solicitud.folio,
      empresa_id: solicitud.empresa_id,
      proveedor: quote.proveedor,
      temporada: solicitud.temporada?.temporada || null,
      metodo_pago: solicitud.metodo_pago || null,
      condicion_pago: solicitud.condicionPago?.nombre || null,
      fecha: quote.fecha_cotizacion || solicitud.fecha_solicitud,
      cotizacion: {
        id: quote.id,
        numero_cotizacion: quote.numero_cotizacion,
        moneda: quote.moneda,
        tipo_cambio_mxn: quote.tipo_cambio_mxn,
        condicion_pago_id: quote.condicion_pago_id,
        condicion_pago: quote.condicionPago?.nombre || null,
        fecha_vigencia: quote.fecha_vigencia
      },
      conceptos: conceptosPorQuote.get(quote.id) || []
    };
  });
  const directas = solicitudes.filter(s => !s.requiere_cotizacion && s.proveedor_id != null && !bloqueadas.has(s.id) && !quotesValidas.some(q => q.solicitud_id === s.id));
  if (directas.length) {
    const conceptosSol = await _models_conceptos_solicituds_js__WEBPACK_IMPORTED_MODULE_11__/* .ConceptoSolicitud */ .i.findAll({
      where: {
        solicitud_id: directas.map(s => s.id)
      },
      attributes: ['id', 'solicitud_id', 'descripcion', 'cantidad', 'tipo_concepto', 'producto_id', 'servicio_id', 'precio_estimado', 'unidad_medida_id', 'moneda_estimacion'],
      include: [{
        model: _models_conceptos_solicitud_impuestos_js__WEBPACK_IMPORTED_MODULE_12__/* .ConceptoSolicitudImpuesto */ .W,
        as: 'impuestosDetalle'
      }]
    });
    const proveedores = await _models_proveedores_js__WEBPACK_IMPORTED_MODULE_17__/* .Proveedor */ .z.findAll({
      where: {
        id: [...new Set(directas.map(s => s.proveedor_id))]
      },
      attributes: ['id', 'razon_social']
    });
    const proveedorPorId = new Map(proveedores.map(p => [p.id, p]));
    const conceptosPorSolicitud = new Map();
    for (const c of conceptosSol) {
      const key = c.solicitud_id;
      if (!conceptosPorSolicitud.has(key)) conceptosPorSolicitud.set(key, []);
      conceptosPorSolicitud.get(key).push({
        id: c.id,
        descripcion: c.descripcion,
        cantidad: Number(c.cantidad),
        tipo_concepto: c.tipo_concepto,
        producto_id: c.producto_id,
        servicio_id: c.servicio_id,
        precio_unitario: Number(c.precio_estimado || 0),
        moneda_estimacion: c.moneda_estimacion || 'MXN',
        unidad_medida_id: c.unidad_medida_id,
        impuestosDetalle: (c.impuestosDetalle || []).map(i => i.toJSON())
      });
    }
    resultado.push(...directas.map(s => ({
      solicitud_id: s.id,
      folio: s.folio,
      empresa_id: s.empresa_id,
      proveedor: proveedorPorId.get(s.proveedor_id) || null,
      temporada: s.temporada?.temporada || null,
      metodo_pago: s.metodo_pago || null,
      condicion_pago: s.condicionPago?.nombre || null,
      fecha: s.fecha_solicitud,
      moneda: conceptosPorSolicitud.get(s.id)?.[0]?.moneda_estimacion || 'MXN',
      cotizacion: null,
      es_directa: true,
      conceptos: conceptosPorSolicitud.get(s.id) || []
    })));
  }
  return resultado;
}
async function ordenesAprobadoresOpciones(empresaId, userId) {
  await (0,_shared_utils_empresaAccess_js__WEBPACK_IMPORTED_MODULE_24__/* .assertEmpresaAsignada */ .Ky)(empresaId, userId);
  return _models_usuarios_js__WEBPACK_IMPORTED_MODULE_21__/* .Usuario */ .P.findAll({
    where: {
      activo: true
    },
    attributes: ['id', 'usuario', 'nombre_completo'],
    include: [{
      model: _models_empresas_js__WEBPACK_IMPORTED_MODULE_18__.Empresa,
      as: 'empresas',
      where: {
        id: empresaId
      },
      required: true,
      attributes: []
    }, {
      model: _models_roles_js__WEBPACK_IMPORTED_MODULE_19__/* .Rol */ .m,
      as: 'rol',
      required: true,
      include: [{
        model: _models_permisos_js__WEBPACK_IMPORTED_MODULE_20__/* .Permiso */ .w,
        as: 'permisos',
        where: {
          nombre: 'ordenes:aprobar'
        },
        required: true,
        attributes: []
      }]
    }],
    order: [['nombre_completo', 'ASC']]
  });
}
__webpack_async_result__();
} catch(e) { __webpack_async_result__(e); } });

/***/ },

/***/ 5551
(__webpack_module__, __webpack_exports__, __webpack_require__) {

__webpack_require__.a(__webpack_module__, async (__webpack_handle_async_dependencies__, __webpack_async_result__) => { try {
/* harmony export */ __webpack_require__.d(__webpack_exports__, {
/* harmony export */   Q3: () => (/* binding */ eliminarDocumento),
/* harmony export */   YT: () => (/* binding */ subirDocumento),
/* harmony export */   e1: () => (/* binding */ obtenerDescarga)
/* harmony export */ });
/* harmony import */ var _models_pagos_js__WEBPACK_IMPORTED_MODULE_0__ = __webpack_require__(1603);
/* harmony import */ var _models_pago_documentos_js__WEBPACK_IMPORTED_MODULE_1__ = __webpack_require__(6664);
/* harmony import */ var _shared_utils_CustomError_js__WEBPACK_IMPORTED_MODULE_2__ = __webpack_require__(4835);
/* harmony import */ var _adjuntos_service_js__WEBPACK_IMPORTED_MODULE_3__ = __webpack_require__(8180);
var __webpack_async_dependencies__ = __webpack_handle_async_dependencies__([_models_pagos_js__WEBPACK_IMPORTED_MODULE_0__, _models_pago_documentos_js__WEBPACK_IMPORTED_MODULE_1__, _adjuntos_service_js__WEBPACK_IMPORTED_MODULE_3__]);
([_models_pagos_js__WEBPACK_IMPORTED_MODULE_0__, _models_pago_documentos_js__WEBPACK_IMPORTED_MODULE_1__, _adjuntos_service_js__WEBPACK_IMPORTED_MODULE_3__] = __webpack_async_dependencies__.then ? (await __webpack_async_dependencies__)() : __webpack_async_dependencies__);




const servicio = (0,_adjuntos_service_js__WEBPACK_IMPORTED_MODULE_3__/* .crearServicioAdjuntos */ .o)({
  ModeloDocumento: _models_pago_documentos_js__WEBPACK_IMPORTED_MODULE_1__/* .PagoDocumento */ .k,
  fkCampo: 'pago_id',
  carpeta: 'pagos',
  estadosSubida: ['borrador', 'procesado'],
  tiposPermitidos: ['pdf', 'xml', 'imagen'],
  cargar: async (transaction, id, lock) => {
    const pago = await _models_pagos_js__WEBPACK_IMPORTED_MODULE_0__/* .Pago */ .Y.findByPk(id, {
      transaction,
      ...(lock ? {
        lock: transaction.LOCK.UPDATE
      } : {})
    });
    if (!pago) throw new _shared_utils_CustomError_js__WEBPACK_IMPORTED_MODULE_2__/* .NotFoundError */ .m_('Pago no encontrado', {
      id
    });
    return {
      entidad: pago,
      empresaId: pago.empresa_id
    };
  }
});
const subirDocumento = (pagoId, archivo, userId) => servicio.subir(pagoId, archivo, userId);
const obtenerDescarga = (pagoId, documentoId, userId) => servicio.descargar(pagoId, documentoId, userId);
const eliminarDocumento = (pagoId, documentoId, userId) => servicio.eliminar(pagoId, documentoId, userId);
__webpack_async_result__();
} catch(e) { __webpack_async_result__(e); } });

/***/ },

/***/ 9718
(__webpack_module__, __webpack_exports__, __webpack_require__) {

__webpack_require__.a(__webpack_module__, async (__webpack_handle_async_dependencies__, __webpack_async_result__) => { try {
/* harmony export */ __webpack_require__.d(__webpack_exports__, {
/* harmony export */   Bc: () => (/* binding */ cancelarPago),
/* harmony export */   Uo: () => (/* binding */ aplicarPago),
/* harmony export */   Wv: () => (/* binding */ getPago),
/* harmony export */   Xr: () => (/* binding */ updatePago),
/* harmony export */   _c: () => (/* binding */ createPago),
/* harmony export */   lz: () => (/* binding */ procesarPago),
/* harmony export */   rT: () => (/* binding */ listPagos),
/* harmony export */   s_: () => (/* binding */ listFacturasDisponibles),
/* harmony export */   wI: () => (/* binding */ quitarAplicacion)
/* harmony export */ });
/* harmony import */ var sequelize__WEBPACK_IMPORTED_MODULE_0__ = __webpack_require__(8265);
/* harmony import */ var _db_db_js__WEBPACK_IMPORTED_MODULE_1__ = __webpack_require__(9815);
/* harmony import */ var _models_pagos_js__WEBPACK_IMPORTED_MODULE_2__ = __webpack_require__(1603);
/* harmony import */ var _models_aplicaciones_pago_js__WEBPACK_IMPORTED_MODULE_3__ = __webpack_require__(8172);
/* harmony import */ var _models_pago_documentos_js__WEBPACK_IMPORTED_MODULE_4__ = __webpack_require__(6664);
/* harmony import */ var _models_facturas_proveedor_js__WEBPACK_IMPORTED_MODULE_5__ = __webpack_require__(5377);
/* harmony import */ var _models_empresas_js__WEBPACK_IMPORTED_MODULE_6__ = __webpack_require__(2625);
/* harmony import */ var _models_proveedores_js__WEBPACK_IMPORTED_MODULE_7__ = __webpack_require__(247);
/* harmony import */ var _models_usuarios_js__WEBPACK_IMPORTED_MODULE_8__ = __webpack_require__(516);
/* harmony import */ var _models_historial_estados_js__WEBPACK_IMPORTED_MODULE_9__ = __webpack_require__(9808);
/* harmony import */ var _shared_utils_listQuery_js__WEBPACK_IMPORTED_MODULE_10__ = __webpack_require__(3632);
/* harmony import */ var _shared_utils_toConflict_js__WEBPACK_IMPORTED_MODULE_11__ = __webpack_require__(997);
/* harmony import */ var _shared_utils_empresaAccess_js__WEBPACK_IMPORTED_MODULE_12__ = __webpack_require__(3657);
/* harmony import */ var _shared_utils_CustomError_js__WEBPACK_IMPORTED_MODULE_13__ = __webpack_require__(4835);
var __webpack_async_dependencies__ = __webpack_handle_async_dependencies__([_db_db_js__WEBPACK_IMPORTED_MODULE_1__, _models_pagos_js__WEBPACK_IMPORTED_MODULE_2__, _models_aplicaciones_pago_js__WEBPACK_IMPORTED_MODULE_3__, _models_pago_documentos_js__WEBPACK_IMPORTED_MODULE_4__, _models_facturas_proveedor_js__WEBPACK_IMPORTED_MODULE_5__, _models_empresas_js__WEBPACK_IMPORTED_MODULE_6__, _models_proveedores_js__WEBPACK_IMPORTED_MODULE_7__, _models_usuarios_js__WEBPACK_IMPORTED_MODULE_8__, _models_historial_estados_js__WEBPACK_IMPORTED_MODULE_9__, _shared_utils_empresaAccess_js__WEBPACK_IMPORTED_MODULE_12__]);
([_db_db_js__WEBPACK_IMPORTED_MODULE_1__, _models_pagos_js__WEBPACK_IMPORTED_MODULE_2__, _models_aplicaciones_pago_js__WEBPACK_IMPORTED_MODULE_3__, _models_pago_documentos_js__WEBPACK_IMPORTED_MODULE_4__, _models_facturas_proveedor_js__WEBPACK_IMPORTED_MODULE_5__, _models_empresas_js__WEBPACK_IMPORTED_MODULE_6__, _models_proveedores_js__WEBPACK_IMPORTED_MODULE_7__, _models_usuarios_js__WEBPACK_IMPORTED_MODULE_8__, _models_historial_estados_js__WEBPACK_IMPORTED_MODULE_9__, _shared_utils_empresaAccess_js__WEBPACK_IMPORTED_MODULE_12__] = __webpack_async_dependencies__.then ? (await __webpack_async_dependencies__)() : __webpack_async_dependencies__);














const usuarioAttrs = ['id', 'usuario', 'nombre_completo'];
const pagoIncludeBase = [{
  model: _models_empresas_js__WEBPACK_IMPORTED_MODULE_6__.Empresa,
  as: 'empresa',
  attributes: ['id', 'nombre']
}, {
  model: _models_proveedores_js__WEBPACK_IMPORTED_MODULE_7__/* .Proveedor */ .z,
  as: 'proveedor',
  attributes: ['id', 'razon_social', 'cuenta_bancaria']
}, {
  model: _models_usuarios_js__WEBPACK_IMPORTED_MODULE_8__/* .Usuario */ .P,
  as: 'procesadoPor',
  attributes: usuarioAttrs
}, {
  model: _models_usuarios_js__WEBPACK_IMPORTED_MODULE_8__/* .Usuario */ .P,
  as: 'canceladoPor',
  attributes: usuarioAttrs
}, {
  model: _models_usuarios_js__WEBPACK_IMPORTED_MODULE_8__/* .Usuario */ .P,
  as: 'creadoPor',
  attributes: usuarioAttrs
}];
const pagoInclude = [...pagoIncludeBase, {
  model: _models_aplicaciones_pago_js__WEBPACK_IMPORTED_MODULE_3__/* .AplicacionPago */ .v,
  as: 'aplicaciones',
  include: [{
    model: _models_facturas_proveedor_js__WEBPACK_IMPORTED_MODULE_5__/* .FacturaProveedor */ .R,
    as: 'factura',
    attributes: ['id', 'serie', 'folio', 'total', 'moneda', 'estado', 'fecha_emision', 'fecha_vencimiento']
  }, {
    model: _models_usuarios_js__WEBPACK_IMPORTED_MODULE_8__/* .Usuario */ .P,
    as: 'creador',
    attributes: usuarioAttrs
  }]
}, {
  model: _models_pago_documentos_js__WEBPACK_IMPORTED_MODULE_4__/* .PagoDocumento */ .k,
  as: 'documentos',
  attributes: ['id', 'tipo', 'nombre_original', 'mime', 'tamano_bytes', 'created_at', 'created_by'],
  include: [{
    model: _models_usuarios_js__WEBPACK_IMPORTED_MODULE_8__/* .Usuario */ .P,
    as: 'creadoPor',
    attributes: usuarioAttrs
  }]
}];
const centavos = n => Math.round(Number(n) * 100);
const desdeCentavos = n => n / 100;
const writeHistorial = (pagoId, anterior, nuevo, userId, comentario, transaction) => _models_historial_estados_js__WEBPACK_IMPORTED_MODULE_9__/* .HistorialEstado */ .c.create({
  entidad: 'pago',
  entidad_id: pagoId,
  estado_anterior: anterior,
  estado_nuevo: nuevo,
  usuario_id: userId,
  comentario: comentario ?? null
}, {
  transaction
});
const loadHistorial = async (pagoId, transaction) => _models_historial_estados_js__WEBPACK_IMPORTED_MODULE_9__/* .HistorialEstado */ .c.findAll({
  where: {
    entidad: 'pago',
    entidad_id: pagoId
  },
  order: [['fecha', 'DESC'], ['id', 'DESC']],
  transaction
});
const nextFolio = async (empresaId, transaction) => {
  const year = new Date().getFullYear();
  const [rows] = await _db_db_js__WEBPACK_IMPORTED_MODULE_1__/* ["default"] */ .A.query('SELECT folio FROM pagos WHERE empresa_id = :empresaId AND folio LIKE :pat', {
    replacements: {
      empresaId,
      pat: `PAG-${year}-%`
    },
    transaction
  });
  const max = rows.reduce((acc, row) => {
    const n = Number(String(row.folio).split('-')[2]);
    return Number.isInteger(n) && n > acc ? n : acc;
  }, 0);
  return `PAG-${year}-${String(max + 1).padStart(4, '0')}`;
};

// Saldos en centavos enteros (sin drift float); se calculan con locks ya tomados por el caller.
const aplicadoDePago = async (pagoId, transaction) => {
  const [rows] = await _db_db_js__WEBPACK_IMPORTED_MODULE_1__/* ["default"] */ .A.query('SELECT COALESCE(SUM(monto_aplicado), 0) AS aplicado FROM aplicaciones_pago WHERE pago_id = :pagoId', {
    replacements: {
      pagoId
    },
    transaction
  });
  return centavos(rows[0].aplicado);
};
const saldoFacturaCentavos = async (factura, transaction) => {
  const [rows] = await _db_db_js__WEBPACK_IMPORTED_MODULE_1__/* ["default"] */ .A.query(`SELECT COALESCE(SUM(ap.monto_aplicado), 0) AS aplicado
     FROM aplicaciones_pago ap
     JOIN pagos p ON p.id = ap.pago_id
     WHERE ap.factura_id = :facturaId AND p.estado <> 'cancelado'`, {
    replacements: {
      facturaId: factura.id
    },
    transaction
  });
  return centavos(factura.total) - centavos(rows[0].aplicado);
};
const cargarPagoConLock = async (id, userId, transaction) => {
  const pago = await _models_pagos_js__WEBPACK_IMPORTED_MODULE_2__/* .Pago */ .Y.findByPk(id, {
    transaction,
    lock: transaction.LOCK.UPDATE
  });
  if (!pago) throw new _shared_utils_CustomError_js__WEBPACK_IMPORTED_MODULE_13__/* .NotFoundError */ .m_('Pago no encontrado', {
    id
  });
  await (0,_shared_utils_empresaAccess_js__WEBPACK_IMPORTED_MODULE_12__/* .assertEmpresaAsignada */ .Ky)(pago.empresa_id, userId);
  return pago;
};
async function getPago(id, userId, transaction) {
  const pago = await _models_pagos_js__WEBPACK_IMPORTED_MODULE_2__/* .Pago */ .Y.findByPk(id, {
    include: pagoInclude,
    transaction
  });
  if (!pago) throw new _shared_utils_CustomError_js__WEBPACK_IMPORTED_MODULE_13__/* .NotFoundError */ .m_('Pago no encontrado', {
    id
  });
  await (0,_shared_utils_empresaAccess_js__WEBPACK_IMPORTED_MODULE_12__/* .assertEmpresaAsignada */ .Ky)(pago.empresa_id, userId);
  const historial = await loadHistorial(id, transaction);
  const aplicado = await aplicadoDePago(id, transaction);
  return {
    ...pago.toJSON(),
    historial,
    saldo_por_aplicar: desdeCentavos(centavos(pago.monto) - aplicado)
  };
}
async function listPagos(query, userId) {
  const scope = await (0,_shared_utils_empresaAccess_js__WEBPACK_IMPORTED_MODULE_12__/* .empresaScope */ .cR)(userId, query.empresa_id);
  const {
    page,
    limit,
    offset,
    where,
    order
  } = (0,_shared_utils_listQuery_js__WEBPACK_IMPORTED_MODULE_10__/* .parseListQuery */ .A)(query, {
    allowedFilters: ['estado', 'proveedor_id'],
    allowedSorts: ['id', 'fecha_pago', 'monto', 'folio'],
    defaultSort: [['id', 'DESC']]
  });
  if (scope.vacio) return {
    rows: [],
    count: 0,
    page,
    limit
  };
  where.empresa_id = scope.ids;
  if (query.search) where.folio = {
    [sequelize__WEBPACK_IMPORTED_MODULE_0__.Op.like]: `%${query.search}%`
  };
  const {
    rows,
    count
  } = await _models_pagos_js__WEBPACK_IMPORTED_MODULE_2__/* .Pago */ .Y.findAndCountAll({
    where,
    order,
    limit,
    offset,
    include: pagoIncludeBase
  });
  return {
    rows,
    count,
    page,
    limit
  };
}
async function createPago(data, userId) {
  await (0,_shared_utils_empresaAccess_js__WEBPACK_IMPORTED_MODULE_12__/* .assertEmpresaAsignada */ .Ky)(data.empresa_id, userId);
  const proveedor = await _models_proveedores_js__WEBPACK_IMPORTED_MODULE_7__/* .Proveedor */ .z.findByPk(data.proveedor_id);
  if (!proveedor) throw new _shared_utils_CustomError_js__WEBPACK_IMPORTED_MODULE_13__/* .NotFoundError */ .m_('Proveedor no encontrado', {
    id: data.proveedor_id
  });
  const moneda = data.moneda || 'MXN';
  const tipoCambio = moneda === 'MXN' ? 1 : data.tipo_cambio_mxn;
  if (!tipoCambio) {
    throw new _shared_utils_CustomError_js__WEBPACK_IMPORTED_MODULE_13__/* .ValidationError */ .yI('tipo_cambio_mxn es requerido para monedas distintas de MXN');
  }
  for (let attempt = 0; attempt < 5; attempt += 1) {
    try {
      return await _db_db_js__WEBPACK_IMPORTED_MODULE_1__/* ["default"] */ .A.transaction(async transaction => {
        const folio = await nextFolio(data.empresa_id, transaction);
        const pago = await _models_pagos_js__WEBPACK_IMPORTED_MODULE_2__/* .Pago */ .Y.create({
          empresa_id: data.empresa_id,
          proveedor_id: proveedor.id,
          folio,
          fecha_pago: data.fecha_pago,
          monto: data.monto,
          moneda,
          tipo_cambio_mxn: tipoCambio,
          metodo: data.metodo,
          referencia_bancaria: data.referencia_bancaria ?? null,
          estado: 'borrador',
          created_by: userId
        }, {
          transaction
        });
        await writeHistorial(pago.id, null, 'borrador', userId, 'Pago creado', transaction);
        return getPago(pago.id, userId, transaction);
      });
    } catch (error) {
      if (error?.name === 'SequelizeUniqueConstraintError' && attempt < 4) continue;
      throw (0,_shared_utils_toConflict_js__WEBPACK_IMPORTED_MODULE_11__/* .toConflict */ .w)(error, 'No se pudo generar el folio, intente de nuevo');
    }
  }
  throw new _shared_utils_CustomError_js__WEBPACK_IMPORTED_MODULE_13__/* .ConflictError */ .fK('No se pudo generar el folio, intente de nuevo');
}
async function updatePago(id, data, userId) {
  return _db_db_js__WEBPACK_IMPORTED_MODULE_1__/* ["default"] */ .A.transaction(async transaction => {
    const pago = await cargarPagoConLock(id, userId, transaction);
    if (pago.estado !== 'borrador') {
      throw new _shared_utils_CustomError_js__WEBPACK_IMPORTED_MODULE_13__/* .ConflictError */ .fK('Solo se puede editar un pago en borrador');
    }
    if (data.monto !== undefined) {
      const aplicado = await aplicadoDePago(pago.id, transaction);
      if (centavos(data.monto) < aplicado) {
        throw new _shared_utils_CustomError_js__WEBPACK_IMPORTED_MODULE_13__/* .ConflictError */ .fK('El monto no puede ser menor al total aplicado');
      }
    }
    for (const campo of ['fecha_pago', 'monto', 'metodo', 'referencia_bancaria']) {
      if (data[campo] !== undefined) pago[campo] = data[campo];
    }
    pago.updated_at = new Date();
    await pago.save({
      transaction
    });
    return getPago(pago.id, userId, transaction);
  });
}
async function aplicarPago(id, data, userId) {
  return _db_db_js__WEBPACK_IMPORTED_MODULE_1__/* ["default"] */ .A.transaction(async transaction => {
    const pago = await cargarPagoConLock(id, userId, transaction);
    if (pago.estado !== 'borrador') {
      throw new _shared_utils_CustomError_js__WEBPACK_IMPORTED_MODULE_13__/* .ConflictError */ .fK('Solo se pueden aplicar pagos en borrador');
    }
    const factura = await _models_facturas_proveedor_js__WEBPACK_IMPORTED_MODULE_5__/* .FacturaProveedor */ .R.findByPk(data.factura_id, {
      transaction,
      lock: transaction.LOCK.UPDATE
    });
    if (!factura) throw new _shared_utils_CustomError_js__WEBPACK_IMPORTED_MODULE_13__/* .NotFoundError */ .m_('Factura no encontrada', {
      id: data.factura_id
    });
    if (factura.estado !== 'aprobada' || Number(factura.empresa_id) !== Number(pago.empresa_id) || Number(factura.proveedor_id) !== Number(pago.proveedor_id) || (factura.moneda || 'MXN') !== pago.moneda) {
      throw new _shared_utils_CustomError_js__WEBPACK_IMPORTED_MODULE_13__/* .ValidationError */ .yI('El pago y la factura deben coincidir en empresa, proveedor y moneda; la factura debe estar aprobada');
    }
    const existente = await _models_aplicaciones_pago_js__WEBPACK_IMPORTED_MODULE_3__/* .AplicacionPago */ .v.findOne({
      where: {
        pago_id: pago.id,
        factura_id: factura.id
      },
      transaction
    });
    if (existente) {
      throw new _shared_utils_CustomError_js__WEBPACK_IMPORTED_MODULE_13__/* .ConflictError */ .fK('La factura ya está aplicada en este pago');
    }
    const montoC = centavos(data.monto_aplicado);
    const saldoFactura = await saldoFacturaCentavos(factura, transaction);
    const saldoPago = centavos(pago.monto) - (await aplicadoDePago(pago.id, transaction));
    if (montoC > saldoFactura || montoC > saldoPago) {
      throw new _shared_utils_CustomError_js__WEBPACK_IMPORTED_MODULE_13__/* .ConflictError */ .fK('La aplicación excede el saldo de la factura o del pago');
    }
    await _models_aplicaciones_pago_js__WEBPACK_IMPORTED_MODULE_3__/* .AplicacionPago */ .v.create({
      pago_id: pago.id,
      factura_id: factura.id,
      monto_aplicado: desdeCentavos(montoC),
      created_by: userId
    }, {
      transaction
    });
    return getPago(pago.id, userId, transaction);
  });
}
async function quitarAplicacion(pagoId, aplicacionId, userId) {
  return _db_db_js__WEBPACK_IMPORTED_MODULE_1__/* ["default"] */ .A.transaction(async transaction => {
    const pago = await cargarPagoConLock(pagoId, userId, transaction);
    if (pago.estado !== 'borrador') {
      throw new _shared_utils_CustomError_js__WEBPACK_IMPORTED_MODULE_13__/* .ConflictError */ .fK('Solo se pueden quitar aplicaciones de un pago en borrador');
    }
    const aplicacion = await _models_aplicaciones_pago_js__WEBPACK_IMPORTED_MODULE_3__/* .AplicacionPago */ .v.findOne({
      where: {
        id: aplicacionId,
        pago_id: pago.id
      },
      transaction,
      lock: transaction.LOCK.UPDATE
    });
    if (!aplicacion) throw new _shared_utils_CustomError_js__WEBPACK_IMPORTED_MODULE_13__/* .NotFoundError */ .m_('Aplicación no encontrada', {
      id: aplicacionId
    });
    await aplicacion.destroy({
      transaction
    });
    return getPago(pago.id, userId, transaction);
  });
}
async function procesarPago(id, userId) {
  return _db_db_js__WEBPACK_IMPORTED_MODULE_1__/* ["default"] */ .A.transaction(async transaction => {
    const pago = await cargarPagoConLock(id, userId, transaction);
    if (pago.estado !== 'borrador') {
      throw new _shared_utils_CustomError_js__WEBPACK_IMPORTED_MODULE_13__/* .ConflictError */ .fK('Solo se puede procesar un pago en borrador');
    }
    const aplicado = await aplicadoDePago(pago.id, transaction);
    if (aplicado !== centavos(pago.monto)) {
      throw new _shared_utils_CustomError_js__WEBPACK_IMPORTED_MODULE_13__/* .ConflictError */ .fK('El pago debe estar aplicado completamente para procesarse');
    }
    const anterior = pago.estado;
    pago.estado = 'procesado';
    pago.procesado_por = userId;
    pago.fecha_procesado = new Date();
    pago.updated_at = new Date();
    await pago.save({
      transaction
    });
    await writeHistorial(pago.id, anterior, 'procesado', userId, 'Pago procesado', transaction);
    return getPago(pago.id, userId, transaction);
  });
}
async function cancelarPago(id, motivo, userId) {
  return _db_db_js__WEBPACK_IMPORTED_MODULE_1__/* ["default"] */ .A.transaction(async transaction => {
    const pago = await cargarPagoConLock(id, userId, transaction);
    if (!['borrador', 'procesado'].includes(pago.estado)) {
      throw new _shared_utils_CustomError_js__WEBPACK_IMPORTED_MODULE_13__/* .ConflictError */ .fK('El pago ya está cancelado');
    }
    const anterior = pago.estado;
    pago.estado = 'cancelado';
    pago.cancelado_por = userId;
    pago.fecha_cancelado = new Date();
    pago.motivo_cancelacion = motivo;
    pago.updated_at = new Date();
    await pago.save({
      transaction
    });
    await writeHistorial(pago.id, anterior, 'cancelado', userId, motivo, transaction);
    return getPago(pago.id, userId, transaction);
  });
}
async function listFacturasDisponibles(query, userId) {
  const scope = await (0,_shared_utils_empresaAccess_js__WEBPACK_IMPORTED_MODULE_12__/* .empresaScope */ .cR)(userId, query.empresa_id);
  if (scope.vacio) return [];
  if (!query.proveedor_id || !query.moneda) {
    throw new _shared_utils_CustomError_js__WEBPACK_IMPORTED_MODULE_13__/* .ValidationError */ .yI('proveedor_id y moneda son requeridos');
  }
  const facturas = await _models_facturas_proveedor_js__WEBPACK_IMPORTED_MODULE_5__/* .FacturaProveedor */ .R.findAll({
    where: {
      empresa_id: scope.ids,
      proveedor_id: Number(query.proveedor_id),
      // Facturas legacy sin moneda capturada cuentan como MXN (igual que aplicarPago)
      ...(query.moneda === 'MXN' ? {
        [sequelize__WEBPACK_IMPORTED_MODULE_0__.Op.or]: [{
          moneda: 'MXN'
        }, {
          moneda: null
        }]
      } : {
        moneda: query.moneda
      }),
      estado: 'aprobada'
    },
    order: [['fecha_vencimiento', 'ASC']],
    include: [{
      model: _models_aplicaciones_pago_js__WEBPACK_IMPORTED_MODULE_3__/* .AplicacionPago */ .v,
      as: 'aplicacionesPago',
      attributes: ['id', 'pago_id', 'monto_aplicado'],
      include: [{
        model: _models_pagos_js__WEBPACK_IMPORTED_MODULE_2__/* .Pago */ .Y,
        as: 'pago',
        attributes: ['id', 'estado', 'folio']
      }]
    }]
  });
  return facturas.map(factura => {
    const aplicado = (factura.aplicacionesPago || []).filter(a => a.pago && a.pago.estado !== 'cancelado').reduce((acc, a) => acc + centavos(a.monto_aplicado), 0);
    const saldoC = centavos(factura.total) - aplicado;
    const json = factura.toJSON();
    delete json.aplicacionesPago;
    return {
      ...json,
      saldo: desdeCentavos(saldoC)
    };
  }).filter(f => f.saldo > 0);
}
__webpack_async_result__();
} catch(e) { __webpack_async_result__(e); } });

/***/ },

/***/ 8896
(__webpack_module__, __webpack_exports__, __webpack_require__) {

__webpack_require__.a(__webpack_module__, async (__webpack_handle_async_dependencies__, __webpack_async_result__) => { try {
/* harmony export */ __webpack_require__.d(__webpack_exports__, {
/* harmony export */   Fi: () => (/* binding */ listPresupuestos),
/* harmony export */   QL: () => (/* binding */ createPresupuesto),
/* harmony export */   VO: () => (/* binding */ deletePresupuesto),
/* harmony export */   bS: () => (/* binding */ updatePresupuesto),
/* harmony export */   gs: () => (/* binding */ getPresupuesto),
/* harmony export */   pG: () => (/* binding */ registrarMovimiento),
/* harmony export */   q: () => (/* binding */ listMovimientosPresupuesto)
/* harmony export */ });
/* unused harmony export listMovimientos */
/* unused harmony import specifier */ var sequelize;
/* unused harmony import specifier */ var MovimientoPresupuesto;
/* unused harmony import specifier */ var Usuario;
/* harmony import */ var _db_db_js__WEBPACK_IMPORTED_MODULE_0__ = __webpack_require__(9815);
/* harmony import */ var _models_presupuestos_centro_costo_js__WEBPACK_IMPORTED_MODULE_1__ = __webpack_require__(3356);
/* harmony import */ var _models_movimientos_presupuesto_js__WEBPACK_IMPORTED_MODULE_2__ = __webpack_require__(411);
/* harmony import */ var _models_centros_costos_js__WEBPACK_IMPORTED_MODULE_3__ = __webpack_require__(721);
/* harmony import */ var _models_empresas_js__WEBPACK_IMPORTED_MODULE_4__ = __webpack_require__(2625);
/* harmony import */ var _models_usuarios_js__WEBPACK_IMPORTED_MODULE_5__ = __webpack_require__(516);
/* harmony import */ var _shared_utils_listQuery_js__WEBPACK_IMPORTED_MODULE_6__ = __webpack_require__(3632);
/* harmony import */ var _shared_utils_empresaAccess_js__WEBPACK_IMPORTED_MODULE_7__ = __webpack_require__(3657);
/* harmony import */ var _shared_utils_toConflict_js__WEBPACK_IMPORTED_MODULE_8__ = __webpack_require__(997);
/* harmony import */ var _shared_utils_CustomError_js__WEBPACK_IMPORTED_MODULE_9__ = __webpack_require__(4835);
var __webpack_async_dependencies__ = __webpack_handle_async_dependencies__([_db_db_js__WEBPACK_IMPORTED_MODULE_0__, _models_presupuestos_centro_costo_js__WEBPACK_IMPORTED_MODULE_1__, _models_movimientos_presupuesto_js__WEBPACK_IMPORTED_MODULE_2__, _models_centros_costos_js__WEBPACK_IMPORTED_MODULE_3__, _models_empresas_js__WEBPACK_IMPORTED_MODULE_4__, _models_usuarios_js__WEBPACK_IMPORTED_MODULE_5__, _shared_utils_empresaAccess_js__WEBPACK_IMPORTED_MODULE_7__]);
([_db_db_js__WEBPACK_IMPORTED_MODULE_0__, _models_presupuestos_centro_costo_js__WEBPACK_IMPORTED_MODULE_1__, _models_movimientos_presupuesto_js__WEBPACK_IMPORTED_MODULE_2__, _models_centros_costos_js__WEBPACK_IMPORTED_MODULE_3__, _models_empresas_js__WEBPACK_IMPORTED_MODULE_4__, _models_usuarios_js__WEBPACK_IMPORTED_MODULE_5__, _shared_utils_empresaAccess_js__WEBPACK_IMPORTED_MODULE_7__] = __webpack_async_dependencies__.then ? (await __webpack_async_dependencies__)() : __webpack_async_dependencies__);










const presuInclude = [{
  model: _models_empresas_js__WEBPACK_IMPORTED_MODULE_4__.Empresa,
  as: 'empresa',
  attributes: ['id', 'nombre']
}, {
  model: _models_centros_costos_js__WEBPACK_IMPORTED_MODULE_3__/* .CentroCosto */ .K,
  as: 'centroCosto',
  attributes: ['id', 'clave', 'nombre']
}];
const withDisponible = presu => {
  const data = presu.toJSON ? presu.toJSON() : presu;
  const disponible = Number(data.monto_asignado) - Number(data.monto_reservado) - Number(data.monto_comprometido) - Number(data.monto_real);
  return {
    ...data,
    disponible
  };
};
async function listPresupuestos(query, userId) {
  const {
    page,
    limit,
    offset,
    where,
    order
  } = (0,_shared_utils_listQuery_js__WEBPACK_IMPORTED_MODULE_6__/* .parseListQuery */ .A)(query, {
    allowedFilters: ['anio', 'activo'],
    allowedSorts: ['id', 'anio', 'mes'],
    defaultSort: [['anio', 'DESC'], ['mes', 'DESC'], ['id', 'DESC']]
  });
  const scope = await (0,_shared_utils_empresaAccess_js__WEBPACK_IMPORTED_MODULE_7__/* .empresaScope */ .cR)(userId, query.empresa_id);
  if (scope.vacio) return {
    rows: [],
    count: 0,
    page,
    limit
  };
  where.empresa_id = scope.ids;
  const {
    rows,
    count
  } = await _models_presupuestos_centro_costo_js__WEBPACK_IMPORTED_MODULE_1__/* .PresupuestoCentroCosto */ .d.findAndCountAll({
    where,
    order,
    limit,
    offset,
    include: presuInclude
  });
  return {
    rows: rows.map(withDisponible),
    count,
    page,
    limit
  };
}
async function getPresupuesto(id, userId) {
  const presu = await _models_presupuestos_centro_costo_js__WEBPACK_IMPORTED_MODULE_1__/* .PresupuestoCentroCosto */ .d.findByPk(id, {
    include: presuInclude
  });
  if (!presu) throw new _shared_utils_CustomError_js__WEBPACK_IMPORTED_MODULE_9__/* .NotFoundError */ .m_('Presupuesto no encontrado', {
    id
  });
  await (0,_shared_utils_empresaAccess_js__WEBPACK_IMPORTED_MODULE_7__/* .assertEmpresaAsignada */ .Ky)(presu.empresa_id, userId);
  return withDisponible(presu);
}
async function createPresupuesto(data, userId) {
  const centro = await _models_centros_costos_js__WEBPACK_IMPORTED_MODULE_3__/* .CentroCosto */ .K.findOne({
    where: {
      id: data.centro_costo_id,
      empresa_id: data.empresa_id
    }
  });
  if (!centro) {
    throw new _shared_utils_CustomError_js__WEBPACK_IMPORTED_MODULE_9__/* .ValidationError */ .yI('El centro de costo no pertenece a la empresa');
  }
  await (0,_shared_utils_empresaAccess_js__WEBPACK_IMPORTED_MODULE_7__/* .assertEmpresaAsignada */ .Ky)(data.empresa_id, userId);
  let presu;
  try {
    presu = await _models_presupuestos_centro_costo_js__WEBPACK_IMPORTED_MODULE_1__/* .PresupuestoCentroCosto */ .d.create(data);
  } catch (error) {
    throw (0,_shared_utils_toConflict_js__WEBPACK_IMPORTED_MODULE_8__/* .toConflict */ .w)(error, 'Ya existe un presupuesto para ese centro y periodo');
  }
  return withDisponible(await _models_presupuestos_centro_costo_js__WEBPACK_IMPORTED_MODULE_1__/* .PresupuestoCentroCosto */ .d.findByPk(presu.id, {
    include: presuInclude
  }));
}
async function updatePresupuesto(id, data, userId) {
  return _db_db_js__WEBPACK_IMPORTED_MODULE_0__/* ["default"] */ .A.transaction(async transaction => {
    const presu = await _models_presupuestos_centro_costo_js__WEBPACK_IMPORTED_MODULE_1__/* .PresupuestoCentroCosto */ .d.findByPk(id, {
      transaction,
      lock: transaction.LOCK.UPDATE
    });
    if (!presu) throw new _shared_utils_CustomError_js__WEBPACK_IMPORTED_MODULE_9__/* .NotFoundError */ .m_('Presupuesto no encontrado', {
      id
    });
    await (0,_shared_utils_empresaAccess_js__WEBPACK_IMPORTED_MODULE_7__/* .assertEmpresaAsignada */ .Ky)(presu.empresa_id, userId);
    const consumo = Number(presu.monto_reservado) + Number(presu.monto_comprometido) + Number(presu.monto_real);
    if (data.monto_asignado !== undefined && data.monto_asignado < consumo) {
      throw new _shared_utils_CustomError_js__WEBPACK_IMPORTED_MODULE_9__/* .ConflictError */ .fK('La asignacion no puede ser menor que los montos reservados, comprometidos y reales');
    }
    if (data.activo === false && (Number(presu.monto_reservado) > 0 || Number(presu.monto_comprometido) > 0 || Number(presu.monto_real) > 0)) {
      throw new _shared_utils_CustomError_js__WEBPACK_IMPORTED_MODULE_9__/* .ConflictError */ .fK('No se puede desactivar un presupuesto con movimientos vigentes');
    }
    Object.assign(presu, data);
    presu.updated_at = new Date();
    await presu.save({
      transaction
    });
    const actualizado = await _models_presupuestos_centro_costo_js__WEBPACK_IMPORTED_MODULE_1__/* .PresupuestoCentroCosto */ .d.findByPk(presu.id, {
      include: presuInclude,
      transaction
    });
    return withDisponible(actualizado);
  });
}
async function deletePresupuesto(id, userId) {
  const presu = await _models_presupuestos_centro_costo_js__WEBPACK_IMPORTED_MODULE_1__/* .PresupuestoCentroCosto */ .d.findByPk(id);
  if (!presu) throw new _shared_utils_CustomError_js__WEBPACK_IMPORTED_MODULE_9__/* .NotFoundError */ .m_('Presupuesto no encontrado', {
    id
  });
  await (0,_shared_utils_empresaAccess_js__WEBPACK_IMPORTED_MODULE_7__/* .assertEmpresaAsignada */ .Ky)(presu.empresa_id, userId);
  return _db_db_js__WEBPACK_IMPORTED_MODULE_0__/* ["default"] */ .A.transaction(async transaction => {
    // Lock + recount dentro de la transacción: evita insert concurrente de
    // registrarMovimiento entre count y destroy (FK reject ->500)
    const actual = await _models_presupuestos_centro_costo_js__WEBPACK_IMPORTED_MODULE_1__/* .PresupuestoCentroCosto */ .d.findByPk(id, {
      transaction,
      lock: transaction.LOCK.UPDATE
    });
    const movimientos = await _models_movimientos_presupuesto_js__WEBPACK_IMPORTED_MODULE_2__/* .MovimientoPresupuesto */ .n.count({
      where: {
        presupuesto_id: actual.id
      },
      transaction
    });
    if (movimientos > 0) {
      throw new _shared_utils_CustomError_js__WEBPACK_IMPORTED_MODULE_9__/* .ConflictError */ .fK('No se puede eliminar un presupuesto con movimientos');
    }
    await actual.destroy({
      transaction
    });
    return actual;
  });
}
async function listMovimientos(page, limit, factura_id, orden_compra_id, tipo_movimiento, estado, fecha_desde, fecha_hasta, order_by, sort_dir) {
  page = Number(page) || 1;
  limit = Number(limit) || 20;
  if (page < 1) page = 1;
  if (limit < 1) limit = 20;
  const where = {};
  if (factura_id) where.factura_id = factura_id;
  if (orden_compra_id) where.orden_compra_id = orden_compra_id;
  if (tipo_movimiento) where.tipo = tipo_movimiento;
  if (estado) where.estado = estado;
  if (fecha_desde) where.fecha = {
    [sequelize.Op.gte]: fecha_desde
  };
  if (fecha_hasta) {
    if (where.fecha) {
      where.fecha[sequelize.Op.lte] = fecha_hasta;
    } else {
      where.fecha = {
        [sequelize.Op.lte]: fecha_hasta
      };
    }
  }
  const {
    rows,
    count
  } = await MovimientoPresupuesto.findAndCountAll({
    where,
    include: [{
      model: Usuario,
      as: 'usuario',
      attributes: ['id', 'nombre_completo']
    }],
    order: order_by ? [[order_by, sort_dir || 'DESC']] : [['created_at', 'DESC']],
    limit,
    offset: (page - 1) * limit
  });
  return {
    data: rows.map(m => ({
      id: m.id,
      tipo: m.tipo,
      presupuesto_id: m.presupuesto_id,
      orden_compra_id: m.orden_compra_id,
      entidad: m.entidad,
      entidad_id: m.entidad_id,
      monto: m.monto,
      usuario: m.usuario ? m.usuario.nombre_completo : null,
      comentario: m.comentario,
      fecha: m.fecha ? m.fecha.format ? m.fecha.format('YYYY-MM-DD') : m.fecha : null
    })),
    meta: {
      page,
      limit,
      total: count,
      pages: Math.ceil(count / limit)
    }
  };
}
async function listMovimientosPresupuesto(presupuestoId, userId) {
  const presupuesto = await _models_presupuestos_centro_costo_js__WEBPACK_IMPORTED_MODULE_1__/* .PresupuestoCentroCosto */ .d.findByPk(presupuestoId);
  if (!presupuesto) {
    throw new _shared_utils_CustomError_js__WEBPACK_IMPORTED_MODULE_9__/* .NotFoundError */ .m_('Presupuesto no encontrado', {
      id: presupuestoId
    });
  }
  await (0,_shared_utils_empresaAccess_js__WEBPACK_IMPORTED_MODULE_7__/* .assertEmpresaAsignada */ .Ky)(presupuesto.empresa_id, userId);
  const movimientos = await _models_movimientos_presupuesto_js__WEBPACK_IMPORTED_MODULE_2__/* .MovimientoPresupuesto */ .n.findAll({
    where: {
      presupuesto_id: presupuesto.id
    },
    include: [{
      model: _models_usuarios_js__WEBPACK_IMPORTED_MODULE_5__/* .Usuario */ .P,
      as: 'usuario',
      attributes: ['id', 'nombre_completo']
    }],
    order: [['created_at', 'DESC']]
  });
  return movimientos.map(movimiento => ({
    id: movimiento.id,
    tipo: movimiento.tipo,
    presupuesto_id: movimiento.presupuesto_id,
    orden_compra_id: movimiento.orden_compra_id,
    entidad: movimiento.entidad,
    entidad_id: movimiento.entidad_id,
    monto: movimiento.monto,
    usuario: movimiento.usuario ? {
      id: movimiento.usuario.id,
      nombre_completo: movimiento.usuario.nombre_completo
    } : null,
    comentario: movimiento.comentario,
    created_at: movimiento.created_at
  }));
}
const MOVIMIENTO_MENSAJES = {
  reservado: 'El movimiento excede el presupuesto disponible',
  liberacion_reserva: 'La liberacion excede la reserva existente',
  reserva_a_compromiso: 'La conversion excede la reserva existente',
  comprometido: 'El movimiento excede el presupuesto disponible',
  liberacion_compromiso: 'La liberacion excede el compromiso existente',
  comprometido_a_real: 'El monto real excede el compromiso y el presupuesto disponible'
};
async function registrarMovimiento(data, transaction) {
  const monto = Number(data.monto);
  if (!(monto > 0)) {
    throw new _shared_utils_CustomError_js__WEBPACK_IMPORTED_MODULE_9__/* .ValidationError */ .yI('El monto del movimiento debe ser mayor que cero');
  }
  const presu = await _models_presupuestos_centro_costo_js__WEBPACK_IMPORTED_MODULE_1__/* .PresupuestoCentroCosto */ .d.findByPk(data.presupuesto_id, {
    transaction,
    lock: transaction.LOCK.UPDATE
  });
  if (!presu) throw new _shared_utils_CustomError_js__WEBPACK_IMPORTED_MODULE_9__/* .NotFoundError */ .m_('Presupuesto no encontrado', {
    id: data.presupuesto_id
  });
  const asignado = Number(presu.monto_asignado);
  const reservado = Number(presu.monto_reservado);
  const comprometido = Number(presu.monto_comprometido);
  const real = Number(presu.monto_real);
  const disponible = asignado - reservado - comprometido - real;
  const activo = presu.activo === true || presu.activo === 1;
  const falla = tipo => new _shared_utils_CustomError_js__WEBPACK_IMPORTED_MODULE_9__/* .ValidationError */ .yI(MOVIMIENTO_MENSAJES[tipo] || 'Movimiento invalido');
  switch (data.tipo) {
    case 'reservado':
      if (!activo || disponible < monto) throw falla('reservado');
      presu.monto_reservado = reservado + monto;
      break;
    case 'liberacion_reserva':
      if (reservado < monto) throw falla('liberacion_reserva');
      presu.monto_reservado = reservado - monto;
      break;
    case 'reserva_a_compromiso':
      if (reservado < monto) throw falla('reserva_a_compromiso');
      presu.monto_reservado = reservado - monto;
      presu.monto_comprometido = comprometido + monto;
      break;
    case 'comprometido':
      if (!activo || disponible < monto) throw falla('comprometido');
      presu.monto_comprometido = comprometido + monto;
      break;
    case 'liberacion_compromiso':
      if (comprometido < monto) throw falla('liberacion_compromiso');
      presu.monto_comprometido = comprometido - monto;
      break;
    case 'comprometido_a_real':
      if (!(comprometido >= monto || disponible >= monto - comprometido)) {
        throw falla('comprometido_a_real');
      }
      presu.monto_comprometido = Math.max(comprometido - monto, 0);
      presu.monto_real = real + monto;
      break;
    default:
      throw new _shared_utils_CustomError_js__WEBPACK_IMPORTED_MODULE_9__/* .ValidationError */ .yI('Tipo de movimiento invalido');
  }
  presu.updated_at = new Date();
  await presu.save({
    transaction
  });
  return _models_movimientos_presupuesto_js__WEBPACK_IMPORTED_MODULE_2__/* .MovimientoPresupuesto */ .n.create({
    presupuesto_id: data.presupuesto_id,
    orden_compra_id: data.orden_compra_id ?? null,
    tipo: data.tipo,
    entidad: data.entidad,
    entidad_id: data.entidad_id,
    monto,
    usuario_id: data.usuario_id,
    comentario: data.comentario ?? null
  }, {
    transaction
  });
}
__webpack_async_result__();
} catch(e) { __webpack_async_result__(e); } });

/***/ },

/***/ 2314
(__webpack_module__, __webpack_exports__, __webpack_require__) {

__webpack_require__.a(__webpack_module__, async (__webpack_handle_async_dependencies__, __webpack_async_result__) => { try {
/* harmony export */ __webpack_require__.d(__webpack_exports__, {
/* harmony export */   BY: () => (/* binding */ createRecepcion),
/* harmony export */   c2: () => (/* binding */ updateRecepcion),
/* harmony export */   l_: () => (/* binding */ recepcionesOpcionesOrdenes),
/* harmony export */   uM: () => (/* binding */ deleteRecepcion),
/* harmony export */   vO: () => (/* binding */ getRecepcion),
/* harmony export */   xS: () => (/* binding */ listRecepciones)
/* harmony export */ });
/* harmony import */ var sequelize__WEBPACK_IMPORTED_MODULE_0__ = __webpack_require__(8265);
/* harmony import */ var _db_db_js__WEBPACK_IMPORTED_MODULE_1__ = __webpack_require__(9815);
/* harmony import */ var _models_recepciones_js__WEBPACK_IMPORTED_MODULE_2__ = __webpack_require__(6087);
/* harmony import */ var _models_conceptos_recepcion_js__WEBPACK_IMPORTED_MODULE_3__ = __webpack_require__(2614);
/* harmony import */ var _models_ordenes_compra_js__WEBPACK_IMPORTED_MODULE_4__ = __webpack_require__(4146);
/* harmony import */ var _models_conceptos_orden_compra_js__WEBPACK_IMPORTED_MODULE_5__ = __webpack_require__(6137);
/* harmony import */ var _models_solicitudes_compras_js__WEBPACK_IMPORTED_MODULE_6__ = __webpack_require__(9259);
/* harmony import */ var _models_proveedores_js__WEBPACK_IMPORTED_MODULE_7__ = __webpack_require__(247);
/* harmony import */ var _models_almacenes_js__WEBPACK_IMPORTED_MODULE_8__ = __webpack_require__(5306);
/* harmony import */ var _models_productos_js__WEBPACK_IMPORTED_MODULE_9__ = __webpack_require__(8780);
/* harmony import */ var _models_movimientos_inventario_js__WEBPACK_IMPORTED_MODULE_10__ = __webpack_require__(569);
/* harmony import */ var _inventario_services_existencias_service_js__WEBPACK_IMPORTED_MODULE_11__ = __webpack_require__(986);
/* harmony import */ var _models_usuarios_js__WEBPACK_IMPORTED_MODULE_12__ = __webpack_require__(516);
/* harmony import */ var _models_historial_estados_js__WEBPACK_IMPORTED_MODULE_13__ = __webpack_require__(9808);
/* harmony import */ var _shared_utils_listQuery_js__WEBPACK_IMPORTED_MODULE_14__ = __webpack_require__(3632);
/* harmony import */ var _shared_utils_empresaAccess_js__WEBPACK_IMPORTED_MODULE_15__ = __webpack_require__(3657);
/* harmony import */ var _shared_utils_CustomError_js__WEBPACK_IMPORTED_MODULE_16__ = __webpack_require__(4835);
var __webpack_async_dependencies__ = __webpack_handle_async_dependencies__([_db_db_js__WEBPACK_IMPORTED_MODULE_1__, _models_recepciones_js__WEBPACK_IMPORTED_MODULE_2__, _models_conceptos_recepcion_js__WEBPACK_IMPORTED_MODULE_3__, _models_ordenes_compra_js__WEBPACK_IMPORTED_MODULE_4__, _models_conceptos_orden_compra_js__WEBPACK_IMPORTED_MODULE_5__, _models_solicitudes_compras_js__WEBPACK_IMPORTED_MODULE_6__, _models_proveedores_js__WEBPACK_IMPORTED_MODULE_7__, _models_almacenes_js__WEBPACK_IMPORTED_MODULE_8__, _models_productos_js__WEBPACK_IMPORTED_MODULE_9__, _models_movimientos_inventario_js__WEBPACK_IMPORTED_MODULE_10__, _inventario_services_existencias_service_js__WEBPACK_IMPORTED_MODULE_11__, _models_usuarios_js__WEBPACK_IMPORTED_MODULE_12__, _models_historial_estados_js__WEBPACK_IMPORTED_MODULE_13__, _shared_utils_empresaAccess_js__WEBPACK_IMPORTED_MODULE_15__]);
([_db_db_js__WEBPACK_IMPORTED_MODULE_1__, _models_recepciones_js__WEBPACK_IMPORTED_MODULE_2__, _models_conceptos_recepcion_js__WEBPACK_IMPORTED_MODULE_3__, _models_ordenes_compra_js__WEBPACK_IMPORTED_MODULE_4__, _models_conceptos_orden_compra_js__WEBPACK_IMPORTED_MODULE_5__, _models_solicitudes_compras_js__WEBPACK_IMPORTED_MODULE_6__, _models_proveedores_js__WEBPACK_IMPORTED_MODULE_7__, _models_almacenes_js__WEBPACK_IMPORTED_MODULE_8__, _models_productos_js__WEBPACK_IMPORTED_MODULE_9__, _models_movimientos_inventario_js__WEBPACK_IMPORTED_MODULE_10__, _inventario_services_existencias_service_js__WEBPACK_IMPORTED_MODULE_11__, _models_usuarios_js__WEBPACK_IMPORTED_MODULE_12__, _models_historial_estados_js__WEBPACK_IMPORTED_MODULE_13__, _shared_utils_empresaAccess_js__WEBPACK_IMPORTED_MODULE_15__] = __webpack_async_dependencies__.then ? (await __webpack_async_dependencies__)() : __webpack_async_dependencies__);

















const writeHistorialRecepcion = (entidad, entidadId, anterior, nuevo, userId, comentario, transaction) => _models_historial_estados_js__WEBPACK_IMPORTED_MODULE_13__/* .HistorialEstado */ .c.create({
  entidad,
  entidad_id: entidadId,
  estado_anterior: anterior,
  estado_nuevo: nuevo,
  usuario_id: userId,
  comentario: comentario ?? null
}, {
  transaction
});
const nextFolioRecepcion = async transaction => {
  const year = new Date().getFullYear();
  // SQL crudo a propósito: incluye filas soft-deleted para no reusar folios
  const [rows] = await _db_db_js__WEBPACK_IMPORTED_MODULE_1__/* ["default"] */ .A.query('SELECT folio FROM recepciones WHERE folio LIKE :pat', {
    replacements: {
      pat: `REC-${year}-%`
    },
    transaction
  });
  const max = rows.reduce((acc, row) => {
    const n = Number(String(row.folio).split('-')[2]);
    return Number.isInteger(n) && n > acc ? n : acc;
  }, 0);
  return `REC-${year}-${String(max + 1).padStart(4, '0')}`;
};
const esUniqueFolio = error => {
  if (error?.name !== 'SequelizeUniqueConstraintError') return false;
  const paths = [...Object.keys(error.fields || {}), ...(error.errors || []).map(item => item.path)];
  return paths.includes('folio') || String(error.original?.sqlMessage || error.message || '').includes('uq_recepciones_folio');
};

// Ruling R1: pendiente = cantidad - Σ cantidad_recibida (recepciones vivas NO rechazadas)
const recibidoExcluyendo = async (conceptoOrdenId, ordenId, excludeId, transaction) => {
  const [rows] = await _db_db_js__WEBPACK_IMPORTED_MODULE_1__/* ["default"] */ .A.query(`SELECT COALESCE(SUM(cr.cantidad_recibida), 0) AS recibido
     FROM conceptos_recepcion cr
     JOIN recepciones r ON r.id = cr.recepcion_id
     WHERE cr.concepto_orden_id = :co
       AND r.orden_compra_id = :ord
       AND r.estado <> 'rechazada'
       AND r.deleted_at IS NULL
       AND (:excl IS NULL OR r.id <> :excl)`, {
    replacements: {
      co: conceptoOrdenId,
      ord: ordenId,
      excl: excludeId ?? null
    },
    transaction
  });
  return Number(rows[0].recibido);
};
const pendienteDe = async (concepto, ordenId, excludeId, transaction) => {
  const recibido = await recibidoExcluyendo(concepto.id, ordenId, excludeId, transaction);
  // centavos: comparación entera, sin drift de float
  return Math.round(Number(concepto.cantidad) * 100) - Math.round(recibido * 100);
};

// Estado siempre auto: rechazada = ninguna línea recibida; completa = cobertura acumulada
// de la OC (las otras recepciones + las propias); si no, parcial
const recalcularEstado = async (recepcion, transaction) => {
  const lineas = await _models_conceptos_recepcion_js__WEBPACK_IMPORTED_MODULE_3__/* .ConceptoRecepcion */ .E.findAll({
    where: {
      recepcion_id: recepcion.id
    },
    transaction
  });
  const conRecibido = lineas.some(l => Number(l.cantidad_recibida) > 0);
  if (!conRecibido) return 'rechazada';
  const conceptos = await _models_conceptos_orden_compra_js__WEBPACK_IMPORTED_MODULE_5__/* .ConceptoOrdenCompra */ .C.findAll({
    where: {
      orden_compra_id: recepcion.orden_compra_id
    },
    transaction
  });
  for (const concepto of conceptos) {
    const propias = lineas.filter(l => l.concepto_orden_id === concepto.id).reduce((acc, l) => acc + Number(l.cantidad_recibida), 0);
    const ajenas = await recibidoExcluyendo(concepto.id, recepcion.orden_compra_id, recepcion.id, transaction);
    const ordenadoC = Math.round(Number(concepto.cantidad) * 100);
    const recibidoC = Math.round(propias * 100) + Math.round(ajenas * 100);
    if (recibidoC < ordenadoC) return 'parcial';
  }
  return 'completa';
};
const cargarOrdenEnviada = async (ordenId, userId, transaction, mensaje = 'Solo se permiten recepciones para ordenes enviadas') => {
  const orden = await _models_ordenes_compra_js__WEBPACK_IMPORTED_MODULE_4__/* .OrdenCompra */ .r.findByPk(ordenId, {
    include: [{
      model: _models_solicitudes_compras_js__WEBPACK_IMPORTED_MODULE_6__/* .SolicitudCompra */ .P,
      as: 'solicitud',
      attributes: ['id', 'empresa_id', 'centro_costo_id']
    }],
    transaction,
    lock: transaction.LOCK.UPDATE
  });
  if (!orden) throw new _shared_utils_CustomError_js__WEBPACK_IMPORTED_MODULE_16__/* .NotFoundError */ .m_('Orden no encontrada', {
    id: ordenId
  });
  await (0,_shared_utils_empresaAccess_js__WEBPACK_IMPORTED_MODULE_15__/* .assertEmpresaAsignada */ .Ky)(orden.solicitud.empresa_id, userId);
  if (orden.estado !== 'enviada') {
    throw new _shared_utils_CustomError_js__WEBPACK_IMPORTED_MODULE_16__/* .ConflictError */ .fK(mensaje);
  }
  return orden;
};
const assertAlmacenDeOrden = async (almacenId, orden, transaction) => {
  if (almacenId == null) return;
  const almacen = await _models_almacenes_js__WEBPACK_IMPORTED_MODULE_8__/* .Almacen */ .C.findByPk(almacenId, {
    transaction
  });
  if (!almacen || !almacen.activo || Number(almacen.empresa_id) !== Number(orden.solicitud.empresa_id)) {
    throw new _shared_utils_CustomError_js__WEBPACK_IMPORTED_MODULE_16__/* .ValidationError */ .yI('El almacén no pertenece a la empresa de la orden');
  }
};
const round4 = n => Math.round(Number(n) * 10000) / 10000;

// Entrada de inventario por linea recibida de producto con control (misma tx que la recepcion):
// servicio o producto sin control no genera movimiento; cantidad 0 tampoco.
const registrarEntradasInventario = async ({
  conceptosCreados,
  conceptosOrden,
  orden,
  almacenId,
  userId,
  transaction
}) => {
  const ordenPorId = new Map(conceptosOrden.map(c => [c.id, c]));
  const candidatas = conceptosCreados.map(creado => ({
    creado,
    conceptoOrden: ordenPorId.get(creado.concepto_orden_id)
  })).filter(({
    creado,
    conceptoOrden
  }) => conceptoOrden?.tipo_concepto === 'producto' && conceptoOrden.producto_id && Number(creado.cantidad_recibida) > 0);
  if (!candidatas.length) return 0;
  const productos = await _models_productos_js__WEBPACK_IMPORTED_MODULE_9__/* .Producto */ .z.findAll({
    where: {
      id: [...new Set(candidatas.map(l => l.conceptoOrden.producto_id))]
    },
    attributes: ['id', 'controla_inventario'],
    transaction
  });
  const controlIds = new Set(productos.filter(p => p.controla_inventario).map(p => p.id));
  const lineas = candidatas.filter(l => controlIds.has(l.conceptoOrden.producto_id));
  if (!lineas.length) return 0;
  if (almacenId == null) {
    throw new _shared_utils_CustomError_js__WEBPACK_IMPORTED_MODULE_16__/* .ValidationError */ .yI('El almacén es requerido para productos inventariables');
  }
  const tipoCambio = Number(orden.tipo_cambio_mxn || 1);
  for (const {
    creado,
    conceptoOrden
  } of lineas) {
    const cantidad = Number(creado.cantidad_recibida);
    const costoUnitario = round4(Number(conceptoOrden.precio_unitario) * tipoCambio);
    await _models_movimientos_inventario_js__WEBPACK_IMPORTED_MODULE_10__/* .MovimientoInventario */ .T.create({
      almacen_id: almacenId,
      producto_id: conceptoOrden.producto_id,
      tipo: 'entrada',
      cantidad,
      costo_unitario_mxn: costoUnitario,
      concepto_recepcion_id: creado.id,
      centro_costo_id: orden.solicitud?.centro_costo_id ?? null,
      usuario_id: userId
    }, {
      transaction
    });
    await (0,_inventario_services_existencias_service_js__WEBPACK_IMPORTED_MODULE_11__/* .sumarExistencia */ ._)(almacenId, conceptoOrden.producto_id, cantidad, transaction, costoUnitario);
  }
  return lineas.length;
};

// Recepcion con movimientos ya posteo stock: conceptos/almacen quedan bloqueados
// (update destruye y recrea conceptos); corregir via ajustes de inventario.
const assertRecepcionSinInventario = async (recepcionId, transaction) => {
  const conceptos = await _models_conceptos_recepcion_js__WEBPACK_IMPORTED_MODULE_3__/* .ConceptoRecepcion */ .E.findAll({
    where: {
      recepcion_id: recepcionId
    },
    attributes: ['id'],
    transaction
  });
  if (!conceptos.length) return;
  const conMovimientos = await _models_movimientos_inventario_js__WEBPACK_IMPORTED_MODULE_10__/* .MovimientoInventario */ .T.count({
    where: {
      concepto_recepcion_id: conceptos.map(c => c.id)
    },
    transaction
  });
  if (conMovimientos > 0) {
    throw new _shared_utils_CustomError_js__WEBPACK_IMPORTED_MODULE_16__/* .ConflictError */ .fK('La recepción ya generó movimientos de inventario; corrija con ajustes');
  }
};
const validarLineas = async (orden, lineas, excludeId, transaction) => {
  const ids = lineas.map(l => l.concepto_orden_id);
  if (new Set(ids).size !== ids.length) {
    throw new _shared_utils_CustomError_js__WEBPACK_IMPORTED_MODULE_16__/* .ValidationError */ .yI('No se puede repetir un concepto en la recepción');
  }
  const conceptos = await _models_conceptos_orden_compra_js__WEBPACK_IMPORTED_MODULE_5__/* .ConceptoOrdenCompra */ .C.findAll({
    where: {
      id: ids,
      orden_compra_id: orden.id
    },
    transaction
  });
  if (conceptos.length !== new Set(ids).size) {
    throw new _shared_utils_CustomError_js__WEBPACK_IMPORTED_MODULE_16__/* .ValidationError */ .yI('Los conceptos deben pertenecer a la orden');
  }
  for (const linea of lineas) {
    const concepto = conceptos.find(c => c.id === linea.concepto_orden_id);
    const pendienteC = await pendienteDe(concepto, orden.id, excludeId, transaction);
    const recibidaC = Math.round(Number(linea.cantidad_recibida) * 100);
    if (recibidaC > pendienteC) {
      throw new _shared_utils_CustomError_js__WEBPACK_IMPORTED_MODULE_16__/* .ValidationError */ .yI('La cantidad recibida excede la cantidad ordenada');
    }
  }
  return conceptos;
};
const recepcionInclude = [{
  model: _models_ordenes_compra_js__WEBPACK_IMPORTED_MODULE_4__/* .OrdenCompra */ .r,
  as: 'orden',
  attributes: ['id', 'folio', 'estado', 'solicitud_id']
}, {
  model: _models_usuarios_js__WEBPACK_IMPORTED_MODULE_12__/* .Usuario */ .P,
  as: 'recibidoPor',
  attributes: ['id', 'nombre_completo']
}, {
  model: _models_almacenes_js__WEBPACK_IMPORTED_MODULE_8__/* .Almacen */ .C,
  as: 'almacen',
  attributes: ['id', 'codigo', 'nombre']
}, {
  model: _models_conceptos_recepcion_js__WEBPACK_IMPORTED_MODULE_3__/* .ConceptoRecepcion */ .E,
  as: 'conceptos'
}];
async function createRecepcion(data, userId) {
  for (let intento = 0; intento < 2; intento += 1) {
    try {
      return await _db_db_js__WEBPACK_IMPORTED_MODULE_1__/* ["default"] */ .A.transaction(async transaction => {
        const orden = await cargarOrdenEnviada(data.orden_compra_id, userId, transaction);
        await assertAlmacenDeOrden(data.almacen_id, orden, transaction);
        const conceptosOrden = await validarLineas(orden, data.conceptos, null, transaction);
        const folio = await nextFolioRecepcion(transaction);
        const recepcion = await _models_recepciones_js__WEBPACK_IMPORTED_MODULE_2__/* .Recepcion */ .f.create({
          orden_compra_id: orden.id,
          almacen_id: data.almacen_id ?? null,
          folio,
          fecha_recepcion: data.fecha_recepcion,
          observaciones: data.observaciones ?? null,
          recibido_por: userId,
          estado: 'parcial'
        }, {
          transaction
        });
        const conceptosCreados = await _models_conceptos_recepcion_js__WEBPACK_IMPORTED_MODULE_3__/* .ConceptoRecepcion */ .E.bulkCreate(data.conceptos.map(linea => ({
          ...linea,
          recepcion_id: recepcion.id,
          orden_compra_id: orden.id
        })), {
          transaction
        });
        await registrarEntradasInventario({
          conceptosCreados,
          conceptosOrden,
          orden,
          almacenId: data.almacen_id ?? null,
          userId,
          transaction
        });
        const estado = await recalcularEstado(recepcion, transaction);
        recepcion.estado = estado;
        recepcion.updated_at = new Date();
        await recepcion.save({
          transaction
        });
        await writeHistorialRecepcion('recepcion', recepcion.id, null, estado, userId, 'Recepcion creada', transaction);
        return getRecepcion(recepcion.id, userId, transaction);
      });
    } catch (error) {
      // Retry outside transaction: REPEATABLE-READ keeps MAX(folio) snapshot stale
      // after a concurrent insert, so retrying inside the same tx repeats collision.
      if (esUniqueFolio(error) && intento === 0) continue;
      if (esUniqueFolio(error)) {
        throw new _shared_utils_CustomError_js__WEBPACK_IMPORTED_MODULE_16__/* .ConflictError */ .fK('No se pudo generar el folio, intente de nuevo');
      }
      throw error;
    }
  }
  throw new _shared_utils_CustomError_js__WEBPACK_IMPORTED_MODULE_16__/* .ConflictError */ .fK('No se pudo generar el folio, intente de nuevo');
}
async function updateRecepcion(id, data, userId) {
  return _db_db_js__WEBPACK_IMPORTED_MODULE_1__/* ["default"] */ .A.transaction(async transaction => {
    const recepcion = await _models_recepciones_js__WEBPACK_IMPORTED_MODULE_2__/* .Recepcion */ .f.findByPk(id, {
      transaction,
      lock: transaction.LOCK.UPDATE
    });
    if (!recepcion) throw new _shared_utils_CustomError_js__WEBPACK_IMPORTED_MODULE_16__/* .NotFoundError */ .m_('Recepcion no encontrada', {
      id
    });
    const orden = await cargarOrdenEnviada(recepcion.orden_compra_id, userId, transaction, 'Solo se pueden modificar recepciones de ordenes enviadas');
    // paridad trg_recepciones_validacion_bu (la orden ya está lockeada arriba)

    const cambiaAlmacen = data.almacen_id !== undefined && String(data.almacen_id ?? '') !== String(recepcion.almacen_id ?? '');
    if (data.conceptos || cambiaAlmacen) {
      await assertRecepcionSinInventario(recepcion.id, transaction);
    }
    if (data.almacen_id !== undefined) {
      await assertAlmacenDeOrden(data.almacen_id, orden, transaction);
      recepcion.almacen_id = data.almacen_id;
    }
    if (data.conceptos) {
      await validarLineas(orden, data.conceptos, recepcion.id, transaction);
      await _models_conceptos_recepcion_js__WEBPACK_IMPORTED_MODULE_3__/* .ConceptoRecepcion */ .E.destroy({
        where: {
          recepcion_id: recepcion.id
        },
        force: true,
        transaction
      });
      await _models_conceptos_recepcion_js__WEBPACK_IMPORTED_MODULE_3__/* .ConceptoRecepcion */ .E.bulkCreate(data.conceptos.map(linea => ({
        ...linea,
        recepcion_id: recepcion.id,
        orden_compra_id: orden.id
      })), {
        transaction
      });
    }
    const anterior = recepcion.estado;
    const estado = await recalcularEstado(recepcion, transaction);
    if (data.observaciones !== undefined) recepcion.observaciones = data.observaciones;
    recepcion.estado = estado;
    recepcion.updated_at = new Date();
    await recepcion.save({
      transaction
    });
    if (estado !== anterior) {
      await writeHistorialRecepcion('recepcion', recepcion.id, anterior, estado, userId, null, transaction);
    }
    return getRecepcion(recepcion.id, userId, transaction);
  });
}
async function deleteRecepcion(id, userId) {
  return _db_db_js__WEBPACK_IMPORTED_MODULE_1__/* ["default"] */ .A.transaction(async transaction => {
    const recepcion = await _models_recepciones_js__WEBPACK_IMPORTED_MODULE_2__/* .Recepcion */ .f.findByPk(id, {
      transaction,
      lock: transaction.LOCK.UPDATE
    });
    if (!recepcion) throw new _shared_utils_CustomError_js__WEBPACK_IMPORTED_MODULE_16__/* .NotFoundError */ .m_('Recepcion no encontrada', {
      id
    });
    await cargarOrdenEnviada(recepcion.orden_compra_id, userId, transaction, 'Solo se pueden modificar recepciones de ordenes enviadas');
    await assertRecepcionSinInventario(recepcion.id, transaction);
    // sin delete físico (paridad trg_recepciones_validacion_bd): soft-delete
    await recepcion.destroy({
      transaction
    });
    return {
      id: recepcion.id
    };
  });
}
async function getRecepcion(id, userId, transaction) {
  const recepcion = await _models_recepciones_js__WEBPACK_IMPORTED_MODULE_2__/* .Recepcion */ .f.findByPk(id, {
    include: [{
      model: _models_ordenes_compra_js__WEBPACK_IMPORTED_MODULE_4__/* .OrdenCompra */ .r,
      as: 'orden',
      attributes: ['id', 'folio', 'estado', 'solicitud_id'],
      include: [{
        model: _models_solicitudes_compras_js__WEBPACK_IMPORTED_MODULE_6__/* .SolicitudCompra */ .P,
        as: 'solicitud',
        attributes: ['id', 'empresa_id']
      }]
    }, {
      model: _models_usuarios_js__WEBPACK_IMPORTED_MODULE_12__/* .Usuario */ .P,
      as: 'recibidoPor',
      attributes: ['id', 'nombre_completo']
    }, {
      model: _models_almacenes_js__WEBPACK_IMPORTED_MODULE_8__/* .Almacen */ .C,
      as: 'almacen',
      attributes: ['id', 'codigo', 'nombre']
    }, {
      model: _models_conceptos_recepcion_js__WEBPACK_IMPORTED_MODULE_3__/* .ConceptoRecepcion */ .E,
      as: 'conceptos',
      include: [{
        model: _models_conceptos_orden_compra_js__WEBPACK_IMPORTED_MODULE_5__/* .ConceptoOrdenCompra */ .C,
        as: 'conceptoOrden',
        attributes: ['id', 'descripcion', 'cantidad']
      }]
    }],
    transaction
  });
  if (!recepcion) throw new _shared_utils_CustomError_js__WEBPACK_IMPORTED_MODULE_16__/* .NotFoundError */ .m_('Recepcion no encontrada', {
    id
  });
  await (0,_shared_utils_empresaAccess_js__WEBPACK_IMPORTED_MODULE_15__/* .assertEmpresaAsignada */ .Ky)(recepcion.orden.solicitud.empresa_id, userId);
  const historial = await _models_historial_estados_js__WEBPACK_IMPORTED_MODULE_13__/* .HistorialEstado */ .c.findAll({
    where: {
      entidad: 'recepcion',
      entidad_id: recepcion.id
    },
    order: [['fecha', 'DESC'], ['id', 'DESC']],
    transaction
  });
  return {
    ...recepcion.toJSON(),
    historial
  };
}
async function listRecepciones(query, userId) {
  const scope = await (0,_shared_utils_empresaAccess_js__WEBPACK_IMPORTED_MODULE_15__/* .empresaScope */ .cR)(userId, query.empresa_id);
  const {
    page,
    limit,
    offset,
    where,
    order
  } = (0,_shared_utils_listQuery_js__WEBPACK_IMPORTED_MODULE_14__/* .parseListQuery */ .A)(query, {
    allowedFilters: ['estado', 'orden_compra_id'],
    allowedSorts: ['id', 'fecha_recepcion', 'folio'],
    defaultSort: [['id', 'DESC']]
  });
  if (scope.vacio) return {
    rows: [],
    count: 0,
    page,
    limit
  };
  const ordenes = await _models_ordenes_compra_js__WEBPACK_IMPORTED_MODULE_4__/* .OrdenCompra */ .r.findAll({
    attributes: ['id'],
    include: [{
      model: _models_solicitudes_compras_js__WEBPACK_IMPORTED_MODULE_6__/* .SolicitudCompra */ .P,
      as: 'solicitud',
      attributes: [],
      required: true,
      where: {
        empresa_id: scope.ids
      }
    }]
  });
  const ordenIds = ordenes.map(o => o.id);
  if (!ordenIds.length) return {
    rows: [],
    count: 0,
    page,
    limit
  };
  if (query.orden_compra_id) {
    const requested = Number(query.orden_compra_id);
    if (!ordenIds.includes(requested)) return {
      rows: [],
      count: 0,
      page,
      limit
    };
    where.orden_compra_id = requested;
  } else {
    where.orden_compra_id = ordenIds;
  }
  if (query.search) {
    where.folio = {
      [sequelize__WEBPACK_IMPORTED_MODULE_0__.Op.like]: `%${query.search}%`
    };
  }
  const {
    rows,
    count
  } = await _models_recepciones_js__WEBPACK_IMPORTED_MODULE_2__/* .Recepcion */ .f.findAndCountAll({
    where,
    order,
    limit,
    offset,
    include: recepcionInclude.filter(inc => inc.as !== 'conceptos')
  });
  return {
    rows,
    count,
    page,
    limit
  };
}
async function recepcionesOpcionesOrdenes(query, userId) {
  const scope = await (0,_shared_utils_empresaAccess_js__WEBPACK_IMPORTED_MODULE_15__/* .empresaScope */ .cR)(userId, query.empresa_id);
  if (scope.vacio) return [];
  const ordenes = await _models_ordenes_compra_js__WEBPACK_IMPORTED_MODULE_4__/* .OrdenCompra */ .r.findAll({
    where: {
      estado: 'enviada'
    },
    attributes: ['id', 'folio', 'fecha_orden'],
    order: [['id', 'DESC']],
    include: [{
      model: _models_solicitudes_compras_js__WEBPACK_IMPORTED_MODULE_6__/* .SolicitudCompra */ .P,
      as: 'solicitud',
      attributes: ['id', 'folio', 'empresa_id'],
      required: true,
      where: {
        empresa_id: scope.ids
      }
    }, {
      model: _models_proveedores_js__WEBPACK_IMPORTED_MODULE_7__/* .Proveedor */ .z,
      as: 'proveedor',
      attributes: ['id', 'razon_social']
    }, {
      model: _models_conceptos_orden_compra_js__WEBPACK_IMPORTED_MODULE_5__/* .ConceptoOrdenCompra */ .C,
      as: 'conceptos',
      attributes: ['id', 'descripcion', 'cantidad']
    }]
  });
  if (!ordenes.length) return [];
  const ordenIds = ordenes.map(orden => orden.id);
  const [recibidos] = await _db_db_js__WEBPACK_IMPORTED_MODULE_1__/* ["default"] */ .A.query(`SELECT cr.concepto_orden_id, SUM(cr.cantidad_recibida) AS recibido
     FROM conceptos_recepcion cr
     JOIN recepciones r ON r.id = cr.recepcion_id
     WHERE r.orden_compra_id IN (:ordenIds)
       AND r.estado <> 'rechazada'
       AND r.deleted_at IS NULL
     GROUP BY cr.concepto_orden_id`, {
    replacements: {
      ordenIds
    }
  });
  const recibidoPorConcepto = new Map(recibidos.map(row => [Number(row.concepto_orden_id), Number(row.recibido)]));
  return ordenes.map(orden => {
    const conceptos = (orden.conceptos || []).map(concepto => {
      const pendienteC = Math.round(Number(concepto.cantidad) * 100) - Math.round((recibidoPorConcepto.get(concepto.id) || 0) * 100);
      return {
        ...concepto.toJSON(),
        pendiente: Math.max(0, pendienteC) / 100
      };
    }).filter(concepto => concepto.pendiente > 0);
    return {
      id: orden.id,
      folio: orden.folio,
      fecha_orden: orden.fecha_orden,
      solicitud: orden.solicitud,
      proveedor: orden.proveedor,
      conceptos
    };
  }).filter(orden => orden.conceptos.length > 0);
}
__webpack_async_result__();
} catch(e) { __webpack_async_result__(e); } });

/***/ },

/***/ 1006
(__webpack_module__, __webpack_exports__, __webpack_require__) {

__webpack_require__.a(__webpack_module__, async (__webpack_handle_async_dependencies__, __webpack_async_result__) => { try {
/* harmony export */ __webpack_require__.d(__webpack_exports__, {
/* harmony export */   $7: () => (/* binding */ createSolicitud),
/* harmony export */   $K: () => (/* binding */ rechazarSolicitud),
/* harmony export */   AU: () => (/* binding */ aprobarSolicitud),
/* harmony export */   Bk: () => (/* binding */ listSolicitudes),
/* harmony export */   bI: () => (/* binding */ getSolicitud),
/* harmony export */   ct: () => (/* binding */ deleteSolicitud),
/* harmony export */   oA: () => (/* binding */ setDistribuciones),
/* harmony export */   si: () => (/* binding */ updateSolicitud)
/* harmony export */ });
/* harmony import */ var sequelize__WEBPACK_IMPORTED_MODULE_0__ = __webpack_require__(8265);
/* harmony import */ var _db_db_js__WEBPACK_IMPORTED_MODULE_1__ = __webpack_require__(9815);
/* harmony import */ var _models_solicitudes_compras_js__WEBPACK_IMPORTED_MODULE_2__ = __webpack_require__(9259);
/* harmony import */ var _models_conceptos_solicituds_js__WEBPACK_IMPORTED_MODULE_3__ = __webpack_require__(2757);
/* harmony import */ var _models_solicitud_aprobaciones_js__WEBPACK_IMPORTED_MODULE_4__ = __webpack_require__(2004);
/* harmony import */ var _models_historial_estados_js__WEBPACK_IMPORTED_MODULE_5__ = __webpack_require__(9808);
/* harmony import */ var _models_centros_costos_js__WEBPACK_IMPORTED_MODULE_6__ = __webpack_require__(721);
/* harmony import */ var _models_usuarios_js__WEBPACK_IMPORTED_MODULE_7__ = __webpack_require__(516);
/* harmony import */ var _models_empresas_js__WEBPACK_IMPORTED_MODULE_8__ = __webpack_require__(2625);
/* harmony import */ var _models_unidades_medidas_js__WEBPACK_IMPORTED_MODULE_9__ = __webpack_require__(4746);
/* harmony import */ var _models_productos_js__WEBPACK_IMPORTED_MODULE_10__ = __webpack_require__(8780);
/* harmony import */ var _models_servicios_js__WEBPACK_IMPORTED_MODULE_11__ = __webpack_require__(2872);
/* harmony import */ var _models_distribuciones_centro_costo_js__WEBPACK_IMPORTED_MODULE_12__ = __webpack_require__(3443);
/* harmony import */ var _models_conceptos_solicitud_impuestos_js__WEBPACK_IMPORTED_MODULE_13__ = __webpack_require__(5896);
/* harmony import */ var _models_temporadas_js__WEBPACK_IMPORTED_MODULE_14__ = __webpack_require__(8499);
/* harmony import */ var _models_condiciones_pago_js__WEBPACK_IMPORTED_MODULE_15__ = __webpack_require__(5155);
/* harmony import */ var _catalogs_services_temporadas_service_js__WEBPACK_IMPORTED_MODULE_16__ = __webpack_require__(3411);
/* harmony import */ var _catalogs_services_monedas_service_js__WEBPACK_IMPORTED_MODULE_17__ = __webpack_require__(9336);
/* harmony import */ var _models_proveedores_js__WEBPACK_IMPORTED_MODULE_18__ = __webpack_require__(247);
/* harmony import */ var _models_presupuestos_centro_costo_js__WEBPACK_IMPORTED_MODULE_19__ = __webpack_require__(3356);
/* harmony import */ var _presupuestos_service_js__WEBPACK_IMPORTED_MODULE_20__ = __webpack_require__(8896);
/* harmony import */ var _shared_utils_listQuery_js__WEBPACK_IMPORTED_MODULE_21__ = __webpack_require__(3632);
/* harmony import */ var _shared_utils_empresaAccess_js__WEBPACK_IMPORTED_MODULE_22__ = __webpack_require__(3657);
/* harmony import */ var _shared_utils_toConflict_js__WEBPACK_IMPORTED_MODULE_23__ = __webpack_require__(997);
/* harmony import */ var _shared_utils_CustomError_js__WEBPACK_IMPORTED_MODULE_24__ = __webpack_require__(4835);
var __webpack_async_dependencies__ = __webpack_handle_async_dependencies__([_db_db_js__WEBPACK_IMPORTED_MODULE_1__, _models_solicitudes_compras_js__WEBPACK_IMPORTED_MODULE_2__, _models_conceptos_solicituds_js__WEBPACK_IMPORTED_MODULE_3__, _models_solicitud_aprobaciones_js__WEBPACK_IMPORTED_MODULE_4__, _models_historial_estados_js__WEBPACK_IMPORTED_MODULE_5__, _models_centros_costos_js__WEBPACK_IMPORTED_MODULE_6__, _models_usuarios_js__WEBPACK_IMPORTED_MODULE_7__, _models_empresas_js__WEBPACK_IMPORTED_MODULE_8__, _models_unidades_medidas_js__WEBPACK_IMPORTED_MODULE_9__, _models_productos_js__WEBPACK_IMPORTED_MODULE_10__, _models_servicios_js__WEBPACK_IMPORTED_MODULE_11__, _models_distribuciones_centro_costo_js__WEBPACK_IMPORTED_MODULE_12__, _models_conceptos_solicitud_impuestos_js__WEBPACK_IMPORTED_MODULE_13__, _models_temporadas_js__WEBPACK_IMPORTED_MODULE_14__, _models_condiciones_pago_js__WEBPACK_IMPORTED_MODULE_15__, _catalogs_services_temporadas_service_js__WEBPACK_IMPORTED_MODULE_16__, _catalogs_services_monedas_service_js__WEBPACK_IMPORTED_MODULE_17__, _models_proveedores_js__WEBPACK_IMPORTED_MODULE_18__, _models_presupuestos_centro_costo_js__WEBPACK_IMPORTED_MODULE_19__, _presupuestos_service_js__WEBPACK_IMPORTED_MODULE_20__, _shared_utils_empresaAccess_js__WEBPACK_IMPORTED_MODULE_22__]);
([_db_db_js__WEBPACK_IMPORTED_MODULE_1__, _models_solicitudes_compras_js__WEBPACK_IMPORTED_MODULE_2__, _models_conceptos_solicituds_js__WEBPACK_IMPORTED_MODULE_3__, _models_solicitud_aprobaciones_js__WEBPACK_IMPORTED_MODULE_4__, _models_historial_estados_js__WEBPACK_IMPORTED_MODULE_5__, _models_centros_costos_js__WEBPACK_IMPORTED_MODULE_6__, _models_usuarios_js__WEBPACK_IMPORTED_MODULE_7__, _models_empresas_js__WEBPACK_IMPORTED_MODULE_8__, _models_unidades_medidas_js__WEBPACK_IMPORTED_MODULE_9__, _models_productos_js__WEBPACK_IMPORTED_MODULE_10__, _models_servicios_js__WEBPACK_IMPORTED_MODULE_11__, _models_distribuciones_centro_costo_js__WEBPACK_IMPORTED_MODULE_12__, _models_conceptos_solicitud_impuestos_js__WEBPACK_IMPORTED_MODULE_13__, _models_temporadas_js__WEBPACK_IMPORTED_MODULE_14__, _models_condiciones_pago_js__WEBPACK_IMPORTED_MODULE_15__, _catalogs_services_temporadas_service_js__WEBPACK_IMPORTED_MODULE_16__, _catalogs_services_monedas_service_js__WEBPACK_IMPORTED_MODULE_17__, _models_proveedores_js__WEBPACK_IMPORTED_MODULE_18__, _models_presupuestos_centro_costo_js__WEBPACK_IMPORTED_MODULE_19__, _presupuestos_service_js__WEBPACK_IMPORTED_MODULE_20__, _shared_utils_empresaAccess_js__WEBPACK_IMPORTED_MODULE_22__] = __webpack_async_dependencies__.then ? (await __webpack_async_dependencies__)() : __webpack_async_dependencies__);

























const solicitudInclude = [{
  model: _models_usuarios_js__WEBPACK_IMPORTED_MODULE_7__/* .Usuario */ .P,
  as: 'solicitante',
  attributes: ['id', 'usuario', 'nombre_completo']
}, {
  model: _models_empresas_js__WEBPACK_IMPORTED_MODULE_8__.Empresa,
  as: 'empresa',
  attributes: ['id', 'nombre']
}, {
  model: _models_centros_costos_js__WEBPACK_IMPORTED_MODULE_6__/* .CentroCosto */ .K,
  as: 'centroCosto',
  attributes: ['id', 'clave', 'nombre']
}, {
  model: _models_proveedores_js__WEBPACK_IMPORTED_MODULE_18__/* .Proveedor */ .z,
  as: 'proveedor',
  attributes: ['id', 'razon_social']
}, {
  model: _models_temporadas_js__WEBPACK_IMPORTED_MODULE_14__/* .Temporada */ .S,
  as: 'temporada',
  attributes: ['id', 'temporada']
}, {
  model: _models_condiciones_pago_js__WEBPACK_IMPORTED_MODULE_15__/* .CondicionPago */ .y,
  as: 'condicionPago',
  attributes: ['id', 'nombre', 'dias_credito']
}];
const detailInclude = [...solicitudInclude, {
  model: _models_conceptos_solicituds_js__WEBPACK_IMPORTED_MODULE_3__/* .ConceptoSolicitud */ .i,
  as: 'conceptos',
  include: [{
    model: _models_unidades_medidas_js__WEBPACK_IMPORTED_MODULE_9__/* .UnidadMedida */ .Q,
    as: 'unidadMedida',
    attributes: ['id', 'codigo', 'nombre']
  }, {
    model: _models_distribuciones_centro_costo_js__WEBPACK_IMPORTED_MODULE_12__/* .DistribucionCentroCosto */ .B,
    as: 'distribuciones',
    include: [{
      model: _models_centros_costos_js__WEBPACK_IMPORTED_MODULE_6__/* .CentroCosto */ .K,
      as: 'centroCosto',
      attributes: ['id', 'clave', 'nombre']
    }]
  }, {
    model: _models_conceptos_solicitud_impuestos_js__WEBPACK_IMPORTED_MODULE_13__/* .ConceptoSolicitudImpuesto */ .W,
    as: 'impuestosDetalle'
  }]
}, {
  model: _models_solicitud_aprobaciones_js__WEBPACK_IMPORTED_MODULE_4__/* .SolicitudAprobacion */ .h,
  as: 'aprobaciones',
  include: [{
    model: _models_usuarios_js__WEBPACK_IMPORTED_MODULE_7__/* .Usuario */ .P,
    as: 'aprobador',
    attributes: ['id', 'usuario', 'nombre_completo']
  }]
}];
const loadHistorial = async (solicitudId, transaction) => _models_historial_estados_js__WEBPACK_IMPORTED_MODULE_5__/* .HistorialEstado */ .c.findAll({
  where: {
    entidad: 'solicitud',
    entidad_id: solicitudId
  },
  order: [['fecha', 'DESC'], ['id', 'DESC']],
  transaction
});
const writeHistorial = (solicitudId, anterior, nuevo, userId, comentario, transaction) => _models_historial_estados_js__WEBPACK_IMPORTED_MODULE_5__/* .HistorialEstado */ .c.create({
  entidad: 'solicitud',
  entidad_id: solicitudId,
  estado_anterior: anterior,
  estado_nuevo: nuevo,
  usuario_id: userId,
  comentario: comentario ?? null
}, {
  transaction
});
const assertCentroDeEmpresa = async (centroId, empresaId) => {
  const centro = await _models_centros_costos_js__WEBPACK_IMPORTED_MODULE_6__/* .CentroCosto */ .K.findOne({
    where: {
      id: centroId,
      empresa_id: empresaId
    }
  });
  if (!centro) {
    throw new _shared_utils_CustomError_js__WEBPACK_IMPORTED_MODULE_24__/* .ValidationError */ .yI('El centro de costo no pertenece a esa empresa');
  }
};
const assertProveedorDirecta = async proveedorId => {
  if (proveedorId == null) {
    throw new _shared_utils_CustomError_js__WEBPACK_IMPORTED_MODULE_24__/* .ValidationError */ .yI('proveedor_id es requerido en solicitud directa sin cotización');
  }
  const proveedor = await _models_proveedores_js__WEBPACK_IMPORTED_MODULE_18__/* .Proveedor */ .z.findByPk(proveedorId);
  if (!proveedor) throw new _shared_utils_CustomError_js__WEBPACK_IMPORTED_MODULE_24__/* .ValidationError */ .yI('El proveedor no existe');
  if (!proveedor.activo) throw new _shared_utils_CustomError_js__WEBPACK_IMPORTED_MODULE_24__/* .ValidationError */ .yI('El proveedor está inactivo');
};
const assertCondicionPagoActiva = async condicionPagoId => {
  if (condicionPagoId == null) {
    throw new _shared_utils_CustomError_js__WEBPACK_IMPORTED_MODULE_24__/* .ValidationError */ .yI('condicion_pago_id es requerido en solicitud directa sin cotización');
  }
  const condicion = await _models_condiciones_pago_js__WEBPACK_IMPORTED_MODULE_15__/* .CondicionPago */ .y.findByPk(condicionPagoId);
  if (!condicion) throw new _shared_utils_CustomError_js__WEBPACK_IMPORTED_MODULE_24__/* .ValidationError */ .yI('La condición de pago no existe');
  if (!condicion.activo) throw new _shared_utils_CustomError_js__WEBPACK_IMPORTED_MODULE_24__/* .ValidationError */ .yI('La condición de pago está inactiva');
};
const assertMetodoPagoDirecta = metodoPago => {
  if (metodoPago == null) {
    throw new _shared_utils_CustomError_js__WEBPACK_IMPORTED_MODULE_24__/* .ValidationError */ .yI('metodo_pago es requerido en solicitud directa sin cotización');
  }
};
const assertMonedaDirecta = async moneda => {
  if (moneda == null || String(moneda).trim() === '') {
    throw new _shared_utils_CustomError_js__WEBPACK_IMPORTED_MODULE_24__/* .ValidationError */ .yI('moneda es requerido en solicitud directa sin cotización');
  }
  return (0,_catalogs_services_monedas_service_js__WEBPACK_IMPORTED_MODULE_17__/* .resolverMonedaYTipoCambio */ .LD)(moneda);
};
const assertPreciosDirecta = conceptos => {
  if ((conceptos || []).some(c => c.precio_estimado == null || Number(c.precio_estimado) <= 0)) {
    throw new _shared_utils_CustomError_js__WEBPACK_IMPORTED_MODULE_24__/* .ValidationError */ .yI('Todos los conceptos requieren precio mayor a 0 en solicitud directa');
  }
};
const sinDistribuciones = ({
  distribuciones: _distribuciones,
  impuestos: _impuestos,
  ...resto
}) => resto;
const round4Solicitud = value => Math.round((Number(value || 0) + Number.EPSILON) * 10000) / 10000;
const persistirImpuestosSolicitud = async (conceptosCreados, conceptosInput, transaction) => {
  const filas = [];
  conceptosCreados.forEach((creado, idx) => {
    const base = round4Solicitud(Number(creado.cantidad) * Number(creado.precio_estimado || 0));
    for (const imp of conceptosInput[idx]?.impuestos || []) {
      let importe = 0;
      if (imp.tipo_factor === 'tasa') importe = round4Solicitud(base * Number(imp.tasa_cuota) / 100);else if (imp.tipo_factor === 'cuota') importe = round4Solicitud(base * Number(imp.tasa_cuota));
      filas.push({
        concepto_solicitud_id: creado.id,
        codigo_impuesto: imp.codigo_impuesto,
        tipo_impuesto: imp.tipo_impuesto,
        tipo_factor: imp.tipo_factor,
        tasa_cuota: imp.tipo_factor === 'exento' ? null : imp.tasa_cuota,
        base,
        importe
      });
    }
  });
  if (filas.length) {
    await _models_conceptos_solicitud_impuestos_js__WEBPACK_IMPORTED_MODULE_13__/* .ConceptoSolicitudImpuesto */ .W.bulkCreate(filas, {
      transaction
    });
  }
};
const assertRepartoValido = async (reparto, empresaId) => {
  const total = reparto.reduce((suma, fila) => suma + Number(fila.porcentaje), 0);
  if (Math.abs(total - 100) > 0.001) {
    throw new _shared_utils_CustomError_js__WEBPACK_IMPORTED_MODULE_24__/* .ValidationError */ .yI('La distribución por centro de costo debe sumar 100%');
  }
  const ids = reparto.map(fila => Number(fila.centro_costo_id));
  if (new Set(ids).size !== ids.length) {
    throw new _shared_utils_CustomError_js__WEBPACK_IMPORTED_MODULE_24__/* .ValidationError */ .yI('La distribución tiene centros de costo duplicados');
  }
  for (const centroId of ids) {
    await assertCentroDeEmpresa(centroId, empresaId);
  }
};

// T1: todo renglón referenciado debe ser catálogo ACTIVO de la empresa de la solicitud
// (paridad con triggers trg_concepto_catalogo_bi/bu del schema)
const assertCatalogoPropio = async (conceptos, empresaId) => {
  const productoIds = [...new Set(conceptos.filter(concepto => concepto.tipo_concepto === 'producto').map(concepto => concepto.producto_id).filter(Boolean))];
  const servicioIds = [...new Set(conceptos.filter(concepto => concepto.tipo_concepto === 'servicio').map(concepto => concepto.servicio_id).filter(Boolean))];
  if (productoIds.length) {
    const encontrados = await _models_productos_js__WEBPACK_IMPORTED_MODULE_10__/* .Producto */ .z.count({
      where: {
        id: productoIds,
        empresa_id: empresaId,
        activo: true
      }
    });
    if (encontrados !== productoIds.length) {
      throw new _shared_utils_CustomError_js__WEBPACK_IMPORTED_MODULE_24__/* .ValidationError */ .yI('El producto no esta activo o no pertenece a la empresa');
    }
  }
  if (servicioIds.length) {
    const encontrados = await _models_servicios_js__WEBPACK_IMPORTED_MODULE_11__/* .Servicio */ .T.count({
      where: {
        id: servicioIds,
        empresa_id: empresaId,
        activo: true
      }
    });
    if (encontrados !== servicioIds.length) {
      throw new _shared_utils_CustomError_js__WEBPACK_IMPORTED_MODULE_24__/* .ValidationError */ .yI('El servicio no esta activo o no pertenece a la empresa');
    }
  }
};
const nextFolio = async transaction => {
  const year = new Date().getFullYear();
  // SQL crudo a propósito: incluye filas soft-deleted (unscoped no bastó) para no reusar folios
  const [rows] = await _db_db_js__WEBPACK_IMPORTED_MODULE_1__/* ["default"] */ .A.query('SELECT folio FROM solicitudes_compra WHERE folio LIKE :pat', {
    replacements: {
      pat: `SOL-${year}-%`
    },
    transaction
  });
  const max = rows.reduce((acc, row) => {
    const n = Number(String(row.folio).split('-')[2]);
    return Number.isInteger(n) && n > acc ? n : acc;
  }, 0);
  return `SOL-${year}-${String(max + 1).padStart(4, '0')}`;
};
async function listSolicitudes(query, userId) {
  const scope = await (0,_shared_utils_empresaAccess_js__WEBPACK_IMPORTED_MODULE_22__/* .empresaScope */ .cR)(userId, query.empresa_id);
  const {
    page,
    limit,
    offset,
    where,
    order
  } = (0,_shared_utils_listQuery_js__WEBPACK_IMPORTED_MODULE_21__/* .parseListQuery */ .A)(query, {
    allowedFilters: ['estado'],
    allowedSorts: ['id', 'fecha_solicitud', 'folio'],
    defaultSort: [['id', 'DESC']]
  });
  if (query.search) {
    const term = `%${query.search}%`;
    where[sequelize__WEBPACK_IMPORTED_MODULE_0__.Op.or] = [{
      folio: {
        [sequelize__WEBPACK_IMPORTED_MODULE_0__.Op.like]: term
      }
    }, {
      descripcion: {
        [sequelize__WEBPACK_IMPORTED_MODULE_0__.Op.like]: term
      }
    }];
  }
  if (scope.vacio) return {
    rows: [],
    count: 0,
    page,
    limit
  };
  where.empresa_id = scope.ids;
  const {
    rows,
    count
  } = await _models_solicitudes_compras_js__WEBPACK_IMPORTED_MODULE_2__/* .SolicitudCompra */ .P.findAndCountAll({
    where,
    order,
    limit,
    offset,
    distinct: true,
    include: [...solicitudInclude, {
      model: _models_conceptos_solicituds_js__WEBPACK_IMPORTED_MODULE_3__/* .ConceptoSolicitud */ .i,
      as: 'conceptos',
      attributes: ['id'],
      include: [{
        model: _models_distribuciones_centro_costo_js__WEBPACK_IMPORTED_MODULE_12__/* .DistribucionCentroCosto */ .B,
        as: 'distribuciones',
        attributes: ['centro_costo_id'],
        include: [{
          model: _models_centros_costos_js__WEBPACK_IMPORTED_MODULE_6__/* .CentroCosto */ .K,
          as: 'centroCosto',
          attributes: ['id', 'clave']
        }]
      }]
    }]
  });
  const rowsConCentros = rows.map(row => {
    const json = row.toJSON();
    const vistos = new Map();
    for (const concepto of json.conceptos || []) {
      for (const dist of concepto.distribuciones || []) {
        if (dist.centroCosto && !vistos.has(dist.centroCosto.id)) {
          vistos.set(dist.centroCosto.id, dist.centroCosto.clave);
        }
      }
    }
    const claves = [...vistos.values()];
    const {
      conceptos: _conceptos,
      ...resto
    } = json;
    return {
      ...resto,
      centros_resumen: claves.length ? claves.join(' · ') : json.centroCosto?.clave || ''
    };
  });
  return {
    rows: rowsConCentros,
    count,
    page,
    limit
  };
}
async function getSolicitud(id, userId, transaction) {
  const solicitud = await _models_solicitudes_compras_js__WEBPACK_IMPORTED_MODULE_2__/* .SolicitudCompra */ .P.findByPk(id, {
    include: detailInclude,
    transaction
  });
  if (!solicitud) throw new _shared_utils_CustomError_js__WEBPACK_IMPORTED_MODULE_24__/* .NotFoundError */ .m_('Solicitud no encontrada', {
    id
  });
  await (0,_shared_utils_empresaAccess_js__WEBPACK_IMPORTED_MODULE_22__/* .assertEmpresaAsignada */ .Ky)(solicitud.empresa_id, userId);
  const historial = await loadHistorial(id, transaction);
  return {
    ...solicitud.toJSON(),
    historial
  };
}
async function createSolicitud(data, userId) {
  await (0,_shared_utils_empresaAccess_js__WEBPACK_IMPORTED_MODULE_22__/* .assertEmpresaAsignada */ .Ky)(data.empresa_id, userId);
  await assertCentroDeEmpresa(data.centro_costo_id, data.empresa_id);
  await assertCatalogoPropio(data.conceptos, data.empresa_id);
  const reparto = data.distribuciones ?? [{
    centro_costo_id: data.centro_costo_id,
    porcentaje: 100
  }];
  if (data.distribuciones) {
    await assertRepartoValido(data.distribuciones, data.empresa_id);
  }
  for (const concepto of data.conceptos) {
    if (concepto.distribuciones?.length) {
      await assertRepartoValido(concepto.distribuciones, data.empresa_id);
    }
  }
  const requiereCotizacion = data.requiere_cotizacion !== false;
  const proveedorId = requiereCotizacion ? null : data.proveedor_id ?? null;
  const metodoPago = requiereCotizacion ? null : data.metodo_pago ?? null;
  const condicionPagoId = requiereCotizacion ? null : data.condicion_pago_id ?? null;
  await (0,_catalogs_services_temporadas_service_js__WEBPACK_IMPORTED_MODULE_16__/* .assertTemporadaActiva */ .qB)(data.temporada_id);
  let monedaDirecta = null;
  let tipoCambioDirecta = null;
  if (!requiereCotizacion) {
    await assertProveedorDirecta(proveedorId);
    assertMetodoPagoDirecta(metodoPago);
    await assertCondicionPagoActiva(condicionPagoId);
    assertPreciosDirecta(data.conceptos);
    const resuelta = await assertMonedaDirecta(data.moneda);
    monedaDirecta = resuelta.moneda.codigo;
    tipoCambioDirecta = resuelta.tipo_cambio_mxn;
  }
  for (let attempt = 0; attempt < 5; attempt += 1) {
    try {
      return await _db_db_js__WEBPACK_IMPORTED_MODULE_1__/* ["default"] */ .A.transaction(async transaction => {
        const folio = await nextFolio(transaction);
        const solicitud = await _models_solicitudes_compras_js__WEBPACK_IMPORTED_MODULE_2__/* .SolicitudCompra */ .P.create({
          folio,
          fecha_solicitud: data.fecha_solicitud,
          fecha_requerida: data.fecha_requerida ?? null,
          solicitante_id: userId,
          empresa_id: data.empresa_id,
          centro_costo_id: data.centro_costo_id,
          requiere_cotizacion: requiereCotizacion,
          proveedor_id: proveedorId,
          metodo_pago: metodoPago,
          condicion_pago_id: condicionPagoId,
          moneda: monedaDirecta,
          tipo_cambio_mxn: tipoCambioDirecta,
          temporada_id: data.temporada_id,
          tipo: data.tipo,
          descripcion: data.descripcion,
          justificacion: data.justificacion ?? '',
          estado: 'pendiente_revision'
        }, {
          transaction
        });
        const conceptosCreados = await _models_conceptos_solicituds_js__WEBPACK_IMPORTED_MODULE_3__/* .ConceptoSolicitud */ .i.bulkCreate(data.conceptos.map(concepto => ({
          ...sinDistribuciones(concepto),
          solicitud_id: solicitud.id
        })), {
          transaction
        });
        await _models_distribuciones_centro_costo_js__WEBPACK_IMPORTED_MODULE_12__/* .DistribucionCentroCosto */ .B.bulkCreate(conceptosCreados.flatMap((concepto, idx) => (data.conceptos[idx].distribuciones ?? reparto).map(fila => ({
          concepto_solicitud_id: concepto.id,
          centro_costo_id: fila.centro_costo_id,
          porcentaje: fila.porcentaje,
          created_by: userId
        }))), {
          transaction
        });
        if (!requiereCotizacion) {
          await persistirImpuestosSolicitud(conceptosCreados, data.conceptos, transaction);
        }
        await writeHistorial(solicitud.id, null, 'pendiente_revision', userId, 'Solicitud creada', transaction);
        return getSolicitud(solicitud.id, userId, transaction);
      });
    } catch (error) {
      if (error?.name === 'SequelizeUniqueConstraintError' && attempt < 4) continue;
      throw (0,_shared_utils_toConflict_js__WEBPACK_IMPORTED_MODULE_23__/* .toConflict */ .w)(error, 'No se pudo generar el folio, intente de nuevo');
    }
  }
  throw new _shared_utils_CustomError_js__WEBPACK_IMPORTED_MODULE_24__/* .ConflictError */ .fK('No se pudo generar el folio, intente de nuevo');
}
async function updateSolicitud(id, data, userId) {
  const solicitud = await _models_solicitudes_compras_js__WEBPACK_IMPORTED_MODULE_2__/* .SolicitudCompra */ .P.findByPk(id);
  if (!solicitud) throw new _shared_utils_CustomError_js__WEBPACK_IMPORTED_MODULE_24__/* .NotFoundError */ .m_('Solicitud no encontrada', {
    id
  });
  await (0,_shared_utils_empresaAccess_js__WEBPACK_IMPORTED_MODULE_22__/* .assertEmpresaAsignada */ .Ky)(solicitud.empresa_id, userId);
  const empresaId = data.empresa_id ?? solicitud.empresa_id;
  const centroId = data.centro_costo_id ?? solicitud.centro_costo_id;
  if (data.empresa_id !== undefined || data.centro_costo_id !== undefined) {
    await (0,_shared_utils_empresaAccess_js__WEBPACK_IMPORTED_MODULE_22__/* .assertEmpresaAsignada */ .Ky)(empresaId, userId);
    await assertCentroDeEmpresa(centroId, empresaId);
  }
  if (data.distribuciones) {
    await assertRepartoValido(data.distribuciones, empresaId);
  }
  for (const concepto of data.conceptos || []) {
    if (concepto.distribuciones?.length) {
      await assertRepartoValido(concepto.distribuciones, empresaId);
    }
  }
  const requiereCotizacion = (data.requiere_cotizacion ?? solicitud.requiere_cotizacion) !== false;
  const proveedorId = requiereCotizacion ? null : data.proveedor_id ?? solicitud.proveedor_id ?? null;
  if (!requiereCotizacion) {
    await assertProveedorDirecta(proveedorId);
    if (data.conceptos) assertPreciosDirecta(data.conceptos);
  }
  const temporadaId = data.temporada_id ?? solicitud.temporada_id ?? null;
  await (0,_catalogs_services_temporadas_service_js__WEBPACK_IMPORTED_MODULE_16__/* .assertTemporadaActiva */ .qB)(temporadaId);
  const metodoPago = requiereCotizacion ? null : data.metodo_pago ?? solicitud.metodo_pago ?? null;
  const condicionPagoId = requiereCotizacion ? null : data.condicion_pago_id ?? solicitud.condicion_pago_id ?? null;
  let monedaDirecta = null;
  let tipoCambioDirecta = null;
  if (!requiereCotizacion) {
    assertMetodoPagoDirecta(metodoPago);
    await assertCondicionPagoActiva(condicionPagoId);
    const resuelta = await assertMonedaDirecta(data.moneda ?? solicitud.moneda ?? null);
    monedaDirecta = resuelta.moneda.codigo;
    tipoCambioDirecta = resuelta.tipo_cambio_mxn;
  }
  return _db_db_js__WEBPACK_IMPORTED_MODULE_1__/* ["default"] */ .A.transaction(async transaction => {
    // Re-valida estado con lock: una aprobación concurrente gana y esto hace409 (I14)
    const actual = await _models_solicitudes_compras_js__WEBPACK_IMPORTED_MODULE_2__/* .SolicitudCompra */ .P.findByPk(id, {
      transaction,
      lock: transaction.LOCK.UPDATE
    });
    // Re-check de empresa tras el lock: si cambió entre la lectura previa y aquí →403
    await (0,_shared_utils_empresaAccess_js__WEBPACK_IMPORTED_MODULE_22__/* .assertEmpresaAsignada */ .Ky)(actual.empresa_id, userId);
    if (actual.estado !== 'pendiente_revision') {
      throw new _shared_utils_CustomError_js__WEBPACK_IMPORTED_MODULE_24__/* .ConflictError */ .fK('Solo se puede editar una solicitud pendiente de revisión');
    }
    const centroAnterior = actual.centro_costo_id;
    const fields = {
      ...data
    };
    delete fields.conceptos;
    delete fields.distribuciones;
    Object.assign(actual, fields);
    actual.requiere_cotizacion = requiereCotizacion;
    actual.proveedor_id = proveedorId;
    actual.metodo_pago = metodoPago;
    actual.condicion_pago_id = condicionPagoId;
    actual.moneda = monedaDirecta;
    actual.tipo_cambio_mxn = tipoCambioDirecta;
    actual.temporada_id = temporadaId;
    if (actual.justificacion == null) actual.justificacion = '';
    actual.updated_at = new Date();
    await actual.save({
      transaction
    });
    const reparto = data.distribuciones ?? [{
      centro_costo_id: actual.centro_costo_id,
      porcentaje: 100
    }];
    if (data.conceptos) {
      // Contra la empresa vigente post-assign y bajo lock (review: stale-empresa edge)
      await assertCatalogoPropio(data.conceptos, actual.empresa_id);
      const conceptosPrevios = await _models_conceptos_solicituds_js__WEBPACK_IMPORTED_MODULE_3__/* .ConceptoSolicitud */ .i.findAll({
        where: {
          solicitud_id: actual.id
        },
        attributes: ['id'],
        transaction
      });
      if (conceptosPrevios.length) {
        await _models_conceptos_solicitud_impuestos_js__WEBPACK_IMPORTED_MODULE_13__/* .ConceptoSolicitudImpuesto */ .W.destroy({
          where: {
            concepto_solicitud_id: conceptosPrevios.map(c => c.id)
          },
          force: true,
          transaction
        });
      }
      await _models_conceptos_solicituds_js__WEBPACK_IMPORTED_MODULE_3__/* .ConceptoSolicitud */ .i.destroy({
        where: {
          solicitud_id: actual.id
        },
        force: true,
        transaction
      });
      const conceptosCreados = await _models_conceptos_solicituds_js__WEBPACK_IMPORTED_MODULE_3__/* .ConceptoSolicitud */ .i.bulkCreate(data.conceptos.map(concepto => ({
        ...sinDistribuciones(concepto),
        solicitud_id: actual.id
      })), {
        transaction
      });
      await _models_distribuciones_centro_costo_js__WEBPACK_IMPORTED_MODULE_12__/* .DistribucionCentroCosto */ .B.bulkCreate(conceptosCreados.flatMap((concepto, idx) => (data.conceptos[idx].distribuciones ?? reparto).map(fila => ({
        concepto_solicitud_id: concepto.id,
        centro_costo_id: fila.centro_costo_id,
        porcentaje: fila.porcentaje,
        created_by: userId
      }))), {
        transaction
      });
      if (!requiereCotizacion) {
        await persistirImpuestosSolicitud(conceptosCreados, data.conceptos, transaction);
      }
    } else if (data.distribuciones) {
      // Reemplaza el reparto de todos los conceptos vigentes con el enviado
      const conceptosVigentes = await _models_conceptos_solicituds_js__WEBPACK_IMPORTED_MODULE_3__/* .ConceptoSolicitud */ .i.findAll({
        where: {
          solicitud_id: actual.id
        },
        transaction
      });
      const conceptoIds = conceptosVigentes.map(concepto => concepto.id);
      if (conceptoIds.length) {
        await _models_distribuciones_centro_costo_js__WEBPACK_IMPORTED_MODULE_12__/* .DistribucionCentroCosto */ .B.destroy({
          where: {
            concepto_solicitud_id: conceptoIds
          },
          force: true,
          transaction
        });
      }
      await _models_distribuciones_centro_costo_js__WEBPACK_IMPORTED_MODULE_12__/* .DistribucionCentroCosto */ .B.bulkCreate(conceptosVigentes.flatMap(concepto => reparto.map(fila => ({
        concepto_solicitud_id: concepto.id,
        centro_costo_id: fila.centro_costo_id,
        porcentaje: fila.porcentaje,
        created_by: userId
      }))), {
        transaction
      });
    } else if (actual.centro_costo_id !== centroAnterior) {
      // Remapear solo el default exacto (1 fila, 100%, centro viejo); repartos custom intactos
      await _db_db_js__WEBPACK_IMPORTED_MODULE_1__/* ["default"] */ .A.query(`UPDATE distribuciones_centro_costo d
         JOIN conceptos_solicitud cs ON cs.id = d.concepto_solicitud_id
         SET d.centro_costo_id = :nuevo
         WHERE cs.solicitud_id = :solicitud
           AND d.centro_costo_id = :viejo
           AND d.porcentaje = 100
           AND (
             SELECT COUNT(*) FROM distribuciones_centro_costo x
             WHERE x.concepto_solicitud_id = d.concepto_solicitud_id
           ) = 1`, {
        replacements: {
          nuevo: actual.centro_costo_id,
          viejo: centroAnterior,
          solicitud: actual.id
        },
        transaction
      });
    }
    return getSolicitud(actual.id, userId, transaction);
  });
}
async function deleteSolicitud(id, userId) {
  const solicitud = await _models_solicitudes_compras_js__WEBPACK_IMPORTED_MODULE_2__/* .SolicitudCompra */ .P.findByPk(id);
  if (!solicitud) throw new _shared_utils_CustomError_js__WEBPACK_IMPORTED_MODULE_24__/* .NotFoundError */ .m_('Solicitud no encontrada', {
    id
  });
  await (0,_shared_utils_empresaAccess_js__WEBPACK_IMPORTED_MODULE_22__/* .assertEmpresaAsignada */ .Ky)(solicitud.empresa_id, userId);
  return _db_db_js__WEBPACK_IMPORTED_MODULE_1__/* ["default"] */ .A.transaction(async transaction => {
    // Re-valida estado con lock: una aprobación concurrente gana y esto hace409 (I14)
    const actual = await _models_solicitudes_compras_js__WEBPACK_IMPORTED_MODULE_2__/* .SolicitudCompra */ .P.findByPk(id, {
      transaction,
      lock: transaction.LOCK.UPDATE
    });
    // Re-check de empresa tras el lock: si cambió entre la lectura previa y aquí →403
    await (0,_shared_utils_empresaAccess_js__WEBPACK_IMPORTED_MODULE_22__/* .assertEmpresaAsignada */ .Ky)(actual.empresa_id, userId);
    if (actual.estado !== 'pendiente_revision') {
      throw new _shared_utils_CustomError_js__WEBPACK_IMPORTED_MODULE_24__/* .ConflictError */ .fK('Solo se puede eliminar una solicitud pendiente de revisión');
    }
    await actual.destroy({
      transaction
    });
    return actual;
  });
}
const decidir = async (id, userId, nuevoEstado, motivo, transaction) => {
  const solicitud = await _models_solicitudes_compras_js__WEBPACK_IMPORTED_MODULE_2__/* .SolicitudCompra */ .P.findByPk(id, {
    transaction,
    lock: transaction.LOCK.UPDATE
  });
  if (!solicitud) throw new _shared_utils_CustomError_js__WEBPACK_IMPORTED_MODULE_24__/* .NotFoundError */ .m_('Solicitud no encontrada', {
    id
  });
  await (0,_shared_utils_empresaAccess_js__WEBPACK_IMPORTED_MODULE_22__/* .assertEmpresaAsignada */ .Ky)(solicitud.empresa_id, userId);
  if (solicitud.estado !== 'pendiente_revision') {
    throw new _shared_utils_CustomError_js__WEBPACK_IMPORTED_MODULE_24__/* .ConflictError */ .fK('La solicitud ya fue decidida');
  }
  const anterior = solicitud.estado;
  solicitud.estado = nuevoEstado;
  solicitud.autorizado_por = userId;
  solicitud.fecha_autorizacion = new Date();
  if (motivo) solicitud.motivo_rechazo = motivo;
  solicitud.updated_at = new Date();
  await solicitud.save({
    transaction
  });
  const [aprobacion, creada] = await _models_solicitud_aprobaciones_js__WEBPACK_IMPORTED_MODULE_4__/* .SolicitudAprobacion */ .h.findOrCreate({
    where: {
      solicitud_id: solicitud.id,
      nivel: 1
    },
    defaults: {
      aprobador_id: userId,
      estado: nuevoEstado === 'aprobada' ? 'aprobada' : 'rechazada',
      fecha_decision: new Date()
    },
    transaction
  });
  if (!creada) {
    aprobacion.aprobador_id = userId;
    aprobacion.estado = nuevoEstado === 'aprobada' ? 'aprobada' : 'rechazada';
    aprobacion.fecha_decision = new Date();
    await aprobacion.save({
      transaction
    });
  }
  await writeHistorial(solicitud.id, anterior, nuevoEstado, userId, motivo, transaction);
  if (nuevoEstado === 'aprobada') {
    await reservarPresupuestoSolicitud(solicitud, userId, transaction);
  }
  return getSolicitud(solicitud.id, userId, transaction);
};
async function reservarPresupuestoSolicitud(solicitud, userId, transaction) {
  const conceptos = await _models_conceptos_solicituds_js__WEBPACK_IMPORTED_MODULE_3__/* .ConceptoSolicitud */ .i.findAll({
    where: {
      solicitud_id: solicitud.id
    },
    transaction
  });
  if (!conceptos.length) {
    throw new _shared_utils_CustomError_js__WEBPACK_IMPORTED_MODULE_24__/* .ValidationError */ .yI('La solicitud debe contener al menos un concepto');
  }
  const conceptosConPrecio = conceptos.filter(concepto => concepto.precio_estimado != null);
  if (solicitud.requiere_cotizacion === false && conceptosConPrecio.length !== conceptos.length) {
    throw new _shared_utils_CustomError_js__WEBPACK_IMPORTED_MODULE_24__/* .ValidationError */ .yI('Todos los conceptos requieren precio estimado para validar presupuesto');
  }

  // Batch:1 query de distribuciones +1 de presupuestos destino (antes N+1)
  const distribuciones = await _models_distribuciones_centro_costo_js__WEBPACK_IMPORTED_MODULE_12__/* .DistribucionCentroCosto */ .B.findAll({
    where: {
      concepto_solicitud_id: conceptos.map(concepto => concepto.id)
    },
    transaction
  });
  const distsPorConcepto = new Map();
  for (const distribucion of distribuciones) {
    const key = distribucion.concepto_solicitud_id;
    if (!distsPorConcepto.has(key)) distsPorConcepto.set(key, []);
    distsPorConcepto.get(key).push(distribucion);
  }
  const fecha = solicitud.fecha_requerida || solicitud.fecha_solicitud;
  const anio = Number(String(fecha).slice(0, 4));
  const mes = Number(String(fecha).slice(5, 7));
  const centros = [...new Set(distribuciones.map(distribucion => distribucion.centro_costo_id))];
  const candidatos = centros.length ? await _models_presupuestos_centro_costo_js__WEBPACK_IMPORTED_MODULE_19__/* .PresupuestoCentroCosto */ .d.findAll({
    where: {
      empresa_id: solicitud.empresa_id,
      centro_costo_id: centros,
      anio,
      activo: true,
      mes: {
        [sequelize__WEBPACK_IMPORTED_MODULE_0__.Op.in]: [mes, 0]
      }
    },
    order: [['mes', 'DESC']],
    transaction
  }) : [];
  const destinoPorCentro = new Map();
  for (const candidato of candidatos) {
    if (!destinoPorCentro.has(candidato.centro_costo_id)) {
      destinoPorCentro.set(candidato.centro_costo_id, candidato);
    }
  }
  const totales = new Map();
  for (const concepto of conceptosConPrecio) {
    const dists = distsPorConcepto.get(concepto.id) || [];
    const suma = dists.reduce((acc, d) => acc + Number(d.porcentaje), 0);
    if (Math.abs(suma - 100) > 0.001) {
      throw new _shared_utils_CustomError_js__WEBPACK_IMPORTED_MODULE_24__/* .ValidationError */ .yI('El reparto de centros de costo debe sumar 100%');
    }
    for (const distribucion of dists) {
      const destino = destinoPorCentro.get(distribucion.centro_costo_id);
      if (!destino) continue;
      const monto = Number(concepto.cantidad) * Number(concepto.precio_estimado) * Number(concepto.tipo_cambio_mxn_estimado) * (Number(distribucion.porcentaje) / 100);
      totales.set(destino.id, (totales.get(destino.id) || 0) + monto);
    }
  }
  for (const [presupuestoId, monto] of totales) {
    const redondeado = Math.round(monto * 100) / 100;
    if (redondeado > 0) {
      await (0,_presupuestos_service_js__WEBPACK_IMPORTED_MODULE_20__/* .registrarMovimiento */ .pG)({
        presupuesto_id: presupuestoId,
        tipo: 'reservado',
        entidad: 'solicitud',
        entidad_id: solicitud.id,
        monto: redondeado,
        usuario_id: userId,
        comentario: 'Reserva automatica por aprobacion de solicitud'
      }, transaction);
    }
  }
}
async function setDistribuciones(id, data, userId) {
  const solicitud = await _models_solicitudes_compras_js__WEBPACK_IMPORTED_MODULE_2__/* .SolicitudCompra */ .P.findByPk(id);
  if (!solicitud) throw new _shared_utils_CustomError_js__WEBPACK_IMPORTED_MODULE_24__/* .NotFoundError */ .m_('Solicitud no encontrada', {
    id
  });
  await (0,_shared_utils_empresaAccess_js__WEBPACK_IMPORTED_MODULE_22__/* .assertEmpresaAsignada */ .Ky)(solicitud.empresa_id, userId);
  return _db_db_js__WEBPACK_IMPORTED_MODULE_1__/* ["default"] */ .A.transaction(async transaction => {
    // Lock + validaciones DENTRO de la transaccion: un PUT concurrente con
    // la aprobacion espera el lock y luego ve 'aprobada' -> 409 (paridad TOCTOU)
    const actual = await _models_solicitudes_compras_js__WEBPACK_IMPORTED_MODULE_2__/* .SolicitudCompra */ .P.findByPk(id, {
      transaction,
      lock: transaction.LOCK.UPDATE
    });
    if (actual.estado !== 'pendiente_revision') {
      throw new _shared_utils_CustomError_js__WEBPACK_IMPORTED_MODULE_24__/* .ConflictError */ .fK('La distribucion solo puede cambiarse mientras la solicitud esta pendiente');
    }
    const conceptos = await _models_conceptos_solicituds_js__WEBPACK_IMPORTED_MODULE_3__/* .ConceptoSolicitud */ .i.findAll({
      where: {
        solicitud_id: actual.id
      },
      attributes: ['id'],
      transaction
    });
    const conceptoIds = new Set(conceptos.map(concepto => concepto.id));
    const enviados = new Set(data.distribuciones.map(d => Number(d.concepto_solicitud_id)));
    for (const conceptoId of enviados) {
      if (!conceptoIds.has(conceptoId)) {
        throw new _shared_utils_CustomError_js__WEBPACK_IMPORTED_MODULE_24__/* .ValidationError */ .yI('El renglon no pertenece a la solicitud');
      }
    }
    if (enviados.size !== conceptoIds.size) {
      throw new _shared_utils_CustomError_js__WEBPACK_IMPORTED_MODULE_24__/* .ValidationError */ .yI('Debe enviar el reparto de todos los renglones de la solicitud');
    }
    const vistos = new Set();
    for (const distribucion of data.distribuciones) {
      const clave = `${Number(distribucion.concepto_solicitud_id)}:${Number(distribucion.centro_costo_id)}`;
      if (vistos.has(clave)) {
        throw new _shared_utils_CustomError_js__WEBPACK_IMPORTED_MODULE_24__/* .ValidationError */ .yI('Centro duplicado en el reparto del renglón');
      }
      vistos.add(clave);
      const centro = await _models_centros_costos_js__WEBPACK_IMPORTED_MODULE_6__/* .CentroCosto */ .K.findOne({
        where: {
          id: distribucion.centro_costo_id,
          empresa_id: actual.empresa_id,
          activo: true
        },
        transaction
      });
      if (!centro) {
        throw new _shared_utils_CustomError_js__WEBPACK_IMPORTED_MODULE_24__/* .ValidationError */ .yI('El centro de costo no pertenece a la empresa de la solicitud');
      }
    }
    const porConcepto = new Map();
    for (const distribucion of data.distribuciones) {
      const key = Number(distribucion.concepto_solicitud_id);
      porConcepto.set(key, (porConcepto.get(key) || 0) + Number(distribucion.porcentaje));
    }
    for (const suma of porConcepto.values()) {
      if (Math.abs(suma - 100) > 0.001) {
        throw new _shared_utils_CustomError_js__WEBPACK_IMPORTED_MODULE_24__/* .ValidationError */ .yI('El reparto de centros de costo debe sumar 100%');
      }
    }
    for (const conceptoId of porConcepto.keys()) {
      await _models_distribuciones_centro_costo_js__WEBPACK_IMPORTED_MODULE_12__/* .DistribucionCentroCosto */ .B.destroy({
        where: {
          concepto_solicitud_id: conceptoId
        },
        force: true,
        transaction
      });
    }
    await _models_distribuciones_centro_costo_js__WEBPACK_IMPORTED_MODULE_12__/* .DistribucionCentroCosto */ .B.bulkCreate(data.distribuciones.map(distribucion => ({
      concepto_solicitud_id: distribucion.concepto_solicitud_id,
      centro_costo_id: distribucion.centro_costo_id,
      porcentaje: distribucion.porcentaje,
      created_by: userId
    })), {
      transaction
    });
    return getSolicitud(actual.id, userId, transaction);
  });
}
async function aprobarSolicitud(id, userId) {
  return _db_db_js__WEBPACK_IMPORTED_MODULE_1__/* ["default"] */ .A.transaction(transaction => decidir(id, userId, 'aprobada', null, transaction));
}
async function rechazarSolicitud(id, userId, motivo) {
  return _db_db_js__WEBPACK_IMPORTED_MODULE_1__/* ["default"] */ .A.transaction(transaction => decidir(id, userId, 'rechazada', motivo, transaction));
}
__webpack_async_result__();
} catch(e) { __webpack_async_result__(e); } });

/***/ },

/***/ 5848
(__unused_webpack___webpack_module__, __webpack_exports__, __webpack_require__) {

/* harmony export */ __webpack_require__.d(__webpack_exports__, {
/* harmony export */   L: () => (/* binding */ createCotizacionSchema),
/* harmony export */   m: () => (/* binding */ updateCotizacionSchema)
/* harmony export */ });
/* harmony import */ var zod__WEBPACK_IMPORTED_MODULE_0__ = __webpack_require__(2971);
/* harmony import */ var _users_validation_common_schema_js__WEBPACK_IMPORTED_MODULE_1__ = __webpack_require__(2457);
/* harmony import */ var _shared_validation_date_schema_js__WEBPACK_IMPORTED_MODULE_2__ = __webpack_require__(165);



const withMaxDecimals = (schema, max, label) => schema.refine(value => Math.abs(value * 10 ** max - Math.round(value * 10 ** max)) < 1e-6, {
  message: `${label} admite máximo ${max} decimales`
});
const impuestoSchema = zod__WEBPACK_IMPORTED_MODULE_0__.z.object({
  codigo_impuesto: zod__WEBPACK_IMPORTED_MODULE_0__.z.string().trim().min(1).max(10),
  tipo_impuesto: zod__WEBPACK_IMPORTED_MODULE_0__.z.enum(['traslado', 'retencion']),
  tipo_factor: zod__WEBPACK_IMPORTED_MODULE_0__.z.enum(['tasa', 'cuota', 'exento']),
  tasa_cuota: withMaxDecimals(zod__WEBPACK_IMPORTED_MODULE_0__.z.number().min(0), 8, 'tasa_cuota').nullable().optional(),
  base: zod__WEBPACK_IMPORTED_MODULE_0__.z.number().min(0)
}).superRefine((impuesto, ctx) => {
  if (impuesto.tipo_factor === 'exento') {
    if (impuesto.tasa_cuota != null) {
      ctx.addIssue({
        code: 'custom',
        message: 'exento no lleva tasa_cuota'
      });
    }
  } else if (impuesto.tasa_cuota == null) {
    ctx.addIssue({
      code: 'custom',
      message: 'tasa y cuota requieren tasa_cuota'
    });
  }
});
const conceptoSchema = zod__WEBPACK_IMPORTED_MODULE_0__.z.object({
  concepto_solicitud_id: _users_validation_common_schema_js__WEBPACK_IMPORTED_MODULE_1__/* .idSchema */ .fY.nullish(),
  unidad_medida_id: _users_validation_common_schema_js__WEBPACK_IMPORTED_MODULE_1__/* .idSchema */ .fY.nullish(),
  tipo_concepto: zod__WEBPACK_IMPORTED_MODULE_0__.z.enum(['producto', 'servicio']),
  producto_id: _users_validation_common_schema_js__WEBPACK_IMPORTED_MODULE_1__/* .idSchema */ .fY.nullish(),
  servicio_id: _users_validation_common_schema_js__WEBPACK_IMPORTED_MODULE_1__/* .idSchema */ .fY.nullish(),
  descripcion: zod__WEBPACK_IMPORTED_MODULE_0__.z.string().trim().min(1),
  cantidad: withMaxDecimals(zod__WEBPACK_IMPORTED_MODULE_0__.z.number().positive(), 2, 'cantidad'),
  precio_unitario: withMaxDecimals(zod__WEBPACK_IMPORTED_MODULE_0__.z.number().min(0), 4, 'precio_unitario'),
  impuestos: zod__WEBPACK_IMPORTED_MODULE_0__.z.array(impuestoSchema).optional()
}).refine(concepto => concepto.tipo_concepto === 'producto' && concepto.producto_id != null && concepto.servicio_id == null || concepto.tipo_concepto === 'servicio' && concepto.servicio_id != null && concepto.producto_id == null, {
  message: 'El renglón debe vincular un producto o un servicio'
});
const createCotizacionSchema = zod__WEBPACK_IMPORTED_MODULE_0__.z.object({
  solicitud_id: _users_validation_common_schema_js__WEBPACK_IMPORTED_MODULE_1__/* .idSchema */ .fY,
  proveedor_id: _users_validation_common_schema_js__WEBPACK_IMPORTED_MODULE_1__/* .idSchema */ .fY,
  numero_cotizacion: zod__WEBPACK_IMPORTED_MODULE_0__.z.string().trim().min(1).max(50).nullable().optional(),
  fecha_cotizacion: _shared_validation_date_schema_js__WEBPACK_IMPORTED_MODULE_2__/* .fechaIsoSchema */ .g,
  fecha_vigencia: _shared_validation_date_schema_js__WEBPACK_IMPORTED_MODULE_2__/* .fechaIsoSchema */ .g.nullable().optional(),
  dias_entrega: zod__WEBPACK_IMPORTED_MODULE_0__.z.number().int().min(0).nullable().optional(),
  condicion_pago_id: _users_validation_common_schema_js__WEBPACK_IMPORTED_MODULE_1__/* .idSchema */ .fY,
  moneda: zod__WEBPACK_IMPORTED_MODULE_0__.z.string().trim().regex(/^[A-Z]{3}$/).optional(),
  tipo_cambio_mxn: zod__WEBPACK_IMPORTED_MODULE_0__.z.number().gt(0).nullable().optional(),
  conceptos: zod__WEBPACK_IMPORTED_MODULE_0__.z.array(conceptoSchema).min(1)
});
const updateCotizacionSchema = zod__WEBPACK_IMPORTED_MODULE_0__.z.object({
  numero_cotizacion: zod__WEBPACK_IMPORTED_MODULE_0__.z.string().trim().min(1).max(50).nullable().optional(),
  fecha_cotizacion: _shared_validation_date_schema_js__WEBPACK_IMPORTED_MODULE_2__/* .fechaIsoSchema */ .g.nullable().optional(),
  fecha_vigencia: _shared_validation_date_schema_js__WEBPACK_IMPORTED_MODULE_2__/* .fechaIsoSchema */ .g.nullable().optional(),
  dias_entrega: zod__WEBPACK_IMPORTED_MODULE_0__.z.number().int().min(0).nullable().optional(),
  condicion_pago_id: _users_validation_common_schema_js__WEBPACK_IMPORTED_MODULE_1__/* .idSchema */ .fY.nullish(),
  moneda: zod__WEBPACK_IMPORTED_MODULE_0__.z.string().trim().regex(/^[A-Z]{3}$/).optional(),
  tipo_cambio_mxn: zod__WEBPACK_IMPORTED_MODULE_0__.z.number().gt(0).nullable().optional(),
  conceptos: zod__WEBPACK_IMPORTED_MODULE_0__.z.array(conceptoSchema).min(1).optional()
}).refine(_users_validation_common_schema_js__WEBPACK_IMPORTED_MODULE_1__/* .requireAtLeastOneKey */ .P$, {
  message: 'Debe enviar al menos un campo'
});

/***/ },

/***/ 4648
(__unused_webpack___webpack_module__, __webpack_exports__, __webpack_require__) {

/* harmony export */ __webpack_require__.d(__webpack_exports__, {
/* harmony export */   Mc: () => (/* binding */ motivoSchema),
/* harmony export */   T8: () => (/* binding */ updateFacturaSchema),
/* harmony export */   m6: () => (/* binding */ createFacturaSchema)
/* harmony export */ });
/* harmony import */ var zod__WEBPACK_IMPORTED_MODULE_0__ = __webpack_require__(2971);
/* harmony import */ var _users_validation_common_schema_js__WEBPACK_IMPORTED_MODULE_1__ = __webpack_require__(2457);
/* harmony import */ var _shared_validation_date_schema_js__WEBPACK_IMPORTED_MODULE_2__ = __webpack_require__(165);



const conceptoOrdenId = _users_validation_common_schema_js__WEBPACK_IMPORTED_MODULE_1__/* .idSchema */ .fY;
const monto = zod__WEBPACK_IMPORTED_MODULE_0__.z.number().min(0).max(9999999999.9999);
const impuestoDetalleInput = zod__WEBPACK_IMPORTED_MODULE_0__.z.object({
  concepto_orden_impuesto_id: _users_validation_common_schema_js__WEBPACK_IMPORTED_MODULE_1__/* .idSchema */ .fY.optional().nullable(),
  tipo_impuesto: zod__WEBPACK_IMPORTED_MODULE_0__.z.string().trim().min(1).max(50),
  naturaleza: zod__WEBPACK_IMPORTED_MODULE_0__.z.enum(['traslado', 'retencion']).optional().default('traslado'),
  tasa_o_cuota: monto,
  exento: zod__WEBPACK_IMPORTED_MODULE_0__.z.boolean().optional().default(false),
  importe: monto.optional()
}).strict().superRefine((value, ctx) => {
  if (value.exento && value.tasa_o_cuota !== 0) {
    ctx.addIssue({
      code: 'custom',
      path: ['tasa_o_cuota'],
      message: 'tasa_o_cuota debe ser 0 cuando exento es true'
    });
  }
  if (!value.exento && !(value.tasa_o_cuota > 0)) {
    ctx.addIssue({
      code: 'custom',
      path: ['tasa_o_cuota'],
      message: 'tasa_o_cuota debe ser mayor a 0 cuando exento es false'
    });
  }
});
const conceptoInput = zod__WEBPACK_IMPORTED_MODULE_0__.z.object({
  concepto_orden_id: conceptoOrdenId,
  cantidad: zod__WEBPACK_IMPORTED_MODULE_0__.z.number().positive('cantidad debe ser > 0').max(9999999999.9999),
  precio_unitario: zod__WEBPACK_IMPORTED_MODULE_0__.z.number().positive('precio_unitario debe ser > 0').max(9999999999.9999),
  impuestosDetalle: zod__WEBPACK_IMPORTED_MODULE_0__.z.array(impuestoDetalleInput).optional().default([])
}).strict();
const fechaVencimientoMayor = data => data.fecha_vencimiento >= data.fecha_emision;
const createFacturaSchema = zod__WEBPACK_IMPORTED_MODULE_0__.z.object({
  empresa_id: _users_validation_common_schema_js__WEBPACK_IMPORTED_MODULE_1__/* .idSchema */ .fY,
  proveedor_id: _users_validation_common_schema_js__WEBPACK_IMPORTED_MODULE_1__/* .idSchema */ .fY,
  orden_compra_id: _users_validation_common_schema_js__WEBPACK_IMPORTED_MODULE_1__/* .idSchema */ .fY,
  serie: zod__WEBPACK_IMPORTED_MODULE_0__.z.string().trim().min(1, 'serie es obligatorio').max(20, 'serie máximo 20 caracteres'),
  folio: zod__WEBPACK_IMPORTED_MODULE_0__.z.string().trim().min(1, 'folio es obligatorio').max(20, 'folio máximo 20 caracteres'),
  uuid_cfdi: zod__WEBPACK_IMPORTED_MODULE_0__.z.string().uuid('uuid_cfdi inválido').optional().nullable(),
  fecha_emision: _shared_validation_date_schema_js__WEBPACK_IMPORTED_MODULE_2__/* .fechaIsoSchema */ .g,
  fecha_vencimiento: _shared_validation_date_schema_js__WEBPACK_IMPORTED_MODULE_2__/* .fechaIsoSchema */ .g,
  condicion_pago_id: _users_validation_common_schema_js__WEBPACK_IMPORTED_MODULE_1__/* .idSchema */ .fY.optional().nullable(),
  emision_tipo: zod__WEBPACK_IMPORTED_MODULE_0__.z.enum(['normal', 'reimpresa', 'correccion']).optional().default('normal'),
  conceptos: zod__WEBPACK_IMPORTED_MODULE_0__.z.array(conceptoInput).optional().default([])
}).strict().superRefine((data, ctx) => {
  if (!fechaVencimientoMayor(data)) {
    ctx.addIssue({
      code: 'custom',
      path: ['fecha_vencimiento'],
      message: 'fecha_vencimiento debe ser >= fecha_emision'
    });
  }
});
const updateFacturaSchema = zod__WEBPACK_IMPORTED_MODULE_0__.z.object({
  serie: zod__WEBPACK_IMPORTED_MODULE_0__.z.string().trim().min(1).max(20).optional(),
  folio: zod__WEBPACK_IMPORTED_MODULE_0__.z.string().trim().min(1).max(20).optional(),
  uuid_cfdi: zod__WEBPACK_IMPORTED_MODULE_0__.z.string().uuid('uuid_cfdi inválido').nullable().optional(),
  fecha_emision: _shared_validation_date_schema_js__WEBPACK_IMPORTED_MODULE_2__/* .fechaIsoSchema */ .g.optional(),
  fecha_vencimiento: _shared_validation_date_schema_js__WEBPACK_IMPORTED_MODULE_2__/* .fechaIsoSchema */ .g.optional(),
  condicion_pago_id: _users_validation_common_schema_js__WEBPACK_IMPORTED_MODULE_1__/* .idSchema */ .fY.nullable().optional(),
  emision_tipo: zod__WEBPACK_IMPORTED_MODULE_0__.z.enum(['normal', 'reimpresa', 'correccion']).optional(),
  conceptos: zod__WEBPACK_IMPORTED_MODULE_0__.z.array(conceptoInput).min(1).optional()
}).strict().superRefine((data, ctx) => {
  if (Object.keys(data).length === 0) {
    ctx.addIssue({
      code: 'custom',
      message: 'Debe enviar al menos un campo para actualizar'
    });
  }
  if (data.fecha_emision !== undefined && data.fecha_vencimiento !== undefined && data.fecha_vencimiento < data.fecha_emision) {
    ctx.addIssue({
      code: 'custom',
      path: ['fecha_vencimiento'],
      message: 'fecha_vencimiento debe ser >= fecha_emision'
    });
  }
});
const motivoSchema = zod__WEBPACK_IMPORTED_MODULE_0__.z.object({
  motivo: zod__WEBPACK_IMPORTED_MODULE_0__.z.string().trim().min(3).max(500)
}).strict();

/***/ },

/***/ 2613
(__unused_webpack___webpack_module__, __webpack_exports__, __webpack_require__) {

/* harmony export */ __webpack_require__.d(__webpack_exports__, {
/* harmony export */   Id: () => (/* binding */ createOrdenSchema),
/* harmony export */   _l: () => (/* binding */ createOrdenDirectaSchema),
/* harmony export */   cW: () => (/* binding */ aprobadoresOpcionesSchema),
/* harmony export */   ht: () => (/* binding */ updateOrdenSchema),
/* harmony export */   jc: () => (/* binding */ asignarAprobacionesSchema),
/* harmony export */   wF: () => (/* binding */ decidirAprobacionSchema)
/* harmony export */ });
/* harmony import */ var zod__WEBPACK_IMPORTED_MODULE_0__ = __webpack_require__(2971);
/* harmony import */ var _users_validation_common_schema_js__WEBPACK_IMPORTED_MODULE_1__ = __webpack_require__(2457);
/* harmony import */ var _shared_validation_date_schema_js__WEBPACK_IMPORTED_MODULE_2__ = __webpack_require__(165);



const fecha = _shared_validation_date_schema_js__WEBPACK_IMPORTED_MODULE_2__/* .fechaIsoSchema */ .g;
const createOrdenSchema = zod__WEBPACK_IMPORTED_MODULE_0__.z.object({
  cotizacion_id: _users_validation_common_schema_js__WEBPACK_IMPORTED_MODULE_1__/* .idSchema */ .fY,
  fecha_orden: fecha,
  fecha_entrega: fecha.nullable().optional(),
  conceptos: zod__WEBPACK_IMPORTED_MODULE_0__.z.array(zod__WEBPACK_IMPORTED_MODULE_0__.z.object({
    concepto_cotizacion_id: _users_validation_common_schema_js__WEBPACK_IMPORTED_MODULE_1__/* .idSchema */ .fY,
    // decimal(12,2) en DB: valores con más decimales divergían de los totales
    cantidad: zod__WEBPACK_IMPORTED_MODULE_0__.z.number().positive().multipleOf(0.01)
  })).min(1)
});
const createOrdenDirectaSchema = zod__WEBPACK_IMPORTED_MODULE_0__.z.object({
  solicitud_id: _users_validation_common_schema_js__WEBPACK_IMPORTED_MODULE_1__/* .idSchema */ .fY,
  fecha_orden: fecha,
  fecha_entrega: fecha.nullable().optional(),
  conceptos: zod__WEBPACK_IMPORTED_MODULE_0__.z.array(zod__WEBPACK_IMPORTED_MODULE_0__.z.object({
    concepto_solicitud_id: _users_validation_common_schema_js__WEBPACK_IMPORTED_MODULE_1__/* .idSchema */ .fY,
    cantidad: zod__WEBPACK_IMPORTED_MODULE_0__.z.number().positive().multipleOf(0.01)
  })).min(1).optional()
});
const updateOrdenSchema = zod__WEBPACK_IMPORTED_MODULE_0__.z.object({
  fecha_orden: fecha.optional(),
  fecha_entrega: fecha.nullable().optional(),
  conceptos: zod__WEBPACK_IMPORTED_MODULE_0__.z.array(zod__WEBPACK_IMPORTED_MODULE_0__.z.object({
    concepto_cotizacion_id: _users_validation_common_schema_js__WEBPACK_IMPORTED_MODULE_1__/* .idSchema */ .fY,
    cantidad: zod__WEBPACK_IMPORTED_MODULE_0__.z.number().positive().multipleOf(0.01)
  })).min(1).optional()
}).refine(_users_validation_common_schema_js__WEBPACK_IMPORTED_MODULE_1__/* .requireAtLeastOneKey */ .P$, {
  message: 'Debe enviar al menos un campo'
});
const aprobadoresOpcionesSchema = zod__WEBPACK_IMPORTED_MODULE_0__.z.object({
  // query params llegan como string → coerce
  empresa_id: zod__WEBPACK_IMPORTED_MODULE_0__.z.coerce.number().int().positive()
});
const asignarAprobacionesSchema = zod__WEBPACK_IMPORTED_MODULE_0__.z.object({
  aprobadores: zod__WEBPACK_IMPORTED_MODULE_0__.z.array(zod__WEBPACK_IMPORTED_MODULE_0__.z.object({
    aprobador_id: _users_validation_common_schema_js__WEBPACK_IMPORTED_MODULE_1__/* .idSchema */ .fY,
    nivel: zod__WEBPACK_IMPORTED_MODULE_0__.z.number().int().min(1)
  })).min(1)
});
const decidirAprobacionSchema = zod__WEBPACK_IMPORTED_MODULE_0__.z.object({
  estado: zod__WEBPACK_IMPORTED_MODULE_0__.z.enum(['aprobada', 'rechazada']),
  comentario: zod__WEBPACK_IMPORTED_MODULE_0__.z.string().trim().min(1).optional()
}).refine(data => data.estado !== 'rechazada' || Boolean(data.comentario), {
  message: 'El rechazo requiere un comentario'
});

/***/ },

/***/ 4663
(__unused_webpack___webpack_module__, __webpack_exports__, __webpack_require__) {

/* harmony export */ __webpack_require__.d(__webpack_exports__, {
/* harmony export */   Kz: () => (/* binding */ updatePagoSchema),
/* harmony export */   bq: () => (/* binding */ createPagoSchema),
/* harmony export */   dG: () => (/* binding */ aplicarPagoSchema),
/* harmony export */   w_: () => (/* binding */ cancelarPagoSchema)
/* harmony export */ });
/* harmony import */ var zod__WEBPACK_IMPORTED_MODULE_0__ = __webpack_require__(2971);
/* harmony import */ var _users_validation_common_schema_js__WEBPACK_IMPORTED_MODULE_1__ = __webpack_require__(2457);
/* harmony import */ var _shared_validation_date_schema_js__WEBPACK_IMPORTED_MODULE_2__ = __webpack_require__(165);



const metodoSchema = zod__WEBPACK_IMPORTED_MODULE_0__.z.enum(['transferencia', 'cheque', 'efectivo', 'tarjeta', 'otro']);
const montoSchema = zod__WEBPACK_IMPORTED_MODULE_0__.z.number().positive().max(999999999999.9999);
const createPagoSchema = zod__WEBPACK_IMPORTED_MODULE_0__.z.object({
  empresa_id: _users_validation_common_schema_js__WEBPACK_IMPORTED_MODULE_1__/* .idSchema */ .fY,
  proveedor_id: _users_validation_common_schema_js__WEBPACK_IMPORTED_MODULE_1__/* .idSchema */ .fY,
  fecha_pago: _shared_validation_date_schema_js__WEBPACK_IMPORTED_MODULE_2__/* .fechaIsoSchema */ .g,
  monto: montoSchema,
  moneda: zod__WEBPACK_IMPORTED_MODULE_0__.z.string().trim().regex(/^[A-Z]{3}$/).optional(),
  tipo_cambio_mxn: zod__WEBPACK_IMPORTED_MODULE_0__.z.number().positive().nullable().optional(),
  metodo: metodoSchema,
  referencia_bancaria: zod__WEBPACK_IMPORTED_MODULE_0__.z.string().trim().max(100).nullable().optional()
});
const updatePagoSchema = zod__WEBPACK_IMPORTED_MODULE_0__.z.object({
  fecha_pago: _shared_validation_date_schema_js__WEBPACK_IMPORTED_MODULE_2__/* .fechaIsoSchema */ .g.optional(),
  monto: montoSchema.optional(),
  metodo: metodoSchema.optional(),
  referencia_bancaria: zod__WEBPACK_IMPORTED_MODULE_0__.z.string().trim().max(100).nullable().optional()
}).refine(_users_validation_common_schema_js__WEBPACK_IMPORTED_MODULE_1__/* .requireAtLeastOneKey */ .P$, {
  message: 'Debe enviar al menos un campo'
});
const aplicarPagoSchema = zod__WEBPACK_IMPORTED_MODULE_0__.z.object({
  factura_id: zod__WEBPACK_IMPORTED_MODULE_0__.z.string().uuid(),
  monto_aplicado: montoSchema
});
const cancelarPagoSchema = zod__WEBPACK_IMPORTED_MODULE_0__.z.object({
  motivo_cancelacion: zod__WEBPACK_IMPORTED_MODULE_0__.z.string().trim().min(1).max(500)
});

/***/ },

/***/ 5488
(__unused_webpack___webpack_module__, __webpack_exports__, __webpack_require__) {

/* harmony export */ __webpack_require__.d(__webpack_exports__, {
/* harmony export */   P: () => (/* binding */ createPresupuestoSchema),
/* harmony export */   m: () => (/* binding */ updatePresupuestoSchema)
/* harmony export */ });
/* harmony import */ var zod__WEBPACK_IMPORTED_MODULE_0__ = __webpack_require__(2971);
/* harmony import */ var _users_validation_common_schema_js__WEBPACK_IMPORTED_MODULE_1__ = __webpack_require__(2457);


const createPresupuestoSchema = zod__WEBPACK_IMPORTED_MODULE_0__.z.object({
  empresa_id: _users_validation_common_schema_js__WEBPACK_IMPORTED_MODULE_1__/* .idSchema */ .fY,
  centro_costo_id: _users_validation_common_schema_js__WEBPACK_IMPORTED_MODULE_1__/* .idSchema */ .fY,
  anio: zod__WEBPACK_IMPORTED_MODULE_0__.z.number().int().min(2000).max(2147483647),
  mes: zod__WEBPACK_IMPORTED_MODULE_0__.z.number().int().min(0).max(12),
  monto_asignado: zod__WEBPACK_IMPORTED_MODULE_0__.z.number().min(0).max(999999999999.99)
});
const updatePresupuestoSchema = zod__WEBPACK_IMPORTED_MODULE_0__.z.object({
  monto_asignado: zod__WEBPACK_IMPORTED_MODULE_0__.z.number().min(0).max(999999999999.99).optional(),
  activo: zod__WEBPACK_IMPORTED_MODULE_0__.z.boolean().optional()
}).refine(_users_validation_common_schema_js__WEBPACK_IMPORTED_MODULE_1__/* .requireAtLeastOneKey */ .P$, {
  message: 'Debe enviar al menos un campo'
});

/***/ },

/***/ 9163
(__unused_webpack___webpack_module__, __webpack_exports__, __webpack_require__) {

/* harmony export */ __webpack_require__.d(__webpack_exports__, {
/* harmony export */   B: () => (/* binding */ updateRecepcionSchema),
/* harmony export */   m: () => (/* binding */ createRecepcionSchema)
/* harmony export */ });
/* harmony import */ var zod__WEBPACK_IMPORTED_MODULE_0__ = __webpack_require__(2971);
/* harmony import */ var _users_validation_common_schema_js__WEBPACK_IMPORTED_MODULE_1__ = __webpack_require__(2457);
/* harmony import */ var _shared_validation_date_schema_js__WEBPACK_IMPORTED_MODULE_2__ = __webpack_require__(165);



const cantidad = zod__WEBPACK_IMPORTED_MODULE_0__.z.number().min(0).max(9999999999.99).multipleOf(0.01);
const conceptoRecepcionInput = zod__WEBPACK_IMPORTED_MODULE_0__.z.object({
  concepto_orden_id: _users_validation_common_schema_js__WEBPACK_IMPORTED_MODULE_1__/* .idSchema */ .fY,
  cantidad_recibida: cantidad,
  cantidad_rechazada: cantidad.optional().default(0),
  observaciones: zod__WEBPACK_IMPORTED_MODULE_0__.z.string().trim().nullable().optional()
});

// El cliente NUNCA envía estado: el servicio lo recalcula (spec)
const createRecepcionSchema = zod__WEBPACK_IMPORTED_MODULE_0__.z.object({
  orden_compra_id: _users_validation_common_schema_js__WEBPACK_IMPORTED_MODULE_1__/* .idSchema */ .fY,
  almacen_id: _users_validation_common_schema_js__WEBPACK_IMPORTED_MODULE_1__/* .idSchema */ .fY.nullable().optional(),
  fecha_recepcion: _shared_validation_date_schema_js__WEBPACK_IMPORTED_MODULE_2__/* .fechaIsoSchema */ .g,
  observaciones: zod__WEBPACK_IMPORTED_MODULE_0__.z.string().trim().nullable().optional(),
  conceptos: zod__WEBPACK_IMPORTED_MODULE_0__.z.array(conceptoRecepcionInput).min(1)
});
const updateRecepcionSchema = zod__WEBPACK_IMPORTED_MODULE_0__.z.object({
  almacen_id: _users_validation_common_schema_js__WEBPACK_IMPORTED_MODULE_1__/* .idSchema */ .fY.nullable().optional(),
  observaciones: zod__WEBPACK_IMPORTED_MODULE_0__.z.string().trim().nullable().optional(),
  conceptos: zod__WEBPACK_IMPORTED_MODULE_0__.z.array(conceptoRecepcionInput).min(1).optional()
}).refine(data => data.observaciones !== undefined || data.conceptos !== undefined || data.almacen_id !== undefined, {
  message: 'Debe enviar observaciones, almacen o conceptos para actualizar'
});

/***/ },

/***/ 4379
(__unused_webpack___webpack_module__, __webpack_exports__, __webpack_require__) {

/* harmony export */ __webpack_require__.d(__webpack_exports__, {
/* harmony export */   Cv: () => (/* binding */ createSolicitudSchema),
/* harmony export */   a0: () => (/* binding */ rechazarSchema),
/* harmony export */   dW: () => (/* binding */ updateSolicitudSchema),
/* harmony export */   zQ: () => (/* binding */ distribucionesSchema)
/* harmony export */ });
/* harmony import */ var zod__WEBPACK_IMPORTED_MODULE_0__ = __webpack_require__(2971);
/* harmony import */ var _users_validation_common_schema_js__WEBPACK_IMPORTED_MODULE_1__ = __webpack_require__(2457);
/* harmony import */ var _shared_validation_date_schema_js__WEBPACK_IMPORTED_MODULE_2__ = __webpack_require__(165);



const impuestoSolicitudSchema = zod__WEBPACK_IMPORTED_MODULE_0__.z.object({
  codigo_impuesto: zod__WEBPACK_IMPORTED_MODULE_0__.z.string().trim().min(1).max(10),
  tipo_impuesto: zod__WEBPACK_IMPORTED_MODULE_0__.z.enum(['traslado', 'retencion']),
  tipo_factor: zod__WEBPACK_IMPORTED_MODULE_0__.z.enum(['tasa', 'cuota', 'exento']),
  tasa_cuota: zod__WEBPACK_IMPORTED_MODULE_0__.z.number().min(0).nullable().optional()
}).superRefine((impuesto, ctx) => {
  if (impuesto.tipo_factor === 'exento') {
    if (impuesto.tasa_cuota != null) {
      ctx.addIssue({
        code: 'custom',
        message: 'exento no lleva tasa_cuota'
      });
    }
  } else if (impuesto.tasa_cuota == null) {
    ctx.addIssue({
      code: 'custom',
      message: 'tasa y cuota requieren tasa_cuota'
    });
  }
});
const conceptoSchema = zod__WEBPACK_IMPORTED_MODULE_0__.z.object({
  descripcion: zod__WEBPACK_IMPORTED_MODULE_0__.z.string().trim().min(1),
  tipo_concepto: zod__WEBPACK_IMPORTED_MODULE_0__.z.enum(['producto', 'servicio']),
  producto_id: _users_validation_common_schema_js__WEBPACK_IMPORTED_MODULE_1__/* .idSchema */ .fY.nullish(),
  servicio_id: _users_validation_common_schema_js__WEBPACK_IMPORTED_MODULE_1__/* .idSchema */ .fY.nullish(),
  cantidad: zod__WEBPACK_IMPORTED_MODULE_0__.z.number().positive(),
  unidad_medida_id: _users_validation_common_schema_js__WEBPACK_IMPORTED_MODULE_1__/* .idSchema */ .fY.nullable().optional(),
  precio_estimado: zod__WEBPACK_IMPORTED_MODULE_0__.z.number().min(0).nullable().optional(),
  distribuciones: zod__WEBPACK_IMPORTED_MODULE_0__.z.array(zod__WEBPACK_IMPORTED_MODULE_0__.z.object({
    centro_costo_id: _users_validation_common_schema_js__WEBPACK_IMPORTED_MODULE_1__/* .idSchema */ .fY,
    porcentaje: zod__WEBPACK_IMPORTED_MODULE_0__.z.number().gt(0).max(100)
  })).min(1).optional(),
  impuestos: zod__WEBPACK_IMPORTED_MODULE_0__.z.array(impuestoSolicitudSchema).optional(),
  moneda_estimacion: zod__WEBPACK_IMPORTED_MODULE_0__.z.string().trim().regex(/^[A-Z]{3}$/).default('MXN'),
  tipo_cambio_mxn_estimado: zod__WEBPACK_IMPORTED_MODULE_0__.z.number().gt(0).default(1)
}).refine(concepto => concepto.tipo_concepto === 'producto' && concepto.producto_id != null && concepto.servicio_id == null || concepto.tipo_concepto === 'servicio' && concepto.servicio_id != null && concepto.producto_id == null, {
  message: 'El renglón debe vincular un producto o un servicio'
}).refine(concepto => concepto.moneda_estimacion !== 'MXN' || Number(concepto.tipo_cambio_mxn_estimado) === 1, {
  message: 'El tipo de cambio de estimación en MXN debe ser 1'
});
const distribucionesSchema = zod__WEBPACK_IMPORTED_MODULE_0__.z.object({
  distribuciones: zod__WEBPACK_IMPORTED_MODULE_0__.z.array(zod__WEBPACK_IMPORTED_MODULE_0__.z.object({
    concepto_solicitud_id: _users_validation_common_schema_js__WEBPACK_IMPORTED_MODULE_1__/* .idSchema */ .fY,
    centro_costo_id: _users_validation_common_schema_js__WEBPACK_IMPORTED_MODULE_1__/* .idSchema */ .fY,
    porcentaje: zod__WEBPACK_IMPORTED_MODULE_0__.z.number().gt(0).max(100)
  })).min(1)
});
const repartoCentrosSchema = zod__WEBPACK_IMPORTED_MODULE_0__.z.array(zod__WEBPACK_IMPORTED_MODULE_0__.z.object({
  centro_costo_id: _users_validation_common_schema_js__WEBPACK_IMPORTED_MODULE_1__/* .idSchema */ .fY,
  porcentaje: zod__WEBPACK_IMPORTED_MODULE_0__.z.number().gt(0).max(100)
})).min(1);
const flujoDirectoRefine = (data, ctx) => {
  if (data.requiere_cotizacion !== false) return;
  if (data.condicion_pago_id == null) {
    ctx.addIssue({
      code: 'custom',
      path: ['condicion_pago_id'],
      message: 'condicion_pago_id es requerido en solicitud directa sin cotización'
    });
  }
  if (data.metodo_pago == null) {
    ctx.addIssue({
      code: 'custom',
      path: ['metodo_pago'],
      message: 'metodo_pago es requerido en solicitud directa sin cotización'
    });
  }
  if (data.moneda == null || data.moneda === '') {
    ctx.addIssue({
      code: 'custom',
      path: ['moneda'],
      message: 'moneda es requerido en solicitud directa sin cotización'
    });
  }
  if (data.proveedor_id == null) {
    ctx.addIssue({
      code: 'custom',
      path: ['proveedor_id'],
      message: 'proveedor_id es requerido en solicitud directa sin cotización'
    });
  }
  ;
  (data.conceptos || []).forEach((concepto, index) => {
    if (concepto.precio_estimado == null || Number(concepto.precio_estimado) <= 0) {
      ctx.addIssue({
        code: 'custom',
        path: ['conceptos', index, 'precio_estimado'],
        message: 'precio_estimado debe ser mayor a 0 en solicitud directa sin cotización'
      });
    }
  });
};
const createSolicitudSchema = zod__WEBPACK_IMPORTED_MODULE_0__.z.object({
  empresa_id: _users_validation_common_schema_js__WEBPACK_IMPORTED_MODULE_1__/* .idSchema */ .fY,
  centro_costo_id: _users_validation_common_schema_js__WEBPACK_IMPORTED_MODULE_1__/* .idSchema */ .fY,
  temporada_id: _users_validation_common_schema_js__WEBPACK_IMPORTED_MODULE_1__/* .idSchema */ .fY,
  requiere_cotizacion: zod__WEBPACK_IMPORTED_MODULE_0__.z.boolean().optional().default(true),
  proveedor_id: _users_validation_common_schema_js__WEBPACK_IMPORTED_MODULE_1__/* .idSchema */ .fY.nullable().optional(),
  metodo_pago: zod__WEBPACK_IMPORTED_MODULE_0__.z.enum(['transferencia', 'deposito', 'contado']).nullable().optional(),
  condicion_pago_id: _users_validation_common_schema_js__WEBPACK_IMPORTED_MODULE_1__/* .idSchema */ .fY.nullable().optional(),
  moneda: zod__WEBPACK_IMPORTED_MODULE_0__.z.string().trim().regex(/^[A-Z]{3}$/).nullable().optional(),
  tipo_cambio_mxn: zod__WEBPACK_IMPORTED_MODULE_0__.z.number().gt(0).nullable().optional(),
  tipo: zod__WEBPACK_IMPORTED_MODULE_0__.z.enum(['material', 'servicio']),
  descripcion: zod__WEBPACK_IMPORTED_MODULE_0__.z.string().trim().min(1),
  justificacion: zod__WEBPACK_IMPORTED_MODULE_0__.z.string().trim().max(2000).nullable().optional(),
  fecha_solicitud: _shared_validation_date_schema_js__WEBPACK_IMPORTED_MODULE_2__/* .fechaIsoSchema */ .g,
  fecha_requerida: _shared_validation_date_schema_js__WEBPACK_IMPORTED_MODULE_2__/* .fechaIsoSchema */ .g.nullable().optional(),
  conceptos: zod__WEBPACK_IMPORTED_MODULE_0__.z.array(conceptoSchema).min(1),
  distribuciones: repartoCentrosSchema.optional()
}).superRefine(flujoDirectoRefine);
const updateSolicitudSchema = zod__WEBPACK_IMPORTED_MODULE_0__.z.object({
  empresa_id: _users_validation_common_schema_js__WEBPACK_IMPORTED_MODULE_1__/* .idSchema */ .fY.optional(),
  centro_costo_id: _users_validation_common_schema_js__WEBPACK_IMPORTED_MODULE_1__/* .idSchema */ .fY.optional(),
  temporada_id: _users_validation_common_schema_js__WEBPACK_IMPORTED_MODULE_1__/* .idSchema */ .fY.nullable().optional(),
  requiere_cotizacion: zod__WEBPACK_IMPORTED_MODULE_0__.z.boolean().optional(),
  proveedor_id: _users_validation_common_schema_js__WEBPACK_IMPORTED_MODULE_1__/* .idSchema */ .fY.nullable().optional(),
  metodo_pago: zod__WEBPACK_IMPORTED_MODULE_0__.z.enum(['transferencia', 'deposito', 'contado']).nullable().optional(),
  condicion_pago_id: _users_validation_common_schema_js__WEBPACK_IMPORTED_MODULE_1__/* .idSchema */ .fY.nullable().optional(),
  moneda: zod__WEBPACK_IMPORTED_MODULE_0__.z.string().trim().regex(/^[A-Z]{3}$/).nullable().optional(),
  tipo_cambio_mxn: zod__WEBPACK_IMPORTED_MODULE_0__.z.number().gt(0).nullable().optional(),
  tipo: zod__WEBPACK_IMPORTED_MODULE_0__.z.enum(['material', 'servicio']).optional(),
  descripcion: zod__WEBPACK_IMPORTED_MODULE_0__.z.string().trim().min(1).optional(),
  justificacion: zod__WEBPACK_IMPORTED_MODULE_0__.z.string().trim().max(2000).nullable().optional(),
  fecha_solicitud: _shared_validation_date_schema_js__WEBPACK_IMPORTED_MODULE_2__/* .fechaIsoSchema */ .g.optional(),
  fecha_requerida: _shared_validation_date_schema_js__WEBPACK_IMPORTED_MODULE_2__/* .fechaIsoSchema */ .g.nullable().optional(),
  conceptos: zod__WEBPACK_IMPORTED_MODULE_0__.z.array(conceptoSchema).min(1).optional(),
  distribuciones: repartoCentrosSchema.optional()
}).refine(_users_validation_common_schema_js__WEBPACK_IMPORTED_MODULE_1__/* .requireAtLeastOneKey */ .P$, {
  message: 'Debe enviar al menos un campo'
}).superRefine((data, ctx) => {
  if (data.requiere_cotizacion !== false) return;
  if (data.condicion_pago_id === null) {
    ctx.addIssue({
      code: 'custom',
      path: ['condicion_pago_id'],
      message: 'condicion_pago_id es requerido en solicitud directa sin cotización'
    });
  }
  if (data.metodo_pago === null) {
    ctx.addIssue({
      code: 'custom',
      path: ['metodo_pago'],
      message: 'metodo_pago es requerido en solicitud directa sin cotización'
    });
  }
  if (data.moneda === null || data.moneda === '') {
    ctx.addIssue({
      code: 'custom',
      path: ['moneda'],
      message: 'moneda es requerido en solicitud directa sin cotización'
    });
  }
  if (data.proveedor_id === null) {
    ctx.addIssue({
      code: 'custom',
      path: ['proveedor_id'],
      message: 'proveedor_id es requerido en solicitud directa sin cotización'
    });
  }
  ;
  (data.conceptos || []).forEach((concepto, index) => {
    if (concepto.precio_estimado == null || Number(concepto.precio_estimado) <= 0) {
      ctx.addIssue({
        code: 'custom',
        path: ['conceptos', index, 'precio_estimado'],
        message: 'precio_estimado debe ser mayor a 0 en solicitud directa sin cotización'
      });
    }
  });
});
const rechazarSchema = zod__WEBPACK_IMPORTED_MODULE_0__.z.object({
  motivo_rechazo: zod__WEBPACK_IMPORTED_MODULE_0__.z.string().trim().min(1)
});

/***/ },

/***/ 6707
(__webpack_module__, __webpack_exports__, __webpack_require__) {

__webpack_require__.a(__webpack_module__, async (__webpack_handle_async_dependencies__, __webpack_async_result__) => { try {
/* harmony export */ __webpack_require__.d(__webpack_exports__, {
/* harmony export */   o: () => (/* binding */ inventarioController)
/* harmony export */ });
/* harmony import */ var _services_inventario_service_js__WEBPACK_IMPORTED_MODULE_0__ = __webpack_require__(9401);
/* harmony import */ var _shared_utils_response_js__WEBPACK_IMPORTED_MODULE_1__ = __webpack_require__(8053);
var __webpack_async_dependencies__ = __webpack_handle_async_dependencies__([_services_inventario_service_js__WEBPACK_IMPORTED_MODULE_0__]);
var __webpack_async_dependencies_result__ = (__webpack_async_dependencies__.then ? (await __webpack_async_dependencies__)() : __webpack_async_dependencies__);
_services_inventario_service_js__WEBPACK_IMPORTED_MODULE_0__ = __webpack_async_dependencies_result__[0];


const inventarioController = {
  async existencias(req, res) {
    const {
      rows,
      count,
      page,
      limit
    } = await (0,_services_inventario_service_js__WEBPACK_IMPORTED_MODULE_0__/* .listExistencias */ .tR)(req.query, req.currentUser.id);
    return (0,_shared_utils_response_js__WEBPACK_IMPORTED_MODULE_1__/* .paginated */ .od)(res, rows, count, page, limit);
  },
  async movimientos(req, res) {
    const {
      rows,
      count,
      page,
      limit
    } = await (0,_services_inventario_service_js__WEBPACK_IMPORTED_MODULE_0__/* .listMovimientos */ .BE)(req.query, req.currentUser.id);
    return (0,_shared_utils_response_js__WEBPACK_IMPORTED_MODULE_1__/* .paginated */ .od)(res, rows, count, page, limit);
  },
  async salida(req, res) {
    return (0,_shared_utils_response_js__WEBPACK_IMPORTED_MODULE_1__/* .created */ .zu)(res, await (0,_services_inventario_service_js__WEBPACK_IMPORTED_MODULE_0__/* .registrarSalida */ .GM)(req.body, req.currentUser.id), 'Salida registrada exitosamente');
  },
  async ajuste(req, res) {
    return (0,_shared_utils_response_js__WEBPACK_IMPORTED_MODULE_1__/* .created */ .zu)(res, await (0,_services_inventario_service_js__WEBPACK_IMPORTED_MODULE_0__/* .registrarAjuste */ .Ce)(req.body, req.currentUser.id), 'Ajuste registrado exitosamente');
  }
};
__webpack_async_result__();
} catch(e) { __webpack_async_result__(e); } });

/***/ },

/***/ 3548
(__webpack_module__, __webpack_exports__, __webpack_require__) {

__webpack_require__.a(__webpack_module__, async (__webpack_handle_async_dependencies__, __webpack_async_result__) => { try {
/* harmony export */ __webpack_require__.d(__webpack_exports__, {
/* harmony export */   G: () => (/* binding */ solicitudesInventarioController)
/* harmony export */ });
/* harmony import */ var _services_solicitudes_inventario_service_js__WEBPACK_IMPORTED_MODULE_0__ = __webpack_require__(1432);
/* harmony import */ var _shared_utils_response_js__WEBPACK_IMPORTED_MODULE_1__ = __webpack_require__(8053);
var __webpack_async_dependencies__ = __webpack_handle_async_dependencies__([_services_solicitudes_inventario_service_js__WEBPACK_IMPORTED_MODULE_0__]);
var __webpack_async_dependencies_result__ = (__webpack_async_dependencies__.then ? (await __webpack_async_dependencies__)() : __webpack_async_dependencies__);
_services_solicitudes_inventario_service_js__WEBPACK_IMPORTED_MODULE_0__ = __webpack_async_dependencies_result__[0];


const solicitudesInventarioController = {
  async list(req, res) {
    const {
      rows,
      count,
      page,
      limit
    } = await (0,_services_solicitudes_inventario_service_js__WEBPACK_IMPORTED_MODULE_0__/* .listSolicitudesInventario */ .AA)(req.query, req.currentUser.id);
    return (0,_shared_utils_response_js__WEBPACK_IMPORTED_MODULE_1__/* .paginated */ .od)(res, rows, count, page, limit);
  },
  async getOne(req, res) {
    return (0,_shared_utils_response_js__WEBPACK_IMPORTED_MODULE_1__/* .success */ .kX)(res, await (0,_services_solicitudes_inventario_service_js__WEBPACK_IMPORTED_MODULE_0__/* .getSolicitudInventario */ .SU)(req.params.id, req.currentUser.id));
  },
  async create(req, res) {
    return (0,_shared_utils_response_js__WEBPACK_IMPORTED_MODULE_1__/* .created */ .zu)(res, await (0,_services_solicitudes_inventario_service_js__WEBPACK_IMPORTED_MODULE_0__/* .createSolicitudInventario */ .qX)(req.body, req.currentUser.id), 'Solicitud de inventario creada exitosamente');
  },
  async aprobar(req, res) {
    return (0,_shared_utils_response_js__WEBPACK_IMPORTED_MODULE_1__/* .updated */ .C2)(res, await (0,_services_solicitudes_inventario_service_js__WEBPACK_IMPORTED_MODULE_0__/* .aprobarSolicitudInventario */ .lO)(req.params.id, req.currentUser.id), 'Solicitud aprobada');
  },
  async rechazar(req, res) {
    return (0,_shared_utils_response_js__WEBPACK_IMPORTED_MODULE_1__/* .updated */ .C2)(res, await (0,_services_solicitudes_inventario_service_js__WEBPACK_IMPORTED_MODULE_0__/* .rechazarSolicitudInventario */ .S_)(req.params.id, req.body.motivo_rechazo, req.currentUser.id), 'Solicitud rechazada');
  },
  async despachar(req, res) {
    return (0,_shared_utils_response_js__WEBPACK_IMPORTED_MODULE_1__/* .updated */ .C2)(res, await (0,_services_solicitudes_inventario_service_js__WEBPACK_IMPORTED_MODULE_0__/* .despacharSolicitudInventario */ .jb)(req.params.id, req.body.detalles, req.currentUser.id), 'Despacho registrado');
  },
  async recibir(req, res) {
    return (0,_shared_utils_response_js__WEBPACK_IMPORTED_MODULE_1__/* .updated */ .C2)(res, await (0,_services_solicitudes_inventario_service_js__WEBPACK_IMPORTED_MODULE_0__/* .recibirSolicitudInventario */ .qH)(req.params.id, req.body.detalles, req.currentUser.id), 'Recepción registrada');
  },
  async cancelar(req, res) {
    return (0,_shared_utils_response_js__WEBPACK_IMPORTED_MODULE_1__/* .updated */ .C2)(res, await (0,_services_solicitudes_inventario_service_js__WEBPACK_IMPORTED_MODULE_0__/* .cancelarSolicitudInventario */ .ds)(req.params.id, req.body.motivo_cancelacion, req.currentUser.id), 'Solicitud cancelada');
  }
};
__webpack_async_result__();
} catch(e) { __webpack_async_result__(e); } });

/***/ },

/***/ 3376
(__webpack_module__, __webpack_exports__, __webpack_require__) {

__webpack_require__.a(__webpack_module__, async (__webpack_handle_async_dependencies__, __webpack_async_result__) => { try {
/* harmony export */ __webpack_require__.d(__webpack_exports__, {
/* harmony export */   B: () => (/* binding */ inventarioRouter)
/* harmony export */ });
/* harmony import */ var express__WEBPACK_IMPORTED_MODULE_0__ = __webpack_require__(2674);
/* harmony import */ var _controllers_inventario_controller_js__WEBPACK_IMPORTED_MODULE_1__ = __webpack_require__(6707);
/* harmony import */ var _shared_middleware_authMiddleware_js__WEBPACK_IMPORTED_MODULE_2__ = __webpack_require__(869);
/* harmony import */ var _shared_middleware_loadActiveUser_js__WEBPACK_IMPORTED_MODULE_3__ = __webpack_require__(4046);
/* harmony import */ var _shared_middleware_requirePermission_js__WEBPACK_IMPORTED_MODULE_4__ = __webpack_require__(5387);
/* harmony import */ var _shared_middleware_validateSchema_js__WEBPACK_IMPORTED_MODULE_5__ = __webpack_require__(8926);
/* harmony import */ var _validation_inventario_schema_js__WEBPACK_IMPORTED_MODULE_6__ = __webpack_require__(5724);
var __webpack_async_dependencies__ = __webpack_handle_async_dependencies__([_controllers_inventario_controller_js__WEBPACK_IMPORTED_MODULE_1__, _shared_middleware_loadActiveUser_js__WEBPACK_IMPORTED_MODULE_3__, _shared_middleware_requirePermission_js__WEBPACK_IMPORTED_MODULE_4__]);
([_controllers_inventario_controller_js__WEBPACK_IMPORTED_MODULE_1__, _shared_middleware_loadActiveUser_js__WEBPACK_IMPORTED_MODULE_3__, _shared_middleware_requirePermission_js__WEBPACK_IMPORTED_MODULE_4__] = __webpack_async_dependencies__.then ? (await __webpack_async_dependencies__)() : __webpack_async_dependencies__);







const inventarioRouter = (0,express__WEBPACK_IMPORTED_MODULE_0__.Router)();
inventarioRouter.use(_shared_middleware_authMiddleware_js__WEBPACK_IMPORTED_MODULE_2__/* .authenticate */ .Q, _shared_middleware_loadActiveUser_js__WEBPACK_IMPORTED_MODULE_3__/* .loadActiveUser */ .o);
inventarioRouter.get('/existencias', (0,_shared_middleware_requirePermission_js__WEBPACK_IMPORTED_MODULE_4__/* .requirePermission */ .P)('inventario:gestionar'), _controllers_inventario_controller_js__WEBPACK_IMPORTED_MODULE_1__/* .inventarioController */ .o.existencias);
inventarioRouter.get('/movimientos', (0,_shared_middleware_requirePermission_js__WEBPACK_IMPORTED_MODULE_4__/* .requirePermission */ .P)('inventario:gestionar'), _controllers_inventario_controller_js__WEBPACK_IMPORTED_MODULE_1__/* .inventarioController */ .o.movimientos);
inventarioRouter.post('/salidas', (0,_shared_middleware_requirePermission_js__WEBPACK_IMPORTED_MODULE_4__/* .requirePermission */ .P)('inventario:gestionar'), (0,_shared_middleware_validateSchema_js__WEBPACK_IMPORTED_MODULE_5__/* .validateSchema */ .i)(_validation_inventario_schema_js__WEBPACK_IMPORTED_MODULE_6__/* .salidaSchema */ .U), _controllers_inventario_controller_js__WEBPACK_IMPORTED_MODULE_1__/* .inventarioController */ .o.salida);
inventarioRouter.post('/ajustes', (0,_shared_middleware_requirePermission_js__WEBPACK_IMPORTED_MODULE_4__/* .requirePermission */ .P)('inventario:gestionar'), (0,_shared_middleware_validateSchema_js__WEBPACK_IMPORTED_MODULE_5__/* .validateSchema */ .i)(_validation_inventario_schema_js__WEBPACK_IMPORTED_MODULE_6__/* .ajusteSchema */ .e), _controllers_inventario_controller_js__WEBPACK_IMPORTED_MODULE_1__/* .inventarioController */ .o.ajuste);
__webpack_async_result__();
} catch(e) { __webpack_async_result__(e); } });

/***/ },

/***/ 9123
(__webpack_module__, __webpack_exports__, __webpack_require__) {

__webpack_require__.a(__webpack_module__, async (__webpack_handle_async_dependencies__, __webpack_async_result__) => { try {
/* harmony export */ __webpack_require__.d(__webpack_exports__, {
/* harmony export */   B: () => (/* binding */ solicitudesInventarioRouter)
/* harmony export */ });
/* harmony import */ var express__WEBPACK_IMPORTED_MODULE_0__ = __webpack_require__(2674);
/* harmony import */ var _controllers_solicitudes_inventario_controller_js__WEBPACK_IMPORTED_MODULE_1__ = __webpack_require__(3548);
/* harmony import */ var _shared_middleware_authMiddleware_js__WEBPACK_IMPORTED_MODULE_2__ = __webpack_require__(869);
/* harmony import */ var _shared_middleware_loadActiveUser_js__WEBPACK_IMPORTED_MODULE_3__ = __webpack_require__(4046);
/* harmony import */ var _shared_middleware_requirePermission_js__WEBPACK_IMPORTED_MODULE_4__ = __webpack_require__(5387);
/* harmony import */ var _shared_middleware_requireAnyPermission_js__WEBPACK_IMPORTED_MODULE_5__ = __webpack_require__(5339);
/* harmony import */ var _shared_middleware_validateSchema_js__WEBPACK_IMPORTED_MODULE_6__ = __webpack_require__(8926);
/* harmony import */ var _validation_solicitud_inventario_schema_js__WEBPACK_IMPORTED_MODULE_7__ = __webpack_require__(5903);
var __webpack_async_dependencies__ = __webpack_handle_async_dependencies__([_controllers_solicitudes_inventario_controller_js__WEBPACK_IMPORTED_MODULE_1__, _shared_middleware_loadActiveUser_js__WEBPACK_IMPORTED_MODULE_3__, _shared_middleware_requirePermission_js__WEBPACK_IMPORTED_MODULE_4__, _shared_middleware_requireAnyPermission_js__WEBPACK_IMPORTED_MODULE_5__]);
([_controllers_solicitudes_inventario_controller_js__WEBPACK_IMPORTED_MODULE_1__, _shared_middleware_loadActiveUser_js__WEBPACK_IMPORTED_MODULE_3__, _shared_middleware_requirePermission_js__WEBPACK_IMPORTED_MODULE_4__, _shared_middleware_requireAnyPermission_js__WEBPACK_IMPORTED_MODULE_5__] = __webpack_async_dependencies__.then ? (await __webpack_async_dependencies__)() : __webpack_async_dependencies__);








const solicitudesInventarioRouter = (0,express__WEBPACK_IMPORTED_MODULE_0__.Router)();
const verSolicitudes = (0,_shared_middleware_requireAnyPermission_js__WEBPACK_IMPORTED_MODULE_5__/* .requireAnyPermission */ .H)(['inventario:solicitar', 'inventario:gestionar']);
solicitudesInventarioRouter.use(_shared_middleware_authMiddleware_js__WEBPACK_IMPORTED_MODULE_2__/* .authenticate */ .Q, _shared_middleware_loadActiveUser_js__WEBPACK_IMPORTED_MODULE_3__/* .loadActiveUser */ .o);
solicitudesInventarioRouter.get('/', verSolicitudes, _controllers_solicitudes_inventario_controller_js__WEBPACK_IMPORTED_MODULE_1__/* .solicitudesInventarioController */ .G.list);
solicitudesInventarioRouter.get('/:id', verSolicitudes, _controllers_solicitudes_inventario_controller_js__WEBPACK_IMPORTED_MODULE_1__/* .solicitudesInventarioController */ .G.getOne);
solicitudesInventarioRouter.post('/', (0,_shared_middleware_requirePermission_js__WEBPACK_IMPORTED_MODULE_4__/* .requirePermission */ .P)('inventario:solicitar'), (0,_shared_middleware_validateSchema_js__WEBPACK_IMPORTED_MODULE_6__/* .validateSchema */ .i)(_validation_solicitud_inventario_schema_js__WEBPACK_IMPORTED_MODULE_7__/* .createSolicitudInventarioSchema */ .vJ), _controllers_solicitudes_inventario_controller_js__WEBPACK_IMPORTED_MODULE_1__/* .solicitudesInventarioController */ .G.create);
solicitudesInventarioRouter.post('/:id/aprobar', (0,_shared_middleware_requirePermission_js__WEBPACK_IMPORTED_MODULE_4__/* .requirePermission */ .P)('inventario:gestionar'), _controllers_solicitudes_inventario_controller_js__WEBPACK_IMPORTED_MODULE_1__/* .solicitudesInventarioController */ .G.aprobar);
solicitudesInventarioRouter.post('/:id/rechazar', (0,_shared_middleware_requirePermission_js__WEBPACK_IMPORTED_MODULE_4__/* .requirePermission */ .P)('inventario:gestionar'), (0,_shared_middleware_validateSchema_js__WEBPACK_IMPORTED_MODULE_6__/* .validateSchema */ .i)(_validation_solicitud_inventario_schema_js__WEBPACK_IMPORTED_MODULE_7__/* .rechazarSolicitudInventarioSchema */ .nU), _controllers_solicitudes_inventario_controller_js__WEBPACK_IMPORTED_MODULE_1__/* .solicitudesInventarioController */ .G.rechazar);
solicitudesInventarioRouter.post('/:id/despachar', (0,_shared_middleware_requirePermission_js__WEBPACK_IMPORTED_MODULE_4__/* .requirePermission */ .P)('inventario:gestionar'), (0,_shared_middleware_validateSchema_js__WEBPACK_IMPORTED_MODULE_6__/* .validateSchema */ .i)(_validation_solicitud_inventario_schema_js__WEBPACK_IMPORTED_MODULE_7__/* .cantidadesDetalleSchema */ .N2), _controllers_solicitudes_inventario_controller_js__WEBPACK_IMPORTED_MODULE_1__/* .solicitudesInventarioController */ .G.despachar);
solicitudesInventarioRouter.post('/:id/recibir', (0,_shared_middleware_requirePermission_js__WEBPACK_IMPORTED_MODULE_4__/* .requirePermission */ .P)('inventario:gestionar'), (0,_shared_middleware_validateSchema_js__WEBPACK_IMPORTED_MODULE_6__/* .validateSchema */ .i)(_validation_solicitud_inventario_schema_js__WEBPACK_IMPORTED_MODULE_7__/* .cantidadesDetalleSchema */ .N2), _controllers_solicitudes_inventario_controller_js__WEBPACK_IMPORTED_MODULE_1__/* .solicitudesInventarioController */ .G.recibir);
solicitudesInventarioRouter.post('/:id/cancelar', (0,_shared_middleware_requirePermission_js__WEBPACK_IMPORTED_MODULE_4__/* .requirePermission */ .P)('inventario:gestionar'), (0,_shared_middleware_validateSchema_js__WEBPACK_IMPORTED_MODULE_6__/* .validateSchema */ .i)(_validation_solicitud_inventario_schema_js__WEBPACK_IMPORTED_MODULE_7__/* .cancelarSolicitudInventarioSchema */ .wQ), _controllers_solicitudes_inventario_controller_js__WEBPACK_IMPORTED_MODULE_1__/* .solicitudesInventarioController */ .G.cancelar);
__webpack_async_result__();
} catch(e) { __webpack_async_result__(e); } });

/***/ },

/***/ 986
(__webpack_module__, __webpack_exports__, __webpack_require__) {

__webpack_require__.a(__webpack_module__, async (__webpack_handle_async_dependencies__, __webpack_async_result__) => { try {
/* harmony export */ __webpack_require__.d(__webpack_exports__, {
/* harmony export */   _: () => (/* binding */ sumarExistencia)
/* harmony export */ });
/* harmony import */ var _db_db_js__WEBPACK_IMPORTED_MODULE_0__ = __webpack_require__(9815);
var __webpack_async_dependencies__ = __webpack_handle_async_dependencies__([_db_db_js__WEBPACK_IMPORTED_MODULE_0__]);
var __webpack_async_dependencies_result__ = (__webpack_async_dependencies__.then ? (await __webpack_async_dependencies__)() : __webpack_async_dependencies__);
_db_db_js__WEBPACK_IMPORTED_MODULE_0__ = __webpack_async_dependencies_result__[0];


// Suma atomica a la existencia (almacen, producto) creando la fila si no existe.
// Una sola sentencia SQL: recepciones concurrentes no pierden actualizaciones.
// Con costoUnitario recalcula el promedio ponderado en el mismo upsert
// (la asignacion de costo va ANTES que la de cantidad: usa valores viejos).
async function sumarExistencia(almacenId, productoId, delta, transaction, costoUnitario = null) {
  const cantidad = Number(delta);
  if (costoUnitario == null) {
    await _db_db_js__WEBPACK_IMPORTED_MODULE_0__/* ["default"] */ .A.query(`INSERT INTO inventario_existencias (almacen_id, producto_id, cantidad_existente, updated_at)
       VALUES (:almacenId, :productoId, :delta, NOW())
       ON DUPLICATE KEY UPDATE
         cantidad_existente = cantidad_existente + :delta,
         updated_at = NOW()`, {
      replacements: {
        almacenId,
        productoId,
        delta: cantidad
      },
      transaction
    });
    return;
  }
  const costo = Number(costoUnitario);
  await _db_db_js__WEBPACK_IMPORTED_MODULE_0__/* ["default"] */ .A.query(`INSERT INTO inventario_existencias (almacen_id, producto_id, cantidad_existente, costo_promedio_mxn, updated_at)
     VALUES (:almacenId, :productoId, :delta, :costo, NOW())
     ON DUPLICATE KEY UPDATE
       costo_promedio_mxn = CASE
         WHEN cantidad_existente + VALUES(cantidad_existente) = 0 THEN 0
         ELSE (cantidad_existente * costo_promedio_mxn + VALUES(cantidad_existente) * VALUES(costo_promedio_mxn))
              / (cantidad_existente + VALUES(cantidad_existente))
       END,
       cantidad_existente = cantidad_existente + VALUES(cantidad_existente),
       updated_at = NOW()`, {
    replacements: {
      almacenId,
      productoId,
      delta: cantidad,
      costo
    },
    transaction
  });
}
__webpack_async_result__();
} catch(e) { __webpack_async_result__(e); } });

/***/ },

/***/ 9401
(__webpack_module__, __webpack_exports__, __webpack_require__) {

__webpack_require__.a(__webpack_module__, async (__webpack_handle_async_dependencies__, __webpack_async_result__) => { try {
/* harmony export */ __webpack_require__.d(__webpack_exports__, {
/* harmony export */   BE: () => (/* binding */ listMovimientos),
/* harmony export */   Ce: () => (/* binding */ registrarAjuste),
/* harmony export */   GM: () => (/* binding */ registrarSalida),
/* harmony export */   Qp: () => (/* binding */ descontarExistenciaEnTx),
/* harmony export */   tR: () => (/* binding */ listExistencias)
/* harmony export */ });
/* harmony import */ var sequelize__WEBPACK_IMPORTED_MODULE_0__ = __webpack_require__(8265);
/* harmony import */ var _db_db_js__WEBPACK_IMPORTED_MODULE_1__ = __webpack_require__(9815);
/* harmony import */ var _models_inventario_existencias_js__WEBPACK_IMPORTED_MODULE_2__ = __webpack_require__(353);
/* harmony import */ var _models_movimientos_inventario_js__WEBPACK_IMPORTED_MODULE_3__ = __webpack_require__(569);
/* harmony import */ var _models_almacenes_js__WEBPACK_IMPORTED_MODULE_4__ = __webpack_require__(5306);
/* harmony import */ var _models_productos_js__WEBPACK_IMPORTED_MODULE_5__ = __webpack_require__(8780);
/* harmony import */ var _models_centros_costos_js__WEBPACK_IMPORTED_MODULE_6__ = __webpack_require__(721);
/* harmony import */ var _models_empresas_js__WEBPACK_IMPORTED_MODULE_7__ = __webpack_require__(2625);
/* harmony import */ var _models_unidades_medidas_js__WEBPACK_IMPORTED_MODULE_8__ = __webpack_require__(4746);
/* harmony import */ var _models_usuarios_js__WEBPACK_IMPORTED_MODULE_9__ = __webpack_require__(516);
/* harmony import */ var _shared_utils_listQuery_js__WEBPACK_IMPORTED_MODULE_10__ = __webpack_require__(3632);
/* harmony import */ var _shared_utils_empresaAccess_js__WEBPACK_IMPORTED_MODULE_11__ = __webpack_require__(3657);
/* harmony import */ var _shared_utils_CustomError_js__WEBPACK_IMPORTED_MODULE_12__ = __webpack_require__(4835);
/* harmony import */ var _existencias_service_js__WEBPACK_IMPORTED_MODULE_13__ = __webpack_require__(986);
var __webpack_async_dependencies__ = __webpack_handle_async_dependencies__([_db_db_js__WEBPACK_IMPORTED_MODULE_1__, _models_inventario_existencias_js__WEBPACK_IMPORTED_MODULE_2__, _models_movimientos_inventario_js__WEBPACK_IMPORTED_MODULE_3__, _models_almacenes_js__WEBPACK_IMPORTED_MODULE_4__, _models_productos_js__WEBPACK_IMPORTED_MODULE_5__, _models_centros_costos_js__WEBPACK_IMPORTED_MODULE_6__, _models_empresas_js__WEBPACK_IMPORTED_MODULE_7__, _models_unidades_medidas_js__WEBPACK_IMPORTED_MODULE_8__, _models_usuarios_js__WEBPACK_IMPORTED_MODULE_9__, _shared_utils_empresaAccess_js__WEBPACK_IMPORTED_MODULE_11__, _existencias_service_js__WEBPACK_IMPORTED_MODULE_13__]);
([_db_db_js__WEBPACK_IMPORTED_MODULE_1__, _models_inventario_existencias_js__WEBPACK_IMPORTED_MODULE_2__, _models_movimientos_inventario_js__WEBPACK_IMPORTED_MODULE_3__, _models_almacenes_js__WEBPACK_IMPORTED_MODULE_4__, _models_productos_js__WEBPACK_IMPORTED_MODULE_5__, _models_centros_costos_js__WEBPACK_IMPORTED_MODULE_6__, _models_empresas_js__WEBPACK_IMPORTED_MODULE_7__, _models_unidades_medidas_js__WEBPACK_IMPORTED_MODULE_8__, _models_usuarios_js__WEBPACK_IMPORTED_MODULE_9__, _shared_utils_empresaAccess_js__WEBPACK_IMPORTED_MODULE_11__, _existencias_service_js__WEBPACK_IMPORTED_MODULE_13__] = __webpack_async_dependencies__.then ? (await __webpack_async_dependencies__)() : __webpack_async_dependencies__);














const almacenInclude = empresaIds => ({
  model: _models_almacenes_js__WEBPACK_IMPORTED_MODULE_4__/* .Almacen */ .C,
  as: 'almacen',
  required: true,
  attributes: ['id', 'codigo', 'nombre', 'empresa_id'],
  where: {
    empresa_id: empresaIds
  },
  include: [{
    model: _models_empresas_js__WEBPACK_IMPORTED_MODULE_7__.Empresa,
    as: 'empresa',
    attributes: ['id', 'nombre']
  }]
});
const productoInclude = {
  model: _models_productos_js__WEBPACK_IMPORTED_MODULE_5__/* .Producto */ .z,
  as: 'producto',
  attributes: ['id', 'sku', 'nombre', 'unidad_medida_id'],
  include: [{
    model: _models_unidades_medidas_js__WEBPACK_IMPORTED_MODULE_8__/* .UnidadMedida */ .Q,
    as: 'unidadMedida',
    attributes: ['id', 'codigo', 'nombre']
  }]
};
const movimientoInclude = empresaIds => [almacenInclude(empresaIds), {
  model: _models_productos_js__WEBPACK_IMPORTED_MODULE_5__/* .Producto */ .z,
  as: 'producto',
  attributes: ['id', 'sku', 'nombre', 'unidad_medida_id']
}, {
  model: _models_usuarios_js__WEBPACK_IMPORTED_MODULE_9__/* .Usuario */ .P,
  as: 'usuario',
  attributes: ['id', 'usuario', 'nombre_completo']
}, {
  model: _models_centros_costos_js__WEBPACK_IMPORTED_MODULE_6__/* .CentroCosto */ .K,
  as: 'centroCosto',
  attributes: ['id', 'clave', 'nombre']
}];
async function listExistencias(query, userId) {
  const scope = await (0,_shared_utils_empresaAccess_js__WEBPACK_IMPORTED_MODULE_11__/* .empresaScope */ .cR)(userId, query.empresa_id);
  const {
    page,
    limit,
    offset,
    where,
    order
  } = (0,_shared_utils_listQuery_js__WEBPACK_IMPORTED_MODULE_10__/* .parseListQuery */ .A)(query, {
    allowedFilters: ['almacen_id', 'producto_id'],
    allowedSorts: ['cantidad_existente', 'updated_at'],
    defaultSort: [['updated_at', 'DESC']]
  });
  if (scope.vacio) return {
    rows: [],
    count: 0,
    page,
    limit
  };
  if (query.search) {
    const term = `%${query.search}%`;
    const encontrados = await _models_productos_js__WEBPACK_IMPORTED_MODULE_5__/* .Producto */ .z.findAll({
      where: {
        [sequelize__WEBPACK_IMPORTED_MODULE_0__.Op.or]: [{
          nombre: {
            [sequelize__WEBPACK_IMPORTED_MODULE_0__.Op.like]: term
          }
        }, {
          sku: {
            [sequelize__WEBPACK_IMPORTED_MODULE_0__.Op.like]: term
          }
        }]
      },
      attributes: ['id']
    });
    const ids = encontrados.map(p => p.id);
    if (where.producto_id !== undefined) {
      where.producto_id = ids.includes(Number(where.producto_id)) ? where.producto_id : [];
    } else {
      where.producto_id = ids;
    }
    if (!ids.length && where.producto_id !== undefined && where.producto_id.length === 0) {
      return {
        rows: [],
        count: 0,
        page,
        limit
      };
    }
  }
  const {
    rows,
    count
  } = await _models_inventario_existencias_js__WEBPACK_IMPORTED_MODULE_2__/* .InventarioExistencia */ .t.findAndCountAll({
    where,
    order,
    limit,
    offset,
    include: [almacenInclude(scope.ids), productoInclude]
  });
  const rowsConValor = rows.map(row => {
    const json = row.toJSON();
    return {
      ...json,
      valor_total: Math.round(Number(json.cantidad_existente) * Number(json.costo_promedio_mxn || 0) * 100) / 100
    };
  });
  return {
    rows: rowsConValor,
    count,
    page,
    limit
  };
}
async function listMovimientos(query, userId) {
  const scope = await (0,_shared_utils_empresaAccess_js__WEBPACK_IMPORTED_MODULE_11__/* .empresaScope */ .cR)(userId, query.empresa_id);
  const {
    page,
    limit,
    offset,
    where,
    order
  } = (0,_shared_utils_listQuery_js__WEBPACK_IMPORTED_MODULE_10__/* .parseListQuery */ .A)(query, {
    allowedFilters: ['almacen_id', 'producto_id', 'tipo', 'centro_costo_id'],
    allowedSorts: ['created_at', 'cantidad'],
    defaultSort: [['created_at', 'DESC']]
  });
  if (scope.vacio) return {
    rows: [],
    count: 0,
    page,
    limit
  };
  const {
    rows,
    count
  } = await _models_movimientos_inventario_js__WEBPACK_IMPORTED_MODULE_3__/* .MovimientoInventario */ .T.findAndCountAll({
    where,
    order,
    limit,
    offset,
    include: movimientoInclude(scope.ids)
  });
  return {
    rows,
    count,
    page,
    limit
  };
}
const resolverAlmacenProducto = async (data, userId, transaction) => {
  const almacen = await _models_almacenes_js__WEBPACK_IMPORTED_MODULE_4__/* .Almacen */ .C.findByPk(data.almacen_id, {
    transaction
  });
  if (!almacen) throw new _shared_utils_CustomError_js__WEBPACK_IMPORTED_MODULE_12__/* .NotFoundError */ .m_('Almacén no encontrado', {
    id: data.almacen_id
  });
  if (!almacen.activo) throw new _shared_utils_CustomError_js__WEBPACK_IMPORTED_MODULE_12__/* .ValidationError */ .yI('El almacén está inactivo');
  await (0,_shared_utils_empresaAccess_js__WEBPACK_IMPORTED_MODULE_11__/* .assertEmpresaAsignada */ .Ky)(almacen.empresa_id, userId);
  const producto = await _models_productos_js__WEBPACK_IMPORTED_MODULE_5__/* .Producto */ .z.findByPk(data.producto_id, {
    transaction
  });
  if (!producto) throw new _shared_utils_CustomError_js__WEBPACK_IMPORTED_MODULE_12__/* .NotFoundError */ .m_('Producto no encontrado', {
    id: data.producto_id
  });
  if (Number(producto.empresa_id) !== Number(almacen.empresa_id)) {
    throw new _shared_utils_CustomError_js__WEBPACK_IMPORTED_MODULE_12__/* .ValidationError */ .yI('El producto no pertenece a la empresa del almacén');
  }
  return {
    almacen,
    producto
  };
};
const validarCentroCosto = async (centroCostoId, empresaId, transaction) => {
  const centro = await _models_centros_costos_js__WEBPACK_IMPORTED_MODULE_6__/* .CentroCosto */ .K.findOne({
    where: {
      id: centroCostoId,
      empresa_id: empresaId,
      activo: true
    },
    transaction
  });
  if (!centro) {
    throw new _shared_utils_CustomError_js__WEBPACK_IMPORTED_MODULE_12__/* .ValidationError */ .yI('El centro de costo no pertenece a la empresa del almacén o está inactivo');
  }
  return centro;
};

// Descuento compartido (ajuste negativo hoy; salida manual y surtido B mañana):
// lock de existencia, valida saldo, crea movimiento y decrementa en la misma tx.
const descontarExistenciaEnTx = async (transaction, {
  almacen,
  producto,
  cantidad,
  tipo,
  usuarioId,
  comentario,
  centroCostoId = null,
  detalleId = null,
  etapa = null
}) => {
  const fila = await _models_inventario_existencias_js__WEBPACK_IMPORTED_MODULE_2__/* .InventarioExistencia */ .t.findOne({
    where: {
      almacen_id: almacen.id,
      producto_id: producto.id
    },
    lock: transaction.LOCK.UPDATE,
    transaction
  });
  if (!fila || Number(fila.cantidad_existente) < cantidad) {
    throw new _shared_utils_CustomError_js__WEBPACK_IMPORTED_MODULE_12__/* .ConflictError */ .fK('Existencia insuficiente');
  }
  const movimiento = await _models_movimientos_inventario_js__WEBPACK_IMPORTED_MODULE_3__/* .MovimientoInventario */ .T.create({
    almacen_id: almacen.id,
    producto_id: producto.id,
    tipo,
    cantidad,
    costo_unitario_mxn: Number(fila.costo_promedio_mxn || 0),
    concepto_recepcion_id: null,
    solicitud_inventario_detalle_id: detalleId,
    etapa_solicitud: etapa,
    centro_costo_id: centroCostoId,
    comentario: comentario ?? null,
    usuario_id: usuarioId
  }, {
    transaction
  });
  fila.cantidad_existente = Math.round((Number(fila.cantidad_existente) - cantidad) * 100) / 100;
  fila.updated_at = new Date();
  await fila.save({
    transaction
  });
  return movimiento;
};
async function registrarAjuste(data, userId) {
  return _db_db_js__WEBPACK_IMPORTED_MODULE_1__/* ["default"] */ .A.transaction(async transaction => {
    const {
      almacen,
      producto
    } = await resolverAlmacenProducto(data, userId, transaction);
    const cantidad = Math.round(Number(data.cantidad) * 100) / 100;
    const centroCostoId = data.centro_costo_id != null ? (await validarCentroCosto(data.centro_costo_id, almacen.empresa_id, transaction)).id : null;
    let movimiento;
    if (data.tipo === 'ajuste_positivo') {
      movimiento = await _models_movimientos_inventario_js__WEBPACK_IMPORTED_MODULE_3__/* .MovimientoInventario */ .T.create({
        almacen_id: almacen.id,
        producto_id: producto.id,
        tipo: data.tipo,
        cantidad,
        costo_unitario_mxn: data.costo_unitario_mxn ?? null,
        concepto_recepcion_id: null,
        centro_costo_id: centroCostoId,
        comentario: data.comentario ?? null,
        usuario_id: userId
      }, {
        transaction
      });
      await (0,_existencias_service_js__WEBPACK_IMPORTED_MODULE_13__/* .sumarExistencia */ ._)(almacen.id, producto.id, cantidad, transaction, data.costo_unitario_mxn ?? null);
    } else {
      movimiento = await descontarExistenciaEnTx(transaction, {
        almacen,
        producto,
        cantidad,
        tipo: data.tipo,
        usuarioId: userId,
        comentario: data.comentario ?? null,
        centroCostoId
      });
    }
    return _models_movimientos_inventario_js__WEBPACK_IMPORTED_MODULE_3__/* .MovimientoInventario */ .T.findByPk(movimiento.id, {
      include: movimientoInclude([almacen.empresa_id]),
      transaction
    });
  });
}
async function registrarSalida(data, userId) {
  return _db_db_js__WEBPACK_IMPORTED_MODULE_1__/* ["default"] */ .A.transaction(async transaction => {
    const {
      almacen,
      producto
    } = await resolverAlmacenProducto(data, userId, transaction);
    const centro = await validarCentroCosto(data.centro_costo_id, almacen.empresa_id, transaction);
    const cantidad = Math.round(Number(data.cantidad) * 100) / 100;
    const movimiento = await descontarExistenciaEnTx(transaction, {
      almacen,
      producto,
      cantidad,
      tipo: 'salida',
      usuarioId: userId,
      comentario: data.comentario ?? null,
      centroCostoId: centro.id
    });
    return _models_movimientos_inventario_js__WEBPACK_IMPORTED_MODULE_3__/* .MovimientoInventario */ .T.findByPk(movimiento.id, {
      include: movimientoInclude([almacen.empresa_id]),
      transaction
    });
  });
}
__webpack_async_result__();
} catch(e) { __webpack_async_result__(e); } });

/***/ },

/***/ 1432
(__webpack_module__, __webpack_exports__, __webpack_require__) {

__webpack_require__.a(__webpack_module__, async (__webpack_handle_async_dependencies__, __webpack_async_result__) => { try {
/* harmony export */ __webpack_require__.d(__webpack_exports__, {
/* harmony export */   AA: () => (/* binding */ listSolicitudesInventario),
/* harmony export */   SU: () => (/* binding */ getSolicitudInventario),
/* harmony export */   S_: () => (/* binding */ rechazarSolicitudInventario),
/* harmony export */   ds: () => (/* binding */ cancelarSolicitudInventario),
/* harmony export */   jb: () => (/* binding */ despacharSolicitudInventario),
/* harmony export */   lO: () => (/* binding */ aprobarSolicitudInventario),
/* harmony export */   qH: () => (/* binding */ recibirSolicitudInventario),
/* harmony export */   qX: () => (/* binding */ createSolicitudInventario)
/* harmony export */ });
/* harmony import */ var sequelize__WEBPACK_IMPORTED_MODULE_0__ = __webpack_require__(8265);
/* harmony import */ var _db_db_js__WEBPACK_IMPORTED_MODULE_1__ = __webpack_require__(9815);
/* harmony import */ var _models_solicitudes_inventario_js__WEBPACK_IMPORTED_MODULE_2__ = __webpack_require__(4417);
/* harmony import */ var _models_solicitudes_inventario_detalle_js__WEBPACK_IMPORTED_MODULE_3__ = __webpack_require__(401);
/* harmony import */ var _models_almacenes_js__WEBPACK_IMPORTED_MODULE_4__ = __webpack_require__(5306);
/* harmony import */ var _models_productos_js__WEBPACK_IMPORTED_MODULE_5__ = __webpack_require__(8780);
/* harmony import */ var _models_centros_costos_js__WEBPACK_IMPORTED_MODULE_6__ = __webpack_require__(721);
/* harmony import */ var _models_unidades_medidas_js__WEBPACK_IMPORTED_MODULE_7__ = __webpack_require__(4746);
/* harmony import */ var _models_usuarios_js__WEBPACK_IMPORTED_MODULE_8__ = __webpack_require__(516);
/* harmony import */ var _models_movimientos_inventario_js__WEBPACK_IMPORTED_MODULE_9__ = __webpack_require__(569);
/* harmony import */ var _models_historial_estados_js__WEBPACK_IMPORTED_MODULE_10__ = __webpack_require__(9808);
/* harmony import */ var _shared_utils_listQuery_js__WEBPACK_IMPORTED_MODULE_11__ = __webpack_require__(3632);
/* harmony import */ var _shared_utils_toConflict_js__WEBPACK_IMPORTED_MODULE_12__ = __webpack_require__(997);
/* harmony import */ var _shared_utils_empresaAccess_js__WEBPACK_IMPORTED_MODULE_13__ = __webpack_require__(3657);
/* harmony import */ var _shared_utils_CustomError_js__WEBPACK_IMPORTED_MODULE_14__ = __webpack_require__(4835);
/* harmony import */ var _inventario_service_js__WEBPACK_IMPORTED_MODULE_15__ = __webpack_require__(9401);
/* harmony import */ var _existencias_service_js__WEBPACK_IMPORTED_MODULE_16__ = __webpack_require__(986);
var __webpack_async_dependencies__ = __webpack_handle_async_dependencies__([_db_db_js__WEBPACK_IMPORTED_MODULE_1__, _models_solicitudes_inventario_js__WEBPACK_IMPORTED_MODULE_2__, _models_solicitudes_inventario_detalle_js__WEBPACK_IMPORTED_MODULE_3__, _models_almacenes_js__WEBPACK_IMPORTED_MODULE_4__, _models_productos_js__WEBPACK_IMPORTED_MODULE_5__, _models_centros_costos_js__WEBPACK_IMPORTED_MODULE_6__, _models_unidades_medidas_js__WEBPACK_IMPORTED_MODULE_7__, _models_usuarios_js__WEBPACK_IMPORTED_MODULE_8__, _models_movimientos_inventario_js__WEBPACK_IMPORTED_MODULE_9__, _models_historial_estados_js__WEBPACK_IMPORTED_MODULE_10__, _shared_utils_empresaAccess_js__WEBPACK_IMPORTED_MODULE_13__, _inventario_service_js__WEBPACK_IMPORTED_MODULE_15__, _existencias_service_js__WEBPACK_IMPORTED_MODULE_16__]);
([_db_db_js__WEBPACK_IMPORTED_MODULE_1__, _models_solicitudes_inventario_js__WEBPACK_IMPORTED_MODULE_2__, _models_solicitudes_inventario_detalle_js__WEBPACK_IMPORTED_MODULE_3__, _models_almacenes_js__WEBPACK_IMPORTED_MODULE_4__, _models_productos_js__WEBPACK_IMPORTED_MODULE_5__, _models_centros_costos_js__WEBPACK_IMPORTED_MODULE_6__, _models_unidades_medidas_js__WEBPACK_IMPORTED_MODULE_7__, _models_usuarios_js__WEBPACK_IMPORTED_MODULE_8__, _models_movimientos_inventario_js__WEBPACK_IMPORTED_MODULE_9__, _models_historial_estados_js__WEBPACK_IMPORTED_MODULE_10__, _shared_utils_empresaAccess_js__WEBPACK_IMPORTED_MODULE_13__, _inventario_service_js__WEBPACK_IMPORTED_MODULE_15__, _existencias_service_js__WEBPACK_IMPORTED_MODULE_16__] = __webpack_async_dependencies__.then ? (await __webpack_async_dependencies__)() : __webpack_async_dependencies__);

















const usuarioAttrs = ['id', 'usuario', 'nombre_completo'];
const headerInclude = [{
  model: _models_almacenes_js__WEBPACK_IMPORTED_MODULE_4__/* .Almacen */ .C,
  as: 'almacenOrigen',
  attributes: ['id', 'codigo', 'nombre', 'empresa_id']
}, {
  model: _models_almacenes_js__WEBPACK_IMPORTED_MODULE_4__/* .Almacen */ .C,
  as: 'almacenDestino',
  attributes: ['id', 'codigo', 'nombre', 'empresa_id']
}, {
  model: _models_centros_costos_js__WEBPACK_IMPORTED_MODULE_6__/* .CentroCosto */ .K,
  as: 'centroCosto',
  attributes: ['id', 'clave', 'nombre']
}, {
  model: _models_usuarios_js__WEBPACK_IMPORTED_MODULE_8__/* .Usuario */ .P,
  as: 'solicitante',
  attributes: usuarioAttrs
}, {
  model: _models_usuarios_js__WEBPACK_IMPORTED_MODULE_8__/* .Usuario */ .P,
  as: 'decididoPor',
  attributes: usuarioAttrs
}, {
  model: _models_usuarios_js__WEBPACK_IMPORTED_MODULE_8__/* .Usuario */ .P,
  as: 'despachadoPor',
  attributes: usuarioAttrs
}, {
  model: _models_usuarios_js__WEBPACK_IMPORTED_MODULE_8__/* .Usuario */ .P,
  as: 'recibidoPor',
  attributes: usuarioAttrs
}];
const detailInclude = [...headerInclude, {
  model: _models_solicitudes_inventario_detalle_js__WEBPACK_IMPORTED_MODULE_3__/* .SolicitudInventarioDetalle */ .p,
  as: 'detalles',
  include: [{
    model: _models_productos_js__WEBPACK_IMPORTED_MODULE_5__/* .Producto */ .z,
    as: 'producto',
    attributes: ['id', 'sku', 'nombre', 'unidad_medida_id'],
    include: [{
      model: _models_unidades_medidas_js__WEBPACK_IMPORTED_MODULE_7__/* .UnidadMedida */ .Q,
      as: 'unidadMedida',
      attributes: ['id', 'codigo', 'nombre']
    }]
  }, {
    model: _models_movimientos_inventario_js__WEBPACK_IMPORTED_MODULE_9__/* .MovimientoInventario */ .T,
    as: 'movimientos',
    attributes: ['id', 'tipo', 'etapa_solicitud', 'cantidad', 'costo_unitario_mxn', 'centro_costo_id', 'created_at']
  }]
}];
const writeHistorial = (solicitudId, anterior, nuevo, userId, comentario, transaction) => _models_historial_estados_js__WEBPACK_IMPORTED_MODULE_10__/* .HistorialEstado */ .c.create({
  entidad: 'solicitud_inventario',
  entidad_id: solicitudId,
  estado_anterior: anterior,
  estado_nuevo: nuevo,
  usuario_id: userId,
  comentario: comentario ?? null
}, {
  transaction
});
const loadHistorial = async (solicitudId, transaction) => _models_historial_estados_js__WEBPACK_IMPORTED_MODULE_10__/* .HistorialEstado */ .c.findAll({
  where: {
    entidad: 'solicitud_inventario',
    entidad_id: solicitudId
  },
  order: [['fecha', 'DESC'], ['id', 'DESC']],
  transaction
});
const nextFolio = async (empresaId, transaction) => {
  const year = new Date().getFullYear();
  const [rows] = await _db_db_js__WEBPACK_IMPORTED_MODULE_1__/* ["default"] */ .A.query('SELECT folio FROM solicitudes_inventario WHERE empresa_id = :empresaId AND folio LIKE :pat', {
    replacements: {
      empresaId,
      pat: `INV-${year}-%`
    },
    transaction
  });
  const max = rows.reduce((acc, row) => {
    const n = Number(String(row.folio).split('-')[2]);
    return Number.isInteger(n) && n > acc ? n : acc;
  }, 0);
  return `INV-${year}-${String(max + 1).padStart(4, '0')}`;
};
const buscarAlmacenEmpresa = async (id, empresaId, etiqueta, transaction) => {
  const almacen = await _models_almacenes_js__WEBPACK_IMPORTED_MODULE_4__/* .Almacen */ .C.findOne({
    where: {
      id,
      empresa_id: empresaId,
      activo: true
    },
    transaction
  });
  if (!almacen) {
    throw new _shared_utils_CustomError_js__WEBPACK_IMPORTED_MODULE_14__/* .ValidationError */ .yI(`El ${etiqueta} no pertenece a la empresa o está inactivo`);
  }
  return almacen;
};
const buscarCentroEmpresa = async (id, empresaId, transaction) => {
  const centro = await _models_centros_costos_js__WEBPACK_IMPORTED_MODULE_6__/* .CentroCosto */ .K.findOne({
    where: {
      id,
      empresa_id: empresaId,
      activo: true
    },
    transaction
  });
  if (!centro) {
    throw new _shared_utils_CustomError_js__WEBPACK_IMPORTED_MODULE_14__/* .ValidationError */ .yI('El centro de costo no pertenece a la empresa o está inactivo');
  }
  return centro;
};
async function getSolicitudInventario(id, userId, transaction) {
  const solicitud = await _models_solicitudes_inventario_js__WEBPACK_IMPORTED_MODULE_2__/* .SolicitudInventario */ .G.findByPk(id, {
    include: detailInclude,
    transaction
  });
  if (!solicitud) throw new _shared_utils_CustomError_js__WEBPACK_IMPORTED_MODULE_14__/* .NotFoundError */ .m_('Solicitud de inventario no encontrada', {
    id
  });
  await (0,_shared_utils_empresaAccess_js__WEBPACK_IMPORTED_MODULE_13__/* .assertEmpresaAsignada */ .Ky)(solicitud.empresa_id, userId);
  const historial = await loadHistorial(id, transaction);
  return {
    ...solicitud.toJSON(),
    historial
  };
}
async function listSolicitudesInventario(query, userId) {
  const scope = await (0,_shared_utils_empresaAccess_js__WEBPACK_IMPORTED_MODULE_13__/* .empresaScope */ .cR)(userId, query.empresa_id);
  const {
    page,
    limit,
    offset,
    where,
    order
  } = (0,_shared_utils_listQuery_js__WEBPACK_IMPORTED_MODULE_11__/* .parseListQuery */ .A)(query, {
    allowedFilters: ['estado', 'tipo', 'almacen_origen_id', 'almacen_destino_id'],
    allowedSorts: ['id', 'created_at', 'folio'],
    defaultSort: [['id', 'DESC']]
  });
  if (scope.vacio) return {
    rows: [],
    count: 0,
    page,
    limit
  };
  where.empresa_id = scope.ids;
  if (query.search) where.folio = {
    [sequelize__WEBPACK_IMPORTED_MODULE_0__.Op.like]: `%${query.search}%`
  };
  const {
    rows,
    count
  } = await _models_solicitudes_inventario_js__WEBPACK_IMPORTED_MODULE_2__/* .SolicitudInventario */ .G.findAndCountAll({
    where,
    order,
    limit,
    offset,
    include: headerInclude
  });
  return {
    rows,
    count,
    page,
    limit
  };
}
async function createSolicitudInventario(data, userId) {
  await (0,_shared_utils_empresaAccess_js__WEBPACK_IMPORTED_MODULE_13__/* .assertEmpresaAsignada */ .Ky)(data.empresa_id, userId);
  const almacenOrigen = await buscarAlmacenEmpresa(data.almacen_origen_id, data.empresa_id, 'almacén origen');
  let almacenDestino = null;
  let centroCosto = null;
  if (data.tipo === 'consumo_interno') {
    if (data.almacen_destino_id != null) {
      throw new _shared_utils_CustomError_js__WEBPACK_IMPORTED_MODULE_14__/* .ValidationError */ .yI('El consumo interno no lleva almacén destino');
    }
    if (data.centro_costo_id == null) {
      throw new _shared_utils_CustomError_js__WEBPACK_IMPORTED_MODULE_14__/* .ValidationError */ .yI('El consumo interno requiere un centro de costo');
    }
    centroCosto = await buscarCentroEmpresa(data.centro_costo_id, data.empresa_id);
  } else {
    if (data.centro_costo_id != null) {
      throw new _shared_utils_CustomError_js__WEBPACK_IMPORTED_MODULE_14__/* .ValidationError */ .yI('El traspaso no lleva centro de costo');
    }
    if (data.almacen_destino_id == null) {
      throw new _shared_utils_CustomError_js__WEBPACK_IMPORTED_MODULE_14__/* .ValidationError */ .yI('El traspaso requiere un almacén destino');
    }
    almacenDestino = await buscarAlmacenEmpresa(data.almacen_destino_id, data.empresa_id, 'almacén destino');
    if (almacenDestino.id === almacenOrigen.id) {
      throw new _shared_utils_CustomError_js__WEBPACK_IMPORTED_MODULE_14__/* .ValidationError */ .yI('El almacén destino debe ser distinto del origen');
    }
  }
  const productoIds = data.detalles.map(d => d.producto_id);
  if (new Set(productoIds).size !== productoIds.length) {
    throw new _shared_utils_CustomError_js__WEBPACK_IMPORTED_MODULE_14__/* .ValidationError */ .yI('No se puede repetir un producto en la solicitud');
  }
  const productos = await _models_productos_js__WEBPACK_IMPORTED_MODULE_5__/* .Producto */ .z.findAll({
    where: {
      id: productoIds,
      empresa_id: data.empresa_id,
      activo: true,
      controla_inventario: true
    },
    attributes: ['id']
  });
  if (productos.length !== productoIds.length) {
    throw new _shared_utils_CustomError_js__WEBPACK_IMPORTED_MODULE_14__/* .ValidationError */ .yI('Todo producto debe ser inventariable, activo y pertenecer a la empresa');
  }
  for (let attempt = 0; attempt < 5; attempt += 1) {
    try {
      return await _db_db_js__WEBPACK_IMPORTED_MODULE_1__/* ["default"] */ .A.transaction(async transaction => {
        const folio = await nextFolio(data.empresa_id, transaction);
        const solicitud = await _models_solicitudes_inventario_js__WEBPACK_IMPORTED_MODULE_2__/* .SolicitudInventario */ .G.create({
          folio,
          empresa_id: data.empresa_id,
          tipo: data.tipo,
          almacen_origen_id: almacenOrigen.id,
          almacen_destino_id: almacenDestino?.id ?? null,
          centro_costo_id: centroCosto?.id ?? null,
          solicitante_id: userId,
          fecha_solicitud: data.fecha_solicitud ?? undefined,
          estado: 'pendiente_aprobacion',
          comentario: data.comentario ?? null,
          created_by: userId
        }, {
          transaction
        });
        await _models_solicitudes_inventario_detalle_js__WEBPACK_IMPORTED_MODULE_3__/* .SolicitudInventarioDetalle */ .p.bulkCreate(data.detalles.map(d => ({
          solicitud_id: solicitud.id,
          producto_id: d.producto_id,
          cantidad_solicitada: d.cantidad_solicitada,
          descripcion: d.descripcion ?? null
        })), {
          transaction
        });
        await writeHistorial(solicitud.id, null, 'pendiente_aprobacion', userId, 'Solicitud creada', transaction);
        return getSolicitudInventario(solicitud.id, userId, transaction);
      });
    } catch (error) {
      if (error?.name === 'SequelizeUniqueConstraintError' && attempt < 4) continue;
      throw (0,_shared_utils_toConflict_js__WEBPACK_IMPORTED_MODULE_12__/* .toConflict */ .w)(error, 'No se pudo generar el folio, intente de nuevo');
    }
  }
  throw new _shared_utils_CustomError_js__WEBPACK_IMPORTED_MODULE_14__/* .ConflictError */ .fK('No se pudo generar el folio, intente de nuevo');
}
const cargarConLock = async (id, userId, transaction) => {
  const solicitud = await _models_solicitudes_inventario_js__WEBPACK_IMPORTED_MODULE_2__/* .SolicitudInventario */ .G.findByPk(id, {
    transaction,
    lock: transaction.LOCK.UPDATE
  });
  if (!solicitud) throw new _shared_utils_CustomError_js__WEBPACK_IMPORTED_MODULE_14__/* .NotFoundError */ .m_('Solicitud de inventario no encontrada', {
    id
  });
  await (0,_shared_utils_empresaAccess_js__WEBPACK_IMPORTED_MODULE_13__/* .assertEmpresaAsignada */ .Ky)(solicitud.empresa_id, userId);
  return solicitud;
};
const decidir = (id, userId, nuevoEstado, motivo) => _db_db_js__WEBPACK_IMPORTED_MODULE_1__/* ["default"] */ .A.transaction(async transaction => {
  const solicitud = await cargarConLock(id, userId, transaction);
  if (solicitud.estado !== 'pendiente_aprobacion') {
    throw new _shared_utils_CustomError_js__WEBPACK_IMPORTED_MODULE_14__/* .ConflictError */ .fK('La solicitud ya fue decidida');
  }
  const anterior = solicitud.estado;
  solicitud.estado = nuevoEstado;
  solicitud.decidido_por = userId;
  solicitud.fecha_decision = new Date();
  if (motivo) solicitud.motivo_rechazo = motivo;
  solicitud.updated_by = userId;
  solicitud.updated_at = new Date();
  await solicitud.save({
    transaction
  });
  await writeHistorial(solicitud.id, anterior, nuevoEstado, userId, motivo, transaction);
  return getSolicitudInventario(solicitud.id, userId, transaction);
});
const aprobarSolicitudInventario = (id, userId) => decidir(id, userId, 'aprobada', null);
const rechazarSolicitudInventario = (id, motivo, userId) => decidir(id, userId, 'rechazada', motivo);
const mapaCantidades = (detalles, body) => {
  const pedido = new Map();
  for (const item of body) {
    if (pedido.has(item.detalle_id)) {
      throw new _shared_utils_CustomError_js__WEBPACK_IMPORTED_MODULE_14__/* .ValidationError */ .yI('No se puede repetir un detalle');
    }
    pedido.set(item.detalle_id, Number(item.cantidad));
  }
  const ids = new Set(detalles.map(d => d.id));
  for (const detalleId of pedido.keys()) {
    if (!ids.has(detalleId)) {
      throw new _shared_utils_CustomError_js__WEBPACK_IMPORTED_MODULE_14__/* .ValidationError */ .yI('El detalle no pertenece a la solicitud');
    }
  }
  return pedido;
};
const cargarDetalles = async (solicitudId, transaction) => _models_solicitudes_inventario_detalle_js__WEBPACK_IMPORTED_MODULE_3__/* .SolicitudInventarioDetalle */ .p.findAll({
  where: {
    solicitud_id: solicitudId
  },
  order: [['id', 'ASC']],
  transaction,
  lock: transaction.LOCK.UPDATE
});
const cargarProductos = async (detalles, transaction) => {
  const productos = await _models_productos_js__WEBPACK_IMPORTED_MODULE_5__/* .Producto */ .z.findAll({
    where: {
      id: detalles.map(d => d.producto_id)
    },
    transaction
  });
  return new Map(productos.map(p => [p.id, p]));
};
async function despacharSolicitudInventario(id, body, userId) {
  return _db_db_js__WEBPACK_IMPORTED_MODULE_1__/* ["default"] */ .A.transaction(async transaction => {
    const solicitud = await cargarConLock(id, userId, transaction);
    if (solicitud.estado !== 'aprobada') {
      throw new _shared_utils_CustomError_js__WEBPACK_IMPORTED_MODULE_14__/* .ConflictError */ .fK('Solo se puede despachar una solicitud aprobada');
    }
    const detalles = await cargarDetalles(solicitud.id, transaction);
    const pedido = mapaCantidades(detalles, body);
    const lineas = detalles.map(detalle => ({
      detalle,
      cantidad: pedido.has(detalle.id) ? pedido.get(detalle.id) : Number(detalle.cantidad_solicitada)
    }));
    for (const {
      detalle,
      cantidad
    } of lineas) {
      if (!(cantidad >= 0)) {
        throw new _shared_utils_CustomError_js__WEBPACK_IMPORTED_MODULE_14__/* .ValidationError */ .yI('La cantidad despachada no puede ser negativa');
      }
      if (cantidad > Number(detalle.cantidad_solicitada)) {
        throw new _shared_utils_CustomError_js__WEBPACK_IMPORTED_MODULE_14__/* .ValidationError */ .yI('La cantidad despachada excede la cantidad solicitada');
      }
    }
    if (!lineas.some(l => l.cantidad > 0)) {
      throw new _shared_utils_CustomError_js__WEBPACK_IMPORTED_MODULE_14__/* .ValidationError */ .yI('Debe despachar al menos un detalle');
    }
    const almacenOrigen = await _models_almacenes_js__WEBPACK_IMPORTED_MODULE_4__/* .Almacen */ .C.findByPk(solicitud.almacen_origen_id, {
      transaction
    });
    if (!almacenOrigen?.activo) {
      throw new _shared_utils_CustomError_js__WEBPACK_IMPORTED_MODULE_14__/* .ValidationError */ .yI('El almacén origen está inactivo');
    }
    const productos = await cargarProductos(detalles, transaction);
    for (const {
      detalle,
      cantidad
    } of lineas) {
      if (cantidad <= 0) continue;
      await (0,_inventario_service_js__WEBPACK_IMPORTED_MODULE_15__/* .descontarExistenciaEnTx */ .Qp)(transaction, {
        almacen: almacenOrigen,
        producto: productos.get(detalle.producto_id),
        cantidad,
        tipo: 'salida',
        usuarioId: userId,
        comentario: null,
        centroCostoId: solicitud.tipo === 'consumo_interno' ? solicitud.centro_costo_id : null,
        detalleId: detalle.id,
        etapa: 'surtido'
      });
    }
    const anterior = solicitud.estado;
    solicitud.estado = solicitud.tipo === 'traspaso' ? 'en_transito' : lineas.every(l => l.cantidad === Number(l.detalle.cantidad_solicitada)) ? 'completada' : 'completada_parcial';
    solicitud.despachado_por = userId;
    solicitud.fecha_despacho = new Date();
    solicitud.updated_by = userId;
    solicitud.updated_at = new Date();
    await solicitud.save({
      transaction
    });
    await writeHistorial(solicitud.id, anterior, solicitud.estado, userId, 'Despacho registrado', transaction);
    return getSolicitudInventario(solicitud.id, userId, transaction);
  });
}
async function recibirSolicitudInventario(id, body, userId) {
  return _db_db_js__WEBPACK_IMPORTED_MODULE_1__/* ["default"] */ .A.transaction(async transaction => {
    const solicitud = await cargarConLock(id, userId, transaction);
    if (solicitud.tipo !== 'traspaso' || solicitud.estado !== 'en_transito') {
      throw new _shared_utils_CustomError_js__WEBPACK_IMPORTED_MODULE_14__/* .ConflictError */ .fK('Solo se puede recibir un traspaso en tránsito');
    }
    const detalles = await cargarDetalles(solicitud.id, transaction);
    const pedido = mapaCantidades(detalles, body);
    const surtidos = await _models_movimientos_inventario_js__WEBPACK_IMPORTED_MODULE_9__/* .MovimientoInventario */ .T.findAll({
      where: {
        solicitud_inventario_detalle_id: detalles.map(d => d.id),
        etapa_solicitud: 'surtido'
      },
      transaction
    });
    const surtidoPorDetalle = new Map(surtidos.map(m => [m.solicitud_inventario_detalle_id, m]));
    const lineas = detalles.map(detalle => {
      const surtido = surtidoPorDetalle.get(detalle.id);
      const cantidadSurtida = surtido ? Number(surtido.cantidad) : 0;
      return {
        detalle,
        surtido,
        cantidadSurtida,
        cantidad: pedido.has(detalle.id) ? pedido.get(detalle.id) : cantidadSurtida
      };
    });
    for (const {
      cantidad,
      cantidadSurtida
    } of lineas) {
      if (!(cantidad >= 0)) {
        throw new _shared_utils_CustomError_js__WEBPACK_IMPORTED_MODULE_14__/* .ValidationError */ .yI('La cantidad recibida no puede ser negativa');
      }
      if (cantidad > cantidadSurtida) {
        throw new _shared_utils_CustomError_js__WEBPACK_IMPORTED_MODULE_14__/* .ValidationError */ .yI('La cantidad recibida excede la despachada');
      }
    }
    if (!lineas.some(l => l.cantidad > 0)) {
      throw new _shared_utils_CustomError_js__WEBPACK_IMPORTED_MODULE_14__/* .ValidationError */ .yI('Debe recibir al menos un detalle');
    }
    const almacenDestino = await _models_almacenes_js__WEBPACK_IMPORTED_MODULE_4__/* .Almacen */ .C.findByPk(solicitud.almacen_destino_id, {
      transaction
    });
    if (!almacenDestino?.activo) {
      throw new _shared_utils_CustomError_js__WEBPACK_IMPORTED_MODULE_14__/* .ValidationError */ .yI('El almacén destino está inactivo');
    }
    for (const {
      detalle,
      surtido,
      cantidad
    } of lineas) {
      if (cantidad <= 0) continue;
      await _models_movimientos_inventario_js__WEBPACK_IMPORTED_MODULE_9__/* .MovimientoInventario */ .T.create({
        almacen_id: almacenDestino.id,
        producto_id: detalle.producto_id,
        tipo: 'entrada',
        cantidad,
        costo_unitario_mxn: surtido?.costo_unitario_mxn ?? null,
        solicitud_inventario_detalle_id: detalle.id,
        etapa_solicitud: 'recepcion_traspaso',
        centro_costo_id: solicitud.centro_costo_id ?? null,
        usuario_id: userId,
        comentario: null
      }, {
        transaction
      });
      await (0,_existencias_service_js__WEBPACK_IMPORTED_MODULE_16__/* .sumarExistencia */ ._)(almacenDestino.id, detalle.producto_id, cantidad, transaction, surtido?.costo_unitario_mxn != null ? Number(surtido.costo_unitario_mxn) : null);
    }
    const anterior = solicitud.estado;
    solicitud.estado = lineas.every(l => l.cantidad === l.cantidadSurtida) ? 'completada' : 'completada_parcial';
    solicitud.recibido_por = userId;
    solicitud.fecha_recepcion = new Date();
    solicitud.updated_by = userId;
    solicitud.updated_at = new Date();
    await solicitud.save({
      transaction
    });
    await writeHistorial(solicitud.id, anterior, solicitud.estado, userId, 'Recepción registrada', transaction);
    return getSolicitudInventario(solicitud.id, userId, transaction);
  });
}
async function cancelarSolicitudInventario(id, motivo, userId) {
  return _db_db_js__WEBPACK_IMPORTED_MODULE_1__/* ["default"] */ .A.transaction(async transaction => {
    const solicitud = await cargarConLock(id, userId, transaction);
    if (!['pendiente_aprobacion', 'aprobada'].includes(solicitud.estado)) {
      throw new _shared_utils_CustomError_js__WEBPACK_IMPORTED_MODULE_14__/* .ConflictError */ .fK('Solo se puede cancelar una solicitud pendiente o aprobada');
    }
    const detalles = await _models_solicitudes_inventario_detalle_js__WEBPACK_IMPORTED_MODULE_3__/* .SolicitudInventarioDetalle */ .p.findAll({
      where: {
        solicitud_id: solicitud.id
      },
      attributes: ['id'],
      transaction
    });
    const conMovimientos = detalles.length ? await _models_movimientos_inventario_js__WEBPACK_IMPORTED_MODULE_9__/* .MovimientoInventario */ .T.count({
      where: {
        solicitud_inventario_detalle_id: detalles.map(d => d.id)
      },
      transaction
    }) : 0;
    if (conMovimientos > 0) {
      throw new _shared_utils_CustomError_js__WEBPACK_IMPORTED_MODULE_14__/* .ConflictError */ .fK('La solicitud ya tiene movimientos; no se puede cancelar');
    }
    const anterior = solicitud.estado;
    solicitud.estado = 'cancelada';
    solicitud.motivo_cancelacion = motivo;
    solicitud.updated_by = userId;
    solicitud.updated_at = new Date();
    await solicitud.save({
      transaction
    });
    await writeHistorial(solicitud.id, anterior, 'cancelada', userId, motivo, transaction);
    return getSolicitudInventario(solicitud.id, userId, transaction);
  });
}
__webpack_async_result__();
} catch(e) { __webpack_async_result__(e); } });

/***/ },

/***/ 5724
(__unused_webpack___webpack_module__, __webpack_exports__, __webpack_require__) {

/* harmony export */ __webpack_require__.d(__webpack_exports__, {
/* harmony export */   U: () => (/* binding */ salidaSchema),
/* harmony export */   e: () => (/* binding */ ajusteSchema)
/* harmony export */ });
/* harmony import */ var zod__WEBPACK_IMPORTED_MODULE_0__ = __webpack_require__(2971);
/* harmony import */ var _users_validation_common_schema_js__WEBPACK_IMPORTED_MODULE_1__ = __webpack_require__(2457);


const ajusteSchema = zod__WEBPACK_IMPORTED_MODULE_0__.z.object({
  almacen_id: _users_validation_common_schema_js__WEBPACK_IMPORTED_MODULE_1__/* .idSchema */ .fY,
  producto_id: _users_validation_common_schema_js__WEBPACK_IMPORTED_MODULE_1__/* .idSchema */ .fY,
  tipo: zod__WEBPACK_IMPORTED_MODULE_0__.z.enum(['ajuste_positivo', 'ajuste_negativo']),
  centro_costo_id: _users_validation_common_schema_js__WEBPACK_IMPORTED_MODULE_1__/* .idSchema */ .fY.nullable().optional(),
  costo_unitario_mxn: zod__WEBPACK_IMPORTED_MODULE_0__.z.number().min(0).max(999999999999.9999).nullable().optional(),
  cantidad: zod__WEBPACK_IMPORTED_MODULE_0__.z.number().positive().max(999999999999.99),
  comentario: zod__WEBPACK_IMPORTED_MODULE_0__.z.string().trim().max(500).nullable().optional()
});
const salidaSchema = zod__WEBPACK_IMPORTED_MODULE_0__.z.object({
  almacen_id: _users_validation_common_schema_js__WEBPACK_IMPORTED_MODULE_1__/* .idSchema */ .fY,
  producto_id: _users_validation_common_schema_js__WEBPACK_IMPORTED_MODULE_1__/* .idSchema */ .fY,
  centro_costo_id: _users_validation_common_schema_js__WEBPACK_IMPORTED_MODULE_1__/* .idSchema */ .fY,
  cantidad: zod__WEBPACK_IMPORTED_MODULE_0__.z.number().positive().max(999999999999.99),
  comentario: zod__WEBPACK_IMPORTED_MODULE_0__.z.string().trim().max(500).nullable().optional()
});

/***/ },

/***/ 5903
(__unused_webpack___webpack_module__, __webpack_exports__, __webpack_require__) {

/* harmony export */ __webpack_require__.d(__webpack_exports__, {
/* harmony export */   N2: () => (/* binding */ cantidadesDetalleSchema),
/* harmony export */   nU: () => (/* binding */ rechazarSolicitudInventarioSchema),
/* harmony export */   vJ: () => (/* binding */ createSolicitudInventarioSchema),
/* harmony export */   wQ: () => (/* binding */ cancelarSolicitudInventarioSchema)
/* harmony export */ });
/* harmony import */ var zod__WEBPACK_IMPORTED_MODULE_0__ = __webpack_require__(2971);
/* harmony import */ var _users_validation_common_schema_js__WEBPACK_IMPORTED_MODULE_1__ = __webpack_require__(2457);


const createSolicitudInventarioSchema = zod__WEBPACK_IMPORTED_MODULE_0__.z.object({
  empresa_id: _users_validation_common_schema_js__WEBPACK_IMPORTED_MODULE_1__/* .idSchema */ .fY,
  tipo: zod__WEBPACK_IMPORTED_MODULE_0__.z.enum(['consumo_interno', 'traspaso']),
  almacen_origen_id: _users_validation_common_schema_js__WEBPACK_IMPORTED_MODULE_1__/* .idSchema */ .fY,
  almacen_destino_id: _users_validation_common_schema_js__WEBPACK_IMPORTED_MODULE_1__/* .idSchema */ .fY.nullable().optional(),
  centro_costo_id: _users_validation_common_schema_js__WEBPACK_IMPORTED_MODULE_1__/* .idSchema */ .fY.nullable().optional(),
  comentario: zod__WEBPACK_IMPORTED_MODULE_0__.z.string().trim().max(1000).nullable().optional(),
  detalles: zod__WEBPACK_IMPORTED_MODULE_0__.z.array(zod__WEBPACK_IMPORTED_MODULE_0__.z.object({
    producto_id: _users_validation_common_schema_js__WEBPACK_IMPORTED_MODULE_1__/* .idSchema */ .fY,
    cantidad_solicitada: zod__WEBPACK_IMPORTED_MODULE_0__.z.number().positive().max(999999999999.99),
    descripcion: zod__WEBPACK_IMPORTED_MODULE_0__.z.string().trim().max(1000).nullable().optional()
  })).min(1)
});
const rechazarSolicitudInventarioSchema = zod__WEBPACK_IMPORTED_MODULE_0__.z.object({
  motivo_rechazo: zod__WEBPACK_IMPORTED_MODULE_0__.z.string().trim().min(1).max(500)
});
const cancelarSolicitudInventarioSchema = zod__WEBPACK_IMPORTED_MODULE_0__.z.object({
  motivo_cancelacion: zod__WEBPACK_IMPORTED_MODULE_0__.z.string().trim().min(1).max(500)
});
const cantidadesDetalleSchema = zod__WEBPACK_IMPORTED_MODULE_0__.z.object({
  detalles: zod__WEBPACK_IMPORTED_MODULE_0__.z.array(zod__WEBPACK_IMPORTED_MODULE_0__.z.object({
    detalle_id: _users_validation_common_schema_js__WEBPACK_IMPORTED_MODULE_1__/* .idSchema */ .fY,
    cantidad: zod__WEBPACK_IMPORTED_MODULE_0__.z.number().min(0).max(999999999999.99)
  })).min(1)
});

/***/ },

/***/ 8270
(__webpack_module__, __webpack_exports__, __webpack_require__) {

__webpack_require__.a(__webpack_module__, async (__webpack_handle_async_dependencies__, __webpack_async_result__) => { try {
/* harmony export */ __webpack_require__.d(__webpack_exports__, {
/* harmony export */   b: () => (/* binding */ permisosController)
/* harmony export */ });
/* harmony import */ var _services_permisos_service_js__WEBPACK_IMPORTED_MODULE_0__ = __webpack_require__(2766);
/* harmony import */ var _shared_utils_response_js__WEBPACK_IMPORTED_MODULE_1__ = __webpack_require__(8053);
var __webpack_async_dependencies__ = __webpack_handle_async_dependencies__([_services_permisos_service_js__WEBPACK_IMPORTED_MODULE_0__]);
var __webpack_async_dependencies_result__ = (__webpack_async_dependencies__.then ? (await __webpack_async_dependencies__)() : __webpack_async_dependencies__);
_services_permisos_service_js__WEBPACK_IMPORTED_MODULE_0__ = __webpack_async_dependencies_result__[0];


const permisosController = {
  async opciones(_req, res) {
    return (0,_shared_utils_response_js__WEBPACK_IMPORTED_MODULE_1__/* .success */ .kX)(res, await (0,_services_permisos_service_js__WEBPACK_IMPORTED_MODULE_0__/* .listPermisosOpciones */ .r6)());
  },
  async list(req, res) {
    const {
      rows,
      count,
      page,
      limit
    } = await (0,_services_permisos_service_js__WEBPACK_IMPORTED_MODULE_0__/* .listPermisos */ .NG)(req.query);
    return (0,_shared_utils_response_js__WEBPACK_IMPORTED_MODULE_1__/* .paginated */ .od)(res, rows, count, page, limit);
  },
  async getOne(req, res) {
    return (0,_shared_utils_response_js__WEBPACK_IMPORTED_MODULE_1__/* .success */ .kX)(res, await (0,_services_permisos_service_js__WEBPACK_IMPORTED_MODULE_0__/* .getPermiso */ .oO)(req.params.id));
  },
  async catalogo(_req, res) {
    return (0,_shared_utils_response_js__WEBPACK_IMPORTED_MODULE_1__/* .success */ .kX)(res, await (0,_services_permisos_service_js__WEBPACK_IMPORTED_MODULE_0__/* .getCatalogo */ .RR)());
  },
  async create(req, res) {
    return (0,_shared_utils_response_js__WEBPACK_IMPORTED_MODULE_1__/* .created */ .zu)(res, await (0,_services_permisos_service_js__WEBPACK_IMPORTED_MODULE_0__/* .createPermiso */ .qm)(req.body), 'Permiso creado exitosamente');
  },
  async update(req, res) {
    return (0,_shared_utils_response_js__WEBPACK_IMPORTED_MODULE_1__/* .updated */ .C2)(res, await (0,_services_permisos_service_js__WEBPACK_IMPORTED_MODULE_0__/* .updatePermiso */ .ri)(req.params.id, req.body), 'Permiso actualizado correctamente');
  },
  async remove(req, res) {
    await (0,_services_permisos_service_js__WEBPACK_IMPORTED_MODULE_0__/* .deletePermiso */ .tO)(req.params.id);
    return (0,_shared_utils_response_js__WEBPACK_IMPORTED_MODULE_1__/* .removed */ .rq)(res, 'Permiso eliminado correctamente');
  },
  async setAcciones(req, res) {
    const permisoAcciones = await (0,_services_permisos_service_js__WEBPACK_IMPORTED_MODULE_0__/* .setPermisoAcciones */ .T)(req.params.id, req.body.acciones);
    return (0,_shared_utils_response_js__WEBPACK_IMPORTED_MODULE_1__/* .updated */ .C2)(res, permisoAcciones, 'Acciones actualizadas correctamente');
  }
};
__webpack_async_result__();
} catch(e) { __webpack_async_result__(e); } });

/***/ },

/***/ 5531
(__webpack_module__, __webpack_exports__, __webpack_require__) {

__webpack_require__.a(__webpack_module__, async (__webpack_handle_async_dependencies__, __webpack_async_result__) => { try {
/* harmony export */ __webpack_require__.d(__webpack_exports__, {
/* harmony export */   w: () => (/* binding */ rolesController)
/* harmony export */ });
/* harmony import */ var _services_roles_service_js__WEBPACK_IMPORTED_MODULE_0__ = __webpack_require__(4899);
/* harmony import */ var _shared_utils_response_js__WEBPACK_IMPORTED_MODULE_1__ = __webpack_require__(8053);
var __webpack_async_dependencies__ = __webpack_handle_async_dependencies__([_services_roles_service_js__WEBPACK_IMPORTED_MODULE_0__]);
var __webpack_async_dependencies_result__ = (__webpack_async_dependencies__.then ? (await __webpack_async_dependencies__)() : __webpack_async_dependencies__);
_services_roles_service_js__WEBPACK_IMPORTED_MODULE_0__ = __webpack_async_dependencies_result__[0];


const rolesController = {
  async opciones(_req, res) {
    return (0,_shared_utils_response_js__WEBPACK_IMPORTED_MODULE_1__/* .success */ .kX)(res, await (0,_services_roles_service_js__WEBPACK_IMPORTED_MODULE_0__/* .listRolesOpciones */ .UJ)());
  },
  async list(req, res) {
    const {
      rows,
      count,
      page,
      limit
    } = await (0,_services_roles_service_js__WEBPACK_IMPORTED_MODULE_0__/* .listRoles */ .OH)(req.query);
    return (0,_shared_utils_response_js__WEBPACK_IMPORTED_MODULE_1__/* .paginated */ .od)(res, rows, count, page, limit);
  },
  async getOne(req, res) {
    return (0,_shared_utils_response_js__WEBPACK_IMPORTED_MODULE_1__/* .success */ .kX)(res, await (0,_services_roles_service_js__WEBPACK_IMPORTED_MODULE_0__/* .getRol */ .Ow)(req.params.id));
  },
  async create(req, res) {
    return (0,_shared_utils_response_js__WEBPACK_IMPORTED_MODULE_1__/* .created */ .zu)(res, await (0,_services_roles_service_js__WEBPACK_IMPORTED_MODULE_0__/* .createRol */ .w2)(req.body), 'Rol creado exitosamente');
  },
  async update(req, res) {
    return (0,_shared_utils_response_js__WEBPACK_IMPORTED_MODULE_1__/* .updated */ .C2)(res, await (0,_services_roles_service_js__WEBPACK_IMPORTED_MODULE_0__/* .updateRol */ .tG)(req.params.id, req.body), 'Rol actualizado correctamente');
  },
  async remove(req, res) {
    await (0,_services_roles_service_js__WEBPACK_IMPORTED_MODULE_0__/* .deactivateRol */ .Uh)(req.params.id);
    return (0,_shared_utils_response_js__WEBPACK_IMPORTED_MODULE_1__/* .removed */ .rq)(res, 'Rol desactivado correctamente');
  },
  async getPermisos(req, res) {
    return (0,_shared_utils_response_js__WEBPACK_IMPORTED_MODULE_1__/* .success */ .kX)(res, await (0,_services_roles_service_js__WEBPACK_IMPORTED_MODULE_0__/* .getRolPermisos */ .wR)(req.params.id));
  },
  async setPermisos(req, res) {
    const permisos = await (0,_services_roles_service_js__WEBPACK_IMPORTED_MODULE_0__/* .setRolPermisos */ .kB)(req.params.id, req.body.permiso_ids);
    return (0,_shared_utils_response_js__WEBPACK_IMPORTED_MODULE_1__/* .updated */ .C2)(res, permisos, 'Permisos actualizados correctamente');
  }
};
__webpack_async_result__();
} catch(e) { __webpack_async_result__(e); } });

/***/ },

/***/ 2165
(__webpack_module__, __webpack_exports__, __webpack_require__) {

__webpack_require__.a(__webpack_module__, async (__webpack_handle_async_dependencies__, __webpack_async_result__) => { try {
/* harmony export */ __webpack_require__.d(__webpack_exports__, {
/* harmony export */   u: () => (/* binding */ permisosRouter)
/* harmony export */ });
/* harmony import */ var express__WEBPACK_IMPORTED_MODULE_0__ = __webpack_require__(2674);
/* harmony import */ var _controllers_permisos_controller_js__WEBPACK_IMPORTED_MODULE_1__ = __webpack_require__(8270);
/* harmony import */ var _shared_middleware_authMiddleware_js__WEBPACK_IMPORTED_MODULE_2__ = __webpack_require__(869);
/* harmony import */ var _shared_middleware_loadActiveUser_js__WEBPACK_IMPORTED_MODULE_3__ = __webpack_require__(4046);
/* harmony import */ var _shared_middleware_requirePermission_js__WEBPACK_IMPORTED_MODULE_4__ = __webpack_require__(5387);
/* harmony import */ var _shared_middleware_validateSchema_js__WEBPACK_IMPORTED_MODULE_5__ = __webpack_require__(8926);
/* harmony import */ var _validation_permiso_schema_js__WEBPACK_IMPORTED_MODULE_6__ = __webpack_require__(3178);
var __webpack_async_dependencies__ = __webpack_handle_async_dependencies__([_controllers_permisos_controller_js__WEBPACK_IMPORTED_MODULE_1__, _shared_middleware_loadActiveUser_js__WEBPACK_IMPORTED_MODULE_3__, _shared_middleware_requirePermission_js__WEBPACK_IMPORTED_MODULE_4__]);
([_controllers_permisos_controller_js__WEBPACK_IMPORTED_MODULE_1__, _shared_middleware_loadActiveUser_js__WEBPACK_IMPORTED_MODULE_3__, _shared_middleware_requirePermission_js__WEBPACK_IMPORTED_MODULE_4__] = __webpack_async_dependencies__.then ? (await __webpack_async_dependencies__)() : __webpack_async_dependencies__);







const permisosRouter = (0,express__WEBPACK_IMPORTED_MODULE_0__.Router)();
permisosRouter.use(_shared_middleware_authMiddleware_js__WEBPACK_IMPORTED_MODULE_2__/* .authenticate */ .Q, _shared_middleware_loadActiveUser_js__WEBPACK_IMPORTED_MODULE_3__/* .loadActiveUser */ .o);
permisosRouter.get('/opciones', (0,_shared_middleware_requirePermission_js__WEBPACK_IMPORTED_MODULE_4__/* .requirePermission */ .P)('roles:gestionar'), _controllers_permisos_controller_js__WEBPACK_IMPORTED_MODULE_1__/* .permisosController */ .b.opciones);
permisosRouter.get('/', (0,_shared_middleware_requirePermission_js__WEBPACK_IMPORTED_MODULE_4__/* .requirePermission */ .P)('permisos:gestionar'), _controllers_permisos_controller_js__WEBPACK_IMPORTED_MODULE_1__/* .permisosController */ .b.list);
permisosRouter.get('/catalogo', (0,_shared_middleware_requirePermission_js__WEBPACK_IMPORTED_MODULE_4__/* .requirePermission */ .P)('permisos:gestionar'), _controllers_permisos_controller_js__WEBPACK_IMPORTED_MODULE_1__/* .permisosController */ .b.catalogo);
permisosRouter.get('/:id', (0,_shared_middleware_requirePermission_js__WEBPACK_IMPORTED_MODULE_4__/* .requirePermission */ .P)('permisos:gestionar'), _controllers_permisos_controller_js__WEBPACK_IMPORTED_MODULE_1__/* .permisosController */ .b.getOne);
permisosRouter.post('/', (0,_shared_middleware_requirePermission_js__WEBPACK_IMPORTED_MODULE_4__/* .requirePermission */ .P)('permisos:gestionar'), (0,_shared_middleware_validateSchema_js__WEBPACK_IMPORTED_MODULE_5__/* .validateSchema */ .i)(_validation_permiso_schema_js__WEBPACK_IMPORTED_MODULE_6__/* .createPermisoSchema */ .L_), _controllers_permisos_controller_js__WEBPACK_IMPORTED_MODULE_1__/* .permisosController */ .b.create);
permisosRouter.patch('/:id', (0,_shared_middleware_requirePermission_js__WEBPACK_IMPORTED_MODULE_4__/* .requirePermission */ .P)('permisos:gestionar'), (0,_shared_middleware_validateSchema_js__WEBPACK_IMPORTED_MODULE_5__/* .validateSchema */ .i)(_validation_permiso_schema_js__WEBPACK_IMPORTED_MODULE_6__/* .updatePermisoSchema */ .k3), _controllers_permisos_controller_js__WEBPACK_IMPORTED_MODULE_1__/* .permisosController */ .b.update);
permisosRouter.delete('/:id', (0,_shared_middleware_requirePermission_js__WEBPACK_IMPORTED_MODULE_4__/* .requirePermission */ .P)('permisos:gestionar'), _controllers_permisos_controller_js__WEBPACK_IMPORTED_MODULE_1__/* .permisosController */ .b.remove);
permisosRouter.put('/:id/acciones', (0,_shared_middleware_requirePermission_js__WEBPACK_IMPORTED_MODULE_4__/* .requirePermission */ .P)('permisos:gestionar'), (0,_shared_middleware_validateSchema_js__WEBPACK_IMPORTED_MODULE_5__/* .validateSchema */ .i)(_validation_permiso_schema_js__WEBPACK_IMPORTED_MODULE_6__/* .setPermisoAccionesSchema */ .C2), _controllers_permisos_controller_js__WEBPACK_IMPORTED_MODULE_1__/* .permisosController */ .b.setAcciones);
__webpack_async_result__();
} catch(e) { __webpack_async_result__(e); } });

/***/ },

/***/ 5566
(__webpack_module__, __webpack_exports__, __webpack_require__) {

__webpack_require__.a(__webpack_module__, async (__webpack_handle_async_dependencies__, __webpack_async_result__) => { try {
/* harmony export */ __webpack_require__.d(__webpack_exports__, {
/* harmony export */   J: () => (/* binding */ rolesRouter)
/* harmony export */ });
/* harmony import */ var express__WEBPACK_IMPORTED_MODULE_0__ = __webpack_require__(2674);
/* harmony import */ var _controllers_roles_controller_js__WEBPACK_IMPORTED_MODULE_1__ = __webpack_require__(5531);
/* harmony import */ var _shared_middleware_authMiddleware_js__WEBPACK_IMPORTED_MODULE_2__ = __webpack_require__(869);
/* harmony import */ var _shared_middleware_loadActiveUser_js__WEBPACK_IMPORTED_MODULE_3__ = __webpack_require__(4046);
/* harmony import */ var _shared_middleware_requirePermission_js__WEBPACK_IMPORTED_MODULE_4__ = __webpack_require__(5387);
/* harmony import */ var _shared_middleware_validateSchema_js__WEBPACK_IMPORTED_MODULE_5__ = __webpack_require__(8926);
/* harmony import */ var _validation_rol_schema_js__WEBPACK_IMPORTED_MODULE_6__ = __webpack_require__(8396);
var __webpack_async_dependencies__ = __webpack_handle_async_dependencies__([_controllers_roles_controller_js__WEBPACK_IMPORTED_MODULE_1__, _shared_middleware_loadActiveUser_js__WEBPACK_IMPORTED_MODULE_3__, _shared_middleware_requirePermission_js__WEBPACK_IMPORTED_MODULE_4__]);
([_controllers_roles_controller_js__WEBPACK_IMPORTED_MODULE_1__, _shared_middleware_loadActiveUser_js__WEBPACK_IMPORTED_MODULE_3__, _shared_middleware_requirePermission_js__WEBPACK_IMPORTED_MODULE_4__] = __webpack_async_dependencies__.then ? (await __webpack_async_dependencies__)() : __webpack_async_dependencies__);







const rolesRouter = (0,express__WEBPACK_IMPORTED_MODULE_0__.Router)();
rolesRouter.use(_shared_middleware_authMiddleware_js__WEBPACK_IMPORTED_MODULE_2__/* .authenticate */ .Q, _shared_middleware_loadActiveUser_js__WEBPACK_IMPORTED_MODULE_3__/* .loadActiveUser */ .o);
rolesRouter.get('/opciones', (0,_shared_middleware_requirePermission_js__WEBPACK_IMPORTED_MODULE_4__/* .requirePermission */ .P)('usuarios:gestionar'), _controllers_roles_controller_js__WEBPACK_IMPORTED_MODULE_1__/* .rolesController */ .w.opciones);
rolesRouter.get('/', (0,_shared_middleware_requirePermission_js__WEBPACK_IMPORTED_MODULE_4__/* .requirePermission */ .P)('roles:gestionar'), _controllers_roles_controller_js__WEBPACK_IMPORTED_MODULE_1__/* .rolesController */ .w.list);
rolesRouter.get('/:id', (0,_shared_middleware_requirePermission_js__WEBPACK_IMPORTED_MODULE_4__/* .requirePermission */ .P)('roles:gestionar'), _controllers_roles_controller_js__WEBPACK_IMPORTED_MODULE_1__/* .rolesController */ .w.getOne);
rolesRouter.post('/', (0,_shared_middleware_requirePermission_js__WEBPACK_IMPORTED_MODULE_4__/* .requirePermission */ .P)('roles:gestionar'), (0,_shared_middleware_validateSchema_js__WEBPACK_IMPORTED_MODULE_5__/* .validateSchema */ .i)(_validation_rol_schema_js__WEBPACK_IMPORTED_MODULE_6__/* .createRolSchema */ .VY), _controllers_roles_controller_js__WEBPACK_IMPORTED_MODULE_1__/* .rolesController */ .w.create);
rolesRouter.patch('/:id', (0,_shared_middleware_requirePermission_js__WEBPACK_IMPORTED_MODULE_4__/* .requirePermission */ .P)('roles:gestionar'), (0,_shared_middleware_validateSchema_js__WEBPACK_IMPORTED_MODULE_5__/* .validateSchema */ .i)(_validation_rol_schema_js__WEBPACK_IMPORTED_MODULE_6__/* .updateRolSchema */ .aP), _controllers_roles_controller_js__WEBPACK_IMPORTED_MODULE_1__/* .rolesController */ .w.update);
rolesRouter.delete('/:id', (0,_shared_middleware_requirePermission_js__WEBPACK_IMPORTED_MODULE_4__/* .requirePermission */ .P)('roles:gestionar'), _controllers_roles_controller_js__WEBPACK_IMPORTED_MODULE_1__/* .rolesController */ .w.remove);
rolesRouter.get('/:id/permisos', (0,_shared_middleware_requirePermission_js__WEBPACK_IMPORTED_MODULE_4__/* .requirePermission */ .P)('roles:gestionar'), _controllers_roles_controller_js__WEBPACK_IMPORTED_MODULE_1__/* .rolesController */ .w.getPermisos);
rolesRouter.put('/:id/permisos', (0,_shared_middleware_requirePermission_js__WEBPACK_IMPORTED_MODULE_4__/* .requirePermission */ .P)('roles:gestionar'), (0,_shared_middleware_validateSchema_js__WEBPACK_IMPORTED_MODULE_5__/* .validateSchema */ .i)(_validation_rol_schema_js__WEBPACK_IMPORTED_MODULE_6__/* .setRolPermisosSchema */ .$S), _controllers_roles_controller_js__WEBPACK_IMPORTED_MODULE_1__/* .rolesController */ .w.setPermisos);
__webpack_async_result__();
} catch(e) { __webpack_async_result__(e); } });

/***/ },

/***/ 2766
(__webpack_module__, __webpack_exports__, __webpack_require__) {

__webpack_require__.a(__webpack_module__, async (__webpack_handle_async_dependencies__, __webpack_async_result__) => { try {
/* harmony export */ __webpack_require__.d(__webpack_exports__, {
/* harmony export */   NG: () => (/* binding */ listPermisos),
/* harmony export */   RR: () => (/* binding */ getCatalogo),
/* harmony export */   T: () => (/* binding */ setPermisoAcciones),
/* harmony export */   oO: () => (/* binding */ getPermiso),
/* harmony export */   qm: () => (/* binding */ createPermiso),
/* harmony export */   r6: () => (/* binding */ listPermisosOpciones),
/* harmony export */   ri: () => (/* binding */ updatePermiso),
/* harmony export */   tO: () => (/* binding */ deletePermiso)
/* harmony export */ });
/* harmony import */ var sequelize__WEBPACK_IMPORTED_MODULE_0__ = __webpack_require__(8265);
/* harmony import */ var _db_db_js__WEBPACK_IMPORTED_MODULE_1__ = __webpack_require__(9815);
/* harmony import */ var _models_permisos_js__WEBPACK_IMPORTED_MODULE_2__ = __webpack_require__(8309);
/* harmony import */ var _models_rol_permisos_js__WEBPACK_IMPORTED_MODULE_3__ = __webpack_require__(3587);
/* harmony import */ var _models_permiso_acciones_js__WEBPACK_IMPORTED_MODULE_4__ = __webpack_require__(5988);
/* harmony import */ var _models_modulos_js__WEBPACK_IMPORTED_MODULE_5__ = __webpack_require__(3246);
/* harmony import */ var _models_acciones_js__WEBPACK_IMPORTED_MODULE_6__ = __webpack_require__(7860);
/* harmony import */ var _shared_utils_listQuery_js__WEBPACK_IMPORTED_MODULE_7__ = __webpack_require__(3632);
/* harmony import */ var _shared_utils_toConflict_js__WEBPACK_IMPORTED_MODULE_8__ = __webpack_require__(997);
/* harmony import */ var _shared_utils_CustomError_js__WEBPACK_IMPORTED_MODULE_9__ = __webpack_require__(4835);
var __webpack_async_dependencies__ = __webpack_handle_async_dependencies__([_db_db_js__WEBPACK_IMPORTED_MODULE_1__, _models_permisos_js__WEBPACK_IMPORTED_MODULE_2__, _models_rol_permisos_js__WEBPACK_IMPORTED_MODULE_3__, _models_permiso_acciones_js__WEBPACK_IMPORTED_MODULE_4__, _models_modulos_js__WEBPACK_IMPORTED_MODULE_5__, _models_acciones_js__WEBPACK_IMPORTED_MODULE_6__]);
([_db_db_js__WEBPACK_IMPORTED_MODULE_1__, _models_permisos_js__WEBPACK_IMPORTED_MODULE_2__, _models_rol_permisos_js__WEBPACK_IMPORTED_MODULE_3__, _models_permiso_acciones_js__WEBPACK_IMPORTED_MODULE_4__, _models_modulos_js__WEBPACK_IMPORTED_MODULE_5__, _models_acciones_js__WEBPACK_IMPORTED_MODULE_6__] = __webpack_async_dependencies__.then ? (await __webpack_async_dependencies__)() : __webpack_async_dependencies__);










const permisoInclude = [{
  model: _models_permiso_acciones_js__WEBPACK_IMPORTED_MODULE_4__/* .PermisoAccion */ .Z,
  as: 'permisoAcciones',
  include: [{
    model: _models_modulos_js__WEBPACK_IMPORTED_MODULE_5__/* .Modulo */ .n,
    as: 'modulo'
  }, {
    model: _models_acciones_js__WEBPACK_IMPORTED_MODULE_6__/* .Accion */ .w,
    as: 'accion'
  }]
}];
async function replacePermisoAcciones(permisoId, acciones, transaction) {
  const unique = [];
  const seen = new Set();
  for (const {
    modulo_id,
    accion_id
  } of acciones) {
    const key = `${modulo_id}:${accion_id}`;
    if (!seen.has(key)) {
      seen.add(key);
      unique.push({
        permiso_id: permisoId,
        modulo_id,
        accion_id
      });
    }
  }
  if (unique.length) {
    const moduloIds = [...new Set(unique.map(item => item.modulo_id))];
    const accionIds = [...new Set(unique.map(item => item.accion_id))];
    const [modulos, accionesExistentes] = await Promise.all([_models_modulos_js__WEBPACK_IMPORTED_MODULE_5__/* .Modulo */ .n.count({
      where: {
        id: moduloIds
      },
      transaction
    }), _models_acciones_js__WEBPACK_IMPORTED_MODULE_6__/* .Accion */ .w.count({
      where: {
        id: accionIds
      },
      transaction
    })]);
    if (modulos !== moduloIds.length || accionesExistentes !== accionIds.length) {
      throw new _shared_utils_CustomError_js__WEBPACK_IMPORTED_MODULE_9__/* .ValidationError */ .yI('Módulo o acción inexistente');
    }
  }
  await _models_permiso_acciones_js__WEBPACK_IMPORTED_MODULE_4__/* .PermisoAccion */ .Z.destroy({
    where: {
      permiso_id: permisoId
    },
    transaction
  });
  if (unique.length) {
    await _models_permiso_acciones_js__WEBPACK_IMPORTED_MODULE_4__/* .PermisoAccion */ .Z.bulkCreate(unique, {
      transaction
    });
  }
}
async function listPermisos(query = {}) {
  const {
    page,
    limit,
    offset,
    where,
    order
  } = (0,_shared_utils_listQuery_js__WEBPACK_IMPORTED_MODULE_7__/* .parseListQuery */ .A)(query, {
    allowedFilters: [],
    allowedSorts: ['id', 'nombre', 'created_at'],
    defaultSort: [['id', 'DESC']]
  });
  if (query.search) {
    where.nombre = {
      [sequelize__WEBPACK_IMPORTED_MODULE_0__.Op.like]: `%${query.search}%`
    };
  }
  const {
    rows,
    count
  } = await _models_permisos_js__WEBPACK_IMPORTED_MODULE_2__/* .Permiso */ .w.findAndCountAll({
    where,
    order,
    limit,
    offset,
    include: permisoInclude
  });
  return {
    rows,
    count,
    page,
    limit
  };
}
async function listPermisosOpciones() {
  return _models_permisos_js__WEBPACK_IMPORTED_MODULE_2__/* .Permiso */ .w.findAll({
    order: [['nombre', 'ASC']],
    attributes: ['id', 'nombre']
  });
}
async function getPermiso(id, transaction) {
  const permiso = await _models_permisos_js__WEBPACK_IMPORTED_MODULE_2__/* .Permiso */ .w.findByPk(id, {
    include: permisoInclude,
    transaction
  });
  if (!permiso) {
    throw new _shared_utils_CustomError_js__WEBPACK_IMPORTED_MODULE_9__/* .NotFoundError */ .m_('Permiso no encontrado', {
      id
    });
  }
  return permiso;
}
async function createPermiso(data) {
  const {
    acciones,
    ...permisoData
  } = data;
  try {
    return await _db_db_js__WEBPACK_IMPORTED_MODULE_1__/* ["default"] */ .A.transaction(async transaction => {
      const permiso = await _models_permisos_js__WEBPACK_IMPORTED_MODULE_2__/* .Permiso */ .w.create(permisoData, {
        transaction
      });
      if (acciones) {
        await replacePermisoAcciones(permiso.id, acciones, transaction);
      }
      return getPermiso(permiso.id, transaction);
    });
  } catch (error) {
    throw (0,_shared_utils_toConflict_js__WEBPACK_IMPORTED_MODULE_8__/* .toConflict */ .w)(error, 'El permiso ya existe');
  }
}
async function updatePermiso(id, data) {
  const permiso = await _models_permisos_js__WEBPACK_IMPORTED_MODULE_2__/* .Permiso */ .w.findByPk(id);
  if (!permiso) {
    throw new _shared_utils_CustomError_js__WEBPACK_IMPORTED_MODULE_9__/* .NotFoundError */ .m_('Permiso no encontrado', {
      id
    });
  }
  const {
    acciones,
    ...fields
  } = data;
  Object.assign(permiso, fields);
  permiso.updated_at = new Date();
  try {
    return await _db_db_js__WEBPACK_IMPORTED_MODULE_1__/* ["default"] */ .A.transaction(async transaction => {
      await permiso.save({
        transaction
      });
      if (acciones) {
        await replacePermisoAcciones(permiso.id, acciones, transaction);
      }
      return getPermiso(permiso.id, transaction);
    });
  } catch (error) {
    throw (0,_shared_utils_toConflict_js__WEBPACK_IMPORTED_MODULE_8__/* .toConflict */ .w)(error, 'El permiso ya existe');
  }
}
async function deletePermiso(id) {
  return _db_db_js__WEBPACK_IMPORTED_MODULE_1__/* ["default"] */ .A.transaction(async transaction => {
    const permiso = await _models_permisos_js__WEBPACK_IMPORTED_MODULE_2__/* .Permiso */ .w.findByPk(id, {
      transaction
    });
    if (!permiso) {
      throw new _shared_utils_CustomError_js__WEBPACK_IMPORTED_MODULE_9__/* .NotFoundError */ .m_('Permiso no encontrado', {
        id
      });
    }
    const asignaciones = await _models_rol_permisos_js__WEBPACK_IMPORTED_MODULE_3__/* .RolPermiso */ .f.findAll({
      where: {
        permiso_id: permiso.id
      },
      transaction,
      lock: transaction.LOCK.UPDATE
    });
    if (asignaciones.length > 0) {
      throw new _shared_utils_CustomError_js__WEBPACK_IMPORTED_MODULE_9__/* .ConflictError */ .fK('No puedes eliminar un permiso asignado a un rol');
    }
    await permiso.destroy({
      transaction
    });
  });
}
async function getCatalogo() {
  const [modulos, acciones] = await Promise.all([_models_modulos_js__WEBPACK_IMPORTED_MODULE_5__/* .Modulo */ .n.findAll({
    where: {
      activo: true
    },
    order: [['nombre', 'ASC']]
  }), _models_acciones_js__WEBPACK_IMPORTED_MODULE_6__/* .Accion */ .w.findAll({
    order: [['nombre', 'ASC']]
  })]);
  return {
    modulos,
    acciones
  };
}
async function setPermisoAcciones(id, acciones) {
  const permiso = await _models_permisos_js__WEBPACK_IMPORTED_MODULE_2__/* .Permiso */ .w.findByPk(id);
  if (!permiso) {
    throw new _shared_utils_CustomError_js__WEBPACK_IMPORTED_MODULE_9__/* .NotFoundError */ .m_('Permiso no encontrado', {
      id
    });
  }
  await _db_db_js__WEBPACK_IMPORTED_MODULE_1__/* ["default"] */ .A.transaction(async transaction => {
    await replacePermisoAcciones(permiso.id, acciones, transaction);
  });
  return (await getPermiso(id)).permisoAcciones;
}
__webpack_async_result__();
} catch(e) { __webpack_async_result__(e); } });

/***/ },

/***/ 4899
(__webpack_module__, __webpack_exports__, __webpack_require__) {

__webpack_require__.a(__webpack_module__, async (__webpack_handle_async_dependencies__, __webpack_async_result__) => { try {
/* harmony export */ __webpack_require__.d(__webpack_exports__, {
/* harmony export */   OH: () => (/* binding */ listRoles),
/* harmony export */   Ow: () => (/* binding */ getRol),
/* harmony export */   UJ: () => (/* binding */ listRolesOpciones),
/* harmony export */   Uh: () => (/* binding */ deactivateRol),
/* harmony export */   kB: () => (/* binding */ setRolPermisos),
/* harmony export */   tG: () => (/* binding */ updateRol),
/* harmony export */   w2: () => (/* binding */ createRol),
/* harmony export */   wR: () => (/* binding */ getRolPermisos)
/* harmony export */ });
/* harmony import */ var sequelize__WEBPACK_IMPORTED_MODULE_0__ = __webpack_require__(8265);
/* harmony import */ var _db_db_js__WEBPACK_IMPORTED_MODULE_1__ = __webpack_require__(9815);
/* harmony import */ var _models_roles_js__WEBPACK_IMPORTED_MODULE_2__ = __webpack_require__(7044);
/* harmony import */ var _models_usuarios_js__WEBPACK_IMPORTED_MODULE_3__ = __webpack_require__(516);
/* harmony import */ var _models_permisos_js__WEBPACK_IMPORTED_MODULE_4__ = __webpack_require__(8309);
/* harmony import */ var _models_rol_permisos_js__WEBPACK_IMPORTED_MODULE_5__ = __webpack_require__(3587);
/* harmony import */ var _shared_utils_listQuery_js__WEBPACK_IMPORTED_MODULE_6__ = __webpack_require__(3632);
/* harmony import */ var _shared_utils_toConflict_js__WEBPACK_IMPORTED_MODULE_7__ = __webpack_require__(997);
/* harmony import */ var _shared_utils_CustomError_js__WEBPACK_IMPORTED_MODULE_8__ = __webpack_require__(4835);
var __webpack_async_dependencies__ = __webpack_handle_async_dependencies__([_db_db_js__WEBPACK_IMPORTED_MODULE_1__, _models_roles_js__WEBPACK_IMPORTED_MODULE_2__, _models_usuarios_js__WEBPACK_IMPORTED_MODULE_3__, _models_permisos_js__WEBPACK_IMPORTED_MODULE_4__, _models_rol_permisos_js__WEBPACK_IMPORTED_MODULE_5__]);
([_db_db_js__WEBPACK_IMPORTED_MODULE_1__, _models_roles_js__WEBPACK_IMPORTED_MODULE_2__, _models_usuarios_js__WEBPACK_IMPORTED_MODULE_3__, _models_permisos_js__WEBPACK_IMPORTED_MODULE_4__, _models_rol_permisos_js__WEBPACK_IMPORTED_MODULE_5__] = __webpack_async_dependencies__.then ? (await __webpack_async_dependencies__)() : __webpack_async_dependencies__);









const rolInclude = [{
  model: _models_permisos_js__WEBPACK_IMPORTED_MODULE_4__/* .Permiso */ .w,
  as: 'permisos',
  through: {
    attributes: []
  }
}];
async function listRoles(query = {}) {
  const {
    page,
    limit,
    offset,
    where,
    order
  } = (0,_shared_utils_listQuery_js__WEBPACK_IMPORTED_MODULE_6__/* .parseListQuery */ .A)(query, {
    allowedFilters: ['activo'],
    allowedSorts: ['id', 'nombre', 'created_at'],
    defaultSort: [['id', 'DESC']]
  });
  if (where.activo !== undefined) {
    where.activo = where.activo === true || ['true', '1'].includes(String(where.activo));
  }
  if (query.search) {
    const term = `%${query.search}%`;
    where[sequelize__WEBPACK_IMPORTED_MODULE_0__.Op.or] = [{
      nombre: {
        [sequelize__WEBPACK_IMPORTED_MODULE_0__.Op.like]: term
      }
    }, {
      descripcion: {
        [sequelize__WEBPACK_IMPORTED_MODULE_0__.Op.like]: term
      }
    }];
  }
  const {
    rows,
    count
  } = await _models_roles_js__WEBPACK_IMPORTED_MODULE_2__/* .Rol */ .m.findAndCountAll({
    where,
    order,
    limit,
    offset,
    include: rolInclude
  });
  return {
    rows,
    count,
    page,
    limit
  };
}
async function listRolesOpciones() {
  return _models_roles_js__WEBPACK_IMPORTED_MODULE_2__/* .Rol */ .m.findAll({
    order: [['nombre', 'ASC']],
    attributes: ['id', 'nombre', 'activo']
  });
}
async function getRol(id) {
  const rol = await _models_roles_js__WEBPACK_IMPORTED_MODULE_2__/* .Rol */ .m.findByPk(id, {
    include: rolInclude
  });
  if (!rol) {
    throw new _shared_utils_CustomError_js__WEBPACK_IMPORTED_MODULE_8__/* .NotFoundError */ .m_('Rol no encontrado', {
      id
    });
  }
  return rol;
}
async function createRol(data) {
  try {
    return await _models_roles_js__WEBPACK_IMPORTED_MODULE_2__/* .Rol */ .m.create(data);
  } catch (error) {
    throw (0,_shared_utils_toConflict_js__WEBPACK_IMPORTED_MODULE_7__/* .toConflict */ .w)(error, 'El rol ya existe');
  }
}
async function updateRol(id, data) {
  const rol = await _models_roles_js__WEBPACK_IMPORTED_MODULE_2__/* .Rol */ .m.findByPk(id);
  if (!rol) {
    throw new _shared_utils_CustomError_js__WEBPACK_IMPORTED_MODULE_8__/* .NotFoundError */ .m_('Rol no encontrado', {
      id
    });
  }
  Object.assign(rol, data);
  rol.updated_at = new Date();
  try {
    await rol.save();
    return rol;
  } catch (error) {
    throw (0,_shared_utils_toConflict_js__WEBPACK_IMPORTED_MODULE_7__/* .toConflict */ .w)(error, 'El rol ya existe');
  }
}
async function deactivateRol(id) {
  const rol = await _models_roles_js__WEBPACK_IMPORTED_MODULE_2__/* .Rol */ .m.findByPk(id);
  if (!rol) {
    throw new _shared_utils_CustomError_js__WEBPACK_IMPORTED_MODULE_8__/* .NotFoundError */ .m_('Rol no encontrado', {
      id
    });
  }
  const usuarios = await _models_usuarios_js__WEBPACK_IMPORTED_MODULE_3__/* .Usuario */ .P.count({
    where: {
      rol_id: rol.id
    }
  });
  if (usuarios > 0) {
    throw new _shared_utils_CustomError_js__WEBPACK_IMPORTED_MODULE_8__/* .ConflictError */ .fK('No puedes desactivar un rol con usuarios asignados');
  }
  rol.activo = false;
  rol.updated_at = new Date();
  await rol.save();
  return rol;
}
async function getRolPermisos(id) {
  const rol = await getRol(id);
  return rol.permisos;
}
async function setRolPermisos(id, permisoIds) {
  const rol = await _models_roles_js__WEBPACK_IMPORTED_MODULE_2__/* .Rol */ .m.findByPk(id);
  if (!rol) {
    throw new _shared_utils_CustomError_js__WEBPACK_IMPORTED_MODULE_8__/* .NotFoundError */ .m_('Rol no encontrado', {
      id
    });
  }
  const uniqueIds = [...new Set(permisoIds.map(permisoId => Number(permisoId)))];
  const permisos = uniqueIds.length ? await _models_permisos_js__WEBPACK_IMPORTED_MODULE_4__/* .Permiso */ .w.findAll({
    where: {
      id: uniqueIds
    }
  }) : [];
  if (permisos.length !== uniqueIds.length) {
    throw new _shared_utils_CustomError_js__WEBPACK_IMPORTED_MODULE_8__/* .ValidationError */ .yI('Uno o más permisos no existen');
  }
  return _db_db_js__WEBPACK_IMPORTED_MODULE_1__/* ["default"] */ .A.transaction(async transaction => {
    await _models_rol_permisos_js__WEBPACK_IMPORTED_MODULE_5__/* .RolPermiso */ .f.destroy({
      where: {
        rol_id: rol.id
      },
      transaction
    });
    if (permisos.length) {
      await _models_rol_permisos_js__WEBPACK_IMPORTED_MODULE_5__/* .RolPermiso */ .f.bulkCreate(permisos.map(permiso => ({
        rol_id: rol.id,
        permiso_id: permiso.id
      })), {
        transaction
      });
    }
    return permisos;
  });
}
__webpack_async_result__();
} catch(e) { __webpack_async_result__(e); } });

/***/ },

/***/ 3178
(__unused_webpack___webpack_module__, __webpack_exports__, __webpack_require__) {

/* harmony export */ __webpack_require__.d(__webpack_exports__, {
/* harmony export */   C2: () => (/* binding */ setPermisoAccionesSchema),
/* harmony export */   L_: () => (/* binding */ createPermisoSchema),
/* harmony export */   k3: () => (/* binding */ updatePermisoSchema)
/* harmony export */ });
/* unused harmony export accionSchema */
/* harmony import */ var zod__WEBPACK_IMPORTED_MODULE_0__ = __webpack_require__(2971);
/* harmony import */ var _users_validation_common_schema_js__WEBPACK_IMPORTED_MODULE_1__ = __webpack_require__(2457);


const accionSchema = zod__WEBPACK_IMPORTED_MODULE_0__.z.object({
  modulo_id: _users_validation_common_schema_js__WEBPACK_IMPORTED_MODULE_1__/* .idSchema */ .fY,
  accion_id: _users_validation_common_schema_js__WEBPACK_IMPORTED_MODULE_1__/* .idSchema */ .fY
});
const createPermisoSchema = zod__WEBPACK_IMPORTED_MODULE_0__.z.object({
  nombre: zod__WEBPACK_IMPORTED_MODULE_0__.z.string().trim().min(3).max(100).regex(/^[a-z][a-z0-9_-]*:[a-z][a-z0-9_-]*$/),
  descripcion: zod__WEBPACK_IMPORTED_MODULE_0__.z.string().trim().max(1000).optional(),
  acciones: zod__WEBPACK_IMPORTED_MODULE_0__.z.array(accionSchema).optional()
});
const updatePermisoSchema = createPermisoSchema.partial().refine(_users_validation_common_schema_js__WEBPACK_IMPORTED_MODULE_1__/* .requireAtLeastOneKey */ .P$, {
  message: 'Debe enviar al menos un campo'
});
const setPermisoAccionesSchema = zod__WEBPACK_IMPORTED_MODULE_0__.z.object({
  acciones: zod__WEBPACK_IMPORTED_MODULE_0__.z.array(accionSchema)
});

/***/ },

/***/ 8396
(__unused_webpack___webpack_module__, __webpack_exports__, __webpack_require__) {

/* harmony export */ __webpack_require__.d(__webpack_exports__, {
/* harmony export */   $S: () => (/* binding */ setRolPermisosSchema),
/* harmony export */   VY: () => (/* binding */ createRolSchema),
/* harmony export */   aP: () => (/* binding */ updateRolSchema)
/* harmony export */ });
/* harmony import */ var zod__WEBPACK_IMPORTED_MODULE_0__ = __webpack_require__(2971);
/* harmony import */ var _users_validation_common_schema_js__WEBPACK_IMPORTED_MODULE_1__ = __webpack_require__(2457);


const createRolSchema = zod__WEBPACK_IMPORTED_MODULE_0__.z.object({
  nombre: zod__WEBPACK_IMPORTED_MODULE_0__.z.string().trim().min(3).max(100),
  descripcion: zod__WEBPACK_IMPORTED_MODULE_0__.z.string().trim().max(1000).optional(),
  activo: zod__WEBPACK_IMPORTED_MODULE_0__.z.boolean().optional()
});
const updateRolSchema = createRolSchema.partial().refine(_users_validation_common_schema_js__WEBPACK_IMPORTED_MODULE_1__/* .requireAtLeastOneKey */ .P$, {
  message: 'Debe enviar al menos un campo'
});
const setRolPermisosSchema = zod__WEBPACK_IMPORTED_MODULE_0__.z.object({
  permiso_ids: _users_validation_common_schema_js__WEBPACK_IMPORTED_MODULE_1__/* .idsSchema */ .CB
});

/***/ },

/***/ 5849
(__webpack_module__, __webpack_exports__, __webpack_require__) {

__webpack_require__.a(__webpack_module__, async (__webpack_handle_async_dependencies__, __webpack_async_result__) => { try {
/* harmony export */ __webpack_require__.d(__webpack_exports__, {
/* harmony export */   Z: () => (/* binding */ authController)
/* harmony export */ });
/* harmony import */ var _services_auth_service_js__WEBPACK_IMPORTED_MODULE_0__ = __webpack_require__(4877);
/* harmony import */ var _utils_safeUsuario_js__WEBPACK_IMPORTED_MODULE_1__ = __webpack_require__(4778);
/* harmony import */ var _config_env_mjs__WEBPACK_IMPORTED_MODULE_2__ = __webpack_require__(8754);
var __webpack_async_dependencies__ = __webpack_handle_async_dependencies__([_services_auth_service_js__WEBPACK_IMPORTED_MODULE_0__]);
var __webpack_async_dependencies_result__ = (__webpack_async_dependencies__.then ? (await __webpack_async_dependencies__)() : __webpack_async_dependencies__);
_services_auth_service_js__WEBPACK_IMPORTED_MODULE_0__ = __webpack_async_dependencies_result__[0];



const authController = {
  async login(req, res) {
    const {
      token,
      usuario,
      rolNombre
    } = await (0,_services_auth_service_js__WEBPACK_IMPORTED_MODULE_0__/* .login */ .i)(req.body);
    res.cookie('access_token', token, {
      httpOnly: true,
      sameSite: 'strict',
      secure: _config_env_mjs__WEBPACK_IMPORTED_MODULE_2__/* .envs */ .D.MODE === 'production',
      path: '/',
      maxAge: 8 * 60 * 60 * 1000
    });
    return res.status(200).json({
      message: 'Inicio de sesión exitoso',
      rol: rolNombre,
      user: (0,_utils_safeUsuario_js__WEBPACK_IMPORTED_MODULE_1__/* .safeUsuario */ .u)(usuario)
    });
  },
  async logout(req, res) {
    res.clearCookie('access_token', {
      path: '/'
    });
    return res.status(200).json({
      message: 'Sesión cerrada'
    });
  }
};
__webpack_async_result__();
} catch(e) { __webpack_async_result__(e); } });

/***/ },

/***/ 4487
(__webpack_module__, __webpack_exports__, __webpack_require__) {

__webpack_require__.a(__webpack_module__, async (__webpack_handle_async_dependencies__, __webpack_async_result__) => { try {
/* harmony export */ __webpack_require__.d(__webpack_exports__, {
/* harmony export */   J: () => (/* binding */ empresasController)
/* harmony export */ });
/* harmony import */ var _shared_utils_response_js__WEBPACK_IMPORTED_MODULE_0__ = __webpack_require__(8053);
/* harmony import */ var _services_empresas_service_js__WEBPACK_IMPORTED_MODULE_1__ = __webpack_require__(5183);
var __webpack_async_dependencies__ = __webpack_handle_async_dependencies__([_services_empresas_service_js__WEBPACK_IMPORTED_MODULE_1__]);
var __webpack_async_dependencies_result__ = (__webpack_async_dependencies__.then ? (await __webpack_async_dependencies__)() : __webpack_async_dependencies__);
_services_empresas_service_js__WEBPACK_IMPORTED_MODULE_1__ = __webpack_async_dependencies_result__[0];


const empresasController = {
  async list(_req, res) {
    return (0,_shared_utils_response_js__WEBPACK_IMPORTED_MODULE_0__/* .success */ .kX)(res, await (0,_services_empresas_service_js__WEBPACK_IMPORTED_MODULE_1__/* .listEmpresasActivas */ .kb)());
  }
};
__webpack_async_result__();
} catch(e) { __webpack_async_result__(e); } });

/***/ },

/***/ 8060
(__webpack_module__, __webpack_exports__, __webpack_require__) {

__webpack_require__.a(__webpack_module__, async (__webpack_handle_async_dependencies__, __webpack_async_result__) => { try {
/* harmony export */ __webpack_require__.d(__webpack_exports__, {
/* harmony export */   S: () => (/* binding */ usuariosController)
/* harmony export */ });
/* harmony import */ var _services_usuarios_service_js__WEBPACK_IMPORTED_MODULE_0__ = __webpack_require__(8226);
/* harmony import */ var _services_empresas_service_js__WEBPACK_IMPORTED_MODULE_1__ = __webpack_require__(5183);
/* harmony import */ var _utils_safeUsuario_js__WEBPACK_IMPORTED_MODULE_2__ = __webpack_require__(4778);
/* harmony import */ var _shared_utils_CustomError_js__WEBPACK_IMPORTED_MODULE_3__ = __webpack_require__(4835);
/* harmony import */ var _shared_utils_response_js__WEBPACK_IMPORTED_MODULE_4__ = __webpack_require__(8053);
var __webpack_async_dependencies__ = __webpack_handle_async_dependencies__([_services_usuarios_service_js__WEBPACK_IMPORTED_MODULE_0__, _services_empresas_service_js__WEBPACK_IMPORTED_MODULE_1__]);
([_services_usuarios_service_js__WEBPACK_IMPORTED_MODULE_0__, _services_empresas_service_js__WEBPACK_IMPORTED_MODULE_1__] = __webpack_async_dependencies__.then ? (await __webpack_async_dependencies__)() : __webpack_async_dependencies__);





const usuariosController = {
  async list(req, res) {
    const {
      rows,
      count,
      page,
      limit
    } = await (0,_services_usuarios_service_js__WEBPACK_IMPORTED_MODULE_0__/* .listUsuarios */ .Ux)(req.query);
    return (0,_shared_utils_response_js__WEBPACK_IMPORTED_MODULE_4__/* .paginated */ .od)(res, rows.map(_utils_safeUsuario_js__WEBPACK_IMPORTED_MODULE_2__/* .safeUsuario */ .u), count, page, limit);
  },
  async getOne(req, res) {
    return (0,_shared_utils_response_js__WEBPACK_IMPORTED_MODULE_4__/* .success */ .kX)(res, (0,_utils_safeUsuario_js__WEBPACK_IMPORTED_MODULE_2__/* .safeUsuario */ .u)(await (0,_services_usuarios_service_js__WEBPACK_IMPORTED_MODULE_0__/* .getUsuario */ .Tf)(req.params.id)));
  },
  async create(req, res) {
    return (0,_shared_utils_response_js__WEBPACK_IMPORTED_MODULE_4__/* .created */ .zu)(res, (0,_utils_safeUsuario_js__WEBPACK_IMPORTED_MODULE_2__/* .safeUsuario */ .u)(await (0,_services_usuarios_service_js__WEBPACK_IMPORTED_MODULE_0__/* .createUsuario */ .j6)(req.body)), 'Usuario creado exitosamente');
  },
  async update(req, res) {
    return (0,_shared_utils_response_js__WEBPACK_IMPORTED_MODULE_4__/* .updated */ .C2)(res, (0,_utils_safeUsuario_js__WEBPACK_IMPORTED_MODULE_2__/* .safeUsuario */ .u)(await (0,_services_usuarios_service_js__WEBPACK_IMPORTED_MODULE_0__/* .updateUsuario */ .g5)(req.params.id, req.body, req.currentUser.id)), 'Usuario actualizado correctamente');
  },
  async remove(req, res) {
    await (0,_services_usuarios_service_js__WEBPACK_IMPORTED_MODULE_0__/* .deactivateUsuario */ .hu)(req.params.id, req.currentUser.id);
    return (0,_shared_utils_response_js__WEBPACK_IMPORTED_MODULE_4__/* .removed */ .rq)(res, 'Usuario desactivado correctamente');
  },
  async me(req, res) {
    const usuario = await (0,_services_usuarios_service_js__WEBPACK_IMPORTED_MODULE_0__/* .getUsuario */ .Tf)(req.currentUser.id);
    return (0,_shared_utils_response_js__WEBPACK_IMPORTED_MODULE_4__/* .success */ .kX)(res, {
      ...(0,_utils_safeUsuario_js__WEBPACK_IMPORTED_MODULE_2__/* .safeUsuario */ .u)(usuario),
      permisos: await (0,_services_usuarios_service_js__WEBPACK_IMPORTED_MODULE_0__/* .getPermisosDeRol */ .Fm)(usuario.rol_id)
    });
  },
  async resetPassword(req, res) {
    return (0,_shared_utils_response_js__WEBPACK_IMPORTED_MODULE_4__/* .updated */ .C2)(res, (0,_utils_safeUsuario_js__WEBPACK_IMPORTED_MODULE_2__/* .safeUsuario */ .u)(await (0,_services_usuarios_service_js__WEBPACK_IMPORTED_MODULE_0__/* .resetPassword */ .xw)(req.params.id, req.body.password)), 'Contraseña restablecida correctamente');
  },
  async setEmpresas(req, res) {
    if (Number(req.params.id) === Number(req.currentUser.id)) {
      throw new _shared_utils_CustomError_js__WEBPACK_IMPORTED_MODULE_3__/* .ValidationError */ .yI('No puedes cambiar tus propias empresas');
    }
    const empresas = await (0,_services_empresas_service_js__WEBPACK_IMPORTED_MODULE_1__/* .setUsuarioEmpresas */ .J)(req.params.id, req.body.empresa_ids);
    return (0,_shared_utils_response_js__WEBPACK_IMPORTED_MODULE_4__/* .updated */ .C2)(res, empresas, 'Empresas actualizadas correctamente');
  }
};
__webpack_async_result__();
} catch(e) { __webpack_async_result__(e); } });

/***/ },

/***/ 392
(__webpack_module__, __webpack_exports__, __webpack_require__) {

__webpack_require__.a(__webpack_module__, async (__webpack_handle_async_dependencies__, __webpack_async_result__) => { try {
/* harmony export */ __webpack_require__.d(__webpack_exports__, {
/* harmony export */   C: () => (/* binding */ authRouter)
/* harmony export */ });
/* harmony import */ var express__WEBPACK_IMPORTED_MODULE_0__ = __webpack_require__(2674);
/* harmony import */ var _controllers_auth_controller_js__WEBPACK_IMPORTED_MODULE_1__ = __webpack_require__(5849);
/* harmony import */ var _validation_auth_schema_js__WEBPACK_IMPORTED_MODULE_2__ = __webpack_require__(1280);
/* harmony import */ var _shared_middleware_validateSchema_js__WEBPACK_IMPORTED_MODULE_3__ = __webpack_require__(8926);
/* harmony import */ var _shared_middleware_rateLimit_js__WEBPACK_IMPORTED_MODULE_4__ = __webpack_require__(9420);
var __webpack_async_dependencies__ = __webpack_handle_async_dependencies__([_controllers_auth_controller_js__WEBPACK_IMPORTED_MODULE_1__]);
var __webpack_async_dependencies_result__ = (__webpack_async_dependencies__.then ? (await __webpack_async_dependencies__)() : __webpack_async_dependencies__);
_controllers_auth_controller_js__WEBPACK_IMPORTED_MODULE_1__ = __webpack_async_dependencies_result__[0];





const authRouter = (0,express__WEBPACK_IMPORTED_MODULE_0__.Router)();
authRouter.post('/login', _shared_middleware_rateLimit_js__WEBPACK_IMPORTED_MODULE_4__/* .loginLimiter */ .G1, (0,_shared_middleware_validateSchema_js__WEBPACK_IMPORTED_MODULE_3__/* .validateSchema */ .i)(_validation_auth_schema_js__WEBPACK_IMPORTED_MODULE_2__/* .loginSchema */ .X), _controllers_auth_controller_js__WEBPACK_IMPORTED_MODULE_1__/* .authController */ .Z.login);
authRouter.post('/logout', _controllers_auth_controller_js__WEBPACK_IMPORTED_MODULE_1__/* .authController */ .Z.logout);
__webpack_async_result__();
} catch(e) { __webpack_async_result__(e); } });

/***/ },

/***/ 622
(__webpack_module__, __webpack_exports__, __webpack_require__) {

__webpack_require__.a(__webpack_module__, async (__webpack_handle_async_dependencies__, __webpack_async_result__) => { try {
/* harmony export */ __webpack_require__.d(__webpack_exports__, {
/* harmony export */   o: () => (/* binding */ empresasRouter)
/* harmony export */ });
/* harmony import */ var express__WEBPACK_IMPORTED_MODULE_0__ = __webpack_require__(2674);
/* harmony import */ var _controllers_empresas_controller_js__WEBPACK_IMPORTED_MODULE_1__ = __webpack_require__(4487);
/* harmony import */ var _shared_middleware_authMiddleware_js__WEBPACK_IMPORTED_MODULE_2__ = __webpack_require__(869);
/* harmony import */ var _shared_middleware_loadActiveUser_js__WEBPACK_IMPORTED_MODULE_3__ = __webpack_require__(4046);
/* harmony import */ var _shared_middleware_requirePermission_js__WEBPACK_IMPORTED_MODULE_4__ = __webpack_require__(5387);
var __webpack_async_dependencies__ = __webpack_handle_async_dependencies__([_controllers_empresas_controller_js__WEBPACK_IMPORTED_MODULE_1__, _shared_middleware_loadActiveUser_js__WEBPACK_IMPORTED_MODULE_3__, _shared_middleware_requirePermission_js__WEBPACK_IMPORTED_MODULE_4__]);
([_controllers_empresas_controller_js__WEBPACK_IMPORTED_MODULE_1__, _shared_middleware_loadActiveUser_js__WEBPACK_IMPORTED_MODULE_3__, _shared_middleware_requirePermission_js__WEBPACK_IMPORTED_MODULE_4__] = __webpack_async_dependencies__.then ? (await __webpack_async_dependencies__)() : __webpack_async_dependencies__);





const empresasRouter = (0,express__WEBPACK_IMPORTED_MODULE_0__.Router)();
empresasRouter.use(_shared_middleware_authMiddleware_js__WEBPACK_IMPORTED_MODULE_2__/* .authenticate */ .Q, _shared_middleware_loadActiveUser_js__WEBPACK_IMPORTED_MODULE_3__/* .loadActiveUser */ .o);
empresasRouter.get('/', (0,_shared_middleware_requirePermission_js__WEBPACK_IMPORTED_MODULE_4__/* .requirePermission */ .P)('usuarios:gestionar'), _controllers_empresas_controller_js__WEBPACK_IMPORTED_MODULE_1__/* .empresasController */ .J.list);
__webpack_async_result__();
} catch(e) { __webpack_async_result__(e); } });

/***/ },

/***/ 1866
(__webpack_module__, __webpack_exports__, __webpack_require__) {

__webpack_require__.a(__webpack_module__, async (__webpack_handle_async_dependencies__, __webpack_async_result__) => { try {
/* harmony export */ __webpack_require__.d(__webpack_exports__, {
/* harmony export */   N: () => (/* binding */ usuariosModuleRouter)
/* harmony export */ });
/* harmony import */ var express__WEBPACK_IMPORTED_MODULE_0__ = __webpack_require__(2674);
/* harmony import */ var _auth_routes_js__WEBPACK_IMPORTED_MODULE_1__ = __webpack_require__(392);
/* harmony import */ var _usuarios_routes_js__WEBPACK_IMPORTED_MODULE_2__ = __webpack_require__(7721);
var __webpack_async_dependencies__ = __webpack_handle_async_dependencies__([_auth_routes_js__WEBPACK_IMPORTED_MODULE_1__, _usuarios_routes_js__WEBPACK_IMPORTED_MODULE_2__]);
([_auth_routes_js__WEBPACK_IMPORTED_MODULE_1__, _usuarios_routes_js__WEBPACK_IMPORTED_MODULE_2__] = __webpack_async_dependencies__.then ? (await __webpack_async_dependencies__)() : __webpack_async_dependencies__);



const usuariosModuleRouter = (0,express__WEBPACK_IMPORTED_MODULE_0__.Router)();
usuariosModuleRouter.use('/', _auth_routes_js__WEBPACK_IMPORTED_MODULE_1__/* .authRouter */ .C);
usuariosModuleRouter.use('/', _usuarios_routes_js__WEBPACK_IMPORTED_MODULE_2__/* .usuariosRouter */ .T);
__webpack_async_result__();
} catch(e) { __webpack_async_result__(e); } });

/***/ },

/***/ 7721
(__webpack_module__, __webpack_exports__, __webpack_require__) {

__webpack_require__.a(__webpack_module__, async (__webpack_handle_async_dependencies__, __webpack_async_result__) => { try {
/* harmony export */ __webpack_require__.d(__webpack_exports__, {
/* harmony export */   T: () => (/* binding */ usuariosRouter)
/* harmony export */ });
/* harmony import */ var express__WEBPACK_IMPORTED_MODULE_0__ = __webpack_require__(2674);
/* harmony import */ var _controllers_usuarios_controller_js__WEBPACK_IMPORTED_MODULE_1__ = __webpack_require__(8060);
/* harmony import */ var _shared_middleware_authMiddleware_js__WEBPACK_IMPORTED_MODULE_2__ = __webpack_require__(869);
/* harmony import */ var _shared_middleware_loadActiveUser_js__WEBPACK_IMPORTED_MODULE_3__ = __webpack_require__(4046);
/* harmony import */ var _shared_middleware_requirePermission_js__WEBPACK_IMPORTED_MODULE_4__ = __webpack_require__(5387);
/* harmony import */ var _shared_middleware_validateSchema_js__WEBPACK_IMPORTED_MODULE_5__ = __webpack_require__(8926);
/* harmony import */ var _validation_usuario_schema_js__WEBPACK_IMPORTED_MODULE_6__ = __webpack_require__(3414);
var __webpack_async_dependencies__ = __webpack_handle_async_dependencies__([_controllers_usuarios_controller_js__WEBPACK_IMPORTED_MODULE_1__, _shared_middleware_loadActiveUser_js__WEBPACK_IMPORTED_MODULE_3__, _shared_middleware_requirePermission_js__WEBPACK_IMPORTED_MODULE_4__]);
([_controllers_usuarios_controller_js__WEBPACK_IMPORTED_MODULE_1__, _shared_middleware_loadActiveUser_js__WEBPACK_IMPORTED_MODULE_3__, _shared_middleware_requirePermission_js__WEBPACK_IMPORTED_MODULE_4__] = __webpack_async_dependencies__.then ? (await __webpack_async_dependencies__)() : __webpack_async_dependencies__);







const usuariosRouter = (0,express__WEBPACK_IMPORTED_MODULE_0__.Router)();
usuariosRouter.use(_shared_middleware_authMiddleware_js__WEBPACK_IMPORTED_MODULE_2__/* .authenticate */ .Q, _shared_middleware_loadActiveUser_js__WEBPACK_IMPORTED_MODULE_3__/* .loadActiveUser */ .o);
usuariosRouter.get('/me', _controllers_usuarios_controller_js__WEBPACK_IMPORTED_MODULE_1__/* .usuariosController */ .S.me);
usuariosRouter.get('/', (0,_shared_middleware_requirePermission_js__WEBPACK_IMPORTED_MODULE_4__/* .requirePermission */ .P)('usuarios:gestionar'), _controllers_usuarios_controller_js__WEBPACK_IMPORTED_MODULE_1__/* .usuariosController */ .S.list);
usuariosRouter.get('/:id', (0,_shared_middleware_requirePermission_js__WEBPACK_IMPORTED_MODULE_4__/* .requirePermission */ .P)('usuarios:gestionar'), _controllers_usuarios_controller_js__WEBPACK_IMPORTED_MODULE_1__/* .usuariosController */ .S.getOne);
usuariosRouter.post('/', (0,_shared_middleware_requirePermission_js__WEBPACK_IMPORTED_MODULE_4__/* .requirePermission */ .P)('usuarios:gestionar'), (0,_shared_middleware_validateSchema_js__WEBPACK_IMPORTED_MODULE_5__/* .validateSchema */ .i)(_validation_usuario_schema_js__WEBPACK_IMPORTED_MODULE_6__/* .createUsuarioSchema */ .Qf), _controllers_usuarios_controller_js__WEBPACK_IMPORTED_MODULE_1__/* .usuariosController */ .S.create);
usuariosRouter.patch('/:id', (0,_shared_middleware_requirePermission_js__WEBPACK_IMPORTED_MODULE_4__/* .requirePermission */ .P)('usuarios:gestionar'), (0,_shared_middleware_validateSchema_js__WEBPACK_IMPORTED_MODULE_5__/* .validateSchema */ .i)(_validation_usuario_schema_js__WEBPACK_IMPORTED_MODULE_6__/* .updateUsuarioSchema */ .ld), _controllers_usuarios_controller_js__WEBPACK_IMPORTED_MODULE_1__/* .usuariosController */ .S.update);
usuariosRouter.delete('/:id', (0,_shared_middleware_requirePermission_js__WEBPACK_IMPORTED_MODULE_4__/* .requirePermission */ .P)('usuarios:gestionar'), _controllers_usuarios_controller_js__WEBPACK_IMPORTED_MODULE_1__/* .usuariosController */ .S.remove);
usuariosRouter.put('/:id/password', (0,_shared_middleware_requirePermission_js__WEBPACK_IMPORTED_MODULE_4__/* .requirePermission */ .P)('usuarios:gestionar'), (0,_shared_middleware_validateSchema_js__WEBPACK_IMPORTED_MODULE_5__/* .validateSchema */ .i)(_validation_usuario_schema_js__WEBPACK_IMPORTED_MODULE_6__/* .resetPasswordSchema */ .oW), _controllers_usuarios_controller_js__WEBPACK_IMPORTED_MODULE_1__/* .usuariosController */ .S.resetPassword);
usuariosRouter.put('/:id/empresas', (0,_shared_middleware_requirePermission_js__WEBPACK_IMPORTED_MODULE_4__/* .requirePermission */ .P)('usuarios:gestionar'), (0,_shared_middleware_validateSchema_js__WEBPACK_IMPORTED_MODULE_5__/* .validateSchema */ .i)(_validation_usuario_schema_js__WEBPACK_IMPORTED_MODULE_6__/* .setUsuarioEmpresasSchema */ .g4), _controllers_usuarios_controller_js__WEBPACK_IMPORTED_MODULE_1__/* .usuariosController */ .S.setEmpresas);
__webpack_async_result__();
} catch(e) { __webpack_async_result__(e); } });

/***/ },

/***/ 4877
(__webpack_module__, __webpack_exports__, __webpack_require__) {

__webpack_require__.a(__webpack_module__, async (__webpack_handle_async_dependencies__, __webpack_async_result__) => { try {
/* harmony export */ __webpack_require__.d(__webpack_exports__, {
/* harmony export */   i: () => (/* binding */ login)
/* harmony export */ });
/* harmony import */ var bcryptjs__WEBPACK_IMPORTED_MODULE_0__ = __webpack_require__(3139);
/* harmony import */ var jose__WEBPACK_IMPORTED_MODULE_1__ = __webpack_require__(7689);
/* harmony import */ var _config_env_mjs__WEBPACK_IMPORTED_MODULE_2__ = __webpack_require__(8754);
/* harmony import */ var _models_usuarios_js__WEBPACK_IMPORTED_MODULE_3__ = __webpack_require__(516);
/* harmony import */ var _models_roles_js__WEBPACK_IMPORTED_MODULE_4__ = __webpack_require__(7044);
/* harmony import */ var _shared_utils_CustomError_js__WEBPACK_IMPORTED_MODULE_5__ = __webpack_require__(4835);
var __webpack_async_dependencies__ = __webpack_handle_async_dependencies__([_models_usuarios_js__WEBPACK_IMPORTED_MODULE_3__, _models_roles_js__WEBPACK_IMPORTED_MODULE_4__]);
([_models_usuarios_js__WEBPACK_IMPORTED_MODULE_3__, _models_roles_js__WEBPACK_IMPORTED_MODULE_4__] = __webpack_async_dependencies__.then ? (await __webpack_async_dependencies__)() : __webpack_async_dependencies__);






const DUMMY_PASSWORD_HASH = '$2a$10$nzDEYuxuO1wQsE8wecCFDujNmjJp/KsoHr8k9RQBPr7oGFkyBRsBy';
const jwtSecret = new TextEncoder().encode(_config_env_mjs__WEBPACK_IMPORTED_MODULE_2__/* .envs */ .D.SECRET_JWT_KEY);
async function login({
  user,
  password
}) {
  const usuario = await _models_usuarios_js__WEBPACK_IMPORTED_MODULE_3__/* .Usuario */ .P.findOne({
    where: {
      usuario: user
    },
    include: [{
      model: _models_roles_js__WEBPACK_IMPORTED_MODULE_4__/* .Rol */ .m,
      as: 'rol'
    }]
  });
  const invalid = new _shared_utils_CustomError_js__WEBPACK_IMPORTED_MODULE_5__/* .UnauthorizedError */ .D_('Credenciales inválidas');
  // Siempre compara (hash real o dummy) para no filtrar existencia por timing (M5)
  const hash = usuario?.password || DUMMY_PASSWORD_HASH;
  const validPassword = await bcryptjs__WEBPACK_IMPORTED_MODULE_0__["default"].compare(password, hash);
  if (!usuario || !usuario.activo || !usuario.rol?.activo || !validPassword) {
    throw invalid;
  }
  const token = await new jose__WEBPACK_IMPORTED_MODULE_1__.SignJWT({
    id: usuario.id,
    usuario: usuario.usuario,
    rol: usuario.rol.nombre,
    rol_id: usuario.rol_id
  }).setProtectedHeader({
    alg: 'HS256'
  }).setIssuedAt().setExpirationTime('8h').sign(jwtSecret);
  return {
    token,
    usuario,
    rolNombre: usuario.rol.nombre
  };
}
__webpack_async_result__();
} catch(e) { __webpack_async_result__(e); } });

/***/ },

/***/ 5183
(__webpack_module__, __webpack_exports__, __webpack_require__) {

__webpack_require__.a(__webpack_module__, async (__webpack_handle_async_dependencies__, __webpack_async_result__) => { try {
/* harmony export */ __webpack_require__.d(__webpack_exports__, {
/* harmony export */   J: () => (/* binding */ setUsuarioEmpresas),
/* harmony export */   PN: () => (/* binding */ replaceUsuarioEmpresas),
/* harmony export */   kb: () => (/* binding */ listEmpresasActivas)
/* harmony export */ });
/* harmony import */ var _db_db_js__WEBPACK_IMPORTED_MODULE_0__ = __webpack_require__(9815);
/* harmony import */ var _models_empresas_js__WEBPACK_IMPORTED_MODULE_1__ = __webpack_require__(2625);
/* harmony import */ var _models_usuarios_js__WEBPACK_IMPORTED_MODULE_2__ = __webpack_require__(516);
/* harmony import */ var _models_usuario_empresas_js__WEBPACK_IMPORTED_MODULE_3__ = __webpack_require__(9496);
/* harmony import */ var _shared_utils_CustomError_js__WEBPACK_IMPORTED_MODULE_4__ = __webpack_require__(4835);
var __webpack_async_dependencies__ = __webpack_handle_async_dependencies__([_db_db_js__WEBPACK_IMPORTED_MODULE_0__, _models_empresas_js__WEBPACK_IMPORTED_MODULE_1__, _models_usuarios_js__WEBPACK_IMPORTED_MODULE_2__, _models_usuario_empresas_js__WEBPACK_IMPORTED_MODULE_3__]);
([_db_db_js__WEBPACK_IMPORTED_MODULE_0__, _models_empresas_js__WEBPACK_IMPORTED_MODULE_1__, _models_usuarios_js__WEBPACK_IMPORTED_MODULE_2__, _models_usuario_empresas_js__WEBPACK_IMPORTED_MODULE_3__] = __webpack_async_dependencies__.then ? (await __webpack_async_dependencies__)() : __webpack_async_dependencies__);





async function listEmpresasActivas() {
  return _models_empresas_js__WEBPACK_IMPORTED_MODULE_1__.Empresa.findAll({
    where: {
      activo: true
    },
    order: [['nombre', 'ASC']]
  });
}
async function replaceUsuarioEmpresas(usuarioId, empresaIds, transaction) {
  const uniqueIds = [...new Set(empresaIds.map(id => Number(id)))];
  const empresas = uniqueIds.length ? await _models_empresas_js__WEBPACK_IMPORTED_MODULE_1__.Empresa.findAll({
    where: {
      id: uniqueIds
    },
    transaction
  }) : [];
  if (empresas.length !== uniqueIds.length) {
    throw new _shared_utils_CustomError_js__WEBPACK_IMPORTED_MODULE_4__/* .ValidationError */ .yI('Una o más empresas no existen');
  }
  await _models_usuario_empresas_js__WEBPACK_IMPORTED_MODULE_3__/* .UsuarioEmpresa */ .Q.destroy({
    where: {
      usuario_id: usuarioId
    },
    transaction
  });
  if (empresas.length) {
    await _models_usuario_empresas_js__WEBPACK_IMPORTED_MODULE_3__/* .UsuarioEmpresa */ .Q.bulkCreate(empresas.map(empresa => ({
      usuario_id: usuarioId,
      empresa_id: empresa.id
    })), {
      transaction
    });
  }
  return empresas;
}
async function setUsuarioEmpresas(usuarioId, empresaIds) {
  const usuario = await _models_usuarios_js__WEBPACK_IMPORTED_MODULE_2__/* .Usuario */ .P.findByPk(usuarioId);
  if (!usuario) {
    throw new _shared_utils_CustomError_js__WEBPACK_IMPORTED_MODULE_4__/* .NotFoundError */ .m_('Usuario no encontrado', {
      id: usuarioId
    });
  }
  return _db_db_js__WEBPACK_IMPORTED_MODULE_0__/* ["default"] */ .A.transaction(transaction => replaceUsuarioEmpresas(usuarioId, empresaIds, transaction));
}
__webpack_async_result__();
} catch(e) { __webpack_async_result__(e); } });

/***/ },

/***/ 8226
(__webpack_module__, __webpack_exports__, __webpack_require__) {

__webpack_require__.a(__webpack_module__, async (__webpack_handle_async_dependencies__, __webpack_async_result__) => { try {
/* harmony export */ __webpack_require__.d(__webpack_exports__, {
/* harmony export */   Fm: () => (/* binding */ getPermisosDeRol),
/* harmony export */   Tf: () => (/* binding */ getUsuario),
/* harmony export */   Ux: () => (/* binding */ listUsuarios),
/* harmony export */   g5: () => (/* binding */ updateUsuario),
/* harmony export */   hu: () => (/* binding */ deactivateUsuario),
/* harmony export */   j6: () => (/* binding */ createUsuario),
/* harmony export */   xw: () => (/* binding */ resetPassword)
/* harmony export */ });
/* harmony import */ var sequelize__WEBPACK_IMPORTED_MODULE_0__ = __webpack_require__(8265);
/* harmony import */ var _db_db_js__WEBPACK_IMPORTED_MODULE_1__ = __webpack_require__(9815);
/* harmony import */ var _models_roles_js__WEBPACK_IMPORTED_MODULE_2__ = __webpack_require__(7044);
/* harmony import */ var _models_usuarios_js__WEBPACK_IMPORTED_MODULE_3__ = __webpack_require__(516);
/* harmony import */ var _models_empresas_js__WEBPACK_IMPORTED_MODULE_4__ = __webpack_require__(2625);
/* harmony import */ var _models_permisos_js__WEBPACK_IMPORTED_MODULE_5__ = __webpack_require__(8309);
/* harmony import */ var _empresas_service_js__WEBPACK_IMPORTED_MODULE_6__ = __webpack_require__(5183);
/* harmony import */ var _shared_utils_listQuery_js__WEBPACK_IMPORTED_MODULE_7__ = __webpack_require__(3632);
/* harmony import */ var _shared_utils_toConflict_js__WEBPACK_IMPORTED_MODULE_8__ = __webpack_require__(997);
/* harmony import */ var _shared_utils_CustomError_js__WEBPACK_IMPORTED_MODULE_9__ = __webpack_require__(4835);
var __webpack_async_dependencies__ = __webpack_handle_async_dependencies__([_db_db_js__WEBPACK_IMPORTED_MODULE_1__, _models_roles_js__WEBPACK_IMPORTED_MODULE_2__, _models_usuarios_js__WEBPACK_IMPORTED_MODULE_3__, _models_empresas_js__WEBPACK_IMPORTED_MODULE_4__, _models_permisos_js__WEBPACK_IMPORTED_MODULE_5__, _empresas_service_js__WEBPACK_IMPORTED_MODULE_6__]);
([_db_db_js__WEBPACK_IMPORTED_MODULE_1__, _models_roles_js__WEBPACK_IMPORTED_MODULE_2__, _models_usuarios_js__WEBPACK_IMPORTED_MODULE_3__, _models_empresas_js__WEBPACK_IMPORTED_MODULE_4__, _models_permisos_js__WEBPACK_IMPORTED_MODULE_5__, _empresas_service_js__WEBPACK_IMPORTED_MODULE_6__] = __webpack_async_dependencies__.then ? (await __webpack_async_dependencies__)() : __webpack_async_dependencies__);










const usuarioInclude = [{
  model: _models_roles_js__WEBPACK_IMPORTED_MODULE_2__/* .Rol */ .m,
  as: 'rol'
}, {
  model: _models_empresas_js__WEBPACK_IMPORTED_MODULE_4__.Empresa,
  as: 'empresas',
  through: {
    attributes: []
  }
}];
async function listUsuarios(query = {}) {
  const {
    page,
    limit,
    offset,
    where,
    order
  } = (0,_shared_utils_listQuery_js__WEBPACK_IMPORTED_MODULE_7__/* .parseListQuery */ .A)(query, {
    allowedFilters: ['activo', 'rol_id'],
    allowedSorts: ['id', 'nombre_completo', 'usuario', 'created_at'],
    defaultSort: [['id', 'DESC']]
  });
  if (where.activo !== undefined) {
    where.activo = where.activo === true || ['true', '1'].includes(String(where.activo));
  }
  if (where.rol_id !== undefined) {
    const rolId = Number(where.rol_id);
    if (!Number.isInteger(rolId)) {
      throw new _shared_utils_CustomError_js__WEBPACK_IMPORTED_MODULE_9__/* .ValidationError */ .yI('Filtro rol_id inválido');
    }
    where.rol_id = rolId;
  }
  if (query.search) {
    const term = `%${query.search}%`;
    where[sequelize__WEBPACK_IMPORTED_MODULE_0__.Op.or] = [{
      nombre_completo: {
        [sequelize__WEBPACK_IMPORTED_MODULE_0__.Op.like]: term
      }
    }, {
      usuario: {
        [sequelize__WEBPACK_IMPORTED_MODULE_0__.Op.like]: term
      }
    }, {
      correo: {
        [sequelize__WEBPACK_IMPORTED_MODULE_0__.Op.like]: term
      }
    }];
  }
  const {
    rows,
    count
  } = await _models_usuarios_js__WEBPACK_IMPORTED_MODULE_3__/* .Usuario */ .P.findAndCountAll({
    where,
    order,
    limit,
    offset,
    include: usuarioInclude
  });
  return {
    rows,
    count,
    page,
    limit
  };
}
async function getPermisosDeRol(rolId) {
  if (!rolId) return [];
  const rol = await _models_roles_js__WEBPACK_IMPORTED_MODULE_2__/* .Rol */ .m.findByPk(rolId, {
    include: [{
      model: _models_permisos_js__WEBPACK_IMPORTED_MODULE_5__/* .Permiso */ .w,
      as: 'permisos',
      through: {
        attributes: []
      }
    }]
  });
  return rol?.permisos?.map(permiso => permiso.nombre) ?? [];
}
async function getUsuario(id, transaction) {
  const usuario = await _models_usuarios_js__WEBPACK_IMPORTED_MODULE_3__/* .Usuario */ .P.findByPk(id, {
    include: usuarioInclude,
    transaction
  });
  if (!usuario) {
    throw new _shared_utils_CustomError_js__WEBPACK_IMPORTED_MODULE_9__/* .NotFoundError */ .m_('Usuario no encontrado', {
      id
    });
  }
  return usuario;
}
async function assertUsuarioDisponible({
  usuario,
  correo
}, excludeId = null) {
  const whereUsuario = {
    usuario
  };
  if (excludeId != null) whereUsuario.id = {
    [sequelize__WEBPACK_IMPORTED_MODULE_0__.Op.ne]: excludeId
  };
  if (await _models_usuarios_js__WEBPACK_IMPORTED_MODULE_3__/* .Usuario */ .P.findOne({
    where: whereUsuario
  })) {
    throw new _shared_utils_CustomError_js__WEBPACK_IMPORTED_MODULE_9__/* .ConflictError */ .fK(`El usuario ${usuario} ya existe`);
  }
  if (correo) {
    const whereCorreo = {
      correo
    };
    if (excludeId != null) whereCorreo.id = {
      [sequelize__WEBPACK_IMPORTED_MODULE_0__.Op.ne]: excludeId
    };
    if (await _models_usuarios_js__WEBPACK_IMPORTED_MODULE_3__/* .Usuario */ .P.findOne({
      where: whereCorreo
    })) {
      throw new _shared_utils_CustomError_js__WEBPACK_IMPORTED_MODULE_9__/* .ConflictError */ .fK(`El correo ${correo} ya está registrado`);
    }
  }
}
async function createUsuario(data) {
  const rol = await _models_roles_js__WEBPACK_IMPORTED_MODULE_2__/* .Rol */ .m.findByPk(data.rol_id);
  if (!rol || !rol.activo) {
    throw new _shared_utils_CustomError_js__WEBPACK_IMPORTED_MODULE_9__/* .ValidationError */ .yI('El rol seleccionado no existe o está inactivo');
  }
  await assertUsuarioDisponible({
    usuario: data.usuario,
    correo: data.correo
  });
  const {
    empresa_ids,
    ...usuarioData
  } = data;
  try {
    if (empresa_ids) {
      return _db_db_js__WEBPACK_IMPORTED_MODULE_1__/* ["default"] */ .A.transaction(async transaction => {
        const usuario = await _models_usuarios_js__WEBPACK_IMPORTED_MODULE_3__/* .Usuario */ .P.create(usuarioData, {
          transaction
        });
        await (0,_empresas_service_js__WEBPACK_IMPORTED_MODULE_6__/* .replaceUsuarioEmpresas */ .PN)(usuario.id, empresa_ids, transaction);
        return getUsuario(usuario.id, transaction);
      });
    }
    const usuario = await _models_usuarios_js__WEBPACK_IMPORTED_MODULE_3__/* .Usuario */ .P.create(usuarioData);
    return getUsuario(usuario.id);
  } catch (error) {
    throw (0,_shared_utils_toConflict_js__WEBPACK_IMPORTED_MODULE_8__/* .toConflict */ .w)(error, 'El usuario o correo ya existe');
  }
}
async function updateUsuario(id, data, currentUserId) {
  const usuario = await _models_usuarios_js__WEBPACK_IMPORTED_MODULE_3__/* .Usuario */ .P.findByPk(id);
  if (!usuario) {
    throw new _shared_utils_CustomError_js__WEBPACK_IMPORTED_MODULE_9__/* .NotFoundError */ .m_('Usuario no encontrado', {
      id
    });
  }
  const isSelf = currentUserId !== undefined && Number(id) === Number(currentUserId);
  if (isSelf) {
    if (data.activo === false) {
      throw new _shared_utils_CustomError_js__WEBPACK_IMPORTED_MODULE_9__/* .ConflictError */ .fK('No puedes desactivar tu propio usuario');
    }
    if (data.rol_id !== undefined && Number(data.rol_id) !== usuario.rol_id) {
      throw new _shared_utils_CustomError_js__WEBPACK_IMPORTED_MODULE_9__/* .ValidationError */ .yI('No puedes cambiar tu propio rol');
    }
    if (data.empresa_ids !== undefined) {
      throw new _shared_utils_CustomError_js__WEBPACK_IMPORTED_MODULE_9__/* .ValidationError */ .yI('No puedes cambiar tus propias empresas');
    }
  }
  if (data.rol_id !== undefined && Number(data.rol_id) !== usuario.rol_id) {
    const rol = await _models_roles_js__WEBPACK_IMPORTED_MODULE_2__/* .Rol */ .m.findByPk(data.rol_id);
    if (!rol || !rol.activo) {
      throw new _shared_utils_CustomError_js__WEBPACK_IMPORTED_MODULE_9__/* .ValidationError */ .yI('El rol seleccionado no existe o está inactivo');
    }
  }
  if (data.usuario !== undefined || data.correo !== undefined) {
    await assertUsuarioDisponible({
      usuario: data.usuario ?? usuario.usuario,
      correo: data.correo ?? usuario.correo
    }, usuario.id);
  }
  const {
    password,
    empresa_ids,
    ...fields
  } = data;
  Object.assign(usuario, fields);
  if (password) {
    usuario.password = password;
  }
  usuario.updated_at = new Date();
  try {
    if (empresa_ids) {
      return _db_db_js__WEBPACK_IMPORTED_MODULE_1__/* ["default"] */ .A.transaction(async transaction => {
        await usuario.save({
          transaction
        });
        await (0,_empresas_service_js__WEBPACK_IMPORTED_MODULE_6__/* .replaceUsuarioEmpresas */ .PN)(usuario.id, empresa_ids, transaction);
        return getUsuario(usuario.id, transaction);
      });
    }
    await usuario.save();
    return getUsuario(usuario.id);
  } catch (error) {
    throw (0,_shared_utils_toConflict_js__WEBPACK_IMPORTED_MODULE_8__/* .toConflict */ .w)(error, 'El usuario o correo ya existe');
  }
}

// Restablecimiento por administrador: el hook beforeUpdate hashea la nueva contraseña.
// Reactiva la cuenta: si estaba desactivada, el reset es la vía de recuperación.
async function resetPassword(id, newPassword) {
  const usuario = await _models_usuarios_js__WEBPACK_IMPORTED_MODULE_3__/* .Usuario */ .P.findByPk(id);
  if (!usuario) throw new _shared_utils_CustomError_js__WEBPACK_IMPORTED_MODULE_9__/* .NotFoundError */ .m_('Usuario no encontrado', {
    id
  });
  usuario.password = newPassword;
  usuario.activo = true;
  usuario.updated_at = new Date();
  await usuario.save();
  return getUsuario(id);
}
async function deactivateUsuario(id, currentUserId) {
  if (Number(id) === Number(currentUserId)) {
    throw new _shared_utils_CustomError_js__WEBPACK_IMPORTED_MODULE_9__/* .ConflictError */ .fK('No puedes desactivar tu propio usuario');
  }
  const usuario = await _models_usuarios_js__WEBPACK_IMPORTED_MODULE_3__/* .Usuario */ .P.findByPk(id);
  if (!usuario) {
    throw new _shared_utils_CustomError_js__WEBPACK_IMPORTED_MODULE_9__/* .NotFoundError */ .m_('Usuario no encontrado', {
      id
    });
  }
  usuario.activo = false;
  usuario.updated_at = new Date();
  await usuario.save();
  return usuario;
}
__webpack_async_result__();
} catch(e) { __webpack_async_result__(e); } });

/***/ },

/***/ 4778
(__unused_webpack___webpack_module__, __webpack_exports__, __webpack_require__) {

/* harmony export */ __webpack_require__.d(__webpack_exports__, {
/* harmony export */   u: () => (/* binding */ safeUsuario)
/* harmony export */ });
function safeUsuario(usuario) {
  if (!usuario) return null;
  const data = typeof usuario.get === 'function' ? usuario.get({
    plain: true
  }) : {
    ...usuario
  };
  const {
    password: _password,
    ...safe
  } = data;
  if (safe.rol) {
    safe.rol = {
      id: safe.rol.id,
      nombre: safe.rol.nombre
    };
  }
  if (Array.isArray(safe.empresas)) {
    safe.empresas = safe.empresas.map(empresa => ({
      id: empresa.id,
      nombre: empresa.nombre
    }));
  }
  return safe;
}

/***/ },

/***/ 1280
(__unused_webpack___webpack_module__, __webpack_exports__, __webpack_require__) {

/* harmony export */ __webpack_require__.d(__webpack_exports__, {
/* harmony export */   X: () => (/* binding */ loginSchema)
/* harmony export */ });
/* harmony import */ var zod__WEBPACK_IMPORTED_MODULE_0__ = __webpack_require__(2971);

const loginSchema = zod__WEBPACK_IMPORTED_MODULE_0__.z.object({
  user: zod__WEBPACK_IMPORTED_MODULE_0__.z.string().trim().min(1).max(50),
  password: zod__WEBPACK_IMPORTED_MODULE_0__.z.string().min(8).max(72)
});

/***/ },

/***/ 2457
(__unused_webpack___webpack_module__, __webpack_exports__, __webpack_require__) {

/* harmony export */ __webpack_require__.d(__webpack_exports__, {
/* harmony export */   CB: () => (/* binding */ idsSchema),
/* harmony export */   P$: () => (/* binding */ requireAtLeastOneKey),
/* harmony export */   fY: () => (/* binding */ idSchema)
/* harmony export */ });
/* harmony import */ var zod__WEBPACK_IMPORTED_MODULE_0__ = __webpack_require__(2971);

const idSchema = zod__WEBPACK_IMPORTED_MODULE_0__.z.number().int().positive();
const idsSchema = zod__WEBPACK_IMPORTED_MODULE_0__.z.array(idSchema);
function requireAtLeastOneKey(data) {
  return Object.keys(data).length > 0;
}

/***/ },

/***/ 3414
(__unused_webpack___webpack_module__, __webpack_exports__, __webpack_require__) {

/* harmony export */ __webpack_require__.d(__webpack_exports__, {
/* harmony export */   Qf: () => (/* binding */ createUsuarioSchema),
/* harmony export */   g4: () => (/* binding */ setUsuarioEmpresasSchema),
/* harmony export */   ld: () => (/* binding */ updateUsuarioSchema),
/* harmony export */   oW: () => (/* binding */ resetPasswordSchema)
/* harmony export */ });
/* harmony import */ var zod__WEBPACK_IMPORTED_MODULE_0__ = __webpack_require__(2971);
/* harmony import */ var _common_schema_js__WEBPACK_IMPORTED_MODULE_1__ = __webpack_require__(2457);


const correoSchema = zod__WEBPACK_IMPORTED_MODULE_0__.z.string().trim().max(150).refine(value => value === '' || zod__WEBPACK_IMPORTED_MODULE_0__.z.string().email().safeParse(value).success, {
  message: 'Correo inválido'
}).nullable().optional().transform(value => value === '' ? null : value);
const createUsuarioSchema = zod__WEBPACK_IMPORTED_MODULE_0__.z.object({
  nombre_completo: zod__WEBPACK_IMPORTED_MODULE_0__.z.string().trim().min(3).max(150),
  correo: correoSchema,
  departamento: zod__WEBPACK_IMPORTED_MODULE_0__.z.string().trim().max(100).optional(),
  rol_id: _common_schema_js__WEBPACK_IMPORTED_MODULE_1__/* .idSchema */ .fY,
  usuario: zod__WEBPACK_IMPORTED_MODULE_0__.z.string().trim().min(3).max(50).regex(/^[a-zA-Z0-9._-]+$/),
  password: zod__WEBPACK_IMPORTED_MODULE_0__.z.string().min(8).max(72),
  activo: zod__WEBPACK_IMPORTED_MODULE_0__.z.boolean().optional(),
  empresa_ids: _common_schema_js__WEBPACK_IMPORTED_MODULE_1__/* .idsSchema */ .CB.optional()
});
const updateUsuarioSchema = createUsuarioSchema.partial().refine(_common_schema_js__WEBPACK_IMPORTED_MODULE_1__/* .requireAtLeastOneKey */ .P$, {
  message: 'Debe enviar al menos un campo'
});
const resetPasswordSchema = zod__WEBPACK_IMPORTED_MODULE_0__.z.object({
  password: zod__WEBPACK_IMPORTED_MODULE_0__.z.string().min(8).max(72)
});
const setUsuarioEmpresasSchema = zod__WEBPACK_IMPORTED_MODULE_0__.z.object({
  empresa_ids: _common_schema_js__WEBPACK_IMPORTED_MODULE_1__/* .idsSchema */ .CB
});

/***/ },

/***/ 2936
(__webpack_module__, __webpack_exports__, __webpack_require__) {

__webpack_require__.a(__webpack_module__, async (__webpack_handle_async_dependencies__, __webpack_async_result__) => { try {
/* harmony export */ __webpack_require__.d(__webpack_exports__, {
/* harmony export */   U: () => (/* binding */ startServer)
/* harmony export */ });
/* harmony import */ var express__WEBPACK_IMPORTED_MODULE_0__ = __webpack_require__(2674);
/* harmony import */ var compression__WEBPACK_IMPORTED_MODULE_1__ = __webpack_require__(876);
/* harmony import */ var helmet__WEBPACK_IMPORTED_MODULE_2__ = __webpack_require__(7979);
/* harmony import */ var cookie_parser__WEBPACK_IMPORTED_MODULE_3__ = __webpack_require__(3328);
/* harmony import */ var morgan__WEBPACK_IMPORTED_MODULE_4__ = __webpack_require__(8566);
/* harmony import */ var crypto__WEBPACK_IMPORTED_MODULE_5__ = __webpack_require__(7823);
/* harmony import */ var swagger_ui_express__WEBPACK_IMPORTED_MODULE_6__ = __webpack_require__(3158);
/* harmony import */ var _shared_utils_swagger_js__WEBPACK_IMPORTED_MODULE_7__ = __webpack_require__(4311);
/* harmony import */ var _shared_utils_logger_js__WEBPACK_IMPORTED_MODULE_8__ = __webpack_require__(3176);
/* harmony import */ var _config_paths_js__WEBPACK_IMPORTED_MODULE_9__ = __webpack_require__(1566);
/* harmony import */ var _shared_middleware_cors_js__WEBPACK_IMPORTED_MODULE_10__ = __webpack_require__(4747);
/* harmony import */ var _shared_middleware_validateJsonMiddleware_js__WEBPACK_IMPORTED_MODULE_11__ = __webpack_require__(2051);
/* harmony import */ var _shared_middleware_error500Middleware_js__WEBPACK_IMPORTED_MODULE_12__ = __webpack_require__(1734);
/* harmony import */ var _shared_middleware_correlationMiddleware_js__WEBPACK_IMPORTED_MODULE_13__ = __webpack_require__(6807);
/* harmony import */ var _shared_middleware_requestContextMiddleware_js__WEBPACK_IMPORTED_MODULE_14__ = __webpack_require__(1339);
/* harmony import */ var express_fileupload__WEBPACK_IMPORTED_MODULE_15__ = __webpack_require__(1762);
/* harmony import */ var _shared_middleware_hsts_js__WEBPACK_IMPORTED_MODULE_16__ = __webpack_require__(2575);
/* harmony import */ var _shared_middleware_csrf_js__WEBPACK_IMPORTED_MODULE_17__ = __webpack_require__(9173);
/* harmony import */ var _shared_middleware_rateLimit_js__WEBPACK_IMPORTED_MODULE_18__ = __webpack_require__(9420);
/* harmony import */ var _viewRoutes_js__WEBPACK_IMPORTED_MODULE_19__ = __webpack_require__(9001);
/* harmony import */ var _modules_users_routes_index_js__WEBPACK_IMPORTED_MODULE_20__ = __webpack_require__(1866);
/* harmony import */ var _modules_users_routes_empresas_routes_js__WEBPACK_IMPORTED_MODULE_21__ = __webpack_require__(622);
/* harmony import */ var _modules_roles_routes_roles_routes_js__WEBPACK_IMPORTED_MODULE_22__ = __webpack_require__(5566);
/* harmony import */ var _modules_roles_routes_permisos_routes_js__WEBPACK_IMPORTED_MODULE_23__ = __webpack_require__(2165);
/* harmony import */ var _modules_catalogs_routes_monedas_routes_js__WEBPACK_IMPORTED_MODULE_24__ = __webpack_require__(7519);
/* harmony import */ var _modules_catalogs_routes_unidades_routes_js__WEBPACK_IMPORTED_MODULE_25__ = __webpack_require__(5793);
/* harmony import */ var _modules_catalogs_routes_condiciones_routes_js__WEBPACK_IMPORTED_MODULE_26__ = __webpack_require__(7628);
/* harmony import */ var _modules_catalogs_routes_temporadas_routes_js__WEBPACK_IMPORTED_MODULE_27__ = __webpack_require__(146);
/* harmony import */ var _modules_catalogs_routes_productos_routes_js__WEBPACK_IMPORTED_MODULE_28__ = __webpack_require__(5373);
/* harmony import */ var _modules_catalogs_routes_servicios_routes_js__WEBPACK_IMPORTED_MODULE_29__ = __webpack_require__(4865);
/* harmony import */ var _modules_catalogs_routes_almacenes_routes_js__WEBPACK_IMPORTED_MODULE_30__ = __webpack_require__(2391);
/* harmony import */ var _modules_catalogs_routes_centros_routes_js__WEBPACK_IMPORTED_MODULE_31__ = __webpack_require__(7652);
/* harmony import */ var _modules_catalogs_routes_proveedores_routes_js__WEBPACK_IMPORTED_MODULE_32__ = __webpack_require__(8360);
/* harmony import */ var _modules_catalogs_routes_precios_routes_js__WEBPACK_IMPORTED_MODULE_33__ = __webpack_require__(4323);
/* harmony import */ var _modules_compras_routes_solicitudes_routes_js__WEBPACK_IMPORTED_MODULE_34__ = __webpack_require__(1521);
/* harmony import */ var _modules_compras_routes_cotizaciones_routes_js__WEBPACK_IMPORTED_MODULE_35__ = __webpack_require__(8352);
/* harmony import */ var _modules_compras_routes_presupuestos_routes_js__WEBPACK_IMPORTED_MODULE_36__ = __webpack_require__(7835);
/* harmony import */ var _modules_compras_routes_ordenes_routes_js__WEBPACK_IMPORTED_MODULE_37__ = __webpack_require__(1615);
/* harmony import */ var _modules_compras_routes_recepciones_routes_js__WEBPACK_IMPORTED_MODULE_38__ = __webpack_require__(7085);
/* harmony import */ var _modules_compras_routes_facturas_routes_js__WEBPACK_IMPORTED_MODULE_39__ = __webpack_require__(4612);
/* harmony import */ var _modules_compras_routes_pagos_routes_js__WEBPACK_IMPORTED_MODULE_40__ = __webpack_require__(3250);
/* harmony import */ var _modules_inventario_routes_inventario_routes_js__WEBPACK_IMPORTED_MODULE_41__ = __webpack_require__(3376);
/* harmony import */ var _modules_inventario_routes_solicitudes_inventario_routes_js__WEBPACK_IMPORTED_MODULE_42__ = __webpack_require__(9123);
/* harmony import */ var _modules_catalogs_routes_empresas_opciones_routes_js__WEBPACK_IMPORTED_MODULE_43__ = __webpack_require__(6890);
/* harmony import */ var _config_modelAssociations_js__WEBPACK_IMPORTED_MODULE_44__ = __webpack_require__(7364);
/* harmony import */ var _db_db_js__WEBPACK_IMPORTED_MODULE_45__ = __webpack_require__(9815);
var __webpack_async_dependencies__ = __webpack_handle_async_dependencies__([_viewRoutes_js__WEBPACK_IMPORTED_MODULE_19__, _modules_users_routes_index_js__WEBPACK_IMPORTED_MODULE_20__, _modules_users_routes_empresas_routes_js__WEBPACK_IMPORTED_MODULE_21__, _modules_roles_routes_roles_routes_js__WEBPACK_IMPORTED_MODULE_22__, _modules_roles_routes_permisos_routes_js__WEBPACK_IMPORTED_MODULE_23__, _modules_catalogs_routes_monedas_routes_js__WEBPACK_IMPORTED_MODULE_24__, _modules_catalogs_routes_unidades_routes_js__WEBPACK_IMPORTED_MODULE_25__, _modules_catalogs_routes_condiciones_routes_js__WEBPACK_IMPORTED_MODULE_26__, _modules_catalogs_routes_temporadas_routes_js__WEBPACK_IMPORTED_MODULE_27__, _modules_catalogs_routes_productos_routes_js__WEBPACK_IMPORTED_MODULE_28__, _modules_catalogs_routes_servicios_routes_js__WEBPACK_IMPORTED_MODULE_29__, _modules_catalogs_routes_almacenes_routes_js__WEBPACK_IMPORTED_MODULE_30__, _modules_catalogs_routes_centros_routes_js__WEBPACK_IMPORTED_MODULE_31__, _modules_catalogs_routes_proveedores_routes_js__WEBPACK_IMPORTED_MODULE_32__, _modules_catalogs_routes_precios_routes_js__WEBPACK_IMPORTED_MODULE_33__, _modules_compras_routes_solicitudes_routes_js__WEBPACK_IMPORTED_MODULE_34__, _modules_compras_routes_cotizaciones_routes_js__WEBPACK_IMPORTED_MODULE_35__, _modules_compras_routes_presupuestos_routes_js__WEBPACK_IMPORTED_MODULE_36__, _modules_compras_routes_ordenes_routes_js__WEBPACK_IMPORTED_MODULE_37__, _modules_compras_routes_recepciones_routes_js__WEBPACK_IMPORTED_MODULE_38__, _modules_compras_routes_facturas_routes_js__WEBPACK_IMPORTED_MODULE_39__, _modules_compras_routes_pagos_routes_js__WEBPACK_IMPORTED_MODULE_40__, _modules_inventario_routes_inventario_routes_js__WEBPACK_IMPORTED_MODULE_41__, _modules_inventario_routes_solicitudes_inventario_routes_js__WEBPACK_IMPORTED_MODULE_42__, _modules_catalogs_routes_empresas_opciones_routes_js__WEBPACK_IMPORTED_MODULE_43__, _config_modelAssociations_js__WEBPACK_IMPORTED_MODULE_44__, _db_db_js__WEBPACK_IMPORTED_MODULE_45__]);
([_viewRoutes_js__WEBPACK_IMPORTED_MODULE_19__, _modules_users_routes_index_js__WEBPACK_IMPORTED_MODULE_20__, _modules_users_routes_empresas_routes_js__WEBPACK_IMPORTED_MODULE_21__, _modules_roles_routes_roles_routes_js__WEBPACK_IMPORTED_MODULE_22__, _modules_roles_routes_permisos_routes_js__WEBPACK_IMPORTED_MODULE_23__, _modules_catalogs_routes_monedas_routes_js__WEBPACK_IMPORTED_MODULE_24__, _modules_catalogs_routes_unidades_routes_js__WEBPACK_IMPORTED_MODULE_25__, _modules_catalogs_routes_condiciones_routes_js__WEBPACK_IMPORTED_MODULE_26__, _modules_catalogs_routes_temporadas_routes_js__WEBPACK_IMPORTED_MODULE_27__, _modules_catalogs_routes_productos_routes_js__WEBPACK_IMPORTED_MODULE_28__, _modules_catalogs_routes_servicios_routes_js__WEBPACK_IMPORTED_MODULE_29__, _modules_catalogs_routes_almacenes_routes_js__WEBPACK_IMPORTED_MODULE_30__, _modules_catalogs_routes_centros_routes_js__WEBPACK_IMPORTED_MODULE_31__, _modules_catalogs_routes_proveedores_routes_js__WEBPACK_IMPORTED_MODULE_32__, _modules_catalogs_routes_precios_routes_js__WEBPACK_IMPORTED_MODULE_33__, _modules_compras_routes_solicitudes_routes_js__WEBPACK_IMPORTED_MODULE_34__, _modules_compras_routes_cotizaciones_routes_js__WEBPACK_IMPORTED_MODULE_35__, _modules_compras_routes_presupuestos_routes_js__WEBPACK_IMPORTED_MODULE_36__, _modules_compras_routes_ordenes_routes_js__WEBPACK_IMPORTED_MODULE_37__, _modules_compras_routes_recepciones_routes_js__WEBPACK_IMPORTED_MODULE_38__, _modules_compras_routes_facturas_routes_js__WEBPACK_IMPORTED_MODULE_39__, _modules_compras_routes_pagos_routes_js__WEBPACK_IMPORTED_MODULE_40__, _modules_inventario_routes_inventario_routes_js__WEBPACK_IMPORTED_MODULE_41__, _modules_inventario_routes_solicitudes_inventario_routes_js__WEBPACK_IMPORTED_MODULE_42__, _modules_catalogs_routes_empresas_opciones_routes_js__WEBPACK_IMPORTED_MODULE_43__, _config_modelAssociations_js__WEBPACK_IMPORTED_MODULE_44__, _db_db_js__WEBPACK_IMPORTED_MODULE_45__] = __webpack_async_dependencies__.then ? (await __webpack_async_dependencies__)() : __webpack_async_dependencies__);






// para nonce


// Librerias


// Configuraciones



// middlewares











// Routers

























// Asociaciones


// Base de datos

const startServer = async options => {
  const {
    PORT,
    MODE
  } = options;
  const isDev = MODE === 'development';
  const app = (0,express__WEBPACK_IMPORTED_MODULE_0__["default"])();

  // Configura el directorio de uploads
  // MOTOR DE PLANTILLAS EJS
  app.set('views', _config_paths_js__WEBPACK_IMPORTED_MODULE_9__/* .paths */ .f.views);
  app.set('view engine', 'ejs');
  app.set('trust proxy', 1);

  // Redirect HTTP→HTTPS en producción
  if (MODE !== 'development') {
    app.use((req, res, next) => {
      if (req.headers['x-forwarded-proto'] !== 'https') {
        return res.redirect(301, `https://${req.headers.host}${req.url}`);
      }
      next();
    });
  }

  // Middlewares
  if (MODE === 'development') {
    _shared_utils_logger_js__WEBPACK_IMPORTED_MODULE_8__/* ["default"] */ .A.info('🔧 Modo de desarrollo');
  } else {
    _shared_utils_logger_js__WEBPACK_IMPORTED_MODULE_8__/* ["default"] */ .A.info('📦 Modo de producción');
  }
  // Agregar middleware de correlación
  app.use(_shared_middleware_correlationMiddleware_js__WEBPACK_IMPORTED_MODULE_13__/* .correlationMiddleware */ .t);
  app.use(_shared_middleware_requestContextMiddleware_js__WEBPACK_IMPORTED_MODULE_14__/* .requestContextMiddleware */ .X);

  // Morgan para logging de requests HTTP
  app.use((0,morgan__WEBPACK_IMPORTED_MODULE_4__["default"])(':method :url :status :res[content-length] - :response-time ms', {
    stream: {
      write: message => _shared_utils_logger_js__WEBPACK_IMPORTED_MODULE_8__/* ["default"] */ .A.info(message.trim())
    },
    skip: req => req.path.startsWith('/public') || req.path === '/favicon.ico'
  }));
  app.use((0,compression__WEBPACK_IMPORTED_MODULE_1__["default"])({
    filter: (req, res) => {
      if (req.headers['x-no-compression']) {
        return false;
      }
      return compression__WEBPACK_IMPORTED_MODULE_1__["default"].filter(req, res);
    },
    level: 6 // nivel de compresión (0-9)
  }));

  // Middleware para generar nonce
  app.use((req, res, next) => {
    res.locals.nonce = crypto__WEBPACK_IMPORTED_MODULE_5__["default"].randomBytes(16).toString('base64');
    next();
  });

  // Configuración de seguridad para permitir recursos externos mientras se mantiene la seguridad básica
  _shared_utils_logger_js__WEBPACK_IMPORTED_MODULE_8__/* ["default"] */ .A.info('🔒 helmet configurado');
  app.use((0,helmet__WEBPACK_IMPORTED_MODULE_2__["default"])({
    contentSecurityPolicy: {
      directives: {
        defaultSrc: ["'self'"],
        scriptSrc: ["'self'", (req, res) => `'nonce-${res.locals.nonce}'`, 'https://cdn.jsdelivr.net', 'https://code.jquery.com', ...(isDev ? ["'unsafe-inline'"] : [])],
        // Los handlers inline (onclick) son parte de la arquitectura del frontend (EJS).
        // Helmet por defecto pone scriptSrcAttr: "'none'" y 'unsafe-inline' en scriptSrc no los cubre.
        scriptSrcAttr: ["'unsafe-inline'"],
        styleSrc: ["'self'", "'unsafe-inline'", 'https://fonts.googleapis.com', 'https://cdn.jsdelivr.net', 'https://ka-f.fontawesome.com'],
        fontSrc: ["'self'", 'https://ka-f.fontawesome.com', 'https://fonts.googleapis.com',
        // ✅ dominio de la hoja de estilos
        'https://fonts.gstatic.com',
        // ✅ dominio donde están los archivos de fuente reales
        'data:'],
        connectSrc: ["'self'", 'https://ka-f.fontawesome.com', 'https://cdn.jsdelivr.net', 'https://fonts.googleapis.com',
        // ✅ necesario para el service worker
        'https://fonts.gstatic.com',
        // ✅ necesario para el service worker
        ...(isDev ? ['http://localhost:3000'] : [])],
        imgSrc: ["'self'", 'data:', 'blob:'],
        mediaSrc: ["'self'", 'blob:'],
        workerSrc: ["'self'", 'blob:'],
        childSrc: ["'self'", 'blob:'],
        frameSrc: ["'self'", ...(isDev ? ['http://localhost:3000'] : [])],
        frameAncestors: isDev ? ["'self'", 'http://localhost:3000'] : ["'self'"],
        objectSrc: ["'none'"],
        baseUri: ["'self'"],
        formAction: ["'self'"],
        ...(isDev ? {} : {
          upgradeInsecureRequests: null
        })
      }
    },
    hsts: isDev ? false : {
      maxAge: 31536000,
      includeSubDomains: true,
      preload: true
    },
    noSniff: true,
    frameguard: {
      action: 'sameorigin'
    },
    hidePoweredBy: true,
    referrerPolicy: {
      policy: 'strict-origin-when-cross-origin'
    },
    crossOriginEmbedderPolicy: false,
    crossOriginResourcePolicy: {
      policy: 'same-site'
    }
  }));
  // HSTS solo en producción
  app.use(_shared_middleware_hsts_js__WEBPACK_IMPORTED_MODULE_16__/* .hstsMiddleware */ .P);
  // Configurar middleware para cookies y validar JSON en los request
  app.use((0,cookie_parser__WEBPACK_IMPORTED_MODULE_3__["default"])());
  app.use(_shared_middleware_csrf_js__WEBPACK_IMPORTED_MODULE_17__/* .csrfProtection */ .i);
  app.use('/api', _shared_middleware_rateLimit_js__WEBPACK_IMPORTED_MODULE_18__/* .apiLimiter */ .Nu);
  // Evitar cache de respuestas de la API (navegador/proxy)
  app.use('/api', (req, res, next) => {
    res.set('Cache-Control', 'no-store, no-cache, must-revalidate, proxy-revalidate');
    res.set('Pragma', 'no-cache');
    res.set('Expires', '0');
    res.set('Surrogate-Control', 'no-store');
    next();
  });
  app.use(_shared_middleware_validateJsonMiddleware_js__WEBPACK_IMPORTED_MODULE_11__/* .validateJSON */ .B);
  app.use((0,_shared_middleware_cors_js__WEBPACK_IMPORTED_MODULE_10__/* .corsMiddleware */ .C)());
  app.disable('x-powered-by');

  // Configuración de subida de archivos (ANTES de parseo JSON)
  app.use((0,express_fileupload__WEBPACK_IMPORTED_MODULE_15__["default"])({
    useTempFiles: true,
    tempFileDir: './tmp',
    // Ruta relativa para compatibilidad Windows
    createParentPath: true,
    limits: {
      fileSize: 100 * 1024 * 1024
    },
    // 100MB límite
    abortOnLimit: true,
    responseOnLimit: 'Archivo demasiado grande (máximo 100MB)'
  }));
  app.use(express__WEBPACK_IMPORTED_MODULE_0__["default"].json({
    limit: '10mb'
  }));
  app.use(express__WEBPACK_IMPORTED_MODULE_0__["default"].urlencoded({
    limit: '10mb',
    extended: true
  }));
  app.use('/api/usuarios', _modules_users_routes_index_js__WEBPACK_IMPORTED_MODULE_20__/* .usuariosModuleRouter */ .N);
  app.use('/api/empresas', _modules_users_routes_empresas_routes_js__WEBPACK_IMPORTED_MODULE_21__/* .empresasRouter */ .o);
  app.use('/api/empresas', _modules_catalogs_routes_empresas_opciones_routes_js__WEBPACK_IMPORTED_MODULE_43__/* .empresasOpcionesRouter */ .m);
  app.use('/api/roles', _modules_roles_routes_roles_routes_js__WEBPACK_IMPORTED_MODULE_22__/* .rolesRouter */ .J);
  app.use('/api/permisos', _modules_roles_routes_permisos_routes_js__WEBPACK_IMPORTED_MODULE_23__/* .permisosRouter */ .u);
  app.use('/api/monedas', _modules_catalogs_routes_monedas_routes_js__WEBPACK_IMPORTED_MODULE_24__/* .monedasRouter */ .P);
  app.use('/api/unidades-medida', _modules_catalogs_routes_unidades_routes_js__WEBPACK_IMPORTED_MODULE_25__/* .unidadesRouter */ .t);
  app.use('/api/condiciones-pago', _modules_catalogs_routes_condiciones_routes_js__WEBPACK_IMPORTED_MODULE_26__/* .condicionesRouter */ .U);
  app.use('/api/temporadas', _modules_catalogs_routes_temporadas_routes_js__WEBPACK_IMPORTED_MODULE_27__/* .temporadasRouter */ .k);
  app.use('/api/productos', _modules_catalogs_routes_productos_routes_js__WEBPACK_IMPORTED_MODULE_28__/* .productosRouter */ .j);
  app.use('/api/servicios', _modules_catalogs_routes_servicios_routes_js__WEBPACK_IMPORTED_MODULE_29__/* .serviciosRouter */ .V);
  app.use('/api/almacenes', _modules_catalogs_routes_almacenes_routes_js__WEBPACK_IMPORTED_MODULE_30__/* .almacenesRouter */ .r);
  app.use('/api/centros-costos', _modules_catalogs_routes_centros_routes_js__WEBPACK_IMPORTED_MODULE_31__/* .centrosRouter */ .O);
  app.use('/api/proveedores', _modules_catalogs_routes_proveedores_routes_js__WEBPACK_IMPORTED_MODULE_32__/* .proveedoresRouter */ .y);
  app.use('/api/proveedores', _modules_catalogs_routes_precios_routes_js__WEBPACK_IMPORTED_MODULE_33__/* .preciosRouter */ .x);
  app.use('/api/solicitudes', _modules_compras_routes_solicitudes_routes_js__WEBPACK_IMPORTED_MODULE_34__/* .solicitudesRouter */ .C);
  app.use('/api/cotizaciones', _modules_compras_routes_cotizaciones_routes_js__WEBPACK_IMPORTED_MODULE_35__/* .cotizacionesRouter */ .x);
  app.use('/api/presupuestos', _modules_compras_routes_presupuestos_routes_js__WEBPACK_IMPORTED_MODULE_36__/* .presupuestosRouter */ .g);
  app.use('/api/ordenes', _modules_compras_routes_ordenes_routes_js__WEBPACK_IMPORTED_MODULE_37__/* .ordenesRouter */ .y);
  app.use('/api/recepciones', _modules_compras_routes_recepciones_routes_js__WEBPACK_IMPORTED_MODULE_38__/* .recepcionesRouter */ .g);
  app.use('/api/facturas', _modules_compras_routes_facturas_routes_js__WEBPACK_IMPORTED_MODULE_39__/* .facturasRouter */ .t);
  app.use('/api/pagos', _modules_compras_routes_pagos_routes_js__WEBPACK_IMPORTED_MODULE_40__/* .pagosRouter */ .e);
  app.use('/api/inventario', _modules_inventario_routes_inventario_routes_js__WEBPACK_IMPORTED_MODULE_41__/* .inventarioRouter */ .B);
  app.use('/api/inventario/solicitudes', _modules_inventario_routes_solicitudes_inventario_routes_js__WEBPACK_IMPORTED_MODULE_42__/* .solicitudesInventarioRouter */ .B);
  (0,_viewRoutes_js__WEBPACK_IMPORTED_MODULE_19__/* .registerViewRoutes */ .j)(app);

  // Compat: favicon/manifests/CSS viejos seguían pidiendo estas rutas
  app.get(['/images/LogoTransp.webp', '/images/LogoTransp.png', '/img/LogoTransp.png'], (_req, res) => {
    res.redirect(301, '/images/logo.svg');
  });

  // Validar que la documentación está disponible solo en desarrollo
  if (MODE === 'development') {
    app.use('/api-docs', swagger_ui_express__WEBPACK_IMPORTED_MODULE_6__["default"].serve, swagger_ui_express__WEBPACK_IMPORTED_MODULE_6__["default"].setup(_shared_utils_swagger_js__WEBPACK_IMPORTED_MODULE_7__/* .swaggerSpec */ ._));
    _shared_utils_logger_js__WEBPACK_IMPORTED_MODULE_8__/* ["default"] */ .A.info('📚 Documentación API disponible en /api-docs');
  }

  // PAGINA DE Inicio
  app.get('/', (req, res) => {
    res.render('main', {
      error: null,
      registerError: null
    });
  });
  app.use(express__WEBPACK_IMPORTED_MODULE_0__["default"]["static"](_config_paths_js__WEBPACK_IMPORTED_MODULE_9__/* .paths */ .f.public, isDev ? {
    maxAge: 0,
    etag: true
  } : {
    maxAge: '7d',
    setHeaders: (res, filePath) => {
      if (/\.(js|css)$/.test(filePath)) {
        res.setHeader('Cache-Control', 'public, max-age=0, must-revalidate');
      }
    }
  }));

  // Manejo de errores 404
  app.use(_shared_middleware_error500Middleware_js__WEBPACK_IMPORTED_MODULE_12__/* .error404 */ .v);

  // Manejo de errores 500
  app.use(_shared_middleware_error500Middleware_js__WEBPACK_IMPORTED_MODULE_12__/* .errorHandler */ .r);
  try {
    // Verificar conexión a la base de datos antes de iniciar
    await _db_db_js__WEBPACK_IMPORTED_MODULE_45__/* ["default"] */ .A.authenticate({
      retry: {
        max: 3,
        timeout: 10000
      }
    });
    (0,_config_modelAssociations_js__WEBPACK_IMPORTED_MODULE_44__/* .setupAssociations */ .i)();

    // Iniciamos el servidor en el puerto especificado
    app.listen(PORT, () => _shared_utils_logger_js__WEBPACK_IMPORTED_MODULE_8__/* ["default"] */ .A.info(`🚀 Servidor corriendo en puerto ${PORT}`));
  } catch (error) {
    _shared_utils_logger_js__WEBPACK_IMPORTED_MODULE_8__/* ["default"] */ .A.error('❌ Error al iniciar:', {
      error: {
        name: error.name,
        message: error.message,
        stack: error.stack
      }
    });
    process.exit(1);
  }
};
__webpack_async_result__();
} catch(e) { __webpack_async_result__(e); } });

/***/ },

/***/ 9001
(__webpack_module__, __webpack_exports__, __webpack_require__) {

__webpack_require__.a(__webpack_module__, async (__webpack_handle_async_dependencies__, __webpack_async_result__) => { try {
/* harmony export */ __webpack_require__.d(__webpack_exports__, {
/* harmony export */   j: () => (/* binding */ registerViewRoutes)
/* harmony export */ });
/* harmony import */ var _shared_middleware_authMiddleware_js__WEBPACK_IMPORTED_MODULE_0__ = __webpack_require__(869);
/* harmony import */ var _shared_middleware_loadActiveUser_js__WEBPACK_IMPORTED_MODULE_1__ = __webpack_require__(4046);
/* harmony import */ var _shared_middleware_loadViewPermisos_js__WEBPACK_IMPORTED_MODULE_2__ = __webpack_require__(38);
/* harmony import */ var _shared_middleware_requireViewPermission_js__WEBPACK_IMPORTED_MODULE_3__ = __webpack_require__(602);
var __webpack_async_dependencies__ = __webpack_handle_async_dependencies__([_shared_middleware_loadActiveUser_js__WEBPACK_IMPORTED_MODULE_1__, _shared_middleware_loadViewPermisos_js__WEBPACK_IMPORTED_MODULE_2__]);
([_shared_middleware_loadActiveUser_js__WEBPACK_IMPORTED_MODULE_1__, _shared_middleware_loadViewPermisos_js__WEBPACK_IMPORTED_MODULE_2__] = __webpack_async_dependencies__.then ? (await __webpack_async_dependencies__)() : __webpack_async_dependencies__);




function registerViewRoutes(app) {
  app.get('/app', _shared_middleware_authMiddleware_js__WEBPACK_IMPORTED_MODULE_0__/* .authenticate */ .Q, _shared_middleware_loadActiveUser_js__WEBPACK_IMPORTED_MODULE_1__/* .loadActiveUser */ .o, _shared_middleware_loadViewPermisos_js__WEBPACK_IMPORTED_MODULE_2__/* .loadViewPermisos */ .S, (req, res) => {
    res.render('app/landing', {
      usuario: req.user,
      viewPermisos: req.viewPermisos,
      current: '/app'
    });
  });
  const viewRoute = (path, permiso, view) => {
    app.get(path, _shared_middleware_authMiddleware_js__WEBPACK_IMPORTED_MODULE_0__/* .authenticate */ .Q, _shared_middleware_loadActiveUser_js__WEBPACK_IMPORTED_MODULE_1__/* .loadActiveUser */ .o, _shared_middleware_loadViewPermisos_js__WEBPACK_IMPORTED_MODULE_2__/* .loadViewPermisos */ .S, Array.isArray(permiso) ? (0,_shared_middleware_requireViewPermission_js__WEBPACK_IMPORTED_MODULE_3__/* .requireAnyViewPermission */ .q)(permiso) : (0,_shared_middleware_requireViewPermission_js__WEBPACK_IMPORTED_MODULE_3__/* .requireViewPermission */ ._)(permiso), (req, res) => {
      res.render(view, {
        usuario: req.user,
        viewPermisos: req.viewPermisos,
        current: path
      });
    });
  };
  viewRoute('/app/usuarios', 'usuarios:gestionar', 'app/usuarios');
  viewRoute('/app/roles', 'roles:gestionar', 'app/roles');
  viewRoute('/app/permisos', 'permisos:gestionar', 'app/permisos');
  viewRoute('/app/proveedores', 'proveedores:gestionar', 'app/proveedores');
  viewRoute('/app/productos', 'productos:gestionar', 'app/productos');
  viewRoute('/app/servicios', 'servicios:gestionar', 'app/servicios');
  viewRoute('/app/unidades-medida', 'unidades_medida:gestionar', 'app/unidades-medida');
  viewRoute('/app/almacenes', 'almacenes:gestionar', 'app/almacenes');
  viewRoute('/app/centros-costos', 'centros_costos:gestionar', 'app/centros-costos');
  viewRoute('/app/condiciones-pago', 'condiciones_pago:gestionar', 'app/condiciones-pago');
  viewRoute('/app/monedas', 'monedas:gestionar', 'app/monedas');
  viewRoute('/app/temporadas', 'temporadas:gestionar', 'app/temporadas');
  viewRoute('/app/solicitudes', ['solicitudes:gestionar', 'solicitudes:aprobar'], 'app/solicitudes');
  viewRoute('/app/cotizaciones', ['cotizaciones:gestionar', 'cotizaciones:seleccionar'], 'app/cotizaciones');
  viewRoute('/app/presupuestos', 'presupuestos:gestionar', 'app/presupuestos');
  viewRoute('/app/ordenes', ['ordenes:gestionar', 'ordenes:aprobar'], 'app/ordenes');
  viewRoute('/app/recepciones', 'recepciones:gestionar', 'app/recepciones');
  viewRoute('/app/facturas', ['facturas:gestionar', 'facturas:aprobar'], 'app/facturas');
  viewRoute('/app/inventario', 'inventario:gestionar', 'app/inventario');
  viewRoute('/app/inventario-solicitudes', ['inventario:solicitar', 'inventario:gestionar'], 'app/inventario-solicitudes');
  viewRoute('/app/pagos', 'pagos:gestionar', 'app/pagos');
}
__webpack_async_result__();
} catch(e) { __webpack_async_result__(e); } });

/***/ },

/***/ 113
(__unused_webpack___webpack_module__, __webpack_exports__, __webpack_require__) {


// EXPORTS
__webpack_require__.d(__webpack_exports__, {
  W: () => (/* binding */ getCurrentUserId),
  q: () => (/* binding */ runWithRequestContext)
});

;// external "node:async_hooks"

;// ./src/shared/context/requestContext.js

const storage = new __WEBPACK_EXTERNAL_MODULE_node_async_hooks_1fa35564_AsyncLocalStorage__();
const getUserId = user => user?.idUsuario ?? user?.id ?? null;
const runWithRequestContext = (context, callback) => storage.run(context, callback);
const getCurrentUserId = () => {
  const context = storage.getStore();
  if (!context) {
    return null;
  }
  return getUserId(context.req?.user) ?? getUserId(context.req?.session?.user) ?? getUserId(context.user);
};

/***/ },

/***/ 869
(__unused_webpack___webpack_module__, __webpack_exports__, __webpack_require__) {

/* harmony export */ __webpack_require__.d(__webpack_exports__, {
/* harmony export */   Q: () => (/* binding */ authenticate)
/* harmony export */ });
/* harmony import */ var jose__WEBPACK_IMPORTED_MODULE_0__ = __webpack_require__(7689);
/* harmony import */ var _config_env_mjs__WEBPACK_IMPORTED_MODULE_1__ = __webpack_require__(8754);


const jwtSecret = new TextEncoder().encode(_config_env_mjs__WEBPACK_IMPORTED_MODULE_1__/* .envs */ .D.SECRET_JWT_KEY);
const sendUnauthenticated = (req, res, status, title, msg) => {
  const url = req.originalUrl || req.path || '';
  if (url.startsWith('/api/')) {
    return res.status(status).json({
      error: 'AUTH_ERROR',
      message: msg
    });
  }
  return res.status(status).render('errorSesion', {
    codeError: status,
    title,
    errorMsg: msg
  });
};
const authenticate = async (req, res, next) => {
  const token = req.cookies.access_token;
  let decoded = null;
  req.session = {
    user: null
  };
  try {
    if (!token) {
      return sendUnauthenticated(req, res, 403, '403 - token no proveeido', 'No se ha iniciado sesion');
    }
    // Verificamos token
    decoded = await verifyToken(token);
    if (!decoded) {
      return sendUnauthenticated(req, res, 401, '401 - Token Invalido', 'Error de autenticación');
    }
    req.session.user = decoded;
    req.user = {
      ...decoded,
      idUsuario: decoded.id
    };
    req.userRole = decoded.userRole; // Establece la propiedad req.userRole
    next();
  } catch {
    req.session.user = null;
    return sendUnauthenticated(req, res, 401, '401 - Token Invalido', 'Error de autenticación');
  }
};
const verifyToken = async token => {
  try {
    const {
      payload
    } = await (0,jose__WEBPACK_IMPORTED_MODULE_0__.jwtVerify)(token, jwtSecret, {
      algorithms: ['HS256']
    });
    return {
      ...payload,
      userRole: payload.rol
    };
  } catch {
    return null;
  }
};


/***/ },

/***/ 6807
(__unused_webpack___webpack_module__, __webpack_exports__, __webpack_require__) {

/* harmony export */ __webpack_require__.d(__webpack_exports__, {
/* harmony export */   t: () => (/* binding */ correlationMiddleware)
/* harmony export */ });
/* harmony import */ var _config_logger_config_js__WEBPACK_IMPORTED_MODULE_0__ = __webpack_require__(9021);
/* harmony import */ var _utils_logger_js__WEBPACK_IMPORTED_MODULE_1__ = __webpack_require__(3176);


const correlationMiddleware = (req, res, next) => {
  // Obtener o generar ID de correlación
  const correlationId = req.headers[_config_logger_config_js__WEBPACK_IMPORTED_MODULE_0__/* .loggerConfig */ .D.correlation.headerName] || _utils_logger_js__WEBPACK_IMPORTED_MODULE_1__/* ["default"] */ .A.generateCorrelationId();

  // Agregar a request
  req.correlationId = correlationId;

  // Agregar a headers de respuesta
  res.setHeader(_config_logger_config_js__WEBPACK_IMPORTED_MODULE_0__/* .loggerConfig */ .D.correlation.headerName, correlationId);

  // Crear logger con correlación
  req.logger = _utils_logger_js__WEBPACK_IMPORTED_MODULE_1__/* ["default"] */ .A.withCorrelation(correlationId);
  next();
};

/***/ },

/***/ 4747
(__unused_webpack___webpack_module__, __webpack_exports__, __webpack_require__) {


// EXPORTS
__webpack_require__.d(__webpack_exports__, {
  C: () => (/* binding */ corsMiddleware)
});

;// external "cors"

// EXTERNAL MODULE: ./src/config/env.mjs + 1 modules
var env = __webpack_require__(8754);
;// ./src/shared/middleware/cors.js


const corsMiddleware = ({
  acceptedOrigins = env/* envs */.D.CORS_ORIGINS
} = {}) => __WEBPACK_EXTERNAL_MODULE_cors_default__({
  origin: (origin, callback) => {
    if (!origin || acceptedOrigins.includes(origin)) {
      return callback(null, true);
    }
    return callback(null, false);
  },
  credentials: true
});

/***/ },

/***/ 9173
(__unused_webpack___webpack_module__, __webpack_exports__, __webpack_require__) {

/* harmony export */ __webpack_require__.d(__webpack_exports__, {
/* harmony export */   i: () => (/* binding */ csrfProtection)
/* harmony export */ });
/* harmony import */ var crypto__WEBPACK_IMPORTED_MODULE_0__ = __webpack_require__(7823);

const CSRF_COOKIE = 'csrf_token';
const CSRF_HEADER = 'x-csrf-token';
function csrfProtection(req, res, next) {
  if (/^(GET|HEAD|OPTIONS)$/i.test(req.method)) {
    const token = req.cookies[CSRF_COOKIE] || crypto__WEBPACK_IMPORTED_MODULE_0__["default"].randomBytes(32).toString('hex');
    res.cookie(CSRF_COOKIE, token, {
      httpOnly: false,
      sameSite: 'strict',
      secure: "production" === 'production',
      maxAge: 24 * 60 * 60 * 1000
    });
    return next();
  }
  const cookieToken = req.cookies[CSRF_COOKIE];
  const headerToken = req.headers[CSRF_HEADER];
  const tokenMatches = (() => {
    if (!cookieToken || !headerToken) return false;
    const a = Buffer.from(String(cookieToken));
    const b = Buffer.from(String(headerToken));
    return a.length === b.length && crypto__WEBPACK_IMPORTED_MODULE_0__["default"].timingSafeEqual(a, b);
  })();
  if (!tokenMatches) {
    return res.status(403).json({
      error: 'Token CSRF inválido',
      message: 'Token CSRF inválido'
    });
  }
  next();
}

/***/ },

/***/ 1734
(__unused_webpack___webpack_module__, __webpack_exports__, __webpack_require__) {

/* harmony export */ __webpack_require__.d(__webpack_exports__, {
/* harmony export */   r: () => (/* binding */ errorHandler),
/* harmony export */   v: () => (/* binding */ error404)
/* harmony export */ });
/* harmony import */ var _utils_logger_js__WEBPACK_IMPORTED_MODULE_0__ = __webpack_require__(3176);
/* harmony import */ var _utils_CustomError_js__WEBPACK_IMPORTED_MODULE_1__ = __webpack_require__(4835);
/* harmony import */ var _config_env_mjs__WEBPACK_IMPORTED_MODULE_2__ = __webpack_require__(8754);



const error404 = async (req, res, _next) => {
  res.status(404).render('errorPage', {
    codeError: '404',
    title: '404 - Página no encontrada',
    errorMsg: 'La página que buscas no fue encontrada.'
  });
};
const errorHandler = (err, req, res, _next) => {
  const correlationId = req.correlationId;
  const errorContext = {
    correlationId,
    url: req.originalUrl,
    method: req.method,
    userId: req.session?.user?.id,
    userRole: req.session?.user?.rol,
    ip: req.ip,
    userAgent: req.headers['user-agent']
  };
  _utils_logger_js__WEBPACK_IMPORTED_MODULE_0__/* ["default"] */ .A.logError(err, errorContext);
  const withCorrelation = payload => ({
    ...payload,
    correlationId
  });

  // Errores conocidos
  if (err instanceof _utils_CustomError_js__WEBPACK_IMPORTED_MODULE_1__/* .CustomError */ .eo) {
    return res.status(err.statusCode).json(withCorrelation({
      error: err.errorCode,
      message: err.message,
      details: _config_env_mjs__WEBPACK_IMPORTED_MODULE_2__/* .envs */ .D.MODE === 'development' ? err.details : undefined,
      timestamp: err.timestamp
    }));
  }

  // Error de Sequelize
  if (err.name === 'SequelizeValidationError') {
    return res.status(400).json(withCorrelation({
      error: 'VALIDATION_ERROR',
      message: 'Error de validación en la base de datos',
      details: err.errors.map(e => ({
        field: e.path,
        message: e.message
      }))
    }));
  }
  if (err.name === 'SequelizeForeignKeyConstraintError') {
    return res.status(400).json(withCorrelation({
      error: 'VALIDATION_ERROR',
      message: 'Referencia inválida: el registro relacionado no existe',
      timestamp: new Date().toISOString()
    }));
  }
  if (err.name === 'SequelizeUniqueConstraintError') {
    return res.status(409).json(withCorrelation({
      error: 'CONFLICT',
      message: 'El registro ya existe (valor duplicado)',
      timestamp: new Date().toISOString()
    }));
  }

  // Error no controlado
  const statusCode = err.statusCode || 500;
  return res.status(statusCode).json(withCorrelation({
    error: 'INTERNAL_SERVER_ERROR',
    message: _config_env_mjs__WEBPACK_IMPORTED_MODULE_2__/* .envs */ .D.MODE === 'production' ? 'Error interno del servidor' : err.message,
    timestamp: new Date().toISOString()
  }));
};

/***/ },

/***/ 2575
(__unused_webpack___webpack_module__, __webpack_exports__, __webpack_require__) {

/* harmony export */ __webpack_require__.d(__webpack_exports__, {
/* harmony export */   P: () => (/* binding */ hstsMiddleware)
/* harmony export */ });
/* harmony import */ var _config_env_mjs__WEBPACK_IMPORTED_MODULE_0__ = __webpack_require__(8754);

const hstsMiddleware = (req, res, next) => {
  if (_config_env_mjs__WEBPACK_IMPORTED_MODULE_0__/* .envs */ .D.MODE === 'production') {
    res.setHeader('Strict-Transport-Security', 'max-age=31536000; includeSubDomains; preload');
  }
  next();
};

/***/ },

/***/ 4046
(__webpack_module__, __webpack_exports__, __webpack_require__) {

__webpack_require__.a(__webpack_module__, async (__webpack_handle_async_dependencies__, __webpack_async_result__) => { try {
/* harmony export */ __webpack_require__.d(__webpack_exports__, {
/* harmony export */   o: () => (/* binding */ loadActiveUser)
/* harmony export */ });
/* harmony import */ var _models_usuarios_js__WEBPACK_IMPORTED_MODULE_0__ = __webpack_require__(516);
/* harmony import */ var _models_roles_js__WEBPACK_IMPORTED_MODULE_1__ = __webpack_require__(7044);
var __webpack_async_dependencies__ = __webpack_handle_async_dependencies__([_models_usuarios_js__WEBPACK_IMPORTED_MODULE_0__, _models_roles_js__WEBPACK_IMPORTED_MODULE_1__]);
([_models_usuarios_js__WEBPACK_IMPORTED_MODULE_0__, _models_roles_js__WEBPACK_IMPORTED_MODULE_1__] = __webpack_async_dependencies__.then ? (await __webpack_async_dependencies__)() : __webpack_async_dependencies__);


async function loadActiveUser(req, res, next) {
  if (!req.user?.id) {
    return res.status(401).json({
      error: 'AUTH_ERROR',
      message: 'No autenticado'
    });
  }
  try {
    const usuario = await _models_usuarios_js__WEBPACK_IMPORTED_MODULE_0__/* .Usuario */ .P.findByPk(req.user.id, {
      include: [{
        model: _models_roles_js__WEBPACK_IMPORTED_MODULE_1__/* .Rol */ .m,
        as: 'rol'
      }]
    });
    if (!usuario || !usuario.activo || !usuario.rol?.activo) {
      return res.status(403).json({
        error: 'ACCESO_DENEGADO',
        message: 'Usuario inactivo'
      });
    }
    req.currentUser = usuario;
    req.userRole = usuario.rol.nombre;
    next();
  } catch (error) {
    next(error);
  }
}
__webpack_async_result__();
} catch(e) { __webpack_async_result__(e); } });

/***/ },

/***/ 38
(__webpack_module__, __webpack_exports__, __webpack_require__) {

__webpack_require__.a(__webpack_module__, async (__webpack_handle_async_dependencies__, __webpack_async_result__) => { try {
/* harmony export */ __webpack_require__.d(__webpack_exports__, {
/* harmony export */   S: () => (/* binding */ loadViewPermisos)
/* harmony export */ });
/* harmony import */ var _modules_users_services_usuarios_service_js__WEBPACK_IMPORTED_MODULE_0__ = __webpack_require__(8226);
var __webpack_async_dependencies__ = __webpack_handle_async_dependencies__([_modules_users_services_usuarios_service_js__WEBPACK_IMPORTED_MODULE_0__]);
var __webpack_async_dependencies_result__ = (__webpack_async_dependencies__.then ? (await __webpack_async_dependencies__)() : __webpack_async_dependencies__);
_modules_users_services_usuarios_service_js__WEBPACK_IMPORTED_MODULE_0__ = __webpack_async_dependencies_result__[0];

async function loadViewPermisos(req, res, next) {
  try {
    // rol fresco de DB (req.currentUser) si loadActiveUser corrió; JWT como fallback
    const rolId = req.currentUser?.rol_id ?? req.user?.rol_id;
    req.viewPermisos = rolId ? await (0,_modules_users_services_usuarios_service_js__WEBPACK_IMPORTED_MODULE_0__/* .getPermisosDeRol */ .Fm)(rolId) : [];
    next();
  } catch (error) {
    next(error);
  }
}
__webpack_async_result__();
} catch(e) { __webpack_async_result__(e); } });

/***/ },

/***/ 9420
(__unused_webpack___webpack_module__, __webpack_exports__, __webpack_require__) {


// EXPORTS
__webpack_require__.d(__webpack_exports__, {
  Nu: () => (/* binding */ apiLimiter),
  G1: () => (/* binding */ loginLimiter)
});

// UNUSED EXPORTS: createLimiter

;// external "express-rate-limit"

// EXTERNAL MODULE: ./src/shared/utils/logger.js + 3 modules
var logger = __webpack_require__(3176);
;// ./src/shared/middleware/rateLimit.js


const apiLimiter = __WEBPACK_EXTERNAL_MODULE_express_rate_limit_c965cf1c_default__({
  windowMs: 15 * 60 * 1000,
  max:  false ? 0 : 100,
  message: {
    error: 'Demasiadas peticiones, por favor intente más tarde',
    message: 'Demasiadas peticiones, por favor intente más tarde'
  },
  standardHeaders: true,
  legacyHeaders: false,
  handler: (req, res, next, options) => {
    logger/* default */.A.warn('Límite de peticiones excedido', {
      ip: req.ip,
      path: req.path
    });
    res.status(429).json(options.message);
  },
  skip: req =>  false || req.path.startsWith('/public')
});
const loginLimiter = __WEBPACK_EXTERNAL_MODULE_express_rate_limit_c965cf1c_default__({
  windowMs: 15 * 60 * 1000,
  max:  false ? 0 : 5,
  skip: () => "production" === 'test',
  message: {
    error: 'Demasiados intentos de inicio de sesión, intente más tarde',
    message: 'Demasiados intentos de inicio de sesión, intente más tarde'
  },
  standardHeaders: true,
  legacyHeaders: false,
  handler: (req, res, next, options) => {
    logger/* default */.A.warn('Límite de intentos de login excedido', {
      ip: req.ip,
      user: req.body?.user
    });
    res.status(429).json(options.message);
  }
});

// rateLimit parqa crud('Create','Read','Update','Delete')
const createLimiter = __WEBPACK_EXTERNAL_MODULE_express_rate_limit_c965cf1c_default__({
  windowMs: 15 * 60 * 1000,
  max:  false ? 0 : 10,
  skip: () => "production" === 'test',
  message: {
    error: 'Demasiados intentos de inicio de sesión, intente más tarde',
    message: 'Demasiados intentos de inicio de sesión, intente más tarde'
  },
  standardHeaders: true,
  legacyHeaders: false,
  handler: (req, res, next, options) => {
    logger/* default */.A.warn('Límite de intentos de login excedido', {
      ip: req.ip,
      user: req.body?.user
    });
    res.status(429).json(options.message);
  }
});

/***/ },

/***/ 1339
(__unused_webpack___webpack_module__, __webpack_exports__, __webpack_require__) {

/* harmony export */ __webpack_require__.d(__webpack_exports__, {
/* harmony export */   X: () => (/* binding */ requestContextMiddleware)
/* harmony export */ });
/* harmony import */ var _context_requestContext_js__WEBPACK_IMPORTED_MODULE_0__ = __webpack_require__(113);

const requestContextMiddleware = (req, res, next) => {
  (0,_context_requestContext_js__WEBPACK_IMPORTED_MODULE_0__/* .runWithRequestContext */ .q)({
    req,
    correlationId: req.correlationId
  }, next);
};

/***/ },

/***/ 5339
(__webpack_module__, __webpack_exports__, __webpack_require__) {

__webpack_require__.a(__webpack_module__, async (__webpack_handle_async_dependencies__, __webpack_async_result__) => { try {
/* harmony export */ __webpack_require__.d(__webpack_exports__, {
/* harmony export */   H: () => (/* binding */ requireAnyPermission)
/* harmony export */ });
/* harmony import */ var _modules_users_services_usuarios_service_js__WEBPACK_IMPORTED_MODULE_0__ = __webpack_require__(8226);
var __webpack_async_dependencies__ = __webpack_handle_async_dependencies__([_modules_users_services_usuarios_service_js__WEBPACK_IMPORTED_MODULE_0__]);
var __webpack_async_dependencies_result__ = (__webpack_async_dependencies__.then ? (await __webpack_async_dependencies__)() : __webpack_async_dependencies__);
_modules_users_services_usuarios_service_js__WEBPACK_IMPORTED_MODULE_0__ = __webpack_async_dependencies_result__[0];

function requireAnyPermission(nombres) {
  return async (req, res, next) => {
    if (!req.currentUser) {
      return res.status(401).json({
        error: 'AUTH_ERROR',
        message: 'No autenticado'
      });
    }
    try {
      const permisos = await (0,_modules_users_services_usuarios_service_js__WEBPACK_IMPORTED_MODULE_0__/* .getPermisosDeRol */ .Fm)(req.currentUser.rol_id);
      if (!nombres.some(nombre => permisos.includes(nombre))) {
        return res.status(403).json({
          error: 'ACCESO_DENEGADO',
          message: 'Permiso insuficiente'
        });
      }
      next();
    } catch (error) {
      next(error);
    }
  };
}
__webpack_async_result__();
} catch(e) { __webpack_async_result__(e); } });

/***/ },

/***/ 5387
(__webpack_module__, __webpack_exports__, __webpack_require__) {

__webpack_require__.a(__webpack_module__, async (__webpack_handle_async_dependencies__, __webpack_async_result__) => { try {
/* harmony export */ __webpack_require__.d(__webpack_exports__, {
/* harmony export */   P: () => (/* binding */ requirePermission)
/* harmony export */ });
/* harmony import */ var _models_permisos_js__WEBPACK_IMPORTED_MODULE_0__ = __webpack_require__(8309);
/* harmony import */ var _models_roles_js__WEBPACK_IMPORTED_MODULE_1__ = __webpack_require__(7044);
var __webpack_async_dependencies__ = __webpack_handle_async_dependencies__([_models_permisos_js__WEBPACK_IMPORTED_MODULE_0__, _models_roles_js__WEBPACK_IMPORTED_MODULE_1__]);
([_models_permisos_js__WEBPACK_IMPORTED_MODULE_0__, _models_roles_js__WEBPACK_IMPORTED_MODULE_1__] = __webpack_async_dependencies__.then ? (await __webpack_async_dependencies__)() : __webpack_async_dependencies__);


function requirePermission(nombre) {
  return async (req, res, next) => {
    if (!req.currentUser) {
      return res.status(401).json({
        error: 'AUTH_ERROR',
        message: 'No autenticado'
      });
    }
    try {
      const permiso = await _models_permisos_js__WEBPACK_IMPORTED_MODULE_0__/* .Permiso */ .w.findOne({
        where: {
          nombre
        },
        include: [{
          model: _models_roles_js__WEBPACK_IMPORTED_MODULE_1__/* .Rol */ .m,
          as: 'roles',
          where: {
            id: req.currentUser.rol_id
          },
          through: {
            attributes: []
          },
          required: true
        }]
      });
      if (!permiso) {
        return res.status(403).json({
          error: 'ACCESO_DENEGADO',
          message: 'Permiso insuficiente'
        });
      }
      next();
    } catch (error) {
      next(error);
    }
  };
}
__webpack_async_result__();
} catch(e) { __webpack_async_result__(e); } });

/***/ },

/***/ 602
(__unused_webpack___webpack_module__, __webpack_exports__, __webpack_require__) {

/* harmony export */ __webpack_require__.d(__webpack_exports__, {
/* harmony export */   _: () => (/* binding */ requireViewPermission),
/* harmony export */   q: () => (/* binding */ requireAnyViewPermission)
/* harmony export */ });
function requireViewPermission(nombre) {
  return (req, res, next) => {
    if (!req.viewPermisos?.includes(nombre)) {
      return res.redirect('/app');
    }
    next();
  };
}
function requireAnyViewPermission(nombres) {
  return (req, res, next) => {
    if (!nombres.some(nombre => req.viewPermisos?.includes(nombre))) {
      return res.redirect('/app');
    }
    next();
  };
}

/***/ },

/***/ 2051
(__unused_webpack___webpack_module__, __webpack_exports__, __webpack_require__) {

/* harmony export */ __webpack_require__.d(__webpack_exports__, {
/* harmony export */   B: () => (/* binding */ validateJSON)
/* harmony export */ });
const validateJSON = async (err, req, res, next) => {
  if (err instanceof SyntaxError && err.status === 400 && 'body' in err) {
    return res.status(400).json({
      error: 'El cuerpo de la solicitud no es un JSON válido'
    });
  }
  next();
};


/***/ },

/***/ 8926
(__unused_webpack___webpack_module__, __webpack_exports__, __webpack_require__) {

/* harmony export */ __webpack_require__.d(__webpack_exports__, {
/* harmony export */   i: () => (/* binding */ validateSchema)
/* harmony export */ });
const validateSchema = schema => (req, res, next) => {
  try {
    req.body = schema.parse(req.body);
    next();
  } catch (error) {
    return res.status(400).json({
      error: 'VALIDATION_ERROR',
      message: 'Datos inválidos',
      details: error.issues?.map(e => ({
        field: e.path?.join('.'),
        message: e.message
      }))
    });
  }
};

/***/ },

/***/ 4835
(__unused_webpack___webpack_module__, __webpack_exports__, __webpack_require__) {

/* harmony export */ __webpack_require__.d(__webpack_exports__, {
/* harmony export */   D_: () => (/* binding */ UnauthorizedError),
/* harmony export */   PO: () => (/* binding */ InternalServerError),
/* harmony export */   eo: () => (/* binding */ CustomError),
/* harmony export */   fK: () => (/* binding */ ConflictError),
/* harmony export */   m_: () => (/* binding */ NotFoundError),
/* harmony export */   qQ: () => (/* binding */ ForbiddenError),
/* harmony export */   yI: () => (/* binding */ ValidationError)
/* harmony export */ });
/* unused harmony exports BadRequestError, RateLimitError, BusinessError, DatabaseError, NotImplementedError, ServiceUnavailableError, TimeoutError, MezclaOperationError */
/**
 * Clase base para errores personalizados
 * Extiende Error y proporciona estructura estándar para todos los errores de la aplicación
 */
class CustomError extends Error {
  constructor(message, statusCode, errorCode, details = {}) {
    super(message);
    this.statusCode = statusCode;
    this.errorCode = errorCode;
    this.details = details;
    this.timestamp = new Date().toISOString();
    this.status = this.getStatusType(statusCode);
    this.isOperational = true;
    Error.captureStackTrace(this, this.constructor);
  }

  /**
   * Determina el tipo de estado basado en el código HTTP
   * @param {number} statusCode - Código de estado HTTP
   * @returns {string} 'error' (5xx), 'fail' (4xx), o 'success'
   */
  getStatusType(statusCode) {
    if (statusCode >= 500) return 'error';
    if (statusCode >= 400) return 'fail';
    return 'success';
  }
}

/**
 * Error de validación de datos (400)
 * Usado cuando los datos enviados no cumplen las reglas de validación
 * @example new ValidationError('El email no es válido', { field: 'email' })
 */
class ValidationError extends CustomError {
  constructor(message = 'Error de validación', details = {}) {
    super(message, 400, 'VALIDATION_ERROR', details);
  }
}

/**
 * Error de solicitud incorrecta (400)
 * Usado cuando la solicitud está malformada o es inválida
 * @example new BadRequestError('Parámetros faltantes')
 */
class BadRequestError extends CustomError {
  constructor(message = 'Solicitud incorrecta', details = {}) {
    super(message, 400, 'BAD_REQUEST', details);
  }
}

/**
 * Error de autenticación (401)
 * Usado cuando el usuario no está autenticado
 * @example new UnauthorizedError('Token expirado')
 */
class UnauthorizedError extends CustomError {
  constructor(message = 'No autorizado', details = {}) {
    super(message, 401, 'UNAUTHORIZED', details);
  }
}

/**
 * Error de autorización (403)
 * Usado cuando el usuario no tiene permisos para acceder al recurso
 * @example new ForbiddenError('No tienes permiso para eliminar activos')
 */
class ForbiddenError extends CustomError {
  constructor(message = 'Acceso denegado', details = {}) {
    super(message, 403, 'FORBIDDEN', details);
  }
}

/**
 * Error de recurso no encontrado (404)
 * Usado cuando se intenta acceder a un recurso que no existe
 * @example new NotFoundError('Activo no encontrado', { id: 123 })
 */
class NotFoundError extends CustomError {
  constructor(message = 'Recurso no encontrado', details = {}) {
    super(message, 404, 'NOT_FOUND', details);
  }
}

/**
 * Error de conflicto (409)
 * Usado cuando hay un conflicto con el estado actual (ej: duplicado)
 * @example new ConflictError('El código ya existe en la base de datos')
 */
class ConflictError extends CustomError {
  constructor(message = 'Conflicto', details = {}) {
    super(message, 409, 'CONFLICT', details);
  }
}

/**
 * Error de límite de solicitudes (429)
 * Usado cuando se excede el límite de solicitudes (rate limiting)
 * @example new RateLimitError('Demasiadas solicitudes, intenta más tarde')
 */
class RateLimitError extends CustomError {
  constructor(message = 'Límite de solicitudes alcanzado', details = {}) {
    super(message, 429, 'RATE_LIMIT', details);
  }
}

/**
 * Error de negocio (422)
 * Usado cuando la lógica de negocio rechaza la operación
 * @example new BusinessError('No se puede eliminar un activo en uso')
 */
class BusinessError extends CustomError {
  constructor(message = 'Error de negocio', details = {}) {
    super(message, 422, 'BUSINESS_ERROR', details);
  }
}

/**
 * Error de base de datos (500)
 * Usado cuando hay un error en la operación de base de datos
 * @example new DatabaseError('Error al insertar registro', { table: 'activos' })
 */
class DatabaseError extends CustomError {
  constructor(message = 'Error en la base de datos', details = {}) {
    super(message, 500, 'DB_ERROR', details);
  }
}

/**
 * Error interno del servidor (500)
 * Usado para errores genéricos del servidor
 * @example new InternalServerError('Algo salió mal')
 */
class InternalServerError extends CustomError {
  constructor(message = 'Error interno del servidor', details = {}) {
    super(message, 500, 'INTERNAL_SERVER_ERROR', details);
  }
}

/**
 * Error de funcionalidad no implementada (501)
 * Usado cuando se intenta usar una funcionalidad aún no disponible
 * @example new NotImplementedError('El reporte de depreciación aún no está disponible')
 */
class NotImplementedError extends CustomError {
  constructor(message = 'Funcionalidad no implementada', details = {}) {
    super(message, 501, 'NOT_IMPLEMENTED', details);
  }
}

/**
 * Error de servicio no disponible (503)
 * Usado cuando un servicio externo no está disponible
 * @example new ServiceUnavailableError('Base de datos no disponible')
 */
class ServiceUnavailableError extends CustomError {
  constructor(message = 'Servicio no disponible', details = {}) {
    super(message, 503, 'SERVICE_UNAVAILABLE', details);
  }
}

/**
 * Error de timeout (504)
 * Usado cuando se agota el tiempo de espera de una operación
 * @example new TimeoutError('La solicitud tardó demasiado')
 */
class TimeoutError extends CustomError {
  constructor(message = 'Tiempo de espera agotado', details = {}) {
    super(message, 504, 'TIMEOUT', details);
  }
}

/**
 * Error específico de operaciones con mezclas (500)
 * Usado para errores relacionados con la creación, actualización o eliminación de mezclas
 * @example new MezclaOperationError('CREATE', 'No hay suficientes productos disponibles')
 */
class MezclaOperationError extends CustomError {
  constructor(operation, message, details = {}) {
    super(message, 500, `MEZCLA_${operation}_ERROR`, {
      operation,
      ...details
    });
  }
}

/***/ },

/***/ 6159
(__unused_webpack___webpack_module__, __webpack_exports__, __webpack_require__) {

/* harmony export */ __webpack_require__.d(__webpack_exports__, {
/* harmony export */   bd: () => (/* binding */ registerAuditHooks)
/* harmony export */ });
/* unused harmony exports auditCreate, auditBulkCreate, auditUpdate, auditBulkUpdate, auditDestroy, auditBulkDestroy */
/* harmony import */ var _context_requestContext_js__WEBPACK_IMPORTED_MODULE_0__ = __webpack_require__(113);

const hasAttribute = (model, field) => Boolean(model?.rawAttributes?.[field]);
const getUser = (options = {}) => {
  if (options.skipAudit) {
    return null;
  }
  if (options.auditUserId !== undefined) {
    return options.auditUserId;
  }
  if (options.userId !== undefined) {
    return options.userId;
  }
  return (0,_context_requestContext_js__WEBPACK_IMPORTED_MODULE_0__/* .getCurrentUserId */ .W)();
};
const auditCreate = (instance, options) => {
  const userId = getUser(options);
  if (userId === null || userId === undefined) {
    return;
  }
  for (const field of ['created_by', 'updated_by']) {
    if (!hasAttribute(instance.constructor, field)) {
      continue;
    }
    const value = instance.get(field);
    if (value === null || value === undefined) {
      instance.set(field, userId);
    }
  }
};
const auditBulkCreate = (instances, options) => {
  for (const instance of instances) {
    auditCreate(instance, options);
  }
};
const auditUpdate = (instance, options) => {
  const userId = getUser(options);
  if (userId !== null && userId !== undefined && hasAttribute(instance.constructor, 'updated_by')) {
    instance.set('updated_by', userId);
  }
};
const auditBulkUpdate = options => {
  const userId = getUser(options);
  const model = options.model;
  if (userId === null || userId === undefined || !hasAttribute(model, 'updated_by')) {
    return;
  }
  options.attributes.updated_by = userId;
  if (Array.isArray(options.fields) && !options.fields.includes('updated_by')) {
    options.fields.push('updated_by');
  }
};
const auditDestroy = async (instance, options) => {
  const userId = getUser(options);
  if (userId === null || userId === undefined || !hasAttribute(instance.constructor, 'deleted_by')) {
    return;
  }
  instance.set('deleted_by', userId);
  await instance.save({
    fields: ['deleted_by'],
    hooks: false,
    silent: true,
    transaction: options.transaction,
    validate: false
  });
};
const auditBulkDestroy = options => {
  const userId = getUser(options);
  if (userId === null || userId === undefined || !hasAttribute(options.model, 'deleted_by')) {
    return;
  }
  options.auditUserId = userId;
  options.individualHooks = true;
};
const registerAuditHooks = sequelize => {
  sequelize.addHook('beforeCreate', auditCreate);
  sequelize.addHook('beforeBulkCreate', auditBulkCreate);
  sequelize.addHook('beforeUpdate', auditUpdate);
  sequelize.addHook('beforeBulkUpdate', auditBulkUpdate);
  sequelize.addHook('beforeDestroy', auditDestroy);
  sequelize.addHook('beforeBulkDestroy', auditBulkDestroy);
};

/***/ },

/***/ 2372
(__unused_webpack___webpack_module__, __webpack_exports__, __webpack_require__) {


// EXPORTS
__webpack_require__.d(__webpack_exports__, {
  eg: () => (/* binding */ MAX_BYTES_DOCUMENTO),
  VR: () => (/* binding */ borrarArchivo),
  h0: () => (/* binding */ detectarDocumento),
  AW: () => (/* binding */ extraerUuidXml),
  $K: () => (/* binding */ guardarArchivo),
  rE: () => (/* binding */ nombreSeguro),
  Fw: () => (/* binding */ rutaAbsolutaDe)
});

;// external "node:crypto"

// EXTERNAL MODULE: external "node:fs/promises"
var promises_ = __webpack_require__(8298);
;// external "node:path"

;// external "file-type"

// EXTERNAL MODULE: ./src/config/paths.js + 1 modules
var paths = __webpack_require__(1566);
;// ./src/shared/utils/documentosArchivo.js





const MAX_BYTES_DOCUMENTO = 10 * 1024 * 1024;

// Tipo por contenido real, nunca por extension ni mime declarado.
async function detectarDocumento(buffer) {
  let ft = null;
  try {
    ft = await __WEBPACK_EXTERNAL_MODULE_file_type_732db32b_fileTypeFromBuffer__(buffer);
  } catch {
    ft = null;
  }
  if (ft?.mime === 'application/pdf') return {
    tipo: 'pdf',
    mime: 'application/pdf'
  };
  if (ft?.mime === 'image/png' || ft?.mime === 'image/jpeg') return {
    tipo: 'imagen',
    mime: ft.mime
  };
  let texto = buffer.subarray(0, 2048).toString('utf8');
  if (texto.charCodeAt(0) === 0xfeff) texto = texto.slice(1);
  texto = texto.trimStart();
  if (texto.startsWith('<?xml') || texto.startsWith('<Comprobante')) {
    const mime = ft?.mime === 'application/xml' || ft?.mime === 'text/xml' ? ft.mime : 'application/xml';
    return {
      tipo: 'xml',
      mime
    };
  }
  return null;
}
function extraerUuidXml(buffer) {
  const match = buffer.toString('utf8').match(/UUID="([0-9a-fA-F]{8}-[0-9a-fA-F]{4}-[0-9a-fA-F]{4}-[0-9a-fA-F]{4}-[0-9a-fA-F]{12})"/);
  return match ? match[1].toUpperCase() : null;
}
function nombreSeguro(name) {
  const base = String(name ?? 'archivo').replaceAll('\\', '/').split('/').pop() ?? '';
  const limpio = [...base].filter(ch => {
    const c = ch.codePointAt(0);
    return c >= 32 && c !== 127;
  }).join('').slice(0, 255);
  return limpio || 'archivo';
}
function rutaAbsolutaDe(relativa) {
  return __WEBPACK_EXTERNAL_MODULE_node_path_02319fef_join__(paths/* paths */.f.uploads, relativa);
}
async function guardarArchivo(carpeta, entidadId, tipo, buffer) {
  const nombreArchivo = `${__WEBPACK_EXTERNAL_MODULE_node_crypto_803ecaf5_randomUUID__()}.${tipo}`;
  const rutaRelativa = `${carpeta}/${entidadId}/${nombreArchivo}`;
  const rutaAbsoluta = __WEBPACK_EXTERNAL_MODULE_node_path_02319fef_join__(paths/* paths */.f.uploads, rutaRelativa);
  await (0,promises_.mkdir)(__WEBPACK_EXTERNAL_MODULE_node_path_02319fef_dirname__(rutaAbsoluta), {
    recursive: true
  });
  await (0,promises_.writeFile)(rutaAbsoluta, buffer);
  return {
    rutaRelativa,
    rutaAbsoluta
  };
}
async function borrarArchivo(rutaAbsoluta) {
  await (0,promises_.unlink)(rutaAbsoluta).catch(() => {});
}

/***/ },

/***/ 3657
(__webpack_module__, __webpack_exports__, __webpack_require__) {

__webpack_require__.a(__webpack_module__, async (__webpack_handle_async_dependencies__, __webpack_async_result__) => { try {
/* harmony export */ __webpack_require__.d(__webpack_exports__, {
/* harmony export */   $u: () => (/* binding */ empresaIdsDeUsuario),
/* harmony export */   Ky: () => (/* binding */ assertEmpresaAsignada),
/* harmony export */   cR: () => (/* binding */ empresaScope)
/* harmony export */ });
/* harmony import */ var _models_usuario_empresas_js__WEBPACK_IMPORTED_MODULE_0__ = __webpack_require__(9496);
/* harmony import */ var _CustomError_js__WEBPACK_IMPORTED_MODULE_1__ = __webpack_require__(4835);
var __webpack_async_dependencies__ = __webpack_handle_async_dependencies__([_models_usuario_empresas_js__WEBPACK_IMPORTED_MODULE_0__]);
var __webpack_async_dependencies_result__ = (__webpack_async_dependencies__.then ? (await __webpack_async_dependencies__)() : __webpack_async_dependencies__);
_models_usuario_empresas_js__WEBPACK_IMPORTED_MODULE_0__ = __webpack_async_dependencies_result__[0];


async function empresaIdsDeUsuario(userId) {
  if (!userId) return [];
  const rows = await _models_usuario_empresas_js__WEBPACK_IMPORTED_MODULE_0__/* .UsuarioEmpresa */ .Q.findAll({
    where: {
      usuario_id: userId
    },
    attributes: ['empresa_id']
  });
  return rows.map(row => row.empresa_id);
}
async function assertEmpresaAsignada(empresaId, userId) {
  const ids = await empresaIdsDeUsuario(userId);
  if (!ids.includes(Number(empresaId))) {
    throw new _CustomError_js__WEBPACK_IMPORTED_MODULE_1__/* .ForbiddenError */ .qQ('Empresa no asignada');
  }
}
async function empresaScope(userId, requestedId) {
  const ids = await empresaIdsDeUsuario(userId);
  if (!ids.length) return {
    vacio: true,
    ids: []
  };
  if (requestedId !== undefined && requestedId !== null && requestedId !== '') {
    const empresaId = Number(requestedId);
    if (!Number.isInteger(empresaId)) {
      throw new _CustomError_js__WEBPACK_IMPORTED_MODULE_1__/* .ValidationError */ .yI('Filtro empresa_id inválido');
    }
    if (!ids.includes(empresaId)) {
      throw new _CustomError_js__WEBPACK_IMPORTED_MODULE_1__/* .ForbiddenError */ .qQ('Empresa no asignada');
    }
    return {
      vacio: false,
      ids: [empresaId]
    };
  }
  return {
    vacio: false,
    ids
  };
}
__webpack_async_result__();
} catch(e) { __webpack_async_result__(e); } });

/***/ },

/***/ 3632
(__unused_webpack___webpack_module__, __webpack_exports__, __webpack_require__) {

/* harmony export */ __webpack_require__.d(__webpack_exports__, {
/* harmony export */   A: () => (/* binding */ parseListQuery)
/* harmony export */ });
function parseListQuery(query = {}, {
  allowedFilters = [],
  allowedSorts = [],
  defaultSort
} = {}) {
  const page = Math.max(1, Number.parseInt(query.page, 10) || 1);
  const limit = Math.min(Math.max(1, Number.parseInt(query.limit, 10) || 50), 500);
  const offset = (page - 1) * limit;
  const where = {};
  for (const field of allowedFilters) {
    const value = query[field];
    if (value !== undefined && value !== null && value !== '') {
      where[field] = value;
    }
  }
  let order = [];
  if (query.sort) {
    const raw = String(query.sort);
    const descending = raw.startsWith('-');
    const field = descending ? raw.slice(1) : raw;
    if (allowedSorts.includes(field)) {
      order = [[field, descending ? 'DESC' : 'ASC']];
    }
  } else if (defaultSort) {
    order = typeof defaultSort === 'string' ? [[defaultSort, 'ASC']] : defaultSort;
  } else {
    order = [['id', 'ASC']];
  }
  return {
    page,
    limit,
    offset,
    where,
    order
  };
}

/***/ },

/***/ 3176
(__unused_webpack___webpack_module__, __webpack_exports__, __webpack_require__) {


// EXPORTS
__webpack_require__.d(__webpack_exports__, {
  A: () => (/* binding */ logger)
});

;// external "winston"

;// external "winston-daily-rotate-file"

// EXTERNAL MODULE: ./src/config/env.mjs + 1 modules
var env = __webpack_require__(8754);
;// external "chalk"

// EXTERNAL MODULE: ./src/config/logger.config.js
var logger_config = __webpack_require__(9021);
;// ./src/shared/utils/logger.js



 // Agregar para colores en terminal

class Logger {
  constructor() {
    this.logger = this.createLogger();
    this.metrics = new Map();
    this.metricsInterval = null;
    if (logger_config/* loggerConfig */.D.metrics.enabled) {
      this.startMetricsCollection();
    }
    this.setupShutdownHandlers();
  }
  setupShutdownHandlers() {
    const cleanup = () => {
      if (this.metricsInterval) {
        clearInterval(this.metricsInterval);
        this.metricsInterval = null;
      }
    };
    process.on('SIGTERM', cleanup);
    process.on('SIGINT', cleanup);
  }

  // Agregar método para correlación
  withCorrelation(correlationId) {
    return {
      info: (message, meta = {}) => this.info(message, {
        ...meta,
        correlationId
      }),
      error: (message, meta = {}) => this.error(message, {
        ...meta,
        correlationId
      }),
      warn: (message, meta = {}) => this.warn(message, {
        ...meta,
        correlationId
      }),
      debug: (message, meta = {}) => this.debug(message, {
        ...meta,
        correlationId
      }),
      logOperation: (operation, phase, details = {}) => this.logOperation(operation, phase, {
        ...details,
        correlationId
      }),
      logModelOperation: (modelName, operation, data = {}) => this.logModelOperation(modelName, operation, {
        ...data,
        correlationId
      }),
      logTransaction: (transactionId, action, details = {}) => this.logTransaction(transactionId, action, {
        ...details,
        correlationId
      }),
      logError: (error, context = {}) => this.logError(error, {
        ...context,
        correlationId
      }),
      logDBTransaction: (operation, status, details = {}) => this.logDBTransaction(operation, status, {
        ...details,
        correlationId
      })
    };
  }

  // Agregar colección de métricas
  startMetricsCollection() {
    this.metricsInterval = setInterval(() => {
      const metrics = {
        timestamp: new Date().toISOString(),
        operationsCount: this.metrics.get('operationsCount') || 0,
        errorCount: this.metrics.get('errorCount') || 0,
        avgResponseTime: this.calculateAverageResponseTime()
      };
      this.debug('Metrics collected', {
        metrics
      });
      this.metrics.clear();
    }, logger_config/* loggerConfig */.D.metrics.interval);
    this.metricsInterval.unref?.();
  }

  // Método para registrar métricas
  recordMetric(name, value) {
    const current = this.metrics.get(name) || 0;
    this.metrics.set(name, current + value);
  }
  createLogFormat() {
    const consoleFormat = __WEBPACK_EXTERNAL_MODULE_winston_default__.format.printf(({
      timestamp,
      level,
      message,
      metadata,
      stack
    }) => {
      // Formato para la consola con colores y mejor estructura
      const levelUpperCase = level.toUpperCase().padEnd(7);
      const coloredLevel = __WEBPACK_EXTERNAL_MODULE_chalk_default__[logger_config/* loggerConfig */.D.levelColors[level]](levelUpperCase);
      const time = __WEBPACK_EXTERNAL_MODULE_chalk_default__.gray(timestamp);
      let log = `${time} ${coloredLevel} │ ${message}`;

      // Agregar metadata si existe
      if (Object.keys(metadata).length > 0 && metadata.metadata !== message) {
        const metadataStr = JSON.stringify(metadata.metadata, null, 2).split('\n').map(line => __WEBPACK_EXTERNAL_MODULE_chalk_default__.gray('│ ') + line).join('\n');
        log += '\n' + metadataStr;
      }

      // Agregar stack trace si existe
      if (stack) {
        const stackStr = stack.split('\n').map(line => __WEBPACK_EXTERNAL_MODULE_chalk_default__.red('│ ') + line).join('\n');
        log += '\n' + stackStr;
      }
      return log;
    });
    const fileFormat = __WEBPACK_EXTERNAL_MODULE_winston_default__.format.printf(({
      timestamp,
      level,
      message,
      metadata,
      stack
    }) => {
      // Formato para archivos (sin colores)
      let log = `${timestamp} [${level.toUpperCase()}] ${message}`;
      if (Object.keys(metadata).length > 0 && metadata.metadata !== message) {
        log += `\nMetadata: ${JSON.stringify(metadata.metadata, null, 2)}`;
      }
      if (stack) {
        log += `\nStack: ${stack}`;
      }
      return log;
    });
    return {
      console: __WEBPACK_EXTERNAL_MODULE_winston_default__.format.combine(__WEBPACK_EXTERNAL_MODULE_winston_default__.format.timestamp({
        format: 'YYYY-MM-DD HH:mm:ss'
      }), __WEBPACK_EXTERNAL_MODULE_winston_default__.format.errors({
        stack: true
      }), __WEBPACK_EXTERNAL_MODULE_winston_default__.format.metadata(), consoleFormat),
      file: __WEBPACK_EXTERNAL_MODULE_winston_default__.format.combine(__WEBPACK_EXTERNAL_MODULE_winston_default__.format.timestamp({
        format: 'YYYY-MM-DD HH:mm:ss'
      }), __WEBPACK_EXTERNAL_MODULE_winston_default__.format.errors({
        stack: true
      }), __WEBPACK_EXTERNAL_MODULE_winston_default__.format.metadata(), __WEBPACK_EXTERNAL_MODULE_winston_default__.format.json(), fileFormat)
    };
  }
  createLogger() {
    const formats = this.createLogFormat();
    const logger = __WEBPACK_EXTERNAL_MODULE_winston_default__.createLogger({
      levels: logger_config/* loggerConfig */.D.logLevels,
      level: env/* envs */.D.MODE === 'development' ? 'debug' : 'info',
      format: formats.file,
      transports: this.createTransports(),
      exitOnError: false
    });

    // Siempre habilitar consola en Docker/Producción para ver logs en contenedores
    logger.add(new __WEBPACK_EXTERNAL_MODULE_winston_default__.transports.Console({
      format: formats.console
    }));
    return logger;
  }
  createTransports() {
    return [new __WEBPACK_EXTERNAL_MODULE_winston_default__.transports.DailyRotateFile({
      filename: 'logs/error-%DATE%.log',
      datePattern: 'YYYY-MM-DD',
      level: 'error',
      maxFiles: '14d',
      maxSize: '20m'
    }), new __WEBPACK_EXTERNAL_MODULE_winston_default__.transports.DailyRotateFile({
      filename: 'logs/combined-%DATE%.log',
      datePattern: 'YYYY-MM-DD',
      maxFiles: '14d',
      maxSize: '20m'
    })];
  }

  // Método para logging de operaciones de negocio
  logOperation(operation, phase, details = {}) {
    const startTime = Date.now();
    const correlationId = details.correlationId || this.generateCorrelationId();
    const baseContext = {
      operation,
      phase,
      correlationId,
      timestamp: new Date().toISOString(),
      environment: env/* envs */.D.MODE,
      ...details
    };
    this.info(`${operation} ${phase}`, baseContext);

    // Registrar métricas
    this.recordMetric('operationsCount', 1);
    this.recordMetric('totalResponseTime', Date.now() - startTime);
  }

  // Método para logging de modelos
  logModelOperation(modelName, operation, data = {}) {
    const context = {
      model: modelName,
      operation,
      timestamp: new Date().toISOString(),
      ...data
    };
    this.debug(`${modelName}.${operation}`, context);
  }
  logDBTransaction(operation, status, details = {}) {
    const context = {
      operation,
      status,
      timestamp: new Date().toISOString(),
      ...details
    };
    this.debug(`DB Transaction: ${operation} ${status}`, context);
  }

  // Métodos de logging mejorados
  error(message, metadata = {}) {
    this.logger.error(message, {
      metadata
    });
  }
  warn(message, metadata = {}) {
    this.logger.warn(message, {
      metadata
    });
  }
  info(message, metadata = {}) {
    this.logger.info(message, {
      metadata
    });
  }
  debug(message, metadata = {}) {
    this.logger.debug(message, {
      metadata
    });
  }

  // Método para logging de transacciones
  logTransaction(transactionId, action, details = {}) {
    this.info(`Transaction ${action}`, {
      transactionId,
      ...details,
      timestamp: new Date().toISOString()
    });
  }

  // Método para logging de errores con contexto
  logError(error, context = {}) {
    const errorDetails = {
      correlationId: context.correlationId || this.generateCorrelationId(),
      message: error.message,
      name: error.name,
      stack: env/* envs */.D.MODE === 'development' ? error.stack : undefined,
      code: error.code,
      ...context
    };

    // Registrar métricas de error
    this.recordMetric('errorCount', 1);
    this.error('Error occurred', errorDetails);
  }

  // Métodos auxiliares
  calculateAverageResponseTime() {
    const total = this.metrics.get('totalResponseTime') || 0;
    const count = this.metrics.get('operationsCount') || 1;
    return total / count;
  }
  generateCorrelationId() {
    return `${Date.now()}-${Math.random().toString(36).substr(2, 9)}`;
  }
}
/* harmony default export */ const logger = (new Logger());

/***/ },

/***/ 8053
(__unused_webpack___webpack_module__, __webpack_exports__, __webpack_require__) {

/* harmony export */ __webpack_require__.d(__webpack_exports__, {
/* harmony export */   C2: () => (/* binding */ updated),
/* harmony export */   kX: () => (/* binding */ success),
/* harmony export */   od: () => (/* binding */ paginated),
/* harmony export */   rq: () => (/* binding */ removed),
/* harmony export */   zu: () => (/* binding */ created)
/* harmony export */ });
/* unused harmony exports serverSideDataTable, error */
function success(res, data, status = 200) {
  return res.status(status).json({
    data
  });
}
function created(res, data, message = 'Creado exitosamente') {
  return res.status(201).json({
    message,
    data
  });
}
function updated(res, data, message = 'Actualizado correctamente') {
  return res.status(200).json({
    message,
    data
  });
}
function removed(res, message = 'Eliminado correctamente') {
  return res.status(200).json({
    message
  });
}
function paginated(res, data, total, page, limit) {
  return res.status(200).json({
    data,
    total,
    page,
    limit
  });
}
function serverSideDataTable(res, draw, recordsTotal, data) {
  return res.status(200).json({
    draw: parseInt(draw, 10) || 0,
    recordsTotal,
    recordsFiltered: recordsTotal,
    data
  });
}
function error(res, msg, status = 400) {
  return res.status(status).json({
    error: msg
  });
}

/***/ },

/***/ 4311
(__unused_webpack___webpack_module__, __webpack_exports__, __webpack_require__) {


// EXPORTS
__webpack_require__.d(__webpack_exports__, {
  _: () => (/* binding */ swaggerSpec)
});

;// external "swagger-jsdoc"

// EXTERNAL MODULE: external "dotenv"
var external_dotenv_ = __webpack_require__(5708);
;// ./src/shared/utils/swagger.js


(0,external_dotenv_.config)();
const options = {
  definition: {
    openapi: '3.0.0',
    info: {
      title: 'API de Mezclas',
      version: '1.0.0',
      description: 'API para el sistema de mezclas',
      contact: {
        name: 'Soporte',
        email: 'soporte@example.com'
      }
    },
    servers: [{
      url: process.env.API_URL || 'http://localhost:3000',
      description: 'Servidor de desarrollo'
    }],
    components: {
      securitySchemes: {
        bearerAuth: {
          type: 'http',
          scheme: 'bearer',
          bearerFormat: 'JWT',
          description: 'Ingrese su token JWT'
        }
      },
      responses: {
        UnauthorizedError: {
          description: 'Token no proporcionado o inválido',
          content: {
            'application/json': {
              schema: {
                type: 'object',
                properties: {
                  message: {
                    type: 'string',
                    example: 'No autorizado'
                  }
                }
              }
            }
          }
        }
      }
    },
    security: [{
      bearerAuth: []
    }]
  },
  apis: ['./src/routes/*.js']
};
const swaggerSpec = __WEBPACK_EXTERNAL_MODULE_swagger_jsdoc_4cc0b3b9_default__(options);

/***/ },

/***/ 997
(__unused_webpack___webpack_module__, __webpack_exports__, __webpack_require__) {

/* harmony export */ __webpack_require__.d(__webpack_exports__, {
/* harmony export */   w: () => (/* binding */ toConflict)
/* harmony export */ });
/* harmony import */ var _CustomError_js__WEBPACK_IMPORTED_MODULE_0__ = __webpack_require__(4835);

function toConflict(error, message) {
  if (error?.name === 'SequelizeUniqueConstraintError') {
    return new _CustomError_js__WEBPACK_IMPORTED_MODULE_0__/* .ConflictError */ .fK(message);
  }
  return error;
}

/***/ },

/***/ 165
(__unused_webpack___webpack_module__, __webpack_exports__, __webpack_require__) {

/* harmony export */ __webpack_require__.d(__webpack_exports__, {
/* harmony export */   g: () => (/* binding */ fechaIsoSchema)
/* harmony export */ });
/* harmony import */ var zod__WEBPACK_IMPORTED_MODULE_0__ = __webpack_require__(2971);

const fechaIsoSchema = zod__WEBPACK_IMPORTED_MODULE_0__.z.string().trim().regex(/^\d{4}-\d{2}-\d{2}$/).refine(value => {
  const date = new Date(`${value}T00:00:00.000Z`);
  return !Number.isNaN(date.getTime()) && date.toISOString().slice(0, 10) === value;
}, 'Fecha inválida');

/***/ }

/******/ });
/************************************************************************/
/******/ // The module cache
/******/ var __webpack_module_cache__ = {};
/******/ 
/******/ // The require function
/******/ function __webpack_require__(moduleId) {
/******/ 	// Check if module is in cache
/******/ 	var cachedModule = __webpack_module_cache__[moduleId];
/******/ 	if (cachedModule !== undefined) {
/******/ 		return cachedModule.exports;
/******/ 	}
/******/ 	// Create a new module (and put it into the cache)
/******/ 	var module = __webpack_module_cache__[moduleId] = {
/******/ 		// no module.id needed
/******/ 		// no module.loaded needed
/******/ 		exports: {}
/******/ 	};
/******/ 
/******/ 	// Execute the module function
/******/ 	__webpack_modules__[moduleId](module, module.exports, __webpack_require__);
/******/ 
/******/ 	// Return the exports of the module
/******/ 	return module.exports;
/******/ }
/******/ 
/************************************************************************/
/******/ /* webpack/runtime/async module */
/******/ (() => {
/******/ 	var hasSymbol = typeof Symbol === "function";
/******/ 	var webpackQueues = hasSymbol ? Symbol("webpack queues") : "__webpack_queues__";
/******/ 	var webpackExports = hasSymbol ? Symbol("webpack exports") : "__webpack_exports__";
/******/ 	var webpackError = hasSymbol ? Symbol("webpack error") : "__webpack_error__";
/******/ 	
/******/ 	var resolveQueue = (queue) => {
/******/ 		if(queue && queue.d < 1) {
/******/ 			queue.d = 1;
/******/ 			queue.forEach((fn) => (fn.r--));
/******/ 			queue.forEach((fn) => (fn.r-- ? fn.r++ : fn()));
/******/ 		}
/******/ 	}
/******/ 	var wrapDeps = (deps) => (deps.map((dep) => {
/******/ 		if(dep !== null && typeof dep === "object") {
/******/ 	
/******/ 			if(dep[webpackQueues]) return dep;
/******/ 			if(dep.then) {
/******/ 				var queue = [];
/******/ 				queue.d = 0;
/******/ 				dep.then((r) => {
/******/ 					obj[webpackExports] = r;
/******/ 					resolveQueue(queue);
/******/ 				}, (e) => {
/******/ 					obj[webpackError] = e;
/******/ 					resolveQueue(queue);
/******/ 				});
/******/ 				var obj = {};
/******/ 	
/******/ 				obj[webpackQueues] = (fn) => (fn(queue));
/******/ 				return obj;
/******/ 			}
/******/ 		}
/******/ 		var ret = {};
/******/ 		ret[webpackQueues] = x => {};
/******/ 		ret[webpackExports] = dep;
/******/ 		return ret;
/******/ 	}));
/******/ 	__webpack_require__.a = (module, body, hasAwait) => {
/******/ 		var queue;
/******/ 		hasAwait && ((queue = []).d = -1);
/******/ 		var depQueues = new Set();
/******/ 		var exports = module.exports;
/******/ 		var currentDeps;
/******/ 		var outerResolve;
/******/ 		var reject;
/******/ 		var promise = new Promise((resolve, rej) => {
/******/ 			reject = rej;
/******/ 			outerResolve = resolve;
/******/ 		});
/******/ 		promise[webpackExports] = exports;
/******/ 		promise[webpackQueues] = (fn) => (queue && fn(queue), depQueues.forEach(fn), promise["catch"](x => {}));
/******/ 		module.exports = promise;
/******/ 		var handle = (deps) => {
/******/ 			currentDeps = wrapDeps(deps);
/******/ 			var fn;
/******/ 			var getResult = () => (currentDeps.map((d) => {
/******/ 	
/******/ 				if(d[webpackError]) throw d[webpackError];
/******/ 				return d[webpackExports];
/******/ 			}))
/******/ 			var promise = new Promise((resolve) => {
/******/ 				fn = () => (resolve(getResult));
/******/ 				fn.r = 0;
/******/ 				var fnQueue = (q) => (q !== queue && !depQueues.has(q) && (depQueues.add(q), q && !q.d && (fn.r++, q.push(fn))));
/******/ 				currentDeps.map((dep) => (dep[webpackQueues](fnQueue)));
/******/ 			});
/******/ 			return fn.r ? promise : getResult();
/******/ 		}
/******/ 		var done = (err) => ((err ? reject(promise[webpackError] = err) : outerResolve(exports)), resolveQueue(queue))
/******/ 		body(handle, done);
/******/ 		queue && queue.d < 0 && (queue.d = 0);
/******/ 	};
/******/ })();
/******/ 
/******/ /* webpack/runtime/define property getters */
/******/ (() => {
/******/ 	// define getter functions for harmony exports
/******/ 	__webpack_require__.d = (exports, definition) => {
/******/ 		for(var key in definition) {
/******/ 			if(__webpack_require__.o(definition, key) && !__webpack_require__.o(exports, key)) {
/******/ 				Object.defineProperty(exports, key, { enumerable: true, get: definition[key] });
/******/ 			}
/******/ 		}
/******/ 	};
/******/ })();
/******/ 
/******/ /* webpack/runtime/hasOwnProperty shorthand */
/******/ (() => {
/******/ 	__webpack_require__.o = (obj, prop) => (Object.prototype.hasOwnProperty.call(obj, prop))
/******/ })();
/******/ 
/******/ /* webpack/runtime/make namespace object */
/******/ (() => {
/******/ 	// define __esModule on exports
/******/ 	__webpack_require__.r = (exports) => {
/******/ 		if(typeof Symbol !== 'undefined' && Symbol.toStringTag) {
/******/ 			Object.defineProperty(exports, Symbol.toStringTag, { value: 'Module' });
/******/ 		}
/******/ 		Object.defineProperty(exports, '__esModule', { value: true });
/******/ 	};
/******/ })();
/******/ 
/************************************************************************/
/******/ 
/******/ // startup
/******/ // Load entry module and return exports
/******/ // This entry module used 'module' so it can't be inlined
/******/ var __webpack_exports__ = __webpack_require__(9100);
/******/ __webpack_exports__ = await __webpack_exports__;
/******/ 
