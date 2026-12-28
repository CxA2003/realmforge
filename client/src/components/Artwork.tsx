import type { ClassId, CoverTheme } from '@realmforge/shared';
import {
  Anchor,
  Axe,
  Crosshair,
  Eye,
  Feather,
  Flame,
  Hammer,
  Hand,
  Leaf,
  Moon,
  Music,
  Shield,
  Skull,
  Sparkles,
  Sun,
  Swords,
  Wrench,
  Zap,
  type LucideIcon,
} from 'lucide-react';

const COVER_PALETTES: Record<CoverTheme, { bg1: string; bg2: string; accent: string; glow: string }> = {
  dungeon: { bg1: '#1A0E12', bg2: '#3B0D1D', accent: '#F3E6D5', glow: '#D45060' },
  forest: { bg1: '#141B16', bg2: '#2B161E', accent: '#F3E6D5', glow: '#D45060' },
  citadel: { bg1: '#211117', bg2: '#5C0017', accent: '#FFF9F2', glow: '#D45060' },
  marsh: { bg1: '#181115', bg2: '#2E1820', accent: '#F3E6D5', glow: '#C7B2A0' },
  volcano: { bg1: '#1A0A0E', bg2: '#6B0D20', accent: '#FFF9F2', glow: '#E27280' },
};

/**
 * Restrained 12x12 hairline L-bracket flourishes reserved strictly for focal containers
 * (Quest Dossier, Battle Map frame, Onboarding Tavern Gate).
 */
export function CornerFlourishes({
  variant = 'dark',
}: {
  variant?: 'dark' | 'parchment';
}) {
  const stroke = variant === 'parchment' ? 'rgba(128, 0, 32, 0.55)' : 'rgba(243, 230, 213, 0.42)';
  const pos = [
    'top-1 left-1',
    'top-1 right-1 -scale-x-100',
    'bottom-1 left-1 -scale-y-100',
    'bottom-1 right-1 -scale-x-100 -scale-y-100',
  ];
  return (
    <>
      {pos.map((cls, i) => (
        <svg
          key={i}
          width="12"
          height="12"
          viewBox="0 0 12 12"
          fill="none"
          aria-hidden="true"
          className={`pointer-events-none absolute z-10 ${cls}`}
        >
          <path d="M1 11V1H11" stroke={stroke} strokeWidth="1.2" />
          <path d="M4 4H4.01" stroke={stroke} strokeWidth="1.6" strokeLinecap="round" />
        </svg>
      ))}
    </>
  );
}

/**
 * Irregular melted organic wax seal SVG with embossed inner double ring and emblem.
 */
