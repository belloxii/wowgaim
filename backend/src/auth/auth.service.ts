import { ConflictException, Injectable, UnauthorizedException } from '@nestjs/common';
import { JwtService } from '@nestjs/jwt';
import { Prisma } from '@prisma/client';
import { createHash, randomBytes } from 'node:crypto';
import * as bcrypt from 'bcryptjs';
import { PrismaService } from '../prisma/prisma.service';
import { LoginDto, RegisterDto } from './dto';
import { PublicUser } from './auth.types';

const REFRESH_TOKEN_TTL_MS = 30 * 24 * 60 * 60 * 1000;
const publicUserSelect = { id: true, email: true, username: true, displayName: true, avatarUrl: true, bio: true, role: true, createdAt: true } as const;

@Injectable()
export class AuthService {
  constructor(private readonly prisma: PrismaService, private readonly jwt: JwtService) {}

  async register(dto: RegisterDto): Promise<{ accessToken: string; refreshToken: string; user: PublicUser }> {
    const passwordHash = await bcrypt.hash(dto.password, 12);
    let user: PublicUser;
    try {
      user = await this.prisma.user.create({
        data: { email: dto.email.toLowerCase(), username: dto.username.toLowerCase(), displayName: dto.displayName, passwordHash },
        select: publicUserSelect,
      });
    } catch (error) {
      if (error instanceof Prisma.PrismaClientKnownRequestError && error.code === 'P2002') {
        throw new ConflictException('An account with that email or username already exists.');
      }
      throw error;
    }
    return this.createSession(user);
  }

  async login(dto: LoginDto): Promise<{ accessToken: string; refreshToken: string; user: PublicUser }> {
    const identifier = dto.identifier.toLowerCase();
    const user = await this.prisma.user.findFirst({ where: { OR: [{ email: identifier }, { username: identifier }] } });
    if (!user || !(await bcrypt.compare(dto.password, user.passwordHash))) {
      throw new UnauthorizedException('Invalid email/username or password.');
    }
    if (user.isSuspended) throw new UnauthorizedException('This account has been suspended.');
    return this.createSession({
      id: user.id, email: user.email, username: user.username, displayName: user.displayName,
      avatarUrl: user.avatarUrl, bio: user.bio, role: user.role, createdAt: user.createdAt,
    });
  }

  async refresh(refreshToken: string | undefined): Promise<{ accessToken: string; refreshToken: string; user: PublicUser }> {
    if (!refreshToken) throw new UnauthorizedException('Refresh session is missing.');
    const existing = await this.prisma.session.findUnique({ where: { tokenHash: this.hashToken(refreshToken) }, include: { user: true } });
    const now = new Date();
    if (!existing || existing.revokedAt || existing.expiresAt <= now || existing.user.isSuspended) throw new UnauthorizedException('Refresh session is invalid or expired.');

    const nextRefreshToken = this.newRefreshToken();
    await this.prisma.$transaction(async (tx) => {
      const revoked = await tx.session.updateMany({
        where: { id: existing.id, revokedAt: null, expiresAt: { gt: now } },
        data: { revokedAt: now },
      });
      if (revoked.count !== 1) throw new UnauthorizedException('Refresh session has already been used.');
      await tx.session.create({
        data: { userId: existing.userId, tokenHash: this.hashToken(nextRefreshToken), expiresAt: new Date(now.getTime() + REFRESH_TOKEN_TTL_MS) },
      });
    });

    const user: PublicUser = {
      id: existing.user.id, email: existing.user.email, username: existing.user.username,
      displayName: existing.user.displayName, avatarUrl: existing.user.avatarUrl,
      bio: existing.user.bio, role: existing.user.role, createdAt: existing.user.createdAt,
    };
    return { accessToken: await this.createAccessToken(user), refreshToken: nextRefreshToken, user };
  }

  async logout(refreshToken: string | undefined): Promise<void> {
    if (!refreshToken) return;
    await this.prisma.session.updateMany({
      where: { tokenHash: this.hashToken(refreshToken), revokedAt: null },
      data: { revokedAt: new Date() },
    });
  }

  private async createSession(user: PublicUser): Promise<{ accessToken: string; refreshToken: string; user: PublicUser }> {
    const refreshToken = this.newRefreshToken();
    await this.prisma.session.create({
      data: { userId: user.id, tokenHash: this.hashToken(refreshToken), expiresAt: new Date(Date.now() + REFRESH_TOKEN_TTL_MS) },
    });
    return { accessToken: await this.createAccessToken(user), refreshToken, user };
  }
  private createAccessToken(user: Pick<PublicUser, 'id' | 'email'>): Promise<string> {
    return this.jwt.signAsync({ sub: user.id, email: user.email });
  }
  private newRefreshToken(): string { return randomBytes(48).toString('base64url'); }
  private hashToken(token: string): string { return createHash('sha256').update(token).digest('hex'); }
}
