import { BadRequestException, ConflictException, ForbiddenException, Injectable, NotFoundException } from '@nestjs/common';
import { GameSessionStatus, GameStatus, Prisma } from '@prisma/client';
import { AuthenticatedUser } from '../auth/auth.types';
import { PrismaService } from '../prisma/prisma.service';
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
  constructor(private readonly prisma: PrismaService) {}

  async start(user: AuthenticatedUser, gameId: string) {
    const game = await this.prisma.game.findUnique({
      where: { id: gameId },
      include: { _count: { select: { participants: true } }, session: true },
    });
    if (!game) throw new NotFoundException('Game not found.');
    if (game.creatorId !== user.userId) throw new ForbiddenException('Only the game host can start this game.');
    if (game.status !== GameStatus.PUBLISHED) throw new BadRequestException('Only published games can be started.');
    if (game._count.participants < 1) throw new BadRequestException('At least one player must join before the game can start.');
    if (game.session) return this.getState(user, gameId);
    try {
      await this.prisma.gameSession.create({ data: { gameId, startedAt: new Date() } });
    } catch (error) {
      if (!(error instanceof Prisma.PrismaClientKnownRequestError) || error.code !== 'P2002') throw error;
    }
    return this.getState(user, gameId);
  }

  async getState(user: AuthenticatedUser, gameId: string) {
    const session = await this.prisma.gameSession.findUnique({ where: { gameId }, include: sessionInclude });
    if (!session) throw new NotFoundException('This game has not started yet.');
    const participant = await this.prisma.gameParticipant.findUnique({
      where: { gameId_userId: { gameId, userId: user.userId } },
    });
    const isHost = session.game.creatorId === user.userId;
    if (!isHost && !participant) throw new ForbiddenException('Join this game before viewing its live session.');

    const now = new Date();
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
    } else if (session.status === GameSessionStatus.COMPLETED) { phase = 'COMPLETED'; activeIndex = -1; }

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
      return { accepted: true, receivedAt, responseTimeMs };
    } catch (error) {
      if (error instanceof Prisma.PrismaClientKnownRequestError && error.code === 'P2002') {
        throw new ConflictException('You have already submitted an answer for this question.');
      }
      throw error;
    }
  }
}
