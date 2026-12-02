import 'dotenv/config';
import * as env from 'env-var';

export const envs = {
  // App
  port: env.get('PORT').default(3000).asPortNumber(),

  // Base de datos
  dbHost: env.get('DB_HOST').required().asString(),
  dbPort: env.get('DB_PORT').required().asPortNumber(),
  dbUsername: env.get('DB_USERNAME').required().asString(),
  dbPassword: env.get('DB_PASSWORD').required().asString(),
  dbName: env.get('DB_NAME').required().asString(),

  // Bcrypt
  bcryptSaltRounds: env.get('BCRYPT_SALT_ROUNDS').default(10).asIntPositive(),

  // Nodemailer / SMTP
  mailHost: env.get('MAIL_HOST').required().asString(),
  mailPort: env.get('MAIL_PORT').required().asPortNumber(),
  mailSecure: env.get('MAIL_SECURE').default('false').asBool(),
  mailUser: env.get('MAIL_USER').required().asString(),
  mailPassword: env.get('MAIL_PASSWORD').required().asString(),
  mailFrom: env.get('MAIL_FROM').required().asString(),

  // AWS S3 (almacenamiento de fotos)
  awsRegion: env.get('AWS_REGION').required().asString(),
  // Opcionales: en EC2 el SDK usa el rol IAM de la instancia (sin llaves en el servidor)
  awsAccessKeyId: env.get('AWS_ACCESS_KEY_ID').asString(),
  awsSecretAccessKey: env.get('AWS_SECRET_ACCESS_KEY').asString(),
  awsS3Bucket: env.get('AWS_S3_BUCKET').required().asString(),

  // Correo de la cuadrilla de mantenimiento
  maintenanceCrewEmail: env.get('MAINTENANCE_CREW_EMAIL').required().asEmailString(),
};
