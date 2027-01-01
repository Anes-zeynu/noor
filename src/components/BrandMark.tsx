import React from 'react';

export const BrandMark: React.FC<{ size?: number; className?: string }> = ({
  size = 28,
  className = '',
}) => (
  <svg
    width={size}
    height={size}
    viewBox="0 0 64 64"
    fill="none"
    xmlns="http://www.w3.org/2000/svg"
    className={className}
    aria-hidden="true"
  >
    <rect width="64" height="64" rx="14" fill="#064E3B" />
    <rect
      x="18"
      y="18"
      width="28"
      height="28"
      rx="2"
      stroke="#D4AF37"
      strokeWidth="2.2"
    />
    <rect
      x="18"
      y="18"
      width="28"
      height="28"
      rx="2"
      stroke="#D4AF37"
      strokeWidth="2.2"
      transform="rotate(45 32 32)"
    />
    <circle cx="32" cy="32" r="10.5" fill="#064E3B" />
    <path
      d="M35.5 23.8 A8.8 8.8 0 1 0 35.5 40.2 A7.1 7.1 0 1 1 35.5 23.8 Z"
      fill="#FAF9F4"
    />
  </svg>
);
