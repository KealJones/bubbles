import { expect, test } from 'vitest';
import { blowsPerDip } from './upgrades';

test('the friends show up on the tenth bubble', () => {
  expect(blowsPerDip(0n)).toBe(1);
  expect(blowsPerDip(9n)).toBe(1);
  expect(blowsPerDip(10n)).toBe(5);
});
