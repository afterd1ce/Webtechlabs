import { describe, it, expect } from 'vitest';
import { formatVotes } from '../utils/formatVotes';

describe('formatVotes', () => {
  it('возвращает число как есть до 1000', () => {
    expect(formatVotes(0)).toBe('0');
    expect(formatVotes(42)).toBe('42');
    expect(formatVotes(999)).toBe('999');
  });

  it('сокращает тысячи', () => {
    expect(formatVotes(1000)).toBe('1k');
    expect(formatVotes(1500)).toBe('1.5k');
    expect(formatVotes(12000)).toBe('12k');
  });

  it('обрабатывает некорректный ввод', () => {
    expect(formatVotes(undefined)).toBe('0');
    expect(formatVotes(NaN)).toBe('0');
  });
});