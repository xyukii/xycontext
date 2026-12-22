import { useState } from 'react';
import { Search, ArrowRight } from 'lucide-react';
import { t } from '../core/i18n';
import { runBrowserSearch } from '../core/search';
import type { Locale } from '../core/types';

interface WebSearchBarProps {
  locale: Locale;
}

export function WebSearchBar({ locale }: WebSearchBarProps) {
  const [query, setQuery] = useState('');

  async function submit(openInNewTab: boolean) {
    const trimmed = query.trim();
    if (!trimmed) return;
    await runBrowserSearch(trimmed, openInNewTab);
    if (openInNewTab) setQuery('');
  }

  function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    void submit(false);
  }

  function handleKeyDown(e: React.KeyboardEvent<HTMLInputElement>) {
    if ((e.ctrlKey || e.metaKey) && e.key === 'Enter') {
      e.preventDefault();
      void submit(true);
    }
  }

  return (
    <form
      onSubmit={handleSubmit}
      role="search"
      aria-label={t(locale, 'paletteGroupWeb')}
      className="surface-card flex items-center gap-2.5 rounded-2xl px-4 py-2.5 focus-within:border-[var(--space-accent)] transition-colors"
    >
      <Search className="h-4 w-4 shrink-0 accent-text" aria-hidden="true" />
      <input
        type="search"
        value={query}
        onChange={(e) => setQuery(e.target.value)}
        onKeyDown={handleKeyDown}
        placeholder={t(locale, 'webSearchPlaceholder')}
        className="flex-1 bg-transparent text-sm text-primary-token placeholder:text-muted-token focus:outline-none"
      />
      <span className="hidden text-[10px] text-muted-token lg:inline">
        {t(locale, 'webSearchHint')}
      </span>
      <button
        type="submit"
        disabled={!query.trim()}
        className="btn-press inline-flex items-center gap-1 rounded-xl px-3.5 py-1.5 text-xs font-semibold accent-solid hover:opacity-90 disabled:cursor-not-allowed disabled:opacity-45"
      >
        <span>{t(locale, 'webSearchButton')}</span>
        <ArrowRight className="h-3.5 w-3.5" aria-hidden="true" />
      </button>
    </form>
  );
}
