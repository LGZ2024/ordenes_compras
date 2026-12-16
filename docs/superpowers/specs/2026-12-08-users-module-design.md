# Módulo de usuarios y RBAC — Diseño

**Fecha:** 2026-12-08
**Estado:** aprobado en conversación; pendiente de revisión del plan
**Plan:** `docs/superpowers/plans/2026-12-08-users-module.md`

## Objetivo

Construir el backend del módulo de usuarios y sus tablas relacionadas sobre Express 5,
Sequelize 6 y MariaDB. Incluye autenticación, CRUD de usuarios, roles, permisos,
asignación de empresas y asignación de permisos a roles.

No se construye UI de administración. La pantalla de login existente se mantiene
funcional y se corrige para enviar el token CSRF.

## Alcance

Tablas incluidas en la primera migración:

1. `empresas`
2. `roles`
3. `usuarios`
4. `usuario_empresas`
5. `modulos`
6. `permisos`
7. `acciones`
8. `rol_permisos`
9. `permiso_acciones`

El resto del esquema de 50 tablas queda fuera de alcance. Se aplicará en módulos
posteriores.

## Decisiones de arquitectura

- **API JSON** bajo `/api`. Sin pantallas EJS nuevas.
- **Migraciones** `.cjs` ejecutadas con Umzug desde `scripts/verify-db.mjs`, que ya
  existe y carga `src/db/migrations/*.cjs`. Se agrega script `db:migrate`.
- **Seeders** `.mjs` en `src/db/seeders/`, ejecutados por un nuevo
  `scripts/seed-db.mjs` con Umzug y almacenamiento `SequelizeMetaSeeders`. Se agrega
  script `db:seed`.
- **Servicios y controladores propios** para usuarios, roles y permisos. No se usa
  `BaseController`/`BaseModel` porque no soportan transacciones, asignaciones ni
  respuestas con la entidad creada. Se reutilizan `response.js`, `pagination.js`,
  `CustomError.js` y `asyncHandler.js`.
- **Autenticación:** JWT HS256 en cookie `access_token` (`httpOnly`, `sameSite=strict`,
  `secure` en producción), expiración 8 horas. Payload:
  `{ id, usuario, rol, rol_id }`. Se reutiliza `authenticate`.
- **Autorización:** nuevo middleware `loadActiveUser` valida que el usuario y su rol
  sigan activos en cada request protegido. `requirePermission(nombre)` valida el
  permiso contra `rol_permisos` y `permisos`.
- **Permisos planos:** el nombre del permiso es la clave de autorización
  (`usuarios:gestionar`, etc.). `modulos`, `acciones` y `permiso_acciones` forman el
  catálogo administrable, pero la autorización usa `permisos.nombre`.
- **Borrado:** `DELETE /api/usuarios/:id` y `DELETE /api/roles/:id` desactivan
  (`activo = false`). No borran filas. `DELETE /api/permisos/:id` solo borra si no
  está asignado a ningún rol; si está asignado responde 409.
- **CSRF:** se conserva el middleware global de doble submit. La vista `main.ejs`
  envía `x-csrf-token` y usa `credentials: 'same-origin'`.
- **Validación:** esquemas Zod en `validation/`. El middleware existente responde 400
  con `VALIDATION_ERROR`.
- **Contraseñas:** bcryptjs existente en el modelo `Usuario`. Ninguna respuesta incluye
  `password`.

## Modelo de datos y relaciones

```
empresas 1---N usuario_empresas N---1 usuarios
roles    1---N usuarios
roles    N---N permisos        (rol_permisos)
permisos N---N modulos         (permiso_acciones, con accion_id)
modulos  N---N acciones        (permiso_acciones, con permiso_id)
```

Asociaciones requeridas en `src/config/modelAssociations.js`:

- `Rol.hasMany(Usuario, { as: 'usuarios' })`
- `Usuario.belongsTo(Rol, { as: 'rol' })`
- `Usuario.belongsToMany(Empresa, { through: UsuarioEmpresa, as: 'empresas' })`
- `Empresa.belongsToMany(Usuario, { through: UsuarioEmpresa, as: 'usuarios' })`
- `Rol.belongsToMany(Permiso, { through: RolPermiso, as: 'permisos' })`
- `Permiso.belongsToMany(Rol, { through: RolPermiso, as: 'roles' })`
- `Permiso.hasMany(PermisoAccion, { as: 'permisoAcciones' })`
- `PermisoAccion.belongsTo(Permiso, { as: 'permiso' })`
- `PermisoAccion.belongsTo(Modulo, { as: 'modulo' })`
- `PermisoAccion.belongsTo(Accion, { as: 'accion' })`
- `Modulo.hasMany(PermisoAccion, { as: 'permisoAcciones' })`
- `Accion.hasMany(PermisoAccion, { as: 'permisoAcciones' })`

