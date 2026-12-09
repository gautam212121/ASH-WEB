'use client';

import React from 'react';
import LandingLayout from '@/components/landing/LandingLayout';
import ContactPage from '@/components/landing/pages/ContactPage';

export default function Page() {
  return (
    <LandingLayout>
      <ContactPage />
    </LandingLayout>
  );
}
