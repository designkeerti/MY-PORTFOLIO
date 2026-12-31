import { useEffect, useRef } from 'react';
import { TransitionLink } from './PageTransition';
import { projects } from '../content/projects';
import type { Project } from '../content/types';

const OUTCOME: Record<string, string> = {
  cbs: 'A storefront that has to prove the box is real',
  ekai: 'An AI twin, explained clearly enough to try',
  misfits: 'Clubs that lead to meeting in real life',
  dmrc: 'A metro interchange designed around the crowd',
  infinity: 'A home build clients can follow without asking',
};

const TAGS: Record<string, string[]> = {
  cbs: ['E-commerce', 'WooCommerce', 'Live store'],
  ekai: ['Product design', 'B2B SaaS', 'Website'],
  misfits: ['Mobile app', 'Research', 'Community'],
  dmrc: ['Research', 'Public transport', 'Service design'],
  infinity: ['Website', 'Client app', 'Real estate'],
};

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
  return <video ref={ref} src={`/hero/reels/${slug}.mp4`} poster={`/hero/reels/${slug}.jpg`} muted loop playsInline preload="metadata" aria-label={label} />;
}

function Card({ p }: { p: Project }) {
  const { meta } = p;
  const href = p.externalLink ?? `/work/${meta.slug}`;
  const body = (
    <>
      <span className="studio-card__media">
        <Reel slug={meta.slug} label={`${meta.company}: project reel`} />
        <span className="studio-card__view" aria-hidden>↗</span>
      </span>
      <span className="studio-card__chips">
        {(TAGS[meta.slug] ?? [meta.tag, meta.year, meta.role]).map(tag => <span key={tag}>{tag}</span>)}
      </span>
      <span className="studio-card__title">{OUTCOME[meta.slug] ?? meta.title}</span>
      <span className="studio-card__who">{meta.company}, {meta.year}</span>
    </>
  );
  return p.externalLink
    ? <a className="studio-card" href={href} target="_blank" rel="noopener noreferrer">{body}</a>
    : <TransitionLink className="studio-card" to={href}>{body}</TransitionLink>;
}

export const WorkCards = () => (
  <div className="studio-cases">
    {projects.map(p => <Card key={p.meta.slug} p={p} />)}
  </div>
);
