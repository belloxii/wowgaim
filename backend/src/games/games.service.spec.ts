import { BadRequestException, ForbiddenException, NotFoundException } from '@nestjs/common';
import { GameFormat, GameStatus } from '@prisma/client';
import { GamesService } from './games.service';

const question = (prompt = 'Which planet is known as the Red Planet?') => ({
  prompt,
  options: [
    { text: 'Earth', isCorrect: false }, { text: 'Mars', isCorrect: true },
    { text: 'Venus', isCorrect: false }, { text: 'Jupiter', isCorrect: false },
  ],
});
const draft = {
  title: 'Space quiz', description: 'A short space challenge', category: 'Tech',
  format: GameFormat.QUIZ, questionCount: 1, totalDurationSeconds: 30, questions: [question()],
};
const user = { userId: 'user-1', email: 'a@example.com', username: 'creator' };
const game = { id: 'game-1', creatorId: user.userId, status: GameStatus.DRAFT, questionCount: 1,
  totalDurationSeconds: 30, format: GameFormat.QUIZ, questions: [{ prompt: question().prompt,
    options: question().options }] };

describe('GamesService', () => {
  const prisma: any = {
    game: { create: jest.fn(), findMany: jest.fn(), findUnique: jest.fn(), update: jest.fn() },
    gameQuestion: { deleteMany: jest.fn() },
    $transaction: jest.fn((callback) => callback(prisma)),
  };
  let service: GamesService;
  beforeEach(() => { jest.clearAllMocks(); service = new GamesService(prisma); });

  it('creates a draft and persists the allocated question time and answer options', async () => {
    prisma.game.create.mockResolvedValue(game);
    await service.create(user, draft);
    const input = prisma.game.create.mock.calls[0][0].data;
    expect(input.questions.create[0].durationSeconds).toBe(30);
    expect(input.questions.create[0].options.create).toHaveLength(4);
    expect(input.questions.create[0].options.create.filter((option: any) => option.isCorrect)).toHaveLength(1);
  });

  it('rejects Quick Fire with more than one question', async () => {
    await expect(service.create(user, { ...draft, format: GameFormat.QUICK_FIRE, questionCount: 2, totalDurationSeconds: 30 }))
      .rejects.toBeInstanceOf(BadRequestException);
  });

  it('prevents publishing until every requested question exists', async () => {
    prisma.game.findUnique.mockResolvedValue({ ...game, questions: [] });
    await expect(service.publish(user, 'game-1')).rejects.toBeInstanceOf(BadRequestException);
  });

  it('prevents another user from reading a draft', async () => {
    prisma.game.findUnique.mockResolvedValue(game);
    await expect(service.getMine({ ...user, userId: 'other-user' }, 'game-1')).rejects.toBeInstanceOf(ForbiddenException);
  });

  it('returns not found for unknown game IDs', async () => {
    prisma.game.findUnique.mockResolvedValue(null);
    await expect(service.getMine(user, 'missing')).rejects.toBeInstanceOf(NotFoundException);
  });

  it('does not permit editing a published game', async () => {
    prisma.game.findUnique.mockResolvedValue({ ...game, status: GameStatus.PUBLISHED });
    await expect(service.update(user, 'game-1', draft)).rejects.toBeInstanceOf(BadRequestException);
  });
});
