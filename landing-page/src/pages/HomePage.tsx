import { useState } from 'react';
import Navbar from '../components/Navbar';
import Footer from '../components/Footer';
import { APP_URL, buttonPrimary, buttonSecondary, container, inputClass, labelClass } from '../ui';

function FAQItem({ question, answer, isOpen, onClick }: {
  question: string;
  answer: string;
  isOpen: boolean;
  onClick: () => void;
}) {
  return (
    <div>
      <button
        aria-expanded={isOpen}
        onClick={onClick}
        className="group flex w-full items-center justify-between gap-6 py-5 text-left"
      >
        <h3 className="text-base font-medium text-ink group-hover:text-accent sm:text-lg">{question}</h3>
        <svg
          className={`h-5 w-5 flex-shrink-0 text-ink-muted transition-transform duration-200 ${isOpen ? 'rotate-180' : ''}`}
          fill="none"
          stroke="currentColor"
          viewBox="0 0 24 24"
          aria-hidden="true"
        >
          <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1.5} d="M19 9l-7 7-7-7" />
        </svg>
      </button>
      {isOpen && <p className="max-w-[62ch] pb-6 text-ink-muted">{answer}</p>}
    </div>
  );
}

export default function HomePage() {
  const [email, setEmail] = useState('');
  const [openFAQ, setOpenFAQ] = useState<number | null>(null);
  const [newsletterSubmitted, setNewsletterSubmitted] = useState(false);
  const [newsletterSubmitting, setNewsletterSubmitting] = useState(false);
  const [newsletterError, setNewsletterError] = useState<string | null>(null);

  const handleNewsletterSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setNewsletterSubmitting(true);
    setNewsletterError(null);

    try {
      const apiUrl = import.meta.env.VITE_API_URL || 'https://badenya-api.naimba.com/api/v1';
      const response = await fetch(`${apiUrl}/contact/newsletter`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ email }),
      });

      if (!response.ok) {
        throw new Error('Failed to subscribe');
      }

      setNewsletterSubmitted(true);
      setEmail('');
    } catch (error) {
      console.error('Newsletter subscription failed:', error);
      setNewsletterError('Une erreur est survenue. Veuillez réessayer.');
    } finally {
      setNewsletterSubmitting(false);
    }
  };

  const features = [
    {
      id: 'feature-groups',
      icon: <path strokeLinecap="round" strokeLinejoin="round" d="M17 20h5v-2a3 3 0 00-5.356-1.857M17 20H7m10 0v-2c0-.656-.126-1.283-.356-1.857M7 20H2v-2a3 3 0 015.356-1.857M7 20v-2c0-.656.126-1.283.356-1.857m0 0a5.002 5.002 0 019.288 0M15 7a3 3 0 11-6 0 3 3 0 016 0zm6 3a2 2 0 11-4 0 2 2 0 014 0zM7 10a2 2 0 11-4 0 2 2 0 014 0z" />,
      title: 'Gestion de groupes',
      description: 'Créez vos groupes d\'épargne et attribuez les rôles : membre, trésorier, administrateur.',
    },
    {
      id: 'feature-contributions',
      icon: <path strokeLinecap="round" strokeLinejoin="round" d="M12 8c-1.657 0-3 .895-3 2s1.343 2 3 2 3 .895 3 2-1.343 2-3 2m0-8c1.11 0 2.08.402 2.599 1M12 8V7m0 1v8m0 0v1m0-1c-1.11 0-2.08-.402-2.599-1M21 12a9 9 0 11-18 0 9 9 0 0118 0z" />,
      title: 'Suivi des cotisations',
      description: 'Suivez facilement toutes les contributions et les dépenses de votre groupe.',
    },
    {
      id: 'feature-votes',
      icon: <path strokeLinecap="round" strokeLinejoin="round" d="M9 12l2 2 4-4m6 2a9 9 0 11-18 0 9 9 0 0118 0z" />,
      title: 'Votes démocratiques',
      description: 'Prenez des décisions importantes ensemble grâce au système de vote intégré.',
    },
  ];

  const steps = [
    {
      id: 'step-create',
      step: '01',
      title: 'Créez votre groupe',
      description: 'Configurez votre groupe d\'épargne en quelques clics et invitez vos membres.',
    },
    {
      id: 'step-save',
      step: '02',
      title: 'Commencez à épargner',
      description: 'Gérez les cotisations, votez sur les dépenses et suivez votre progression.',
    },
  ];

  const faqs = [
    {
      id: 'faq-create-group',
      question: 'Comment créer un groupe d\'épargne ?',
      answer: 'Ouvrez Badenya dans votre navigateur, créez votre compte puis suivez les étapes de création de groupe. Vous pourrez ensuite inviter vos membres.',
    },
    {
      id: 'faq-security',
      question: 'Mes données sont-elles protégées ?',
      answer: 'Les échanges avec Badenya passent par HTTPS et l’accès à votre compte et à vos groupes est contrôlé selon votre rôle. Consultez notre politique de confidentialité pour connaître les données traitées.',
    },
    {
      id: 'faq-pricing',
      question: 'Combien coûte Badenya ?',
      answer: 'Badenya est gratuit.',
    },
    {
      id: 'faq-payments',
      question: 'Comment sont gérés les paiements ?',
      answer: 'Badenya enregistre les cotisations et dépenses déclarées par les membres et validées par les responsables du groupe. Les transferts d’argent sont réalisés séparément par les participants.',
    },
  ];

  return (
    <div className="min-h-screen bg-surface text-ink">
      <Navbar />

      <main>
        {/* En-tête */}
        <section className="border-b border-border">
          <div className={`${container} grid items-center gap-12 pt-14 sm:pt-20 lg:grid-cols-[minmax(0,1.15fr)_minmax(0,1fr)] lg:gap-16 lg:py-20`}>
            <div>
              <h1 className="max-w-[16ch] text-[2rem] leading-[1.12] font-semibold tracking-[-0.025em] text-ink sm:text-[2.5rem] lg:text-5xl lg:leading-[1.08]">
                Gérez vos épargnes collectives en toute simplicité
              </h1>
              <p className="mt-6 max-w-[34rem] text-lg leading-relaxed text-ink-muted sm:text-xl">
                Badenya vous aide à créer et gérer vos tontines et groupes d'épargne, directement depuis votre navigateur.
              </p>
              <div className="mt-9 flex flex-col gap-3 sm:flex-row">
                <a href={APP_URL} className={buttonPrimary}>
                  Ouvrir l’application
                  <svg className="h-4 w-4" fill="none" stroke="currentColor" viewBox="0 0 24 24" aria-hidden="true">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M13 7l5 5m0 0l-5 5m5-5H6" />
                  </svg>
                </a>
                <a href="#how-it-works" className={buttonSecondary}>
                  En savoir plus
                </a>
              </div>
            </div>

            <figure className="relative -mx-5 sm:mx-0">
              <div className="flex justify-center overflow-hidden border-y border-border bg-canvas px-5 pt-10 sm:rounded-md sm:border sm:pt-12">
                <img
                  src="/app-cotisation.png"
                  width={470}
                  height={826}
                  alt="Écran « Ajouter une cotisation » de l’application Badenya : groupe destinataire, montant en XOF, paiement par mobile money et choix de l’opérateur."
                  className="block h-auto w-[248px] rounded-t-[18px] border border-b-0 border-border bg-surface sm:w-[280px] lg:w-[290px]"
                  fetchPriority="high"
                />
              </div>
            </figure>
          </div>
        </section>

        {/* Fonctionnalités */}
        <section id="features" className="py-20 lg:py-28">
          <div className={`${container} grid gap-10 lg:grid-cols-[minmax(0,1fr)_minmax(0,1.4fr)] lg:gap-16`}>
            <div className="lg:pt-8">
              <h2 className="max-w-[18ch] text-[1.75rem] leading-tight font-semibold tracking-[-0.02em] sm:text-[2rem]">
                Ce que Badenya fait pour votre groupe
              </h2>
              <p className="mt-4 max-w-[30rem] text-lg text-ink-muted">
                Tout ce dont vous avez besoin pour gérer vos groupes d'épargne de manière efficace
              </p>
            </div>

            <ul className="divide-y divide-border border-y border-border">
              {features.map((feature) => (
                <li key={feature.id} className="grid grid-cols-[1.5rem_minmax(0,1fr)] gap-x-5 py-8 sm:gap-x-6">
                  <svg className="mt-0.5 h-6 w-6 text-ink-muted" fill="none" stroke="currentColor" strokeWidth={1.5} viewBox="0 0 24 24" aria-hidden="true">
                    {feature.icon}
                  </svg>
                  <div>
                    <h3 className="text-xl font-semibold tracking-[-0.01em]">{feature.title}</h3>
                    <p className="mt-2 max-w-[52ch] leading-relaxed text-ink-muted">{feature.description}</p>
                  </div>
                </li>
              ))}
            </ul>
          </div>
        </section>

        {/* Comment ça marche */}
        <section id="how-it-works" className="border-y border-border bg-canvas py-20 lg:py-28">
          <div className={container}>
            <h2 className="text-[1.75rem] leading-tight font-semibold tracking-[-0.02em] sm:text-[2rem]">
              Comment ça marche ?
            </h2>
            <p className="mt-4 text-lg text-ink-muted">
              Commencez en 2 étapes simples
            </p>

            <ol className="mt-12 grid gap-10 md:grid-cols-2 md:gap-12">
              {steps.map((step) => (
                <li key={step.id} className="border-t border-ink pt-6">
                  <span className="text-sm font-medium text-ink-muted tabular-nums">{step.step}</span>
                  <h3 className="mt-3 text-2xl font-semibold tracking-[-0.015em]">{step.title}</h3>
                  <p className="mt-3 max-w-[44ch] leading-relaxed text-ink-muted">{step.description}</p>
                </li>
              ))}
            </ol>
          </div>
        </section>

        {/* FAQ */}
        <section id="faq" className="py-20 lg:py-28">
          <div className={`${container} grid gap-10 lg:grid-cols-[minmax(0,1fr)_minmax(0,1.4fr)] lg:gap-16`}>
            <div>
              <h2 className="text-[1.75rem] leading-tight font-semibold tracking-[-0.02em] sm:text-[2rem]">
                Questions fréquentes
              </h2>
              <p className="mt-4 text-lg text-ink-muted">
                Tout ce que vous devez savoir sur Badenya
              </p>
            </div>

            <div className="divide-y divide-border border-y border-border">
              {faqs.map((faq, index) => (
                <FAQItem
                  key={faq.id}
                  question={faq.question}
                  answer={faq.answer}
                  isOpen={openFAQ === index}
                  onClick={() => setOpenFAQ(openFAQ === index ? null : index)}
                />
              ))}
            </div>
          </div>
        </section>

        {/* Démarrer */}
        <section id="download" className="border-t border-border py-20 lg:py-28">
          <div className={`${container} grid items-start gap-12 lg:grid-cols-2 lg:gap-16`}>
            <div>
              <h2 className="text-[2rem] leading-tight font-semibold tracking-[-0.025em] lg:text-5xl lg:leading-[1.08]">
                Prêt à commencer ?
              </h2>
              <p className="mt-5 max-w-[32rem] text-lg text-ink-muted">
                Accédez à Badenya depuis votre navigateur pour gérer vos groupes
              </p>
              <a href={APP_URL} className={`${buttonPrimary} mt-8`}>Ouvrir l’application web</a>
            </div>

            {/* Newsletter */}
            <div className="rounded-md border border-border bg-canvas p-6 sm:p-8">
              <h3 className="text-xl font-semibold">Restez informé</h3>
              <p className="mt-2 text-ink-muted">
                Inscrivez-vous à notre newsletter pour recevoir les dernières actualités
              </p>
              <form onSubmit={handleNewsletterSubmit} className="mt-6">
                {newsletterSubmitted ? (
                  <p className="flex items-center gap-2 font-medium text-success" role="status">
                    <span className="h-1.5 w-1.5 rounded-full bg-success" aria-hidden="true" />
                    Votre inscription a été enregistrée.
                  </p>
                ) : (
                  <div className="flex flex-col gap-3 sm:flex-row sm:items-end">
                    <div className="flex-1">
                      <label htmlFor="newsletter-email" className={labelClass}>
                        Adresse email
                      </label>
                      <input
                        id="newsletter-email"
                        type="email"
                        value={email}
                        onChange={(e) => setEmail(e.target.value)}
                        placeholder="Votre email"
                        required
                        pattern="^[^\s@]+@[^\s@]+\.[^\s@]+$"
                        className={inputClass}
                      />
                    </div>
                    <button
                      type="submit"
                      disabled={newsletterSubmitting}
                      className={`${buttonSecondary} py-2.5`}
                    >
                      {newsletterSubmitting ? '…' : 'S\'inscrire'}
                    </button>
                  </div>
                )}
                {newsletterError && (
                  <p className="mt-3 text-sm text-danger" role="alert">{newsletterError}</p>
                )}
              </form>
            </div>
          </div>
        </section>
      </main>

      <Footer />
    </div>
  );
}
