import { ConfigService } from '@nestjs/config';
import { DataSource } from 'typeorm';

export async function dropDatabase(configService: ConfigService): Promise<void> {
  // create the connection
  // drop all tables
  // close the connection

  const AppDataSource = await new DataSource({
    type: 'postgres',
    synchronize: configService.get('database.synchronize'),
    port: configService.get('database.port'),
    username: configService.get('database.username'),
    password: configService.get('database.password'),
    host: configService.get('database.host'),
    database: configService.get('database.database'),
  }).initialize()

  await AppDataSource.dropDatabase()
  await AppDataSource.destroy()
}