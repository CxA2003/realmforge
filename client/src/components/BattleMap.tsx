import { useMemo, useRef, useState } from 'react';
import {
  getTokensInTemplate,
  type AmbientEffect,
  type BattleMapState,
  type CombatState,
  type MapBiome,
  type MapTemplate,
  type MapTemplateShape,
  type MapToken,
  type TerrainTile,
  type TerrainType,
} from '@realmforge/shared';
import {
  Compass,
  Footprints,
  ImagePlus,
  Maximize2,
  Play,
  RefreshCw,
  RotateCw,
  SkipForward,
  Square,
  Trash2,
} from 'lucide-react';
import { processImageFile } from '../lib/imageUpload';
import { MAP_BIOMES } from '../lib/srdData';
import { CornerFlourishes } from './Artwork';

const CELL = 40;
const RULER = 20;

const TERRAIN_FILL: Record<TerrainType, string> = {
  floor: 'transparent',
  wall: '#2a161d',
  pillar: '#3d222b',
  water: '#1e3c55',
  difficult: '#33261d',
  door: '#7c4330',
  hazard: '#5c1824',
};

const BIOME_BG: Record<MapBiome, { base: string; grid: string }> = {
  dungeon: { base: '#181014', grid: 'rgba(243,230,213,0.1)' },
  crypt: { base: '#160f19', grid: 'rgba(212,80,96,0.1)' },
  tavern: { base: '#211411', grid: 'rgba(243,230,213,0.12)' },
  forest: { base: '#111b15', grid: 'rgba(130,190,130,0.1)' },
  ruins: { base: '#1c1518', grid: 'rgba(243,230,213,0.09)' },
  cavern: { base: '#141016', grid: 'rgba(155,150,185,0.09)' },
};

const COLS = 'ABCDEFGHIJKLMNOP';

