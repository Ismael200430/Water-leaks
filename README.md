# Water Leaks API

API REST construida con **NestJS 11 + TypeScript** para que los ciudadanos reporten
fugas de agua en la via publica. Al crear un reporte, el sistema lo guarda en
PostgreSQL y envia automaticamente un correo de aviso a la cuadrilla de
mantenimiento con los datos de la fuga.

## Stack

- **NestJS 11** (TypeScript)
- **PostgreSQL + TypeORM** (con migraciones, `synchronize: false`)
- **env-var + dotenv** para variables de entorno (`src/config/envs.ts`)
- **bcryptjs** para hasheo de contraseñas
- **nodemailer** para el envio de correos
- Arquitectura por modulos: `module -> controller -> service -> repository`

## Estructura del proyecto

```
src/
 ├─ config/
 │   └─ envs.ts                 # lectura y validacion de variables de entorno
 ├─ database/
 │   ├─ data-source.ts          # DataSource usado por el CLI de TypeORM (migraciones)
 │   └─ migrations/             # migraciones SQL versionadas
 ├─ email/
 │   ├─ email.module.ts
 │   └─ email.service.ts        # transporter de nodemailer + sendEmail(to, subject, template)
 ├─ reports/
 │   ├─ dto/create-report.dto.ts
 │   ├─ entities/report.entity.ts     # tabla WATER_REPORT
 │   ├─ templates/report.template.ts  # generateReportTemplate(dto)
 │   ├─ reports.controller.ts   # POST /reports, GET /reports
 │   ├─ reports.service.ts
 │   ├─ reports.repository.ts
 │   └─ reports.module.ts
 ├─ users/
 │   ├─ dto/create-user.dto.ts
 │   ├─ entities/user.entity.ts # tabla SYSTEM_USER
 │   ├─ users.service.ts
 │   ├─ users.repository.ts
 │   └─ users.module.ts
 ├─ auth/
 │   ├─ dto/login.dto.ts
 │   ├─ auth.controller.ts      # POST /auth/register, POST /auth/login
 │   ├─ auth.service.ts
 │   └─ auth.module.ts
 ├─ app.module.ts
 └─ main.ts
```

## Instalacion

```bash
npm install
```

## Configuracion

1. Copia `.env.example` a `.env` y completa los valores:

```bash
cp .env.example .env
```

2. Variables relevantes:

| Variable | Descripcion |
|---|---|
| `DB_HOST`, `DB_PORT`, `DB_USERNAME`, `DB_PASSWORD`, `DB_NAME` | Conexion a PostgreSQL |
| `BCRYPT_SALT_ROUNDS` | Rondas de sal para bcryptjs (default 10) |
| `MAIL_HOST`, `MAIL_PORT`, `MAIL_SECURE`, `MAIL_USER`, `MAIL_PASSWORD`, `MAIL_FROM` | Credenciales SMTP para nodemailer |
| `MAINTENANCE_CREW_EMAIL` | Correo destino de la cuadrilla de mantenimiento |

> Si usas Gmail como SMTP, `MAIL_PASSWORD` debe ser una **contraseña de
> aplicacion**, no la contraseña normal de la cuenta.

## Base de datos y migraciones

Crea la base de datos vacia en PostgreSQL (`DB_NAME`) y despues corre las
migraciones (las tablas se crean por migracion, nunca por `synchronize`):

```bash
npm run migration:run
```

Otros comandos utiles:

```bash
# generar una nueva migracion a partir de cambios en las entidades
npm run migration:generate -- src/database/migrations/NombreDeLaMigracion

# revertir la ultima migracion aplicada
npm run migration:revert
```

## Ejecucion

```bash
# modo desarrollo (watch)
npm run start:dev

# build + produccion
npm run build
npm run start:prod
```

La API queda disponible en `http://localhost:3000` (o el `PORT` configurado).

## Endpoints

### Reportes de fugas

**POST `/reports`** — crea un reporte, lo guarda en `WATER_REPORT` y envia el
correo de aviso a la cuadrilla de mantenimiento.

```json
{
  "address": "Calle Hidalgo #123, Col. Centro",
  "description": "Fuga constante saliendo de la coladera, se junta un charco grande",
  "severity": "high",
  "reporterPhone": "477-123-4567"
}
```

**GET `/reports`** — lista todos los reportes registrados.

### Autenticacion

**POST `/auth/register`** — registra un usuario del sistema (contraseña
hasheada con bcryptjs antes de guardarse).

```json
{
  "name": "Juan Perez",
  "email": "juan.perez@municipio.gob.mx",
  "password": "secreta123",
  "isNotificationEnabled": true
}
```

**POST `/auth/login`** — valida credenciales. Si el correo no existe o la
contraseña no coincide, responde `400 Bad Request` con un mensaje claro
("Credenciales invalidas").

```json
{
  "email": "juan.perez@municipio.gob.mx",
  "password": "secreta123"
}
```

## Notas de diseño

- Las contraseñas nunca se devuelven en las respuestas de `/auth/login`.
- El envio de correo se intenta despues de guardar el reporte; si el correo
  falla, el reporte ya quedo guardado (no se pierde la informacion del
  ciudadano) y el error queda registrado en el log del servidor.
- `synchronize` esta deshabilitado a proposito: todo cambio de esquema debe
  pasar por una migracion versionada.
