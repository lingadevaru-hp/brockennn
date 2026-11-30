import { useEffect, useRef, useState } from 'react';
import { useLocation } from 'wouter';
import { searchArticles } from '../lib/articleLoader';
import type { ArticleIndexEntry } from '../types/article';

interface ArticleSearchProps {
  variant?: 'bar' | 'hero';
  label?: string;
  className?: string;
  style?: React.CSSProperties;
}

/**
 * The only search box on the site. The header and the landing hero both use it,
 * so behaviour (keyboard, submit, empty state) cannot drift between them.
 * It never draws a focus glow: the field stays quiet, the caret is the signal.
 */
export default function ArticleSearch({
  variant = 'bar',
  label = 'Search articles',
  className = '',
  style,
}: ArticleSearchProps) {
  const [query, setQuery] = useState('');
  const [suggestions, setSuggestions] = useState<ArticleIndexEntry[]>([]);
  const [open, setOpen] = useState(false);
  const [activeIdx, setActiveIdx] = useState(-1);
  const wrapRef = useRef<HTMLDivElement>(null);
  const [, setLocation] = useLocation();

  useEffect(() => {
    if (query.trim().length < 2) {
      setSuggestions([]);
      setOpen(false);
      return;
    }
    let cancelled = false;
    searchArticles(query).then((results) => {
      if (cancelled) return;
      setSuggestions(results.slice(0, 6));
      setOpen(true);
      setActiveIdx(-1);
    });
    return () => {
      cancelled = true;
    };
  }, [query]);

  useEffect(() => {
    function onDocClick(e: MouseEvent) {
      if (wrapRef.current && !wrapRef.current.contains(e.target as Node)) setOpen(false);
    }
    document.addEventListener('mousedown', onDocClick);
    return () => document.removeEventListener('mousedown', onDocClick);
  }, []);

  function go(slug: string) {
    setOpen(false);
    setQuery('');
    setLocation(`/wiki/${slug}`);
  }

  function onSubmit(e: React.FormEvent) {
    e.preventDefault();
    setOpen(false);
    const q = query.trim();
    if (q) setLocation(`/wiki/search?q=${encodeURIComponent(q)}`);
  }

  function onKeyDown(e: React.KeyboardEvent) {
    if (e.key === 'ArrowDown') {
      e.preventDefault();
      setActiveIdx((i) => Math.min(i + 1, suggestions.length - 1));
    } else if (e.key === 'ArrowUp') {
      e.preventDefault();
      setActiveIdx((i) => Math.max(i - 1, -1));
    } else if (e.key === 'Enter' && activeIdx >= 0 && suggestions[activeIdx]) {
      e.preventDefault();
      go(suggestions[activeIdx].slug);
    } else if (e.key === 'Escape') {
      setOpen(false);
    }
  }

  const hero = variant === 'hero';

  return (
    <div ref={wrapRef} className={`relative w-full ${className}`} style={style}>
      <form
        role="search"
        onSubmit={onSubmit}
        className={`flex items-stretch border border-border bg-card ${hero ? 'rounded-lg' : 'rounded-md'}`}
      >
        <label htmlFor={`article-search-${variant}`} className="sr-only">
          {label}
        </label>
        <span className="flex items-center pl-3 pr-2 text-muted-foreground" aria-hidden="true">
          <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round">
            <circle cx="11" cy="11" r="7" />
            <line x1="20" y1="20" x2="16" y2="16" />
          </svg>
        </span>
        <input
          id={`article-search-${variant}`}
          type="text"
          inputMode="search"
          autoComplete="off"
          value={query}
          onChange={(e) => setQuery(e.target.value)}
          onKeyDown={onKeyDown}
          onFocus={() => query.trim().length >= 2 && setOpen(true)}
          placeholder="Search articles"
          className={`min-w-0 flex-1 bg-transparent text-foreground placeholder:text-muted-foreground ${
            hero ? 'py-3 text-sm' : 'py-1.5 text-sm'
          }`}
        />
        <button
          type="submit"
          className={`shrink-0 border-l border-border text-sm text-muted-foreground transition-colors hover:text-foreground ${
            hero ? 'px-4' : 'px-3'
          }`}
        >
          Search
        </button>
      </form>

      {open && suggestions.length > 0 && (
        <ul className="absolute left-0 right-0 top-full z-50 mt-1 overflow-hidden rounded-md border border-border bg-popover shadow-lg">
          {suggestions.map((s, i) => (
            <li key={s.id} className="border-t border-border first:border-t-0">
              <button
                type="button"
                onMouseDown={(e) => {
                  e.preventDefault();
                  go(s.slug);
                }}
                onMouseEnter={() => setActiveIdx(i)}
                className={`flex w-full items-center gap-3 px-3 py-2 text-left text-sm ${
                  i === activeIdx ? 'bg-secondary text-foreground' : 'text-muted-foreground'
                }`}
              >
                <span className="truncate">{s.title}</span>
                <span className="eyebrow ml-auto shrink-0">{s.category}</span>
              </button>
            </li>
          ))}
        </ul>
      )}
    </div>
  );
}
