import { Module } from '@nestjs/common';
import { GamesController } from './games.controller';
import { GamesService } from './games.service';
import { GamesTimingController } from './games-timing.controller';

@Module({ controllers: [GamesController, GamesTimingController], providers: [GamesService] })
export class GamesModule {}
