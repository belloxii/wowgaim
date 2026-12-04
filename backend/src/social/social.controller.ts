import { Body, Controller, Delete, Get, Param, Post, Req, UseGuards } from '@nestjs/common';
import { ApiBearerAuth, ApiOperation, ApiTags } from '@nestjs/swagger';
import { IsIn, IsOptional, IsString, IsUUID, MaxLength, MinLength } from 'class-validator';
import { Request } from 'express';
import { AccessTokenGuard } from '../auth/access-token.guard';
import { AuthenticatedUser } from '../auth/auth.types';
import { SocialService } from './social.service';
class CommunityDto { @IsString() @MinLength(2) @MaxLength(80) name!:string; @IsString() @MinLength(3) @MaxLength(48) slug!:string; @IsString() @MaxLength(500) description!:string; }
class CommentDto { @IsString() @MinLength(1) @MaxLength(1000) body!:string; }
class ReportDto { @IsIn(['USER','GAME','COMMENT','COMMUNITY']) targetType!: 'USER'|'GAME'|'COMMENT'|'COMMUNITY'; @IsUUID() targetId!:string; @IsString() @MinLength(3) @MaxLength(80) reason!:string; @IsOptional() @IsString() @MaxLength(1000) details?:string; }
@ApiTags('social and communities') @ApiBearerAuth() @UseGuards(AccessTokenGuard) @Controller()
export class SocialController {
 constructor(private readonly social:SocialService){}
 private who(req:Request){return req.user as AuthenticatedUser;}
 @Post('users/:userId/follow') follow(@Req()r:Request,@Param('userId')id:string){return this.social.follow(this.who(r),id);}
 @Delete('users/:userId/follow') unfollow(@Req()r:Request,@Param('userId')id:string){return this.social.unfollow(this.who(r),id);}
 @Post('games/:gameId/likes') like(@Req()r:Request,@Param('gameId')id:string){return this.social.like(this.who(r),id,true);}
 @Delete('games/:gameId/likes') unlike(@Req()r:Request,@Param('gameId')id:string){return this.social.like(this.who(r),id,false);}
 @Get('games/:gameId/comments') comments(@Param('gameId')id:string){return this.social.comments(id);}
 @Post('games/:gameId/comments') comment(@Req()r:Request,@Param('gameId')id:string,@Body()d:CommentDto){return this.social.comment(this.who(r),id,d.body);}
 @Get('communities') communities(@Req()r:Request){return this.social.communities(this.who(r));}
 @Post('communities') create(@Req()r:Request,@Body()d:CommunityDto){return this.social.createCommunity(this.who(r),d);}
 @Get('communities/:slug') community(@Req()r:Request,@Param('slug')s:string){return this.social.community(this.who(r),s);}
 @Post('communities/:slug/join') join(@Req()r:Request,@Param('slug')s:string){return this.social.membership(this.who(r),s,true);}
 @Delete('communities/:slug/join') leave(@Req()r:Request,@Param('slug')s:string){return this.social.membership(this.who(r),s,false);}
 @Post('communities/:slug/games/:gameId') addGame(@Req()r:Request,@Param('slug')s:string,@Param('gameId')id:string){return this.social.addGame(this.who(r),s,id);}
 @Post('reports') @ApiOperation({summary:'Report a user, game, comment or community'}) report(@Req()r:Request,@Body()d:ReportDto){return this.social.report(this.who(r),d);}
}
