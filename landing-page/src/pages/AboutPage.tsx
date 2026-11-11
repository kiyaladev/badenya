import { Link } from 'react-router-dom';
import Navbar from '../components/Navbar';
import Footer from '../components/Footer';
import { APP_URL, buttonPrimary, buttonSecondary, container } from '../ui';

export default function AboutPage() {
  return (
    <div className="min-h-screen bg-surface text-ink">
      <Navbar />

      <main>
        <header className="border-b border-border">
          <div className={`${container} py-16 sm:py-20`}>
            <h1 className="text-[2rem] leading-[1.12] font-semibold tracking-[-0.025em] sm:text-[2.5rem] lg:text-5xl">À propos de Badenya</h1>
            <p className="mt-5 max-w-[34rem] text-lg text-ink-muted sm:text-xl">L'épargne collective, simple et transparente</p>
          </div>
        </header>

        <div className={`${container} grid gap-8 py-16 sm:py-20 lg:grid-cols-[minmax(0,1fr)_minmax(0,1.4fr)] lg:gap-16`}>
          <h2 className="text-2xl font-semibold tracking-[-0.015em] sm:text-[2rem] sm:leading-tight">Notre mission</h2>
          <section>
            <p className="max-w-[62ch] text-lg leading-relaxed text-ink">
              Badenya modernise les pratiques d'épargne collective en les rendant accessibles, transparentes et faciles à suivre.
            </p>
            <p className="mt-5 max-w-[62ch] text-lg leading-relaxed text-ink-muted">
              Cotisations, propositions et décisions du groupe sont réunies dans un espace commun : les membres suivent les opérations, les responsables valident les écritures.
            </p>

            <div className="mt-10 flex flex-col gap-3 border-t border-border pt-8 sm:flex-row">
              <a href={APP_URL} className={buttonPrimary}>
                Ouvrir l’application
              </a>
              <Link to="/contact" className={buttonSecondary}>
                Nous contacter
              </Link>
            </div>
          </section>
        </div>
      </main>

      <Footer />
    </div>
  );
}
