import React from 'react';

export function TitleLockupSvg({ className = '' }: { className?: string }) {
  return (
    <svg
      viewBox="0 0 540 164"
      className={className}
      role="img"
      aria-label="Pip's Berry Hop"
    >
      {/* Cute little bunny ears & strawberry crest tucked right above the title */}
      <g transform="translate(270, 34)">
        {/* Left bunny ear */}
        <g transform="translate(-20, -4) rotate(-18)">
          <ellipse cx="0" cy="-10" rx="8" ry="18" fill="#F7E9D7" stroke="#4A3525" strokeWidth="3" />
          <ellipse cx="0" cy="-9" rx="4" ry="11" fill="#F7B6C2" />
        </g>
        {/* Right bunny ear */}
        <g transform="translate(20, -4) rotate(18)">
          <ellipse cx="0" cy="-10" rx="8" ry="18" fill="#F7E9D7" stroke="#4A3525" strokeWidth="3" />
          <ellipse cx="0" cy="-9" rx="4" ry="11" fill="#F7B6C2" />
        </g>
        {/* Center plump strawberry crest */}
        <path
          d="M0 15 C-15 6 -13 -12 0 -8 C13 -12 15 6 0 15 Z"
          fill="#E63946"
          stroke="#4A3525"
          strokeWidth="2.8"
          strokeLinejoin="round"
        />
        <circle cx="-4" cy="0" r="1.4" fill="#FDE68A" />
        <circle cx="4" cy="0" r="1.4" fill="#FDE68A" />
        <circle cx="0" cy="6" r="1.4" fill="#FDE68A" />
        <path
          d="M-8 -8 Q-2 -4 0 -10 Q2 -4 8 -8 Q3 -14 0 -11 Q-3 -14 -8 -8 Z"
          fill="#4D9B45"
          stroke="#4A3525"
          strokeWidth="2.2"
          strokeLinejoin="round"
        />
      </g>

      {/* Subtle warm chestnut drop-shadow layer for storybook legibility */}
      <text
        x="270"
        y="112"
        textAnchor="middle"
        fontFamily="'Fraunces', Georgia, serif"
        fontWeight="800"
        fontSize="68"
        letterSpacing="-1"
        fill="#4A3525"
        stroke="#4A3525"
        strokeWidth="13"
        strokeLinejoin="round"
        transform="translate(0, 5)"
      >
        Pip&apos;s Berry Hop
      </text>

      {/* Crisp dark outline */}
      <text
        x="270"
        y="112"
        textAnchor="middle"
        fontFamily="'Fraunces', Georgia, serif"
        fontWeight="800"
        fontSize="68"
        letterSpacing="-1"
        fill="#FFFDF5"
        stroke="#4A3525"
        strokeWidth="12"
        strokeLinejoin="round"
      >
        Pip&apos;s Berry Hop
      </text>

      {/* Main sunlit cream-gold fill */}
      <defs>
        <linearGradient id="titleWarmFill" x1="0" y1="0" x2="0" y2="1">
          <stop offset="0%" stopColor="#FFFDF7" />
          <stop offset="58%" stopColor="#FEF3C7" />
          <stop offset="100%" stopColor="#FCD34D" />
        </linearGradient>
      </defs>
      <text
        x="270"
        y="112"
        textAnchor="middle"
        fontFamily="'Fraunces', Georgia, serif"
        fontWeight="800"
        fontSize="68"
        letterSpacing="-1"
        fill="url(#titleWarmFill)"
      >
        Pip&apos;s Berry Hop
      </text>

      {/* Tiny golden stars flanking the title */}
      <g transform="translate(40, 88) rotate(-12)">
        <path
          d="M0 -11 L3 -3 L11 -3 L4.5 2 L7 10 L0 5 L-7 10 L-4.5 2 L-11 -3 L-3 -3 Z"
          fill="#FBBF24"
          stroke="#4A3525"
          strokeWidth="2.2"
          strokeLinejoin="round"
        />
      </g>
      <g transform="translate(500, 86) rotate(14)">
        <path
          d="M0 -11 L3 -3 L11 -3 L4.5 2 L7 10 L0 5 L-7 10 L-4.5 2 L-11 -3 L-3 -3 Z"
          fill="#FBBF24"
          stroke="#4A3525"
          strokeWidth="2.2"
          strokeLinejoin="round"
        />
      </g>
    </svg>
  );
}

