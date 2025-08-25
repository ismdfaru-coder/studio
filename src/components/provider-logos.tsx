import React from 'react';

const LogoWrapper: React.FC<React.SVGProps<SVGSVGElement> & { children: React.ReactNode }> = ({ children, ...props }) => (
  <svg
    xmlns="http://www.w3.org/2000/svg"
    viewBox="0 0 100 100"
    fill="currentColor"
    {...props}
  >
    {children}
  </svg>
);

export const ExpediaLogo: React.FC<{ className?: string }> = (props) => (
  <LogoWrapper {...props}>
    <circle cx="50" cy="50" r="45" fill="#00355F" />
    <path d="M30 50 L70 50 L50 25 Z" fill="#FFD700" />
    <path d="M50 75 L30 50 L70 50 Z" fill="#FFFFFF" />
  </LogoWrapper>
);

export const KayakLogo: React.FC<{ className?: string }> = (props) => (
  <LogoWrapper {...props}>
    <rect width="100" height="100" fill="#FF6905" rx="10"/>
    <path d="M20 20 H 80 V 35 H 20 Z" fill="white" />
    <path d="M20 42.5 H 80 V 57.5 H 20 Z" fill="white" />
    <path d="M20 65 H 80 V 80 H 20 Z" fill="white" />
  </LogoWrapper>
);

export const SkyscannerLogo: React.FC<{ className?: string }> = (props) => (
  <LogoWrapper {...props}>
    <rect width="100" height="100" fill="#00B2D6" rx="10"/>
    <path d="M50 15 C 25 25, 25 75, 50 85 S 75 75, 75 25 Z" fill="white" />
  </LogoWrapper>
);

export const GoogleFlightsLogo: React.FC<{ className?: string }> = (props) => (
  <LogoWrapper {...props}>
    <path d="M50,10 A40,40 0 1,0 50,90 A40,40 0 1,0 50,10" fill="#4285F4"/>
    <path d="M75 50 L25 75 V 25 Z" fill="white"/>
  </LogoWrapper>
);

export const BookingComLogo: React.FC<{ className?: string }> = (props) => (
  <LogoWrapper {...props}>
    <rect width="100" height="100" fill="#003580" rx="10"/>
    <circle cx="50" cy="50" r="15" fill="#FFFFFF" />
  </LogoWrapper>
);

export const BritishAirwaysLogo: React.FC<{ className?: string }> = (props) => (
  <LogoWrapper {...props}>
    <rect width="100" height="100" fill="#003366" rx="10"/>
    <path d="M20 50 L80 50 M 50 20 L50 80" stroke="#CC0000" strokeWidth="10" />
    <path d="M20 20 L80 80 M 20 80 L80 20" stroke="#FFFFFF" strokeWidth="5" />
  </LogoWrapper>
);

export const EmiratesLogo: React.FC<{ className?: string }> = (props) => (
  <LogoWrapper {...props}>
    <rect width="100" height="100" fill="#D81921" rx="10"/>
    <text x="50" y="65" fontSize="40" fill="white" textAnchor="middle" fontFamily="Arial, sans-serif" fontWeight="bold">E</text>
  </LogoWrapper>
);

export const QatarAirwaysLogo: React.FC<{ className?: string }> = (props) => (
  <LogoWrapper {...props}>
    <rect width="100" height="100" fill="#5C0632" rx="10"/>
    <circle cx="50" cy="50" r="30" fill="none" stroke="white" strokeWidth="5"/>
  </LogoWrapper>
);

export const LufthansaLogo: React.FC<{ className?: string }> = (props) => (
  <LogoWrapper {...props}>
    <rect width="100" height="100" fill="#FFC72C" rx="10"/>
    <path d="M50 15 L65 50 L50 40 L35 50 Z" fill="#05164D" />
  </LogoWrapper>
);

export const AirFranceLogo: React.FC<{ className?: string }> = (props) => (
  <LogoWrapper {...props}>
    <rect width="25" height="100" fill="#002654" />
    <rect x="25" width="50" height="100" fill="#FFFFFF" />
    <rect x="75" width="25" height="100" fill="#ED2939" />
  </LogoWrapper>
);
