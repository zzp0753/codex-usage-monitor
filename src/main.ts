import 'reflect-metadata';
import { NestFactory } from '@nestjs/core';
import { AppModule } from './app.module';

async function bootstrap() {
  const app = await NestFactory.create(AppModule);
  await app.listen(8787, '127.0.0.1');
  // eslint-disable-next-line no-console
  console.log(`Usage dashboard: http://localhost:8787`);
}

void bootstrap();
