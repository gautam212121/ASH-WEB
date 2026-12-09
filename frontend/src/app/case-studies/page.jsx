'use client';

import React from 'react';
import LandingLayout from '@/components/landing/LandingLayout';
import PortfolioPage from '@/components/landing/pages/PortfolioPage';

export default function Page() {
  return (
    <LandingLayout>
      <PortfolioPage />
    </LandingLayout>
  );
}
