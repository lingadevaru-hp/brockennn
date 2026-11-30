import { Link } from 'wouter';
import { SITE, formatDate, mailto } from '../lib/site';

export default function WikiFooter() {
  return (
    <footer className="mt-16 border-t border-border">
      <div className="mx-auto flex w-full max-w-6xl flex-col gap-3 px-4 py-8 text-sm text-muted-foreground sm:flex-row sm:items-center sm:justify-between sm:px-6">
        <p>
          {SITE.name} · {SITE.location}
        </p>
        <nav aria-label="Elsewhere" className="flex flex-wrap items-center gap-4">
          <a href={mailto()} className="hover:text-foreground">
            Email
          </a>
          <a href={SITE.github} className="hover:text-foreground" rel="me noopener" target="_blank">
            GitHub
          </a>
          <a href={SITE.huggingface} className="hover:text-foreground" rel="me noopener" target="_blank">
            Hugging Face
          </a>
          <Link href="/wiki/main-page" className="hover:text-foreground">
            Work
          </Link>
        </nav>
        <p className="font-mono text-xs">Updated {formatDate(SITE.updated)}</p>
      </div>
    </footer>
  );
}
