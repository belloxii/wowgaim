import { ConnectedSocket, MessageBody, OnGatewayConnection, OnGatewayDisconnect, SubscribeMessage, WebSocketGateway, WebSocketServer } from '@nestjs/websockets';
import { Injectable } from '@nestjs/common';
import { JwtService } from '@nestjs/jwt';
import { ConfigService } from '@nestjs/config';
import { Server, Socket } from 'socket.io';
import { PrismaService } from '../prisma/prisma.service';

@WebSocketGateway({
  namespace: '/live',
  cors: {
    origin: (process.env.FRONTEND_URL ?? 'http://localhost:3000').split(','),
    credentials: true,
  },
})
@Injectable()
export class LiveGateway implements OnGatewayConnection, OnGatewayDisconnect {
  @WebSocketServer() server!: Server;

  constructor(
    private readonly jwt: JwtService,
    private readonly config: ConfigService,
    private readonly prisma: PrismaService,
  ) {}

  async handleConnection(client: Socket) {
    const token = client.handshake.auth?.token as string | undefined;
    if (!token) { client.disconnect(true); return; }
    try {
      const payload = await this.jwt.verifyAsync<{ sub: string }>(token, {
        secret: this.config.getOrThrow<string>('JWT_ACCESS_SECRET'),
      });
      if (!payload.sub) { client.disconnect(true); return; }
      const user = await this.prisma.user.findUnique({ where: { id: payload.sub }, select: { isSuspended: true } });
      if (!user || user.isSuspended) { client.disconnect(true); return; }
      client.data.userId = payload.sub;
      await client.join(this.userRoom(payload.sub));
    } catch {
      client.disconnect(true);
    }
  }

  handleDisconnect(_client: Socket) {}

  @SubscribeMessage('room:join')
  async joinRoom(@ConnectedSocket() client: Socket, @MessageBody() body: { code?: string }) {
    const userId = client.data.userId as string | undefined;
    const code = body?.code?.trim().toUpperCase();
    if (!userId || !code || !/^[A-Z0-9]{6}$/.test(code)) {
      client.emit('room:error', { message: 'A valid game code and access token are required.' });
      return;
    }
    const game = await this.prisma.game.findUnique({ where: { code }, select: { id: true, creatorId: true, status: true } });
    if (!game || game.status !== 'PUBLISHED') { client.emit('room:error', { message: 'Game is unavailable.' }); return; }
    const isHost = game.creatorId === userId;
    if (!isHost) {
      const participant = await this.prisma.gameParticipant.findUnique({
        where: { gameId_userId: { gameId: game.id, userId } }, select: { id: true },
      });
      if (!participant) { client.emit('room:error', { message: 'Join this game before subscribing to live updates.' }); return; }
    }
    await client.join(this.room(game.id));
    client.emit('room:joined', { gameId: game.id, isHost });
  }

  disconnectUser(userId: string) { this.server?.in(this.userRoom(userId)).disconnectSockets(true); }

  disconnectGame(gameId: string) { this.server?.in(this.room(gameId)).disconnectSockets(true); }

  notifyGame(gameId: string, type: 'ROSTER_UPDATED' | 'SESSION_STARTED' | 'ANSWER_SUBMITTED' | 'SESSION_COMPLETED') {
    this.server?.to(this.room(gameId)).emit('game:updated', { type, occurredAt: new Date().toISOString() });
  }

  private room(gameId: string) { return 'game:' + gameId; }
  private userRoom(userId: string) { return 'user:' + userId; }
}