## API

### Público

| Método | Ruta                   | Body                 | Respuesta                                           |
| ------ | ---------------------- | -------------------- | --------------------------------------------------- |
| POST   | `/api/usuarios/login`  | `{ user, password }` | 200 `{ message, rol, user }` + cookie; 401 genérico |
| POST   | `/api/usuarios/logout` | —                    | 200, elimina cookie                                 |

`login` usa `loginLimiter`. `user` es el nombre de usuario, no el correo.

### Autenticado

| Método | Ruta               | Respuesta                 |
| ------ | ------------------ | ------------------------- |
| GET    | `/api/usuarios/me` | `{ data: usuarioSeguro }` |

### Usuarios — permiso `usuarios:gestionar`

| Método | Ruta                         | Body / query                                                                                    | Respuesta                                   |
| ------ | ---------------------------- | ----------------------------------------------------------------------------------------------- | ------------------------------------------- |
| GET    | `/api/usuarios`              | `page, limit, activo, rol_id, search`                                                           | `{ data, total, page, limit }`              |
| GET    | `/api/usuarios/:id`          | —                                                                                               | `{ data: usuarioSeguro }`                   |
| POST   | `/api/usuarios`              | `{ nombre_completo, correo?, departamento?, rol_id, usuario, password, activo?, empresa_ids? }` | 201 `{ message, data }`                     |
| PATCH  | `/api/usuarios/:id`          | mismos campos; `password` opcional; `empresa_ids` opcional                                      | 200 `{ message, data }`                     |
| DELETE | `/api/usuarios/:id`          | —                                                                                               | 200, desactiva; 409 si es el usuario actual |
| PUT    | `/api/usuarios/:id/empresas` | `{ empresa_ids: number[] }`                                                                     | 200 `{ message, data: empresas }`           |

`usuarioSeguro` incluye `id`, `nombre_completo`, `correo`, `departamento`, `rol_id`,
`usuario`, `activo`, `created_at`, `updated_at`, `rol` y `empresas`. Nunca `password`.

### Empresas — permiso `usuarios:gestionar`

| Método | Ruta            | Respuesta                   |
| ------ | --------------- | --------------------------- |
| GET    | `/api/empresas` | `{ data: empresasActivas }` |

### Roles — permiso `roles:gestionar`

| Método | Ruta                      | Body / query                         | Respuesta                             |
| ------ | ------------------------- | ------------------------------------ | ------------------------------------- |
| GET    | `/api/roles`              | `page, limit, activo, search`        | paginado                              |
| GET    | `/api/roles/:id`          | —                                    | `{ data: rolConPermisos }`            |
| POST   | `/api/roles`              | `{ nombre, descripcion?, activo? }`  | 201                                   |
| PATCH  | `/api/roles/:id`          | `{ nombre?, descripcion?, activo? }` | 200                                   |
| DELETE | `/api/roles/:id`          | —                                    | 200, desactiva; 409 si tiene usuarios |
| GET    | `/api/roles/:id/permisos` | —                                    | `{ data: permisos }`                  |
| PUT    | `/api/roles/:id/permisos` | `{ permiso_ids: number[] }`          | 200 `{ message, data: permisos }`     |

### Permisos — permiso `permisos:gestionar`

| Método | Ruta                         | Body / query                                                      | Respuesta                         |
| ------ | ---------------------------- | ----------------------------------------------------------------- | --------------------------------- |
| GET    | `/api/permisos`              | `page, limit, search`                                             | paginado con acciones             |
| GET    | `/api/permisos/catalogo`     | —                                                                 | `{ data: { modulos, acciones } }` |
| GET    | `/api/permisos/:id`          | —                                                                 | `{ data: permisoConAcciones }`    |
| POST   | `/api/permisos`              | `{ nombre, descripcion?, acciones?: [{ modulo_id, accion_id }] }` | 201                               |
| PATCH  | `/api/permisos/:id`          | `{ nombre?, descripcion?, acciones? }`                            | 200                               |
| DELETE | `/api/permisos/:id`          | —                                                                 | 200; 409 si está asignado a roles |
| PUT    | `/api/permisos/:id/acciones` | `{ acciones: [{ modulo_id, accion_id }] }`                        | 200                               |