export function BattleMap({
  map,
  combat,
  selectedTokenId,
  targetedEnemyId,
  onSelectToken,
  onTargetEnemy,
  onMoveToken,
  onGenerateMap,
  onStartCombat,
  onNextTurn,
  onEndCombat,
  onUpdateTemplate,
  onToggleDoor,
  onUpdateSettings,
  onExpand,
}: {
  map: BattleMapState;
  combat: CombatState | null;
  selectedTokenId: string | null;
  targetedEnemyId: string | null;
  onSelectToken: (id: string | null) => void;
  onTargetEnemy: (combatantId: string | null) => void;
  onMoveToken: (tokenId: string, x: number, y: number, dash: boolean) => void;
  onGenerateMap: (biome: MapBiome) => void;
  onStartCombat: () => void;
  onNextTurn: () => void;
  onEndCombat: () => void;
  onUpdateTemplate: (payload: Partial<MapTemplate> & { clear?: boolean; removeId?: string }) => void;
  onToggleDoor: (x: number, y: number) => void;
  onUpdateSettings: (payload: { customImageUrl?: string | null; ambientEffect?: AmbientEffect }) => void;
  onExpand?: () => void;
}) {
  const [dashMode, setDashMode] = useState(false);
  const [hoverCell, setHoverCell] = useState<{ x: number; y: number } | null>(null);
  const [biomePick, setBiomePick] = useState<MapBiome>(map.biome);
  const [templateShape, setTemplateShape] = useState<MapTemplateShape | null>(null);
  const [templateSize, setTemplateSize] = useState(15);
  const [templateAngle, setTemplateAngle] = useState(0);
  const bgInputRef = useRef<HTMLInputElement>(null);

  const tileLookup = useMemo(() => {
    const m = new Map<string, TerrainTile>();
    for (const t of map.tiles) m.set(`${t.x},${t.y}`, t);
    return m;
  }, [map.tiles]);

  const affectedTokenIds = useMemo(() => {
    const ids = new Set<string>();
    for (const tpl of map.templates ?? []) {
      for (const hitId of getTokensInTemplate(map, tpl)) ids.add(hitId);
    }
    return ids;
  }, [map]);

  const selectedToken = map.tokens.find((t) => t.id === selectedTokenId) || null;
  const activeCombatant = combat?.active ? combat.combatants[combat.turnIndex] : null;
  const palette = BIOME_BG[map.biome] || BIOME_BG.dungeon;

  const isReachable = (x: number, y: number): boolean => {
    if (!selectedToken || !selectedToken.alive || templateShape) return false;
    const tile = tileLookup.get(`${x},${y}`);
    const terrain = tile?.type ?? 'floor';
    if (terrain === 'wall' || terrain === 'pillar') return false;
    if (terrain === 'door' && tile?.doorOpen === false) return false;
    if (map.tokens.some((t) => t.id !== selectedToken.id && t.alive && t.x === x && t.y === y)) {
      return false;
    }
    const baseDist = Math.max(Math.abs(x - selectedToken.x), Math.abs(y - selectedToken.y)) * 5;
    if (!combat?.active) return baseDist > 0 && baseDist <= 40;
    const cost = terrain === 'difficult' || terrain === 'water' ? baseDist * 2 : baseDist;
    const budget = dashMode || selectedToken.dashed ? selectedToken.speed * 2 : selectedToken.speed;
    const spent = selectedToken.movedFeetThisTurn ?? 0;
    return baseDist > 0 && spent + cost <= budget;
  };

  const handleCellClick = (x: number, y: number) => {
    if (templateShape) {
      onUpdateTemplate({
        shape: templateShape,
        originX: x,
        originY: y,
        sizeFeet: templateSize,
        angleDeg: templateAngle,
        color: '#D45060',
        label: `${templateShape.toUpperCase()} ${templateSize}ft`,
      });
      setTemplateShape(null);
      return;
    }

    const tile = tileLookup.get(`${x},${y}`);
    const occupant = map.tokens.find((t) => t.alive && t.x === x && t.y === y);
    if (occupant) {
      if (occupant.kind === 'enemy') {
        onTargetEnemy(occupant.entityId);
      } else {
        onSelectToken(occupant.id === selectedTokenId ? null : occupant.id);
      }
      return;
    }

    if (tile?.type === 'door') {
      onToggleDoor(x, y);
      return;
    }

    if (selectedToken) {
      onMoveToken(selectedToken.id, x, y, dashMode);
      setDashMode(false);
    }
  };

  const renderTemplateSvg = (tpl: MapTemplate) => {
    const cx = RULER + tpl.originX * CELL + CELL / 2;
    const cy = RULER + tpl.originY * CELL + CELL / 2;
    const px = (tpl.sizeFeet / 5) * CELL;
    const color = tpl.color || '#D45060';

    if (tpl.shape === 'sphere') {
      return (
        <g key={tpl.id} pointerEvents="none">
          <circle cx={cx} cy={cy} r={px} fill={color} fillOpacity={0.22} stroke={color} strokeWidth={2} strokeDasharray="5 3" />
        </g>
      );
    }
    if (tpl.shape === 'cube') {
      return (
        <g key={tpl.id} pointerEvents="none">
          <rect x={cx - px / 2} y={cy - px / 2} width={px} height={px} fill={color} fillOpacity={0.22} stroke={color} strokeWidth={2} strokeDasharray="5 3" />
        </g>
      );
    }
    if (tpl.shape === 'line') {
      return (
        <g key={tpl.id} transform={`rotate(${tpl.angleDeg} ${cx} ${cy})`} pointerEvents="none">
          <rect x={cx} y={cy - CELL * 0.45} width={px} height={CELL * 0.9} fill={color} fillOpacity={0.24} stroke={color} strokeWidth={2} />
        </g>
      );
    }
    // cone (90° arc)
    const half = Math.PI / 4;
    const x1 = cx + px * Math.cos(-half);
    const y1 = cy + px * Math.sin(-half);
    const x2 = cx + px * Math.cos(half);
    const y2 = cy + px * Math.sin(half);
    return (
      <g key={tpl.id} transform={`rotate(${tpl.angleDeg} ${cx} ${cy})`} pointerEvents="none">
        <path d={`M${cx} ${cy} L${x1} ${y1} A${px} ${px} 0 0 1 ${x2} ${y2} Z`} fill={color} fillOpacity={0.24} stroke={color} strokeWidth={2} />
      </g>
    );
  };

  const ambientClass =
    map.ambientEffect === 'torch'
      ? 'ambient-torch'
      : map.ambientEffect === 'rain'
        ? 'ambient-rain'
        : map.ambientEffect === 'mist'
          ? 'ambient-mist'
          : map.ambientEffect === 'water'
            ? 'ambient-water'
            : '';

  return (
    <div className="panel-bevel flex flex-col gap-2.5 p-3">
      {/* Top Toolbar */}
      <div className="flex flex-wrap items-center justify-between gap-2">
        <div className="flex items-center gap-2 min-w-0">
          <Compass size={14} className="shrink-0 text-rose-400" />
          <span className="truncate font-display text-xs font-semibold text-parchment-50 sm:text-sm">
            {map.title}
          </span>
          {hoverCell && selectedToken && (
            <span className="rounded bg-burgundy-950 px-1.5 py-0.5 font-mono text-[10px] text-rose-300">
              {COLS[hoverCell.x]}{hoverCell.y + 1} · {Math.max(Math.abs(hoverCell.x - selectedToken.x), Math.abs(hoverCell.y - selectedToken.y)) * 5}ft
            </span>
          )}
        </div>

        <div className="flex flex-wrap items-center gap-1">
          {combat?.active ? (
            <>
              <button
                type="button"
                onClick={() => setDashMode((v) => !v)}
                className={`inline-flex items-center gap-1 rounded-md border px-2 py-1 text-[10px] font-semibold ${
                  dashMode ? 'border-rose-400 bg-burgundy-600 text-parchment-50' : 'border-parchment-100/15 bg-burgundy-850 text-parchment-300'
                }`}
              >
                <Footprints size={11} /> Dash
              </button>
              <button
                type="button"
                onClick={onNextTurn}
                className="inline-flex items-center gap-1 rounded-md bg-burgundy-600 px-2 py-1 text-[10px] font-semibold text-parchment-50 hover:bg-burgundy-500"
              >
                <SkipForward size={11} /> Next
              </button>
              <button
                type="button"
                onClick={onEndCombat}
                className="inline-flex items-center gap-1 rounded-md border border-rose-500/40 px-2 py-1 text-[10px] text-rose-400 hover:bg-burgundy-850"
              >
                <Square size={10} /> End
              </button>
            </>
          ) : (
            <button
              type="button"
              onClick={onStartCombat}
              className="inline-flex items-center gap-1 rounded-md bg-burgundy-600 px-2 py-1 text-[10px] font-semibold text-parchment-50 hover:bg-burgundy-500"
            >
              <Play size={10} /> Encounter
            </button>
          )}

          {onExpand && (
            <button
              type="button"
              onClick={onExpand}
              className="rounded-md border border-parchment-100/15 bg-burgundy-850 p-1 text-parchment-300 hover:text-parchment-50"
              title="Expand Map"
              aria-label="Expand battle map"
            >
              <Maximize2 size={12} />
            </button>
          )}
        </div>
      </div>

      {/* AoE Spell Template & 2.5D Map Tools */}
      <div className="flex flex-wrap items-center justify-between gap-1.5 rounded-lg border border-parchment-100/10 bg-burgundy-950/60 px-2 py-1.5 text-[10px]">
        <div className="flex flex-wrap items-center gap-1">
          <span className="mr-1 font-semibold uppercase text-parchment-400">AoE</span>
          {(['cone', 'cube', 'sphere', 'line'] as const).map((shape) => (
            <button
              key={shape}
              type="button"
              onClick={() => setTemplateShape((cur) => (cur === shape ? null : shape))}
              className={`rounded px-1.5 py-0.5 capitalize transition ${
                templateShape === shape
                  ? 'bg-burgundy-600 text-parchment-50'
                  : 'bg-burgundy-850 text-parchment-300 hover:text-parchment-50'
              }`}
            >
              {shape}
            </button>
          ))}
          <select
            value={templateSize}
            onChange={(e) => setTemplateSize(Number(e.target.value))}
            className="rounded border border-parchment-100/15 bg-burgundy-900 px-1 py-0.5 font-mono text-[10px] text-parchment-100"
            aria-label="AoE size"
          >
            {[10, 15, 20, 30, 40].map((ft) => (
              <option key={ft} value={ft}>{ft}ft</option>
            ))}
          </select>
          <button
            type="button"
            onClick={() => setTemplateAngle((a) => (a + 45) % 360)}
            className="rounded bg-burgundy-850 p-1 text-parchment-300 hover:text-parchment-50"
            title="Rotate AoE 45°"
          >
            <RotateCw size={11} />
          </button>
          {(map.templates?.length ?? 0) > 0 && (
            <button
              type="button"
              onClick={() => onUpdateTemplate({ clear: true })}
              className="rounded bg-burgundy-850 p-1 text-rose-400 hover:bg-burgundy-600/30"
              title="Clear AoE templates"
            >
              <Trash2 size={11} />
            </button>
          )}
        </div>

        <div className="flex items-center gap-1">
          <select
            value={map.ambientEffect || 'none'}
            onChange={(e) => onUpdateSettings({ ambientEffect: e.target.value as AmbientEffect })}
            className="rounded border border-parchment-100/15 bg-burgundy-900 px-1.5 py-0.5 text-[10px] text-parchment-100"
            aria-label="Ambient overlay"
          >
            <option value="none">No FX</option>
            <option value="torch">Torch</option>
            <option value="rain">Rain</option>
            <option value="mist">Mist</option>
            <option value="water">Water</option>
          </select>

          <input
            ref={bgInputRef}
            type="file"
            accept="image/png,image/jpeg,image/webp,image/gif"
            className="hidden"
            onChange={async (e) => {
              const f = e.target.files?.[0];
              if (!f) return;
              const url = await processImageFile(f, { maxWidth: 960, maxHeight: 720, quality: 0.8 });
              onUpdateSettings({ customImageUrl: url });
            }}
          />
          <button
            type="button"
            onClick={() => bgInputRef.current?.click()}
            className="rounded bg-burgundy-850 p-1 text-parchment-300 hover:text-parchment-50"
            title="Upload custom battlemap image"
          >
            <ImagePlus size={11} />
          </button>

          <select
            value={biomePick}
            onChange={(e) => setBiomePick(e.target.value as MapBiome)}
            className="rounded border border-parchment-100/15 bg-burgundy-900 px-1 py-0.5 text-[10px] text-parchment-100"
            aria-label="Select battle map biome"
          >
            {MAP_BIOMES.map((b) => (
              <option key={b.id} value={b.id}>{b.label}</option>
            ))}
          </select>
          <button
            type="button"
            onClick={() => onGenerateMap(biomePick)}
            className="rounded bg-burgundy-850 p-1 text-parchment-300 hover:text-parchment-50"
            title="Regenerate map"
          >
            <RefreshCw size={11} />
          </button>
        </div>
      </div>

      {/* Initiative Strip with Condition Pills */}
      {combat?.active && (
        <div className="flex items-center gap-1 overflow-x-auto pb-0.5">
          <span className="shrink-0 rounded bg-burgundy-600 px-1.5 py-0.5 font-mono text-[10px] font-bold text-parchment-50">
            R{combat.round}
          </span>
          {combat.combatants.map((c, idx) => {
            const isActive = idx === combat.turnIndex;
            const isTargeted = c.entityId === targetedEnemyId || c.id === targetedEnemyId;
            return (
              <button
                key={c.id}
                type="button"
                onClick={() => c.kind === 'enemy' && c.alive && onTargetEnemy(c.id)}
                className={`flex shrink-0 items-center gap-1 rounded-md border px-2 py-0.5 text-[10px] transition ${
                  !c.alive
                    ? 'border-parchment-100/10 bg-burgundy-950/60 text-parchment-400 line-through opacity-45'
                    : isActive
                      ? 'border-rose-400 bg-burgundy-600/55 text-parchment-50'
                      : isTargeted
                        ? 'border-rose-500 bg-burgundy-800 text-parchment-50'
                        : 'border-parchment-100/15 bg-burgundy-850 text-parchment-300'
                }`}
              >
                <span className="font-mono opacity-75">{c.initiative}</span>
                <span className="font-medium">{c.name}</span>
                <span className="font-mono tabular-nums text-parchment-300">{c.hp}/{c.maxHp}</span>
                {(c.activeEffects?.length ?? 0) > 0 && (
                  <span className="rounded bg-rose-500/30 px-1 text-[9px] text-parchment-50">
                    {c.activeEffects![0].label.slice(0, 4)}
                  </span>
                )}
              </button>
            );
          })}
        </div>
      )}

      {/* Coordinate-Ruled SVG Grid + Corner Flourishes + Ambient FX Layer */}
      <div className="relative overflow-x-auto rounded-[2px] border border-parchment-100/24 bg-burgundy-950 p-1 shadow-[inset_0_2px_10px_rgba(0,0,0,0.65)]">
        <CornerFlourishes variant="dark" />
        {ambientClass && (
          <div className={`pointer-events-none absolute inset-0 z-10 ${ambientClass}`} aria-hidden="true" />
        )}
        <svg
          viewBox={`0 0 ${RULER + map.width * CELL} ${RULER + map.height * CELL}`}
          className="relative mx-auto block w-full select-none touch-manipulation"
          role="img"
          aria-label={`Tactical battle map: ${map.title}`}
        >
          {/* Coordinate Rulers */}
          <rect width={RULER + map.width * CELL} height={RULER + map.height * CELL} fill="#140B0E" />
          {Array.from({ length: map.width }).map((_, x) => (
            <text
              key={`cx_${x}`}
              x={RULER + x * CELL + CELL / 2}
              y={13}
              textAnchor="middle"
              fill="rgba(243,230,213,0.45)"
              fontSize="9"
              fontFamily="JetBrains Mono, monospace"
            >
              {COLS[x] || x}
            </text>
          ))}
          {Array.from({ length: map.height }).map((_, y) => (
            <text
              key={`cy_${y}`}
              x={10}
              y={RULER + y * CELL + CELL / 2 + 3}
              textAnchor="middle"
              fill="rgba(243,230,213,0.45)"
              fontSize="9"
              fontFamily="JetBrains Mono, monospace"
            >
              {y + 1}
            </text>
          ))}

          {/* Map Canvas */}
          <rect x={RULER} y={RULER} width={map.width * CELL} height={map.height * CELL} fill={palette.base} />
          {map.customImageUrl && (
            <image
              href={map.customImageUrl}
              x={RULER}
              y={RULER}
              width={map.width * CELL}
              height={map.height * CELL}
              preserveAspectRatio="xMidYMid slice"
              opacity={0.72}
            />
          )}

          {/* Grid Cells */}
          {Array.from({ length: map.height }).map((_, y) =>
            Array.from({ length: map.width }).map((__, x) => {
              const tile = tileLookup.get(`${x},${y}`);
              const terrain = tile?.type ?? 'floor';
              const reachable = isReachable(x, y);
              const isHover = hoverCell?.x === x && hoverCell?.y === y;
              const gx = RULER + x * CELL;
              const gy = RULER + y * CELL;
              return (
                <g
                  key={`${x},${y}`}
                  onClick={() => handleCellClick(x, y)}
                  onMouseEnter={() => setHoverCell({ x, y })}
                  onMouseLeave={() => setHoverCell(null)}
                  style={{ cursor: templateShape ? 'crosshair' : terrain === 'door' || (selectedToken && reachable) ? 'pointer' : 'default' }}
                >
                  <rect
                    x={gx}
                    y={gy}
                    width={CELL}
                    height={CELL}
                    fill={map.customImageUrl && terrain === 'floor' ? 'transparent' : TERRAIN_FILL[terrain]}
                    fillOpacity={terrain === 'door' && tile?.doorOpen ? 0.35 : 0.92}
                    stroke={palette.grid}
                    strokeWidth={0.85}
                  />
                  {terrain === 'pillar' && (
                    <circle cx={gx + CELL / 2} cy={gy + CELL / 2} r={CELL * 0.3} fill="#502a36" stroke="#180d11" strokeWidth={2} />
                  )}
                  {terrain === 'door' && (
                    <text x={gx + CELL / 2} y={gy + CELL / 2 + 3} textAnchor="middle" fill="#F3E6D5" fontSize="9" fontWeight="700">
                      {tile?.doorOpen === false ? 'LOCK' : 'OPEN'}
                    </text>
                  )}
                  {terrain === 'hazard' && (
                    <circle cx={gx + CELL / 2} cy={gy + CELL / 2} r={6} fill="#D45060" fillOpacity={0.6} />
                  )}
                  {terrain === 'difficult' && (
                    <path d={`M${gx + 8} ${gy + 32} L${gx + 32} ${gy + 8}`} stroke="#F3E6D5" strokeOpacity={0.22} strokeWidth={2} />
                  )}
                  {reachable && (
                    <rect
                      x={gx + 2}
                      y={gy + 2}
                      width={CELL - 4}
                      height={CELL - 4}
                      rx={4}
                      fill={isHover ? 'rgba(212,80,96,0.34)' : 'rgba(243,230,213,0.12)'}
                      stroke={isHover ? '#FFF9F2' : 'rgba(212,80,96,0.45)'}
                      strokeWidth={isHover ? 1.5 : 0.8}
                    />
                  )}
                </g>
              );
            }),
          )}

          {/* AoE Spell Area Templates */}
          {(map.templates ?? []).map(renderTemplateSvg)}

          {/* Token Clip Paths */}
          <defs>
            {map.tokens.map((tok) =>
              tok.portraitUrl ? (
                <clipPath key={`clip_${tok.id}`} id={`tok_clip_${tok.id}`}>
                  <circle cx={RULER + tok.x * CELL + CELL / 2} cy={RULER + tok.y * CELL + CELL / 2} r={14} />
                </clipPath>
              ) : null,
            )}
          </defs>

          {/* Tokens */}
          {map.tokens.map((tok: MapToken) => {
            if (!tok.alive) return null;
            const cx = RULER + tok.x * CELL + CELL / 2;
            const cy = RULER + tok.y * CELL + CELL / 2;
            const isSelected = tok.id === selectedTokenId;
            const isTarget = tok.kind === 'enemy' && tok.entityId === targetedEnemyId;
            const inAoE = affectedTokenIds.has(tok.id);
            const isTurn =
              activeCombatant &&
              (activeCombatant.entityId === tok.entityId || activeCombatant.id === tok.entityId);
            const hpPct = Math.max(0, Math.min(1, tok.hp / Math.max(1, tok.maxHp)));

            return (
              <g
                key={tok.id}
                onClick={(e) => {
                  e.stopPropagation();
                  handleCellClick(tok.x, tok.y);
                }}
                style={{ cursor: 'pointer' }}
              >
                {(isSelected || isTurn || isTarget || inAoE) && (
                  <circle
                    cx={cx}
                    cy={cy}
                    r={17}
                    fill="none"
                    stroke={inAoE ? '#FFF9F2' : isTarget ? '#D45060' : isSelected ? '#F3E6D5' : '#58B088'}
                    strokeWidth={2.2}
                    strokeDasharray={isTarget || inAoE ? '4 2' : undefined}
                  />
                )}
                {tok.portraitUrl ? (
                  <>
                    <circle cx={cx} cy={cy} r={14} fill={tok.color} />
                    <image
                      href={tok.portraitUrl}
                      x={cx - 14}
                      y={cy - 14}
                      width={28}
                      height={28}
                      preserveAspectRatio="xMidYMid slice"
                      clipPath={`url(#tok_clip_${tok.id})`}
                    />
                    <circle cx={cx} cy={cy} r={14} fill="none" stroke="#120A0D" strokeWidth={2} />
                  </>
                ) : (
                  <>
                    <circle cx={cx} cy={cy} r={14} fill={tok.color} stroke="#120A0D" strokeWidth={2} />
                    <text x={cx} y={cy + 4} textAnchor="middle" fill="#FFF9F2" fontSize="10" fontWeight="700">
                      {tok.label}
                    </text>
                  </>
                )}
                {tok.elevationFt ? (
                  <text x={cx + 12} y={cy - 11} fontSize="8" fill="#F3E6D5" fontFamily="JetBrains Mono, monospace">
                    +{tok.elevationFt}
                  </text>
                ) : null}
                <rect x={cx - 13} y={cy + 14} width={26} height={3.5} rx={1.5} fill="#120A0D" />
                <rect
                  x={cx - 13}
                  y={cy + 14}
                  width={26 * hpPct}
                  height={3.5}
                  rx={1.5}
                  fill={tok.kind === 'enemy' ? '#D45060' : hpPct > 0.4 ? '#58B088' : '#F3E6D5'}
                />
                <title>{`${tok.name} — HP ${tok.hp}/${tok.maxHp} · AC ${tok.ac}${inAoE ? ' (Inside AoE!)' : ''}`}</title>
              </g>
            );
          })}
        </svg>
      </div>

      {templateShape && (
        <div className="rounded-lg bg-burgundy-600/40 px-2.5 py-1 text-center text-[11px] font-medium text-parchment-50">
          Click any tile to place a {templateSize}ft {templateShape} template.
        </div>
      )}
    </div>
  );
}
