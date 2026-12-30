"use client";

import Image from "next/image";
import Link from "next/link";
import {
  useEffect,
  useRef,
  useState,
} from "react";
import { projects, type Project } from "@/data/portfolio";
import BannerText from "./BannerText";
import { ExternalIcon, GithubIcon, MediumIcon } from "./icons";

const pad = (n: number) => String(n).padStart(2, "0");

// The project's demo video if it has one, otherwise its screenshots crossfading like a muted
// clip. Either only plays while the showcase is on screen.
function Media({ project, onScreen }: { project: Project; onScreen: boolean }) {
  const [frame, setFrame] = useState(0);
  const video = useRef<HTMLVideoElement>(null);
  const shots = project.screenshots;

  useEffect(() => {
    if (project.video) {
      if (onScreen) video.current?.play().catch(() => {});
      else video.current?.pause();
      return;
    }
    if (
      !onScreen ||
      shots.length < 2 ||
      window.matchMedia("(prefers-reduced-motion: reduce)").matches
    )
      return;
    const id = setInterval(() => setFrame((f) => (f + 1) % shots.length), 3000);
    return () => clearInterval(id);
  }, [onScreen, project.video, shots.length]);

  if (project.video) {
    return (
      <video
        ref={video}
        src={project.video}
        poster={shots[0]?.src}
        muted
        loop
        playsInline
        preload="none"
        className="absolute inset-0 h-full w-full object-cover"
      />
    );
  }

  return shots.map((s, i) => (
    <Image
      key={s.src}
      src={s.src}
      alt={i === 0 ? `${project.title} preview` : ""}
      fill
      sizes="(min-width: 768px) 46rem, 100vw"
      className={`object-cover transition-[opacity,scale] duration-700 group-hover/media:scale-[1.04] ${
        i === frame ? "opacity-100" : "opacity-0"
      }`}
    />
  ));
}

// Always shown so every project has the same three links; without an href it's greyed out
// and not clickable
function QuickLink({
  href,
  label,
  missing,
  children,
}: {
  href?: string;
  label: string;
  missing: string;
  children: React.ReactNode;
}) {
  if (!href) {
    return (
      <span
        role="link"
        aria-disabled="true"
        aria-label={missing}
        title={missing}
        className="flex size-10 cursor-not-allowed items-center justify-center rounded-full border border-dashed border-border/60 text-muted-foreground/35"
      >
        {children}
      </span>
    );
  }
  return (
    <a
      href={href}
      target="_blank"
      rel="noreferrer"
      aria-label={label}
      title={label}
      className="flex size-10 items-center justify-center rounded-full border border-border/70 text-muted-foreground transition-colors hover:border-red-500/60 hover:bg-red-500/5 hover:text-foreground"
    >
      {children}
    </a>
  );
}

// On md+ screens scrolling steps through this many projects before the page moves on
const SCROLL_STEPS = 5;