export function WaxSeal({
  size = 48,
  emblem = 'quill',
  className = '',
  title,
}: {
  size?: number;
  emblem?: 'quill' | 'crown' | 'flame' | 'eye';
  className?: string;
  title?: string;
}) {
  return (
    <svg
      width={size}
      height={size}
      viewBox="0 0 64 64"
      className={`select-none drop-shadow-[0_6px_12px_rgba(0,0,0,0.65)] ${className}`}
      role={title ? 'img' : undefined}
      aria-label={title}
      aria-hidden={title ? undefined : true}
    >
      <defs>
        <radialGradient id="wax_grad" cx="34%" cy="28%" r="68%">
          <stop offset="0%" stopColor="#B83244" />
          <stop offset="48%" stopColor="#800020" />
          <stop offset="100%" stopColor="#450011" />
        </radialGradient>
        <radialGradient id="wax_inner" cx="65%" cy="72%" r="65%">
          <stop offset="0%" stopColor="#5C0017" stopOpacity="0.9" />
          <stop offset="100%" stopColor="#9A1436" stopOpacity="0.35" />
        </radialGradient>
      </defs>
      {/* Organic melted multi-lobed silhouette */}
      <path
        d="M31.5 3.5C37.2 2.9 42.1 5.6 46.8 8.3C51.6 11.1 56.9 14.5 58.6 19.8C60.4 25.3 58.5 31.1 59.3 36.7C60.1 42.1 57.1 48.2 52.8 52.1C48.4 56.1 42.7 56.9 37.2 59.2C31.7 61.5 24.9 61.2 19.6 58.4C14.2 55.5 9.1 51.6 6.6 45.9C4.1 40.3 6.2 33.8 4.9 27.9C3.6 22.1 6.7 15.8 11.2 11.7C15.8 7.5 20.5 6.4 25.7 4.7C27.6 4.1 29.6 3.7 31.5 3.5Z"
        fill="url(#wax_grad)"
        stroke="#420010"
        strokeWidth="1.2"
      />
      {/* Wax rim highlight */}
      <path
        d="M17 13C24 8.5 34 7.8 42 11"
        stroke="rgba(255,249,242,0.28)"
        strokeWidth="1.8"
        strokeLinecap="round"
        fill="none"
      />
      {/* Embossed pressed inner well */}
      <circle cx="32" cy="32" r="19" fill="url(#wax_inner)" stroke="rgba(255,249,242,0.22)" strokeWidth="1.2" />
      <circle cx="32" cy="32" r="15.5" fill="none" stroke="rgba(42,0,10,0.65)" strokeWidth="1.1" strokeDasharray="3 1.5" />
      {/* Engraved crest glyph */}
      {emblem === 'quill' && (
        <path
          d="M23 41C25 32 31 24 41 21C40 29 35 36 27 39L23 41ZM23 41L20 44"
          stroke="#F3E6D5"
          strokeOpacity="0.88"
          strokeWidth="1.8"
          strokeLinecap="round"
          strokeLinejoin="round"
          fill="rgba(243,230,213,0.16)"
        />
      )}
      {emblem === 'flame' && (
        <path
          d="M32 20C35 25 40 28 40 34C40 38.4 36.4 42 32 42C27.6 42 24 38.4 24 34C24 30 26.5 27.5 28.5 25.5C28.8 28 30 29 30 29C30 25 31 22.5 32 20Z"
          stroke="#F3E6D5"
          strokeOpacity="0.88"
          strokeWidth="1.6"
          fill="rgba(243,230,213,0.2)"
        />
      )}
      {emblem === 'crown' && (
        <path
          d="M22 39L24 27L32 33L40 27L42 39H22Z"
          stroke="#F3E6D5"
          strokeOpacity="0.88"
          strokeWidth="1.6"
          strokeLinejoin="round"
          fill="rgba(243,230,213,0.2)"
        />
      )}
      {emblem === 'eye' && (
        <>
          <path
            d="M20 32C24 26 28 24 32 24C36 24 40 26 44 32C40 38 36 40 32 40C28 40 24 38 20 32Z"
            stroke="#F3E6D5"
            strokeOpacity="0.88"
            strokeWidth="1.6"
            fill="rgba(243,230,213,0.14)"
          />
          <circle cx="32" cy="32" r="3" fill="#F3E6D5" fillOpacity="0.88" />
        </>
      )}
    </svg>
  );
}

/**
 * Woodcut / etched-plate SVG campaign cover illustrations with crosshatch shading
 * and warm vignette framing.
 */
