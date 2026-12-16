'use client';

import React from 'react';
import Header from './Header';
import Footer from './Footer';

export default function LandingLayout({ children }) {
  return (
    <div className="min-h-screen overflow-x-hidden bg-white text-slate-800 flex flex-col justify-between">
      <Header />
      <main className="flex-1">
        {children}
      </main>
      <Footer />
    </div>
  );
}
