import { useEffect, useRef, useState } from "react";
import { Link } from "wouter";
import ArticleSearch from "../components/ArticleSearch";
import SeoHead from "../components/SeoHead";
import { loadArticlesIndex } from "../lib/articleLoader";
import { SITE, coverFor, mailto } from "../lib/site";
import type { ArticleIndexEntry } from "../types/article";

const KEYFRAMES = `
@keyframes fadeUp   { from{opacity:0;transform:translateY(28px)} to{opacity:1;transform:translateY(0)} }
@keyframes fadeIn   { from{opacity:0} to{opacity:1} }
@keyframes scaleIn  { from{opacity:0;transform:scale(0.55)} to{opacity:1;transform:scale(1)} }
@keyframes orbitExp { from{opacity:0;transform:translate(-50%,-56%) scale(0.3)} to{opacity:1;transform:translate(-50%,-56%) scale(1)} }
@keyframes drawStroke{from{stroke-dashoffset:1}to{stroke-dashoffset:0}}
@keyframes pulsate  { 0%,100%{box-shadow:0 0 18px rgba(60,100,255,0.18),0 2px 8px rgba(0,0,0,0.4)} 50%{box-shadow:0 0 32px rgba(80,130,255,0.42),0 2px 12px rgba(0,0,0,0.5)} }
@keyframes bobble   { 0%,100%{transform:translateY(0)} 50%{transform:translateY(5px)} }
@keyframes glowPulse{ 0%,100%{filter:drop-shadow(0 0 6px rgba(100,160,255,0))} 50%{filter:drop-shadow(0 0 20px rgba(100,160,255,0.6))} }
@keyframes curtainLift{ 0%{opacity:1} 60%{opacity:1} 100%{opacity:0} }
@keyframes cardFadeUp { from{opacity:0;transform:translateY(20px)} to{opacity:1;transform:translateY(0)} }
`;

function StyleInjector() {
  useEffect(() => {
    const el = document.createElement("style");
    el.textContent = KEYFRAMES;
    document.head.appendChild(el);
    return () => { try { document.head.removeChild(el); } catch {} };
  }, []);
  return null;
}

function StarCanvas({ visible }: { visible: boolean }) {
  const ref = useRef<HTMLCanvasElement>(null);

  useEffect(() => {
    const c = ref.current; if (!c) return;
    const resize = () => { c.width = window.innerWidth; c.height = window.innerHeight; };
    resize();
    window.addEventListener("resize", resize);
    const ctx = c.getContext("2d")!;

    type S = { x: number; y: number; r: number; a: number; sp: number };
    const stars: S[] = Array.from({ length: 200 }, () => ({
      x: Math.random() * c.width, y: Math.random() * c.height,
      r: Math.random() * 1.5 + 0.2, a: Math.random() * 0.7 + 0.15,
      sp: Math.random() * 0.003 + 0.001,
    }));

    const dots = [
      { x: 0.12, y: 0.22 }, { x: 0.38, y: 0.08 }, { x: 0.65, y: 0.18 },
      { x: 0.88, y: 0.12 }, { x: 0.82, y: 0.35 }, { x: 0.25, y: 0.45 },
      { x: 0.72, y: 0.52 }, { x: 0.45, y: 0.75 }, { x: 0.15, y: 0.68 },
      { x: 0.92, y: 0.70 }, { x: 0.58, y: 0.88 },
    ];
    const conns = [[0,1],[1,2],[2,4],[4,6],[3,4],[5,8],[6,9],[7,10]];

    let id = 0, t = 0;
    const draw = () => {
      if (document.hidden) { id = requestAnimationFrame(draw); return; }
      ctx.clearRect(0, 0, c.width, c.height); t += 0.005;
      stars.forEach(s => {
        const fl = Math.sin(t * 20 * s.sp + s.x) * 0.15;
        ctx.beginPath(); ctx.arc(s.x, s.y, s.r, 0, Math.PI * 2);
        ctx.fillStyle = `rgba(200,220,255,${Math.max(0, s.a + fl)})`; ctx.fill();
      });
      conns.forEach(([a, b]) => {
        const da = dots[a], db = dots[b];
        ctx.beginPath(); ctx.moveTo(da.x * c.width, da.y * c.height);
        ctx.lineTo(db.x * c.width, db.y * c.height);
        ctx.strokeStyle = "rgba(100,150,255,0.08)"; ctx.lineWidth = 0.5; ctx.stroke();
      });
      dots.forEach(d => {
        ctx.beginPath(); ctx.arc(d.x * c.width, d.y * c.height, 2.5, 0, Math.PI * 2);
        ctx.fillStyle = "rgba(120,170,255,0.6)"; ctx.fill();
        const g = ctx.createRadialGradient(d.x*c.width, d.y*c.height, 0, d.x*c.width, d.y*c.height, 8);
        g.addColorStop(0, "rgba(100,160,255,0.25)"); g.addColorStop(1, "rgba(100,160,255,0)");
        ctx.beginPath(); ctx.arc(d.x*c.width, d.y*c.height, 8, 0, Math.PI*2);
        ctx.fillStyle = g; ctx.fill();
      });
      id = requestAnimationFrame(draw);
    };
    draw();
    return () => { cancelAnimationFrame(id); window.removeEventListener("resize", resize); };
  }, []);

  return (
    <canvas ref={ref} className="fixed inset-0 pointer-events-none" aria-hidden="true"
      style={{ zIndex: 0, opacity: visible ? 1 : 0, transition: "opacity 1.2s ease 0.4s" }}
    />
  );
}

