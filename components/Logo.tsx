import { useId } from "react";

export function Mark({ size = 40, mono = false }: { size?: number; mono?: boolean }) {
  const id = useId().replace(/:/g, "");
  return (
    <svg width={size} height={size} viewBox="0 0 120 120" fill="none" aria-hidden="true">
      <defs>
        <linearGradient id={`p${id}`} x1="22" y1="30" x2="100" y2="106" gradientUnits="userSpaceOnUse">
          <stop offset="0" stopColor="#FF7A45" /><stop offset=".5" stopColor="#EE2B2E" /><stop offset="1" stopColor="#A3102C" />
        </linearGradient>
        <linearGradient id={`f${id}`} x1="38" y1="6" x2="60" y2="30" gradientUnits="userSpaceOnUse">
          <stop offset="0" stopColor="#DFFF6A" /><stop offset="1" stopColor="#3FB86A" />
        </linearGradient>
      </defs>
      <path d="M60 37C50 28 29 26 20 46C11 67 24 98 43 104C51 107 55 102 60 102C65 102 69 107 77 104C96 98 109 67 100 46C91 26 70 28 60 37Z" fill={mono ? "currentColor" : `url(#p${id})`} />
      {!mono && <path d="M27 52C30 42 38 37 46 37" stroke="#fff" strokeOpacity=".35" strokeWidth="4" strokeLinecap="round" />}
      <path d="M60 38V24L69 15" stroke={mono ? "currentColor" : "#F4EFE6"} strokeWidth="3.6" strokeLinecap="round" strokeLinejoin="round" />
      <circle cx="71" cy="12.8" r="3.8" fill={mono ? "currentColor" : "#F4EFE6"} />
      <path d="M59.5 29C45 30 36 20 39.5 8C52.5 6.5 61.5 16 59.5 29Z" fill={mono ? "currentColor" : `url(#f${id})`} />
      <g fill={mono ? "var(--mark-inner, #F5F1EA)" : "#F4EFE6"}>
        <rect x="46" y="54" width="29" height="6" rx="3" /><rect x="46" y="67.5" width="17" height="6" rx="3" />
        <circle cx="70" cy="70.5" r="3.6" /><rect x="46" y="81" width="29" height="6" rx="3" /><rect x="46" y="54" width="6" height="33" rx="3" />
      </g>
    </svg>
  );
}

export function Logo({ size = 36, sub = false }: { size?: number; sub?: boolean }) {
  return (
    <span style={{ display: "inline-flex", alignItems: "center", gap: 10 }}>
      <Mark size={size} />
      <span style={{ display: "grid", lineHeight: 1 }}>
        <span className="serif" style={{ fontSize: size * 0.72, fontWeight: 400, letterSpacing: "-0.03em" }}>
          L&rsquo;Eden
        </span>
        {sub && (
          <span style={{ fontSize: 9, fontWeight: 600, letterSpacing: ".16em", textTransform: "uppercase", color: "var(--gris)", marginTop: 4 }}>
            jardin de la technologie
          </span>
        )}
      </span>
    </span>
  );
}
