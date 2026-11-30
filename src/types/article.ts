export interface ArticleMetadata {
  id: string;
  title: string;
  slug: string;
  category: string;
  lastEdited: string;
}

export interface InfoboxField {
  label: string;
  value: string;
  url?: string;
}

export interface Infobox {
  title: string;
  image?: string;
  imageCaption?: string;
  fields: InfoboxField[];
}

export interface ContentBlock {
  type: 'text' | 'image' | 'table' | 'video' | 'gallery' | 'callout' | 'quote' | 'banner';
  content?: string;
  src?: string;
  alt?: string;
  caption?: string;
  width?: string;
  height?: string;
  columns?: string[];
  rows?: Record<string, string>[];
  variant?: 'info' | 'warning' | 'success' | 'error';
  title?: string;
  author?: string;
  items?: { src: string; alt: string; caption?: string }[];
}

export interface Section {
  id: string;
  title: string;
  level: number;
  content: ContentBlock[];
  subsections?: Section[];
  collapsible?: boolean;
}

export interface Reference {
  id: number;
  title: string;
  url?: string;
  author?: string;
  year?: number;
  publisher?: string;
}

export interface Article {
  metadata: ArticleMetadata;
  infobox?: Infobox;
  lead: string;
  sections: Section[];
  references: Reference[];
  relatedArticles: string[];
  categories: string[];
  notes?: { title: string; content: string }[];
}

export interface ArticleIndexEntry {
  id: string;
  title: string;
  slug: string;
  category: string;
  excerpt: string;
  thumbnail?: string;
}

export interface ArticleIndex {
  articles: ArticleIndexEntry[];
}
