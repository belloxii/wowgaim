import { Module } from '@nestjs/common';
import { DiscoveryController } from './discovery.controller';
import { GamesController } from './games.controller';
import { GamesService } from './games.service';
import { GameSessionsController } from './game-sessions.controller';
import { GameSessionsService } from './game-sessions.service';
import { GamesTimingController } from './games-timing.controller';

@Module({ controllers: [GamesController, GamesTimingController, DiscoveryController, GameSessionsController], providers: [GamesService, GameSessionsService] })
export class GamesModule {}
