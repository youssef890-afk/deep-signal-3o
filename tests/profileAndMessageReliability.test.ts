import assert from 'node:assert/strict';
import test from 'node:test';
import { mergeMessages } from '../src/lib/messageOrdering.ts';
import { buildRecoveryUsername } from '../src/lib/profileRecovery.ts';
import { getMaximumBirthDate, getSignupAgeBand, getSignupAgeIssue } from '../src/lib/ageEligibility.ts';
import { getProfileAvatarValidationError } from '../src/lib/profileAvatarValidation.ts';

test('profile recovery usernames are normalized and scoped to the authenticated user id', () => {
  const userId = '6ebd083a-5f2c-48ac-a89e-1f3b9c54a771';
  assert.equal(buildRecoveryUsername('Nabil-D', userId), 'nabild_9c54a771');
  assert.equal(buildRecoveryUsername('x', userId), 'user_9c54a771');
  assert.match(buildRecoveryUsername('a'.repeat(40), userId), /^[a-z0-9_]{3,30}$/);
});

test('signup age check requires 18 with exact birthday boundaries', () => {
  const today = new Date(2026, 10, 24, 12);
  assert.equal(getSignupAgeIssue('', today), 'required');
  assert.equal(getSignupAgeIssue('2026-02-30', today), 'invalid');
  assert.equal(getSignupAgeIssue('2008-11-25', today), 'underage');
  assert.equal(getSignupAgeIssue('2008-11-24', today), null);
  assert.equal(getSignupAgeIssue('2013-11-24', today), 'underage');
  assert.equal(getSignupAgeBand('2013-11-24', today), 'minor');
  assert.equal(getSignupAgeBand('2008-11-24', today), 'adult');
  assert.equal(getSignupAgeBand('2008-11-25', today), 'minor');
  assert.equal(getMaximumBirthDate(today), '2008-11-24');
});

test('signup age boundary handles leap day anniversaries safely', () => {
  const leapDay = new Date(2024, 1, 29, 12);
  assert.equal(getSignupAgeBand('2011-02-28', leapDay), 'minor');
  assert.equal(getSignupAgeBand('2011-03-01', leapDay), 'underage');
});

test('avatar validation accepts supported image formats and rejects unsupported or oversized files', () => {
  assert.equal(getProfileAvatarValidationError({ type: 'image/gif', size: 1024 }), null);
  assert.equal(getProfileAvatarValidationError({ type: 'image/svg+xml', size: 1024 }), 'اختر صورة بصيغة JPEG أو PNG أو WebP أو GIF.');
  assert.equal(getProfileAvatarValidationError({ type: 'image/png', size: 10 * 1024 * 1024 + 1 }), 'يجب ألا يتجاوز حجم الصورة 10 ميغابايت.');
});

test('message pages and Realtime events merge once in chronological order', () => {
  const first = { id: 'b', created_at: '2026-01-01T10:00:00.000Z', content: 'first' };
  const second = { id: 'c', created_at: '2026-01-01T10:00:00.000Z', content: 'second' };
  const last = { id: 'd', created_at: '2026-01-01T10:01:00.000Z', content: 'last' };

  assert.deepEqual(mergeMessages([last], [second, first], [second]), [first, second, last]);
});
