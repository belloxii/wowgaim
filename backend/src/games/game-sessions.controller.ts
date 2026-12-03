import { Body, Controller, Get, Param, Post, Req, UseGuards } from '@nestjs/common';
import { ApiBearerAuth, ApiOperation, ApiTags } from '@nestjs/swagger';
import { Request } from 'express';
import { AccessTokenGuard } from '../auth/access-token.guard';
import { AuthenticatedUser } from '../auth/auth.types';
import { SubmitAnswerDto } from './dto/submit-answer.dto';
import { GameSessionsService } from './game-sessions.service';
import { StartGameDto } from './dto/start-game.dto';

@ApiTags('game sessions')
@ApiBearerAuth()
@UseGuards(AccessTokenGuard)
@Controller('games')
export class GameSessionsController {
  constructor(private readonly sessions: GameSessionsService) {}
  @Post(':gameId/start')
  @ApiOperation({ summary: 'Start a published game as its creator' })
  start(@Req() req: Request, @Param('gameId') gameId: string, @Body() dto: StartGameDto) {
    return this.sessions.start(req.user as AuthenticatedUser, gameId, dto?.scheduledStartAt);
  }
  @Post(':gameId/start-now')
  @ApiOperation({ summary: 'Ignore a scheduled countdown and start the game immediately' })
  startNow(@Req() req: Request, @Param('gameId') gameId: string) {
    return this.sessions.startNow(req.user as AuthenticatedUser, gameId);
  }
  @Get(':gameId/session')
  @ApiOperation({ summary: 'Get the authoritative game session snapshot' })
  getState(@Req() req: Request, @Param('gameId') gameId: string) {
    return this.sessions.getState(req.user as AuthenticatedUser, gameId);
  }
  @Get(':gameId/live-leaderboard')
  @ApiOperation({ summary: 'Get the host-only live leaderboard' })
  getLiveLeaderboard(@Req() req: Request, @Param('gameId') gameId: string) {
    return this.sessions.getLiveLeaderboard(req.user as AuthenticatedUser, gameId);
  }
  @Get(':gameId/results')
  @ApiOperation({ summary: 'Get final results, personal answer review, XP and achievements' })
  getResults(@Req() req: Request, @Param('gameId') gameId: string) {
    return this.sessions.getResults(req.user as AuthenticatedUser, gameId);
  }
  @Get(':gameId/leaderboard')
  @ApiOperation({ summary: 'Get the final game leaderboard' })
  getLeaderboard(@Req() req: Request, @Param('gameId') gameId: string) {
    return this.sessions.getLeaderboard(req.user as AuthenticatedUser, gameId);
  }
  @Post(':gameId/answers')
  @ApiOperation({ summary: 'Submit an answer for the active question' })
  submitAnswer(@Req() req: Request, @Param('gameId') gameId: string, @Body() dto: SubmitAnswerDto) {
    return this.sessions.submitAnswer(req.user as AuthenticatedUser, gameId, dto);
  }
}
