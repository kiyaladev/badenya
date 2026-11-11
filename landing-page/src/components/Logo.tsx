/** Monogramme Badenya : « B » blanc sur carré sarcelle (identique au favicon). */
export default function Logo({ className = 'h-8 w-8' }: { className?: string }) {
  return (
    <svg className={className} viewBox="0 0 32 32" aria-hidden="true" focusable="false">
      <rect width="32" height="32" rx="6" className="fill-accent" />
      <path
        d="M11 8h6.2c3 0 4.8 1.5 4.8 3.9 0 1.6-.9 2.8-2.3 3.3 1.8.4 3 1.8 3 3.7 0 2.7-2 4.1-5.2 4.1H11V8zm3 6.1h2.9c1.4 0 2.1-.6 2.1-1.7s-.7-1.6-2.1-1.6H14v3.3zm0 6.2h3.3c1.5 0 2.3-.6 2.3-1.8s-.8-1.8-2.3-1.8H14v3.6z"
        className="fill-on-accent"
      />
    </svg>
  );
}
