import './globals.css';
import { AuthProvider } from '../context/AuthContext';
import { LanguageProvider } from '../context/LanguageContext';
import { SiteContentProvider } from '../context/SiteContentContext';

export const metadata = {
  title: 'ASHWeb - High-Converting Business Websites & CRM',
  description: 'Affordable, fast, and high-converting business websites with integrated LeadPro CRM.',
};

export default function RootLayout({ children }) {
  return (
    <html lang="en">
      <body className="antialiased bg-white text-slate-900 min-h-screen selection:bg-blue-600 selection:text-white">
        <LanguageProvider>
          <SiteContentProvider>
            <AuthProvider>{children}</AuthProvider>
          </SiteContentProvider>
        </LanguageProvider>
      </body>
    </html>
  );
}
