import { Body, Controller, Get, Patch, Req, UseGuards } from '@nestjs/common';
import { ApiBearerAuth, ApiOperation, ApiTags } from '@nestjs/swagger';
import { Request } from 'express';
import { AccessTokenGuard } from '../auth/access-token.guard';
import { AuthenticatedUser, PublicUser } from '../auth/auth.types';
import { PrismaService } from '../prisma/prisma.service';
import { UpdateProfileDto } from './dto/update-profile.dto';

@ApiTags('users')
@ApiBearerAuth()
@UseGuards(AccessTokenGuard)
@Controller('users')
export class UsersController {
  constructor(private readonly prisma: PrismaService) {}

  @Get('me')
  @ApiOperation({ summary: 'Get the signed-in user profile' })
  async getMe(@Req() request: Request): Promise<PublicUser> {
    const authUser = request.user as AuthenticatedUser;
    return this.prisma.user.findUniqueOrThrow({
      where: { id: authUser.userId },
      select: { id: true, email: true, username: true, displayName: true, avatarUrl: true, bio: true, role: true, xpTotal: true, createdAt: true },
    });
  }

  @Patch('me')
  @ApiOperation({ summary: 'Update the signed-in user profile' })
  async updateMe(@Req() request: Request, @Body() dto: UpdateProfileDto): Promise<PublicUser> {
    const authUser = request.user as AuthenticatedUser;
    return this.prisma.user.update({
      where: { id: authUser.userId },
      data: dto,
      select: { id: true, email: true, username: true, displayName: true, avatarUrl: true, bio: true, role: true, createdAt: true },
    });
  }
}
