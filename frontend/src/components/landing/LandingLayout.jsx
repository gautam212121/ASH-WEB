'use client';

import React from 'react';
import Header from './Header';
import Footer from './Footer';
import WhatsAppFloat from './WhatsAppFloat';
import { SiteContentProvider } from '../../context/SiteContentContext';

export default function LandingLayout({ children }) {
  return (
    <SiteContentProvider>
      <div className="min-h-screen overflow-x-hidden bg-white text-slate-800 flex flex-col justify-between">
      <Header />
      <main className="flex-1">
        {children}
      </main>
      <Footer />
      <WhatsAppFloat />
      </div>
    </SiteContentProvider>
  );
}
