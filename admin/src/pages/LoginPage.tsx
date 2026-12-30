import React, { useState, useEffect } from 'react';
import { useNavigate, useLocation } from 'react-router-dom';
import { useAuthStore } from '../store/authStore';
import { AlertIcon, LockIcon, MailIcon } from '../components/Icons';
import { ui } from '../utils/ui';

export default function LoginPage() {
  const navigate = useNavigate();
  const location = useLocation();
  const requested = location.state?.from;
  const destination = typeof requested === 'string' && requested.startsWith('/') && !requested.startsWith('//') && requested !== '/login' ? requested : '/dashboard';
  const { login, isAuthenticated, isLoading, error, clearError } = useAuthStore();
  
  const [formData, setFormData] = useState({
    email: '',
    password: '',
  });

  const [formErrors, setFormErrors] = useState({
    email: '',
    password: '',
  });

  useEffect(() => {
    if (isAuthenticated) {
      navigate(destination, { replace: true });
    }
  }, [isAuthenticated, navigate, destination]);

  useEffect(() => {
    return () => {
      clearError();
    };
  }, [clearError]);

  const validateForm = (): boolean => {
    const newErrors = { email: '', password: '' };
    let valid = true;

    if (!formData.email) {
      newErrors.email = 'L\'email est requis';
      valid = false;
    } else if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(formData.email)) {
      newErrors.email = 'Veuillez entrer une adresse email valide';
      valid = false;
    }

    if (!formData.password) {
      newErrors.password = 'Le mot de passe est requis';
      valid = false;
    } else if (formData.password.length < 8) {
      newErrors.password = 'Le mot de passe doit contenir au moins 8 caractères';
      valid = false;
    }

    setFormErrors(newErrors);
    return valid;
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();

    if (!validateForm()) {
      return;
    }
    
    try {
      await login(formData);
      navigate(destination, { replace: true });
    } catch (error) {
      // Error is handled by the store
      console.error('Login error:', error);
    }
  };

  const fieldClass = (invalid: boolean) => `${ui.field} py-2.5 pl-10 ${invalid ? 'border-danger hover:border-danger focus:border-danger' : ''}`;

  return (
    <div className="flex min-h-screen flex-col items-center justify-center bg-canvas p-4">
      <main className="w-full max-w-sm">
        <div className="mb-6 flex items-center gap-2.5">
          <img src="/badenya.svg" alt="" width={32} height={32} className="h-8 w-8 rounded-md" />
          <span className="text-base font-semibold text-ink">Badenya</span>
        </div>

        <div className={`${ui.card} p-6 sm:p-8`}>
          <h1 className="text-xl font-semibold text-ink">Administration Badenya</h1>
          <p className="mt-1 mb-6 text-sm text-ink-muted">Connectez-vous à votre tableau de bord</p>

          {/* Error Message */}
          {error && (
            <div id="login-error" className="mb-5 flex items-start gap-2 rounded-md border border-border bg-danger-weak px-3 py-2.5 text-danger">
              <AlertIcon className="mt-0.5 h-4 w-4 shrink-0" />
              <p className="text-sm">{error}</p>
            </div>
          )}

          {/* Login Form */}
          <form onSubmit={handleSubmit} className="space-y-4">
            <div>
              <label htmlFor="email" className="mb-1.5 block text-sm font-medium text-ink">
                Email
              </label>
              <div className="relative">
                <MailIcon className="pointer-events-none absolute top-1/2 left-3 h-4 w-4 -translate-y-1/2 text-ink-subtle" />
                <input
                  type="email"
                  id="email"
                  required
                  value={formData.email}
                  onChange={(e) => {
                    setFormData({ ...formData, email: e.target.value });
                    if (formErrors.email) setFormErrors({ ...formErrors, email: '' });
                  }}
                  className={fieldClass(Boolean(formErrors.email))}
                  placeholder="admin@badenya.com"
                  autoComplete="email"
                  aria-invalid={formErrors.email ? true : undefined}
                  aria-describedby={formErrors.email ? 'email-error' : error ? 'login-error' : undefined}
                />
              </div>
              {formErrors.email && (
                <p id="email-error" className="mt-1.5 text-sm text-danger">{formErrors.email}</p>
              )}
            </div>

            <div>
              <label htmlFor="password" className="mb-1.5 block text-sm font-medium text-ink">
                Mot de passe
              </label>
              <div className="relative">
                <LockIcon className="pointer-events-none absolute top-1/2 left-3 h-4 w-4 -translate-y-1/2 text-ink-subtle" />
                <input
                  type="password"
                  id="password"
                  required
                  value={formData.password}
                  onChange={(e) => {
                    setFormData({ ...formData, password: e.target.value });
                    if (formErrors.password) setFormErrors({ ...formErrors, password: '' });
                  }}
                  className={fieldClass(Boolean(formErrors.password))}
                  placeholder="••••••••"
                  autoComplete="current-password"
                  aria-invalid={formErrors.password ? true : undefined}
                  aria-describedby={formErrors.password ? 'password-error' : error ? 'login-error' : undefined}
                />
              </div>
              {formErrors.password && (
                <p id="password-error" className="mt-1.5 text-sm text-danger">{formErrors.password}</p>
              )}
            </div>

            <button
              type="submit"
              disabled={isLoading}
              className={`${ui.primaryButton} mt-2 w-full py-2.5`}
            >
              {isLoading ? (
                <>
                  <span aria-hidden="true" className="h-4 w-4 animate-spin rounded-full border-2 border-on-accent/40 border-t-on-accent" />
                  Connexion...
                </>
              ) : (
                'Se connecter'
              )}
            </button>
          </form>
        </div>

        {/* Footer */}
        <p className="mt-4 flex items-center justify-center gap-1.5 text-sm text-ink-muted">
          <LockIcon className="h-3.5 w-3.5" />Accès réservé aux administrateurs
        </p>
      </main>
    </div>
  );
}
