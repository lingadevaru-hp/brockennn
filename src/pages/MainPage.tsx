import { useEffect, useState } from 'react';
import { Link } from 'wouter';
import WikiHeader from '../components/WikiHeader';
import WikiSidebar from '../components/WikiSidebar';
import WikiFooter from '../components/WikiFooter';
import SeoHead from '../components/SeoHead';
import { loadArticlesIndex } from '../lib/articleLoader';
import { SITE, coverFor, mailto } from '../lib/site';
import type { ArticleIndexEntry } from '../types/article';

const SELECTED = ['foss-coin', 'thoshan-flash', 'homelab'];

export default function MainPage() {
  const [sidebarOpen, setSidebarOpen] = useState(false);
  const [articles, setArticles] = useState<ArticleIndexEntry[]>([]);

  useEffect(() => {
    loadArticlesIndex()
      .then((idx) => setArticles(idx.articles))
      .catch(() => setArticles([]));
  }, []);

  const selected = SELECTED.map((slug) => articles.find((a) => a.slug === slug)).filter(
    (a): a is ArticleIndexEntry => Boolean(a)
  );
  const rest = articles.filter((a) => !SELECTED.includes(a.slug));

  return (
    <div className="flex min-h-screen flex-col bg-background text-foreground">
      <SeoHead
        title={`Work · ${SITE.name}`}
        description="Live projects and write-ups: FOSS Coin on Solana, Thoshan Flash LLM, and a self-hosted cloud homelab."
        path="/wiki/main-page"
      />
      <WikiHeader onMenuClick={() => setSidebarOpen((v) => !v)} />

      <div className="mx-auto flex w-full max-w-6xl flex-1">
        <WikiSidebar open={sidebarOpen} onClose={() => setSidebarOpen(false)} />

        <main className="min-w-0 flex-1 px-4 py-10 sm:px-6">
          <h1 className="mb-3 font-serif text-4xl leading-tight">Work</h1>
          <p className="mb-10 max-w-[62ch] text-base leading-relaxed text-muted-foreground">
            Three things are actually running right now. Everything else on this site is a note about how they
            were built, what broke, and what I would do differently.
          </p>

          <h2 className="eyebrow mb-4">Selected</h2>
          <ul className="mb-14 space-y-8">
            {selected.map((a) => (
              <li key={a.id}>
                <Link href={`/wiki/${a.slug}`} className="group grid gap-5 sm:grid-cols-[220px_1fr] sm:items-start">
                  <img
                    src={coverFor(a.slug)}
                    alt=""
                    loading="lazy"
                    className="cover rounded-md border border-border transition-colors group-hover:border-accent/50"
                  />
                  <span className="block">
                    <span className="eyebrow">{a.category}</span>
                    <span className="mt-1.5 block text-xl font-medium text-foreground group-hover:text-accent">
                      {a.title}
                    </span>
                    <span className="mt-2 block max-w-[58ch] text-sm leading-relaxed text-muted-foreground">
                      {a.excerpt}
                    </span>
                    <span className="mt-3 inline-block text-sm text-accent">Read the write-up</span>
                  </span>
                </Link>
              </li>
            ))}
          </ul>

          <h2 className="eyebrow mb-4">Everything else</h2>
          <ul className="mb-14 divide-y divide-border border-y border-border">
            {rest.map((a) => (
              <li key={a.id}>
                <Link
                  href={`/wiki/${a.slug}`}
                  className="group flex flex-col gap-1 py-4 sm:flex-row sm:items-baseline sm:justify-between sm:gap-6"
                >
                  <span className="text-base text-foreground group-hover:text-accent">{a.title}</span>
                  <span className="eyebrow shrink-0">{a.category}</span>
                </Link>
              </li>
            ))}
          </ul>

          <h2 className="eyebrow mb-4">Elsewhere</h2>
          <ul className="flex flex-wrap gap-x-6 gap-y-2 text-sm">
            <li>
              <a href={mailto('Hello')} className="link-underline">
                {SITE.email}
              </a>
            </li>
            <li>
              <a href={SITE.github} target="_blank" rel="me noopener" className="link-underline">
                GitHub
              </a>
            </li>
            <li>
              <a href={SITE.huggingface} target="_blank" rel="me noopener" className="link-underline">
                Hugging Face
              </a>
            </li>
          </ul>
        </main>
      </div>

      <WikiFooter />
    </div>
  );
}
