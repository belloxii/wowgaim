import { QuestionTimeAllocator } from './question-time-allocator';

describe('QuestionTimeAllocator', () => {
  it('splits evenly', () => expect(QuestionTimeAllocator.allocate(10, 300)).toEqual(Array(10).fill(30)));
  it('assigns remainder seconds to earliest questions', () => expect(QuestionTimeAllocator.allocate(3, 100)).toEqual([34, 33, 33]));
  it('supports one question', () => expect(QuestionTimeAllocator.allocate(1, 1)).toEqual([1]));
  it('rejects invalid question counts', () => {
    expect(() => QuestionTimeAllocator.allocate(0, 10)).toThrow(RangeError);
    expect(() => QuestionTimeAllocator.allocate(101, 200)).toThrow(RangeError);
    expect(() => QuestionTimeAllocator.allocate(1.5, 10)).toThrow(RangeError);
  });
  it('rejects insufficient or fractional duration', () => {
    expect(() => QuestionTimeAllocator.allocate(4, 3)).toThrow(RangeError);
    expect(() => QuestionTimeAllocator.allocate(2, 2.5)).toThrow(RangeError);
  });
  it('always allocates the exact total', () => {
    const result = QuestionTimeAllocator.allocate(7, 103);
    expect(result.reduce((sum, value) => sum + value, 0)).toBe(103);
  });
});
