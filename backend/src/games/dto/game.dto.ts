import { Type } from 'class-transformer';
import {
  ArrayMaxSize, ArrayMinSize, IsArray, IsEnum, IsInt, IsOptional, IsString,
  IsUrl, Max, MaxLength, Min, ValidateNested,
} from 'class-validator';
import { GameFormat } from '@prisma/client';

export class AnswerOptionDto {
  @IsString() @MaxLength(200) text!: string;
  @IsOptional() isCorrect?: boolean;
}
export class GameQuestionDto {
  @IsString() @MaxLength(500) prompt!: string;
  @IsArray() @ArrayMinSize(4) @ArrayMaxSize(4)
  @ValidateNested({ each: true }) @Type(() => AnswerOptionDto)
  options!: AnswerOptionDto[];
  @IsOptional() @IsString() @MaxLength(500) explanation?: string;
  @IsOptional() @IsUrl({ require_protocol: true }) @MaxLength(2048) imageUrl?: string;
}
export class CreateGameDto {
  @IsString() @MaxLength(80) title!: string;
  @IsString() @MaxLength(500) description!: string;
  @IsString() @MaxLength(40) category!: string;
  @IsEnum(GameFormat) format!: GameFormat;
  @IsInt() @Min(1) @Max(100) questionCount!: number;
  @IsInt() @Min(1) @Max(7200) totalDurationSeconds!: number;
  @IsOptional() @IsArray() @ArrayMaxSize(100)
  @ValidateNested({ each: true }) @Type(() => GameQuestionDto)
  questions?: GameQuestionDto[];
}
export class UpdateGameDto extends CreateGameDto {}
