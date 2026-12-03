export class QuestionTimeAllocator {
  static allocate(questionCount: number, totalDurationSeconds: number): number[] {
    if (!Number.isInteger(questionCount) || questionCount < 1 || questionCount > 100) {
      throw new RangeError('Question count must be an integer between 1 and 100.');
    }
    if (!Number.isInteger(totalDurationSeconds) || totalDurationSeconds < questionCount) {
      throw new RangeError('Game duration must allow at least one integer second per question.');
    }
    const baseSeconds = Math.floor(totalDurationSeconds / questionCount);
    const remainderSeconds = totalDurationSeconds % questionCount;
    return Array.from({ length: questionCount }, (_, index) => baseSeconds + (index < remainderSeconds ? 1 : 0));
  }
}
