import { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import Logo from './Logo';
import { APP_URL, buttonPrimary, container } from '../ui';

const navLink = 'text-ink-muted transition-colors hover:text-ink';

export default function Navbar() {
  const [open, setOpen] = useState(false);
  useEffect(() => {
    const close = (event: KeyboardEvent) => { if (event.key === 'Escape') { setOpen(false); document.getElementById('menu-toggle')?.focus(); } };
    window.addEventListener('keydown', close);
    return () => window.removeEventListener('keydown', close);
  }, []);
  const links = <>
    <a href="/#features" className={navLink} onClick={() => setOpen(false)}>Produit</a>
    <Link to="/about" className={navLink} onClick={() => setOpen(false)}>À propos</Link>
    <Link to="/contact" className={navLink} onClick={() => setOpen(false)}>Contact</Link>
    <a href={APP_URL} className={`${buttonPrimary} px-4 py-2 text-sm`} onClick={() => setOpen(false)}>Ouvrir l’application</a>
  </>;
  return <nav aria-label="Navigation principale" className="sticky top-0 z-50 border-b border-border bg-surface">
    <div className={container}>
      <div className="flex h-16 items-center justify-between gap-4">
        <Link to="/" className="flex items-center gap-2.5 text-lg font-semibold tracking-tight text-ink">
          <Logo />Badenya
        </Link>
        <div className="hidden items-center gap-8 text-sm font-medium lg:flex">{links}</div>
        <button
          id="menu-toggle"
          className="-mr-2 rounded-md p-2.5 text-ink hover:bg-canvas lg:hidden"
          aria-label={open ? 'Fermer le menu' : 'Ouvrir le menu'}
          aria-expanded={open}
          aria-controls="mobile-menu"
          onClick={() => setOpen(!open)}
        >
          <svg className="h-5 w-5" viewBox="0 0 20 20" fill="none" stroke="currentColor" strokeWidth={1.5} strokeLinecap="round" aria-hidden="true">
            {open ? <path d="M5 5l10 10M15 5L5 15" /> : <path d="M3 6h14M3 10h14M3 14h14" />}
          </svg>
        </button>
      </div>
      {open && <div id="mobile-menu" className="flex flex-col items-start gap-5 border-t border-border py-5 text-base font-medium lg:hidden">{links}</div>}
    </div>
  </nav>;
}
