import { BadRequestException, ConflictException, ForbiddenException, Injectable, NotFoundException } from '@nestjs/common';
import { GameSessionStatus, GameStatus, Prisma } from '@prisma/client';
import { AuthenticatedUser } from '../auth/auth.types';
import { PrismaService } from '../prisma/prisma.service';
import { LiveGateway } from './live.gateway';
import { SubmitAnswerDto } from './dto/submit-answer.dto';

const REVEAL_MS = 3000;
const sessionInclude = {
  game: {
    include: {
      creator: { select: { id: true, username: true, displayName: true } },
      questions: { orderBy: { position: 'asc' as const }, include: {
        options: { orderBy: { position: 'asc' as const } },
      } },
    },
  },
} satisfies Prisma.GameSessionInclude;

@Injectable()
export class GameSessionsService {
  constructor(private readonly prisma: PrismaService, private readonly live: LiveGateway) {}

  async start(user: AuthenticatedUser, gameId: string, scheduledStartAt?: string) {
    const game = await this.prisma.game.findUnique({
      where: { id: gameId },
      include: { _count: { select: { participants: true } }, session: true },
    });
    if (!game) throw new NotFoundException('Game not found.');
    if (game.creatorId !== user.userId) throw new ForbiddenException('Only the game host can start this game.');
    if (game.status !== GameStatus.PUBLISHED) throw new BadRequestException('Only published games can be started.');
    if (game._count.participants < 1) throw new BadRequestException('At least one player must join before the game can start.');
    if (game.session) return this.getState(user, gameId);
    const startsAt = scheduledStartAt ? new Date(scheduledStartAt) : new Date();
    if (scheduledStartAt && startsAt.getTime() <= Date.now()) throw new BadRequestException('Choose a start time in the future.');
    if (scheduledStartAt && startsAt.getTime() > Date.now() + 24 * 60 * 60 * 1000) throw new BadRequestException('Scheduled starts must be within the next 24 hours.');
    try {
      await this.prisma.gameSession.create({ data: { gameId, startedAt: startsAt } });
      this.live.notifyGame(gameId, 'SESSION_STARTED');
    } catch (error) {
      if (!(error instanceof Prisma.PrismaClientKnownRequestError) || error.code !== 'P2002') throw error;
    }
    return this.getState(user, gameId);
  }


  async startNow(user: AuthenticatedUser, gameId: string) {
    const session = await this.prisma.gameSession.findUnique({
      where: { gameId }, include: { game: { select: { creatorId: true, status: true } } },
    });
    if (!session) throw new NotFoundException('This game has not been scheduled or started.');
    if (session.game.creatorId !== user.userId) throw new ForbiddenException('Only the game host can start this game.');
    if (session.game.status !== GameStatus.PUBLISHED) throw new ForbiddenException('This game has been suspended.');
    if (session.status !== GameSessionStatus.ACTIVE) throw new ConflictException('This game has already finished.');
    const now = new Date();
    if (session.startedAt.getTime() > now.getTime()) {
      await this.prisma.gameSession.updateMany({
        where: { id: session.id, status: GameSessionStatus.ACTIVE, startedAt: { gt: now } },
        data: { startedAt: now },
      });
      this.live.notifyGame(gameId, 'SESSION_STARTED');
    }
    return this.getState(user, gameId);
  }

