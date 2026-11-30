import { useEffect, useState } from 'react';
import { Link, useLocation } from 'wouter';
import { X } from 'lucide-react';
import { loadArticlesIndex } from '../lib/articleLoader';
import { CATEGORY_ORDER } from '../lib/site';
import type { ArticleIndexEntry } from '../types/article';

interface WikiSidebarProps {
  open: boolean;
  onClose: () => void;
}

/** Article list, grouped. Built from the same index the pages read, so it can never go stale. */
export default function WikiSidebar({ open, onClose }: WikiSidebarProps) {
  const [articles, setArticles] = useState<ArticleIndexEntry[]>([]);
  const [location] = useLocation();

  useEffect(() => {
    loadArticlesIndex().then((idx) => setArticles(idx.articles));
  }, []);

  useEffect(() => {
    onClose();
    // close the drawer whenever the route changes
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [location]);

  const groups = CATEGORY_ORDER.map((category) => ({
    category,
    items: articles.filter((a) => a.category === category),
  })).filter((g) => g.items.length > 0);

  return (
    <>
      {open && (
        <div
          className="fixed inset-0 z-30 bg-background/70 md:hidden"
          onClick={onClose}
          aria-hidden="true"
        />
      )}
      <aside
        className={`${
          open ? 'block' : 'hidden'
        } fixed inset-y-0 left-0 z-40 w-64 overflow-y-auto border-r border-border bg-sidebar p-4 md:static md:z-0 md:block md:w-56 md:shrink-0 md:overflow-visible md:bg-transparent`}
        aria-label="All articles"
      >
        <div className="md:sticky md:top-14 md:max-h-[calc(100vh-3.5rem)] md:overflow-y-auto">
        <div className="mb-4 flex items-center justify-between md:hidden">
          <span className="eyebrow">Articles</span>
          <button type="button" onClick={onClose} aria-label="Close menu" className="text-muted-foreground">
            <X size={16} />
          </button>
        </div>

        <Link href="/wiki/main-page" className="mb-4 block text-sm text-muted-foreground hover:text-foreground">
          Index
        </Link>

        {groups.map((group) => (
          <section key={group.category} className="mb-5">
            <h2 className="eyebrow mb-2">{group.category}</h2>
            <ul className="space-y-1.5">
              {group.items.map((a) => (
                <li key={a.id}>
                  <Link
                    href={`/wiki/${a.slug}`}
                    className={`block truncate text-sm transition-colors ${
                      location === `/wiki/${a.slug}`
                        ? 'text-foreground'
                        : 'text-muted-foreground hover:text-foreground'
                    }`}
                  >
                    {a.title}
                  </Link>
                </li>
              ))}
            </ul>
          </section>
        ))}
        </div>
      </aside>
    </>
  );
}
