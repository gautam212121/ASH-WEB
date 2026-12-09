'use client';

import React from 'react';
import LandingLayout from '@/components/landing/LandingLayout';
import RefundPolicyPage from '@/components/landing/pages/RefundPolicyPage';

export default function Page() {
  return (
    <LandingLayout>
      <RefundPolicyPage />
    </LandingLayout>
  );
}
