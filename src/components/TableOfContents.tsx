import type { Section as SectionType } from '../types/article';

interface TocProps {
  sections: SectionType[];
  activeId: string;
  /** 'inline' renders the folded-away version shown inside the article on phones. */
  variant?: 'inline' | 'rail';
}

/** On this page. Sticky beside the text on wide screens, folded away on phones. */
export default function TableOfContents({ sections, activeId, variant = 'rail' }: TocProps) {
  if (!sections.length) return null;

  const list = (
    <ul className="space-y-2 text-sm">
      {sections.map((s) => (
        <li key={s.id}>
          <a
            href={`#${s.id}`}
            className={`block border-l pl-3 transition-colors ${
              activeId === s.id
                ? 'border-accent text-foreground'
                : 'border-border text-muted-foreground hover:text-foreground'
            }`}
          >
            {s.title}
          </a>
        </li>
      ))}
    </ul>
  );

  if (variant === 'inline') {
    return (
      <details className="mb-6 rounded-md border border-border bg-card p-3 lg:hidden">
        <summary className="eyebrow cursor-pointer">On this page</summary>
        <div className="mt-3">{list}</div>
      </details>
    );
  }

  return (
    <nav aria-label="On this page" className="hidden lg:block">
      <h2 className="eyebrow mb-3">On this page</h2>
      {list}
    </nav>
  );
}
