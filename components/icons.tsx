import type { ServiceIcon, SocialPlatform } from "@/lib/content/sections";

type IconProps = { className?: string; size?: number; strokeWidth?: number };

function Svg({
  size = 17,
  strokeWidth = 1.8,
  className,
  children,
  ...rest
}: IconProps & { children: React.ReactNode } & React.SVGProps<SVGSVGElement>) {
  return (
    <svg
      width={size}
      height={size}
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth={strokeWidth}
      aria-hidden="true"
      className={className}
      {...rest}
    >
      {children}
    </svg>
  );
}

export function ArrowRight({ className, size = 16 }: IconProps) {
  return (
    <svg width={size} height={size} viewBox="0 0 16 16" fill="none" aria-hidden="true" className={className}>
      <path d="M2 8h12M9 3l5 5-5 5" stroke="currentColor" strokeWidth="1.6" />
    </svg>
  );
}

export const PhoneIcon = (p: IconProps) => (
  <Svg {...p}>
    <path
      d="M5 3h3.5l1.8 4.5-2.3 1.6a11 11 0 0 0 6 6l1.6-2.3 4.4 1.8V18a3 3 0 0 1-3 3A16 16 0 0 1 2 6a3 3 0 0 1 3-3z"
      strokeLinejoin="round"
    />
  </Svg>
);

export const MailIcon = (p: IconProps) => (
  <Svg {...p}>
    <rect x="3" y="5" width="18" height="14" rx="1.5" />
    <path d="M3.5 6l8.5 7 8.5-7" />
  </Svg>
);

export const PinIcon = (p: IconProps) => (
  <Svg {...p}>
    <path d="M12 21s-7-6.2-7-11.5a7 7 0 0 1 14 0C19 14.8 12 21 12 21z" />
    <circle cx="12" cy="9.5" r="2.5" />
  </Svg>
);

export const ClockIcon = (p: IconProps) => (
  <Svg {...p} strokeLinecap="round">
    <circle cx="12" cy="12" r="9" />
    <path d="M12 7v5l3.2 2" />
  </Svg>
);

export const ShieldIcon = (p: IconProps) => (
  <Svg {...p} strokeLinecap="round" strokeLinejoin="round">
    <path d="M12 3l7.5 3v5.5c0 4.6-3.2 8.2-7.5 9.5-4.3-1.3-7.5-4.9-7.5-9.5V6z" />
    <path d="M8.8 12l2.2 2.2 4.3-4.4" />
  </Svg>
);

export const WhatsAppIcon = (p: IconProps) => (
  <Svg size={22} {...p} strokeLinejoin="round">
    <path d="M4 20l1.3-4A8.5 8.5 0 1 1 8.4 19z" />
    <path d="M9 9.5c.3 2.2 2.3 4.3 4.6 4.8l1.2-1.2 1.7.8" strokeLinecap="round" />
  </Svg>
);

const socialPaths: Record<SocialPlatform, React.ReactNode> = {
  instagram: (
    <>
      <rect x="3" y="3" width="18" height="18" rx="5" />
      <circle cx="12" cy="12" r="4" />
      <circle cx="17.3" cy="6.7" r="0.4" fill="currentColor" />
    </>
  ),
  facebook: (
    <path d="M17 2.5h-2.8A4.7 4.7 0 0 0 9.5 7.2V10H6.8v3.8h2.7v7.7h3.8v-7.7h2.9l.8-3.8h-3.7V7.6a1 1 0 0 1 1-1H17z" />
  ),
  linkedin: (
    <>
      <rect x="3" y="3" width="18" height="18" rx="3" />
      <path d="M7.8 10.5V17M7.8 7.3v.2M11.6 17v-6.5M11.6 13.4c0-1.8 1-2.9 2.5-2.9s2.4 1 2.4 2.9V17" />
    </>
  ),
  x: (
    <>
      <path d="M4 3.5h4.6l11.4 17H15.4z" />
      <path d="M19.5 3.5l-6.6 7.4M4.5 20.5l6.6-7.4" />
    </>
  ),
  tiktok: (
    <>
      <path d="M13.5 3v11.8a3.6 3.6 0 1 1-3.6-3.6" />
      <path d="M13.5 3c.5 2.7 2.3 4.4 5.2 4.6" />
    </>
  ),
  youtube: (
    <>
      <rect x="2.5" y="5.5" width="19" height="13" rx="4" />
      <path d="M10.2 9.3v5.4l4.6-2.7z" />
    </>
  ),
  whatsapp: (
    <>
      <path d="M4 20l1.3-4A8.5 8.5 0 1 1 8.4 19z" />
      <path d="M9 9.5c.3 2.2 2.3 4.3 4.6 4.8l1.2-1.2 1.7.8" />
    </>
  ),
};

export function SocialGlyph({ icon, ...p }: IconProps & { icon: SocialPlatform }) {
  return (
    <Svg {...p} strokeLinecap="round" strokeLinejoin="round">
      {socialPaths[icon]}
    </Svg>
  );
}

export function CheckBadge() {
  return (
    <svg width="22" height="22" viewBox="0 0 24 24" fill="none" aria-hidden="true">
      <circle cx="12" cy="12" r="10.5" className="fill-navy" />
      <path d="M7.5 12.3l3 3 6-6.3" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" className="stroke-gold-light" />
    </svg>
  );
}

const servicePaths: Record<ServiceIcon, React.ReactNode> = {
  gavel: (
    <>
      <rect x="10.2" y="1.8" width="5.6" height="10" rx="1" transform="rotate(45 13 6.8)" />
      <path d="M10.6 10.4L3.5 17.5" />
      <path d="M12 21h9" />
      <path d="M14 18.5h5" />
    </>
  ),
  document: (
    <>
      <path d="M7 2.5h7l4.5 4.5v14.5H7z" />
      <path d="M14 2.5V7h4.5" />
      <path d="M10 11.5h5.5M10 15h5.5M10 18.5h3" />
    </>
  ),
  briefcase: (
    <>
      <rect x="3" y="7" width="18" height="13" rx="1.5" />
      <path d="M9 7V4.5h6V7" />
      <path d="M3 12.5h18" />
      <path d="M11 12.5v2h2v-2" />
    </>
  ),
  people: (
    <>
      <circle cx="9" cy="8" r="3" />
      <path d="M3.5 19.5c.5-3.3 2.7-5.2 5.5-5.2s5 1.9 5.5 5.2" />
      <circle cx="16.8" cy="9" r="2.4" />
      <path d="M16 14.3c2.5-.1 4.3 1.5 4.7 4.4" />
    </>
  ),
  pillars: (
    <>
      <path d="M3 9l9-5 9 5z" />
      <path d="M5.5 9.5v8M9.8 9.5v8M14.2 9.5v8M18.5 9.5v8" />
      <path d="M3 20.5h18" />
    </>
  ),
  building: (
    <>
      <rect x="5" y="3" width="14" height="18" rx="1" />
      <path d="M9 7h2M13 7h2M9 11h2M13 11h2M9 15h2M13 15h2" />
      <path d="M11 21v-2.5h2V21" />
    </>
  ),
};

export function ServiceGlyph({ icon, size = 28, strokeWidth = 1.6, className }: IconProps & { icon: ServiceIcon }) {
  return (
    <Svg size={size} strokeWidth={strokeWidth} className={className} strokeLinecap="round" strokeLinejoin="round">
      {servicePaths[icon]}
    </Svg>
  );
}
