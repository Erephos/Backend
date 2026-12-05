# Backend de prueba

API de Express con Prisma 7 y PostgreSQL. Swagger UI está disponible en
`http://localhost:3000/api-docs`.
Las entradas de la API se validan con schemas Zod definidos en `src/schemas`.

## Preparar el entorno

1. Instala una versión de Node.js compatible con Prisma 7.
2. Instala las dependencias:

   ```powershell
   npm ci
   ```

3. Crea `.env` desde la plantilla solo si todavía no tienes un archivo local:

   ```powershell
   if (-not (Test-Path .env)) { Copy-Item .env.example .env }
   ```

   Abre `.env` y reemplaza `DATABASE_URL` con una URL real de PostgreSQL/Neon
   y `JWT_SECRET` con un secreto aleatorio largo. No ejecutes migraciones con
   los valores de ejemplo. `DATABASE_URL` se usa en tiempo de ejecución. Si tu
   proveedor ofrece una conexión directa, configura también
   `DATABASE_URL_UNPOOLED` para las migraciones.
4. Aplica las migraciones pendientes en desarrollo:

   ```powershell
   npm run db:migrate
   ```

   En despliegues, ejecuta `npm run db:deploy` para aplicar las migraciones
   confirmadas sin crear migraciones nuevas.

5. Inicia el servidor:

   ```powershell
   npm start
   ```

   `npm start` genera Prisma Client automáticamente antes de iniciar Express.
   También puedes generarlo manualmente con `npm run db:generate`.

Abre `http://localhost:3000/api-docs` y usa **Try it out** para llamar las
rutas. Registra una cuenta o inicia sesión para obtener un token; las rutas
protegidas requieren el encabezado `Authorization: Bearer <token>`. Las
operaciones de escritura también requieren que existan sus registros
relacionados; por ejemplo, crea un rol antes de un usuario, y un socio, plan y
usuario antes de una membresía o pago. Los IDs BigInt se envían como texto.

## Cargar datos de prueba con Postman

1. Importa `postman/Backend.postman_collection.json` en Postman.
2. Abre **Collection Runner**, selecciona la colección y carga
   `postman/seed-5-rows.postman-data.json` como archivo de datos.
3. Ejecuta las 5 iteraciones en orden. Se crearán 5 registros por cada tabla,
   incluida `cuentas`; la colección registra una cuenta por iteración y reutiliza
   su token, además de capturar los IDs de las relaciones.

La colección apunta por defecto a `http://localhost:3000`; cambia la variable
`baseUrl` si el servidor usa otra dirección. La carga agrega datos y no limpia
registros existentes.

## Rutas

- `GET /api/health`: comprueba que el servidor responde.
- `GET /api/ready`: comprueba que la base de datos también está disponible.
- `POST /api/auth/registro` (`/api/auth/register`) y
  `POST /api/auth/login`: crean una cuenta o inician sesión y devuelven un token
  JWT. `GET /api/auth/perfil` devuelve la cuenta del token autenticado.
  Requieren que `JWT_SECRET` esté configurado.
- `GET /api/saludo`, `GET /api/yo`, `GET /api/edad/{anio}`: ejercicios.
- Los listados aceptan `page` (por defecto `1`) y `limit` (por defecto `20`,
  máximo `100`) y responden `{ data, page, limit, total }`.
- `GET /api/productos`, `GET /api/productos/{id}`, `POST /api/productos`,
  `PUT /api/productos/{id}`, `PATCH /api/productos/{id}` y
  `DELETE /api/productos/{id}`: CRUD de productos. `nombre` es obligatorio
  al crear; `precio` y `stock` toman 0 por defecto. PUT requiere los tres
  campos y PATCH acepta uno o más. Las lecturas son públicas; crear y actualizar
  requiere autenticación, y eliminar requiere rol `admin`.
- Las operaciones DELETE de los demás recursos también requieren rol `admin`;
  el resto de rutas de recursos requiere autenticación.
- Los recursos clientes, roles, usuarios, socios, planes, membresías y pagos
  tienen operaciones CRUD; los listados también son paginados. Los pagos solo
  se pueden anular mediante `POST /api/pagos/{id}/anular` con `anuladoPorId`
  y `motivoAnulacion`.
- `POST /api/clientes`, `/api/roles`, `/api/usuarios`,
  `/api/socios`, `/api/planes`, `/api/membresias`, `/api/pagos`: creación de
  registros.
- `GET /api-docs`: documentación interactiva Swagger UI.

El comando `npm run seed` reemplaza los datos de ejemplo de varias tablas.
Úsalo solo en una base descartable, nunca en una base con datos que deban
conservarse.
