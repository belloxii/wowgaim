import { BadRequestException, Injectable, NotFoundException } from '@nestjs/common';
import { PrismaService } from '../prisma/prisma.service';
import { AuthenticatedUser } from '../auth/auth.types';
import { Prisma, ReportStatus } from '@prisma/client';
import { LiveGateway } from '../games/live.gateway';

@Injectable()
export class AdminService {
  constructor(private readonly prisma: PrismaService, private readonly live: LiveGateway) {}
  async overview() {
    const [users,games,reports,openReports] = await Promise.all([
      this.prisma.user.count(), this.prisma.game.count(), this.prisma.contentReport.count(),
      this.prisma.contentReport.count({where:{status:{in:['OPEN','REVIEWING']}}}),
    ]);
    return { users, games, reports, openReports };
  }
  async listReports(status?: ReportStatus) {
    if (status && !['OPEN','REVIEWING','RESOLVED','DISMISSED'].includes(status)) throw new BadRequestException('Invalid report status filter.');
    return this.prisma.contentReport.findMany({
      where: status ? {status} : undefined, orderBy:{createdAt:'asc'}, take:100,
      include:{reporter:{select:{id:true,username:true,displayName:true}},},
    });
  }
  async reviewReport(actor: AuthenticatedUser, reportId: string, status: ReportStatus) {
    const existing = await this.prisma.contentReport.findUnique({where:{id:reportId},select:{id:true,status:true}});
    if(!existing) throw new NotFoundException('Report not found.');
    const updated = await this.prisma.contentReport.update({where:{id:reportId},data:{status}});
    await this.audit(actor.userId,'REPORT_STATUS_CHANGED','REPORT',reportId,{from:existing.status,to:status});
    return updated;
  }
  async suspendUser(actor: AuthenticatedUser, userId: string, reason: string) {
    if(userId===actor.userId) throw new BadRequestException('Administrators cannot suspend their own account.');
    const target = await this.prisma.user.findUnique({where:{id:userId},select:{id:true,role:true}});
    if(!target) throw new NotFoundException('User not found.');
    if(target.role==='ADMIN') throw new BadRequestException('Administrator accounts cannot be suspended through this workflow.');
    await this.prisma.user.update({where:{id:userId},data:{isSuspended:true,suspendedAt:new Date(),suspensionReason:reason}});
    await this.prisma.session.updateMany({where:{userId,revokedAt:null},data:{revokedAt:new Date()}});
    this.live.disconnectUser(userId);
    await this.audit(actor.userId,'USER_SUSPENDED','USER',userId,{reason});
    return {suspended:true};
  }
  async reinstateUser(actor: AuthenticatedUser, userId: string) {
    const target=await this.prisma.user.findUnique({where:{id:userId},select:{id:true}});
    if(!target) throw new NotFoundException('User not found.');
    await this.prisma.user.update({where:{id:userId},data:{isSuspended:false,suspendedAt:null,suspensionReason:null}});
    await this.audit(actor.userId,'USER_REINSTATED','USER',userId,{});
    return {suspended:false};
  }
  async suspendGame(actor: AuthenticatedUser, gameId: string, reason: string) {
    const game=await this.prisma.game.findUnique({where:{id:gameId},select:{id:true,status:true}});
    if(!game) throw new NotFoundException('Game not found.');
    if(game.status==='SUSPENDED') return {suspended:true};
    await this.prisma.game.update({where:{id:gameId},data:{status:'SUSPENDED'}});
    this.live.disconnectGame(gameId);
    await this.audit(actor.userId,'GAME_SUSPENDED','GAME',gameId,{reason,previousStatus:game.status});
    return {suspended:true};
  }
  async auditLog() {
    return this.prisma.auditEvent.findMany({orderBy:{createdAt:'desc'},take:100,include:{actor:{select:{id:true,username:true,displayName:true}}}});
  }
  private async audit(actorId:string,action:string,targetType:string,targetId:string,details:Prisma.InputJsonValue) {
    return this.prisma.auditEvent.create({data:{actorId,action,targetType,targetId,details}});
  }
}