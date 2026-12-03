import { BadRequestException, ForbiddenException, Injectable, NotFoundException } from '@nestjs/common';
import { GameFormat, GameStatus, Prisma } from '@prisma/client';
import { randomBytes } from 'crypto';
import { AuthenticatedUser } from '../auth/auth.types';
import { PrismaService } from '../prisma/prisma.service';
import { QuestionTimeAllocator } from './domain/question-time-allocator';
import { CreateGameDto, GameQuestionDto, UpdateGameDto } from './dto/game.dto';

const gameInclude = {
  questions: { orderBy: { position: 'asc' as const }, include: { options: { orderBy: { position: 'asc' as const } } } },
} satisfies Prisma.GameInclude;

@Injectable()
export class GamesService {
  constructor(private readonly prisma: PrismaService) {}

  private validateSetup(dto: Pick<CreateGameDto, 'format' | 'questionCount' | 'totalDurationSeconds'>, questions?: GameQuestionDto[]) {
    if (dto.format === GameFormat.QUICK_FIRE && dto.questionCount !== 1) {
      throw new BadRequestException('Quick Fire games must contain exactly one question.');
    }
    let durations: number[];
    try { durations = QuestionTimeAllocator.allocate(dto.questionCount, dto.totalDurationSeconds); }
    catch (error) { throw new BadRequestException(error instanceof Error ? error.message : 'Invalid game timing.'); }
    if (questions) {
      if (questions.length > dto.questionCount) throw new BadRequestException('You have added more questions than the selected question count.');
      questions.forEach((question, index) => {
        if (!question.prompt?.trim()) throw new BadRequestException(`Question ${index + 1} needs question text.`);
        if (dto.format === GameFormat.IMAGE_CHALLENGE && !question.imageUrl?.trim()) {
          throw new BadRequestException(`Question ${index + 1} needs an image URL for an Image Challenge.`);
        }
        if (!Array.isArray(question.options) || question.options.length !== 4) throw new BadRequestException(`Question ${index + 1} must have exactly four options.`);
        if (question.options.some((option) => !option.text?.trim())) throw new BadRequestException(`All four options in question ${index + 1} must have text.`);
        if (question.options.filter((option) => option.isCorrect === true).length !== 1) throw new BadRequestException(`Question ${index + 1} must have exactly one correct answer.`);
      });
    }
    return durations;
  }

  private questionCreateInput(questions: GameQuestionDto[], durations: number[]) {
    return questions.map((question, position) => ({
      position, prompt: question.prompt.trim(), durationSeconds: durations[position],
      imageUrl: question.imageUrl?.trim() || null, explanation: question.explanation?.trim() || null,
      options: { create: question.options.map((option, optionPosition) => ({
        position: optionPosition, text: option.text.trim(), isCorrect: option.isCorrect === true,
      })) },
    }));
  }

  async create(user: AuthenticatedUser, dto: CreateGameDto) {
    const durations = this.validateSetup(dto, dto.questions);
    return this.prisma.game.create({
      data: {
        creatorId: user.userId, title: dto.title.trim(), description: dto.description.trim(),
        category: dto.category.trim(), format: dto.format, questionCount: dto.questionCount,
        totalDurationSeconds: dto.totalDurationSeconds,
        winnerRule: dto.format === GameFormat.QUICK_FIRE ? 'FASTEST_CORRECT' : 'HIGHEST_SCORE_THEN_FASTEST',
        ...(dto.questions?.length ? { questions: { create: this.questionCreateInput(dto.questions, durations) } } : {}),
      },
      include: gameInclude,
    });
  }

  async listMine(user: AuthenticatedUser) {
    return this.prisma.game.findMany({
      where: { creatorId: user.userId },
      orderBy: { updatedAt: 'desc' },
      include: { _count: { select: { questions: true } } },
    });
  }

  async getMine(user: AuthenticatedUser, gameId: string) {
    const game = await this.prisma.game.findUnique({ where: { id: gameId }, include: gameInclude });
    if (!game) throw new NotFoundException('Game not found.');
    if (game.creatorId !== user.userId) throw new ForbiddenException('You do not have access to this game.');
    return game;
  }

  async update(user: AuthenticatedUser, gameId: string, dto: UpdateGameDto) {
    const current = await this.getMine(user, gameId);
    if (current.status !== GameStatus.DRAFT) throw new BadRequestException('Published games can no longer be edited.');
    const durations = this.validateSetup(dto, dto.questions);
    return this.prisma.$transaction(async (tx) => {
      await tx.gameQuestion.deleteMany({ where: { gameId } });
      return tx.game.update({
        where: { id: gameId },
        data: {
          title: dto.title.trim(), description: dto.description.trim(), category: dto.category.trim(),
          format: dto.format, questionCount: dto.questionCount, totalDurationSeconds: dto.totalDurationSeconds,
          ...(dto.questions?.length ? { questions: { create: this.questionCreateInput(dto.questions, durations) } } : {}),
        },
        include: gameInclude,
      });
    });
  }

