import { useEffect, useState } from 'react';
import { useParams, Link } from 'wouter';
import WikiHeader from '../components/WikiHeader';
import WikiSidebar from '../components/WikiSidebar';
import WikiFooter from '../components/WikiFooter';
import ArticleView from '../components/ArticleView';
import SeoHead from '../components/SeoHead';
import { loadArticle } from '../lib/articleLoader';
import { coverFor, formatDate, SITE } from '../lib/site';
import type { Article } from '../types/article';

function plain(text: string): string {
  return text
    .replace(/\*\*/g, '')
    .replace(/\[\[([^\]|]+)\|?([^\]]*)\]\]/g, (_m, a, b) => (b || a))
    .replace(/\[([^\]]+)\]\([^)]+\)/g, '$1')
    .replace(/\n+/g, ' ')
    .trim();
}

export default function ArticlePage() {
  const { slug } = useParams<{ slug: string }>();
  const [article, setArticle] = useState<Article | null>(null);
  const [status, setStatus] = useState<'loading' | 'ready' | 'missing'>('loading');
  const [sidebarOpen, setSidebarOpen] = useState(false);

  useEffect(() => {
    if (!slug) return;
    let cancelled = false;
    setStatus('loading');
    loadArticle(slug)
      .then((a) => {
        if (cancelled) return;
        setArticle(a);
        setStatus('ready');
      })
      .catch(() => {
        if (cancelled) return;
        setArticle(null);
        setStatus('missing');
      });
    return () => {
      cancelled = true;
    };
  }, [slug]);

  const title = article ? `${article.metadata.title} · ${SITE.name}` : `Not found · ${SITE.name}`;
  const description = article ? plain(article.lead).slice(0, 180) : 'This page does not exist.';

  return (
    <div className="flex min-h-screen flex-col bg-background text-foreground">
      <SeoHead
        title={title}
        description={description}
        path={`/wiki/${slug ?? ''}`}
        image={article ? coverFor(article.metadata.slug) : undefined}
        type="article"
        noIndex={status === 'missing'}
      />
      <WikiHeader onMenuClick={() => setSidebarOpen((v) => !v)} />

      <div className="mx-auto flex w-full max-w-6xl flex-1">
        <WikiSidebar open={sidebarOpen} onClose={() => setSidebarOpen(false)} />

        <main className="min-w-0 flex-1 px-4 py-6 sm:px-6">
          {status === 'loading' && (
            <p className="py-8 text-sm text-muted-foreground" role="status">
              Loading…
            </p>
          )}

          {status === 'missing' && (
            <div className="py-8">
              <h1 className="mb-2 font-serif text-3xl">Nothing at this address</h1>
              <p className="mb-4 text-sm text-muted-foreground">
                There is no article called <span className="text-foreground">{slug}</span>.
              </p>
              <Link href="/wiki/main-page" className="text-sm text-accent link-underline">
                See all work
              </Link>
            </div>
          )}

          {status === 'ready' && article && (
            <>
              <nav aria-label="Breadcrumb" className="mb-4 flex flex-wrap items-center gap-2 text-xs text-muted-foreground">
                <Link href="/" className="hover:text-foreground">
                  Home
                </Link>
                <span aria-hidden="true">/</span>
                <Link href="/wiki/main-page" className="hover:text-foreground">
                  Work
                </Link>
                <span aria-hidden="true">/</span>
                <span className="text-foreground">{article.metadata.title}</span>
              </nav>

              <ArticleView article={article} />

              <p className="mt-10 text-xs text-muted-foreground">
                Last updated {formatDate(article.metadata.lastEdited)}. Something wrong here?{' '}
                <a href={`mailto:${SITE.email}?subject=${encodeURIComponent(article.metadata.title)}`} className="link-underline">
                  Tell me
                </a>
                .
              </p>
            </>
          )}
        </main>
      </div>

      <WikiFooter />
    </div>
  );
}
