import { type PointerEvent } from 'react';
import { TOOLS, type ToolSlug } from '../playground/data';
import { ToolThumb } from '../playground/Thumb';
import { TransitionLink } from './PageTransition';
import { CardCat } from './cats/CardCat';

/** the three the home page shows; the rest wait in the playground */
const FEATURED: ToolSlug[] = ['icons', 'jobs', 'shader'];

/**
 * A workbench on the ash: three tools, set at an angle.
 * Reach for one and it straightens; the others lean away. The preview
 * shifts against the pointer, so the card feels like an object on the bench.
 */
export function PlaygroundSection() {
  const tip = (e: PointerEvent<HTMLAnchorElement>) => {
    if (e.pointerType !== 'mouse') return;
    const el = e.currentTarget;
    const r = el.getBoundingClientRect();
    const px = (e.clientX - r.left) / r.width - 0.5;
    const py = (e.clientY - r.top) / r.height - 0.5;
    el.style.setProperty('--px', `${(px * 14).toFixed(1)}px`);
    el.style.setProperty('--py', `${(py * 10).toFixed(1)}px`);
  };
  const rest = (e: PointerEvent<HTMLAnchorElement>) => {
    e.currentTarget.style.setProperty('--px', '0px');
    e.currentTarget.style.setProperty('--py', '0px');
  };

  return (
    <section id="playground" className="play-bench relative z-20 mx-auto w-full max-w-[1240px] scroll-mt-24 px-4 pb-20 pt-8 md:px-8 md:pb-28">
      <header className="mb-8 flex flex-col gap-3 md:mb-10 md:flex-row md:items-end md:justify-between">
        <div>
          <p className="text-[12px] font-medium uppercase tracking-[0.24em] text-white/45">Playground</p>
          <h2 className="section-title mt-2 max-w-[14ch] text-[clamp(32px,5vw,64px)] leading-[0.95] text-[#f1ece4]">Tools I made because I wanted them.</h2>
        </div>
        <TransitionLink to="/playground" className="text-[14px] font-medium text-white/70 underline decoration-white/25 underline-offset-4 hover:text-white">
          All {TOOLS.length} tools
        </TransitionLink>
      </header>
      <div className="play-bench__row">
        {FEATURED.map((slug, i) => {
          const t = TOOLS.find(tool => tool.slug === slug)!;
          return (
            <TransitionLink key={t.slug} to={`/playground/${t.slug}`} className={`play-bench__card play-bench__card--${i}`} onPointerMove={tip} onPointerLeave={rest}>
              <CardCat id={`tool-${t.slug}`} size="sm" />
              <ToolThumb slug={t.slug} className="play-bench__thumb" />
              <span className="play-bench__name">{t.title}</span>
              <span className="play-bench__short">{t.short}</span>
            </TransitionLink>
          );
        })}
      </div>
    </section>
  );
}
