import type { Infobox as InfoboxData } from '../types/article';

/**
 * The facts panel. It is a definition list, not a table: label and value,
 * readable by a screen reader in the order they are written.
 */
export default function Infobox({ data }: { data: InfoboxData }) {
  return (
    <aside className="mb-6 rounded-md border border-card-border bg-card p-4 lg:float-right lg:mb-4 lg:ml-6 lg:w-72">
      <h2 className="eyebrow mb-3">{data.title}</h2>

      {data.image && (
        <figure className="mb-4">
          <a href={data.image} target="_blank" rel="noopener noreferrer" className="block">
            <img
              src={data.image}
              alt={data.imageCaption ?? data.title}
              loading="lazy"
              className="w-full rounded border border-border"
            />
          </a>
          {data.imageCaption && (
            <figcaption className="mt-1.5 text-xs leading-relaxed text-muted-foreground">
              {data.imageCaption}
            </figcaption>
          )}
        </figure>
      )}

      <dl className="space-y-2.5">
        {data.fields.map((field) => (
          <div key={field.label}>
            <dt className="text-xs text-muted-foreground">{field.label}</dt>
            <dd className="text-sm text-foreground">
              {field.url ? (
                <a href={field.url} target="_blank" rel="noopener noreferrer" className="link-underline">
                  {field.value}
                </a>
              ) : (
                field.value
              )}
            </dd>
          </div>
        ))}
      </dl>
    </aside>
  );
}
