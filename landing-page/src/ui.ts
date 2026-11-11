// Classes partagées du site public (charte : DESIGN.md).
export const APP_URL = 'https://badenya.naimba.com';

export const container = 'mx-auto w-full max-w-6xl px-5 sm:px-8';

const buttonBase =
  'inline-flex items-center justify-center gap-2 rounded-md px-5 py-3 text-base font-medium transition-colors duration-150 disabled:cursor-not-allowed disabled:opacity-60';

/** Action principale : un seul bouton plein par zone d'écran. */
export const buttonPrimary = `${buttonBase} bg-accent text-on-accent hover:bg-accent-hover`;

/** Action secondaire : bordure neutre, texte encre. */
export const buttonSecondary = `${buttonBase} border border-border bg-surface text-ink hover:border-ink-subtle hover:bg-canvas`;

export const inputClass =
  'w-full rounded-md border border-border bg-surface px-3.5 py-2.5 text-base text-ink placeholder:text-ink-subtle transition-colors hover:border-ink-subtle focus:border-accent focus:outline-none focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-accent';

export const labelClass = 'mb-1.5 block text-sm font-medium text-ink';

export const textLink = 'font-medium text-accent underline hover:text-accent-hover';
