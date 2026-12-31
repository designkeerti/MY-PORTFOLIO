import { useState, useEffect } from 'react';
import { useReducedMotion } from 'framer-motion';
import { HeroSection } from '../components/HeroSection';
import { WorkCards } from '../components/WorkCards';
import { PlaygroundSection } from '../components/PlaygroundSection';
import { WorldGate } from '../components/WorldGate';
import { AboutSection } from '../components/AboutSection';
import { useScrollControl } from '../components/SmoothScroll';

export const Home = ({ onReveal }: { onReveal: (n: number) => void }) => {
  const reduce = useReducedMotion();
  const [revealStep, setRevealStep] = useState(0);
  const { stopScroll, startScroll } = useScrollControl();

  // Lock scroll until the hero animation is complete
  useEffect(() => {
    if (revealStep < 3) stopScroll(); else startScroll();
    return () => startScroll();
  }, [revealStep, stopScroll, startScroll]);

  useEffect(() => { onReveal(revealStep); }, [revealStep, onReveal]);

  return (
    <>
      <HeroSection onRevealStepChange={setRevealStep} />
      {revealStep >= 3 && (
        <>
          {/* The work rises into the same frame as the logos: pulled up under the end of the
              pinned hero, it fades and slides in a beat after its top edge appears. */}
          <div className={reduce ? 'relative z-20' : 'relative z-20 -mt-[12svh] md:-mt-[28svh]'}>
            <WorkCards />
          </div>
          {/* the playground: small tools (on phones this is where the skill cards were) */}
          <PlaygroundSection />
          <WorldGate />
          <AboutSection />
        </>
      )}
    </>
  );
};