  async publish(user: AuthenticatedUser, gameId: string) {
    const game = await this.getMine(user, gameId);
    if (game.status === GameStatus.PUBLISHED) return game;
    if (game.questions.length !== game.questionCount) {
      throw new BadRequestException(`Add all ${game.questionCount} questions before publishing. You currently have ${game.questions.length}.`);
    }
    this.validateSetup(
      { format: game.format, questionCount: game.questionCount, totalDurationSeconds: game.totalDurationSeconds },
      game.questions.map((question) => ({
        prompt: question.prompt,
        imageUrl: question.imageUrl ?? undefined,
        options: question.options.map((option) => ({ text: option.text, isCorrect: option.isCorrect })),
      })),
    );
    let code = '';
    for (let attempt = 0; attempt < 5; attempt += 1) {
      code = randomBytes(4).toString('hex').toUpperCase().slice(0, 6);
      const exists = await this.prisma.game.findUnique({ where: { code }, select: { id: true } });
      if (!exists) break;
      code = '';
    }
    if (!code) throw new BadRequestException('Unable to generate a unique game code. Please try again.');
    return this.prisma.game.update({
      where: { id: gameId },
      data: { status: GameStatus.PUBLISHED, code, publishedAt: new Date() },
      include: gameInclude,
    });
  }

  async discover(filters: { query?: string; category?: string; sort?: string }) {
    const query = filters.query?.trim();
    const category = filters.category?.trim();
    const games = await this.prisma.game.findMany({
      where: {
        status: GameStatus.PUBLISHED,
        ...(category ? { category: { equals: category, mode: 'insensitive' as const } } : {}),
        ...(query ? { OR: [
          { title: { contains: query, mode: 'insensitive' as const } },
          { description: { contains: query, mode: 'insensitive' as const } },
          { creator: { displayName: { contains: query, mode: 'insensitive' as const } } },
          { creator: { username: { contains: query, mode: 'insensitive' as const } } },
        ] } : {}),
      },
      orderBy: { publishedAt: 'desc' },
      take: 40,
      select: {
        id: true, code: true, title: true, description: true, category: true, format: true,
        questionCount: true, totalDurationSeconds: true, publishedAt: true,
        creator: { select: { username: true, displayName: true } },
        _count: { select: { participants: true } },
      },
    });
    return games.map((game) => ({
      id: game.id, code: game.code, title: game.title, description: game.description,
      category: game.category, format: game.format, questionCount: game.questionCount,
      totalDurationSeconds: game.totalDurationSeconds, publishedAt: game.publishedAt,
      creator: game.creator, participantCount: game._count.participants,
    }));
  }

  async getPublicByCode(rawCode: string) {
    const code = rawCode.trim().toUpperCase();
    const game = await this.prisma.game.findUnique({
      where: { code },
      include: {
        creator: { select: { username: true, displayName: true } },
        questions: { orderBy: { position: 'asc' }, select: {
          id: true, position: true, prompt: true, imageUrl: true, durationSeconds: true,
          options: { orderBy: { position: 'asc' }, select: { id: true, text: true } },
        } },
        participants: { orderBy: { joinedAt: 'asc' }, take: 100, include: {
          user: { select: { username: true, displayName: true } },
        } },
        _count: { select: { participants: true } },
      },
    });
    if (!game || game.status !== GameStatus.PUBLISHED) throw new NotFoundException('This game code is invalid or the game is not published.');
    return {
      id: game.id, code: game.code, title: game.title, description: game.description,
      category: game.category, format: game.format, questionCount: game.questionCount,
      totalDurationSeconds: game.totalDurationSeconds, creator: game.creator,
      questions: game.questions, participants: game.participants,
      participantCount: game._count.participants,
    };
  }

  async joinByCode(user: AuthenticatedUser, rawCode: string) {
    const code = rawCode.trim().toUpperCase();
    const game = await this.prisma.game.findUnique({ where: { code }, select: { id: true, status: true } });
    if (!game || game.status !== GameStatus.PUBLISHED) throw new NotFoundException('This game code is invalid or the game is not published.');
    const participant = await this.prisma.gameParticipant.upsert({
      where: { gameId_userId: { gameId: game.id, userId: user.userId } },
      create: { gameId: game.id, userId: user.userId },
      update: {},
      select: { id: true, gameId: true, userId: true, joinedAt: true },
    });
    return { joined: true, participant };
  }

}
