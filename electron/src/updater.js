const https = require('https');
const fs = require('fs');
const os = require('os');
const path = require('path');
const crypto = require('crypto');
const { spawn } = require('child_process');

const DEFAULT_UPDATE_REPO = 'zetxxs/RustSuite';

function parseSemver(raw) {
  const trimmed = String(raw || '').trim();
  let afterPrefix;
  const lowerIdx = trimmed.indexOf('-v');
  const upperIdx = trimmed.indexOf('-V');
  if (lowerIdx !== -1) {
    afterPrefix = trimmed.slice(lowerIdx + 2);
  } else if (upperIdx !== -1) {
    afterPrefix = trimmed.slice(upperIdx + 2);
  } else {
    afterPrefix = trimmed
      .replace(/^rustcord-/, '')
      .replace(/^[vV]+/, '');
  }
  const clean = (afterPrefix.split(/[-+]/)[0] || '0.0.0');
  const parts = clean.split('.').map((p) => {
    const n = Number.parseInt(p, 10);
    return Number.isFinite(n) && n >= 0 ? n : 0;
  });
  return [parts[0] || 0, parts[1] || 0, parts[2] || 0];
}

function isNewerVersion(latest, current) {
  const a = parseSemver(latest);
  const b = parseSemver(current);
  for (let i = 0; i < 3; i++) {
    if (a[i] > b[i]) return true;
    if (a[i] < b[i]) return false;
  }
  return false;
}

function parseSha256ForAsset(sumsText, filename) {
  const target = String(filename || '').toLowerCase();
  for (const line of String(sumsText || '').split(/\r?\n/)) {
    const trimmed = line.trim();
    if (!trimmed) continue;
    const parts = trimmed.split(/\s+/);
    if (parts.length < 2) continue;
    const hash = parts[0];
    const filePart = parts[1].replace(/^\*/, '');
    const normalizedName = (filePart.split(/[/\\]/).pop() || filePart).toLowerCase();
    if (normalizedName === target && /^[0-9a-fA-F]{64}$/.test(hash)) {
      return hash.toLowerCase();
    }
  }
  return null;
}

function requestWithRedirects(url, headers, maxRedirects = 5, timeoutMs = 20000) {
  return new Promise((resolve, reject) => {
    const req = https.get(url, { headers, timeout: timeoutMs }, (res) => {
      if (
        [301, 302, 303, 307, 308].includes(res.statusCode) &&
        res.headers.location &&
        maxRedirects > 0
      ) {
        res.resume();
        const nextUrl = new URL(res.headers.location, url).toString();
        requestWithRedirects(nextUrl, headers, maxRedirects - 1, timeoutMs).then(resolve, reject);
        return;
      }
      if (res.statusCode < 200 || res.statusCode >= 300) {
        res.resume();
        reject(new Error(`HTTP ${res.statusCode}`));
        return;
      }
      resolve(res);
    });
    req.on('timeout', () => {
      req.destroy(new Error('Request timeout'));
    });
    req.on('error', reject);
  });
}

async function fetchText(url, userAgent) {
  const res = await requestWithRedirects(url, {
    'User-Agent': userAgent,
    Accept: 'application/vnd.github+json',
  });
  return new Promise((resolve, reject) => {
    const chunks = [];
    res.on('data', (c) => chunks.push(c));
    res.on('end', () => resolve(Buffer.concat(chunks).toString('utf8')));
    res.on('error', reject);
  });
}

async function downloadFile(url, destPath, userAgent) {
  const res = await requestWithRedirects(url, { 'User-Agent': userAgent }, 5, 120000);
  return new Promise((resolve, reject) => {
    const out = fs.createWriteStream(destPath);
    res.pipe(out);
    out.on('finish', () => out.close(() => resolve()));
    out.on('error', (err) => {
      out.close(() => {});
      reject(err);
    });
    res.on('error', reject);
  });
}

function computeSha256(filePath) {
  return new Promise((resolve, reject) => {
    const hash = crypto.createHash('sha256');
    const stream = fs.createReadStream(filePath);
    stream.on('data', (chunk) => hash.update(chunk));
    stream.on('end', () => resolve(hash.digest('hex').toLowerCase()));
    stream.on('error', reject);
  });
}

let updateInProgress = false;

