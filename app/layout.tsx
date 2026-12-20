import './globals.css';
import '@fontsource-variable/bricolage-grotesque';
import '@fontsource/public-sans/400.css';
import '@fontsource/public-sans/400-italic.css';
import '@fontsource/public-sans/500.css';
import '@fontsource/public-sans/600.css';
import '@fontsource/public-sans/700.css';
import type { Metadata } from 'next';
import Shell from '@/components/Shell';

export const metadata: Metadata = { title: 'EM Recruiting Copilot', description: 'Recruiter portal: roles, shortlists, pipeline and CVs' };

const THEME_SCRIPT = `try{var t=localStorage.getItem('em-theme');if(t!=='light'&&t!=='dark'){t=matchMedia('(prefers-color-scheme: dark)').matches?'dark':'light'}document.documentElement.dataset.theme=t}catch(e){document.documentElement.dataset.theme='light'}`;

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="en" suppressHydrationWarning>
      <head>
        {/* Set the theme before the page paints, so there's no flash of the wrong colors */}
        <script dangerouslySetInnerHTML={{ __html: THEME_SCRIPT }} />
      </head>
      <body><Shell>{children}</Shell></body>
    </html>
  );
}
