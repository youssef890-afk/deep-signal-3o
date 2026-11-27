import assert from 'node:assert/strict';
import test from 'node:test';
import { getAppFeatureFlags } from '../src/lib/featureFlags.ts';

test('the default and Lite flavor keep Max games unavailable', () => {
  const expected = { games: false, lite: true, voiceRooms: true, jokalAI: true, liteSettings: true };
  assert.deepEqual(getAppFeatureFlags(undefined), expected);
  assert.deepEqual(getAppFeatureFlags('lite'), expected);
});

test('the Max flavor enables games', () => {
  assert.deepEqual(getAppFeatureFlags('max'), {
    games: true, lite: false, voiceRooms: true, jokalAI: true, liteSettings: true,
  });
});

test('unsupported flavors fail instead of silently selecting a variant', () => {
  assert.throws(() => getAppFeatureFlags('maxx'), /Unsupported VITE_APP_FLAVOR/);
});
