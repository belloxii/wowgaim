import { ConflictException, ForbiddenException } from '@nestjs/common';
import { GameSessionsService } from './game-sessions.service';
import { LiveGateway } from './live.gateway';

describe('GameSessionsService', () => {
  const startedAt = new Date(Date.now() - 1000);
  const questionId = '11111111-1111-4111-8111-111111111111';
  const correctOptionId = '22222222-2222-4222-8222-222222222222';
  const wrongOptionId = '33333333-3333-4333-8333-333333333333';
  const session = {
    id: 'session-1', gameId: 'game-1', status: 'ACTIVE', startedAt,
    game: { id: 'game-1', creatorId: 'host-1', title: 'Test game', format: 'QUIZ',
      questions: [{ id: questionId, position: 0, prompt: '2 + 2?', durationSeconds: 30,
        imageUrl: null, explanation: 'Basic arithmetic',
        options: [{ id: correctOptionId, text: '4', isCorrect: true }, { id: wrongOptionId, text: '5', isCorrect: false }] }] },
  };
  const participant = { id: 'participant-1', gameId: 'game-1', userId: 'player-1' };
  const prisma: any = {
    gameSession: { findUnique: jest.fn(), create: jest.fn(), update: jest.fn() },
    gameParticipant: { findUnique: jest.fn() },
    gameAnswerSubmission: { findUnique: jest.fn(), create: jest.fn(), findMany: jest.fn() },
    $transaction: jest.fn(),
  };
  let service: GameSessionsService;
  const live = { notifyGame: jest.fn() } as unknown as LiveGateway;
  beforeEach(() => { jest.clearAllMocks(); service = new GameSessionsService(prisma, live); });

  it('accepts an answer and calculates correctness and points on the server', async () => {
    prisma.gameSession.findUnique.mockResolvedValue(session);
    prisma.gameParticipant.findUnique.mockResolvedValue(participant);
    prisma.gameAnswerSubmission.findUnique.mockResolvedValue(null);
    prisma.gameAnswerSubmission.create.mockResolvedValue({ id: 'answer-1' });
    const result = await service.submitAnswer({ userId: 'player-1', email: 'p@example.com' },
      'game-1', { questionId, selectedOptionId: correctOptionId });
    expect(result.accepted).toBe(true);
    const saved = prisma.gameAnswerSubmission.create.mock.calls[0][0].data;
    expect(saved.isCorrect).toBe(true);
    expect(saved.points).toBe(1000);
    expect(saved.responseTimeMs).toBeGreaterThanOrEqual(0);
    expect(saved.receivedAt).toBeInstanceOf(Date);
  });

  it('rejects a user who has not joined the game', async () => {
    prisma.gameSession.findUnique.mockResolvedValue(session);
    prisma.gameParticipant.findUnique.mockResolvedValue(null);
    await expect(service.submitAnswer({ userId: 'stranger', email: 's@example.com' },
      'game-1', { questionId, selectedOptionId: correctOptionId }))
      .rejects.toBeInstanceOf(ForbiddenException);
  });

  it('rejects duplicate answers for the same question', async () => {
    prisma.gameSession.findUnique.mockResolvedValue(session);
    prisma.gameParticipant.findUnique.mockResolvedValue(participant);
    prisma.gameAnswerSubmission.findUnique.mockResolvedValue({ id: 'already-answered' });
    await expect(service.submitAnswer({ userId: 'player-1', email: 'p@example.com' },
      'game-1', { questionId, selectedOptionId: wrongOptionId }))
      .rejects.toBeInstanceOf(ConflictException);
    expect(prisma.gameAnswerSubmission.create).not.toHaveBeenCalled();
  });

  it('rejects an option that does not belong to the active question', async () => {
    prisma.gameSession.findUnique.mockResolvedValue(session);
    prisma.gameParticipant.findUnique.mockResolvedValue(participant);
    await expect(service.submitAnswer({ userId: 'player-1', email: 'p@example.com' },
      'game-1', { questionId, selectedOptionId: '44444444-4444-4444-8444-444444444444' }))
      .rejects.toThrow('Select one of the options belonging to the active question.');
  });
  it('finalizes results, awards XP and achievements exactly once', async () => {
    const playerOne = { id: 'participant-1', userId: 'player-1', joinedAt: new Date('2026-01-01T00:00:00Z'), user: { id: 'player-1' } };
    const playerTwo = { id: 'participant-2', userId: 'player-2', joinedAt: new Date('2026-01-01T00:01:00Z'), user: { id: 'player-2' } };
    prisma.gameSession.findUnique.mockResolvedValue({
      id: 'session-1',
      game: { questions: [{ id: questionId, position: 0 }], participants: [playerOne, playerTwo] },
    });
    prisma.gameAnswerSubmission.findMany.mockResolvedValue([
      { participantId: 'participant-1', points: 1000, isCorrect: true, responseTimeMs: 4000 },
      { participantId: 'participant-2', points: 1000, isCorrect: true, responseTimeMs: 6000 },
    ]);
    const tx: any = {
      gameSession: { updateMany: jest.fn().mockResolvedValue({ count: 1 }) },
      gameResult: { create: jest.fn(), count: jest.fn().mockResolvedValue(1) },
      xpTransaction: { create: jest.fn() },
      user: { update: jest.fn() },
      userAchievement: { createMany: jest.fn() },
    };
    prisma.$transaction.mockImplementation((callback: (client: any) => Promise<void>) => callback(tx));
    await (service as any).finalizeSession('session-1');
    expect(tx.gameResult.create).toHaveBeenCalledTimes(2);
    expect(tx.gameResult.create.mock.calls[0][0].data).toMatchObject({ participantId: 'participant-1', rank: 1, isWinner: true, xpAwarded: 85 });
    expect(tx.gameResult.create.mock.calls[1][0].data).toMatchObject({ participantId: 'participant-2', rank: 2, isWinner: false, xpAwarded: 35 });
    expect(tx.user.update).toHaveBeenCalledTimes(2);
    expect(tx.userAchievement.createMany).toHaveBeenCalled();
    tx.gameSession.updateMany.mockResolvedValue({ count: 0 });
    tx.gameResult.create.mockClear();
    await (service as any).finalizeSession('session-1');
    expect(tx.gameResult.create).not.toHaveBeenCalled();
  });

  it('keeps players in a server-timed countdown before a scheduled start', async () => {
    prisma.gameSession.findUnique.mockResolvedValue({
      ...session,
      startedAt: new Date(Date.now() + 30000),
    });
    prisma.gameParticipant.findUnique.mockResolvedValue(participant);
    const snapshot = await service.getState({ userId: 'player-1', email: 'p@example.com' }, 'game-1');
    expect(snapshot.status).toBe('COUNTDOWN');
    expect(snapshot.question).toBeNull();
    expect(snapshot.remainingMs).toBeGreaterThan(0);
  });

});
