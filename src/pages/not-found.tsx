import { Link } from 'wouter';
import SeoHead from '../components/SeoHead';
import { SITE } from '../lib/site';

export default function NotFound() {
  return (
    <div className="flex min-h-screen flex-col items-center justify-center bg-background px-6 text-foreground">
      <SeoHead title={`Not found · ${SITE.name}`} description="This page does not exist." path="/404" noIndex />
      <p className="eyebrow mb-3">404</p>
      <h1 className="mb-3 font-serif text-3xl">This page does not exist</h1>
      <p className="mb-6 max-w-sm text-center text-sm text-muted-foreground">
        The link may be old, or the address may have a typo in it.
      </p>
      <div className="flex gap-4 text-sm">
        <Link href="/" className="link-underline">
          Home
        </Link>
        <Link href="/wiki/main-page" className="link-underline">
          Work
        </Link>
      </div>
    </div>
  );
}
