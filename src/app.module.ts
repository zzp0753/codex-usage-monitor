import { Module } from '@nestjs/common';
import { ServeStaticModule } from '@nestjs/serve-static';
import { join } from 'node:path';
import { DailyModule } from './daily/daily.module';

@Module({
  imports: [
    ServeStaticModule.forRoot({
      rootPath: join(process.cwd(), 'public'),
      // Keep it minimal: only render the SPA at "/", and let /api/** be handled by controllers.
      // Avoid "exclude" patterns that depend on path-to-regexp syntax across versions.
      renderPath: '/',
    }),
    DailyModule,
  ],
})
export class AppModule {}
