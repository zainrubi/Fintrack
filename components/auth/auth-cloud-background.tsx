'use client';

import React from 'react';
import { CloudShader } from '@/components/ui/cloud-shader';

/**
 * Shared full-viewport animated Cloud Shader background for authentication pages
 * (`/login` and `/register`). Memoized so parent form state updates never
 * re-render or restart the WebGL shader instance.
 */
export const AuthCloudBackground = React.memo(function AuthCloudBackground() {
  return (
    <div
      aria-hidden="true"
      className="pointer-events-none fixed inset-0 z-0 overflow-hidden bg-[#F0FDF4]"
    >
      <CloudShader
        speed={0.45}
        count={4}
        cloudColor="#FFFFFF"
        skyTopColor="#D1FAE5"
        skyBottomColor="#F0FDF4"
        className="h-full w-full min-h-screen"
      />
    </div>
  );
});
