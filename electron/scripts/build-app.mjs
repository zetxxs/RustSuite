import fs from 'node:fs';
import path from 'node:path';
import { execFileSync } from 'node:child_process';
import { fileURLToPath } from 'node:url';
import { createRequire } from 'node:module';

const require = createRequire(import.meta.url);
// Node v26+ has an unsettled-promise bug in yauzl/extract-zip stream.pipeline;
// override extract-zip in module cache with native .NET ZipFile extraction.
const extractZipPath = require.resolve('extract-zip');
require.cache[extractZipPath] = {
  id: extractZipPath,
  filename: extractZipPath,
  loaded: true,
  exports: async function extractWithDotNet(zipPath, opts) {
    fs.mkdirSync(opts.dir, { recursive: true });
    const cmd = `Add-Type -AssemblyName System.IO.Compression.FileSystem; [System.IO.Compression.ZipFile]::ExtractToDirectory('${zipPath.replace(/'/g, "''")}', '${opts.dir.replace(/'/g, "''")}')`;
    execFileSync(
      'powershell.exe',
      ['-NoProfile', '-NonInteractive', '-ExecutionPolicy', 'Bypass', '-Command', cmd],
      { stdio: 'pipe' }
    );
  },
};

const { packager } = require('@electron/packager');

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

async function main() {
  const slug = process.argv[2];
  if (!slug || !['rustcord', 'rustify', 'rusttube'].includes(slug)) {
    console.error('Usage: node scripts/build-app.mjs <rustcord|rustify|rusttube>');
    process.exit(1);
  }

  const electronRoot = path.resolve(__dirname, '..');
  const repoRoot = path.resolve(electronRoot, '..');
  const appDir = path.join(electronRoot, 'apps', slug);
  const cfg = JSON.parse(fs.readFileSync(path.join(appDir, 'app.config.json'), 'utf8'));
  const cacheDir = path.join(electronRoot, '.cache');

  const cachedZip = fs
    .readdirSync(cacheDir)
    .find((name) => /^electron-v(.+)-win32-x64\.zip$/i.test(name));
  if (!cachedZip) {
    throw new Error(`No cached win32-x64 Electron zip found in ${cacheDir}`);
  }
  const match = cachedZip.match(/^electron-v(.+)-win32-x64\.zip$/i);
  const electronVersion = match[1];

  const rootPkg = JSON.parse(fs.readFileSync(path.join(electronRoot, 'package.json'), 'utf8'));
  const appVersion = rootPkg.version;

  const stageDir = path.join(electronRoot, 'build', slug);
  const outDir = path.join(electronRoot, 'out', slug);
  fs.rmSync(stageDir, { recursive: true, force: true });
  fs.rmSync(outDir, { recursive: true, force: true });
  fs.mkdirSync(stageDir, { recursive: true });
  fs.mkdirSync(outDir, { recursive: true });

  for (const file of fs.readdirSync(path.join(electronRoot, 'src'))) {
    fs.copyFileSync(path.join(electronRoot, 'src', file), path.join(stageDir, file));
  }
  for (const file of ['app.config.json', 'inject.js', 'icon.ico', 'tray.png']) {
    fs.copyFileSync(path.join(appDir, file), path.join(stageDir, file));
  }

  fs.writeFileSync(
    path.join(stageDir, 'package.json'),
    JSON.stringify(
      {
        name: cfg.slug,
        productName: cfg.productName,
        version: appVersion,
        main: 'main.js',
        private: true,
      },
      null,
      2
    ),
    'utf8'
  );

  console.log(`Packaging ${cfg.productName} (${slug}) with Electron v${electronVersion}...`);
  const appPaths = await packager({
    dir: stageDir,
    platform: 'win32',
    arch: 'x64',
    electronVersion,
    electronZipDir: cacheDir,
    executableName: cfg.slug,
    icon: path.join(stageDir, 'icon.ico'),
    asar: true,
    overwrite: true,
    out: outDir,
    appVersion,
    win32metadata: {
      FileDescription: cfg.productName,
      ProductName: cfg.productName,
      CompanyName: 'zetxxs',
      InternalName: cfg.productName,
      OriginalFilename: `${cfg.slug}.exe`,
    },
  });

  const packagedDir = appPaths[0];
  const payloadDir = path.join(repoRoot, 'apps', slug, 'installer', 'payload');
  fs.mkdirSync(payloadDir, { recursive: true });
  const destZip = path.join(payloadDir, `${slug}-app.zip`);
  fs.rmSync(destZip, { force: true });

  const psCmd = `
Add-Type -AssemblyName System.IO.Compression.FileSystem
[System.IO.Compression.ZipFile]::CreateFromDirectory('${packagedDir.replace(/'/g, "''")}', '${destZip.replace(/'/g, "''")}', [System.IO.Compression.CompressionLevel]::Optimal, $false)
`;
  execFileSync(
    'powershell.exe',
    ['-NoProfile', '-NonInteractive', '-ExecutionPolicy', 'Bypass', '-Command', psCmd],
    { stdio: 'inherit' }
  );

  const zipBytes = fs.statSync(destZip).size;
  console.log(`Created ${destZip} (${zipBytes} bytes)`);
}

main().catch((err) => {
  console.error(err);
  process.exit(1);
});
