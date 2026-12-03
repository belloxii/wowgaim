import { Controller, Get, Query, UseGuards } from '@nestjs/common';
import { ApiBearerAuth, ApiOperation, ApiTags } from '@nestjs/swagger';
import { IsString, MaxLength, MinLength } from 'class-validator';
import { AccessTokenGuard } from '../auth/access-token.guard';
import { SearchService } from './search.service';
class SearchQueryDto { @IsString() @MinLength(2) @MaxLength(80) q!:string; }
@ApiTags('search') @ApiBearerAuth() @UseGuards(AccessTokenGuard) @Controller('search')
export class SearchController {
 constructor(private readonly search:SearchService){}
 @Get() @ApiOperation({summary:'Search public games, creators and communities'}) searchAll(@Query()query:SearchQueryDto){return this.search.search(query.q);}
}
