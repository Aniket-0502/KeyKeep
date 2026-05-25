import 'dotenv/config';
import { DataSource } from 'typeorm';

const port = Number(process.env.DB_PORT ?? 5432);

export default new DataSource({
  type: 'postgres',
  host: process.env.DB_HOST ?? 'localhost',
  port,
  username: process.env.DB_USERNAME ?? 'keykeep',
  password: process.env.DB_PASSWORD ?? 'keykeep_dev_password',
  database: process.env.DB_NAME ?? 'keykeep_dev',
  entities: [__dirname + '/../**/*.entity{.ts,.js}'],
  migrations: [__dirname + '/migrations/*{.ts,.js}'],
  synchronize: false,
});