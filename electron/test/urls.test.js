const test = require('node:test');
const assert = require('node:assert/strict');
const fs = require('node:fs');
const path = require('node:path');
const { isGoogleAuthHost, isInternalUrl, isPopupAllowed } = require('../src/urls');

function loadAppCfg(slug) {
  return JSON.parse(
    fs.readFileSync(path.join(__dirname, '..', 'apps', slug, 'app.config.json'), 'utf8')
  );
}

test('validates Google auth hosts including regional ccTLDs', () => {
  assert.equal(isGoogleAuthHost('accounts.google.com'), true);
  assert.equal(isGoogleAuthHost('accounts.google.com.co'), true);
  assert.equal(isGoogleAuthHost('www.google.es'), true);
  assert.equal(isGoogleAuthHost('accounts.google.co.uk'), true);
  assert.equal(isGoogleAuthHost('accounts.youtube.com'), true);
  assert.equal(isGoogleAuthHost('ssl.gstatic.com'), true);
  assert.equal(isGoogleAuthHost('evilgoogle.com'), false);
  assert.equal(isGoogleAuthHost('google.com.evil.org'), false);
});

test('allows internal and popup URLs per app config and rejects external sites', () => {
  const rustcord = loadAppCfg('rustcord');
  assert.equal(isInternalUrl('https://discord.com/channels/@me', rustcord), true);
  assert.equal(isPopupAllowed('https://accounts.google.com/o/oauth2/v2/auth', rustcord), true);
  assert.equal(isInternalUrl('https://example.com', rustcord), false);

  const rustify = loadAppCfg('rustify');
  assert.equal(isInternalUrl('https://open.spotify.com/', rustify), true);
  assert.equal(isInternalUrl('https://evil.org', rustify), false);

  const rusttube = loadAppCfg('rusttube');
  assert.equal(isInternalUrl('https://music.youtube.com/', rusttube), true);
  assert.equal(isInternalUrl('https://accounts.google.com.co/', rusttube), true);
  assert.equal(isInternalUrl('https://github.com', rusttube), false);
});
