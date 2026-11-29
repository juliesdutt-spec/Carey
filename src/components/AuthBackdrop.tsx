/**
 * Art-directed decorative background layer for the authentication experience.
 * Translates Carey's brand motifs (protective gable roof, warm sun halo,
 * radiating Haldi sparks, cradling Tulsi arc, and cross-city connection lines)
 * using purely solid-fill and hairline vector geometry mapped to Haldi & Neel tokens.
 */
export function AuthBackdrop() {
  return (
    <div
      aria-hidden="true"
      className="pointer-events-none select-none absolute inset-0 overflow-hidden z-0"
    >
      {/* Desktop Two-Column Composition (lg:grid-cols-12 at >= 1024px) */}
      <svg
        className="hidden lg:block w-full h-full"
        viewBox="0 0 1440 900"
        preserveAspectRatio="xMidYMid slice"
        fill="none"
        xmlns="http://www.w3.org/2000/svg"
      >
        {/* 1. Upper-left protective gable canopy curve (bleeding past viewport edge) */}
        <path
          d="M -160 565 C -70 295, 130 75, 420 -55 L 860 -55 C 675 185, 520 398, 140 542 C -10 595, -100 605, -160 565 Z"
          fill="var(--color-haldi-soft)"
          fillOpacity="0.62"
        />

        {/* 2. Upper-right Neel roof-eave sweep framing the authentication card */}
        <path
          d="M 865 -60 L 1540 -60 L 1540 565 C 1390 545, 1225 470, 1085 335 C 960 215, 895 75, 865 -60 Z"
          fill="var(--color-neel-soft)"
          fillOpacity="0.68"
        />

        {/* 3. Balanced lower-right soft Neel corner sweep */}
        <path
          d="M 1540 600 L 1540 960 L 950 960 C 1070 805, 1275 675, 1540 600 Z"
          fill="var(--color-neel-soft)"
          fillOpacity="0.46"
        />

        {/* 4. Sweeping bottom-left Tulsi cradling curve (echoing logo's protective hand) */}
        <path
          d="M -160 665 C 45 755, 290 745, 515 685 C 660 645, 795 700, 880 960 L -160 960 Z"
          fill="var(--color-tulsi-soft)"
          fillOpacity="0.72"
        />

        {/* 5. Restrained oversized sun halo framing the left headline column */}
        <circle
          cx="395"
          cy="292"
          r="192"
          fill="var(--color-card)"
          fillOpacity="0.66"
        />
        <circle
          cx="395"
          cy="292"
          r="212"
          stroke="var(--color-line)"
          strokeWidth="1.25"
          strokeOpacity="0.9"
        />
        <path
          d="M 235 194 A 184 184 0 0 1 555 194"
          stroke="var(--color-haldi)"
          strokeWidth="2.5"
          strokeLinecap="round"
          strokeOpacity="0.48"
        />

        {/* 6. Carey signature three restrained Haldi roof-peak sparks (positioned cleanly below header) */}
        <line
          x1="466"
          y1="108"
          x2="475"
          y2="82"
          stroke="var(--color-haldi)"
          strokeWidth="3.5"
          strokeLinecap="round"
          strokeOpacity="0.65"
        />
        <line
          x1="490"
          y1="119"
          x2="511"
          y2="100"
          stroke="var(--color-haldi)"
          strokeWidth="3.5"
          strokeLinecap="round"
          strokeOpacity="0.65"
        />
        <line
          x1="502"
          y1="142"
          x2="529"
          y2="136"
          stroke="var(--color-haldi)"
          strokeWidth="3.5"
          strokeLinecap="round"
          strokeOpacity="0.65"
        />

        {/* 7. Architectural gable roof line-art echoing the Carey house mark */}
        <path
          d="M 96 296 L 402 82 L 708 296"
          stroke="var(--color-neel)"
          strokeWidth="1.25"
          strokeLinecap="round"
          strokeLinejoin="round"
          strokeOpacity="0.14"
        />
        {/* Subtle right-side gable roofline framing the form corner */}
        <path
          d="M 960 132 L 1235 -10 L 1510 176"
          stroke="var(--color-neel)"
          strokeWidth="1.25"
          strokeLinecap="round"
          strokeLinejoin="round"
          strokeOpacity="0.15"
        />

        {/* 8. Sweeping Tulsi parallel hairline accent along the bottom cradle */}
        <path
          d="M -140 640 C 65 732, 315 724, 535 660 C 685 616, 825 668, 922 930"
          stroke="var(--color-tulsi)"
          strokeWidth="1.25"
          strokeOpacity="0.22"
        />

        {/* 9. Cross-city family connection orbits bridging left brand & right card */}
        <path
          d="M 160 555 C 420 628, 745 562, 1085 342"
          stroke="var(--color-line)"
          strokeWidth="1.25"
          strokeDasharray="6 7"
          strokeOpacity="0.85"
        />
        <path
          d="M 548 212 C 718 164, 892 184, 1062 262"
          stroke="var(--color-neel)"
          strokeWidth="1.15"
          strokeDasharray="4 6"
          strokeOpacity="0.15"
        />

        {/* Restrained focal nodes on the connection arcs */}
        <circle cx="548" cy="212" r="4" fill="var(--color-haldi)" fillOpacity="0.72" />
        <circle cx="716" cy="186" r="3" fill="var(--color-neel)" fillOpacity="0.24" />
        <circle cx="742" cy="548" r="3.5" fill="var(--color-tulsi)" fillOpacity="0.3" />
      </svg>

      {/* Single-Column Mobile & Tablet Composition (< 1024px: 320px–768px) */}
      <svg
        className="block lg:hidden w-full h-full"
        viewBox="0 0 768 1024"
        preserveAspectRatio="xMidYMin slice"
        fill="none"
        xmlns="http://www.w3.org/2000/svg"
      >
        {/* Subtle upper-right Neel arch behind form shoulder */}
        <path
          d="M 435 -24 L 800 -24 L 800 320 C 650 295, 515 205, 435 -24 Z"
          fill="var(--color-neel-soft)"
          fillOpacity="0.58"
        />
        {/* Warm Haldi canopy framing the compact mobile/tablet intro without edge clipping */}
        <circle
          cx="82"
          cy="118"
          r="196"
          fill="var(--color-haldi-soft)"
          fillOpacity="0.48"
        />
        <path
          d="M -20 226 C 195 162, 535 168, 790 250"
          stroke="var(--color-line)"
          strokeWidth="1.25"
          strokeOpacity="0.85"
        />
        {/* Balanced subtle mid-right arc framing stacked coordination card on tablet */}
        <path
          d="M 520 790 C 630 745, 725 755, 800 795 L 800 1050 L 420 1050 Z"
          fill="var(--color-neel-soft)"
          fillOpacity="0.38"
        />
        {/* Calm lower-left Tulsi cradling curve anchoring the bottom */}
        <path
          d="M -24 855 C 180 915, 395 905, 610 835 L 790 925 L 790 1050 L -24 1050 Z"
          fill="var(--color-tulsi-soft)"
          fillOpacity="0.58"
        />
      </svg>
    </div>
  );
}
