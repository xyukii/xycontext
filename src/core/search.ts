export function hasChromeSearchApi(): boolean {
  return typeof chrome !== 'undefined' && typeof chrome.search?.query === 'function';
}

export function buildFallbackSearchUrl(query: string): string {
  return `https://www.google.com/search?q=${encodeURIComponent(query.trim())}`;
}

export async function runBrowserSearch(query: string, openInNewTab = false): Promise<boolean> {
  const trimmed = query.trim();
  if (!trimmed) return false;

  if (hasChromeSearchApi()) {
    await chrome.search.query({
      text: trimmed,
      disposition: openInNewTab ? 'NEW_TAB' : 'CURRENT_TAB',
    });
    return true;
  }

  // Fallback for non-extension preview / automated browser QA
  const url = buildFallbackSearchUrl(trimmed);
  if (typeof window !== 'undefined') {
    if (openInNewTab) {
      window.open(url, '_blank', 'noopener,noreferrer');
    } else {
      window.location.assign(url);
    }
  }
  return true;
}