export function HeartSvg({ filled, className = 'w-6 h-6' }: { filled: boolean; className?: string }) {
  return (
    <svg viewBox="0 0 28 26" className={className} aria-hidden="true">
      <path
        d="M14 23.5 C3.5 16.2 1.5 9.6 4.4 5.5 C6.8 2.1 11.4 2.4 14 6.2 C16.6 2.4 21.2 2.1 23.6 5.5 C26.5 9.6 24.5 16.2 14 23.5 Z"
        fill={filled ? '#E63946' : '#E7DCC8'}
        stroke="#4A3525"
        strokeWidth="2.3"
        strokeLinejoin="round"
      />
      {filled && (
        <ellipse
          cx="9.5"
          cy="8.5"
          rx="2.3"
          ry="3.6"
          transform="rotate(-24 9.5 8.5)"
          fill="rgba(255,255,255,0.45)"
        />
      )}
    </svg>
  );
}

export function StarSvg({ filled = true, className = 'w-6 h-6' }: { filled?: boolean; className?: string }) {
  return (
    <svg viewBox="0 0 28 28" className={className} aria-hidden="true">
      <path
        d="M14 2.5 L17.6 9.8 L25.6 10.9 L19.8 16.5 L21.2 24.5 L14 20.7 L6.8 24.5 L8.2 16.5 L2.4 10.9 L10.4 9.8 Z"
        fill={filled ? '#FBBF24' : '#E7DCC8'}
        stroke="#4A3525"
        strokeWidth="2.2"
        strokeLinejoin="round"
      />
      {filled && (
        <path
          d="M14 6.5 L15.8 10.7 L20.2 11.3 L17 14.3 L17.8 18.6 L14 16.5 L10.2 18.6 L11 14.3 L7.8 11.3 L12.2 10.7 Z"
          fill="#FEF3C7"
        />
      )}
    </svg>
  );
}

export function BerrySvg({ className = 'w-5 h-5' }: { className?: string }) {
  return (
    <svg viewBox="0 0 28 28" className={className} aria-hidden="true">
      <path
        d="M14 25 C4 18 5 6 14 9 C23 6 24 18 14 25 Z"
        fill="#E63946"
        stroke="#4A3525"
        strokeWidth="2.2"
        strokeLinejoin="round"
      />
      <circle cx="10.5" cy="14" r="1.2" fill="#FDE68A" />
      <circle cx="17.5" cy="14" r="1.2" fill="#FDE68A" />
      <circle cx="14" cy="18.5" r="1.2" fill="#FDE68A" />
      <path
        d="M7 9 Q12 12 14 7 Q16 12 21 9 Q16.5 4.5 14 6.5 Q11.5 4.5 7 9 Z"
        fill="#4D9B45"
        stroke="#4A3525"
        strokeWidth="1.9"
        strokeLinejoin="round"
      />
    </svg>
  );
}

export function PineconeSvg({ className = 'w-5 h-5' }: { className?: string }) {
  return (
    <svg viewBox="0 0 28 28" className={className} aria-hidden="true">
      <path
        d="M14 2 L17 6.5 L22.5 5.5 L21.5 11 L26 14 L21.5 17 L22.5 22.5 L17 21.5 L14 26 L11 21.5 L5.5 22.5 L6.5 17 L2 14 L6.5 11 L5.5 5.5 L11 6.5 Z"
        fill="#6F472B"
        stroke="#362115"
        strokeWidth="2"
        strokeLinejoin="round"
      />
      <circle cx="11" cy="13.5" r="2" fill="#FFFDF5" />
      <circle cx="17" cy="13.5" r="2" fill="#FFFDF5" />
      <circle cx="11.2" cy="13.7" r="1" fill="#2B1810" />
      <circle cx="16.8" cy="13.7" r="1" fill="#2B1810" />
    </svg>
  );
}
