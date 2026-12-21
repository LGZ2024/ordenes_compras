# Deploy Plesk — Órdenes de Compra

La app corre en Plesk vía Passenger (`_passenger.cjs` → `dist/bundle.mjs`).
El bundle va commiteado: si el deploy es pull + restart, no requiere rebuild en servidor.

## 1. Variables de entorno (panel Plesk, no .env)

Con `PLESK_MODE=true` la app lee **solo** variables del proceso (Passenger), no el `.env`:

| Variable | Obligatoria | Nota |
|---|---|---|
| `NODE_ENV` | Sí | `production` |
| `PLESK_MODE` | Sí | `true` |
| `PLESK_PORT` / `PORT` | Sí | Passenger asigna `PORT`; `deploy.config` lee `PORT || PLESK_PORT` |
| `DB_HOST`, `DB_USER`, `DB_PASSWORD`, `DB_NAME` | Sí | Credenciales MySQL de la app |
| `DB_SSL_ENABLED` | No | `true` si la BD exige SSL |
| `SECRET_JWT_KEY` | Sí | Mínimo 32 caracteres (si no, la app no arranca): `crypto.randomBytes(64).toString('hex')` |
| `EMAIL_USER`, `EMAIL_PASSWORD` | Si se usa envío de orden por correo | SMTP del proveedor de correo |
| `CORS_ORIGINS` | No | Vacío en prod = same-origin |
| `SEED_ADMIN_PASSWORD` | Sí, en el primer seed | Mínimo 8 caracteres; sin él el seeder omite al admin y en producción el seed aborta (ver `.env.example`) |
| `SEED_ADMIN_USER`, `SEED_EMPRESA_NOMBRE` | Recomendadas | Usuario admin inicial y empresa semilla |

Verificación previa opcional: `npm run verify:plesk` (falla rápido si falta algo crítico).

## 2. Pasos de deploy

```bash
git pull origin main
npm ci --only=production   # solo si cambió package.json (sin deps nuevas desde dic-2026: opcional)
npm run db:migrate         # idempotente; crea tablas nuevas y columnas
npm run db:seed            # idempotente; omite seeders demo *.seed.mjs por diseño
```

Luego reiniciar la app Node en Plesk (botón restart de la app o el servicio Passenger).

> El `db:seed` ya no incluye los demo (`*.seed.mjs`): en prod solo corren los
> 13 seeders de permisos/catálogos. No correrlos a mano salvo recuperación.
> Permisos nuevos de módulos futuros: registrarlos en
> `src/shared/permisos/otorgarPermisosAdmin.js` y correr `npm run db:grant-admin`.

## 3. Smoke post-deploy

1. Abrir `/` → debe responder login (HTTP 200).
2. Login admin → `/app` muestra landings de todos los módulos.
3. Éstas son las rutas nuevas de dic-2026, verificar que cargan: `/app/inventario`, `/app/inventario-solicitudes`, `/app/pagos`.
4. En Órdenes → Detalle, botón «Descargar PDF» y sección Documentos adjuntos en Facturas/Pagos.

## 4. Rollback

El bundle va versionado: `git revert <commit>` (o checkout del commit anterior) + restart.
Las migraciones son **forward-only** (down fail-closed por diseño): revertir código no
borra tablas/columnas nuevas; son aditivas e inocuas para la versión anterior.

## 5. Notas operativas

- **Adjuntos**: viven en `uploads/facturas|ordenes|pagos/{idEntidad}/` bajo la raíz del repo.
  Respaldar esa carpeta junto con la BD. La carpeta `tmp/` (uploads temporales) es desechable.
- **Logs**: `logs/` (winston rotativo) y `logs/passenger.log` (arranque Passenger).
- **Service worker**: cada cambio de JS/CSS lleva bump en `public/service-worker.js`;
  usuarios con SW viejo ven la versión anterior hasta que el navegador actualiza.
- **Tests pre-deploy** (local): `npm run verify` (env+lint+format+unit) y con BD
  `$env:RUN_DB_TESTS='1'; npm test -- -w 1` (serial, ~2 min).