  async getState(user: AuthenticatedUser, gameId: string) {
    const session = await this.prisma.gameSession.findUnique({ where: { gameId }, include: sessionInclude });
    if (!session) throw new NotFoundException('This game has not started yet.');
    if (session.game.status !== GameStatus.PUBLISHED) throw new ForbiddenException('This game has been suspended.');
    const participant = await this.prisma.gameParticipant.findUnique({
      where: { gameId_userId: { gameId, userId: user.userId } },
    });
    const isHost = session.game.creatorId === user.userId;
    if (!isHost && !participant) throw new ForbiddenException('Join this game before viewing its live session.');

    const now = new Date();
    if (now.getTime() < session.startedAt.getTime()) {
      return {
        sessionId: session.id, gameId, gameTitle: session.game.title, format: session.game.format,
        status: 'COUNTDOWN' as const, startedAt: session.startedAt, serverTime: now, isHost,
        questionNumber: null, questionCount: session.game.questions.length, question: null,
        questionStartedAt: null, questionEndsAt: null,
        remainingMs: session.startedAt.getTime() - now.getTime(),
        yourAnswer: null, score: 0, correctCount: 0, responseTimeMs: 0, reveal: null,
      };
    }
    const elapsed = Math.max(0, now.getTime() - session.startedAt.getTime());
    let cursor = 0;
    let activeIndex = -1;
    let phase: 'QUESTION' | 'REVEAL' | 'COMPLETED' = 'COMPLETED';
    let questionStartMs = 0;
    let questionEndMs = 0;
    for (let index = 0; index < session.game.questions.length; index += 1) {
      const question = session.game.questions[index];
      questionStartMs = cursor;
      questionEndMs = cursor + question.durationSeconds * 1000;
      if (elapsed < questionEndMs) { activeIndex = index; phase = 'QUESTION'; break; }
      if (elapsed < questionEndMs + REVEAL_MS) { activeIndex = index; phase = 'REVEAL'; break; }
      cursor = questionEndMs + REVEAL_MS;
    }

    const totalMs = session.game.questions.reduce((sum, q) => sum + q.durationSeconds * 1000, 0) + session.game.questions.length * REVEAL_MS;
    if (elapsed >= totalMs && session.status !== GameSessionStatus.COMPLETED) {
      await this.prisma.gameSession.update({ where: { id: session.id }, data: { status: GameSessionStatus.COMPLETED, completedAt: now } });
      phase = 'COMPLETED'; activeIndex = -1;
      this.live.notifyGame(gameId, 'SESSION_COMPLETED');
    } else if (session.status === GameSessionStatus.COMPLETED) { phase = 'COMPLETED'; activeIndex = -1; }

    if (phase === 'COMPLETED') await this.finalizeSession(session.id);

    const submissions = participant ? await this.prisma.gameAnswerSubmission.findMany({
      where: { sessionId: session.id, participantId: participant.id },
      include: { question: { select: { position: true } } },
    }) : [];
    const closedThrough = phase === 'COMPLETED' ? session.game.questions.length - 1 : phase === 'REVEAL' ? activeIndex : activeIndex - 1;
    const scored = submissions.filter((answer) => answer.question.position <= closedThrough);
    const score = scored.reduce((sum, answer) => sum + answer.points, 0);
    const correctCount = scored.filter((answer) => answer.isCorrect).length;
    const responseTimeMs = scored.reduce((sum, answer) => sum + answer.responseTimeMs, 0);

    const question = activeIndex >= 0 ? session.game.questions[activeIndex] : null;
    const questionStartedAt = question ? new Date(session.startedAt.getTime() + questionStartMs) : null;
    const questionEndsAt = question ? new Date(session.startedAt.getTime() + questionEndMs) : null;
    const ownAnswer = question && participant ? submissions.find((answer) => answer.questionId === question.id) : undefined;
    const base = {
      sessionId: session.id, gameId, gameTitle: session.game.title, format: session.game.format,
      status: phase, startedAt: session.startedAt, serverTime: now, isHost,
      questionNumber: activeIndex >= 0 ? activeIndex + 1 : null,
      questionCount: session.game.questions.length,
      question: question ? {
        id: question.id, prompt: question.prompt, imageUrl: question.imageUrl,
        options: question.options.map((option) => ({ id: option.id, text: option.text })),
      } : null,
      questionStartedAt, questionEndsAt,
      remainingMs: phase === 'QUESTION' && questionEndsAt ? Math.max(0, questionEndsAt.getTime() - now.getTime()) : 0,
      yourAnswer: ownAnswer ? { selectedOptionId: ownAnswer.selectedOptionId, receivedAt: ownAnswer.receivedAt } : null,
      score, correctCount, responseTimeMs,
    };
    if (phase === 'REVEAL' && question) {
      const correct = question.options.find((option) => option.isCorrect);
      return { ...base, reveal: {
        correctOptionId: correct?.id ?? null, correctAnswer: correct?.text ?? null,
        yourAnswerText: ownAnswer ? question.options.find((option) => option.id === ownAnswer.selectedOptionId)?.text ?? null : null,
        isCorrect: ownAnswer?.isCorrect ?? false, pointsEarned: ownAnswer?.points ?? 0,
        explanation: question.explanation,
      } };
    }
    return { ...base, reveal: null };
  }

