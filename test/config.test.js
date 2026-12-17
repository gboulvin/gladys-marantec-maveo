import { test } from 'node:test';
import assert from 'node:assert/strict';
import { DEFAULT_CONFIG, hasCredentials, normalizeConfig } from '../src/config.js';

test('normalizeConfig applies the defaults and trims the email', () => {
  assert.deepEqual(normalizeConfig(), { region: 'eu', email: '', password: '' });
  const config = normalizeConfig({ email: ' a@b.c ', password: 'x', region: 'us' });
  assert.deepEqual(config, { email: 'a@b.c', password: 'x', region: 'us' });
});

test('an unknown region falls back to the default', () => {
  assert.equal(normalizeConfig({ region: 'mars' }).region, DEFAULT_CONFIG.region);
});

test('hasCredentials needs both the email and the password', () => {
  assert.equal(hasCredentials(normalizeConfig({ email: 'a@b.c' })), false);
  assert.equal(hasCredentials(normalizeConfig({ email: 'a@b.c', password: 'x' })), true);
});
