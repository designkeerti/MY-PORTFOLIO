import { useEffect, useRef, useState, type PointerEvent } from 'react';
import { motion, useMotionValueEvent, useReducedMotion, useScroll, useTransform } from 'framer-motion';
import { TransitionLink } from './PageTransition';
import { projects } from '../content/projects';
import type { Project } from '../content/types';
import { CardCat } from './cats/CardCat';

/**
 * After the burn, each project is a scene you scroll through.
 * The headline is written a word at a time, the index fills with the project's colour,
 * and the reel behaves like a plate you can tip. Leaving a scene chars its lower edge
 * so the next one takes the screen.
 */

const HEADLINE: Record<string, string> = {
  cbs: 'Proof the box is real.',
  ekai: 'An AI twin, made clear.',
  misfits: 'Clubs that actually meet.',
  dmrc: 'Untangling the interchange.',
  infinity: 'Trust, built in the open.',
};

const onAccent = (hex: string) => {
  const n = parseInt(hex.slice(1), 16), r = n >> 16, g = (n >> 8) & 255, b = n & 255;
  return 0.2126 * r + 0.7152 * g + 0.0722 * b > 150 ? '#141312' : '#ffffff';
};

const firstSentence = (s: string) => (s.match(/^.*?[.!?](\s|$)/)?.[0] ?? s).trim();

function Reel({ slug, label }: { slug: string; label: string }) {
  const ref = useRef<HTMLVideoElement>(null);
  useEffect(() => {
    const v = ref.current!;
    const reduce = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    const io = new IntersectionObserver(([e]) => {
      if (e.isIntersecting && !reduce) v.play().catch(() => {}); else v.pause();
    }, { threshold: 0.35 });
    io.observe(v);
    return () => io.disconnect();
  }, []);
  return (
    <video ref={ref} src={`/hero/reels/${slug}.mp4`} poster={`/hero/reels/${slug}.jpg`} muted loop playsInline preload="none"
      aria-label={label} className="block aspect-[16/10] w-full object-cover" />
  );
}

function Words({ text }: { text: string }) {
  return (
    <>
      {text.split(' ').map((word, i) => (
        <span className="work-word" key={`${word}-${i}`} style={{ ['--d' as string]: i }}>
          <i>{word}</i>
        </span>
      ))}
    </>
  );
}

function Stage({ p, index }: { p: Project; index: number }) {
  const ref = useRef<HTMLElement>(null);
  const reduce = useReducedMotion();
  const { scrollYProgress } = useScroll({ target: ref, offset: ['start end', 'end start'] });
  const reelY = useTransform(scrollYProgress, [0.02, 0.28, 0.72, 1], reduce ? [0, 0, 0, 0] : [90, 0, 0, -48]);
  const reelR = useTransform(scrollYProgress, [0.02, 0.28, 0.74, 1], reduce ? [0, 0, 0, 0] : [-7, 0, 0, 6]);
  const indexY = useTransform(scrollYProgress, [0, 1], reduce ? ['0%', '0%'] : ['22%', '-16%']);
  const fill = useTransform(scrollYProgress, [0.08, 0.38], reduce ? [1, 1] : [0, 1]);
  const char = useTransform(scrollYProgress, [0.74, 0.96], reduce ? [0, 0] : [0, 1]);
  const { meta } = p;
  const href = p.externalLink ?? `/work/${meta.slug}`;
  const n = String(index + 1).padStart(2, '0');
  const headline = HEADLINE[meta.slug] ?? meta.title;

  useMotionValueEvent(fill, 'change', v => ref.current?.style.setProperty('--fill', v.toFixed(3)));
  useMotionValueEvent(char, 'change', v => ref.current?.style.setProperty('--char', v.toFixed(3)));
  useEffect(() => {
    const el = ref.current;
    if (!el) return;
    el.style.setProperty('--fill', fill.get().toFixed(3));
    el.style.setProperty('--char', char.get().toFixed(3));
    const io = new IntersectionObserver(([e]) => {
      if (e.isIntersecting) el.classList.add('is-lit');
    }, { threshold: 0.28 });
    io.observe(el);
    return () => io.disconnect();
  }, [fill, char]);

  const heat = (e: PointerEvent<HTMLElement>) => {
    const el = e.currentTarget;
    const r = el.getBoundingClientRect();
    el.style.setProperty('--mx', `${e.clientX - r.left}px`);
    el.style.setProperty('--my', `${e.clientY - r.top}px`);
  };
  const tilt = (e: PointerEvent<HTMLDivElement>) => {
    if (reduce || e.pointerType !== 'mouse') return;
    const el = e.currentTarget;
    const r = el.getBoundingClientRect();
    const px = (e.clientX - r.left) / r.width - 0.5;
    const py = (e.clientY - r.top) / r.height - 0.5;
    el.style.setProperty('--rx', `${(-py * 8).toFixed(2)}deg`);
    el.style.setProperty('--ry', `${(px * 11).toFixed(2)}deg`);
    el.style.setProperty('--sx', `${((e.clientX - r.left) / r.width) * 100}%`);
    el.style.setProperty('--sy', `${((e.clientY - r.top) / r.height) * 100}%`);
  };
  const rest = (e: PointerEvent<HTMLDivElement>) => {
    e.currentTarget.style.setProperty('--rx', '0deg');
    e.currentTarget.style.setProperty('--ry', '0deg');
  };

  const cta = (
    <>
      Open the case
      <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" className="h-4 w-4" aria-hidden><path d="M5 12h14M12 5l7 7-7 7" /></svg>
    </>
  );
  const btn = 'work-cta group mt-7 inline-flex items-center gap-2 rounded-full px-5 py-3 text-[15px] font-medium';

  return (
    <article
      ref={ref}
      id={`stage-${meta.slug}`}
      data-accent={meta.accent}
      className={`work-stage${index % 2 === 1 ? ' work-stage--flip' : ''}${reduce ? ' is-lit' : ''}`}
      style={{ ['--accent' as string]: meta.accent, ['--fill' as string]: reduce ? 1 : 0, ['--char' as string]: 0 }}
      onPointerMove={heat}
    >
      <div className="work-stage__heat" aria-hidden />
      <div className="work-stage__ash" aria-hidden />
      <div className="work-stage__inner">
        <motion.span className="work-stage__index" style={{ y: indexY }} aria-hidden>
          <span className="work-stage__index-stroke">{n}</span>
          <span className="work-stage__index-fill">{n}</span>
        </motion.span>
        <CardCat id={`work-${meta.slug}`} size="lg" tone="dark" />

        <div className="work-stage__copy">
          <p className="work-stage__kicker">{meta.company} · {meta.year} · {meta.role}</p>
          <h3 className="work-stage__title"><Words text={headline} /></h3>
          <p className="work-stage__line">{firstSentence(meta.oneLiner)}</p>
          <ul className="work-stage__facts">
            {(p.facts ?? [meta.role]).slice(0, 3).map(f => <li key={f}>{f}</li>)}
          </ul>
          {p.externalLink
            ? <a href={href} target="_blank" rel="noopener noreferrer" className={btn} style={{ background: meta.accent, color: onAccent(meta.accent) }}>{cta}</a>
            : <TransitionLink to={href} className={btn} style={{ background: meta.accent, color: onAccent(meta.accent) }}>{cta}</TransitionLink>}
        </div>

        <motion.div className="work-stage__screen" style={{ y: reelY, rotate: reelR }} onPointerMove={tilt} onPointerLeave={rest}>
          <div className="work-stage__glow" aria-hidden />
          <div className="work-stage__frame">
            <Reel slug={meta.slug} label={`${meta.company}: project reel`} />
            <span className="work-stage__sheen" aria-hidden />
          </div>
        </motion.div>
      </div>
    </article>
  );
}

