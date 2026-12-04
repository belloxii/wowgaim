import { Module } from '@nestjs/common';
import { AuthModule } from '../auth/auth.module';
import { LiveGateway } from './live.gateway';
import { DiscoveryController } from './discovery.controller';
import { GamesController } from './games.controller';
import { GamesService } from './games.service';
import { GameSessionsController } from './game-sessions.controller';
import { GameSessionsService } from './game-sessions.service';
import { GamesTimingController } from './games-timing.controller';

@Module({ imports: [AuthModule], controllers: [GamesController, GamesTimingController, DiscoveryController, GameSessionsController], providers: [GamesService, GameSessionsService, LiveGateway], exports: [LiveGateway] })
export class GamesModule {}
