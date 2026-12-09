'use client';

import React from 'react';
import LandingLayout from '@/components/landing/LandingLayout';
import HomePage from '@/components/landing/pages/HomePage';

export default function Page() {
  return (
    <LandingLayout>
      <HomePage />
    </LandingLayout>
  );
}
