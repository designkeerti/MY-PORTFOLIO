import { useEffect, useState } from 'react';
import { WorkCards } from '../components/WorkCards';
import { PlaygroundSection } from '../components/PlaygroundSection';
import { AboutSection } from '../components/AboutSection';
import { PixelGlobe, PixelSky } from '../components/PixelSky';

export const Home = ({ onReveal }: { onReveal: (n: number) => void }) => {
  const [shift, setShift] = useState(0);

  useEffect(() => { onReveal(3); }, [onReveal]);

  useEffect(() => {
    const on = () => {
      const y = window.scrollY;
      setShift(Math.min(1, Math.max(0, (y - 40) / 260)));
    };
    on();
    window.addEventListener('scroll', on, { passive: true });
    return () => window.removeEventListener('scroll', on);
  }, []);

  const second = shift > 0.5;

  return (
    <div className="studio-page">
      <section className="studio-hero">
        <PixelSky className="studio-hero__sky" />
        <div className="studio-hero__copy">
          <h1>
            <span className="studio-hero__line" style={{ opacity: second ? 0 : 1 }} aria-hidden={second}>
              Designer who<br />ships the work
            </span>
            <span className="studio-hero__line" style={{ opacity: second ? 1 : 0 }} aria-hidden={!second}>
              Product designer<br />who builds it
            </span>
          </h1>
          <p>I’m Keerthi, designing interfaces, motion and systems, and taking them from the first sketch through to production.</p>
        </div>
      </section>

      <div id="work" className="studio-work">
        <WorkCards />
        <PlaygroundSection />
      </div>

      <AboutSection />

      <section className="studio-close" aria-hidden>
        <PixelGlobe className="studio-close__globe" />
      </section>
    </div>
  );
};
