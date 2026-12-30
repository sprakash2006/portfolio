"use client";

import Image from "next/image";
import Link from "next/link";
import {
  useEffect,
  useLayoutEffect,
  useRef,
  useState,
} from "react";
import { projects, type Project } from "@/data/portfolio";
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

// Description, headline result, tags and links; shared by the desktop preview and the phone cards
function Details({ project: p }: { project: Project }) {
  return (
    <>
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
    </>
  );
}

// On md+ screens scrolling steps through this many projects before the page moves on
const SCROLL_STEPS = 5;

// Phones: every project is a small card in a stack, styled like the skills cards; tapping one opens it and closes the
// one that was open.
function ProjectStack() {
  const [open, setOpen] = useState<number | null>(null);
  const buttons = useRef<(HTMLButtonElement | null)[]>([]);
  // Where the tapped card was on screen, so it stays there when a card above it closes
  const tapped = useRef<{ i: number; top: number } | null>(null);

  const toggle = (i: number) => {
    tapped.current = { i, top: buttons.current[i]!.getBoundingClientRect().top };
    setOpen(open === i ? null : i);
  };

  useLayoutEffect(() => {
    const t = tapped.current;
    tapped.current = null;
    if (!t) return;
    const moved = buttons.current[t.i]!.getBoundingClientRect().top - t.top;
    if (moved) window.scrollBy({ top: moved, behavior: "instant" });
  }, [open]);

  return (
    <div className="space-y-2.5 [overflow-anchor:none] md:hidden">
      {projects.map((p, i) => {
        const isOpen = i === open;
        return (
          <div key={p.slug} className="overflow-hidden rounded-[22px] border border-border/60 bg-card">
            <h3>
              <button
                ref={(el) => {
                  buttons.current[i] = el;
                }}
                id={`project-card-${p.slug}`}
                aria-expanded={isOpen}
                aria-controls={`project-details-${p.slug}`}
                onClick={() => toggle(i)}
                className="relative flex w-full items-center gap-2.5 px-[22px] py-5 text-left active:bg-red-500/5"
              >
                <span
                  aria-hidden
                  className="absolute right-3.5 top-2.5 font-display text-[22px] font-black leading-none text-foreground/[0.14]"
                >
                  {pad(i + 1)}
                </span>
                <span className="relative font-display text-lg font-bold leading-tight tracking-[-0.01em]">{p.title}</span>
                {i < SCROLL_STEPS && (
                  <Image src="/star.png" alt="Featured" width={16} height={16} className="relative shrink-0" />
                )}
              </button>
            </h3>
            {/* Opening glides; closing is instant so the tapped card can be held in place */}
            <div
              id={`project-details-${p.slug}`}
              role="region"
              aria-labelledby={`project-card-${p.slug}`}
              inert={!isOpen}
              className={`grid ${
                isOpen
                  ? "grid-rows-[1fr] transition-[grid-template-rows] duration-300 ease-out motion-reduce:transition-none"
                  : "grid-rows-[0fr]"
              }`}
            >
              <div className="min-h-0 overflow-hidden">
                <div className="p-3 pb-4">
                  <Link
                    href={`/projects/${p.slug}`}
                    aria-label={`${p.title}: more details`}
                    className="group/media relative block aspect-[16/10] overflow-hidden rounded-xl bg-muted/30"
                  >
                    <Media project={p} onScreen={isOpen} />
                  </Link>
                  <div className="px-1 pt-1">
                    <Details project={p} />
                  </div>
                </div>
              </div>
            </div>
          </div>
        );
      })}
    </div>
  );
}

// Split index: every project name in a list, the picked one previewed beside it. On md+ screens
// the showcase pins while you scroll through the first few projects; the rest are a hover or
// click away, so adding projects doesn't make the page longer. Phones get ProjectStack instead.
export default function ProjectTabs() {
  return (
    <>
      <ProjectStack />
      <SplitIndex />
    </>
  );
}

function SplitIndex() {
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

  // Tablets: swipe the card sideways to go to the next / previous project. Vertical swipes are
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
      className="hidden [--pane:clamp(34rem,calc(100svh_-_7rem),38rem)] md:block md:h-[calc(var(--pane)_+_var(--steps)*40svh)]"
    >
      <div
        ref={pinned}
        className="sticky top-[max(5rem,calc(50svh_-_var(--pane)/2))] grid h-[var(--pane)] grid-cols-[17rem_minmax(0,1fr)] gap-4"
      >
        <div
          ref={tabList}
          role="tablist"
          aria-label="Projects"
          onKeyDown={onTabKey}
          className="relative flex min-w-0 flex-col gap-1 overflow-x-hidden overflow-y-auto rounded-[20px] border border-border/60 bg-card p-1.5 [scrollbar-width:thin]"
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
                className={`flex shrink-0 items-center gap-3 rounded-[14px] px-3.5 py-3.5 text-left transition-colors ${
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
                  <Image src="/star.png" alt="Featured" width={16} height={16} className="ml-auto shrink-0" />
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
              className="group/media relative block min-h-0 flex-1 overflow-hidden rounded-[14px] bg-muted/30"
            >
              <Media key={p.slug} project={p} onScreen={onScreen} />
            </Link>

            <div className="flex min-w-0 flex-col px-1 pb-1">
              <p className="font-mono text-[13px] font-semibold tracking-wider text-red-500">{pad(active + 1)}</p>
              <h3 className="mt-2 font-display text-[clamp(1.75rem,3vw,2.5rem)] font-black leading-[0.95] tracking-[-0.03em]">
                {p.title}
              </h3>
              <Details project={p} />
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
