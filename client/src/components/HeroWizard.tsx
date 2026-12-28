import { useRef, useState } from 'react';
import type {
  AbilityKey,
  AbilityScores,
  BackgroundId,
  Character,
  ClassId,
  EquipmentPackId,
  OriginFeatId,
  RaceId,
  RulesEra,
  SkillKey,
} from '@realmforge/shared';
import { Dices, ImagePlus, Sparkles, Trash2, X } from 'lucide-react';
import { api } from '../lib/api';
import { processImageFile } from '../lib/imageUpload';
import {
  ABILITY_KEYS,
  ABILITY_LABELS,
  abilityMod,
  ALIGNMENTS,
  BACKGROUNDS,
  CLASSES,
  computePointBuyCost,
  EQUIPMENT_PACKS,
  fmtMod,
  getSpellsForClass,
  OPTIONAL_SKILL_KEYS,
  ORIGIN_FEATS,
  RACES,
  SKILLS,
  STANDARD_ARRAY,
} from '../lib/srdData';
import { HeroCrest } from './Artwork';

function roll4d6DropLowest(): number {
  const rolls = Array.from({ length: 4 }, () => Math.floor(Math.random() * 6) + 1);
  rolls.sort((a, b) => b - a);
  return rolls[0] + rolls[1] + rolls[2];
}

