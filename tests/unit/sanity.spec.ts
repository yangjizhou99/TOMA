import { describe, it, expect } from 'vitest';

describe('environment sanity check', () => {
  it('environment works', () => {
    // change: 基础环境测试断言
    expect(1 + 1).toBe(2);
  });
});
