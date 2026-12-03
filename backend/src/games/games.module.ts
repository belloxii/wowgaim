import { Module } from '@nestjs/common';
import { DiscoveryController } from './discovery.controller';
import { GamesController } from './games.controller';
import { GamesService } from './games.service';
import { GamesTimingController } from './games-timing.controller';

@Module({ controllers: [GamesController, GamesTimingController, DiscoveryController], providers: [GamesService] })
export class GamesModule {}
