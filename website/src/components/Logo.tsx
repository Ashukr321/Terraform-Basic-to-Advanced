/** The site mark: stacked infrastructure layers on the accent gradient (same art as app/icon.svg). */
export function Logo({ className = "size-6" }: { className?: string }) {
  return (
    <svg viewBox="0 0 512 512" className={className} aria-hidden="true">
      <defs>
        <linearGradient id="logo-g" x1="0" y1="0" x2="1" y2="1">
          <stop offset="0" stopColor="#9b6ad6" />
          <stop offset="1" stopColor="#5c2d91" />
        </linearGradient>
      </defs>
      <rect width="512" height="512" rx="112" fill="url(#logo-g)" />
      <g fill="none" stroke="#fff" strokeWidth="28" strokeLinejoin="round" strokeLinecap="round">
        <path d="M256 112 400 184 256 256 112 184Z" fill="#fff" />
        <path d="M112 262 256 334 400 262" />
        <path d="M112 334 256 406 400 334" />
      </g>
    </svg>
  );
}
