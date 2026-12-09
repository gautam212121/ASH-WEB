'use client';

import React from 'react';
import LandingLayout from '@/components/landing/LandingLayout';
import ServicesPage from '@/components/landing/pages/ServicesPage';

export default function Page() {
  return (
    <LandingLayout>
      <ServicesPage />
    </LandingLayout>
  );
}
