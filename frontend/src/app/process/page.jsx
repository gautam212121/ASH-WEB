'use client';

import React from 'react';
import LandingLayout from '@/components/landing/LandingLayout';
import ProcessPage from '@/components/landing/pages/ProcessPage';

export default function Page() {
  return (
    <LandingLayout>
      <ProcessPage />
    </LandingLayout>
  );
}
