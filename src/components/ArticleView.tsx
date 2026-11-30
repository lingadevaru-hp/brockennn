import { useEffect, useRef, useState } from 'react';
import { Link } from 'wouter';
import type { Article, ArticleIndexEntry } from '../types/article';
import Infobox from './Infobox';
import TableOfContents from './TableOfContents';
import Section from './Section';
import References from './References';
import { loadArticlesIndex } from '../lib/articleLoader';
import { coverFor, formatDate } from '../lib/site';

interface ArticleViewProps {
  article: Article;
}

function wikiSlug(raw: string): string {
  return raw.trim().toLowerCase().replace(/\s+/g, '-').replace(/[^a-z0-9-]/g, '');
}

/** Inline markup rendered as React nodes: no HTML string ever reaches the DOM. */
function renderInline(text: string): React.ReactNode[] {
  const parts = text.split(/(\[\[.*?\]\]|\*\*.*?\*\*|\*.*?\*|\[.*?\]\(.*?\))/g);
  return parts.filter(Boolean).map((part, i) => {
    if (part.startsWith('[[') && part.endsWith(']]')) {
      const [raw, label] = part.slice(2, -2).split('|');
      return (
        <Link key={i} href={`/wiki/${wikiSlug(raw)}`} className="link-underline">
          {(label ?? raw).trim()}
        </Link>
      );
    }
    if (part.startsWith('**') && part.endsWith('**')) {
      return (
        <strong key={i} className="font-medium text-foreground">
          {part.slice(2, -2)}
        </strong>
      );
    }
    if (part.startsWith('*') && part.endsWith('*') && part.length > 2) {
      return <em key={i}>{part.slice(1, -1)}</em>;
    }
    const link = part.match(/^\[([^\]]+)\]\((https?:\/\/[^)]+)\)$/);
    if (link) {
      return (
        <a key={i} href={link[2]} target="_blank" rel="noopener noreferrer" className="link-underline">
          {link[1]}
        </a>
      );
    }
    return <span key={i}>{part}</span>;
  });
}

