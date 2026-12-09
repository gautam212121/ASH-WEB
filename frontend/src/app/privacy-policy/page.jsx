'use client';

import React from 'react';
import LandingLayout from '@/components/landing/LandingLayout';
import PrivacyPolicyPage from '@/components/landing/pages/PrivacyPolicyPage';

export default function Page() {
  return (
    <LandingLayout>
      <PrivacyPolicyPage />
    </LandingLayout>
  );
}
