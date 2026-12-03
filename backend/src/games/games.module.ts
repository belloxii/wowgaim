import { Module } from '@nestjs/common';
import { GamesTimingController } from './games-timing.controller';

@Module({ controllers: [GamesTimingController] })
export class GamesModule {}
