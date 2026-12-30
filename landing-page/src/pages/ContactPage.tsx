import { useState } from 'react';
import Navbar from '../components/Navbar';
import Footer from '../components/Footer';
import { buttonPrimary, container, inputClass, labelClass } from '../ui';

export default function ContactPage() {
  const [formData, setFormData] = useState({
    name: '',
    email: '',
    subject: '',
    message: '',
  });
  const [submitted, setSubmitted] = useState(false);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [submitError, setSubmitError] = useState<string | null>(null);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setIsSubmitting(true);
    setSubmitError(null);

    try {
      const apiUrl = import.meta.env.VITE_API_URL || 'https://badenya-api.naimba.com/api/v1';
      const response = await fetch(`${apiUrl}/contact`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(formData),
      });

      if (!response.ok) {
        throw new Error('Failed to send message');
      }

      setSubmitted(true);
      setFormData({ name: '', email: '', subject: '', message: '' });
    } catch (error) {
      console.error('Contact form submission failed:', error);
      setSubmitError('Une erreur est survenue. Veuillez réessayer plus tard.');
    } finally {
      setIsSubmitting(false);
    }
  };

  const handleChange = (e: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement | HTMLSelectElement>) => {
    setFormData({
      ...formData,
      [e.target.name]: e.target.value,
    });
  };

  return (
    <div className="min-h-screen bg-surface text-ink">
      <Navbar />

      <main className="bg-canvas">
        <div className={`${container} grid gap-10 py-16 sm:py-20 lg:grid-cols-[minmax(0,1fr)_minmax(0,1.3fr)] lg:gap-16`}>
          <div>
            <h1 className="text-[2rem] leading-[1.12] font-semibold tracking-[-0.025em] sm:text-[2.5rem] lg:text-5xl">
              Contactez-nous
            </h1>
            <p className="mt-5 max-w-[28rem] text-lg text-ink-muted sm:text-xl">
              Une question ? Une suggestion ? Nous sommes là pour vous aider
            </p>
          </div>

          <div>
            {/* Contact Form */}
            <div className="rounded-md border border-border bg-surface p-6 sm:p-8">
              <h2 className="text-xl font-semibold">Envoyez-nous un message</h2>
              <p className="mt-2 mb-7 text-ink-muted">Une question sur votre compte, vos groupes ou vos données ? N’envoyez ni mot de passe ni informations bancaires.</p>
              {submitted ? (
                <div className="py-6" role="status">
                  <p className="flex items-center gap-2 text-lg font-semibold text-success">
                    <span className="h-1.5 w-1.5 rounded-full bg-success" aria-hidden="true" />
                    Message enregistré !
                  </p>
                  <p className="mt-2 mb-5 text-ink-muted">Votre message a été enregistré pour être traité par l’équipe.</p>
                  <button
                    onClick={() => setSubmitted(false)}
                    className="font-medium text-accent underline hover:text-accent-hover"
                  >
                    Envoyer un autre message
                  </button>
                </div>
              ) : (
              <form onSubmit={handleSubmit} className="space-y-5">
                <div>
                  <label htmlFor="name" className={labelClass}>
                    Nom complet
                  </label>
                  <input
                    type="text"
                    id="name"
                    name="name"
                    value={formData.name}
                    onChange={handleChange}
                    required
                    minLength={2}
                    maxLength={100}
                    className={inputClass}
                  />
                </div>

                <div>
                  <label htmlFor="email" className={labelClass}>
                    Email
                  </label>
                  <input
                    type="email"
                    id="email"
                    name="email"
                    value={formData.email}
                    onChange={handleChange}
                    required
                    className={inputClass}
                  />
                </div>

                <div>
                  <label htmlFor="subject" className={labelClass}>
                    Sujet
                  </label>
                  <select
                    id="subject"
                    name="subject"
                    value={formData.subject}
                    onChange={handleChange}
                    required
                    aria-label="Sélectionnez un sujet"
                    className={inputClass}
                  >
                    <option value="">Sélectionnez un sujet</option>
                    <option value="support">Support technique</option>
                    <option value="partnership">Partenariat</option>
                    <option value="other">Autre</option>
                  </select>
                </div>

                <div>
                  <label htmlFor="message" className={labelClass}>
                    Message
                  </label>
                  <textarea
                    id="message"
                    name="message"
                    value={formData.message}
                    onChange={handleChange}
                    required
                    minLength={10}
                    maxLength={2000}
                    rows={6}
                    className={inputClass}
                  />
                </div>

                <button
                  type="submit"
                  disabled={isSubmitting}
                  className={`${buttonPrimary} w-full`}
                >
                  {isSubmitting ? 'Envoi en cours…' : 'Envoyer le message'}
                </button>

                {submitError && (
                  <p className="mt-2 text-sm text-danger" role="alert">{submitError}</p>
                )}
              </form>
              )}
            </div>

          </div>
        </div>
      </main>

      <Footer />
    </div>
  );
}
