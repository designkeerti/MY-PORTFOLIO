const SOCIALS = [
  { href: 'https://www.linkedin.com/in/vardhankeerti/', label: 'LinkedIn' },
  { href: 'https://x.com/ikeerthivardhan', label: 'X' },
  { href: 'https://www.instagram.com/poemsbyraahgir/', label: 'Instagram' },
  { href: 'mailto:design.keerti@gmail.com', label: 'Email' },
];

export const AboutSection = () => (
  <section id="about" className="studio-about">
    <div className="studio-about__copy">
      <h2>More than the screens.</h2>
      <p>
        I’m Keerthi Vardhan, an experience designer. I started with a B.Tech in Aerospace Engineering, then a Master’s in UX Design, so the road here hasn’t been ordinary. What I bring is empathy, curiosity, and a bit of fun.
      </p>
      <p>
        Outside the work, I’m usually reading a novel, writing a poem, or on a basketball court. Freedom matters to me: room to wander, follow what interests me, and choose the next thing.
      </p>
      <p>To work together, write to <a href="mailto:design.keerti@gmail.com">design.keerti@gmail.com</a>.</p>
      <div className="studio-about__links">
        {SOCIALS.map(s => (
          <a key={s.label} href={s.href} {...(s.href.startsWith('http') ? { target: '_blank', rel: 'noopener noreferrer' } : {})}>{s.label}</a>
        ))}
        <a href="/resume.pdf" download>Resume</a>
      </div>
    </div>
    <figure className="studio-about__portrait">
      <img src="/work/home/HJQw8ElsRLJCST5Te5LibBGNdY.webp" alt="Keerthi Vardhan, smiling, on a metro platform" loading="lazy" />
      <figcaption>That’s me. Always smiling.</figcaption>
    </figure>
    <blockquote className="studio-about__quote">
      <p>“I just want to be rich enough to feed every animal around me.”</p>
    </blockquote>
    <footer className="studio-about__foot">
      <p>Keerthi Vardhan</p>
      <p>© {new Date().getFullYear()}. Designed and built by Keerthi.</p>
    </footer>
  </section>
);
