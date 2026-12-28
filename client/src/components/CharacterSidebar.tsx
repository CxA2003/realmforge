import { useRef, useState } from 'react';
import type {
  AbilityKey,
  Campaign,
  CampaignNote,
  Character,
  InventoryItem,
  JournalCategory,
  SkillKey,
} from '@realmforge/shared';
import {
  Backpack,
  BookOpen,
  Camera,
  Check,
  Copy,
  Flame,
  Heart,
  Minus,
  Moon,
  Pin,
  Plus,
  Shield,
  Sparkles,
  Sun,
  Swords,
  Trash2,
  Users,
  X,
  Zap,
} from 'lucide-react';
import { processImageFile } from '../lib/imageUpload';
import {
  ABILITY_KEYS,
  ABILITY_LABELS,
  abilityMod,
  CLASSES,
  fmtMod,
  ORIGIN_FEATS,
  profBonus,
  RACES,
  SKILLS,
} from '../lib/srdData';
import { HeroCrest } from './Artwork';
import { JournalView } from './JournalView';

export type SideTab = 'sheet' | 'combat' | 'journal' | 'bag' | 'party';

const QUICK_EFFECTS = [
  { label: 'Bless', kind: 'buff' as const, attackBonusDice: '1d4', saveBonusDice: '1d4', durationRounds: 10, concentration: true },
  { label: 'Shield', kind: 'buff' as const, acBonus: 5, durationRounds: 1 },
  { label: 'Prone', kind: 'condition' as const, disadvantageAttacks: true },
  { label: 'Poisoned', kind: 'condition' as const, disadvantageAttacks: true },
  { label: 'Frightened', kind: 'condition' as const, disadvantageAttacks: true },
];

