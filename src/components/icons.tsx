import type { SVGProps } from "react";

type P = SVGProps<SVGSVGElement> & { size?: number };

const base = (size?: number) => ({
  width: size ?? 20,
  height: size ?? 20,
  viewBox: "0 0 24 24",
  fill: "none",
  stroke: "currentColor",
  strokeWidth: 1.8,
  strokeLinecap: "round" as const,
  strokeLinejoin: "round" as const,
});

export const IconCart = ({ size, ...p }: P) => (
  <svg {...base(size)} {...p}>
    <path d="M3 4h2.2l1.6 11.2a1.6 1.6 0 0 0 1.6 1.3h8.6a1.6 1.6 0 0 0 1.6-1.3L20.3 8H6" />
    <circle cx="9.4" cy="20" r="1.4" fill="currentColor" stroke="none" />
    <circle cx="16.8" cy="20" r="1.4" fill="currentColor" stroke="none" />
  </svg>
);

export const IconBasket = ({ size, ...p }: P) => (
  <svg {...base(size)} {...p}>
    <path d="M4 10h16l-1.4 9.2a1.6 1.6 0 0 1-1.6 1.3H7a1.6 1.6 0 0 1-1.6-1.3Z" />
    <path d="M8 10l3-6.5M16 10l-3-6.5M9.5 13.5v3.5M14.5 13.5v3.5" />
  </svg>
);

export const IconArrow = ({ size, ...p }: P) => (
  <svg {...base(size)} {...p}>
    <path d="M4 12h15M13 6l6 6-6 6" />
  </svg>
);

export const IconPlus = ({ size, ...p }: P) => (
  <svg {...base(size)} {...p}>
    <path d="M12 5v14M5 12h14" />
  </svg>
);

export const IconMinus = ({ size, ...p }: P) => (
  <svg {...base(size)} {...p}>
    <path d="M5 12h14" />
  </svg>
);

export const IconX = ({ size, ...p }: P) => (
  <svg {...base(size)} {...p}>
    <path d="M6 6l12 12M18 6L6 18" />
  </svg>
);

export const IconCheck = ({ size, ...p }: P) => (
  <svg {...base(size)} {...p}>
    <path d="M4.5 12.5l5 5 10-11" />
  </svg>
);

export const IconTruck = ({ size, ...p }: P) => (
  <svg {...base(size)} {...p}>
    <path d="M2.5 6h11v10h-11zM13.5 9h4.2l3 3.4V16h-2.6" />
    <circle cx="7" cy="17.5" r="1.8" />
    <circle cx="16.5" cy="17.5" r="1.8" />
    <path d="M8.8 16h5.9" />
  </svg>
);

export const IconCash = ({ size, ...p }: P) => (
  <svg {...base(size)} {...p}>
    <rect x="2.5" y="6.5" width="19" height="11" rx="1.5" />
    <circle cx="12" cy="12" r="2.6" />
    <path d="M5.5 9.5h.01M18.5 14.5h.01" />
  </svg>
);

export const IconBox = ({ size, ...p }: P) => (
  <svg {...base(size)} {...p}>
    <path d="M3.5 7.5L12 3.5l8.5 4v9l-8.5 4-8.5-4Z" />
    <path d="M3.5 7.5L12 11.5l8.5-4M12 11.5v9" />
  </svg>
);

export const IconUser = ({ size, ...p }: P) => (
  <svg {...base(size)} {...p}>
    <circle cx="12" cy="8" r="3.6" />
    <path d="M4.5 20c1.3-3.2 4.1-4.8 7.5-4.8s6.2 1.6 7.5 4.8" />
  </svg>
);

export const IconShield = ({ size, ...p }: P) => (
  <svg {...base(size)} {...p}>
    <path d="M12 3.5l7 2.6v5.4c0 4.6-3 7.6-7 9-4-1.4-7-4.4-7-9V6.1Z" />
    <path d="M9 11.8l2.1 2.2 4-4.4" />
  </svg>
);

export const IconOut = ({ size, ...p }: P) => (
  <svg {...base(size)} {...p}>
    <path d="M14 4H6.5A1.5 1.5 0 0 0 5 5.5v13A1.5 1.5 0 0 0 6.5 20H14M10 12h10M16.5 8.5L20 12l-3.5 3.5" />
  </svg>
);

export const IconChevron = ({ size, ...p }: P) => (
  <svg {...base(size)} {...p}>
    <path d="M6 9.5l6 6 6-6" />
  </svg>
);

export const IconAlert = ({ size, ...p }: P) => (
  <svg {...base(size)} {...p}>
    <path d="M12 4L2.8 19.5h18.4Z" />
    <path d="M12 10v4.2M12 16.8h.01" />
  </svg>
);

export const IconReceipt = ({ size, ...p }: P) => (
  <svg {...base(size)} {...p}>
    <path d="M6 3.5h12V20l-2.4-1.6-2.4 1.6-1.2-.8-1.2.8-2.4-1.6L6 20Z" />
    <path d="M9 8h6M9 11.5h6M9 15h3.5" />
  </svg>
);

export const IconPhone = ({ size, ...p }: P) => (
  <svg {...base(size)} {...p}>
    <path d="M5.5 4h3l1.5 4-2 1.5a12.5 12.5 0 0 0 6.5 6.5L16 14l4 1.5v3a1.8 1.8 0 0 1-2 1.8C10.8 19.6 4.4 13.2 3.7 6a1.8 1.8 0 0 1 1.8-2Z" />
  </svg>
);

export const IconPin = ({ size, ...p }: P) => (
  <svg {...base(size)} {...p}>
    <path d="M12 21s6.5-5.8 6.5-10.5a6.5 6.5 0 1 0-13 0C5.5 15.2 12 21 12 21Z" />
    <circle cx="12" cy="10.5" r="2.3" />
  </svg>
);

export const IconSpark = ({ size, ...p }: P) => (
  <svg {...base(size)} {...p}>
    <path d="M12 3v4.5M12 16.5V21M3 12h4.5M16.5 12H21M6 6l2.6 2.6M15.4 15.4L18 18M18 6l-2.6 2.6M8.6 15.4L6 18" />
  </svg>
);

export const IconClock = ({ size, ...p }: P) => (
  <svg {...base(size)} {...p}>
    <circle cx="12" cy="12" r="8.5" />
    <path d="M12 7.5V12l3 2" />
  </svg>
);

export const Logo = ({ size = 30, ...p }: P) => (
  <svg width={size} height={size} viewBox="0 0 32 32" fill="none" {...p}>
    <rect width="32" height="32" rx="7" fill="var(--color-spruce)" />
    <path
      d="M16 5.5l8.5 21h-4.3l-1.8-4.9h-4.8L11.8 26.5H7.5L16 5.5Zm-1.1 12.5h4.2L17 12.2l-2.1 5.8Z"
      fill="var(--color-paper)"
    />
    <circle cx="25.5" cy="6.5" r="2.4" fill="var(--color-brass)" />
  </svg>
);
