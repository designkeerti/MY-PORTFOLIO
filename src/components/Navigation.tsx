import { useState } from 'react';
import { Link, useLocation } from 'react-router-dom';

/**
 * Two small pills, never a full-width bar. Safari tints its status bar from a pinned
 * box that spans the screen, and a pill is narrow enough to stay out of that.
 */
export const Navigation = ({ revealStep: _revealStep }: { revealStep: number }) => {
  const [open, setOpen] = useState(false);
  const path = useLocation().pathname;
  const onCase = path.startsWith('/work/');

  const link = (to: string, label: string) => (
    <Link to={to} onClick={() => setOpen(false)}>{label}</Link>
  );

  return (
    <header className="studio-nav">
      <nav className="studio-nav__pill" aria-label="Primary">
        <Link to="/" className="studio-nav__mark" aria-label="Keerthi Vardhan, home">
          <svg viewBox="0 0 24 24" width="18" height="18" aria-hidden>
            <path fill="currentColor" d="M7 5h3.2v5.1L15.4 5H19l-6.2 6.2L19.2 19h-3.8l-5-6.4V19H7V5z" />
          </svg>
        </Link>
        <span className="studio-nav__links">
          {link('/#work', 'Work')}
          {link('/#about', 'About')}
          {link('/#playground', 'Play')}
        </span>
        <button type="button" className="studio-nav__menu" aria-expanded={open} aria-label="Menu" onClick={() => setOpen(v => !v)}>
          <span /><span /><span />
        </button>
      </nav>
      <div className="studio-nav__end">
        {onCase && <Link to="/#work" className="studio-nav__close" aria-label="Close case study">×</Link>}
        <a className="studio-nav__cta" href="mailto:design.keerti@gmail.com">Get in touch</a>
        <a className="studio-nav__go" href="mailto:design.keerti@gmail.com" aria-label="Email Keerthi">
          <span aria-hidden>↗</span>
        </a>
      </div>
      {open && (
        <div className="studio-nav__sheet">
          {link('/#work', 'Work')}
          {link('/#about', 'About')}
          {link('/#playground', 'Play')}
          <a href="mailto:design.keerti@gmail.com" onClick={() => setOpen(false)}>Get in touch</a>
        </div>
      )}
    </header>
  );
};