export function CampaignCover({
  theme,
  coverImageUrl,
  className = '',
}: {
  theme: CoverTheme;
  coverImageUrl?: string;
  className?: string;
}) {
  if (coverImageUrl) {
    return (
      <img
        src={coverImageUrl}
        alt=""
        className={`h-full w-full object-cover ${className}`}
      />
    );
  }

  const p = COVER_PALETTES[theme] || COVER_PALETTES.dungeon;
  const uid = `etch_${theme}`;

  return (
    <svg
      viewBox="0 0 400 220"
      className={`h-full w-full object-cover ${className}`}
      preserveAspectRatio="xMidYMid slice"
      aria-hidden="true"
    >
      <defs>
        <linearGradient id={uid} x1="0%" y1="0%" x2="100%" y2="100%">
          <stop offset="0%" stopColor={p.bg1} />
          <stop offset="100%" stopColor={p.bg2} />
        </linearGradient>
        <radialGradient id={`${uid}_glow`} cx="68%" cy="30%" r="48%">
          <stop offset="0%" stopColor={p.accent} stopOpacity="0.34" />
          <stop offset="48%" stopColor={p.glow} stopOpacity="0.14" />
          <stop offset="100%" stopColor={p.bg1} stopOpacity="0" />
        </radialGradient>
        <pattern id={`${uid}_hatch`} width="7" height="7" patternUnits="userSpaceOnUse" patternTransform="rotate(32)">
          <line x1="0" y1="0" x2="0" y2="7" stroke={p.accent} strokeOpacity="0.09" strokeWidth="1" />
        </pattern>
        <pattern id={`${uid}_xhatch`} width="8" height="8" patternUnits="userSpaceOnUse" patternTransform="rotate(-38)">
          <line x1="0" y1="0" x2="0" y2="8" stroke="#120A0D" strokeOpacity="0.35" strokeWidth="1" />
        </pattern>
      </defs>

      <rect width="400" height="220" fill={`url(#${uid})`} />
      <rect width="400" height="220" fill={`url(#${uid}_hatch)`} />
      <rect width="400" height="220" fill={`url(#${uid}_glow)`} />

      {/* Engraved moon/eclipse halo with compass rays */}
      <g stroke={p.accent} strokeOpacity="0.22">
        <circle cx="278" cy="66" r="46" fill="none" strokeWidth="0.8" strokeDasharray="3 3" />
        <circle cx="278" cy="66" r="30" fill={p.accent} fillOpacity="0.12" strokeWidth="1" />
        <circle cx="278" cy="66" r="20" fill={p.accent} fillOpacity="0.22" strokeWidth="0.8" />
        <line x1="278" y1="12" x2="278" y2="28" strokeWidth="0.8" />
        <line x1="278" y1="104" x2="278" y2="120" strokeWidth="0.8" />
        <line x1="224" y1="66" x2="240" y2="66" strokeWidth="0.8" />
        <line x1="316" y1="66" x2="332" y2="66" strokeWidth="0.8" />
      </g>

      {/* Theme-specific woodcut silhouettes */}
      {theme === 'citadel' && (
        <g>
          <path
            d="M0 185 L44 156 L82 164 L118 118 L136 118 L142 96 L158 118 L184 128 L206 60 L214 60 L236 128 L262 110 L288 148 L334 124 L362 152 L400 166 L400 220 L0 220 Z"
            fill="#11080B"
            fillOpacity="0.82"
          />
          <path
            d="M0 185 L44 156 L82 164 L118 118 L136 118 L142 96 L158 118 L184 128 L206 60 L214 60 L236 128 L262 110 L288 148 L334 124 L362 152 L400 166"
            fill="none"
            stroke={p.accent}
            strokeOpacity="0.28"
            strokeWidth="1"
          />
          {/* Narrow gothic lancet windows */}
          <rect x="208" y="96" width="4" height="12" rx="2" fill={p.glow} fillOpacity="0.7" />
          <rect x="140" y="132" width="3" height="9" rx="1.5" fill={p.accent} fillOpacity="0.55" />
        </g>
      )}
      {theme === 'forest' && (
        <g>
          <path
            d="M0 220 L0 156 L18 124 L34 158 L54 108 L76 160 L102 92 L126 162 L152 118 L178 168 L210 100 L236 164 L268 112 L296 166 L328 106 L356 164 L380 128 L400 158 L400 220 Z"
            fill="#0D0B0C"
            fillOpacity="0.86"
          />
          <path
            d="M0 198 L28 162 L62 192 L106 146 L148 198 L200 154 L250 196 L304 148 L350 194 L400 166 L400 220 L0 220 Z"
            fill={`url(#${uid}_xhatch)`}
          />
        </g>
      )}
      {(theme === 'dungeon' || theme === 'marsh' || theme === 'volcano') && (
        <g>
          <path
            d="M0 182 L58 134 L104 154 L156 112 L208 158 L268 96 L322 152 L364 128 L400 162 L400 220 L0 220 Z"
            fill="#11080B"
            fillOpacity="0.68"
          />
          <path
            d="M0 198 L82 158 L162 184 L244 138 L328 178 L400 158 L400 220 L0 220 Z"
            fill="#0D0609"
            fillOpacity="0.92"
          />
          {/* Subtle gothic vault arch hint for dungeon */}
          {theme === 'dungeon' && (
            <path
              d="M72 220 L72 90 Q120 34 168 90 L168 220"
              fill="none"
              stroke={p.accent}
              strokeOpacity="0.2"
              strokeWidth="1.4"
            />
          )}
        </g>
      )}

      {/* Etched stars */}
      <g fill={p.accent}>
        <path d="M90 68 L92 73 L97 75 L92 77 L90 82 L88 77 L83 75 L88 73 Z" fillOpacity="0.58" />
        <path d="M158 40 L159 44 L163 45 L159 46 L158 50 L157 46 L153 45 L157 44 Z" fillOpacity="0.45" />
        <circle cx="338" cy="52" r="1.4" fillOpacity="0.55" />
        <circle cx="52" cy="48" r="1.1" fillOpacity="0.42" />
      </g>

      {/* Hairline inner engraving border */}
      <rect
        x="8"
        y="8"
        width="384"
        height="204"
        fill="none"
        stroke={p.accent}
        strokeOpacity="0.18"
        strokeWidth="0.9"
      />
    </svg>
  );
}

