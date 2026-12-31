import { TOOLS } from '../playground/data';
import { ToolThumb } from '../playground/Thumb';
import { TransitionLink } from './PageTransition';

/** The play wall: every small tool, as a tile you can open. */
export function PlaygroundSection() {
  return (
    <aside id="playground" className="studio-play" aria-label="Playground">
      {TOOLS.map(tool => (
        <TransitionLink key={tool.slug} to={`/playground/${tool.slug}`} className="studio-play__tile" aria-label={tool.title} title={tool.title}>
          <ToolThumb slug={tool.slug} className="studio-play__thumb" />
        </TransitionLink>
      ))}
    </aside>
  );
}
