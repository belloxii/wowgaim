import { BadRequestException, ForbiddenException, Injectable, NotFoundException } from '@nestjs/common';
import { PrismaService } from '../prisma/prisma.service';
import { NotificationType } from '@prisma/client';
import { NotificationsService } from '../notifications/notifications.service';
import { AuthenticatedUser } from '../auth/auth.types';

@Injectable()
export class SocialService {
 constructor(private readonly prisma: PrismaService, private readonly notifications: NotificationsService) {}
 async follow(user:AuthenticatedUser,targetId:string) {
  if(user.userId===targetId) throw new BadRequestException('You cannot follow yourself.');
  if(!await this.prisma.user.findUnique({where:{id:targetId},select:{id:true}})) throw new NotFoundException('User not found.');
  const existing=await this.prisma.follow.findUnique({where:{followerId_followingId:{followerId:user.userId,followingId:targetId}},select:{id:true}});
  await this.prisma.follow.upsert({where:{followerId_followingId:{followerId:user.userId,followingId:targetId}},create:{followerId:user.userId,followingId:targetId},update:{}});
  if(!existing) await this.notifications.create({recipientId:targetId,actorId:user.userId,type:NotificationType.FOLLOW,title:'New follower',body:'started following you.',entityType:'USER',entityId:user.userId,linkUrl:'/home'});
  return {following:true};
 }
 async unfollow(user:AuthenticatedUser,targetId:string) { await this.prisma.follow.deleteMany({where:{followerId:user.userId,followingId:targetId}}); return {following:false}; }
 async like(user:AuthenticatedUser,gameId:string,liked:boolean) {
  const game=await this.prisma.game.findUnique({where:{id:gameId},select:{id:true,status:true,creatorId:true,title:true,code:true}});
  if(!game||game.status!=='PUBLISHED') throw new NotFoundException('Published game not found.');
  if(liked) {
   const existing=await this.prisma.gameLike.findUnique({where:{gameId_userId:{gameId,userId:user.userId}},select:{id:true}});
   await this.prisma.gameLike.upsert({where:{gameId_userId:{gameId,userId:user.userId}},create:{gameId,userId:user.userId},update:{}});
   if(!existing) await this.notifications.create({recipientId:game.creatorId,actorId:user.userId,type:NotificationType.GAME_LIKE,title:'Your game got a like',body:'liked your game '+game.title,entityType:'GAME',entityId:gameId,linkUrl:'/join/'+game.code});
  } else await this.prisma.gameLike.deleteMany({where:{gameId,userId:user.userId}});
  return {liked,count:await this.prisma.gameLike.count({where:{gameId}})};
 }
 async comments(gameId:string) { return this.prisma.gameComment.findMany({where:{gameId,game:{status:'PUBLISHED'}},orderBy:{createdAt:'desc'},take:50,select:{id:true,body:true,createdAt:true,user:{select:{id:true,username:true,displayName:true,avatarUrl:true}}}}); }
 async comment(user:AuthenticatedUser,gameId:string,body:string) {
  const text=body.trim(); if(!text||text.length>1000) throw new BadRequestException('Comments must contain 1–1,000 characters.');
  const game=await this.prisma.game.findUnique({where:{id:gameId},select:{id:true,status:true,creatorId:true,code:true}});
  if(!game||game.status!=='PUBLISHED') throw new NotFoundException('Published game not found.');
  const created=await this.prisma.gameComment.create({data:{gameId,userId:user.userId,body:text},select:{id:true,body:true,createdAt:true,user:{select:{id:true,username:true,displayName:true,avatarUrl:true}}}});
  await this.notifications.create({recipientId:game.creatorId,actorId:user.userId,type:NotificationType.GAME_COMMENT,title:'New game comment',body:'commented on your game.',entityType:'GAME',entityId:gameId,linkUrl:'/join/'+game.code});
  return created;
 }
 async createCommunity(user:AuthenticatedUser,dto:{name:string;slug:string;description:string}) {
  const slug=dto.slug.toLowerCase().trim().replace(/[^a-z0-9-]/g,'-').replace(/-+/g,'-').replace(/^-|-$/g,'');
  if(slug.length<3||slug.length>48) throw new BadRequestException('Community slug must be 3–48 characters.');
  return this.prisma.community.create({data:{ownerId:user.userId,name:dto.name.trim(),slug,description:dto.description.trim(),members:{create:{userId:user.userId,role:'OWNER'}}},include:{owner:{select:{username:true,displayName:true}},_count:{select:{members:true,games:true}}}});
 }
 async communities(user:AuthenticatedUser) {
  return this.prisma.community.findMany({orderBy:{createdAt:'desc'},take:50,include:{owner:{select:{username:true,displayName:true}},_count:{select:{members:true,games:true}},members:{where:{userId:user.userId},select:{id:true,role:true}}}});
 }
 async community(user:AuthenticatedUser,slug:string) {
  const item=await this.prisma.community.findUnique({where:{slug},include:{owner:{select:{username:true,displayName:true}},_count:{select:{members:true,games:true}},members:{where:{userId:user.userId},select:{id:true,role:true}},games:{orderBy:{addedAt:'desc'},take:40,include:{game:{select:{id:true,code:true,title:true,description:true,category:true,format:true,creator:{select:{username:true,displayName:true}},_count:{select:{likes:true,comments:true,participants:true}}}}}}}});
  if(!item) throw new NotFoundException('Community not found.'); return item;
 }
 async membership(user:AuthenticatedUser,slug:string,join:boolean) {
  const item=await this.prisma.community.findUnique({where:{slug},select:{id:true,ownerId:true,name:true}});
  if(!item) throw new NotFoundException('Community not found.');
  if(join) {
   const existing=await this.prisma.communityMember.findUnique({where:{communityId_userId:{communityId:item.id,userId:user.userId}},select:{id:true}});
   await this.prisma.communityMember.upsert({where:{communityId_userId:{communityId:item.id,userId:user.userId}},create:{communityId:item.id,userId:user.userId},update:{}});
   if(!existing) await this.notifications.create({recipientId:item.ownerId,actorId:user.userId,type:NotificationType.COMMUNITY_JOIN,title:'New community member',body:'joined '+item.name,entityType:'COMMUNITY',entityId:item.id,linkUrl:'/communities/'+slug});
  }
  else await this.prisma.communityMember.deleteMany({where:{communityId:item.id,userId:user.userId,role:{not:'OWNER'}}});
  return {joined:join};
 }
 async addGame(user:AuthenticatedUser,slug:string,gameId:string) {
  const item=await this.prisma.community.findUnique({where:{slug},include:{members:{where:{userId:user.userId},select:{id:true}}}});
  if(!item) throw new NotFoundException('Community not found.');
  if(!item.members.length) throw new ForbiddenException('Join this community before sharing a game.');
  const game=await this.prisma.game.findUnique({where:{id:gameId},select:{id:true,status:true,creatorId:true}});
  if(!game||game.status!=='PUBLISHED') throw new NotFoundException('Published game not found.');
  if(game.creatorId!==user.userId) throw new ForbiddenException('Only the creator can share this game.');
  const existing=await this.prisma.communityGame.findUnique({where:{communityId_gameId:{communityId:item.id,gameId}},select:{id:true}});
  await this.prisma.communityGame.upsert({where:{communityId_gameId:{communityId:item.id,gameId}},create:{communityId:item.id,gameId},update:{}});
  if(!existing) await this.notifications.create({recipientId:item.ownerId,actorId:user.userId,type:NotificationType.COMMUNITY_GAME_SHARED,title:'New community game',body:'shared a game in your community.',entityType:'COMMUNITY',entityId:item.id,linkUrl:'/communities/'+slug});
  return {shared:true};
 }
 async report(user:AuthenticatedUser,dto:{targetType:'USER'|'GAME'|'COMMENT'|'COMMUNITY';targetId:string;reason:string;details?:string}) {
  if(dto.details&&dto.details.length>1000) throw new BadRequestException('Report details are too long.');
  if(dto.targetId===user.userId && dto.targetType==='USER') throw new BadRequestException('You cannot report your own account.');
  const exists = dto.targetType==='USER' ? await this.prisma.user.findUnique({where:{id:dto.targetId},select:{id:true}})
    : dto.targetType==='GAME' ? await this.prisma.game.findUnique({where:{id:dto.targetId},select:{id:true}})
    : dto.targetType==='COMMENT' ? await this.prisma.gameComment.findUnique({where:{id:dto.targetId},select:{id:true}})
    : await this.prisma.community.findUnique({where:{id:dto.targetId},select:{id:true}});
  if(!exists) throw new NotFoundException('The content you are trying to report was not found.');
  const duplicate=await this.prisma.contentReport.findFirst({where:{reporterId:user.userId,targetType:dto.targetType,targetId:dto.targetId,status:{in:['OPEN','REVIEWING']}} ,select:{id:true}});
  if(duplicate) throw new BadRequestException('You already have an open report for this content.');
  return this.prisma.contentReport.create({data:{reporterId:user.userId,targetType:dto.targetType,targetId:dto.targetId,reason:dto.reason.trim(),details:dto.details?.trim()||null},select:{id:true,status:true,createdAt:true}});
 }
}
