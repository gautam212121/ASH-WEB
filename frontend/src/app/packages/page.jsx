'use client';

import React from 'react';
import LandingLayout from '@/components/landing/LandingLayout';
import PricingPage from '@/components/landing/pages/PricingPage';

export default function Page() {
  return (
    <LandingLayout>
      <PricingPage />
    </LandingLayout>
  );
}
