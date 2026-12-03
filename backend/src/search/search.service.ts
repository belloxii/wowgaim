import { BadRequestException, Injectable } from '@nestjs/common';
import { GameStatus } from '@prisma/client';
import { PrismaService } from '../prisma/prisma.service';
@Injectable()
export class SearchService {
 constructor(private readonly prisma:PrismaService){}
 async search(rawQuery:string){
  const q=rawQuery?.trim();
  if(!q||q.length<2) throw new BadRequestException('Enter at least two characters to search.');
  if(q.length>80) throw new BadRequestException('Search query cannot exceed 80 characters.');
  const contains={contains:q,mode:'insensitive' as const};
  const [users,games,communities]=await Promise.all([
   this.prisma.user.findMany({where:{OR:[{username:contains},{displayName:contains},{bio:contains}]},take:8,orderBy:{displayName:'asc'},select:{id:true,username:true,displayName:true,avatarUrl:true,bio:true}}),
   this.prisma.game.findMany({where:{status:GameStatus.PUBLISHED,OR:[{title:contains},{description:contains},{category:contains},{creator:{username:contains}},{creator:{displayName:contains}}]},take:8,orderBy:{publishedAt:'desc'},select:{id:true,code:true,title:true,description:true,category:true,format:true,publishedAt:true,creator:{select:{id:true,username:true,displayName:true}},_count:{select:{participants:true,likes:true,comments:true}}}}),
   this.prisma.community.findMany({where:{OR:[{name:contains},{slug:contains},{description:contains}]},take:8,orderBy:{createdAt:'desc'},select:{id:true,name:true,slug:true,description:true,_count:{select:{members:true,games:true}}}}),
  ]);
  return {query:q,results:{users,games,communities},total:users.length+games.length+communities.length};
 }
}