export function HeroWizard({
  onClose,
  onCreated,
}: {
  onClose: () => void;
  onCreated: (hero: Character) => void;
}) {
  const [step, setStep] = useState<1 | 2 | 3 | 4>(1);
  const [name, setName] = useState('');
  const [alignment, setAlignment] = useState<string>('Neutral Good');
  const [rulesEra, setRulesEra] = useState<RulesEra>('2024');
  const [portraitUrl, setPortraitUrl] = useState<string | undefined>(undefined);
  const [uploading, setUploading] = useState(false);

  const [race, setRace] = useState<RaceId>('human');
  const [raceFilter, setRaceFilter] = useState<'all' | 'srd' | 'expanded'>('all');

  const [classId, setClassId] = useState<ClassId>('fighter');
  const [classFilter, setClassFilter] = useState<'all' | 'srd' | 'homebrew'>('all');
  const [subclass, setSubclass] = useState<string>(CLASSES.fighter.subclasses[0] || '');

  const [background, setBackground] = useState<BackgroundId>('soldier');
  const [bgFilter, setBgFilter] = useState<'all' | 'srd' | 'homebrew'>('all');
  const [bgBonusMode, setBgBonusMode] = useState<'2_1' | '1_1_1'>('2_1');
  const [bgPrimaryAbility, setBgPrimaryAbility] = useState<AbilityKey>('str');
  const [bgSecondaryAbility, setBgSecondaryAbility] = useState<AbilityKey>('con');
  const [originFeat, setOriginFeat] = useState<OriginFeatId>('savage_attacker');

  const [baseAbilities, setBaseAbilities] = useState<AbilityScores>({
    str: 15,
    dex: 13,
    con: 14,
    int: 10,
    wis: 12,
    cha: 8,
  });

  const [useOptionalSkills, setUseOptionalSkills] = useState(false);
  const [selectedSkills, setSelectedSkills] = useState<SkillKey[]>(['athletics', 'perception']);
  const [equipmentPack, setEquipmentPack] = useState<EquipmentPackId>('dungeoneer');
  const [selectedSpellIds, setSelectedSpellIds] = useState<string[]>([]);

  const [backstory, setBackstory] = useState('');
  const [generating, setGenerating] = useState(false);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState('');
  const fileRef = useRef<HTMLInputElement>(null);

  const raceDef = RACES[race];
  const classDef = CLASSES[classId];
  const bgDef = BACKGROUNDS[background];
  const classSpells = getSpellsForClass(classId);

  const effectiveBgBonuses = (): Partial<Record<AbilityKey, number>> => {
    if (rulesEra !== '2024') return {};
    if (bgBonusMode === '1_1_1') {
      return {
        [bgDef.abilities2024[0]]: 1,
        [bgDef.abilities2024[1]]: 1,
        [bgDef.abilities2024[2]]: 1,
      };
    }
    const first = bgDef.abilities2024.includes(bgPrimaryAbility)
      ? bgPrimaryAbility
      : bgDef.abilities2024[0];
    const second =
      bgDef.abilities2024.includes(bgSecondaryAbility) && bgSecondaryAbility !== first
        ? bgSecondaryAbility
        : bgDef.abilities2024.find((a) => a !== first) || bgDef.abilities2024[1];
    return { [first]: 2, [second]: 1 };
  };

  const activeBonuses = rulesEra === '2024' ? effectiveBgBonuses() : raceDef.bonuses;
  const finalAbilities: AbilityScores = {
    str: baseAbilities.str + (activeBonuses.str ?? 0),
    dex: baseAbilities.dex + (activeBonuses.dex ?? 0),
    con: baseAbilities.con + (activeBonuses.con ?? 0),
    int: baseAbilities.int + (activeBonuses.int ?? 0),
    wis: baseAbilities.wis + (activeBonuses.wis ?? 0),
    cha: baseAbilities.cha + (activeBonuses.cha ?? 0),
  };

  const previewTough = (rulesEra === '2024' ? originFeat : undefined) === 'tough' ? 2 : 0;
  const previewHp = Math.max(1, classDef.hitDie + abilityMod(finalAbilities.con) + previewTough);
  const previewAc =
    (classDef.acFormula === 'barbarian_unarmored'
      ? 10 + abilityMod(finalAbilities.dex) + abilityMod(finalAbilities.con)
      : classDef.acFormula === 'monk_unarmored'
        ? 10 + abilityMod(finalAbilities.dex) + abilityMod(finalAbilities.wis)
        : classDef.acFormula === 'graftwright_living'
          ? 12 + abilityMod(finalAbilities.con)
          : classDef.baseArmorClass +
            (classDef.maxDexBonus === null
              ? abilityMod(finalAbilities.dex)
              : Math.min(abilityMod(finalAbilities.dex), classDef.maxDexBonus))) +
    (race === 'warforged' ? 1 : 0);
  const previewInit =
    abilityMod(finalAbilities.dex) +
    ((rulesEra === '2024' ? originFeat : undefined) === 'alert' ? 2 : 0);
  const pointBuyUsed = computePointBuyCost(baseAbilities);

  const handleClassChange = (next: ClassId) => {
    setClassId(next);
    const def = CLASSES[next];
    setSubclass(def.subclasses[0] || '');
    setSelectedSkills(def.skillChoices.slice(0, def.skillCount));
    setEquipmentPack(def.defaultPack);
    setSelectedSpellIds(def.defaultSpellIds);
  };

  const handleBackgroundChange = (next: BackgroundId) => {
    setBackground(next);
    const def = BACKGROUNDS[next];
    setOriginFeat(def.originFeat);
    setBgPrimaryAbility(def.abilities2024[0]);
    setBgSecondaryAbility(def.abilities2024[1]);
  };

  const toggleSkill = (skill: SkillKey) => {
    setSelectedSkills((prev) => {
      if (prev.includes(skill)) return prev.filter((s) => s !== skill);
      if (prev.length >= classDef.skillCount) return [...prev.slice(1), skill];
      return [...prev, skill];
    });
  };

  const toggleSpell = (spellId: string) => {
    setSelectedSpellIds((prev) =>
      prev.includes(spellId) ? prev.filter((id) => id !== spellId) : [...prev, spellId],
    );
  };

  const handlePortraitPick = async (file: File | undefined) => {
    if (!file) return;
    setUploading(true);
    setError('');
    try {
      const dataUrl = await processImageFile(file, {
        maxWidth: 384,
        maxHeight: 384,
        square: true,
        quality: 0.85,
      });
      setPortraitUrl(dataUrl);
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Could not process image.');
    } finally {
      setUploading(false);
    }
  };

  const applyStandardArray = () => {
    const orderByClass: Record<ClassId, AbilityKey[]> = {
      artificer: ['int', 'con', 'dex', 'wis', 'cha', 'str'],
      barbarian: ['str', 'con', 'dex', 'wis', 'int', 'cha'],
      bard: ['cha', 'dex', 'con', 'wis', 'int', 'str'],
      cleric: ['wis', 'con', 'str', 'cha', 'int', 'dex'],
      druid: ['wis', 'con', 'dex', 'int', 'cha', 'str'],
      fighter: ['str', 'con', 'dex', 'wis', 'int', 'cha'],
      monk: ['dex', 'wis', 'con', 'str', 'int', 'cha'],
      paladin: ['str', 'cha', 'con', 'wis', 'dex', 'int'],
      ranger: ['dex', 'wis', 'con', 'str', 'int', 'cha'],
      rogue: ['dex', 'cha', 'con', 'int', 'wis', 'str'],
      sorcerer: ['cha', 'con', 'dex', 'wis', 'int', 'str'],
      warlock: ['cha', 'con', 'dex', 'wis', 'int', 'str'],
      wizard: ['int', 'dex', 'con', 'wis', 'cha', 'str'],
      cartomancer: ['cha', 'dex', 'con', 'wis', 'int', 'str'],
      graftwright: ['con', 'str', 'int', 'wis', 'dex', 'cha'],
      wardkeeper: ['int', 'str', 'con', 'wis', 'dex', 'cha'],
      dreamwalker: ['wis', 'cha', 'dex', 'con', 'int', 'str'],
      chainwarden: ['str', 'con', 'wis', 'dex', 'int', 'cha'],
    };
    const next: AbilityScores = { str: 10, dex: 10, con: 10, int: 10, wis: 10, cha: 10 };
    orderByClass[classId].forEach((k, i) => {
      next[k] = STANDARD_ARRAY[i];
    });
    setBaseAbilities(next);
  };

  const resetPointBuy = () => {
    setBaseAbilities({ str: 8, dex: 8, con: 8, int: 8, wis: 8, cha: 8 });
  };

  const rollAbilities = () => {
    setBaseAbilities({
      str: roll4d6DropLowest(),
      dex: roll4d6DropLowest(),
      con: roll4d6DropLowest(),
      int: roll4d6DropLowest(),
      wis: roll4d6DropLowest(),
      cha: roll4d6DropLowest(),
    });
  };

  const handleGenerateBackstory = async () => {
    setGenerating(true);
    setError('');
    try {
      const res = await api.generateBackstory({
        name: name.trim() || 'Unnamed Hero',
        race: raceDef.name,
        classId: classDef.name,
        background: bgDef.name,
      });
      setBackstory(res.text);
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Could not generate backstory.');
    } finally {
      setGenerating(false);
    }
  };

  const handleCreate = async () => {
    if (!name.trim()) {
      setError('Give your hero a name first.');
      setStep(1);
      return;
    }
    setSaving(true);
    setError('');
    try {
      const hero = await api.createCharacter({
        name: name.trim(),
        race,
        classId,
        background,
        alignment,
        rulesEra,
        subclass,
        originFeat: rulesEra === '2024' ? originFeat : undefined,
        backgroundAbilityBonuses: rulesEra === '2024' ? effectiveBgBonuses() : undefined,
        baseAbilities,
        skillProficiencies: selectedSkills,
        useOptionalSkills,
        equipmentPack,
        selectedSpellIds: classSpells.length > 0 ? selectedSpellIds : undefined,
        backstory,
        portraitColor: classDef.portraitColor,
        portraitUrl,
      });
      onCreated(hero);
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Failed to forge hero.');
    } finally {
      setSaving(false);
    }
  };

  const visibleRaces = Object.values(RACES).filter(
    (r) => raceFilter === 'all' || r.source === raceFilter,
  );
  const visibleClasses = Object.values(CLASSES).filter(
    (c) => classFilter === 'all' || c.source === classFilter,
  );
  const visibleBackgrounds = Object.values(BACKGROUNDS).filter(
    (b) => bgFilter === 'all' || b.source === bgFilter,
  );

  const availableSkillChoices = Array.from(
    new Set<SkillKey>([
      ...classDef.skillChoices.filter((s) => useOptionalSkills || !SKILLS[s].optional),
      ...(useOptionalSkills ? OPTIONAL_SKILL_KEYS : []),
    ]),
  );

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center bg-black/80 p-3 backdrop-blur-sm sm:p-4"
      role="dialog"
      aria-modal="true"
      aria-labelledby="hero-wizard-title"
    >
      <div className="panel-bevel max-h-[94vh] w-full max-w-3xl overflow-y-auto p-5 sm:p-6">
        {/* Header */}
        <div className="mb-4 flex items-start justify-between gap-4">
          <div className="flex items-center gap-3">
            <HeroCrest
              classId={classId}
              color={classDef.portraitColor}
              size="lg"
              name={name || classDef.name}
              portraitUrl={portraitUrl}
            />
            <div>
              <h2 id="hero-wizard-title" className="text-xl font-semibold text-gold-300">
                Forge a Hero
              </h2>
              <p className="text-xs text-parchment-400">
                Step {step} of 4 · {raceDef.name} {classDef.name} ·{' '}
                <span className="font-mono text-gold-300">
                  HP {previewHp} · AC {previewAc} · Init {fmtMod(previewInit)}
                </span>
              </p>
            </div>
          </div>
          <button
            type="button"
            onClick={onClose}
            className="rounded-lg p-2 text-parchment-400 hover:bg-obsidian-750 hover:text-parchment-100"
            aria-label="Close character wizard"
          >
            <X size={18} />
          </button>
        </div>

        {/* 4-Step Nav */}
        <div className="mb-5 grid grid-cols-4 gap-1.5">
          {([
            [1, 'Identity'],
            [2, 'Origin & Stats'],
            [3, 'Skills & Spells'],
            [4, 'Lore & Finish'],
          ] as const).map(([n, label]) => (
            <button
              key={n}
              type="button"
              onClick={() => setStep(n)}
              className={`rounded-lg border px-2 py-1.5 text-[11px] font-medium transition sm:text-xs ${
                step === n
                  ? 'border-gold-400 bg-gold-500/15 text-gold-300'
                  : 'border-obsidian-700 bg-obsidian-900/60 text-parchment-400 hover:text-parchment-200'
              }`}
            >
              {n}. {label}
            </button>
          ))}
        </div>

        {error && (
          <div className="mb-4 rounded-lg border border-crimson-500/40 bg-crimson-500/10 px-3 py-2 text-sm text-crimson-500">
            {error}
          </div>
        )}

        {/* STEP 1: Identity, Portrait, Race & Class */}
        {step === 1 && (
          <div className="space-y-5">
            <div className="grid gap-3 sm:grid-cols-[1fr_1fr_auto]">
              <label className="block space-y-1">
                <span className="text-xs font-medium text-parchment-300">Hero Name</span>
                <input
                  type="text"
                  value={name}
                  onChange={(e) => setName(e.target.value)}
                  placeholder="e.g. Vespera Thorne"
                  maxLength={48}
                  className="w-full rounded-lg border border-obsidian-700 bg-obsidian-950 px-3 py-2 text-sm text-parchment-100"
                />
              </label>

              <label className="block space-y-1">
                <span className="text-xs font-medium text-parchment-300">Alignment</span>
                <select
                  value={alignment}
                  onChange={(e) => setAlignment(e.target.value)}
                  className="w-full rounded-lg border border-obsidian-700 bg-obsidian-950 px-3 py-2 text-sm text-parchment-100"
                >
                  {ALIGNMENTS.map((a) => (
                    <option key={a} value={a}>{a}</option>
                  ))}
                </select>
              </label>

              <div className="space-y-1">
                <span className="block text-xs font-medium text-parchment-300">Rules Era</span>
                <div className="flex rounded-lg border border-obsidian-700 bg-obsidian-950 p-0.5">
                  {(['2024', '2014'] as const).map((era) => (
                    <button
                      key={era}
                      type="button"
                      onClick={() => setRulesEra(era)}
                      className={`rounded-md px-2.5 py-1.5 text-xs font-semibold transition ${
                        rulesEra === era
                          ? 'bg-gold-500 text-obsidian-950'
                          : 'text-parchment-400 hover:text-parchment-100'
                      }`}
                    >
                      {era}
                    </button>
                  ))}
                </div>
              </div>
            </div>

            {/* Unfiltered Portrait Upload */}
            <div className="flex flex-wrap items-center justify-between gap-3 rounded-xl border border-dashed border-gold-500/35 bg-obsidian-900/60 p-3">
              <div className="flex items-center gap-3">
                <HeroCrest
                  classId={classId}
                  color={classDef.portraitColor}
                  size="md"
                  name={name || classDef.name}
                  portraitUrl={portraitUrl}
                />
                <div>
                  <div className="text-xs font-semibold text-parchment-100">
                    Custom Hero Portrait (No content filter)
                  </div>
                  <div className="text-[11px] text-parchment-400">
                    PNG, JPEG, WebP, or GIF — also appears on battle map tokens.
                  </div>
                </div>
              </div>
              <div className="flex items-center gap-2">
                <input
                  ref={fileRef}
                  type="file"
                  accept="image/png,image/jpeg,image/webp,image/gif"
                  className="hidden"
                  onChange={(e) => void handlePortraitPick(e.target.files?.[0])}
                />
                <button
                  type="button"
                  disabled={uploading}
                  onClick={() => fileRef.current?.click()}
                  className="inline-flex items-center gap-1.5 rounded-lg border border-gold-500/40 bg-gold-500/15 px-3 py-1.5 text-xs font-semibold text-gold-300 hover:bg-gold-500/25 disabled:opacity-50"
                >
                  <ImagePlus size={14} />
                  {uploading ? 'Processing...' : portraitUrl ? 'Change Photo' : 'Upload Photo'}
                </button>
                {portraitUrl && (
                  <button
                    type="button"
                    onClick={() => setPortraitUrl(undefined)}
                    className="rounded-lg border border-obsidian-700 p-1.5 text-parchment-400 hover:text-crimson-500"
                    title="Remove portrait"
                  >
                    <Trash2 size={14} />
                  </button>
                )}
              </div>
            </div>

            {/* 14 Races */}
            <div>
              <div className="mb-2 flex flex-wrap items-center justify-between gap-2">
                <span className="text-xs font-medium text-parchment-300">
                  Species / Race ({visibleRaces.length})
                </span>
                <div className="flex gap-1">
                  {([
                    ['all', 'All (14)'],
                    ['srd', 'Core (9)'],
                    ['expanded', 'Expanded (5)'],
                  ] as const).map(([f, lbl]) => (
                    <button
                      key={f}
                      type="button"
                      onClick={() => setRaceFilter(f)}
                      className={`rounded-md px-2 py-0.5 text-[11px] ${
                        raceFilter === f
                          ? 'bg-gold-500/20 text-gold-300'
                          : 'text-parchment-400 hover:bg-obsidian-800'
                      }`}
                    >
                      {lbl}
                    </button>
                  ))}
                </div>
              </div>
              <div className="grid max-h-44 grid-cols-2 gap-2 overflow-y-auto pr-1 sm:grid-cols-3 lg:grid-cols-4">
                {visibleRaces.map((r) => (
                  <button
                    key={r.id}
                    type="button"
                    onClick={() => setRace(r.id)}
                    className={`rounded-xl border p-2 text-left transition ${
                      race === r.id
                        ? 'border-gold-400 bg-gold-500/12 text-parchment-100'
                        : 'border-obsidian-700 bg-obsidian-900/70 text-parchment-300 hover:border-obsidian-600'
                    }`}
                  >
                    <div className="flex items-center justify-between text-xs font-semibold">
                      <span>{r.name}</span>
                      {r.source === 'expanded' && (
                        <span className="rounded bg-arcane-500/20 px-1 text-[9px] text-arcane-400">
                          EXP
                        </span>
                      )}
                    </div>
                    <div className="mt-0.5 line-clamp-1 text-[10px] text-parchment-400">
                      {r.traits.join(' · ')}
                    </div>
                  </button>
                ))}
              </div>
            </div>

            {/* 18 Classes */}
            <div>
              <div className="mb-2 flex flex-wrap items-center justify-between gap-2">
                <span className="text-xs font-medium text-parchment-300">
                  Class ({visibleClasses.length})
                </span>
                <div className="flex gap-1">
                  {([
                    ['all', 'All (18)'],
                    ['srd', 'Official (13)'],
                    ['homebrew', 'Homebrew (5)'],
                  ] as const).map(([f, lbl]) => (
                    <button
                      key={f}
                      type="button"
                      onClick={() => setClassFilter(f)}
                      className={`rounded-md px-2 py-0.5 text-[11px] ${
                        classFilter === f
                          ? 'bg-gold-500/20 text-gold-300'
                          : 'text-parchment-400 hover:bg-obsidian-800'
                      }`}
                    >
                      {lbl}
                    </button>
                  ))}
                </div>
              </div>
              <div className="grid max-h-56 grid-cols-2 gap-2 overflow-y-auto pr-1 sm:grid-cols-3">
                {visibleClasses.map((c) => (
                  <button
                    key={c.id}
                    type="button"
                    onClick={() => handleClassChange(c.id)}
                    className={`rounded-xl border p-2.5 text-left transition ${
                      classId === c.id
                        ? 'border-gold-400 bg-gold-500/12 text-parchment-100'
                        : 'border-obsidian-700 bg-obsidian-900/70 text-parchment-300 hover:border-obsidian-600'
                    }`}
                  >
                    <div className="flex items-center justify-between gap-1 text-xs font-semibold">
                      <span className="truncate">{c.name}</span>
                      <div className="flex items-center gap-1">
                        {c.source === 'homebrew' && (
                          <span className="rounded bg-gold-500/25 px-1 text-[9px] text-gold-300">
                            HB
                          </span>
                        )}
                        <span className="font-mono text-[10px] text-gold-400">d{c.hitDie}</span>
                      </div>
                    </div>
                    <div className="mt-0.5 line-clamp-2 text-[10px] text-parchment-400">{c.flavor}</div>
                  </button>
                ))}
              </div>
            </div>

            {/* Subclass Preview/Choice */}
            <div className="grid gap-3 sm:grid-cols-2">
              <label className="block space-y-1">
                <span className="text-xs font-medium text-parchment-300">
                  {classDef.subclassLabel} (unlocks Lv {classDef.subclassLevel})
                </span>
                <select
                  value={subclass}
                  onChange={(e) => setSubclass(e.target.value)}
                  className="w-full rounded-lg border border-obsidian-700 bg-obsidian-950 px-3 py-2 text-xs text-parchment-100"
                >
                  {classDef.subclasses.map((sc) => (
                    <option key={sc} value={sc}>{sc}</option>
                  ))}
                </select>
              </label>
              {classDef.resource && (
                <div className="flex items-center justify-between rounded-lg border border-obsidian-700 bg-obsidian-900/70 px-3 py-2 text-xs">
                  <span className="text-parchment-400">Core Resource</span>
                  <span className="font-semibold text-gold-300">
                    {classDef.resource.name} ({classDef.resource.recharge} rest)
                  </span>
                </div>
              )}
            </div>
          </div>
        )}

        {/* STEP 2: Background (31), Origin Feat (19) & Abilities */}
        {step === 2 && (
          <div className="space-y-5">
            <div>
              <div className="mb-2 flex flex-wrap items-center justify-between gap-2">
                <span className="text-xs font-medium text-parchment-300">
                  Background ({visibleBackgrounds.length})
                </span>
                <div className="flex gap-1">
                  {([
                    ['all', 'All (31)'],
                    ['srd', 'Official (13)'],
                    ['homebrew', 'Homebrew (18)'],
                  ] as const).map(([f, lbl]) => (
                    <button
                      key={f}
                      type="button"
                      onClick={() => setBgFilter(f)}
                      className={`rounded-md px-2 py-0.5 text-[11px] ${
                        bgFilter === f
                          ? 'bg-gold-500/20 text-gold-300'
                          : 'text-parchment-400 hover:bg-obsidian-800'
                      }`}
                    >
                      {lbl}
                    </button>
                  ))}
                </div>
              </div>
              <div className="grid max-h-48 grid-cols-1 gap-2 overflow-y-auto pr-1 sm:grid-cols-2 lg:grid-cols-3">
                {visibleBackgrounds.map((b) => {
                  const rec = b.recommendedClasses?.includes(classId);
                  return (
                    <button
                      key={b.id}
                      type="button"
                      onClick={() => handleBackgroundChange(b.id)}
                      className={`rounded-xl border p-2 text-left transition ${
                        background === b.id
                          ? 'border-gold-400 bg-gold-500/12 text-parchment-100'
                          : 'border-obsidian-700 bg-obsidian-900/70 text-parchment-300 hover:border-obsidian-600'
                      }`}
                    >
                      <div className="flex items-center justify-between gap-1 text-xs font-semibold">
                        <span className="truncate">{b.name}</span>
                        <div className="flex gap-1">
                          {rec && (
                            <span className="text-[10px] text-gold-300" title={`Great for ${classDef.name}`}>
                              ★
                            </span>
                          )}
                          {b.source === 'homebrew' && (
                            <span className="rounded bg-gold-500/20 px-1 text-[9px] text-gold-300">
                              HB
                            </span>
                          )}
                        </div>
                      </div>
                      <div className="mt-0.5 line-clamp-1 text-[10px] text-parchment-400">
                        {b.skills.map((s) => SKILLS[s].label).join(', ')}
                      </div>
                    </button>
                  );
                })}
              </div>
            </div>

            {rulesEra === '2024' && (
              <div className="grid gap-3 rounded-xl border border-gold-500/20 bg-obsidian-900/70 p-3 sm:grid-cols-2">
                <div className="space-y-2">
                  <div className="flex items-center justify-between">
                    <span className="text-xs font-semibold text-gold-300">2024 Background ASIs</span>
                    <div className="flex gap-1">
                      <button
                        type="button"
                        onClick={() => setBgBonusMode('2_1')}
                        className={`rounded px-2 py-0.5 text-[10px] font-semibold ${
                          bgBonusMode === '2_1' ? 'bg-gold-500 text-obsidian-950' : 'bg-obsidian-800 text-parchment-300'
                        }`}
                      >
                        +2 / +1
                      </button>
                      <button
                        type="button"
                        onClick={() => setBgBonusMode('1_1_1')}
                        className={`rounded px-2 py-0.5 text-[10px] font-semibold ${
                          bgBonusMode === '1_1_1' ? 'bg-gold-500 text-obsidian-950' : 'bg-obsidian-800 text-parchment-300'
                        }`}
                      >
                        +1/+1/+1
                      </button>
                    </div>
                  </div>
                  {bgBonusMode === '2_1' ? (
                    <div className="grid grid-cols-2 gap-2 text-xs">
                      <label className="space-y-0.5">
                        <span className="text-[10px] text-parchment-400">+2 Bonus</span>
                        <select
                          value={bgPrimaryAbility}
                          onChange={(e) => setBgPrimaryAbility(e.target.value as AbilityKey)}
                          className="w-full rounded-lg border border-obsidian-700 bg-obsidian-950 px-2 py-1 text-xs"
                        >
                          {bgDef.abilities2024.map((a) => (
                            <option key={a} value={a}>{ABILITY_LABELS[a]}</option>
                          ))}
                        </select>
                      </label>
                      <label className="space-y-0.5">
                        <span className="text-[10px] text-parchment-400">+1 Bonus</span>
                        <select
                          value={bgSecondaryAbility}
                          onChange={(e) => setBgSecondaryAbility(e.target.value as AbilityKey)}
                          className="w-full rounded-lg border border-obsidian-700 bg-obsidian-950 px-2 py-1 text-xs"
                        >
                          {bgDef.abilities2024.filter((a) => a !== bgPrimaryAbility).map((a) => (
                            <option key={a} value={a}>{ABILITY_LABELS[a]}</option>
                          ))}
                        </select>
                      </label>
                    </div>
                  ) : (
                    <p className="text-xs text-parchment-300">
                      +1 each to{' '}
                      <strong>{bgDef.abilities2024.map((a) => a.toUpperCase()).join(', ')}</strong>.
                    </p>
                  )}
                </div>

                <label className="block space-y-1">
                  <span className="text-xs font-semibold text-gold-300">Origin Feat (19 options)</span>
                  <select
                    value={originFeat}
                    onChange={(e) => setOriginFeat(e.target.value as OriginFeatId)}
                    className="w-full rounded-lg border border-obsidian-700 bg-obsidian-950 px-2.5 py-1.5 text-xs text-parchment-100"
                  >
                    {Object.values(ORIGIN_FEATS).map((f) => (
                      <option key={f.id} value={f.id}>
                        {f.name} {f.source === 'homebrew' ? '(HB)' : ''}
                      </option>
                    ))}
                  </select>
                  <p className="text-[10px] text-parchment-400">{ORIGIN_FEATS[originFeat].summary}</p>
                </label>
              </div>
            )}

            {/* Ability Score Controls */}
            <div className="space-y-3">
              <div className="flex flex-wrap items-center justify-between gap-2">
                <span className="text-xs text-parchment-400">
                  Point Buy: <strong className={pointBuyUsed > 27 ? 'text-crimson-500' : 'text-gold-300'}>{pointBuyUsed}/27</strong>
                </span>
                <div className="flex flex-wrap gap-1.5">
                  <button
                    type="button"
                    onClick={applyStandardArray}
                    className="rounded-lg border border-obsidian-700 bg-obsidian-900 px-2.5 py-1 text-xs text-parchment-200 hover:border-gold-500/50"
                  >
                    Class Array
                  </button>
                  <button
                    type="button"
                    onClick={resetPointBuy}
                    className="rounded-lg border border-obsidian-700 bg-obsidian-900 px-2.5 py-1 text-xs text-parchment-200 hover:border-gold-500/50"
                  >
                    Reset 8s
                  </button>
                  <button
                    type="button"
                    onClick={rollAbilities}
                    className="flex items-center gap-1 rounded-lg border border-gold-500/40 bg-gold-500/15 px-2.5 py-1 text-xs font-medium text-gold-300 hover:bg-gold-500/25"
                  >
                    <Dices size={13} />
                    4d6kh3
                  </button>
                </div>
              </div>

              <div className="grid grid-cols-2 gap-2.5 sm:grid-cols-3">
                {ABILITY_KEYS.map((key) => {
                  const bonus = activeBonuses[key] ?? 0;
                  const total = finalAbilities[key];
                  return (
                    <div
                      key={key}
                      className="rounded-xl border border-obsidian-700 bg-obsidian-900/80 p-2.5 text-center"
                    >
                      <div className="text-[10px] font-semibold uppercase tracking-wider text-parchment-400">
                        {ABILITY_LABELS[key]}
                      </div>
                      <div className="my-1.5 flex items-center justify-center gap-2">
                        <button
                          type="button"
                          onClick={() => setBaseAbilities((p) => ({ ...p, [key]: Math.max(6, p[key] - 1) }))}
                          className="h-6 w-6 rounded border border-obsidian-700 bg-obsidian-950 text-xs hover:border-gold-500/50"
                        >
                          −
                        </button>
                        <span className="w-8 font-mono text-xl font-bold text-parchment-100 tabular-nums">
                          {total}
                        </span>
                        <button
                          type="button"
                          onClick={() => setBaseAbilities((p) => ({ ...p, [key]: Math.min(18, p[key] + 1) }))}
                          className="h-6 w-6 rounded border border-obsidian-700 bg-obsidian-950 text-xs hover:border-gold-500/50"
                        >
                          +
                        </button>
                      </div>
                      <div className="font-mono text-[11px] text-gold-300 tabular-nums">
                        {fmtMod(abilityMod(total))}
                        {bonus > 0 && <span className="text-emerald-500"> (+{bonus})</span>}
                      </div>
                    </div>
                  );
                })}
              </div>
            </div>
          </div>
        )}

        {/* STEP 3: Skills (18 + 6 optional), Pack (7) & Starting Spells */}
        {step === 3 && (
          <div className="space-y-5">
            <div>
              <div className="mb-2 flex flex-wrap items-center justify-between gap-2">
                <span className="text-xs font-medium text-parchment-300">
                  Choose {classDef.skillCount} Class Skills (BG grants: {bgDef.skills.map((s) => SKILLS[s].label).join(', ')})
                </span>
                <label className="flex cursor-pointer items-center gap-1.5 text-[11px] text-gold-300">
                  <input
                    type="checkbox"
                    checked={useOptionalSkills}
                    onChange={(e) => setUseOptionalSkills(e.target.checked)}
                    className="accent-gold-500"
                  />
                  Enable 6 Homebrew Skills
                </label>
              </div>
              <div className="flex flex-wrap gap-1.5">
                {availableSkillChoices.map((skill) => {
                  const def = SKILLS[skill];
                  const fromBg = bgDef.skills.includes(skill);
                  const active = selectedSkills.includes(skill) || fromBg;
                  return (
                    <button
                      key={skill}
                      type="button"
                      disabled={fromBg}
                      onClick={() => toggleSkill(skill)}
                      title={def.summary}
                      className={`rounded-full border px-2.5 py-1 text-xs transition ${
                        active
                          ? 'border-gold-400 bg-gold-500/20 text-gold-200'
                          : 'border-obsidian-700 bg-obsidian-900 text-parchment-400 hover:text-parchment-200'
                      } ${fromBg ? 'cursor-default opacity-80' : ''}`}
                    >
                      {def.label}
                      {def.optional ? ' (HB)' : ''}
                      {fromBg ? ' (BG)' : ''}
                    </button>
                  );
                })}
              </div>
            </div>

            {/* Equipment Packs */}
            <div>
              <div className="mb-2 text-xs font-medium text-parchment-300">Starting Equipment Pack</div>
              <div className="grid grid-cols-2 gap-2 sm:grid-cols-4">
                {Object.values(EQUIPMENT_PACKS).map((pk) => (
                  <button
                    key={pk.id}
                    type="button"
                    onClick={() => setEquipmentPack(pk.id)}
                    className={`rounded-xl border p-2 text-left transition ${
                      equipmentPack === pk.id
                        ? 'border-gold-400 bg-gold-500/12 text-parchment-100'
                        : 'border-obsidian-700 bg-obsidian-900/70 text-parchment-300'
                    }`}
                  >
                    <div className="text-xs font-semibold">{pk.name.replace("'s Pack", '')}</div>
                    <div className="font-mono text-[10px] text-gold-400">{pk.costGp} gp value</div>
                  </button>
                ))}
              </div>
            </div>

            {/* Starting Spells Picker */}
            {classSpells.length > 0 && (
              <div>
                <div className="mb-2 text-xs font-medium text-parchment-300">
                  Starting Spells &amp; Cantrips ({selectedSpellIds.length} selected)
                </div>
                <div className="grid max-h-48 grid-cols-1 gap-2 overflow-y-auto pr-1 sm:grid-cols-2">
                  {classSpells.map((sp) => {
                    const active = selectedSpellIds.includes(sp.id);
                    return (
                      <button
                        key={sp.id}
                        type="button"
                        onClick={() => toggleSpell(sp.id)}
                        className={`rounded-xl border p-2 text-left transition ${
                          active
                            ? 'border-arcane-400 bg-arcane-500/15 text-parchment-100'
                            : 'border-obsidian-700 bg-obsidian-900/70 text-parchment-400'
                        }`}
                      >
                        <div className="flex items-center justify-between text-xs font-semibold">
                          <span>{sp.name}</span>
                          <span className="font-mono text-[10px] text-arcane-400">
                            {sp.level === 0 ? 'Cantrip' : `Lv ${sp.level}`}
                            {sp.source === 'homebrew' ? ' · HB' : ''}
                          </span>
                        </div>
                        <div className="mt-0.5 line-clamp-1 text-[10px] text-parchment-400">
                          {sp.description}
                        </div>
                      </button>
                    );
                  })}
                </div>
              </div>
            )}
          </div>
        )}

        {/* STEP 4: Backstory & Final Review */}
        {step === 4 && (
          <div className="space-y-4">
            <div className="grid gap-3 rounded-xl border border-gold-500/20 bg-obsidian-900/70 p-4 text-xs sm:grid-cols-2">
              <div className="space-y-1">
                <div className="font-display text-base font-bold text-parchment-100">
                  {name || 'Unnamed Hero'}
                </div>
                <div className="text-gold-300">
                  {raceDef.name} {classDef.name} ({subclass}) · {rulesEra} rules
                </div>
                <div className="text-parchment-400">
                  Background: {bgDef.name} · Tool: {bgDef.tool}
                </div>
                {rulesEra === '2024' && (
                  <div className="text-arcane-400">
                    Origin Feat: {ORIGIN_FEATS[originFeat].name}
                  </div>
                )}
              </div>
              <div className="grid grid-cols-3 gap-2 text-center font-mono">
                <div className="rounded-lg bg-obsidian-950 p-2">
                  <div className="text-[10px] text-parchment-400">HP</div>
                  <div className="text-base font-bold text-crimson-500">{previewHp}</div>
                </div>
                <div className="rounded-lg bg-obsidian-950 p-2">
                  <div className="text-[10px] text-parchment-400">AC</div>
                  <div className="text-base font-bold text-arcane-400">{previewAc}</div>
                </div>
                <div className="rounded-lg bg-obsidian-950 p-2">
                  <div className="text-[10px] text-parchment-400">INIT</div>
                  <div className="text-base font-bold text-gold-300">{fmtMod(previewInit)}</div>
                </div>
              </div>
            </div>

            <div>
              <div className="mb-1.5 flex items-center justify-between">
                <label htmlFor="hero-backstory" className="text-xs font-medium text-parchment-300">
                  Backstory &amp; Oath
                </label>
                <button
                  type="button"
                  disabled={generating}
                  onClick={handleGenerateBackstory}
                  className="inline-flex items-center gap-1.5 rounded-lg border border-arcane-500/40 bg-arcane-500/15 px-2.5 py-1 text-xs font-medium text-arcane-400 hover:bg-arcane-500/25 disabled:opacity-50"
                >
                  <Sparkles size={13} />
                  {generating ? 'Weaving...' : 'AI Write Backstory'}
                </button>
              </div>
              <textarea
                id="hero-backstory"
                rows={4}
                value={backstory}
                onChange={(e) => setBackstory(e.target.value)}
                placeholder="A tattered vow, a haunted relic, or an unpaid debt that set you on the road..."
                className="w-full rounded-xl border border-obsidian-700 bg-obsidian-950 px-3 py-2.5 text-sm text-parchment-100 placeholder:text-parchment-400/50"
              />
            </div>
          </div>
        )}

        {/* Footer Buttons */}
        <div className="mt-6 flex items-center justify-between border-t border-obsidian-700 pt-4">
          <button
            type="button"
            onClick={() => (step > 1 ? setStep((step - 1) as 1 | 2 | 3) : onClose())}
            className="rounded-lg border border-obsidian-700 px-4 py-2 text-sm text-parchment-300 hover:bg-obsidian-800"
          >
            {step === 1 ? 'Cancel' : 'Back'}
          </button>

          {step < 4 ? (
            <button
              type="button"
              onClick={() => {
                if (step === 1 && !name.trim()) {
                  setError('Please enter a hero name.');
                  return;
                }
                setError('');
                setStep((step + 1) as 2 | 3 | 4);
              }}
              className="rounded-lg bg-gold-500 px-5 py-2 text-sm font-semibold text-obsidian-950 hover:bg-gold-400"
            >
              Continue
            </button>
          ) : (
            <button
              type="button"
              disabled={saving}
              onClick={handleCreate}
              className="rounded-lg bg-gold-500 px-5 py-2 text-sm font-semibold text-obsidian-950 shadow-glow hover:bg-gold-400 disabled:opacity-60"
            >
              {saving ? 'Forging...' : 'Forge Hero'}
            </button>
          )}
        </div>
      </div>
    </div>
  );
}
