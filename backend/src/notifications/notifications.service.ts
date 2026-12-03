import { Injectable, NotFoundException } from '@nestjs/common';
import { NotificationType } from '@prisma/client';
import { PrismaService } from '../prisma/prisma.service';
import { AuthenticatedUser } from '../auth/auth.types';

@Injectable()
export class NotificationsService {
 constructor(private readonly prisma: PrismaService) {}
 async create(input:{recipientId:string;actorId?:string;type:NotificationType;title:string;body:string;entityType?:string;entityId?:string;linkUrl?:string}) {
  if(input.actorId && input.actorId===input.recipientId) return null;
  return this.prisma.notification.create({data:{...input,actorId:input.actorId??null,entityType:input.entityType??null,entityId:input.entityId??null,linkUrl:input.linkUrl??null}});
 }
 async list(user:AuthenticatedUser) {
  const [items,unreadCount]=await Promise.all([
   this.prisma.notification.findMany({where:{recipientId:user.userId},orderBy:{createdAt:'desc'},take:50,include:{actor:{select:{id:true,username:true,displayName:true,avatarUrl:true}}}}),
   this.prisma.notification.count({where:{recipientId:user.userId,readAt:null}}),
  ]);
  return {items,unreadCount};
 }
 async markRead(user:AuthenticatedUser,id:string) {
  const result=await this.prisma.notification.updateMany({where:{id,recipientId:user.userId,readAt:null},data:{readAt:new Date()}});
  if(!result.count && !await this.prisma.notification.findFirst({where:{id,recipientId:user.userId},select:{id:true}})) throw new NotFoundException('Notification not found.');
  return {read:true};
 }
 async markAllRead(user:AuthenticatedUser) {
  const result=await this.prisma.notification.updateMany({where:{recipientId:user.userId,readAt:null},data:{readAt:new Date()}});
  return {updated:result.count};
 }
}
