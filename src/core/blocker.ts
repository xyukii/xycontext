export function normalizeBlockedDomain(input: string): string {
  const raw = input.trim().toLowerCase();
  if (!raw) return '';
  try {
    const withProtocol = /^https?:\/\//i.test(raw) ? raw : `https://${raw}`;
    const hostname = new URL(withProtocol).hostname.replace(/^www\./, '');
    return hostname;
  } catch {
    return raw.replace(/^www\./, '').split('/')[0] ?? '';
  }
}

export function isUrlBlocked(url: string | undefined, blockedDomains: string[]): string | null {
  if (!url || blockedDomains.length === 0) return null;
  if (!url.startsWith('http://') && !url.startsWith('https://')) return null;

  try {
    const hostname = new URL(url).hostname.toLowerCase().replace(/^www\./, '');
    for (const entry of blockedDomains) {
      const domain = normalizeBlockedDomain(entry);
      if (!domain) continue;
      if (hostname === domain || hostname.endsWith(`.${domain}`)) {
        return domain;
      }
    }
    return null;
  } catch {
    return null;
  }
}
