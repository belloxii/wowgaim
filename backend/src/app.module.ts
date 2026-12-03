import { Module } from '@nestjs/common';
import { ConfigModule } from '@nestjs/config';
import { HealthController } from './health/health.controller';
import { GamesModule } from './games/games.module';

@Module({
  imports: [ConfigModule.forRoot({ isGlobal: true }), GamesModule],
  controllers: [HealthController],
})
export class AppModule {}