  async submitAnswer(user: AuthenticatedUser, gameId: string, dto: SubmitAnswerDto) {
    const session = await this.prisma.gameSession.findUnique({ where: { gameId }, include: sessionInclude });
    if (!session) throw new NotFoundException('This game has not started yet.');
    if (session.game.status !== GameStatus.PUBLISHED) throw new ForbiddenException('This game has been suspended.');
    if (session.status !== GameSessionStatus.ACTIVE) throw new ConflictException('This game has already finished.');
    const participant = await this.prisma.gameParticipant.findUnique({ where: { gameId_userId: { gameId, userId: user.userId } } });
    if (!participant) throw new ForbiddenException('Join this game before submitting an answer.');

    const now = new Date();
    const elapsed = now.getTime() - session.startedAt.getTime();
    let cursor = 0;
    let activeQuestion: (typeof session.game.questions)[number] | undefined;
    let questionStartMs = 0;
    for (const question of session.game.questions) {
      const start = cursor;
      const end = start + question.durationSeconds * 1000;
      if (elapsed >= start && elapsed < end) { activeQuestion = question; questionStartMs = start; break; }
      cursor = end + REVEAL_MS;
    }
    if (!activeQuestion) {
      const totalMs = session.game.questions.reduce((sum, q) => sum + q.durationSeconds * 1000, 0) + session.game.questions.length * REVEAL_MS;
      if (elapsed >= totalMs) await this.prisma.gameSession.update({ where: { id: session.id }, data: { status: GameSessionStatus.COMPLETED, completedAt: now } });
      throw new ConflictException('The question is no longer accepting answers.');
    }
    if (activeQuestion.id !== dto.questionId) throw new ConflictException('That question is no longer active.');
    const option = activeQuestion.options.find((item) => item.id === dto.selectedOptionId);
    if (!option) throw new BadRequestException('Select one of the options belonging to the active question.');
    const exists = await this.prisma.gameAnswerSubmission.findUnique({
      where: { sessionId_participantId_questionId: { sessionId: session.id, participantId: participant.id, questionId: activeQuestion.id } },
    });
    if (exists) throw new ConflictException('You have already submitted an answer for this question.');
    try {
      const receivedAt = new Date();
      const responseTimeMs = Math.max(0, receivedAt.getTime() - (session.startedAt.getTime() + questionStartMs));
      await this.prisma.gameAnswerSubmission.create({ data: {
        sessionId: session.id, participantId: participant.id, questionId: activeQuestion.id,
        selectedOptionId: option.id, isCorrect: option.isCorrect, points: option.isCorrect ? 1000 : 0,
        responseTimeMs, receivedAt,
      } });
      this.live.notifyGame(gameId, 'ANSWER_SUBMITTED');
      return { accepted: true, receivedAt, responseTimeMs };
    } catch (error) {
      if (error instanceof Prisma.PrismaClientKnownRequestError && error.code === 'P2002') {
        throw new ConflictException('You have already submitted an answer for this question.');
      }
      throw error;
    }
  }

