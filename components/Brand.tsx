import Link from 'next/link';

// The mark: a check in a rounded square (approve = the one action that matters). Colors follow the theme.
export function Mark({ size = 34 }: { size?: number }) {
  return (
    <svg width={size} height={size} viewBox="0 0 32 32" aria-hidden="true">
      <rect width="32" height="32" rx="8" style={{ fill: 'var(--mark-bg)' }} />
      <path d="M9 17l5 5 9-11" fill="none" style={{ stroke: 'var(--mark-check)' }} strokeWidth="3.5" strokeLinecap="round" strokeLinejoin="round" />
    </svg>
  );
}

export default function Brand(_: { onDark?: boolean } = {}) {
  return (
    <Link href="/" className="brand">
      <Mark />
      <div><b>EM Recruiting Copilot</b><span>RemoteBridge Staffing</span></div>
    </Link>
  );
}
