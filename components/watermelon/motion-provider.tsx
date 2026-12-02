'use client';

import React from 'react';
import { MotionConfig } from 'motion/react';

/**
 * Wraps the marketing experience so every Watermelon UI motion primitive
 * automatically honors the visitor's `prefers-reduced-motion` OS setting.
 */
export function WatermelonMotionProvider({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <MotionConfig
      reducedMotion="user"
      transition={{ duration: 0.28, ease: [0.22, 1, 0.36, 1] }}
    >
      {children}
    </MotionConfig>
  );
}
