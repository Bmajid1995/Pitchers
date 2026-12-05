import React from 'react';

export interface ArtworkPreset {
  id: string;
  name: string;
  description: string;
  tag: string;
}

export const ARTWORK_PRESETS: ArtworkPreset[] = [
  {
    id: 'signature',
    name: 'Signature Pitchers',
    description: 'Iconic angled obsidian block, intersecting circle arc, and Swiss typography watermark',
    tag: 'Signature',
  },
  {
    id: 'bauhaus',
    name: 'Bauhaus Minimal',
    description: 'Concentric geometric arcs, architectural hatch lines, cream disc & coordinate stamp',
    tag: 'Classic',
  },
  {
    id: 'topography',
    name: 'Topographic Contours',
    description: 'Smooth organic elevation curves with subtle drafting elevation markers',
    tag: 'Organic',
  },
  {
    id: 'blueprint',
    name: 'Architectural Grid',
    description: 'Precision isometric drafting matrix, dimension lines & wireframe cubes',
    tag: 'Technical',
  },
  {
    id: 'horizon',
    name: 'Zen Horizon & Waves',
    description: 'Concentric semi-circle sun arcs, flowing datum waves & serenity lines',
    tag: 'Minimal',
  },
];

interface ProfileCoverArtworkProps {
  artworkId?: string;
  color?: string;
  className?: string;
}

