import { useEffect, useState } from 'react';
import { useLocation, Link } from 'wouter';
import WikiHeader from '../components/WikiHeader';
import WikiSidebar from '../components/WikiSidebar';
import WikiFooter from '../components/WikiFooter';
import SeoHead from '../components/SeoHead';
import ArticleSearch from '../components/ArticleSearch';
import { searchArticles } from '../lib/articleLoader';
import { coverFor } from '../lib/site';
import type { ArticleIndexEntry } from '../types/article';

export default function SearchPage() {
  const [location] = useLocation();
  const [sidebarOpen, setSidebarOpen] = useState(false);
  const [results, setResults] = useState<ArticleIndexEntry[]>([]);
  const [query, setQuery] = useState('');
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const q = new URLSearchParams(window.location.search).get('q') ?? '';
    setQuery(q);
    setLoading(true);
    let cancelled = false;
    searchArticles(q)
      .then((r) => {
        if (!cancelled) {
          setResults(r);
          setLoading(false);
        }
      })
      .catch(() => {
        if (!cancelled) {
          setResults([]);
          setLoading(false);
        }
      });
    return () => {
      cancelled = true;
    };
  }, [location]);

  return (
    <div className="flex min-h-screen flex-col bg-background text-foreground">
      <SeoHead
        title={query ? `${query} · search · Lingadevaru H P` : 'Search · Lingadevaru H P'}
        description="Search the notes and write-ups."
        path="/wiki/search"
        noIndex
      />
      <WikiHeader onMenuClick={() => setSidebarOpen((v) => !v)} />

      <div className="mx-auto flex w-full max-w-6xl flex-1">
        <WikiSidebar open={sidebarOpen} onClose={() => setSidebarOpen(false)} />

        <main className="min-w-0 flex-1 px-4 py-8 sm:px-6">
          <h1 className="mb-1 font-serif text-3xl">
            {query ? <>Results for “{query}”</> : 'Search'}
          </h1>
          <p className="mb-6 text-sm text-muted-foreground">
            {loading ? 'Searching…' : `${results.length} ${results.length === 1 ? 'article' : 'articles'}`}
          </p>

          <div className="mb-8 max-w-md">
            <ArticleSearch variant="hero" />
          </div>

          {!loading && results.length === 0 && (
            <div className="max-w-md text-sm text-muted-foreground">
              <p className="mb-3">Nothing matched. Try a shorter word, or browse everything.</p>
              <Link href="/wiki/main-page" className="text-accent link-underline">
                See all work
              </Link>
            </div>
          )}

          <ul className="grid gap-6 sm:grid-cols-2">
            {results.map((r) => (
              <li key={r.id}>
                <Link href={`/wiki/${r.slug}`} className="group block">
                  <img
                    src={coverFor(r.slug)}
                    alt=""
                    loading="lazy"
                    className="cover mb-3 rounded-md border border-border"
                  />
                  <span className="eyebrow">{r.category}</span>
                  <span className="mt-1 block text-base font-medium text-foreground group-hover:text-accent">
                    {r.title}
                  </span>
                  <span className="mt-1 block text-sm leading-relaxed text-muted-foreground">{r.excerpt}</span>
                </Link>
              </li>
            ))}
          </ul>
        </main>
      </div>

      <WikiFooter />
    </div>
  );
}