const CLASS_ICONS: Record<ClassId, LucideIcon> = {
  artificer: Wrench,
  barbarian: Axe,
  bard: Music,
  cleric: Sun,
  druid: Leaf,
  fighter: Swords,
  monk: Hand,
  paladin: Shield,
  ranger: Crosshair,
  rogue: Feather,
  sorcerer: Zap,
  warlock: Eye,
  wizard: Sparkles,
  cartomancer: Flame,
  graftwright: Skull,
  wardkeeper: Hammer,
  dreamwalker: Moon,
  chainwarden: Anchor,
};

/**
 * Beveled miniature portrait frame for heroes (sharp corners, double hairline rim).
 */
export function HeroCrest({
  classId,
  color,
  size = 'md',
  name,
  portraitUrl,
}: {
  classId: ClassId;
  color: string;
  size?: 'sm' | 'md' | 'lg';
  name?: string;
  portraitUrl?: string;
}) {
  const Icon = CLASS_ICONS[classId] || Shield;
  const dims =
    size === 'sm'
      ? 'h-9 w-9'
      : size === 'lg'
        ? 'h-16 w-16'
        : 'h-12 w-12';
  const iconSize = size === 'sm' ? 16 : size === 'lg' ? 28 : 22;

  return (
    <div
      className={`relative flex shrink-0 items-center justify-center overflow-hidden rounded-[3px] border border-parchment-100/35 shadow-[0_4px_12px_rgba(0,0,0,0.6),inset_0_0_0_1px_rgba(18,10,13,0.75)] ${dims}`}
      style={{
        background: `radial-gradient(circle at 30% 25%, ${color}cc, #1A0E12 85%)`,
      }}
      title={name ? `${name} (${classId})` : classId}
    >
      {portraitUrl ? (
        <img
          src={portraitUrl}
          alt={name || `${classId} portrait`}
          className="h-full w-full object-cover"
        />
      ) : (
        <Icon size={iconSize} className="text-parchment-50 drop-shadow" />
      )}
    </div>
  );
}

/**
 * Engraved lantern + d20/quill DM emblem inside a sharp beveled square frame
 * (replaces generic Sparkles gradient circle).
 */
export function DmPortrait({ size = 'md' }: { size?: 'sm' | 'md' }) {
  const dims = size === 'sm' ? 'h-9 w-9' : 'h-12 w-12';
  return (
    <div
      className={`flex shrink-0 items-center justify-center rounded-[3px] border border-parchment-100/40 bg-gradient-to-br from-burgundy-600 via-burgundy-850 to-burgundy-950 shadow-[0_6px_14px_rgba(0,0,0,0.7),inset_0_1px_0_rgba(243,230,213,0.28)] ${dims}`}
      aria-hidden="true"
    >
      <svg
        width={size === 'sm' ? 22 : 30}
        height={size === 'sm' ? 22 : 30}
        viewBox="0 0 32 32"
        fill="none"
      >
        {/* Outer d20 hex silhouette */}
        <polygon
          points="16,2 28,9 28,23 16,30 4,23 4,9"
          stroke="#F3E6D5"
          strokeWidth="1.35"
          strokeOpacity="0.9"
          fill="rgba(128,0,32,0.35)"
        />
        {/* Inner lantern / faceted lines */}
        <polygon
          points="16,8 22,12 22,20 16,24 10,20 10,12"
          stroke="#E27280"
          strokeWidth="0.9"
          strokeOpacity="0.85"
          fill="rgba(255,249,242,0.08)"
        />
        {/* Vertical wick / flame inside lantern */}
        <path
          d="M16 11C17.6 13.4 18.8 14.8 18.8 16.8C18.8 18.4 17.5 19.6 16 19.6C14.5 19.6 13.2 18.4 13.2 16.8C13.2 14.8 14.4 13.4 16 11Z"
          fill="#FFF9F2"
          fillOpacity="0.92"
        />
        <line x1="16" y1="2" x2="16" y2="8" stroke="#F3E6D5" strokeOpacity="0.5" strokeWidth="0.9" />
        <line x1="16" y1="24" x2="16" y2="30" stroke="#F3E6D5" strokeOpacity="0.5" strokeWidth="0.9" />
      </svg>
    </div>
  );
}