  private async finalizeSession(sessionId: string) {
    const session = await this.prisma.gameSession.findUnique({
      where: { id: sessionId },
      include: {
        game: { include: { questions: { select: { id: true, position: true } }, participants: { include: { user: true } } } },
      },
    });
    if (!session) throw new NotFoundException('Game session not found.');
    const submissions = await this.prisma.gameAnswerSubmission.findMany({ where: { sessionId } });
    const rows = session.game.participants.map((participant) => {
      const answers = submissions.filter((answer) => answer.participantId === participant.id);
      return {
        participant,
        score: answers.reduce((sum, answer) => sum + answer.points, 0),
        correctCount: answers.filter((answer) => answer.isCorrect).length,
        responseTimeMs: answers.reduce((sum, answer) => sum + answer.responseTimeMs, 0),
      };
    }).sort((a, b) =>
      b.score - a.score ||
      a.responseTimeMs - b.responseTimeMs ||
      a.participant.joinedAt.getTime() - b.participant.joinedAt.getTime() ||
      a.participant.id.localeCompare(b.participant.id),
    );

    await this.prisma.$transaction(async (tx) => {
      const claim = await tx.gameSession.updateMany({
        where: { id: sessionId, finalizedAt: null },
        data: { finalizedAt: new Date() },
      });
      if (claim.count === 0) return;
      for (let index = 0; index < rows.length; index += 1) {
        const row = rows[index];
        const rank = index + 1;
        const isWinner = rank === 1 && row.score > 0;
        const xpAwarded = 25 + row.correctCount * 10 + (isWinner ? 50 : 0);
        await tx.gameResult.create({
          data: {
            sessionId, participantId: row.participant.id, rank, score: row.score,
            correctCount: row.correctCount, responseTimeMs: row.responseTimeMs,
            xpAwarded, isWinner,
          },
        });
        await tx.xpTransaction.create({
          data: { userId: row.participant.userId, sessionId, amount: xpAwarded, reason: 'GAME_COMPLETED' },
        });
        await tx.user.update({ where: { id: row.participant.userId }, data: { xpTotal: { increment: xpAwarded } } });
        const achievements: { userId: string; achievementKey: string; title: string; description: string; icon: string }[] = [];
        const completedGames = await tx.gameResult.count({ where: { participant: { userId: row.participant.userId } } });
        if (completedGames === 1) achievements.push({
          userId: row.participant.userId, achievementKey: 'FIRST_GAME',
          title: 'First Game', description: 'Completed your first game.', icon: '🎮',
        });
        if (isWinner) achievements.push({
          userId: row.participant.userId, achievementKey: 'FIRST_WIN',
          title: 'First Win', description: 'Won a game for the first time.', icon: '🏆',
        });
        if (row.correctCount === session.game.questions.length) achievements.push({
          userId: row.participant.userId, achievementKey: 'PERFECT_GAME',
          title: 'Perfect Game', description: 'Answered every question correctly.', icon: '💯',
        });
        if (achievements.length) await tx.userAchievement.createMany({ data: achievements, skipDuplicates: true });
      }
    });
  }