## Seguridad

- Login genérico: usuario inexistente, inactivo, rol inactivo o contraseña incorrecta
  responden el mismo 401 `Credenciales inválidas`.
- `loadActiveUser` impide que un JWT vigente siga funcionando después de desactivar al
  usuario o su rol.
- `requirePermission` responde 403 si falta el permiso.
- No se permite que un usuario se desactive a sí mismo.
- Asignaciones de empresas, permisos de rol y acciones de permiso se hacen en
  transacción: si un ID no existe, no se modifica nada.
- No se registran contraseñas ni tokens en logs.
- Seed de administrador solo desde variables de entorno; sin contraseña por defecto.

## Seeders

Seeder idempotente `20261208000000-users-rbac.mjs`:

- Roles: `admin`, `compras`, `almacen`, `finanzas`.
- Módulos: `usuarios`, `roles`, `permisos`.
- Acciones: `leer`, `crear`, `actualizar`, `eliminar`, `gestionar`.
- Permisos: `usuarios:gestionar`, `roles:gestionar`, `permisos:gestionar`.
- Cada permiso se enlaza a su módulo con la acción `gestionar`.
- Rol `admin` recibe los tres permisos.
- Empresa demo opcional: `SEED_EMPRESA_NOMBRE`; si falta, no se crea.
- Usuario admin opcional: `SEED_ADMIN_USER`, `SEED_ADMIN_PASSWORD`,
  `SEED_ADMIN_EMAIL`, `SEED_ADMIN_NAME`; si falta la contraseña, se omite con warning.
- El usuario admin se asigna a la empresa demo si existe.

## Errores

Se usa el contrato existente:

- 400 `VALIDATION_ERROR` para Zod.
- 401 `UNAUTHORIZED` / `Credenciales inválidas`.
- 403 `FORBIDDEN` / `ACCESO_DENEGADO`.
- 404 `NOT_FOUND`.
- 409 `CONFLICT` para duplicados, auto-desactivación, rol con usuarios o permiso
  asignado.
- 500 manejado por `errorHandler`.

## Estrategia de pruebas

- Unitarias sin DB: esquemas Zod, serialización segura, list query.
- Integración con DB real, guardadas por `RUN_DB_TESTS=1` y ejecutadas con
  `--runInBand`: migración, seeders idempotentes, asociaciones, login, middleware de
  permisos, CRUD y asignaciones.
- La suite completa requiere MariaDB disponible porque los tests de integración
  importan modelos Sequelize al cargar; `RUN_DB_TESTS=1` controla qué aserciones se
  ejecutan, no la conexión.
- `src/__tests__/setup-env.cjs` carga `.env` para que las pruebas de DB tengan
  conexión. Las pruebas de DB usan datos únicos y limpian lo creado.
- Comandos:
  - `npm run db:migrate`
  - `npm run db:seed`
  - `npm test`
  - `cross-env RUN_DB_TESTS=1 node --experimental-vm-modules node_modules/jest/bin/jest.js --runInBand --forceExit`
  - `npm run lint`
  - `npm run format:check`

## Fuera de alcance

- UI de administración, dashboard y vistas nuevas.
- Recuperación de contraseña, refresh tokens, MFA.
- Aplicar las 50 tablas restantes.
- Modificar los 9 modelos con auditoría/paranoid ya implementados.
- Sistema granular de módulos/acciones para autorización (solo catálogo).
- Cambios al modelo `empresas` más allá de asociaciones.

## Criterios de aceptación

1. `npm run db:migrate` crea las 9 tablas y es idempotente.
2. `npm run db:seed` crea roles, catálogo, permisos, admin y empresa demo cuando hay
   variables; ejecutarlo dos veces no duplica datos.
3. Login con admin activo devuelve cookie y datos sin contraseña.
4. Usuario inactivo o rol inactivo no puede iniciar sesión ni usar endpoints
   protegidos con un JWT previo.
5. CRUD de usuarios, roles y permisos respeta permisos y reglas de conflicto.
6. Asignaciones de empresas, permisos de rol y acciones son atómicas.
7. Login sin token CSRF responde 403; con token responde 200.
8. Suite existente y nueva pasa; lint y format pasan.
