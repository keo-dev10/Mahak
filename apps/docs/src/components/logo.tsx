/** «ماهک» means a little moon: a crescent in the brand color. Decorative, so it is hidden from assistive technology. */
export function Logo({ className }: { className?: string }) {
  return (
    <svg viewBox="0 0 32 32" className={className} aria-hidden="true" focusable="false">
      <defs>
        <mask id="mahak-crescent">
          <rect width="32" height="32" fill="white" />
          <circle cx="21" cy="13" r="10" fill="black" />
        </mask>
      </defs>
      <circle cx="15" cy="17" r="12" fill="var(--mahak-primary)" mask="url(#mahak-crescent)" />
    </svg>
  );
}
