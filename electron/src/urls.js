function isAllowedHost(host, allowed) {
  const normalized = String(host || '').toLowerCase();
  return allowed.some(
    (domain) => normalized === domain || normalized.endsWith('.' + domain)
  );
}

function isGoogleAuthHost(host) {
  const normalized = String(host || '').toLowerCase();
  if (
    isAllowedHost(normalized, [
      'google.com',
      'googleapis.com',
      'gstatic.com',
      'googleusercontent.com',
      'recaptcha.net',
      'accounts.youtube.com',
    ])
  ) {
    return true;
  }

  const parts = normalized.split('.');
  if (
    parts.length >= 2 &&
    parts[parts.length - 2] === 'google' &&
    parts[parts.length - 1].length === 2 &&
    /^[a-z]{2}$/.test(parts[parts.length - 1])
  ) {
    return true;
  }

  return (
    parts.length >= 3 &&
    parts[parts.length - 3] === 'google' &&
    (parts[parts.length - 2] === 'com' || parts[parts.length - 2] === 'co') &&
    parts[parts.length - 1].length === 2 &&
    /^[a-z]{2}$/.test(parts[parts.length - 1])
  );
}

function parseUrlSafe(rawUrl) {
  try {
    return new URL(String(rawUrl));
  } catch {
    return null;
  }
}

function isInternalUrl(rawUrl, cfg) {
  const url = parseUrlSafe(rawUrl);
  if (!url) return false;
  const scheme = url.protocol.replace(/:$/, '').toLowerCase();
  if (['about', 'blob', 'data', 'tauri'].includes(scheme)) return true;
  if (scheme !== 'http' && scheme !== 'https') return false;
  const host = url.hostname;
  if (!host) return false;
  return isGoogleAuthHost(host) || isAllowedHost(host, (cfg && cfg.internalHosts) || []);
}

function isPopupAllowed(rawUrl, cfg) {
  const url = parseUrlSafe(rawUrl);
  if (!url) return false;
  const scheme = url.protocol.replace(/:$/, '').toLowerCase();
  if (['about', 'blob', 'data'].includes(scheme)) return true;
  if (scheme !== 'http' && scheme !== 'https') return false;
  const host = url.hostname;
  if (!host) return false;
  const popupHosts = (cfg && (cfg.popupHosts || cfg.internalHosts)) || [];
  return isGoogleAuthHost(host) || isAllowedHost(host, popupHosts);
}

module.exports = {
  isAllowedHost,
  isGoogleAuthHost,
  isInternalUrl,
  isPopupAllowed,
};
