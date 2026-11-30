import { useEffect } from 'react';
import { SITE } from '../lib/site';

interface SeoHeadProps {
  title: string;
  description: string;
  path?: string;
  image?: string;
  type?: 'website' | 'article';
  noIndex?: boolean;
}

function upsert(selector: string, attrs: Record<string, string>) {
  let el = document.head.querySelector<HTMLMetaElement | HTMLLinkElement>(selector);
  if (!el) {
    const tag = selector.startsWith('link') ? 'link' : 'meta';
    el = document.createElement(tag) as HTMLMetaElement | HTMLLinkElement;
    document.head.appendChild(el);
  }
  Object.entries(attrs).forEach(([k, v]) => el!.setAttribute(k, v));
}

/**
 * Every page states its own title, description, canonical and share image.
 * The origin is always the production domain, so a preview deploy never
 * publishes itself as the canonical URL.
 */
export default function SeoHead({
  title,
  description,
  path = '/',
  image = '/og/default.png',
  type = 'website',
  noIndex = false,
}: SeoHeadProps) {
  useEffect(() => {
    const url = `${SITE.url}${path}`;
    const imageUrl = image.startsWith('http') ? image : `${SITE.url}${image}`;

    document.title = title;

    upsert('meta[name="description"]', { name: 'description', content: description });
    upsert('meta[name="robots"]', { name: 'robots', content: noIndex ? 'noindex, nofollow' : 'index, follow' });
    upsert('link[rel="canonical"]', { rel: 'canonical', href: url });

    upsert('meta[property="og:title"]', { property: 'og:title', content: title });
    upsert('meta[property="og:description"]', { property: 'og:description', content: description });
    upsert('meta[property="og:url"]', { property: 'og:url', content: url });
    upsert('meta[property="og:type"]', { property: 'og:type', content: type });
    upsert('meta[property="og:image"]', { property: 'og:image', content: imageUrl });

    upsert('meta[name="twitter:card"]', { name: 'twitter:card', content: 'summary_large_image' });
    upsert('meta[name="twitter:title"]', { name: 'twitter:title', content: title });
    upsert('meta[name="twitter:description"]', { name: 'twitter:description', content: description });
    upsert('meta[name="twitter:image"]', { name: 'twitter:image', content: imageUrl });
  }, [title, description, path, image, type, noIndex]);

  return null;
}