export const ProfileCoverArtwork: React.FC<ProfileCoverArtworkProps> = ({
  artworkId = 'signature',
  color = '#FFC928',
  className = '',
}) => {
  const activeId = (!artworkId || artworkId === 'modernist') ? 'signature' : artworkId;

  return (
    <div 
      className={`absolute inset-0 w-full h-full overflow-hidden select-none pointer-events-none ${className}`}
      style={{ backgroundColor: color }}
    >
      {/* 1. Signature Pitchers (Screenshot_16.png) */}
      {activeId === 'signature' && (
        <svg
          className="w-full h-full object-cover"
          viewBox="0 0 1000 240"
          preserveAspectRatio="xMidYMid slice"
          xmlns="http://www.w3.org/2000/svg"
        >
          {/* Angled Charcoal Block on Right */}
          <polygon points="620,0 1000,0 1000,240 540,240" fill="#111216" />

          {/* Large overlapping circular boundary arc */}
          <circle cx="580" cy="120" r="95" fill="none" stroke="#FFFDF5" strokeWidth="2.5" />
          <circle cx="580" cy="120" r="95" fill="#FFFDF5" fillOpacity="0.12" />
          <circle cx="580" cy="120" r="4" fill="#FFFDF5" />

          {/* Swiss Typography watermark on the dark block */}
          <text
            x="680"
            y="70"
            fill="#FFFDF5"
            fontSize="18"
            fontFamily="sans-serif"
            fontWeight="900"
            letterSpacing="3"
          >
            PITCHERS.
          </text>
          <text
            x="682"
            y="95"
            fill="#FFC928"
            fontSize="10"
            fontFamily="monospace"
            letterSpacing="2"
            fontWeight="bold"
          >
            INTERNATIONAL STYLE / 2026
          </text>

          {/* Thin accent rule on the yellow side */}
          <line x1="60" y1="120" x2="480" y2="120" stroke="#121316" strokeWidth="1" strokeOpacity="0.2" />
          <rect x="60" y="105" width="30" height="30" fill="none" stroke="#121316" strokeWidth="1" strokeOpacity="0.3" />
          <text x="105" y="124" fill="#121316" fillOpacity="0.45" fontSize="9" fontFamily="monospace" letterSpacing="1.5">
            GRID SPECIFICATION 04
          </text>
        </svg>
      )}

      {/* 2. Bauhaus Minimal */}
      {activeId === 'bauhaus' && (
        <svg
          className="w-full h-full object-cover"
          viewBox="0 0 1000 240"
          preserveAspectRatio="xMidYMid slice"
          xmlns="http://www.w3.org/2000/svg"
        >
          <defs>
            <pattern id="bauhausHatch" width="12" height="12" patternTransform="rotate(45 0 0)" patternUnits="userSpaceOnUse">
              <line x1="0" y1="0" x2="0" y2="12" stroke="#121316" strokeWidth="1.5" strokeOpacity="0.14" />
            </pattern>
            <pattern id="bauhausDots" width="16" height="16" patternUnits="userSpaceOnUse">
              <circle cx="2" cy="2" r="1.2" fill="#121316" fillOpacity="0.2" />
            </pattern>
          </defs>

          {/* Dot matrix on upper left */}
          <rect x="40" y="24" width="160" height="96" fill="url(#bauhausDots)" />

          {/* Diagonal hatch band */}
          <rect x="240" y="0" width="140" height="240" fill="url(#bauhausHatch)" />

          {/* Large crisp dark circular arc element on the right */}
          <path
            d="M 1000 240 L 780 240 A 220 220 0 0 1 1000 20 Z"
            fill="#121316"
            fillOpacity="0.9"
          />

          {/* Cream semicircular disc overlapping */}
          <circle cx="860" cy="180" r="85" fill="#FFFDF5" fillOpacity="0.88" />

          {/* Concentric hairline arcs */}
          <path
            d="M 680 240 A 300 300 0 0 1 980 0"
            fill="none"
            stroke="#121316"
            strokeWidth="1.5"
            strokeDasharray="4 4"
            strokeOpacity="0.35"
          />
          <path
            d="M 640 240 A 340 340 0 0 1 980 -40"
            fill="none"
            stroke="#121316"
            strokeWidth="1.2"
            strokeOpacity="0.25"
          />

          {/* Small black solid circle accent */}
          <circle cx="680" cy="80" r="14" fill="#121316" />
          <circle cx="680" cy="80" r="28" fill="none" stroke="#121316" strokeWidth="1" strokeOpacity="0.4" />

          {/* Minimal coordinate lines & typography watermark */}
          <line x1="40" y1="200" x2="480" y2="200" stroke="#121316" strokeWidth="1" strokeOpacity="0.18" />
          <text
            x="42"
            y="192"
            fill="#121316"
            fillOpacity="0.5"
            fontSize="10"
            fontFamily="monospace"
            letterSpacing="2.5"
            fontWeight="bold"
          >
            SCALE SYSTEM // REF. 01 — ARCHITECTURAL ARCHIVE
          </text>
          <text
            x="480"
            y="192"
            fill="#121316"
            fillOpacity="0.4"
            fontSize="9"
            fontFamily="monospace"
            letterSpacing="1"
          >
            [MOD. 240]
          </text>
        </svg>
      )}

      {/* 3. Topographic Contours */}
      {activeId === 'topography' && (
        <svg
          className="w-full h-full object-cover"
          viewBox="0 0 1000 240"
          preserveAspectRatio="xMidYMid slice"
          xmlns="http://www.w3.org/2000/svg"
        >
          <defs>
            <linearGradient id="topoWash" x1="0%" y1="0%" x2="100%" y2="100%">
              <stop offset="0%" stopColor="#FFFFFF" stopOpacity="0.15" />
              <stop offset="100%" stopColor="#000000" stopOpacity="0.08" />
            </linearGradient>
          </defs>
          <rect width="1000" height="240" fill="url(#topoWash)" />

          {/* Flowing Elevation Contours */}
          <g fill="none" stroke="#121316" strokeWidth="1.25" strokeOpacity="0.16">
            <path d="M -50 40 C 200 80, 350 -10, 580 50 C 780 100, 900 20, 1050 60" />
            <path d="M -50 70 C 180 110, 370 20, 590 85 C 800 140, 880 50, 1050 90" />
            <path d="M -50 100 C 160 140, 390 50, 600 120 C 820 180, 860 80, 1050 120" strokeWidth="1.8" strokeOpacity="0.22" />
            <path d="M -50 130 C 140 170, 410 80, 610 155 C 840 220, 840 110, 1050 150" />
            <path d="M -50 160 C 120 200, 430 110, 620 190 C 860 260, 820 140, 1050 180" />
            <path d="M -50 190 C 100 230, 450 140, 630 225 C 880 300, 800 170, 1050 210" />
          </g>

          {/* Complementary white highlight contour lines */}
          <g fill="none" stroke="#FFFFFF" strokeWidth="1" strokeOpacity="0.32">
            <path d="M -50 85 C 170 125, 380 35, 595 102 C 810 160, 870 65, 1050 105" />
            <path d="M -50 145 C 130 185, 420 95, 615 172 C 850 240, 830 125, 1050 165" />
          </g>

          {/* Elevation Labels & Crosshairs */}
          <text x="380" y="32" fill="#121316" fillOpacity="0.35" fontSize="9" fontFamily="monospace" letterSpacing="1">+120m</text>
          <text x="590" y="100" fill="#121316" fillOpacity="0.35" fontSize="9" fontFamily="monospace" letterSpacing="1">+140m</text>
          <text x="820" y="160" fill="#121316" fillOpacity="0.35" fontSize="9" fontFamily="monospace" letterSpacing="1">+160m</text>

          <g stroke="#121316" strokeWidth="1" strokeOpacity="0.3">
            <line x1="880" y1="35" x2="880" y2="55" />
            <line x1="870" y1="45" x2="890" y2="45" />
          </g>
          <text x="898" y="49" fill="#121316" fillOpacity="0.35" fontSize="9" fontFamily="monospace" letterSpacing="1">CONTOUR ELEVATION</text>
        </svg>
      )}

      {/* 4. Architectural Grid */}
      {activeId === 'blueprint' && (
        <svg
          className="w-full h-full object-cover"
          viewBox="0 0 1000 240"
          preserveAspectRatio="xMidYMid slice"
          xmlns="http://www.w3.org/2000/svg"
        >
          <defs>
            <pattern id="archGridMajor" width="80" height="80" patternUnits="userSpaceOnUse">
              <path d="M 80 0 L 0 0 0 80" fill="none" stroke="#121316" strokeWidth="0.8" strokeOpacity="0.14" />
              <circle cx="0" cy="0" r="1.5" fill="#121316" fillOpacity="0.35" />
            </pattern>
            <pattern id="archGridMinor" width="20" height="20" patternUnits="userSpaceOnUse">
              <path d="M 20 0 L 0 0 0 20" fill="none" stroke="#121316" strokeWidth="0.5" strokeOpacity="0.06" />
            </pattern>
          </defs>

          <rect width="1000" height="240" fill="url(#archGridMinor)" />
          <rect width="1000" height="240" fill="url(#archGridMajor)" />

          {/* Corner Registration Marks */}
          <g stroke="#121316" strokeWidth="1.2" strokeOpacity="0.4">
            <path d="M 30 20 L 30 40 M 20 30 L 40 30" />
            <path d="M 970 20 L 970 40 M 960 30 L 980 30" />
            <path d="M 970 200 L 970 220 M 960 210 L 980 210" />
          </g>

          {/* Isometric Perspective Wireframe Cube */}
          <g transform="translate(760, 45)" stroke="#121316" strokeWidth="1.4" fill="none" strokeOpacity="0.45">
            <polygon points="70,10 130,45 70,80 10,45" fill="#FFFDF5" fillOpacity="0.45" />
            <polygon points="10,45 70,80 70,150 10,115" fill="#121316" fillOpacity="0.08" />
            <polygon points="70,80 130,45 130,115 70,150" fill="#121316" fillOpacity="0.18" />
            <line x1="145" y1="45" x2="145" y2="115" strokeDasharray="2 2" strokeWidth="0.9" />
            <path d="M 142 50 L 145 45 L 148 50 M 142 110 L 145 115 L 148 110" />
          </g>

          <text x="915" y="130" fill="#121316" fillOpacity="0.45" fontSize="8" fontFamily="monospace">H:70mm</text>
          <text x="50" y="215" fill="#121316" fillOpacity="0.4" fontSize="9" fontFamily="monospace" letterSpacing="1.5">
            ISOMETRIC PROJECTION // SCALE 1:1 // PITCHERS STUDIO
          </text>
        </svg>
      )}

      {/* 5. Zen Horizon & Waves */}
      {activeId === 'horizon' && (
        <svg
          className="w-full h-full object-cover"
          viewBox="0 0 1000 240"
          preserveAspectRatio="xMidYMid slice"
          xmlns="http://www.w3.org/2000/svg"
        >
          {/* Concentric Horizon Sun */}
          <g transform="translate(820, 160)" fill="none">
            <circle cx="0" cy="0" r="130" stroke="#FFFDF5" strokeWidth="1.2" strokeOpacity="0.45" />
            <circle cx="0" cy="0" r="95" stroke="#121316" strokeWidth="1.2" strokeOpacity="0.18" strokeDasharray="3 3" />
            <circle cx="0" cy="0" r="60" stroke="#FFFDF5" strokeWidth="1.6" strokeOpacity="0.6" />
            <circle cx="0" cy="0" r="30" fill="#FFFDF5" fillOpacity="0.8" />
          </g>

          {/* Flowing horizontal minimalist waves */}
          <path
            d="M 0 160 C 260 140, 480 180, 720 160 C 860 148, 930 164, 1000 160 L 1000 240 L 0 240 Z"
            fill="#121316"
            fillOpacity="0.08"
          />
          <path
            d="M 0 180 C 240 165, 460 200, 700 180 C 840 168, 920 182, 1000 180 L 1000 240 L 0 240 Z"
            fill="#121316"
            fillOpacity="0.12"
          />

          {/* Horizontal datum line with millimeter ticks */}
          <line x1="0" y1="140" x2="1000" y2="140" stroke="#121316" strokeWidth="1" strokeOpacity="0.15" />
          {Array.from({ length: 25 }).map((_, i) => (
            <line
              key={i}
              x1={40 + i * 28}
              y1={136}
              x2={40 + i * 28}
              y2={i % 5 === 0 ? 144 : 140}
              stroke="#121316"
              strokeWidth="0.8"
              strokeOpacity="0.25"
            />
          ))}

          <text x="40" y="80" fill="#121316" fillOpacity="0.4" fontSize="10" fontFamily="sans-serif" fontWeight="bold" letterSpacing="3">
            HORIZON ZENITH
          </text>
          <text x="40" y="96" fill="#121316" fillOpacity="0.3" fontSize="8" fontFamily="monospace" letterSpacing="1.5">
            MINIMALIST HORIZONTAL DATUM · 2026
          </text>
        </svg>
      )}
    </div>
  );
};