export function CharacterSidebar({
  tab,
  onTabChange,
  character,
  campaign,
  notes,
  presence,
  targetedEnemyId,
  onRollSkill,
  onRollSave,
  onRest,
  onAttack,
  onCastSpell,
  onAddItem,
  onUpdateItem,
  onDeleteItem,
  onUpdatePortrait,
  onAdjustResource,
  onAddCustomWeapon,
  onAddCustomSpell,
  onAddCustomFeature,
  onUpdateFlatBonuses,
  onPinToHotbar,
  onApplyEffect,
  onRemoveEffect,
  onCreateNote,
  onUpdateNote,
  onDeleteNote,
  onExpandJournal,
}: {
  tab: SideTab;
  onTabChange: (t: SideTab) => void;
  character: Character | null;
  campaign: Campaign;
  notes: CampaignNote[];
  presence: Array<{ playerId: string; playerName: string }>;
  targetedEnemyId: string | null;
  onRollSkill: (skill: SkillKey) => void;
  onRollSave: (ability: AbilityKey) => void;
  onRest: (type: 'short' | 'long') => void;
  onAttack: (weaponId: string) => void;
  onCastSpell: (spellId: string) => void;
  onAddItem: (name: string, category: InventoryItem['category']) => void;
  onUpdateItem: (itemId: string, patch: Partial<InventoryItem>) => void;
  onDeleteItem: (itemId: string) => void;
  onUpdatePortrait: (portraitUrl: string) => void;
  onAdjustResource: (delta: number) => void;
  onAddCustomWeapon: (name: string, damageDice: string, damageType: string) => void;
  onAddCustomSpell: (name: string, level: number, damageDice: string) => void;
  onAddCustomFeature: (name: string, description: string) => void;
  onUpdateFlatBonuses: (patch: { ac?: number; hp?: number; speed?: number }) => void;
  onPinToHotbar: (label: string, kind: 'weapon' | 'spell' | 'skill' | 'save' | 'resource', refId?: string) => void;
  onApplyEffect: (eff: (typeof QUICK_EFFECTS)[number]) => void;
  onRemoveEffect: (removeId: string) => void;
  onCreateNote: (payload: {
    category: JournalCategory;
    questTier?: 'main' | 'secondary';
    title: string;
    bodyMd: string;
    pinned?: boolean;
    visibility?: 'party' | 'dm';
  }) => void;
  onUpdateNote: (id: string, patch: Partial<CampaignNote>) => void;
  onDeleteNote: (id: string) => void;
  onExpandJournal: () => void;
}) {
  const [newItemName, setNewItemName] = useState('');
  const [newItemCat, setNewItemCat] = useState<InventoryItem['category']>('gear');
  const [bagFilter, setBagFilter] = useState<'all' | 'weapon' | 'armor' | 'potion' | 'gear'>('all');
  const [selectedItem, setSelectedItem] = useState<InventoryItem | null>(null);
  const [copied, setCopied] = useState(false);

  // Freeform Homebrew Forms
  const [showCustomWeapon, setShowCustomWeapon] = useState(false);
  const [cwName, setCwName] = useState('');
  const [cwDice, setCwDice] = useState('1d8');
  const [cwType, setCwType] = useState('slashing');

  const [showCustomSpell, setShowCustomSpell] = useState(false);
  const [csName, setCsName] = useState('');
  const [csLvl, setCsLvl] = useState(1);
  const [csDice, setCsDice] = useState('2d6');

  const [showCustomFeat, setShowCustomFeat] = useState(false);
  const [cfName, setCfName] = useState('');
  const [cfDesc, setCfDesc] = useState('');

  const portraitRef = useRef<HTMLInputElement>(null);

  const livingEnemies = (campaign.combat?.combatants ?? []).filter(
    (c) => c.kind === 'enemy' && c.alive,
  );
  const selectedEnemy =
    livingEnemies.find((e) => e.id === targetedEnemyId) || livingEnemies[0] || null;

  const copyInvite = async () => {
    try {
      await navigator.clipboard.writeText(`${window.location.origin}/?join=${campaign.inviteCode}`);
    } catch {
      // ignore
    }
    setCopied(true);
    window.setTimeout(() => setCopied(false), 1800);
  };

  const filteredItems = (character?.inventory ?? []).filter((it) => {
    if (bagFilter === 'all') return true;
    const inferred =
      it.category ||
      (/potion|vial|elixir|salve/i.test(it.name)
        ? 'potion'
        : /mail|armor|shield|leather/i.test(it.name)
          ? 'armor'
          : /sword|bow|axe|dagger|mace|chain|staff/i.test(it.name)
            ? 'weapon'
            : 'gear');
    return inferred === bagFilter;
  });

  const hpPct = character ? Math.max(0, Math.min(100, (character.hp / Math.max(1, character.maxHp)) * 100)) : 100;

  return (
    <aside className="panel-bevel flex h-full min-h-[300px] flex-col overflow-hidden">
      {/* 5-Tab Info Dock Header with Q/E Keycap Hint */}
      <div className="grid grid-cols-5 border-b border-parchment-100/15 bg-burgundy-950/80">
        {([
          ['sheet', 'Sheet', Shield],
          ['combat', 'Combat', Swords],
          ['journal', 'Journal', BookOpen],
          ['bag', 'Bag', Backpack],
          ['party', 'Party', Users],
        ] as const).map(([id, label, Icon]) => (
          <button
            key={id}
            type="button"
            onClick={() => onTabChange(id)}
            className={`flex flex-col items-center justify-center gap-0.5 py-2 text-[10px] font-semibold transition ${
              tab === id
                ? 'border-b-2 border-rose-500 bg-burgundy-600/25 text-parchment-50'
                : 'text-parchment-300 hover:text-parchment-50'
            }`}
          >
            <Icon size={13} className={tab === id ? 'text-rose-400' : ''} />
            <span>{label}</span>
          </button>
        ))}
      </div>

      <div className="flex-1 overflow-y-auto p-3.5">
        {!character && tab !== 'party' && tab !== 'journal' ? (
          <p className="text-xs text-parchment-300">No hero linked to this campaign yet.</p>
        ) : null}

        {/* SHEET TAB */}
        {character && tab === 'sheet' && (
          <div className="space-y-3.5">
            <div className="flex items-center gap-3">
              <div className="relative">
                <HeroCrest
                  classId={character.classId}
                  color={character.portraitColor}
                  size="md"
                  name={character.name}
                  portraitUrl={character.portraitUrl}
                />
                <input
                  ref={portraitRef}
                  type="file"
                  accept="image/png,image/jpeg,image/webp,image/gif"
                  className="hidden"
                  onChange={async (e) => {
                    const f = e.target.files?.[0];
                    if (!f) return;
                    const url = await processImageFile(f, { maxWidth: 384, maxHeight: 384, square: true, quality: 0.85 });
                    onUpdatePortrait(url);
                  }}
                />
                <button
                  type="button"
                  onClick={() => portraitRef.current?.click()}
                  className="absolute -bottom-1 -right-1 flex h-5 w-5 items-center justify-center rounded-full border border-rose-400/70 bg-burgundy-950 text-parchment-100 hover:bg-burgundy-600"
                  title="Change hero portrait"
                  aria-label="Change hero portrait"
                >
                  <Camera size={10} />
                </button>
              </div>
              <div className="min-w-0 flex-1">
                <h3 className="truncate font-display text-sm font-bold text-parchment-50">{character.name}</h3>
                <p className="text-[11px] text-rose-400">
                  Lv{character.level} {RACES[character.race].name} {CLASSES[character.classId].name}
                  {character.subclass ? ` · ${character.subclass}` : ''}
                </p>
                {/* Compact HP bar */}
                <div className="mt-1 h-1.5 w-full overflow-hidden rounded-full bg-burgundy-950">
                  <div className="h-full rounded-full bg-rose-500 transition-all" style={{ width: `${hpPct}%` }} />
                </div>
                {character.originFeat && ORIGIN_FEATS[character.originFeat] && (
                  <p className="mt-0.5 text-[10px] text-parchment-300">
                    Feat: {ORIGIN_FEATS[character.originFeat].name}
                  </p>
                )}
              </div>
            </div>

            {/* Vitals */}
            <div className="grid grid-cols-3 gap-1.5">
              <div className="rounded-lg bg-burgundy-850 p-2 text-center">
                <div className="flex items-center justify-center gap-1 text-[9px] uppercase text-parchment-400">
                  <Heart size={10} className="text-rose-400" /> HP
                </div>
                <div className="font-mono text-sm font-bold text-parchment-50 tabular-nums">
                  {character.hp}/{character.maxHp}
                </div>
              </div>
              <div className="rounded-lg bg-burgundy-850 p-2 text-center">
                <div className="flex items-center justify-center gap-1 text-[9px] uppercase text-parchment-400">
                  <Shield size={10} className="text-parchment-200" /> AC
                </div>
                <div className="font-mono text-sm font-bold text-parchment-50 tabular-nums">
                  {character.armorClass + (character.flatBonuses?.ac ?? 0)}
                </div>
              </div>
              <div className="rounded-lg bg-burgundy-850 p-2 text-center">
                <div className="flex items-center justify-center gap-1 text-[9px] uppercase text-parchment-400">
                  <Zap size={10} className="text-rose-400" /> Speed
                </div>
                <div className="font-mono text-sm font-bold text-parchment-50 tabular-nums">
                  {character.speed + (character.flatBonuses?.speed ?? 0)}ft
                </div>
              </div>
            </div>

            {/* Active Conditions & Buffs */}
            <div className="space-y-1.5 rounded-xl border border-parchment-100/12 bg-burgundy-850/70 p-2.5">
              <div className="text-[10px] font-semibold uppercase tracking-wider text-parchment-300">
                Conditions &amp; Buffs
              </div>
              {(character.activeEffects?.length ?? 0) > 0 && (
                <div className="flex flex-wrap gap-1">
                  {character.activeEffects!.map((eff) => (
                    <button
                      key={eff.id}
                      type="button"
                      onClick={() => onRemoveEffect(eff.id)}
                      className={`inline-flex items-center gap-1 rounded-full px-2 py-0.5 text-[10px] font-semibold ${
                        eff.kind === 'buff'
                          ? 'bg-emerald-500/20 text-emerald-500'
                          : 'bg-burgundy-600/60 text-parchment-50'
                      }`}
                      title="Click to remove"
                    >
                      {eff.label}
                      {eff.durationRounds ? ` (${eff.durationRounds})` : ''}
                      {eff.concentration ? ' · C' : ''}
                      <X size={9} />
                    </button>
                  ))}
                </div>
              )}
              <div className="flex flex-wrap gap-1">
                {QUICK_EFFECTS.map((ef) => (
                  <button
                    key={ef.label}
                    type="button"
                    onClick={() => onApplyEffect(ef)}
                    className="rounded-md border border-parchment-100/15 bg-burgundy-950 px-1.5 py-0.5 text-[10px] text-parchment-300 hover:border-rose-500/60 hover:text-parchment-50"
                  >
                    + {ef.label}
                  </button>
                ))}
              </div>
            </div>

            {/* Class Resource Tracker */}
            {character.classResource && (
              <div className="flex items-center justify-between rounded-xl border border-rose-500/30 bg-burgundy-600/20 px-3 py-2">
                <div>
                  <div className="text-[11px] font-semibold text-parchment-50">
                    {character.classResource.name}
                  </div>
                  <div className="text-[10px] text-parchment-300">
                    Recharges on {character.classResource.recharge} rest
                  </div>
                </div>
                <div className="flex items-center gap-1.5">
                  <button
                    type="button"
                    onClick={() => onAdjustResource(-1)}
                    className="rounded border border-parchment-100/20 bg-burgundy-950 p-1 text-parchment-100 hover:border-rose-400"
                    aria-label="Spend resource"
                  >
                    <Minus size={11} />
                  </button>
                  <span className="min-w-[34px] text-center font-mono text-xs font-bold text-parchment-50 tabular-nums">
                    {character.classResource.current}/{character.classResource.max}
                  </span>
                  <button
                    type="button"
                    onClick={() => onAdjustResource(1)}
                    className="rounded border border-parchment-100/20 bg-burgundy-950 p-1 text-parchment-100 hover:border-rose-400"
                    aria-label="Restore resource"
                  >
                    <Plus size={11} />
                  </button>
                </div>
              </div>
            )}

            {/* Rest Controls */}
            <div className="grid grid-cols-2 gap-1.5">
              <button
                type="button"
                onClick={() => onRest('short')}
                className="inline-flex items-center justify-center gap-1 rounded-lg border border-parchment-100/15 bg-burgundy-850 px-2 py-1.5 text-[11px] text-parchment-100 hover:border-rose-400/50"
              >
                <Sun size={11} className="text-rose-400" />
                Short ({character.hitDiceRemaining}d{character.hitDie})
              </button>
              <button
                type="button"
                onClick={() => onRest('long')}
                className="inline-flex items-center justify-center gap-1 rounded-lg bg-burgundy-600/40 px-2 py-1.5 text-[11px] text-parchment-50 hover:bg-burgundy-600/70"
              >
                <Moon size={11} />
                Long Rest
              </button>
            </div>

            {/* Abilities */}
            <div className="grid grid-cols-3 gap-1.5">
              {ABILITY_KEYS.map((key) => {
                const score = character.abilities[key];
                const mod = abilityMod(score);
                const prof = character.savingThrowProficiencies.includes(key);
                return (
                  <button
                    key={key}
                    type="button"
                    onClick={() => onRollSave(key)}
                    className={`rounded-lg border p-1.5 text-center transition hover:border-rose-400 ${
                      prof ? 'border-rose-500/45 bg-burgundy-600/25' : 'border-parchment-100/12 bg-burgundy-850'
                    }`}
                    title={`Roll ${ABILITY_LABELS[key]} save`}
                  >
                    <div className="text-[9px] font-semibold uppercase text-parchment-300">{key}</div>
                    <div className="font-mono text-sm font-bold text-parchment-50 tabular-nums">{fmtMod(mod)}</div>
                    <div className="font-mono text-[9px] text-parchment-400 tabular-nums">{score}</div>
                  </button>
                );
              })}
            </div>

            {/* Freeform Flat Modifiers & Homebrew Features */}
            <div className="space-y-2 rounded-xl border border-parchment-100/12 bg-burgundy-850/60 p-2.5">
              <div className="flex items-center justify-between">
                <span className="text-[10px] font-semibold uppercase text-parchment-300">
                  Homebrew Modifiers &amp; Traits
                </span>
                <button
                  type="button"
                  onClick={() => setShowCustomFeat((v) => !v)}
                  className="text-[10px] font-semibold text-rose-400 hover:underline"
                >
                  + Feature
                </button>
              </div>
              <div className="grid grid-cols-3 gap-1.5 text-[10px]">
                <label className="flex items-center justify-between rounded bg-burgundy-950 px-2 py-1">
                  <span className="text-parchment-400">AC+</span>
                  <input
                    type="number"
                    value={character.flatBonuses?.ac ?? 0}
                    onChange={(e) => onUpdateFlatBonuses({ ac: Number(e.target.value) })}
                    className="w-8 bg-transparent text-right font-mono text-parchment-50"
                  />
                </label>
                <label className="flex items-center justify-between rounded bg-burgundy-950 px-2 py-1">
                  <span className="text-parchment-400">SPD+</span>
                  <input
                    type="number"
                    value={character.flatBonuses?.speed ?? 0}
                    onChange={(e) => onUpdateFlatBonuses({ speed: Number(e.target.value) })}
                    className="w-8 bg-transparent text-right font-mono text-parchment-50"
                  />
                </label>
                <label className="flex items-center justify-between rounded bg-burgundy-950 px-2 py-1">
                  <span className="text-parchment-400">HP+</span>
                  <input
                    type="number"
                    value={character.flatBonuses?.hp ?? 0}
                    onChange={(e) => onUpdateFlatBonuses({ hp: Number(e.target.value) })}
                    className="w-8 bg-transparent text-right font-mono text-parchment-50"
                  />
                </label>
              </div>
              {showCustomFeat && (
                <form
                  onSubmit={(e) => {
                    e.preventDefault();
                    if (!cfName.trim()) return;
                    onAddCustomFeature(cfName.trim(), cfDesc.trim());
                    setCfName('');
                    setCfDesc('');
                    setShowCustomFeat(false);
                  }}
                  className="space-y-1.5"
                >
                  <input
                    type="text"
                    value={cfName}
                    onChange={(e) => setCfName(e.target.value)}
                    placeholder="Feature name"
                    className="w-full rounded bg-burgundy-950 px-2 py-1 text-xs text-parchment-50"
                  />
                  <input
                    type="text"
                    value={cfDesc}
                    onChange={(e) => setCfDesc(e.target.value)}
                    placeholder="Effect summary"
                    className="w-full rounded bg-burgundy-950 px-2 py-1 text-xs text-parchment-50"
                  />
                  <button type="submit" className="rounded bg-burgundy-600 px-2.5 py-1 text-[10px] font-semibold text-parchment-50">
                    Save Trait
                  </button>
                </form>
              )}
              {(character.customFeatures ?? []).map((f) => (
                <div key={f.id} className="rounded bg-burgundy-950/70 px-2 py-1 text-[10px]">
                  <strong className="text-rose-300">{f.name}:</strong>{' '}
                  <span className="text-parchment-300">{f.description}</span>
                </div>
              ))}
            </div>

            {/* Skills */}
            <div className="space-y-0.5">
              <div className="mb-1 text-[10px] font-semibold uppercase tracking-wider text-parchment-400">
                Skills (click to roll)
              </div>
              {(Object.keys(SKILLS) as SkillKey[])
                .filter((skill) => !SKILLS[skill].optional || character.useOptionalSkills || character.skillProficiencies.includes(skill))
                .map((skill) => {
                  const def = SKILLS[skill];
                  const isProf = character.skillProficiencies.includes(skill);
                  const mod = abilityMod(character.abilities[def.ability]) + (isProf ? profBonus(character.level) : 0);
                  return (
                    <div key={skill} className="group flex items-center justify-between rounded-md px-1.5 py-1 text-xs hover:bg-burgundy-850">
                      <button
                        type="button"
                        onClick={() => onRollSkill(skill)}
                        className="flex flex-1 items-center justify-between text-left"
                      >
                        <span className="flex items-center gap-2 text-parchment-100">
                          <span className={`h-2 w-2 rounded-full ${isProf ? 'bg-rose-400' : 'bg-burgundy-800'}`} />
                          {def.label}
                          <span className="text-[9px] uppercase text-parchment-400">{def.ability}</span>
                        </span>
                        <span className="font-mono font-semibold text-parchment-50 tabular-nums">{fmtMod(mod)}</span>
                      </button>
                      <button
                        type="button"
                        onClick={() => onPinToHotbar(def.label, 'skill', skill)}
                        className="ml-1.5 text-parchment-400 opacity-0 hover:text-rose-400 group-hover:opacity-100 focus-visible:opacity-100"
                        title="Pin to Hotbar"
                      >
                        <Pin size={10} />
                      </button>
                    </div>
                  );
                })}
            </div>
          </div>
        )}

        {/* COMBAT TAB */}
        {character && tab === 'combat' && (
          <div className="space-y-3.5">
            <div className="rounded-xl border border-parchment-100/15 bg-burgundy-850 p-2.5">
              <div className="text-[10px] font-semibold uppercase text-parchment-400">Active Target</div>
              {selectedEnemy ? (
                <div className="mt-1 flex items-center justify-between">
                  <span className="text-xs font-semibold text-rose-400">{selectedEnemy.name}</span>
                  <span className="font-mono text-xs text-parchment-100 tabular-nums">
                    {selectedEnemy.hp}/{selectedEnemy.maxHp} · AC {selectedEnemy.ac}
                  </span>
                </div>
              ) : (
                <p className="mt-1 text-[11px] text-parchment-400">Start an encounter from the map to attack.</p>
              )}
            </div>

            <div>
              <div className="mb-1.5 flex items-center justify-between">
                <span className="text-[10px] font-semibold uppercase text-parchment-400">Weapons</span>
                <button
                  type="button"
                  onClick={() => setShowCustomWeapon((v) => !v)}
                  className="text-[10px] font-semibold text-rose-400 hover:underline"
                >
                  + Custom Weapon
                </button>
              </div>
              {showCustomWeapon && (
                <form
                  onSubmit={(e) => {
                    e.preventDefault();
                    if (!cwName.trim()) return;
                    onAddCustomWeapon(cwName.trim(), cwDice, cwType);
                    setCwName('');
                    setShowCustomWeapon(false);
                  }}
                  className="mb-2 space-y-1.5 rounded-lg bg-burgundy-850 p-2"
                >
                  <input value={cwName} onChange={(e) => setCwName(e.target.value)} placeholder="Weapon name" className="w-full rounded bg-burgundy-950 px-2 py-1 text-xs text-parchment-50" />
                  <div className="grid grid-cols-2 gap-1.5">
                    <input value={cwDice} onChange={(e) => setCwDice(e.target.value)} placeholder="1d8" className="rounded bg-burgundy-950 px-2 py-1 font-mono text-xs text-parchment-50" />
                    <input value={cwType} onChange={(e) => setCwType(e.target.value)} placeholder="slashing" className="rounded bg-burgundy-950 px-2 py-1 text-xs text-parchment-50" />
                  </div>
                  <button type="submit" className="rounded bg-burgundy-600 px-2.5 py-1 text-[10px] font-semibold text-parchment-50">Add Weapon</button>
                </form>
              )}
              <div className="space-y-1.5">
                {character.weapons.map((w) => (
                  <div key={w.id} className="group flex items-center gap-1 rounded-[3px] border border-parchment-100/16 bg-burgundy-850 p-2">
                    <button
                      type="button"
                      disabled={!selectedEnemy}
                      onClick={() => onAttack(w.id)}
                      className="flex flex-1 items-center justify-between text-left disabled:opacity-50"
                    >
                      <div>
                        <div className="flex items-center gap-1.5 text-xs font-semibold text-parchment-50">
                          <Swords size={12} className="text-rose-400" /> {w.name}
                        </div>
                        <div className="text-[10px] text-parchment-400">{w.damageDice} {w.damageType} · {w.rangeFeet}ft</div>
                      </div>
                      <span className="btn-tactile border border-rose-400/40 bg-burgundy-600 px-2 py-0.5 text-[10px] font-semibold text-parchment-50">Strike</span>
                    </button>
                    <button
                      type="button"
                      onClick={() => onPinToHotbar(w.name, 'weapon', w.id)}
                      className="rounded-[2px] p-1 text-parchment-400 opacity-0 hover:text-rose-400 group-hover:opacity-100 focus-visible:opacity-100"
                      title="Pin to Hotbar"
                    >
                      <Pin size={11} />
                    </button>
                  </div>
                ))}
              </div>
            </div>

            <div>
              <div className="mb-1.5 flex items-center justify-between">
                <span className="text-[10px] font-semibold uppercase text-parchment-400">Spells</span>
                <button
                  type="button"
                  onClick={() => setShowCustomSpell((v) => !v)}
                  className="text-[10px] font-semibold text-rose-400 hover:underline"
                >
                  + Custom Spell
                </button>
              </div>
              {showCustomSpell && (
                <form
                  onSubmit={(e) => {
                    e.preventDefault();
                    if (!csName.trim()) return;
                    onAddCustomSpell(csName.trim(), csLvl, csDice);
                    setCsName('');
                    setShowCustomSpell(false);
                  }}
                  className="mb-2 space-y-1.5 rounded-lg bg-burgundy-850 p-2"
                >
                  <input value={csName} onChange={(e) => setCsName(e.target.value)} placeholder="Spell name" className="w-full rounded bg-burgundy-950 px-2 py-1 text-xs text-parchment-50" />
                  <div className="grid grid-cols-2 gap-1.5">
                    <input type="number" min={0} max={9} value={csLvl} onChange={(e) => setCsLvl(Number(e.target.value))} className="rounded bg-burgundy-950 px-2 py-1 font-mono text-xs text-parchment-50" />
                    <input value={csDice} onChange={(e) => setCsDice(e.target.value)} placeholder="2d6" className="rounded bg-burgundy-950 px-2 py-1 font-mono text-xs text-parchment-50" />
                  </div>
                  <button type="submit" className="rounded bg-burgundy-600 px-2.5 py-1 text-[10px] font-semibold text-parchment-50">Add Spell</button>
                </form>
              )}
              {character.spellSlots.length > 0 && (
                <div className="mb-2 flex flex-wrap gap-2">
                  {character.spellSlots.map((slot) => (
                    <div key={slot.level} className="flex items-center gap-1 text-[10px] text-parchment-200">
                      <span>L{slot.level}:</span>
                      {Array.from({ length: slot.max }).map((_, i) => (
                        <span
                          key={i}
                          className={`h-2.5 w-2.5 rounded-full border border-rose-400 ${
                            i < slot.max - slot.used ? 'bg-rose-400' : 'bg-transparent'
                          }`}
                        />
                      ))}
                    </div>
                  ))}
                </div>
              )}
              <div className="space-y-1.5">
                {character.spells.map((s) => (
                  <div key={s.id} className="group flex items-center gap-1 rounded-[3px] border border-parchment-100/16 bg-burgundy-850 p-2">
                    <button type="button" onClick={() => onCastSpell(s.id)} className="flex flex-1 items-center justify-between text-left">
                      <div>
                        <div className="flex items-center gap-1 text-xs font-semibold text-parchment-50">
                          {s.level === 0 ? <Flame size={11} className="text-rose-400" /> : <Sparkles size={11} className="text-rose-300" />}
                          {s.name}
                          {s.source === 'homebrew' && <span className="bg-burgundy-600/50 px-1 text-[9px]">HB</span>}
                        </div>
                        <div className="text-[10px] text-parchment-400">{s.damageDice || s.healDice || s.school}</div>
                      </div>
                      <span className="btn-tactile border border-rose-400/40 bg-burgundy-600/60 px-2 py-0.5 text-[10px] font-semibold text-parchment-50">Cast</span>
                    </button>
                    <button
                      type="button"
                      onClick={() => onPinToHotbar(s.name, 'spell', s.id)}
                      className="rounded-[2px] p-1 text-parchment-400 opacity-0 hover:text-rose-400 group-hover:opacity-100 focus-visible:opacity-100"
                      title="Pin to Hotbar"
                    >
                      <Pin size={11} />
                    </button>
                  </div>
                ))}
              </div>
            </div>
          </div>
        )}

        {/* JOURNAL TAB */}
        {tab === 'journal' && (
          <JournalView
            campaignTitle={campaign.title}
            notes={notes}
            expanded={false}
            onToggleExpand={onExpandJournal}
            onCreate={onCreateNote}
            onUpdate={onUpdateNote}
            onDelete={onDeleteNote}
          />
        )}

        {/* BAG TAB — 2-Column Inventory Grid & Quick-Action Drawer */}
        {character && tab === 'bag' && (
          <div className="space-y-3">
            <div className="flex items-center justify-between rounded-xl border border-rose-500/30 bg-burgundy-600/20 px-3 py-2">
              <span className="text-xs font-semibold text-parchment-100">Gold Pouch</span>
              <span className="font-mono text-sm font-bold text-parchment-50 tabular-nums">{character.gold} gp</span>
            </div>

            <div className="flex flex-wrap gap-1">
              {(['all', 'weapon', 'armor', 'potion', 'gear'] as const).map((cat) => (
                <button
                  key={cat}
                  type="button"
                  onClick={() => setBagFilter(cat)}
                  className={`rounded-full px-2 py-0.5 text-[10px] font-semibold capitalize ${
                    bagFilter === cat ? 'bg-burgundy-600 text-parchment-50' : 'bg-burgundy-850 text-parchment-300'
                  }`}
                >
                  {cat}
                </button>
              ))}
            </div>

            <form
              onSubmit={(e) => {
                e.preventDefault();
                if (!newItemName.trim()) return;
                onAddItem(newItemName.trim(), newItemCat);
                setNewItemName('');
              }}
              className="flex gap-1.5"
            >
              <input
                type="text"
                value={newItemName}
                onChange={(e) => setNewItemName(e.target.value)}
                placeholder="Add loot..."
                className="min-w-0 flex-1 rounded-lg border border-parchment-100/15 bg-burgundy-950 px-2.5 py-1.5 text-xs text-parchment-50"
              />
              <select
                value={newItemCat}
                onChange={(e) => setNewItemCat(e.target.value as InventoryItem['category'])}
                className="rounded-lg border border-parchment-100/15 bg-burgundy-950 px-1.5 text-[10px] text-parchment-100"
              >
                <option value="gear">Gear</option>
                <option value="weapon">Wpn</option>
                <option value="armor">Arm</option>
                <option value="potion">Pot</option>
              </select>
              <button type="submit" className="rounded-lg bg-burgundy-600 px-2.5 py-1.5 text-parchment-50 hover:bg-burgundy-500">
                <Plus size={13} />
              </button>
            </form>

            <div className="grid grid-cols-2 gap-2">
              {filteredItems.map((item) => (
                <button
                  key={item.id}
                  type="button"
                  onClick={() => setSelectedItem(item)}
                  className={`flex flex-col rounded-[3px] border p-2.5 text-left transition ${
                    selectedItem?.id === item.id
                      ? 'border-rose-400 bg-burgundy-800'
                      : 'border-parchment-100/14 bg-burgundy-850 hover:border-rose-500/45'
                  }`}
                >
                  <div className="flex w-full items-center justify-between gap-1">
                    <span className="truncate text-xs font-semibold text-parchment-50">{item.name}</span>
                    <span className="font-mono text-[10px] text-rose-400">×{item.qty}</span>
                  </div>
                  {item.equipped && <span className="mt-0.5 text-[9px] font-bold uppercase text-emerald-500">Equipped</span>}
                </button>
              ))}
            </div>

            {/* Slide-Up Item Detail Drawer */}
            {selectedItem && (
              <div className="rounded-xl border border-rose-500/40 bg-burgundy-950 p-3">
                <div className="flex items-start justify-between">
                  <div>
                    <div className="text-xs font-bold text-parchment-50">{selectedItem.name}</div>
                    <div className="text-[10px] text-parchment-400">
                      Qty {selectedItem.qty} · {selectedItem.weight} lb {selectedItem.notes ? `· ${selectedItem.notes}` : ''}
                    </div>
                  </div>
                  <button type="button" onClick={() => setSelectedItem(null)} className="text-parchment-400 hover:text-parchment-50">
                    <X size={13} />
                  </button>
                </div>
                <div className="mt-2 flex gap-1.5">
                  <button
                    type="button"
                    onClick={() => {
                      onUpdateItem(selectedItem.id, { equipped: !selectedItem.equipped });
                      setSelectedItem({ ...selectedItem, equipped: !selectedItem.equipped });
                    }}
                    className="flex-1 rounded-lg bg-burgundy-600 py-1 text-[11px] font-semibold text-parchment-50"
                  >
                    {selectedItem.equipped ? 'Unequip' : 'Equip / Use'}
                  </button>
                  <button
                    type="button"
                    onClick={() => {
                      onDeleteItem(selectedItem.id);
                      setSelectedItem(null);
                    }}
                    className="rounded-lg border border-rose-500/40 px-2.5 py-1 text-rose-400 hover:bg-burgundy-600/20"
                    title="Drop item"
                  >
                    <Trash2 size={12} />
                  </button>
                </div>
              </div>
            )}
          </div>
        )}

        {/* PARTY TAB */}
        {tab === 'party' && (
          <div className="space-y-3.5">
            <div className="rounded-xl border border-rose-500/30 bg-burgundy-850 p-3">
              <div className="text-[10px] font-semibold uppercase tracking-wider text-parchment-300">
                Invite Friends (Free · Unlimited)
              </div>
              <div className="mt-1.5 flex items-center justify-between gap-2">
                <span className="font-mono text-lg font-bold tracking-widest text-parchment-50">
                  {campaign.inviteCode}
                </span>
                <button
                  type="button"
                  onClick={copyInvite}
                  className="inline-flex items-center gap-1 rounded-lg bg-burgundy-600 px-3 py-1.5 text-xs font-semibold text-parchment-50 hover:bg-burgundy-500"
                >
                  {copied ? <Check size={13} /> : <Copy size={13} />}
                  {copied ? 'Copied!' : 'Copy Link'}
                </button>
              </div>
            </div>

            <div className="space-y-2">
              {campaign.members.map((m) => {
                const online = presence.some((p) => p.playerId === m.playerId);
                return (
                  <div key={m.playerId} className="flex items-center gap-2.5 rounded-xl border border-parchment-100/12 bg-burgundy-850 p-2.5">
                    <HeroCrest classId={m.classId} color={m.portraitColor} size="sm" name={m.characterName} portraitUrl={m.portraitUrl} />
                    <div className="min-w-0 flex-1">
                      <div className="flex items-center gap-1.5">
                        <span className="truncate text-xs font-semibold text-parchment-50">{m.characterName}</span>
                        <span className={`h-2 w-2 rounded-full ${online ? 'bg-emerald-500' : 'bg-burgundy-700'}`} />
                      </div>
                      <div className="text-[10px] text-parchment-400">
                        {m.playerName} · Lv{m.level} {CLASSES[m.classId].name}
                      </div>
                    </div>
                  </div>
                );
              })}
            </div>
          </div>
        )}
      </div>
    </aside>
  );
}
