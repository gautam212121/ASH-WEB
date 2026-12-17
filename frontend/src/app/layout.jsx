import './globals.css';
import AmbientCanvas from '../components/AmbientCanvas';
import { AuthProvider } from '../context/AuthContext';
import { LanguageProvider } from '../context/LanguageContext';
import { SiteContentProvider } from '../context/SiteContentContext';

export const metadata = {
  title: 'ASHWeb — Websites, Mobile Apps & Custom IT Software',
  description: 'Simple, reliable IT services—business websites, mobile apps, custom CRM/ERP software, and ongoing tech support.',
};

export default function RootLayout({ children }) {
  return (
    <html lang="en">
      <body className="relative antialiased bg-white text-slate-900 min-h-screen selection:bg-blue-600 selection:text-white">
        <AmbientCanvas />
        <LanguageProvider>
          <SiteContentProvider>
            <AuthProvider>{children}</AuthProvider>
          </SiteContentProvider>
        </LanguageProvider>
      </body>
    </html>
  );
}