// Split index: every project name in a list, the picked one previewed beside it. On md+ screens
// the showcase pins while you scroll through the first few projects; the rest are a hover or
// click away, so adding projects doesn't make the page longer. Phones don't pin.
export default function ProjectTabs() {
  const [active, setActive] = useState(0);
  const [onScreen, setOnScreen] = useState(false);
  const tabRefs = useRef<(HTMLButtonElement | null)[]>([]);
  const tabList = useRef<HTMLDivElement>(null);
  const stage = useRef<HTMLDivElement>(null);
  const track = useRef<HTMLDivElement>(null);
  const pinned = useRef<HTMLDivElement>(null);
  const p = projects[active];
  const steps = Math.min(SCROLL_STEPS, projects.length);

  const pick = (i: number) => setActive((i + projects.length) % projects.length);

  // Follow the scroll position. Only a change of step moves the selection, so a project picked
  // by hand stays until you scroll on to the next step (or for good, once past the last one).
  useEffect(() => {
    let step = 0;
    const update = () => {
      const outer = track.current;
      const inner = pinned.current;
      if (!outer || !inner || !window.matchMedia("(min-width: 768px)").matches) return;
      const range = outer.offsetHeight - inner.offsetHeight;
      const stuckAt = parseFloat(getComputedStyle(inner).top) || 0;
      const progress = (stuckAt - outer.getBoundingClientRect().top) / Math.max(1, range);
      const next = Math.min(steps - 1, Math.max(0, Math.floor(progress * steps)));
      if (next === step) return;
      step = next;
      setActive(next);
    };
    update();
    window.addEventListener("scroll", update, { passive: true });
    window.addEventListener("resize", update);
    return () => {
      window.removeEventListener("scroll", update);
      window.removeEventListener("resize", update);
    };
  }, [steps]);

  // Keep the picked name in view by scrolling the list only, never the page
  useEffect(() => {
    const tab = tabRefs.current[active];
    const list = tabList.current;
    if (!tab || !list) return;
    list.scrollTo({
      left: tab.offsetLeft - (list.clientWidth - tab.offsetWidth) / 2,
      top: tab.offsetTop - (list.clientHeight - tab.offsetHeight) / 2,
      behavior: "smooth",
    });
  }, [active]);

  useEffect(() => {
    const el = stage.current;
    if (!el) return;
    const io = new IntersectionObserver(
      ([e]) => setOnScreen(e.isIntersecting),
      { threshold: 0.3 },
    );
    io.observe(el);
    return () => io.disconnect();
  }, []);

  // Phones: swipe the card sideways to go to the next / previous project. Vertical swipes are
  // left alone so the page still scrolls normally.
  const swipe = useRef<{ x: number; y: number } | null>(null);
  const onTouchStart = (e: React.TouchEvent) => {
    const t = e.touches[0];
    swipe.current = { x: t.clientX, y: t.clientY };
  };
  const onTouchEnd = (e: React.TouchEvent) => {
    const start = swipe.current;
    swipe.current = null;
    if (!start) return;
    const t = e.changedTouches[0];
    const dx = t.clientX - start.x;
    const dy = t.clientY - start.y;
    if (Math.abs(dx) > 50 && Math.abs(dx) > Math.abs(dy) * 1.5)
      pick(active + (dx < 0 ? 1 : -1));
  };

  const onTabKey = (e: React.KeyboardEvent) => {
    const step = { ArrowDown: 1, ArrowRight: 1, ArrowUp: -1, ArrowLeft: -1 }[e.key];
    if (!step) return;
    e.preventDefault();
    const next = (active + step + projects.length) % projects.length;
    pick(next);
    tabRefs.current[next]?.focus({ preventScroll: true });
  };

  return (
    // The extra height (40% of a screen per step) is what you scroll through while pinned
    <div
      ref={track}
      style={{ "--steps": steps - 1 } as React.CSSProperties}
      className="[--pane:clamp(34rem,calc(100svh_-_7rem),38rem)] md:h-[calc(var(--pane)_+_var(--steps)*40svh)]"
    >
      <div
        ref={pinned}
        className="grid grid-cols-1 gap-4 md:sticky md:top-[max(5rem,calc(50svh_-_var(--pane)/2))] md:h-[var(--pane)] md:grid-cols-[17rem_minmax(0,1fr)]"
      >
        <div
          ref={tabList}
          role="tablist"
          aria-label="Projects"
          onKeyDown={onTabKey}
          className="relative flex min-w-0 gap-1 overflow-x-auto rounded-[20px] border border-border/60 bg-card p-1.5 [scrollbar-width:none] md:flex-col md:overflow-x-hidden md:overflow-y-auto md:[scrollbar-width:thin] [&::-webkit-scrollbar]:hidden md:[&::-webkit-scrollbar]:block"
        >
          {projects.map((proj, i) => {
            const selected = i === active;
            return (
              <button
                key={proj.slug}
                ref={(el) => {
                  tabRefs.current[i] = el;
                }}
                role="tab"
                id={`project-tab-${proj.slug}`}
                aria-selected={selected}
                aria-controls="project-panel"
                tabIndex={selected ? 0 : -1}
                onClick={() => pick(i)}
                // Moving the mouse over a name previews it (not the page scrolling under a still
                // mouse); touch waits for the tap
                onPointerMove={(e) => e.pointerType === "mouse" && pick(i)}
                className={`flex shrink-0 items-center gap-3 whitespace-nowrap rounded-[14px] px-3.5 py-2.5 text-left transition-colors md:whitespace-normal md:py-3.5 ${
                  selected
                    ? "bg-red-500/10 text-foreground"
                    : "text-muted-foreground hover:text-foreground"
                }`}
              >
                <span className={`font-mono text-[11px] ${selected ? "text-red-500" : ""}`}>
                  {pad(i + 1)}
                </span>
                <span className="font-display text-[15px] font-semibold leading-tight">
                  {proj.title}
                </span>
                {i < SCROLL_STEPS && (
                  <Image src="/star.png" alt="Featured" width={16} height={16} className="shrink-0 md:ml-auto" />
                )}
              </button>
            );
          })}
        </div>

        <div
          ref={stage}
          onTouchStart={onTouchStart}
          onTouchEnd={onTouchEnd}
          className="min-h-0 min-w-0 overflow-hidden rounded-[24px] border border-border/60 bg-card p-4"
        >
          <div
            key={p.slug}
            id="project-panel"
            role="tabpanel"
            aria-labelledby={`project-tab-${p.slug}`}
            className="project-from-right flex h-full flex-col gap-4"
          >
            <Link
              href={`/projects/${p.slug}`}
              aria-label={`${p.title}: more details`}
              className="group/media relative block aspect-[16/10] shrink-0 overflow-hidden rounded-[14px] bg-black md:aspect-auto md:min-h-0 md:flex-1 md:shrink"
            >
              {/* On md+ the frame is short, so the banner shrinks a little to leave a strip for
                  the tagline; its sides fade out so the edges don't show */}
              <span className="absolute inset-0 overflow-hidden md:inset-x-[7%] md:bottom-[14%] md:[mask-image:linear-gradient(to_right,transparent,#000_8%,#000_92%,transparent)]">
                <Media key={p.slug} project={p} onScreen={onScreen} />
              </span>
              <BannerText>{p.tagline}</BannerText>
            </Link>

            <div className="flex min-w-0 flex-col px-1 pb-1">
              <p className="font-mono text-[11px] uppercase tracking-wider text-muted-foreground">
                <span className="text-red-500">{pad(active + 1)}</span> · {p.category} · {p.year}
              </p>
              <h3 className="mt-2 font-display text-[clamp(1.75rem,3vw,2.5rem)] font-black leading-[0.95] tracking-[-0.03em] first-letter:text-red-500">
                {p.title}
              </h3>
              <p className="mt-2.5 text-sm leading-relaxed text-muted-foreground md:line-clamp-3">
                {p.description}
              </p>
              {/* The headline result, when the project has one */}
              {p.outcomes?.[0] && (
                <p className="mt-2 flex items-start gap-2 text-sm font-medium leading-snug text-foreground">
                  <span aria-hidden className="shrink-0 font-mono font-bold text-red-500">
                    ↗
                  </span>
                  {p.outcomes[0]}
                </p>
              )}
              <div className="mt-3 flex flex-wrap gap-1.5">
                {p.tags.slice(0, 5).map((t) => (
                  <span
                    key={t}
                    className="rounded-md border border-border/70 px-2.5 py-1 font-mono text-[11px] text-muted-foreground"
                  >
                    {t}
                  </span>
                ))}
              </div>
              <div className="mt-4 flex flex-wrap items-center gap-3">
                <Link
                  href={`/projects/${p.slug}`}
                  className="group/btn relative inline-flex items-center gap-2 overflow-hidden rounded-full bg-red-500 px-5 py-3 font-mono text-[13px] font-semibold text-[#140404] shadow-[0_10px_30px_rgba(239,68,68,0.25)] transition-[translate,box-shadow] duration-300 hover:-translate-y-0.5 hover:shadow-[0_16px_40px_rgba(239,68,68,0.4)]"
                >
                  {/* Shine that sweeps across on hover */}
                  <span className="absolute inset-0 -translate-x-full bg-[linear-gradient(110deg,transparent_30%,rgba(255,255,255,0.45)_50%,transparent_70%)] transition-transform duration-700 group-hover/btn:translate-x-full" />
                  More detailed info
                  <span
                    aria-hidden
                    className="transition-transform duration-300 group-hover/btn:translate-x-1"
                  >
                    →
                  </span>
                </Link>
                <div className="flex gap-2">
                  <QuickLink
                    href={p.code}
                    label={`${p.title} on GitHub`}
                    missing="Source code is private"
                  >
                    <GithubIcon className="size-4" />
                  </QuickLink>
                  <QuickLink
                    href={p.live}
                    label={`${p.title} live project`}
                    missing="No live link yet"
                  >
                    <ExternalIcon className="size-4" />
                  </QuickLink>
                  <QuickLink
                    href={p.medium}
                    label={`${p.title} article on Medium`}
                    missing="No Medium article yet"
                  >
                    <MediumIcon className="size-4" />
                  </QuickLink>
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
