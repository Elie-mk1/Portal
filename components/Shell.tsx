'use client';
import { usePathname } from 'next/navigation';
import Brand from './Brand';
import Nav from './Nav';
import ThemeToggle from './ThemeToggle';

// The sign-in page gets a quiet page of its own; everything else sits next to the navy rail.
export default function Shell({ children }: { children: React.ReactNode }) {
  const path = usePathname();
  if (path.startsWith('/login')) return <div className="signin"><div className="box">{children}<ThemeToggle /></div></div>;
  return (
    <div className="shell">
      <aside className="rail">
        <Brand />
        <Nav />
        <div className="foot">
          <p>You approve everything in Slack. This portal shows where each role and candidate stands.</p>
          <ThemeToggle />
          <a href="/logout">Sign out</a>
        </div>
      </aside>
      <main>{children}</main>
    </div>
  );
}
