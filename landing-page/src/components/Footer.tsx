import { Link } from 'react-router-dom';
import Logo from './Logo';
import { APP_URL, container } from '../ui';

const footLink = 'text-ink-muted transition-colors hover:text-ink';

export default function Footer() {
  return <footer className="border-t border-border bg-canvas text-sm">
    <div className={`${container} grid grid-cols-1 gap-10 py-14 sm:grid-cols-[2fr_1fr_1fr]`}>
      <div className="max-w-xs">
        <p className="mb-3 flex items-center gap-2.5 text-base font-semibold text-ink"><Logo className="h-6 w-6" />Badenya</p>
        <p className="text-ink-muted">Gérez les cotisations, décisions et dépenses de vos groupes.</p>
      </div>
      <div><h2 className="mb-4 font-medium text-ink">Produit</h2><ul className="space-y-3">
        <li><a className={footLink} href="/#features">Fonctionnalités</a></li><li><a className={footLink} href="/#how-it-works">Comment ça marche</a></li>
        <li><a className={footLink} href={APP_URL}>Ouvrir l’application</a></li><li><Link className={footLink} to="/about">À propos</Link></li><li><Link className={footLink} to="/contact">Contact</Link></li>
      </ul></div>
      <div><h2 className="mb-4 font-medium text-ink">Informations</h2><ul className="space-y-3">
        <li><Link className={footLink} to="/terms">Conditions d’utilisation</Link></li><li><Link className={footLink} to="/privacy">Politique de confidentialité</Link></li>
      </ul></div>
      <p className="border-t border-border pt-6 text-ink-muted sm:col-span-3">© {new Date().getFullYear()} Badenya.</p>
    </div>
  </footer>;
}
