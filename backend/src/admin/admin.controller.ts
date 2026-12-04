import { Body, Controller, Get, Param, Patch, Post, Query, Req, UseGuards } from '@nestjs/common';
import { ApiBearerAuth, ApiTags } from '@nestjs/swagger';
import { IsIn, IsString, MaxLength, MinLength } from 'class-validator';
import { Request } from 'express';
import { AccessTokenGuard } from '../auth/access-token.guard';
import { AuthenticatedUser } from '../auth/auth.types';
import { AdminGuard } from './admin.guard';
import { AdminService } from './admin.service';
class StatusDto { @IsIn(['OPEN','REVIEWING','RESOLVED','DISMISSED']) status!: 'OPEN'|'REVIEWING'|'RESOLVED'|'DISMISSED'; }
class ReasonDto { @IsString() @MinLength(3) @MaxLength(500) reason!: string; }
@ApiTags('administration') @ApiBearerAuth() @UseGuards(AccessTokenGuard,AdminGuard) @Controller('admin')
export class AdminController {
 constructor(private readonly admin:AdminService){}
 @Get('overview') overview(){return this.admin.overview();}
 @Get('reports') reports(@Query('status')status?:'OPEN'|'REVIEWING'|'RESOLVED'|'DISMISSED'){return this.admin.listReports(status);}
 @Patch('reports/:id') review(@Req()r:Request,@Param('id')id:string,@Body()d:StatusDto){return this.admin.reviewReport(r.user as AuthenticatedUser,id,d.status);}
 @Post('users/:id/suspend') suspendUser(@Req()r:Request,@Param('id')id:string,@Body()d:ReasonDto){return this.admin.suspendUser(r.user as AuthenticatedUser,id,d.reason);}
 @Post('users/:id/reinstate') reinstateUser(@Req()r:Request,@Param('id')id:string){return this.admin.reinstateUser(r.user as AuthenticatedUser,id);}
 @Post('games/:id/suspend') suspendGame(@Req()r:Request,@Param('id')id:string,@Body()d:ReasonDto){return this.admin.suspendGame(r.user as AuthenticatedUser,id,d.reason);}
 @Get('audit') audit(){return this.admin.auditLog();}
}