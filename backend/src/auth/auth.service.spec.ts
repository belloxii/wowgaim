import { ConflictException, UnauthorizedException } from '@nestjs/common';
import { JwtService } from '@nestjs/jwt';
import { Prisma } from '@prisma/client';
import * as bcrypt from 'bcryptjs';
import { PrismaService } from '../prisma/prisma.service';
import { AuthService } from './auth.service';

describe('AuthService', () => {
  const user = {
    id: 'user-1', email: 'player@example.com', username: 'playerone',
    displayName: 'Player One', avatarUrl: null, bio: null,
    createdAt: new Date('2026-12-03T00:00:00.000Z'),
  };
  let prisma: { user: { create: jest.Mock; findFirst: jest.Mock }; session: { create: jest.Mock } };
  let jwt: { signAsync: jest.Mock };
  let service: AuthService;

  beforeEach(() => {
    prisma = {
      user: { create: jest.fn().mockResolvedValue(user), findFirst: jest.fn() },
      session: { create: jest.fn().mockResolvedValue({ id: 'session-1' }) },
    };
    jwt = { signAsync: jest.fn().mockResolvedValue('signed-access-token') };
    service = new AuthService(prisma as unknown as PrismaService, jwt as unknown as JwtService);
  });

  it('registers with a hashed password and creates a refresh session', async () => {
    const result = await service.register({
      email: 'PLAYER@example.com', username: 'PlayerOne',
      displayName: 'Player One', password: 'strong-pass-123',
    });
    const createCall = prisma.user.create.mock.calls[0][0];
    expect(createCall.data.email).toBe('player@example.com');
    expect(createCall.data.username).toBe('playerone');
    expect(await bcrypt.compare('strong-pass-123', createCall.data.passwordHash)).toBe(true);
    expect(prisma.session.create).toHaveBeenCalledTimes(1);
    expect(result.accessToken).toBe('signed-access-token');
    expect(result.user).toEqual(user);
    expect(result.refreshToken).toHaveLength(64);
  });

  it('converts unique constraint violations to a conflict response', async () => {
    prisma.user.create.mockRejectedValue(new Prisma.PrismaClientKnownRequestError('Unique constraint failed', {
      code: 'P2002', clientVersion: '6.19.0',
    }));
    await expect(service.register({
      email: 'player@example.com', username: 'playerone',
      displayName: 'Player One', password: 'strong-pass-123',
    })).rejects.toBeInstanceOf(ConflictException);
  });

  it('rejects unknown login credentials', async () => {
    prisma.user.findFirst.mockResolvedValue(null);
    await expect(service.login({ identifier: 'unknown', password: 'wrong-pass' }))
      .rejects.toBeInstanceOf(UnauthorizedException);
  });

  it('authenticates with a username and creates a session', async () => {
    const passwordHash = await bcrypt.hash('strong-pass-123', 4);
    prisma.user.findFirst.mockResolvedValue({ ...user, passwordHash });
    const result = await service.login({ identifier: 'PLAYERONE', password: 'strong-pass-123' });
    expect(prisma.user.findFirst).toHaveBeenCalledWith({ where: { OR: [{ email: 'playerone' }, { username: 'playerone' }] } });
    expect(prisma.session.create).toHaveBeenCalledTimes(1);
    expect(result.user.id).toBe('user-1');
  });
});
