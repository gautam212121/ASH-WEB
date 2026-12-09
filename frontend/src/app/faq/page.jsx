'use client';

import React from 'react';
import LandingLayout from '@/components/landing/LandingLayout';
import FAQPage from '@/components/landing/pages/FAQPage';

export default function Page() {
  return (
    <LandingLayout>
      <FAQPage />
    </LandingLayout>
  );
}
