/**
 * One place for the facts the whole site repeats.
 * Anything a visitor could check (domain, email, repo, dates) lives here.
 */

export const SITE = {
  name: 'Lingadevaru H P',
  shortName: 'Thoshan',
  role: 'Computer science student',
  location: 'Karnataka, India',
  url: 'https://lingadevaru.in',
  email: 'contact@lingadevaru.in',
  github: 'https://github.com/lingadevaru-hp',
  huggingface: 'https://huggingface.co/lingadevaruhp',
  updated: '2026-11-30',
  summary:
    'I build and run real systems, then write down what actually happened: a Solana SPL token, a fine-tuned language model, and a self-hosted cloud.',
} as const;

export const NAV = [
  { href: '/', label: 'Home' },
  { href: '/wiki/main-page', label: 'Work' },
  { href: '/wiki/about', label: 'About' },
] as const;

/** Cover art is generated per article and shipped as SVG: no stock photos, no placeholders. */
export const COVERS: Record<string, string> = {
  about: '/covers/about.svg',
  'foss-coin': '/covers/foss-coin.svg',
  'thoshan-flash': '/covers/thoshan-flash.svg',
  'insurance-dapp': '/covers/insurance-dapp.svg',
  homelab: '/covers/homelab.svg',
  'privacy-stack': '/covers/privacy-stack.svg',
  'linux-setup': '/covers/linux-setup.svg',
  'fraud-detection': '/covers/fraud-detection.svg',
  'local-pulse': '/covers/local-pulse.svg',
  'learning-roadmap': '/covers/learning-roadmap.svg',
};

export function coverFor(slug: string): string {
  return COVERS[slug] ?? '/og/default.png';
}

export const CATEGORY_ORDER = [
  'Blockchain',
  'AI / ML',
  'Infrastructure',
  'Security',
  'Systems',
  'Web',
  'Learning',
  'Profile',
] as const;

/** dd Mon yyyy, en-IN, fixed so server and client never disagree. */
export function formatDate(iso: string): string {
  const d = new Date(iso);
  if (Number.isNaN(d.getTime())) return '';
  return new Intl.DateTimeFormat('en-IN', {
    day: '2-digit',
    month: 'short',
    year: 'numeric',
    timeZone: 'UTC',
  }).format(d);
}

export function mailto(subject?: string): string {
  return subject ? `mailto:${SITE.email}?subject=${encodeURIComponent(subject)}` : `mailto:${SITE.email}`;
}
