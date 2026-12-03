import { Controller, Get, Patch, Param, Post, Req, UseGuards } from '@nestjs/common';
import { ApiBearerAuth, ApiOperation, ApiTags } from '@nestjs/swagger';
import { Request } from 'express';
import { AccessTokenGuard } from '../auth/access-token.guard';
import { AuthenticatedUser } from '../auth/auth.types';
import { NotificationsService } from './notifications.service';
@ApiTags('notifications') @ApiBearerAuth() @UseGuards(AccessTokenGuard) @Controller('notifications')
export class NotificationsController {
 constructor(private readonly notifications:NotificationsService){}
 @Get() @ApiOperation({summary:'Get the current user notification inbox'}) list(@Req()r:Request){return this.notifications.list(r.user as AuthenticatedUser);}
 @Patch(':id/read') @ApiOperation({summary:'Mark one notification as read'}) read(@Req()r:Request,@Param('id')id:string){return this.notifications.markRead(r.user as AuthenticatedUser,id);}
 @Post('read-all') @ApiOperation({summary:'Mark all notifications as read'}) readAll(@Req()r:Request){return this.notifications.markAllRead(r.user as AuthenticatedUser);}
}
