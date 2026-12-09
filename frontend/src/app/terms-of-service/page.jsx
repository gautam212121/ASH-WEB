'use client';

import React from 'react';
import LandingLayout from '@/components/landing/LandingLayout';
import TermsPage from '@/components/landing/pages/TermsPage';

export default function Page() {
  return (
    <LandingLayout>
      <TermsPage />
    </LandingLayout>
  );
}