  async getResults(user: AuthenticatedUser, gameId: string) {
    const session = await this.prisma.gameSession.findUnique({
      where: { gameId },
      include: {
        game: {
          include: {
            creator: { select: { id: true, username: true, displayName: true } },
            questions: { orderBy: { position: 'asc' }, include: { options: { orderBy: { position: 'asc' } } } },
            participants: { include: { user: { select: { id: true, username: true, displayName: true, avatarUrl: true } } } },
          },
        },
      },
    });
    if (!session) throw new NotFoundException('Game session not found.');
    const participant = session.game.participants.find((item) => item.userId === user.userId);
    const isHost = session.game.creatorId === user.userId;
    if (!participant && !isHost) throw new ForbiddenException('Join this game to view its results.');
    if (session.status !== GameSessionStatus.COMPLETED) {
      await this.getState(user, gameId);
      const latest = await this.prisma.gameSession.findUnique({ where: { id: session.id }, select: { status: true } });
      if (latest?.status !== GameSessionStatus.COMPLETED) throw new ConflictException('Final results are available after the game has ended.');
    }
    await this.finalizeSession(session.id);
    const results = await this.prisma.gameResult.findMany({
      where: { sessionId: session.id },
      orderBy: { rank: 'asc' },
      include: { participant: { include: { user: { select: { id: true, username: true, displayName: true, avatarUrl: true } } } } },
    });
    const ownResult = participant ? results.find((result) => result.participantId === participant.id) : null;
    const ownAnswers = participant ? await this.prisma.gameAnswerSubmission.findMany({
      where: { sessionId: session.id, participantId: participant.id },
    }) : [];
    const review = participant ? session.game.questions.map((question) => {
      const answer = ownAnswers.find((item) => item.questionId === question.id);
      const correctOption = question.options.find((option) => option.isCorrect);
      const selectedOption = question.options.find((option) => option.id === answer?.selectedOptionId);
      return {
        questionNumber: question.position + 1,
        prompt: question.prompt,
        imageUrl: question.imageUrl,
        correctAnswer: correctOption?.text ?? null,
        selectedAnswer: selectedOption?.text ?? null,
        isCorrect: answer?.isCorrect ?? false,
        pointsEarned: answer?.points ?? 0,
        responseTimeMs: answer?.responseTimeMs ?? null,
        explanation: question.explanation,
      };
    }) : [];
    const userStats = participant ? await this.prisma.user.findUnique({
      where: { id: user.userId }, select: { xpTotal: true, achievements: { orderBy: { earnedAt: 'desc' } } },
    }) : null;
    return {
      sessionId: session.id,
      game: { id: session.game.id, title: session.game.title, code: session.game.code, format: session.game.format, creator: session.game.creator },
      completedAt: session.completedAt,
      participantCount: results.length,
      leaderboard: results.map((result) => ({
        rank: result.rank, score: result.score, correctCount: result.correctCount,
        responseTimeMs: result.responseTimeMs, xpAwarded: result.xpAwarded, isWinner: result.isWinner,
        user: result.participant.user,
      })),
      me: ownResult ? {
        rank: ownResult.rank, score: ownResult.score, correctCount: ownResult.correctCount,
        responseTimeMs: ownResult.responseTimeMs, xpAwarded: ownResult.xpAwarded, isWinner: ownResult.isWinner,
      } : null,
      review,
      totalXp: userStats?.xpTotal ?? null,
      achievements: userStats?.achievements ?? [],
    };
  }


  async getLiveLeaderboard(user: AuthenticatedUser, gameId: string) {
    const session = await this.prisma.gameSession.findUnique({
      where: { gameId },
      select: {
        id: true, status: true,
        game: { select: {
          title: true, code: true, creatorId: true,
          participants: { orderBy: { joinedAt: 'asc' }, select: {
            id: true, joinedAt: true,
            user: { select: { id: true, username: true, displayName: true, avatarUrl: true } },
          } },
        } },
      },
    });
    if (!session) throw new NotFoundException('This game has not started yet.');
    if (session.game.creatorId !== user.userId) throw new ForbiddenException('Only the host can view the live leaderboard.');
    const submissions = await this.prisma.gameAnswerSubmission.findMany({
      where: { sessionId: session.id },
      select: { participantId: true, points: true, isCorrect: true, responseTimeMs: true },
    });
    const rows = session.game.participants.map((participant) => {
      const answers = submissions.filter((answer) => answer.participantId === participant.id);
      return {
        participant,
        score: answers.reduce((sum, answer) => sum + answer.points, 0),
        correctCount: answers.filter((answer) => answer.isCorrect).length,
        responseTimeMs: answers.reduce((sum, answer) => sum + answer.responseTimeMs, 0),
      };
    }).sort((a, b) =>
      b.score - a.score || a.responseTimeMs - b.responseTimeMs ||
      a.participant.joinedAt.getTime() - b.participant.joinedAt.getTime() ||
      a.participant.id.localeCompare(b.participant.id),
    );
    return {
      game: { title: session.game.title, code: session.game.code },
      status: session.status,
      participantCount: rows.length,
      leaderboard: rows.map((row, index) => ({
        rank: index + 1, score: row.score, correctCount: row.correctCount,
        responseTimeMs: row.responseTimeMs, user: row.participant.user,
      })),
    };
  }

  async getLeaderboard(user: AuthenticatedUser, gameId: string) {
    const results = await this.getResults(user, gameId);
    return { game: results.game, participantCount: results.participantCount, leaderboard: results.leaderboard, me: results.me };
  }

}
