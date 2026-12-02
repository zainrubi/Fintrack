import React from 'react';

export interface MarketingContainerProps {
  children: React.ReactNode;
  className?: string;
  size?: 'default' | 'narrow';
}

export function MarketingContainer({
  children,
  className = '',
  size = 'default',
}: MarketingContainerProps) {
  const maxWidth = size === 'narrow' ? 'max-w-4xl' : 'max-w-7xl';

  return (
    <div className={`${maxWidth} mx-auto px-4 sm:px-6 lg:px-8 ${className}`}>
      {children}
    </div>
  );
}
