import { useState } from 'react';
import { Link, useLocation } from 'wouter';
import { Menu } from 'lucide-react';
import ArticleSearch from './ArticleSearch';
import { NAV, SITE, mailto } from '../lib/site';

interface WikiHeaderProps {
  onMenuClick: () => void;
}

export default function WikiHeader({ onMenuClick }: WikiHeaderProps) {
  const [location] = useLocation();
  const [searchOpen, setSearchOpen] = useState(false);

  return (
    <header className="sticky top-0 z-40 border-b border-border bg-background">
      <div className="mx-auto flex h-14 w-full max-w-6xl items-center gap-4 px-4 sm:px-6">
        <button
          type="button"
          onClick={onMenuClick}
          className="text-muted-foreground hover:text-foreground md:hidden"
          aria-label="Open article menu"
        >
          <Menu size={18} />
        </button>

        <Link href="/" className="shrink-0 font-serif text-[0.95rem] tracking-[0.14em] text-foreground uppercase">
          {SITE.shortName}
          <span className="text-muted-foreground">’s wiki</span>
        </Link>

        <nav aria-label="Primary" className="ml-2 hidden items-center gap-5 md:flex">
          {NAV.map((item) => {
            const active = location === item.href;
            return (
              <Link
                key={item.href}
                href={item.href}
                className={`text-sm transition-colors ${
                  active ? 'text-foreground' : 'text-muted-foreground hover:text-foreground'
                }`}
                aria-current={active ? 'page' : undefined}
              >
                {item.label}
              </Link>
            );
          })}
        </nav>

        <div className="ml-auto flex items-center gap-3">
          <div className="hidden w-56 sm:block">
            <ArticleSearch />
          </div>
          <button
            type="button"
            onClick={() => setSearchOpen((v) => !v)}
            className="text-muted-foreground hover:text-foreground sm:hidden"
            aria-label="Search articles"
            aria-expanded={searchOpen}
          >
            <svg width="17" height="17" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" aria-hidden="true">
              <circle cx="11" cy="11" r="7" />
              <line x1="20" y1="20" x2="16" y2="16" />
            </svg>
          </button>
          <a
            href={mailto('Hello from lingadevaru.in')}
            className="hidden text-sm text-muted-foreground transition-colors hover:text-foreground md:inline"
          >
            Contact
          </a>
        </div>
      </div>

      {searchOpen && (
        <div className="border-t border-border px-4 py-2 sm:hidden">
          <ArticleSearch />
        </div>
      )}
    </header>
  );
}
