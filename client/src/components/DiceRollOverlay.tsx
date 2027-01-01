import { useEffect, useMemo, useState } from 'react';
import type { DiceRollResult } from '@realmforge/shared';

export interface DiceRollEvent {
  id: string;
  actor: string;
  roll: DiceRollResult;
  outcome?: string;
  dc?: number;
}

function parseDieSides(notation: string): number {
  const m = /d(\d+)/i.exec(notation || '');
  const s = m ? Number(m[1]) : 20;
  if ([4, 6, 8, 10, 12, 20, 100].includes(s)) return s;
  return 20;
}

function DieSvg({
  sides,
  value,
  isCrit,
  isFumble,
  rolling,
}: {
  sides: number;
  value: number;
  isCrit: boolean;
  isFumble: boolean;
  rolling: boolean;
}) {
  const faceFill = isCrit ? '#9E0A2F' : isFumble ? '#2A0B12' : '#800020';
  const strokeColor = isCrit ? '#FFF9F2' : isFumble ? '#D45060' : '#F3E6D5';
  const innerStroke = 'rgba(243, 230, 213, 0.34)';

  return (
    <div
      className={`relative flex h-28 w-28 items-center justify-center ${
        rolling ? 'die-tumble' : ''
      }`}
    >
      <svg
        viewBox="0 0 120 120"
        className={`h-full w-full drop-shadow-[0_14px_24px_rgba(0,0,0,0.75)] ${
          isCrit ? 'drop-shadow-[0_0_24px_rgba(212,80,96,0.78)]' : ''
        }`}
        aria-hidden="true"
      >
        <defs>
          <radialGradient id="rfDieGrad" cx="35%" cy="28%" r="72%">
            <stop offset="0%" stopColor={isCrit ? '#D45060' : '#A61C38'} />
            <stop offset="55%" stopColor={faceFill} />
            <stop offset="100%" stopColor="#3B0010" />
          </radialGradient>
        </defs>

        {sides === 4 && (
          <g>
            <polygon
              points="60,10 108,98 12,98"
              fill="url(#rfDieGrad)"
              stroke={strokeColor}
              strokeWidth="2.8"
              strokeLinejoin="round"
            />
            <polygon
              points="60,26 92,90 28,90"
              fill="none"
              stroke={innerStroke}
              strokeWidth="1.2"
            />
          </g>
        )}

        {sides === 6 && (
          <g>
            <rect
              x="18"
              y="18"
              width="84"
              height="84"
              rx="10"
              fill="url(#rfDieGrad)"
              stroke={strokeColor}
              strokeWidth="2.8"
            />
            <rect
              x="28"
              y="28"
              width="64"
              height="64"
              rx="6"
              fill="none"
              stroke={innerStroke}
              strokeWidth="1.2"
            />
          </g>
        )}

        {sides === 8 && (
          <g>
            <polygon
              points="60,8 106,60 60,112 14,60"
              fill="url(#rfDieGrad)"
              stroke={strokeColor}
              strokeWidth="2.8"
              strokeLinejoin="round"
            />
            <line x1="60" y1="8" x2="60" y2="112" stroke={innerStroke} strokeWidth="1.1" />
            <line x1="14" y1="60" x2="106" y2="60" stroke={innerStroke} strokeWidth="1.1" />
          </g>
        )}

        {(sides === 10 || sides === 100) && (
          <g>
            <polygon
              points="60,8 106,48 88,104 32,104 14,48"
              fill="url(#rfDieGrad)"
              stroke={strokeColor}
              strokeWidth="2.8"
              strokeLinejoin="round"
            />
            <polyline points="14,48 60,34 106,48" fill="none" stroke={innerStroke} strokeWidth="1.2" />
            <line x1="60" y1="8" x2="60" y2="34" stroke={innerStroke} strokeWidth="1.1" />
          </g>
        )}

        {sides === 12 && (
          <g>
            <polygon
              points="60,8 95,21 112,56 96,95 60,112 24,95 8,56 25,21"
              fill="url(#rfDieGrad)"
              stroke={strokeColor}
              strokeWidth="2.8"
              strokeLinejoin="round"
            />
            <polygon
              points="60,26 84,38 92,64 76,88 44,88 28,64 36,38"
              fill="none"
              stroke={innerStroke}
              strokeWidth="1.2"
            />
          </g>
        )}

        {sides === 20 && (
          <g>
            <polygon
              points="60,6 107,33 107,87 60,114 13,87 13,33"
              fill="url(#rfDieGrad)"
              stroke={strokeColor}
              strokeWidth="2.8"
              strokeLinejoin="round"
            />
            <polygon
              points="60,22 93,78 27,78"
              fill="none"
              stroke={innerStroke}
              strokeWidth="1.2"
              strokeLinejoin="round"
            />
            <line x1="60" y1="6" x2="60" y2="22" stroke={innerStroke} strokeWidth="1.1" />
            <line x1="13" y1="33" x2="60" y2="22" stroke={innerStroke} strokeWidth="1.1" />
            <line x1="107" y1="33" x2="60" y2="22" stroke={innerStroke} strokeWidth="1.1" />
            <line x1="13" y1="87" x2="27" y2="78" stroke={innerStroke} strokeWidth="1.1" />
            <line x1="107" y1="87" x2="93" y2="78" stroke={innerStroke} strokeWidth="1.1" />
            <line x1="60" y1="114" x2="27" y2="78" stroke={innerStroke} strokeWidth="1.1" />
            <line x1="60" y1="114" x2="93" y2="78" stroke={innerStroke} strokeWidth="1.1" />
          </g>
        )}
      </svg>

      {/* Bold Rolled Number Centered on Die */}
      <div className="pointer-events-none absolute inset-0 flex flex-col items-center justify-center pt-1">
        <span
          className={`font-display text-3xl font-bold tabular-nums drop-shadow-[0_2px_6px_rgba(0,0,0,0.9)] ${
            isCrit ? 'text-parchment-50' : isFumble ? 'text-rose-400' : 'text-parchment-50'
          }`}
        >
          {value}
        </span>
        <span className="font-mono text-[9px] uppercase tracking-[0.2em] text-parchment-300/80">
          d{sides}
        </span>
      </div>
    </div>
  );
}

