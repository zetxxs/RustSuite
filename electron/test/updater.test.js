const test = require('node:test');
const assert = require('node:assert/strict');
const { isNewerVersion, parseSha256ForAsset } = require('../src/updater');

test('compares semver tags correctly', () => {
  assert.equal(isNewerVersion('v2.0.0', '1.4.0'), true);
  assert.equal(isNewerVersion('rustcord-v2.0.0', '1.4.0'), true);
  assert.equal(isNewerVersion('2.0.1', 'v2.0.0'), true);
  assert.equal(isNewerVersion('v3.0.0', '2.9.9'), true);
  assert.equal(isNewerVersion('rustcord-v2.0.0', '2.0.0'), false);
  assert.equal(isNewerVersion('v2.0.0', '2.0.0'), false);
  assert.equal(isNewerVersion('v1.9.9', '2.0.0'), false);
});

test('parses SHA256SUMS.txt for setup asset', () => {
  const sums = [
    'e3b0c44298fc1c149afbf4c8996fb92427ae41e4649b934ca495991b7852b855  RustCord_portable.exe',
    'A1B2C3D4E5F60718293A4B5C6D7E8F90112233445566778899AABBCCDDEEFF00  dist/RustCordSetup.exe',
  ].join('\n');

  assert.equal(
    parseSha256ForAsset(sums, 'RustCordSetup.exe'),
    'a1b2c3d4e5f60718293a4b5c6d7e8f90112233445566778899aabbccddeeff00'
  );
  assert.equal(parseSha256ForAsset(sums, 'missing.exe'), null);
});
