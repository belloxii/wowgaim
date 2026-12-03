import { IsDateString, IsOptional } from 'class-validator';

export class StartGameDto {
  @IsOptional()
  @IsDateString()
  scheduledStartAt?: string;
}
