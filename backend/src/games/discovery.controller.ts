import { Controller, Get, Param, Post, Query, Req, UseGuards } from '@nestjs/common';
import { ApiBearerAuth, ApiOperation, ApiTags } from '@nestjs/swagger';
import { Request } from 'express';
import { AccessTokenGuard } from '../auth/access-token.guard';
import { AuthenticatedUser } from '../auth/auth.types';
import { GamesService } from './games.service';
import { LiveGateway } from './live.gateway';

@ApiTags('game discovery')
@Controller('games')
export class DiscoveryController {
  constructor(private readonly games: GamesService, private readonly live: LiveGateway) {}
  @Get('discover')
  @ApiOperation({ summary: 'Browse published games' })
  discover(@Query('q') query?: string, @Query('category') category?: string, @Query('sort') sort?: string) {
    return this.games.discover({ query, category, sort });
  }
  @Get('code/:code')
  @ApiOperation({ summary: 'Get public game details by join code' })
  getByCode(@Param('code') code: string) { return this.games.getPublicByCode(code); }
  @Post('code/:code/join')
  @UseGuards(AccessTokenGuard)
  @ApiBearerAuth()
  @ApiOperation({ summary: 'Join a published game waiting room' })
  join(@Req() request: Request, @Param('code') code: string) {
    return this.games.joinByCode(request.user as AuthenticatedUser, code).then((result) => { this.live.notifyGame(result.participant.gameId, 'ROSTER_UPDATED'); return result; });
  }
}