async function checkForUpdates({ app, cfg, repo, notifyIfCurrent, notifyFn }) {
  if (updateInProgress) return;
  updateInProgress = true;
  const userAgent = `${cfg.productName.replace(/\s+/g, '')}/${app.getVersion()}`;
  const targetRepo = (repo || DEFAULT_UPDATE_REPO).trim();

  try {
    let releases;
    try {
      const raw = await fetchText(
        `https://api.github.com/repos/${targetRepo}/releases?per_page=20`,
        userAgent
      );
      releases = JSON.parse(raw);
    } catch (err) {
      if (notifyIfCurrent) {
        notifyFn(
          cfg.productName,
          `No se pudo comprobar actualizaciones en GitHub (${err.message || err}).`
        );
      }
      return;
    }

    const rel = Array.isArray(releases)
      ? releases.find(
          (r) =>
            !r.draft &&
            !r.prerelease &&
            Array.isArray(r.assets) &&
            r.assets.some((a) => a.name === cfg.setupAsset)
        )
      : null;

    if (!rel) {
      if (notifyIfCurrent) {
        notifyFn(
          cfg.productName,
          `Ya tienes la última versión (v${app.getVersion()}).`
        );
      }
      return;
    }

    const currentVersion = app.getVersion();
    if (!isNewerVersion(rel.tag_name, currentVersion)) {
      if (notifyIfCurrent) {
        notifyFn(cfg.productName, `Ya tienes la última versión (v${currentVersion}).`);
      }
      return;
    }

    const setupObj = rel.assets.find((a) => a.name === cfg.setupAsset);
    const sumsObj = rel.assets.find((a) => a.name === 'SHA256SUMS.txt');
    if (!setupObj || !setupObj.browser_download_url) {
      if (notifyIfCurrent) {
        notifyFn(
          'Actualización disponible',
          `Se encontró ${rel.tag_name}, pero aún no incluye ${cfg.setupAsset}.`
        );
      }
      return;
    }

    notifyFn(
      `Actualización de ${cfg.productName} disponible`,
      `Descargando ${rel.tag_name}… La app se actualizará automáticamente.`
    );

    const sanitizedTag = String(rel.tag_name).replace(/[^a-zA-Z0-9.-]/g, '_');
    const installerName = cfg.setupAsset.replace(/\.exe$/i, `-${sanitizedTag}.exe`);
    const installerPath = path.join(os.tmpdir(), installerName);

    try {
      await downloadFile(setupObj.browser_download_url, installerPath, userAgent);
    } catch (err) {
      notifyFn(
        `Error al actualizar ${cfg.productName}`,
        `No se pudo descargar el instalador: ${err.message || err}`
      );
      return;
    }

    if (sumsObj && sumsObj.browser_download_url) {
      let sumsText;
      try {
        sumsText = await fetchText(sumsObj.browser_download_url, userAgent);
      } catch (err) {
        try { fs.unlinkSync(installerPath); } catch {}
        notifyFn(
          'Actualización cancelada',
          `No se pudo descargar SHA256SUMS.txt: ${err.message || err}`
        );
        return;
      }

      const expectedHash = parseSha256ForAsset(sumsText, cfg.setupAsset);
      if (expectedHash) {
        try {
          const actualHash = await computeSha256(installerPath);
          if (actualHash !== expectedHash) {
            try { fs.unlinkSync(installerPath); } catch {}
            notifyFn(
              'Actualización cancelada',
              'La verificación SHA-256 del instalador no coincide.'
            );
            return;
          }
        } catch (err) {
          try { fs.unlinkSync(installerPath); } catch {}
          notifyFn(
            'Actualización cancelada',
            `No se pudo verificar SHA-256: ${err.message || err}`
          );
          return;
        }
      }
    }

    try {
      const child = spawn(installerPath, [], { detached: true, stdio: 'ignore' });
      child.unref();
      setTimeout(() => app.quit(), 300);
    } catch (err) {
      notifyFn(
        `Error al actualizar ${cfg.productName}`,
        `No se pudo iniciar el instalador: ${err.message || err}`
      );
    }
  } finally {
    updateInProgress = false;
  }
}

function spawnPeriodicUpdateChecker({ app, cfg, getRepo, notifyFn }) {
  setTimeout(() => {
    checkForUpdates({ app, cfg, repo: getRepo(), notifyIfCurrent: false, notifyFn });
    setInterval(() => {
      checkForUpdates({ app, cfg, repo: getRepo(), notifyIfCurrent: false, notifyFn });
    }, 6 * 60 * 60 * 1000).unref();
  }, 2000).unref();
}

module.exports = {
  DEFAULT_UPDATE_REPO,
  parseSemver,
  isNewerVersion,
  parseSha256ForAsset,
  checkForUpdates,
  spawnPeriodicUpdateChecker,
};
