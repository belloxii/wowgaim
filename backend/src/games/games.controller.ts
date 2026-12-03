import { Body, Controller, Get, Param, Patch, Post, Req, UseGuards } from '@nestjs/common';
import { ApiBearerAuth, ApiOperation, ApiTags } from '@nestjs/swagger';
import { Request } from 'express';
import { AccessTokenGuard } from '../auth/access-token.guard';
import { AuthenticatedUser } from '../auth/auth.types';
import { CreateGameDto, UpdateGameDto } from './dto/game.dto';
import { GamesService } from './games.service';

@ApiTags('games')
@ApiBearerAuth()
@UseGuards(AccessTokenGuard)
@Controller('games')
export class GamesController {
  constructor(private readonly games: GamesService) {}

  @Post()
  @ApiOperation({ summary: 'Create a game draft' })
  create(@Req() req: Request, @Body() dto: CreateGameDto) {
    return this.games.create(req.user as AuthenticatedUser, dto);
  }

  @Get('mine')
  @ApiOperation({ summary: 'List the current creator’s games' })
  listMine(@Req() req: Request) {
    return this.games.listMine(req.user as AuthenticatedUser);
  }

  @Get(':gameId')
  @ApiOperation({ summary: 'Get a game draft owned by the current creator' })
  getMine(@Req() req: Request, @Param('gameId') gameId: string) {
    return this.games.getMine(req.user as AuthenticatedUser, gameId);
  }

  @Patch(':gameId')
  @ApiOperation({ summary: 'Update a game draft and its questions' })
  update(@Req() req: Request, @Param('gameId') gameId: string, @Body() dto: UpdateGameDto) {
    return this.games.update(req.user as AuthenticatedUser, gameId, dto);
  }

  @Post(':gameId/publish')
  @ApiOperation({ summary: 'Publish a complete game draft' })
  publish(@Req() req: Request, @Param('gameId') gameId: string) {
    return this.games.publish(req.user as AuthenticatedUser, gameId);
  }
}
