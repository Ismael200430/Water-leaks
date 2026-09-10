import 'reflect-metadata';
import { DataSource } from 'typeorm';
import { envs } from '../config/envs';
import { Report } from '../reports/entities/report.entity';
import { User } from '../users/entities/user.entity';

// DataSource usado exclusivamente por el CLI de TypeORM
// (generar/correr/revertir migraciones). La app en runtime
// usa la config definida en app.module.ts vía TypeOrmModule.forRoot.
export const AppDataSource = new DataSource({
  type: 'postgres',
  host: envs.dbHost,
  port: envs.dbPort,
  username: envs.dbUsername,
  password: envs.dbPassword,
  database: envs.dbName,
  synchronize: false,
  entities: [Report, User],
  migrations: [__dirname + '/migrations/*{.ts,.js}'],
});