export function DiceRollOverlay({
  rollEvent,
  onDismiss,
}: {
  rollEvent: DiceRollEvent | null;
  onDismiss: () => void;
}) {
  const [displayValue, setDisplayValue] = useState(0);
  const [rolling, setRolling] = useState(false);

  const sides = useMemo(
    () => (rollEvent ? parseDieSides(rollEvent.roll.notation) : 20),
    [rollEvent],
  );

  useEffect(() => {
    if (!rollEvent) return;
    const reducedMotion =
      typeof window !== 'undefined' &&
      window.matchMedia?.('(prefers-reduced-motion: reduce)').matches;

    if (reducedMotion) {
      setDisplayValue(rollEvent.roll.total);
      setRolling(false);
    } else {
      setRolling(true);
      let tick = 0;
      const interval = window.setInterval(() => {
        tick += 1;
        setDisplayValue(1 + ((Math.floor(Math.random() * sides) + tick) % sides));
        if (tick >= 7) {
          window.clearInterval(interval);
          setDisplayValue(rollEvent.roll.total);
          setRolling(false);
        }
      }, 55);
      const dismissTimer = window.setTimeout(onDismiss, 3200);
      return () => {
        window.clearInterval(interval);
        window.clearTimeout(dismissTimer);
      };
    }

    const dismissTimer = window.setTimeout(onDismiss, 2800);
    return () => window.clearTimeout(dismissTimer);
  }, [rollEvent, sides, onDismiss]);

  if (!rollEvent) return null;

  const { roll, actor, outcome, dc } = rollEvent;
  const isCrit = roll.isCrit || outcome === 'critical_success';
  const isFumble = roll.isFumble || outcome === 'critical_failure';
  const isSuccess = outcome === 'success' || isCrit;
  const isFailure = outcome === 'failure' || isFumble;

  const bannerText = isCrit
    ? 'Critical Success!'
    : isFumble
      ? 'Critical Failure'
      : outcome === 'success'
        ? dc !== undefined
          ? `Success vs DC ${dc}`
          : 'Success!'
        : outcome === 'failure'
          ? dc !== undefined
            ? `Failed vs DC ${dc}`
            : 'Failed'
          : dc !== undefined
            ? `vs DC ${dc}`
            : roll.notation;

  return (
    <div
      className="pointer-events-none fixed inset-x-0 top-20 z-50 flex justify-center px-4"
      role="status"
      aria-live="polite"
    >
      <button
        type="button"
        onClick={onDismiss}
        className={`die-overlay-enter pointer-events-auto flex flex-col items-center gap-2 rounded-[3px] border px-6 py-4 text-center shadow-forge backdrop-blur-md transition hover:scale-[1.01] ${
          isCrit
            ? 'border-parchment-50/75 bg-burgundy-900/95'
            : isFumble
              ? 'border-rose-500/80 bg-burgundy-950/95'
              : 'border-parchment-100/35 bg-burgundy-950/92'
        }`}
        title="Click to dismiss"
      >
        <div className="font-display text-[11px] font-semibold uppercase tracking-[0.18em] text-parchment-300">
          {actor} · {roll.label || roll.notation}
        </div>

        <DieSvg
          sides={sides}
          value={displayValue}
          isCrit={!rolling && isCrit}
          isFumble={!rolling && isFumble}
          rolling={rolling}
        />

        <div
          className={`speaker-ribbon py-0.5 pl-4 font-display text-[11px] font-bold uppercase tracking-[0.16em] ${
            !rolling && isFailure ? 'opacity-90' : ''
          }`}
        >
          {rolling ? 'Rolling...' : bannerText}
        </div>

        {!rolling && roll.breakdown && roll.breakdown.length > 0 && (
          <div className="mt-0.5 flex flex-wrap justify-center gap-1">
            {roll.breakdown.slice(0, 4).map((b, i) => (
              <span
                key={i}
                className="rounded-[2px] border border-parchment-100/20 bg-burgundy-900 px-1.5 py-0.5 font-mono text-[10px] tabular-nums text-parchment-300"
              >
                {b.label} <strong className="text-parchment-50">{b.value}</strong>
              </span>
            ))}
          </div>
        )}
      </button>
    </div>
  );
}
