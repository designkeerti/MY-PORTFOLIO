import { useCallback, useEffect, useMemo, useState, type MouseEvent } from 'react';
import { Navigate, useParams } from 'react-router-dom';
import { projects, bySlug } from '../content/projects';
import { PreviewPlayer } from '../previews/PreviewPlayer';
import { BlockView } from '../casestudy/Blocks';
import type { Glance as GlanceT } from '../content/types';
import { TransitionLink, cameFrom } from '../components/PageTransition';
import { FilmPlayer, PlayGlyph, mmss, useFilm, type FilmInfo } from '../components/FilmPlayer';

/**
 * A case study, left aligned: the company, the outcome, the facts, then the work.
 * The written study stays on the page. The film is another way through it.
 * Live CBS pieces stay embedded and usable.
 */

export const CaseStudy = () => {
  const { slug } = useParams();
  const project = bySlug(slug);
  const scenes = useMemo(() => project?.preview() ?? [], [project]);
  const film = useFilm(slug ?? '');
  const [watching, setWatching] = useState(false);
  const closeFilm = useCallback(() => setWatching(false), []);

  if (!project) return <Navigate to="/" replace />;
  const { meta } = project;
  const idx = projects.findIndex(p => p.meta.slug === meta.slug);
  const next = projects[(idx + 1) % projects.length];
  const navItems = [
    ...(project.glance ? [{ id: 'glance', label: 'Overview', n: '' }] : []),
    ...project.chapters.map((c, i) => ({ id: c.id, label: c.nav ?? c.title, n: String(i + 1).padStart(2, '0') })),
  ];

  return (
    <article className="case-page">
      <TransitionLink back to={cameFrom(`/work/${slug}`, '/#work')} className="case-page__back" aria-label="Back to work">← Work</TransitionLink>

      <header className="case-hero">
        <p className="case-hero__co">{meta.company}</p>
        <h1>{meta.title}</h1>
        <p className="case-hero__sum">{project.summary}</p>
        <div className="case-hero__tags">
          <span>{meta.role}</span>
          <span>{meta.year}</span>
          <span>{meta.tag}</span>
          {project.link && <a href={project.link.href} target="_blank" rel="noopener noreferrer">Visit site ↗</a>}
        </div>
        <dl className="case-hero__facts">
          <div><dt>Role</dt><dd>{meta.role}</dd></div>
          <div><dt>Timeline</dt><dd>{project.timeline}</dd></div>
          <div><dt>Focus</dt><dd>{project.expertise}</dd></div>
        </dl>
        {film && <WatchButton film={film} onClick={() => setWatching(true)} />}
      </header>

      <div className="case-media">
        <PreviewPlayer scenes={scenes} accent={meta.accent} className="rounded-[20px]" />
      </div>

      <div className="case-body">
        <ChapterStrip items={navItems} />
        <SideNav items={navItems} film={film} onWatch={() => setWatching(true)} />
        <div className="case-story">
          {project.glance && <Glance g={project.glance} accent={meta.accent} />}
          {project.chapters.map((c, i) => (
            <section key={c.id} id={'s-' + c.id} className="case-chapter">
              <header>
                <span>{String(i + 1).padStart(2, '0')}{c.kicker ? ` · ${c.kicker}` : ''}</span>
                <h2>{c.title}</h2>
              </header>
              {c.blocks.map((b, k) => <BlockView key={k} b={b} accent={meta.accent} />)}
            </section>
          ))}

          <TransitionLink to={`/work/${next.meta.slug}`} className="case-next">
            <span>Next case · {next.meta.company}</span>
            <strong>{next.meta.title}</strong>
          </TransitionLink>
        </div>
      </div>

      {film && <FilmPlayer slug={meta.slug} info={film} company={meta.company} accent={meta.accent} open={watching} onClose={closeFilm} />}
    </article>
  );
};

function WatchButton({ film, onClick }: { film: FilmInfo; onClick: () => void }) {
  return (
    <button type="button" onClick={onClick} className="case-watch">
      <PlayGlyph />
      Watch the case study
      <span>{mmss(film.duration)}</span>
    </button>
  );
}

function Glance({ g, accent }: { g: GlanceT; accent: string }) {
  return (
    <section id="s-glance" className="case-glance">
      <p className="case-kicker">Overview</p>
      <h2>The short version</h2>
      <div className="case-glance__grid">
        <div className="case-glance__problem" style={{ ['--accent' as string]: accent }}>
          <p>The problem</p>
          <strong>{g.problem}</strong>
        </div>
        <div>
          <p>My role</p>
          <span>{g.role}</span>
        </div>
        <div>
          <p>What I did</p>
          <ul>{g.did.map(d => <li key={d}>{d}</li>)}</ul>
        </div>
        <div className="case-glance__out">
          <p>Where it landed</p>
          <strong>{g.outcome}</strong>
        </div>
      </div>
    </section>
  );
}

function SideNav({ items, film, onWatch }: { items: { id: string; label: string; n: string }[]; film: FilmInfo | null; onWatch: () => void }) {
  const [active, setActive] = useState(items[0]?.id);
  const ids = items.map(i => i.id).join(' ');
  useEffect(() => {
    const els = ids.split(' ').map(id => document.getElementById('s-' + id)).filter((e): e is HTMLElement => !!e);
    const pick = () => {
      const line = window.innerHeight * 0.4;
      let cur = els[0]?.id;
      for (const el of els) if (el.getBoundingClientRect().top <= line) cur = el.id;
      if (cur) setActive(cur.slice(2));
    };
    pick();
    window.addEventListener('scroll', pick, { passive: true });
    window.addEventListener('resize', pick);
    return () => { window.removeEventListener('scroll', pick); window.removeEventListener('resize', pick); };
  }, [ids]);
  const go = (id: string) => (e: MouseEvent) => {
    e.preventDefault();
    document.getElementById('s-' + id)?.scrollIntoView({ behavior: 'smooth', block: 'start' });
    history.replaceState(null, '', '#s-' + id);
  };
  return (
    <nav aria-label="Sections" className="case-side">
      <div>
        {film && (
          <button type="button" onClick={onWatch} className="case-side__watch">
            Watch instead
            <span>{mmss(film.duration)}</span>
          </button>
        )}
        <ol>
          {items.map(it => (
            <li key={it.id}>
              <a href={'#s-' + it.id} onClick={go(it.id)} aria-current={it.id === active ? 'location' : undefined} className={it.id === active ? 'is-on' : ''}>
                {it.label}
              </a>
            </li>
          ))}
        </ol>
      </div>
    </nav>
  );
}

function ChapterStrip({ items }: { items: { id: string; label: string; n: string }[] }) {
  const go = (id: string) => (e: MouseEvent) => {
    e.preventDefault();
    document.getElementById('s-' + id)?.scrollIntoView({ behavior: 'smooth', block: 'start' });
  };
  return (
    <nav aria-label="Chapters" className="case-strip">
      {items.map(it => (
        <a key={it.id} href={'#s-' + it.id} onClick={go(it.id)}>{it.label}</a>
      ))}
    </nav>
  );
}
