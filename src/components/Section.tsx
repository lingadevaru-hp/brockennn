import { useState } from 'react';
import ContentBlock from './ContentBlock';
import type { Section as SectionType } from '../types/article';

/** A section, with a real disclosure control instead of a bracketed [show] link. */
export default function Section({ section }: { section: SectionType }) {
  const collapsible = Boolean(section.collapsible);
  const [open, setOpen] = useState(!collapsible);
  const Heading = (section.level === 2 ? 'h2' : 'h3') as 'h2' | 'h3';

  return (
    <section id={section.id} className="wiki-section mt-8 scroll-mt-20">
      <div className="flex items-baseline justify-between gap-4 border-b border-border pb-1.5">
        <Heading className="font-serif text-xl text-foreground">{section.title}</Heading>
        {collapsible && (
          <button
            type="button"
            onClick={() => setOpen((v) => !v)}
            aria-expanded={open}
            aria-controls={`${section.id}-body`}
            className="shrink-0 text-xs text-muted-foreground hover:text-foreground"
          >
            {open ? 'Collapse' : 'Expand'}
          </button>
        )}
      </div>

      <div id={`${section.id}-body`} hidden={!open} className="mt-3 space-y-4">
        {section.content.map((block, i) => (
          <ContentBlock key={i} block={block} />
        ))}
        {section.subsections?.map((sub) => (
          <Section key={sub.id} section={sub} />
        ))}
      </div>
    </section>
  );
}
