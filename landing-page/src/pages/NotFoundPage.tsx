import { Link } from 'react-router-dom';
import { buttonPrimary } from '../ui';

export default function NotFoundPage() {
  return (
    <div className="flex min-h-screen items-center justify-center bg-canvas px-5 text-ink">
      <div className="max-w-md text-center">
        <h1 className="mb-4 text-5xl font-semibold tracking-[-0.03em] tabular-nums">404</h1>
        <h2 className="mb-2 text-2xl font-semibold">Page introuvable</h2>
        <p className="mb-8 text-ink-muted">
          La page que vous recherchez n'existe pas ou a été déplacée.
        </p>
        <Link to="/" className={buttonPrimary}>
          Retour à l'accueil
        </Link>
      </div>
    </div>
  );
}
