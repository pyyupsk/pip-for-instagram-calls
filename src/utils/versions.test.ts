import { expect, test } from 'bun:test';

import { hasNewFeatures } from './versions';

test.each([
  ['1.0.1', '1.1.0', true],
  ['1.9.0', '2.0.0', true],
  ['1.1.0', '1.10.0', true],
  ['1.1.0', '1.1.1', false],
  ['1.1.0', '1.1.0', false],
])('%s to %s', (previous, current, expected) => {
  expect(hasNewFeatures(previous, current)).toBe(expected);
});