function WorkRail() {
  const [active, setActive] = useState(projects[0].meta.slug);
  useEffect(() => {
    const els = projects.map(p => document.getElementById(`stage-${p.meta.slug}`)).filter((e): e is HTMLElement => !!e);
    const pick = () => {
      const line = window.innerHeight * 0.42;
      let cur = els[0]?.id.replace('stage-', '');
      for (const el of els) if (el.getBoundingClientRect().top <= line) cur = el.id.replace('stage-', '');
      if (cur) setActive(cur);
    };
    pick();
    window.addEventListener('scroll', pick, { passive: true });
    return () => window.removeEventListener('scroll', pick);
  }, []);
  const go = (slug: string) => {
    const reduce = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    document.getElementById(`stage-${slug}`)?.scrollIntoView({ behavior: reduce ? 'auto' : 'smooth', block: 'start' });
  };
  return (
    <div className="work-rail" role="navigation" aria-label="Projects">
      {projects.map((p, i) => {
        const on = p.meta.slug === active;
        return (
          <button key={p.meta.slug} type="button" className={on ? 'is-on' : ''} style={{ ['--accent' as string]: p.meta.accent }} onClick={() => go(p.meta.slug)}>
            <span>{String(i + 1).padStart(2, '0')}</span>
            {p.meta.company}
          </button>
        );
      })}
    </div>
  );
}

export const WorkCards = () => (
  <div id="work" className="work-flow">
    <section className="relative z-10 w-full pb-8 pt-10 md:pt-16">
      <header className="mx-auto mb-6 flex w-full max-w-[1240px] flex-col gap-3 px-5 md:mb-2 md:flex-row md:items-end md:justify-between md:px-8">
        <div>
          <p className="text-[12px] font-medium uppercase tracking-[0.24em] text-white/45">Selected work</p>
          <h2 className="section-title mt-2 text-[clamp(36px,6vw,84px)] leading-[0.92] text-[#f1ece4]">Five burns.<br />Five different problems.</h2>
        </div>
        <p className="max-w-[34ch] text-[15px] leading-relaxed text-white/55 md:text-right">Scroll through each scene. The pointer heats the ash, and the reel tips when you reach for it.</p>
      </header>
      <WorkRail />
      {projects.map((p, i) => <Stage key={p.meta.slug} p={p} index={i} />)}
    </section>
  </div>
);
