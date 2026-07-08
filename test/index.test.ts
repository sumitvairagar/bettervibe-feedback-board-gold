import { describe, it, expect } from 'vitest';
import * as indexModule from '../src/index';

describe('src/index.ts', () => {
  it('should load the module without errors', () => {
    expect(indexModule).toBeDefined();
  });
});