export default function ArticleView({ article }: ArticleViewProps) {
  const [activeSection, setActiveSection] = useState('');
  const [textSize, setTextSize] = useState<'sm' | 'base' | 'lg'>('base');
  const [wide, setWide] = useState(false);
  const [allArticles, setAllArticles] = useState<ArticleIndexEntry[]>([]);
  const bodyRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    try {
      const raw = localStorage.getItem('article-preferences');
      if (!raw) return;
      const prefs = JSON.parse(raw) as { textSize?: 'sm' | 'base' | 'lg'; wide?: boolean };
      if (prefs.textSize) setTextSize(prefs.textSize);
      if (typeof prefs.wide === 'boolean') setWide(prefs.wide);
    } catch {
      /* a corrupt preference is not worth breaking the page over */
    }
    loadArticlesIndex().then((idx) => setAllArticles(idx.articles));
  }, []);

  useEffect(() => {
    try {
      localStorage.setItem('article-preferences', JSON.stringify({ textSize, wide }));
    } catch {
      /* private mode: preference simply does not persist */
    }
  }, [textSize, wide]);

  useEffect(() => {
    const observer = new IntersectionObserver(
      (entries) => {
        for (const entry of entries) {
          if (entry.isIntersecting) setActiveSection(entry.target.id);
        }
      },
      { rootMargin: '-15% 0px -75% 0px' }
    );
    bodyRef.current?.querySelectorAll('.wiki-section[id]').forEach((el) => observer.observe(el));
    return () => observer.disconnect();
  }, [article]);

  const related = article.relatedArticles
    .map((slug) => allArticles.find((a) => a.slug === slug))
    .filter((a): a is ArticleIndexEntry => Boolean(a));

  return (
    <div className="flex flex-1 gap-10">
      <div
        ref={bodyRef}
        className={`min-w-0 flex-1 ${textSize === 'sm' ? 'text-sm' : textSize === 'lg' ? 'text-lg' : 'text-base'} ${
          wide ? 'max-w-none' : 'max-w-[68ch]'
        }`}
      >
        <h1 className="mb-2 font-serif text-3xl leading-tight text-foreground sm:text-4xl">
          {article.metadata.title}
        </h1>

        <p className="mb-6 flex flex-wrap items-center gap-x-2 gap-y-1 border-b border-border pb-3 text-xs text-muted-foreground">
          <span>Updated {formatDate(article.metadata.lastEdited)}</span>
          <span aria-hidden="true">·</span>
          <span>{article.metadata.category}</span>
        </p>

        {article.infobox && <Infobox data={article.infobox} />}

        <div className="clearfix">
          {article.lead.split(/\n\n+/).map((para, i) => (
            <p key={i} className="mb-4 leading-relaxed">
              {renderInline(para)}
            </p>
          ))}
        </div>

        <TableOfContents sections={article.sections} activeId={activeSection} variant="inline" />

        {article.sections.map((section) => (
          <Section key={section.id} section={section} />
        ))}

        {article.notes && article.notes.length > 0 && (
          <section className="mt-10 border-t border-border pt-6">
            <h2 className="mb-3 font-serif text-xl">Notes</h2>
            <div className="space-y-4">
              {article.notes.map((note) => (
                <div key={note.title}>
                  <h3 className="mb-1 text-sm font-medium text-foreground">{note.title}</h3>
                  <p className="text-sm leading-relaxed text-muted-foreground">{note.content}</p>
                </div>
              ))}
            </div>
          </section>
        )}

        <References references={article.references} />

        <p className="mt-6 border-t border-border pt-3 text-sm text-muted-foreground">
          Filed under{' '}
          {article.categories.map((cat, i) => (
            <span key={cat}>
              {i > 0 && ', '}
              <Link href={`/wiki/search?q=${encodeURIComponent(cat)}`} className="link-underline">
                {cat}
              </Link>
            </span>
          ))}
        </p>
      </div>

      <aside className="hidden w-56 shrink-0 lg:block">
        <div className="sticky top-20 space-y-6">
          <TableOfContents sections={article.sections} activeId={activeSection} variant="rail" />

          <div>
            <h2 className="eyebrow mb-2">Reading</h2>
            <div className="flex gap-1" role="group" aria-label="Text size">
              {(['sm', 'base', 'lg'] as const).map((size) => (
                <button
                  key={size}
                  type="button"
                  onClick={() => setTextSize(size)}
                  aria-pressed={textSize === size}
                  className={`flex-1 rounded-sm border py-1 text-xs ${
                    textSize === size
                      ? 'border-accent text-foreground'
                      : 'border-border text-muted-foreground hover:text-foreground'
                  }`}
                >
                  {size === 'sm' ? 'S' : size === 'lg' ? 'L' : 'M'}
                </button>
              ))}
            </div>
            <div className="mt-1 flex gap-1" role="group" aria-label="Column width">
              {[false, true].map((isWide) => (
                <button
                  key={String(isWide)}
                  type="button"
                  onClick={() => setWide(isWide)}
                  aria-pressed={wide === isWide}
                  className={`flex-1 rounded-sm border py-1 text-xs ${
                    wide === isWide
                      ? 'border-accent text-foreground'
                      : 'border-border text-muted-foreground hover:text-foreground'
                  }`}
                >
                  {isWide ? 'Wide' : 'Standard'}
                </button>
              ))}
            </div>
          </div>

          {related.length > 0 && (
            <div>
              <h2 className="eyebrow mb-2">Read next</h2>
              <ul className="space-y-3">
                {related.map((entry) => (
                  <li key={entry.slug}>
                    <Link href={`/wiki/${entry.slug}`} className="group block">
                      <img
                        src={coverFor(entry.slug)}
                        alt=""
                        loading="lazy"
                        className="cover mb-1.5 rounded-sm border border-border"
                      />
                      <span className="block text-xs font-medium text-foreground group-hover:text-accent">
                        {entry.title}
                      </span>
                      <span className="eyebrow">{entry.category}</span>
                    </Link>
                  </li>
                ))}
              </ul>
            </div>
          )}
        </div>
      </aside>
    </div>
  );
}
