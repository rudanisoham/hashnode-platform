import { describe, expect, it } from 'vitest';
import { readingTime } from './format.js';

describe('readingTime', () => {
  it('returns at least one minute', () => {
    expect(readingTime('hello world')).toBe(1);
  });

  it('calculates minutes from word count', () => {
    expect(readingTime(Array(441).fill('word').join(' '))).toBe(3);
  });
});
