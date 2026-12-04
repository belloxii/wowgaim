import { Module } from '@nestjs/common';
import { AuthModule } from '../auth/auth.module';
import { AdminController } from './admin.controller';
import { AdminGuard } from './admin.guard';
import { AdminService } from './admin.service';
import { GamesModule } from '../games/games.module';
@Module({imports:[AuthModule,GamesModule],controllers:[AdminController],providers:[AdminGuard,AdminService]})
export class AdminModule {}