function GlobeIcon({ animate }: { animate: boolean }) {
  const sp = (delay: string) => animate
    ? { strokeDasharray: "1", strokeDashoffset: 1, style: { animation: `drawStroke 1.4s cubic-bezier(0.4,0,0.2,1) ${delay} forwards` } as React.CSSProperties }
    : { strokeDasharray: "1", strokeDashoffset: 1 };

  return (
    <svg viewBox="0 0 100 100" width="90" height="90" fill="none"
      xmlns="http://www.w3.org/2000/svg" aria-hidden="true"
      style={animate ? { animation: "glowPulse 3s ease-in-out 2s infinite" } : undefined}
    >
      <circle cx="50" cy="50" r="44" stroke="rgba(200,220,255,0.35)" strokeWidth="1.2" pathLength={1} {...sp("0.1s")} />
      <ellipse cx="50" cy="50" rx="20" ry="44" stroke="rgba(200,220,255,0.28)" strokeWidth="1.2" pathLength={1} {...sp("0.25s")} />
      <ellipse cx="50" cy="50" rx="38" ry="44" stroke="rgba(200,220,255,0.18)" strokeWidth="0.8" pathLength={1} {...sp("0.4s")} />
      <ellipse cx="50" cy="50" rx="44" ry="16" stroke="rgba(200,220,255,0.28)" strokeWidth="1.2" pathLength={1} {...sp("0.55s")} />
      <ellipse cx="50" cy="32" rx="34" ry="10" stroke="rgba(200,220,255,0.18)" strokeWidth="0.8" pathLength={1} {...sp("0.7s")} />
      <ellipse cx="50" cy="68" rx="34" ry="10" stroke="rgba(200,220,255,0.18)" strokeWidth="0.8" pathLength={1} {...sp("0.85s")} />
      <text x="50" y="56" textAnchor="middle" fontFamily="Georgia,serif" fontSize="22"
        fontWeight="400" letterSpacing="1"
        style={animate
          ? { fill: "rgba(220,235,255,0.90)", opacity: 0, animation: "fadeIn 0.6s ease 0.9s forwards" }
          : { fill: "rgba(220,235,255,0.90)" }}>
        T
      </text>
    </svg>
  );
}

const FEATURED = [
  {
    slug: "foss-coin",
    title: "FOSS Coin",
    label: "Solana · SPL token",
    desc: "A token I deployed to fund open-source work. Fixed 1B supply, mint authority revoked, trading on Orca.",
  },
  {
    slug: "thoshan-flash",
    title: "Thoshan Flash",
    label: "Gemma-2-9B · QLoRA",
    desc: "A fine-tune of Gemma-2-9B, trained on one GPU and published on Hugging Face with a live demo.",
  },
];

function ExploreSection({ visible }: { visible: boolean }) {
  const [articles, setArticles] = useState<ArticleIndexEntry[]>([]);

  useEffect(() => {
    loadArticlesIndex()
      .then((idx) => setArticles(idx.articles))
      .catch(() => setArticles([]));
  }, []);

  const baseCard: React.CSSProperties = visible
    ? { animation: "cardFadeUp 0.7s cubic-bezier(0.4,0,0.2,1) both" }
    : { opacity: 0 };

  return (
    <div className="relative z-[2] border-t border-border bg-background">
      <div className="mx-auto max-w-5xl px-6 py-16 sm:py-20">
        <p className="eyebrow mb-3">Running right now</p>
        <h2 className="mb-10 font-serif text-2xl leading-tight text-foreground sm:text-3xl">
          Two systems, both live
        </h2>

        <div className="mb-16 grid gap-6 sm:grid-cols-2">
          {FEATURED.map((f, i) => (
            <Link
              key={f.slug}
              href={`/wiki/${f.slug}`}
              className="group block overflow-hidden rounded-md border border-border bg-card transition-colors hover:border-accent/50"
              style={{ ...baseCard, animationDelay: `${i * 0.12}s` }}
            >
              <img src={coverFor(f.slug)} alt="" loading="lazy" className="cover border-b border-border" />
              <div className="p-5">
                <p className="eyebrow mb-2">{f.label}</p>
                <h3 className="mb-2 text-lg font-medium text-foreground group-hover:text-accent">{f.title}</h3>
                <p className="text-sm leading-relaxed text-muted-foreground">{f.desc}</p>
              </div>
            </Link>
          ))}
        </div>

        <p className="eyebrow mb-3">All notes</p>
        <div className="border-t border-border">
          {articles.map((a, i) => (
            <Link
              key={a.id}
              href={`/wiki/${a.slug}`}
              className="group flex items-baseline justify-between gap-6 border-b border-border py-3.5"
              style={{ ...baseCard, animationDelay: `${0.2 + i * 0.04}s` }}
            >
              <span className="text-sm text-foreground group-hover:text-accent">{a.title}</span>
              <span className="eyebrow shrink-0">{a.category}</span>
            </Link>
          ))}
        </div>
      </div>
    </div>
  );
}

