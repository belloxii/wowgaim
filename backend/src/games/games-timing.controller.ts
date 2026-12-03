import { Body, Controller, Post } from '@nestjs/common';
import { ApiBadRequestResponse, ApiOperation, ApiTags } from '@nestjs/swagger';
import { IsInt, Max, Min } from 'class-validator';
import { QuestionTimeAllocator } from './domain/question-time-allocator';

class TimingPreviewDto {
  @IsInt()
  @Min(1)
  @Max(100)
  questionCount!: number;

  @IsInt()
  @Min(1)
  totalDurationSeconds!: number;
}

@ApiTags('games')
@Controller('games')
export class GamesTimingController {
  @Post('timing-preview')
  @ApiOperation({ summary: 'Preview the per-question allocation for a fixed game duration' })
  @ApiBadRequestResponse({ description: 'Invalid question count or duration' })
  previewTiming(@Body() request: TimingPreviewDto): {
    questionCount: number;
    totalDurationSeconds: number;
    questionDurationsSeconds: number[];
  } {
    const durations = QuestionTimeAllocator.allocate(request.questionCount, request.totalDurationSeconds);
    return {
      questionCount: request.questionCount,
      totalDurationSeconds: request.totalDurationSeconds,
      questionDurationsSeconds: durations,
    };
  }
}
