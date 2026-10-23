# AguaFix - API de reportes de fugas de agua

API REST (**NestJS 11 + TypeScript**) para que los ciudadanos reporten fugas de agua en la via publica.
Al crear un reporte el sistema sube la **foto de la fuga a S3**, guarda el reporte en PostgreSQL y envia un
**correo a la cuadrilla de mantenimiento** con los datos y la foto. La API se distribuye como **imagen de Docker**
publicada automaticamente en Docker Hub con **GitHub Actions**.

## Stack

- NestJS 11, PostgreSQL + TypeORM (migraciones, `synchronize: false`)
- `env-var` + `dotenv` (`src/config/envs.ts`), `bcryptjs`, `nodemailer`
- `@aws-sdk/client-s3` (StorageModule)
- Docker (`node:22-alpine`), GitHub Actions
- Arquitectura por modulos: `module -> controller -> service -> repository`

## Estructura

```
src/
 ├─ config/envs.ts                 # variables de entorno (env-var + dotenv)
 ├─ database/
 │   ├─ data-source.ts             # DataSource para el CLI de TypeORM
 │   └─ migrations/                # CreateInitialTables + AddPhotoUrlToWaterReport
 ├─ storage/                       # StorageModule / StorageService.uploadFile(file, folder)
 ├─ email/                         # EmailService.sendEmail(to, subject, template)
 ├─ reports/                       # WATER_REPORT, POST/GET /reports, plantilla del correo
 ├─ users/                         # SYSTEM_USER
 ├─ auth/                          # POST /auth/register, POST /auth/login
 ├─ app.module.ts
 └─ main.ts
Dockerfile · .dockerignore · compose.yaml · .github/workflows/docker-publish.yml
bruno/                             # coleccion de Bruno para probar la API
```

## Variables de entorno

Copia `.env.example` a `.env` y llena los valores. **El `.env` nunca se sube a Git ni entra a la imagen de Docker.**

| Variable | Descripcion |
|---|---|
| `DB_HOST`, `DB_PORT`, `DB_USERNAME`, `DB_PASSWORD`, `DB_NAME` | PostgreSQL |
| `MAIL_HOST`, `MAIL_PORT`, `MAIL_SECURE`, `MAIL_USER`, `MAIL_PASSWORD`, `MAIL_FROM` | SMTP (Gmail: contraseña de aplicacion) |
| `MAINTENANCE_CREW_EMAIL` | Correo que recibe el aviso |
| `AWS_REGION`, `AWS_ACCESS_KEY_ID`, `AWS_SECRET_ACCESS_KEY`, `AWS_S3_BUCKET` | Bucket de S3 |
| `DOCKER_USER` | Tu usuario de Docker Hub (lo usa `compose.yaml`) |

## Bucket de S3

1. Crea un bucket en la misma region que `AWS_REGION`.
2. En **Permissions → Block public access** desactiva el bloqueo (al menos "Block public access to buckets and objects granted through new public bucket policies").
3. Agrega esta **Bucket policy** para que las fotos de `reports/` se puedan ver (necesario para que la foto se vea en el correo):

```json
{
  "Version": "2012-10-17",
  "Statement": [
    {
      "Sid": "PublicReadReportPhotos",
      "Effect": "Allow",
      "Principal": "*",
      "Action": "s3:GetObject",
      "Resource": "arn:aws:s3:::NOMBRE-DE-TU-BUCKET/reports/*"
    }
  ]
}
```

4. Crea un usuario IAM con permiso `s3:PutObject` sobre `arn:aws:s3:::NOMBRE-DE-TU-BUCKET/reports/*` y usa su Access Key en el `.env`.

## Ejecucion local (sin Docker)

```bash
npm install
cp .env.example .env        # Windows: copy .env.example .env
npm run migration:run       # crea/actualiza las tablas
npm run start:dev
```

## Ejecucion con Docker Compose (imagen publicada en Docker Hub)

Con el `.env` lleno (incluyendo `DOCKER_USER`):

```bash
docker compose pull
docker compose up -d
```

Levanta PostgreSQL y la API (`<DOCKER_USER>/aguafix:latest`). La API corre las migraciones pendientes al arrancar.

## CI/CD: GitHub Actions → Docker Hub

El workflow `.github/workflows/docker-publish.yml` se ejecuta en cada push a `main`: hace login en Docker Hub, construye la imagen y la publica como `<usuario>/aguafix:latest`.

Configura en GitHub: **Settings → Secrets and variables → Actions → New repository secret**:

- `DOCKER_USER`: tu usuario de Docker Hub
- `DOCKER_PASSWORD`: un **Access Token** de Docker Hub (Account settings → Personal access tokens, permiso Read & Write)

## Endpoints

### `POST /reports` (multipart/form-data)

| Campo | Tipo |
|---|---|
| `address` | texto |
| `description` | texto |
| `severity` | `low` / `medium` / `high` |
| `reporterPhone` | texto |
| `photo` | archivo de imagen (obligatorio, max 5 MB) |

Sube la foto a `reports/` en S3, guarda el reporte con `photoUrl` y envia el correo con la foto. Sin foto → `400 Bad Request`.

### `GET /reports`

Lista los reportes, incluyendo `photoUrl` y `repairPhotoUrl` (esta ultima es `null` hasta que exista una foto de reparacion).

### `POST /auth/register` · `POST /auth/login`

Igual que el primer parcial (password con bcryptjs; credenciales invalidas → `400` "Credenciales invalidas").

## Notas

- Si el correo falla, el reporte ya quedo guardado y solo se registra el error en el log.
- Las migraciones existentes del primer parcial no se tocan; la foto se agrega con una migracion nueva (`AddPhotoUrlToWaterReport`). Los reportes viejos quedan con `photo_url` vacio.