export default function LandingPage() {
  const [phase, setPhase] = useState<"curtain" | "reveal" | "done">("curtain");
  const [animate, setAnimate] = useState(false);
  const [exploreSectionVisible, setExploreSectionVisible] = useState(false);
  const exploreRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const t1 = setTimeout(() => setAnimate(true), 50);
    const t2 = setTimeout(() => setPhase("reveal"), 200);
    const t3 = setTimeout(() => setPhase("done"), 3500);
    return () => { clearTimeout(t1); clearTimeout(t2); clearTimeout(t3); };
  }, []);

  useEffect(() => {
    const el = exploreRef.current;
    if (!el) return;
    const observer = new IntersectionObserver(
      ([entry]) => { if (entry.isIntersecting) setExploreSectionVisible(true); },
      { threshold: 0.05 }
    );
    observer.observe(el);
    // the section must never stay invisible because an observer never fired
    const fallback = setTimeout(() => setExploreSectionVisible(true), 2500);
    return () => { observer.disconnect(); clearTimeout(fallback); };
  }, []);

  const anim = (name: string, dur: string, delay: string): React.CSSProperties =>
    phase !== "curtain"
      ? { animation: `${name} ${dur} cubic-bezier(0.4,0,0.2,1) ${delay} both` }
      : { opacity: 0 };

  function scrollToExplore() {
    exploreRef.current?.scrollIntoView({ behavior: "smooth" });
  }

  return (
    <div className="bg-background">
      <SeoHead
        title="Lingadevaru H P — systems, blockchain, self-hosted infrastructure"
        description={SITE.summary}
        path="/"
      />
      <StyleInjector />

      <div className="relative flex min-h-screen w-full flex-col items-center justify-between overflow-hidden">
        {phase !== "done" && (
          <div aria-hidden="true" style={{
            position: "fixed", inset: 0,
            background: "hsl(222,50%,3%)",
            zIndex: 50, pointerEvents: "none",
            animation: "curtainLift 1.6s ease forwards",
          }} />
        )}

        <StarCanvas visible={phase !== "curtain"} />

        {(["520px", "360px"] as const).map((sz, i) => (
          <div key={sz} aria-hidden="true" style={{
            position: "absolute", top: "50%", left: "50%",
            width: sz, height: sz, borderRadius: "50%",
            border: `1px solid rgba(160,190,255,${i === 0 ? "0.09" : "0.06"})`,
            zIndex: 1, pointerEvents: "none",
            ...anim("orbitExp", "1.0s", `${0.5 + i * 0.15}s`),
          }} />
        ))}

        <div aria-hidden="true" style={{
          position: "absolute", bottom: 0, left: 0,
          width: "100%", height: "320px",
          zIndex: 1, pointerEvents: "none", overflow: "hidden",
          ...anim("fadeIn", "1.4s", "1.6s"),
        }}>
          <svg viewBox="0 0 800 320" preserveAspectRatio="none" width="100%" height="100%"
            xmlns="http://www.w3.org/2000/svg" style={{ position: "absolute", bottom: 0, left: 0 }}>
            <defs>
              <filter id="g1"><feGaussianBlur stdDeviation="4" result="cb"/><feMerge><feMergeNode in="cb"/><feMergeNode in="SourceGraphic"/></feMerge></filter>
              <filter id="g2"><feGaussianBlur stdDeviation="6" result="cb"/><feMerge><feMergeNode in="cb"/><feMergeNode in="SourceGraphic"/></feMerge></filter>
            </defs>
            <path d="M -60 280 Q 80 200 180 240 Q 260 270 320 220" stroke="rgba(40,100,255,0.35)" strokeWidth="1.5" fill="none" filter="url(#g1)"/>
            <path d="M -80 300 Q 60 230 160 265 Q 250 295 310 240" stroke="rgba(60,120,255,0.25)" strokeWidth="1" fill="none" filter="url(#g1)"/>
            <path d="M -40 260 Q 100 185 200 215 Q 290 248 360 205" stroke="rgba(30,80,200,0.20)" strokeWidth="0.8" fill="none"/>
            <path d="M 860 280 Q 720 200 620 240 Q 540 270 480 220" stroke="rgba(40,100,255,0.35)" strokeWidth="1.5" fill="none" filter="url(#g1)"/>
            <path d="M 880 300 Q 740 230 640 265 Q 550 295 490 240" stroke="rgba(60,120,255,0.25)" strokeWidth="1" fill="none" filter="url(#g1)"/>
            <path d="M 840 260 Q 700 185 600 215 Q 510 248 440 205" stroke="rgba(30,80,200,0.20)" strokeWidth="0.8" fill="none"/>
            <ellipse cx="60" cy="310" rx="100" ry="30" fill="rgba(30,80,255,0.08)" filter="url(#g2)"/>
            <ellipse cx="740" cy="310" rx="100" ry="30" fill="rgba(30,80,255,0.08)" filter="url(#g2)"/>
          </svg>
        </div>

        <div className="relative flex w-full flex-1 flex-col items-center justify-center px-6"
          style={{ zIndex: 2, paddingTop: "8vh", paddingBottom: "10vh" }}>

          <div className="mb-6" style={anim("scaleIn", "0.8s", "0.2s")}>
            <GlobeIcon animate={animate} />
          </div>

          <h1 className="m-0 text-center font-serif uppercase"
            style={{
              fontSize: "clamp(2.6rem,9vw,5rem)",
              fontWeight: 400,
              color: "hsl(var(--foreground))",
              letterSpacing: "0.12em",
              lineHeight: 1.08,
              ...anim("fadeUp", "0.75s", "0.85s"),
            }}>
            Thoshan’s
            <span className="block">Wiki</span>
          </h1>

          <p className="mt-4 mb-2 max-w-md text-center text-sm text-muted-foreground"
            style={{ ...anim("fadeIn", "0.7s", "1.1s") }}>
            {SITE.name} · {SITE.location}
          </p>

          <p className="mb-8 max-w-lg text-center text-base leading-relaxed text-foreground/85"
            style={{ ...anim("fadeIn", "0.7s", "1.25s") }}>
            Notes on the systems I run: a Solana token, a fine-tuned language model, and a self-hosted cloud.
          </p>

          <div className="w-full max-w-md" style={{ ...anim("fadeUp", "0.65s", "1.45s") }}>
            <ArticleSearch variant="hero" />
          </div>

          <div className="mt-6 flex flex-wrap items-center justify-center gap-x-6 gap-y-3 text-sm"
            style={{ ...anim("fadeIn", "0.6s", "1.7s") }}>
            <a href={mailto("Hello")} className="text-accent link-underline">
              Email me
            </a>
            <Link href="/wiki/main-page" className="text-muted-foreground hover:text-foreground">
              See all work
            </Link>
          </div>
        </div>

        <div className="relative flex flex-col items-center gap-3 pb-8"
          style={{ zIndex: 2, ...anim("fadeUp", "0.7s", "1.9s") }}>
          <span className="eyebrow">Explore</span>
          <button aria-label="Scroll to the work"
            onClick={scrollToExplore}
            className="flex items-center justify-center transition-opacity hover:opacity-80"
            style={{
              width: "44px", height: "44px", borderRadius: "50%",
              border: "1px solid rgba(100,140,220,0.35)",
              background: "rgba(20,35,70,0.55)", cursor: "pointer",
              boxShadow: "0 0 18px rgba(60,100,255,0.18),0 2px 8px rgba(0,0,0,0.4)",
              animation: phase === "done"
                ? "pulsate 3s ease-in-out infinite,bobble 2.5s ease-in-out infinite"
                : undefined,
            }}>
            <svg width="18" height="18" viewBox="0 0 24 24" fill="none"
              stroke="rgba(160,195,255,0.80)" strokeWidth="1.8"
              strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
              <polyline points="6 9 12 15 18 9"/>
            </svg>
          </button>
          <div aria-hidden="true" style={{
            width: "60px", height: "8px", borderRadius: "50%",
            background: "radial-gradient(ellipse,rgba(80,130,255,0.35) 0%,transparent 70%)",
            marginTop: "-2px",
          }} />
        </div>
      </div>

      <div ref={exploreRef}>
        <ExploreSection visible={exploreSectionVisible} />
      </div>
    </div>
  );
}
