import {
  BACKGROUNDS,
  CLASSES,
  ENEMY_STATBLOCKS,
  EQUIPMENT_PACKS,
  RACES,
  SKILLS,
  SPELL_SLOT_TABLE,
  SPELLS_CATALOG,
} from './srd.js';
import type {
  AbilityKey,
  AbilityScores,
  ActiveEffect,
  BattleMapState,
  Character,
  CharacterWizardInput,
  ClassResourceState,
  Combatant,
  CombatState,
  DiceRollResult,
  EnemyStatblock,
  HotbarSlot,
  MapBiome,
  MapTemplate,
  MapToken,
  RulesEra,
  SkillKey,
  Spell,
  SpellSlotState,
  TerrainTile,
  TerrainType,
  Weapon,
} from './types.js';

export type RngFn = () => number;

// Browser-safe Web Crypto RNG (works in Node 22+ and all modern browsers)
function randomBytes(length: number): Uint8Array {
  const bytes = new Uint8Array(length);
  if (globalThis.crypto?.getRandomValues) {
    globalThis.crypto.getRandomValues(bytes);
  } else {
    for (let i = 0; i < length; i++) bytes[i] = Math.floor(Math.random() * 256);
  }
  return bytes;
}

const defaultRng: RngFn = () => {
  const b = randomBytes(4);
  const view = new DataView(b.buffer);
  return view.getUint32(0, false) / 0x100000000;
};

export function generateId(prefix = 'id'): string {
  const bytes = randomBytes(6);
  let hex = '';
  for (let i = 0; i < bytes.length; i++) {
    hex += bytes[i].toString(16).padStart(2, '0');
  }
  return `${prefix}_${hex}`;
}

export function generateInviteCode(): string {
  const chars = 'ABCDEFGHJKLMNPQRSTUVWXYZ23456789';
  const bytes = randomBytes(6);
  let out = '';
  for (let i = 0; i < 6; i++) {
    out += chars[bytes[i] % chars.length];
  }
  return out;
}

const ALLOWED_IMAGE_DATA_URL = /^data:image\/(png|jpeg|webp|gif);base64,[A-Za-z0-9+/=]+$/;
export const MAX_IMAGE_DATA_URL_LENGTH = 750_000;

/**
 * Validates raster image data URLs (PNG/JPEG/WebP/GIF) without any NSFW or content filtering.
 * Blocks non-image and SVG data URLs solely to prevent script injection (XSS).
 */
export function validateImageDataUrl(value: unknown): string | undefined {
  if (typeof value !== 'string') return undefined;
  const trimmed = value.trim();
  if (!trimmed) return undefined;
  if (trimmed.length > MAX_IMAGE_DATA_URL_LENGTH) return undefined;
  if (!ALLOWED_IMAGE_DATA_URL.test(trimmed)) return undefined;
  return trimmed;
}

export function abilityModifier(score: number): number {
  return Math.floor((score - 10) / 2);
}

export function proficiencyBonus(level: number): number {
  if (level <= 4) return 2;
  if (level <= 8) return 3;
  if (level <= 12) return 4;
  if (level <= 16) return 5;
  return 6;
}

export function formatModifier(mod: number): string {
  return mod >= 0 ? `+${mod}` : `${mod}`;
}

function rollSingleDie(sides: number, rng: RngFn): number {
  return Math.floor(rng() * sides) + 1;
}

export interface ParsedDice {
  count: number;
  sides: number;
  keepHighest?: number;
  modifier: number;
}

export function parseDiceNotation(notation: string): ParsedDice {
  const clean = notation.replace(/\s+/g, '').toLowerCase();
  const match = /^(\d*)d(\d+)(?:kh(\d+))?([+-]\d+)?$/.exec(clean);
  if (!match) {
    throw new Error(`Invalid dice notation: "${notation}"`);
  }
  const count = match[1] ? Number.parseInt(match[1], 10) : 1;
  const sides = Number.parseInt(match[2], 10);
  const keepHighest = match[3] ? Number.parseInt(match[3], 10) : undefined;
  const modifier = match[4] ? Number.parseInt(match[4], 10) : 0;

  if (count < 1 || count > 50 || sides < 2 || sides > 1000) {
    throw new Error(`Dice bounds exceeded in notation: "${notation}"`);
  }
  if (keepHighest !== undefined && (keepHighest < 1 || keepHighest > count)) {
    throw new Error(`Invalid keep-highest value in notation: "${notation}"`);
  }

  return { count, sides, keepHighest, modifier };
}

export function rollDice(
  notation: string,
  options: {
    advantage?: boolean;
    disadvantage?: boolean;
    rng?: RngFn;
    label?: string;
  } = {},
): DiceRollResult {
  const rng = options.rng ?? defaultRng;
  const parsed = parseDiceNotation(notation);
  const adv = Boolean(options.advantage) && !options.disadvantage;
  const dis = Boolean(options.disadvantage) && !options.advantage;
  const mode: DiceRollResult['mode'] = adv ? 'advantage' : dis ? 'disadvantage' : 'normal';

  let rolls: number[] = [];
  let kept: number[] = [];
  let isCrit = false;
  let isFumble = false;

  if (parsed.count === 1 && parsed.sides === 20 && mode !== 'normal') {
    const r1 = rollSingleDie(20, rng);
    const r2 = rollSingleDie(20, rng);
    rolls = [r1, r2];
    const chosen = mode === 'advantage' ? Math.max(r1, r2) : Math.min(r1, r2);
    kept = [chosen];
    isCrit = chosen === 20;
    isFumble = chosen === 1;
  } else {
    for (let i = 0; i < parsed.count; i++) {
      rolls.push(rollSingleDie(parsed.sides, rng));
    }
    if (parsed.keepHighest !== undefined) {
      kept = [...rolls].sort((a, b) => b - a).slice(0, parsed.keepHighest);
    } else {
      kept = [...rolls];
    }
    if (parsed.count === 1 && parsed.sides === 20) {
      isCrit = kept[0] === 20;
      isFumble = kept[0] === 1;
    }
  }

  const total = kept.reduce((sum, n) => sum + n, 0) + parsed.modifier;

  return {
    notation: notation.replace(/\s+/g, ''),
    rolls,
    kept,
    modifier: parsed.modifier,
    total,
    mode,
    isCrit,
    isFumble,
    label: options.label,
  };
}

export function buildSpellSlots(classId: Character['classId'], level: number): SpellSlotState[] {
  const classDef = CLASSES[classId];
  const table = SPELL_SLOT_TABLE[classId]?.[Math.min(Math.max(level, 1), 5)];
  if (!table) return [];
  const isPact = classDef?.casterType === 'pact';
  return Object.entries(table)
    .map(([lvl, max]) => ({ level: Number(lvl), max, used: 0, isPact }))
    .filter((slot) => slot.max > 0)
    .sort((a, b) => a.level - b.level);
}

export function getSpellsForClass(classId: Character['classId']): Spell[] {
  return SPELLS_CATALOG.filter((s) => s.classes?.includes(classId));
}

export function computePointBuyCost(scores: AbilityScores): number {
  const costs: Record<number, number> = {
    8: 0, 9: 1, 10: 2, 11: 3, 12: 4, 13: 5, 14: 7, 15: 9,
  };
  return (['str', 'dex', 'con', 'int', 'wis', 'cha'] as AbilityKey[]).reduce((sum, k) => {
    const v = scores[k];
    if (v < 8) return sum;
    if (v > 15) return sum + 9 + (v - 15) * 3;
    return sum + (costs[v] ?? 0);
  }, 0);
}

export function buildCharacterFromWizard(input: CharacterWizardInput): Character {
  const raceDef = RACES[input.race];
  const classDef = CLASSES[input.classId];
  const bgDef = BACKGROUNDS[input.background];
  if (!raceDef || !classDef || !bgDef) {
    throw new Error('Invalid race, class, or background selection.');
  }

  const rulesEra = input.rulesEra ?? '2014';
  const bonuses: Partial<Record<AbilityKey, number>> =
    rulesEra === '2024' && input.backgroundAbilityBonuses
      ? input.backgroundAbilityBonuses
      : raceDef.bonuses;

  const abilities: AbilityScores = {
    str: input.baseAbilities.str + (bonuses.str ?? 0),
    dex: input.baseAbilities.dex + (bonuses.dex ?? 0),
    con: input.baseAbilities.con + (bonuses.con ?? 0),
    int: input.baseAbilities.int + (bonuses.int ?? 0),
    wis: input.baseAbilities.wis + (bonuses.wis ?? 0),
    cha: input.baseAbilities.cha + (bonuses.cha ?? 0),
  };

  const level = 1;
  const pb = proficiencyBonus(level);
  const conMod = abilityModifier(abilities.con);
  const dexMod = abilityModifier(abilities.dex);
  const wisMod = abilityModifier(abilities.wis);

  const originFeat = input.originFeat ?? (rulesEra === '2024' ? bgDef.originFeat : undefined);
  const toughBonus = originFeat === 'tough' ? 2 * level : 0;
  const initiativeBonus = originFeat === 'alert' ? pb : 0;

  const maxHp = Math.max(1, classDef.hitDie + conMod + toughBonus);

  let armorClass: number;
  if (classDef.acFormula === 'barbarian_unarmored') {
    armorClass = 10 + dexMod + conMod;
  } else if (classDef.acFormula === 'monk_unarmored') {
    armorClass = 10 + dexMod + wisMod;
  } else if (classDef.acFormula === 'graftwright_living') {
    armorClass = 12 + conMod;
  } else {
    const dexAcBonus =
      classDef.maxDexBonus === null ? dexMod : Math.min(dexMod, classDef.maxDexBonus);
    armorClass = classDef.baseArmorClass + dexAcBonus;
  }
  if (input.race === 'warforged') {
    armorClass += 1;
  }

  const uniqueSkills = Array.from(
    new Set<SkillKey>([...bgDef.skills, ...input.skillProficiencies]),
  );

  // Starting spells: user-selected OR class defaults, plus Origin Feat bonus cantrips
  const chosenSpellIds =
    input.selectedSpellIds && input.selectedSpellIds.length > 0
      ? input.selectedSpellIds
      : classDef.defaultSpellIds;
  const spellIdSet = new Set<string>(chosenSpellIds);
  if (originFeat === 'surveyors_ward') spellIdSet.add('chalk-glyph');
  if (originFeat === 'lucid_anchor') spellIdSet.add('lullaby-hum');

  const spells = SPELLS_CATALOG.filter((s) => spellIdSet.has(s.id)).map((s) => ({ ...s }));

  // Inventory = class starting items + selected equipment pack
  const packId = input.equipmentPack ?? classDef.defaultPack;
  const packItems = EQUIPMENT_PACKS[packId]?.items ?? [];
  const inventory = [
    ...classDef.startingItems.map((i) => ({ ...i })),
    ...packItems.map((i) => ({ ...i })),
  ];

  // Class resource tracker
  let classResource: ClassResourceState | undefined;
  if (classDef.resource) {
    const max = Math.max(1, classDef.resource.computeMax(level, abilities, pb));
    classResource = {
      name: classDef.resource.name,
      max,
      current: max,
      recharge: classDef.resource.recharge,
    };
  }

  const portraitUrl = validateImageDataUrl(input.portraitUrl);
  const now = new Date().toISOString();

  return {
    id: generateId('chr'),
    ownerId: input.ownerId,
    name: input.name.trim().slice(0, 48) || 'Unnamed Adventurer',
    race: input.race,
    classId: input.classId,
    background: input.background,
    rulesEra,
    subclass: input.subclass?.trim() || undefined,
    originFeat,
    classResource,
    equipmentPack: packId,
    tools: bgDef.tool ? [bgDef.tool] : [],
    featureNote: bgDef.featureName,
    initiativeBonus,
    useOptionalSkills: Boolean(input.useOptionalSkills),
    portraitUrl,
    level,
    xp: 0,
    alignment: input.alignment || 'Neutral Good',
    portraitColor: input.portraitColor || classDef.portraitColor,
    abilities,
    maxHp,
    hp: maxHp,
    tempHp: 0,
    armorClass,
    speed: raceDef.speed,
    hitDie: classDef.hitDie,
    hitDiceRemaining: 1,
    savingThrowProficiencies: [...classDef.savingThrows],
    skillProficiencies: uniqueSkills,
    spellcastingAbility: classDef.spellcastingAbility,
    spellSlots: buildSpellSlots(input.classId, level),
    spells,
    weapons: classDef.startingWeapons.map((w) => ({ ...w })),
    inventory,
    gold: classDef.startingGold,
    conditions: [],
    activeEffects: [],
    hotbar: buildDefaultHotbar({
      weapons: classDef.startingWeapons,
      spells,
      classResource,
    }),
    customFeatures: [],
    flatBonuses: {},
    backstory: input.backstory.trim().slice(0, 1200),
    createdAt: now,
    updatedAt: now,
  };
}

export function buildDefaultHotbar(input: {
  weapons: Weapon[];
  spells: Spell[];
  classResource?: ClassResourceState;
}): HotbarSlot[] {
  const slots: HotbarSlot[] = [];
  if (input.weapons[0]) {
    slots.push({
      id: generateId('hb'),
      label: input.weapons[0].name,
      kind: 'weapon',
      refId: input.weapons[0].id,
    });
  }
  for (const sp of input.spells.slice(0, 2)) {
    slots.push({
      id: generateId('hb'),
      label: sp.name,
      kind: 'spell',
      refId: sp.id,
    });
  }
  slots.push({
    id: generateId('hb'),
    label: 'Perception',
    kind: 'skill',
    refId: 'perception',
  });
  if (input.classResource) {
    slots.push({
      id: generateId('hb'),
      label: input.classResource.name,
      kind: 'resource',
    });
  }
  return slots.slice(0, 9);
}

const DISADVANTAGE_CONDITIONS = new Set(['Prone', 'Poisoned', 'Blinded', 'Restrained', 'Frightened']);

export function getEffectiveCombatModifiers(entity: {
  conditions?: string[];
  activeEffects?: ActiveEffect[];
  flatBonuses?: { ac?: number; hp?: number; speed?: number; init?: number };
}): {
  acBonus: number;
  disadvantageAttacks: boolean;
  attackBonusDice: string[];
  saveBonusDice: string[];
} {
  let acBonus = entity.flatBonuses?.ac ?? 0;
  let disadvantageAttacks = false;
  const attackBonusDice: string[] = [];
  const saveBonusDice: string[] = [];

  for (const cond of entity.conditions ?? []) {
    if (DISADVANTAGE_CONDITIONS.has(cond)) disadvantageAttacks = true;
  }
  for (const eff of entity.activeEffects ?? []) {
    if (typeof eff.acBonus === 'number') acBonus += eff.acBonus;
    if (eff.disadvantageAttacks) disadvantageAttacks = true;
    if (eff.attackBonusDice) attackBonusDice.push(eff.attackBonusDice);
    if (eff.saveBonusDice) saveBonusDice.push(eff.saveBonusDice);
    if (DISADVANTAGE_CONDITIONS.has(eff.label)) disadvantageAttacks = true;
  }

  return { acBonus, disadvantageAttacks, attackBonusDice, saveBonusDice };
}

export function checkConcentrationRequired(
  entity: { activeEffects?: ActiveEffect[] },
  damageTaken: number,
): { required: boolean; dc: number; source?: string } {
  const conc = (entity.activeEffects ?? []).find((e) => e.concentration);
  if (!conc || damageTaken <= 0) return { required: false, dc: 0 };
  return {
    required: true,
    dc: Math.max(10, Math.floor(damageTaken / 2)),
    source: conc.label,
  };
}

export function decrementRoundEffects(effects: ActiveEffect[] = []): {
  remaining: ActiveEffect[];
  expired: ActiveEffect[];
} {
  const remaining: ActiveEffect[] = [];
  const expired: ActiveEffect[] = [];
  for (const eff of effects) {
    if (eff.durationRounds === undefined) {
      remaining.push(eff);
    } else if (eff.durationRounds <= 1) {
      expired.push(eff);
    } else {
      remaining.push({ ...eff, durationRounds: eff.durationRounds - 1 });
    }
  }
  return { remaining, expired };
}

export function getSkillModifier(character: Character, skill: SkillKey): number {
  const def = SKILLS[skill];
  const base = abilityModifier(character.abilities[def.ability]);
  const prof = character.skillProficiencies.includes(skill) ? proficiencyBonus(character.level) : 0;
  return base + prof;
}

export function getSaveModifier(character: Character, ability: AbilityKey): number {
  const base = abilityModifier(character.abilities[ability]);
  const prof = character.savingThrowProficiencies.includes(ability)
    ? proficiencyBonus(character.level)
    : 0;
  return base + prof;
}

export function performSkillCheck(
  character: Character,
  skill: SkillKey,
  options: { advantage?: boolean; disadvantage?: boolean; dc?: number; rng?: RngFn } = {},
): { roll: DiceRollResult; success?: boolean; skill: SkillKey } {
  const def = SKILLS[skill];
  const abMod = abilityModifier(character.abilities[def.ability]);
  const isProf = character.skillProficiencies.includes(skill);
  const pb = isProf ? proficiencyBonus(character.level) : 0;
  const mod = abMod + pb;
  const notation = `1d20${mod >= 0 ? `+${mod}` : mod}`;
  const label = `${def.label} Check${options.dc ? ` (DC ${options.dc})` : ''}`;
  const roll = rollDice(notation, {
    advantage: options.advantage,
    disadvantage: options.disadvantage,
    rng: options.rng,
    label,
  });
  roll.breakdown = [
    { label: 'd20', value: String(roll.kept[0]) },
    { label: def.ability.toUpperCase(), value: formatModifier(abMod) },
    { label: 'Prof', value: isProf ? formatModifier(pb) : '+0' },
  ];
  return {
    roll,
    skill,
    success: options.dc !== undefined ? roll.total >= options.dc : undefined,
  };
}

export function performSavingThrow(
  character: Character,
  ability: AbilityKey,
  options: { advantage?: boolean; disadvantage?: boolean; dc?: number; rng?: RngFn } = {},
): { roll: DiceRollResult; success?: boolean; ability: AbilityKey } {
  const abMod = abilityModifier(character.abilities[ability]);
  const isProf = character.savingThrowProficiencies.includes(ability);
  const pb = isProf ? proficiencyBonus(character.level) : 0;
  const effMods = getEffectiveCombatModifiers(character);
  const mod = abMod + pb;
  const notation = `1d20${mod >= 0 ? `+${mod}` : mod}`;
  const label = `${ability.toUpperCase()} Save${options.dc ? ` (DC ${options.dc})` : ''}`;
  const roll = rollDice(notation, {
    advantage: options.advantage,
    disadvantage: options.disadvantage,
    rng: options.rng,
    label,
  });
  const breakdown: Array<{ label: string; value: string }> = [
    { label: 'd20', value: String(roll.kept[0]) },
    { label: ability.toUpperCase(), value: formatModifier(abMod) },
    { label: 'Prof', value: isProf ? formatModifier(pb) : '+0' },
  ];
  if (effMods.saveBonusDice.length > 0) {
    for (const d of effMods.saveBonusDice) {
      const br = rollDice(d, { rng: options.rng });
      roll.total += br.total;
      roll.modifier += br.total;
      breakdown.push({ label: 'Buff', value: `+${br.total} (${d})` });
    }
  }
  roll.breakdown = breakdown;
  return {
    roll,
    ability,
    success: options.dc !== undefined ? roll.total >= options.dc : undefined,
  };
}

export function getWeaponAttackModifier(character: Character, weapon: Weapon): number {
  const ability = weapon.finesse
    ? character.abilities.dex >= character.abilities.str
      ? 'dex'
      : 'str'
    : weapon.ability;
  return abilityModifier(character.abilities[ability]) + proficiencyBonus(character.level);
}

export function getWeaponDamageModifier(character: Character, weapon: Weapon): number {
  const ability = weapon.finesse
    ? character.abilities.dex >= character.abilities.str
      ? 'dex'
      : 'str'
    : weapon.ability;
  return abilityModifier(character.abilities[ability]);
}

export interface AttackResolution {
  attackRoll: DiceRollResult;
  hit: boolean;
  isCrit: boolean;
  isFumble: boolean;
  damageRoll?: DiceRollResult;
  totalDamage: number;
}

export function resolveAttack(params: {
  attackBonus: number;
  targetAc: number;
  damageDice: string;
  damageBonus: number;
  advantage?: boolean;
  disadvantage?: boolean;
  bonusAttackDice?: string[];
  label?: string;
  rng?: RngFn;
}): AttackResolution {
  const atkNotation = `1d20${params.attackBonus >= 0 ? `+${params.attackBonus}` : params.attackBonus}`;
  const attackRoll = rollDice(atkNotation, {
    advantage: params.advantage,
    disadvantage: params.disadvantage,
    rng: params.rng,
    label: params.label ?? 'Attack Roll',
  });
  const breakdown: Array<{ label: string; value: string }> = [
    { label: 'd20', value: String(attackRoll.kept[0]) },
    { label: 'Atk', value: formatModifier(params.attackBonus) },
  ];
  if (params.bonusAttackDice?.length) {
    for (const d of params.bonusAttackDice) {
      const br = rollDice(d, { rng: params.rng });
      attackRoll.total += br.total;
      attackRoll.modifier += br.total;
      breakdown.push({ label: 'Buff', value: `+${br.total} (${d})` });
    }
  }
  attackRoll.breakdown = breakdown;

  const hit = attackRoll.isCrit || (!attackRoll.isFumble && attackRoll.total >= params.targetAc);
  if (!hit) {
    return {
      attackRoll,
      hit: false,
      isCrit: false,
      isFumble: attackRoll.isFumble,
      totalDamage: 0,
    };
  }

  const parsed = parseDiceNotation(params.damageDice);
  const dmgCount = attackRoll.isCrit ? parsed.count * 2 : parsed.count;
  const totalBonus = parsed.modifier + params.damageBonus;
  const dmgNotation = `${dmgCount}d${parsed.sides}${totalBonus === 0 ? '' : totalBonus > 0 ? `+${totalBonus}` : totalBonus}`;

  const damageRoll = rollDice(dmgNotation, {
    rng: params.rng,
    label: attackRoll.isCrit ? 'Critical Damage!' : 'Damage',
  });

  const totalDamage = Math.max(1, damageRoll.total);
  return {
    attackRoll,
    hit: true,
    isCrit: attackRoll.isCrit,
    isFumble: false,
    damageRoll,
    totalDamage,
  };
}

export function applyDamage<T extends { hp: number; maxHp: number; tempHp: number; conditions: string[] }>(
  target: T,
  amount: number,
): T {
  const dmg = Math.max(0, Math.floor(amount));
  const absorbed = Math.min(target.tempHp, dmg);
  const tempHp = target.tempHp - absorbed;
  const remaining = dmg - absorbed;
  const hp = Math.max(0, target.hp - remaining);
  const conditions = new Set(target.conditions);
  if (hp === 0) {
    conditions.add('Unconscious');
  }
  return { ...target, hp, tempHp, conditions: Array.from(conditions) };
}

export function applyHealing<T extends { hp: number; maxHp: number; conditions: string[] }>(
  target: T,
  amount: number,
): T {
  const heal = Math.max(0, Math.floor(amount));
  const hp = Math.min(target.maxHp, target.hp + heal);
  const conditions = hp > 0 ? target.conditions.filter((c) => c !== 'Unconscious') : [...target.conditions];
  return { ...target, hp, conditions };
}

export function takeShortRest(
  character: Character,
  hitDiceToSpend = 1,
  rng?: RngFn,
): { character: Character; healed: number; rolls: DiceRollResult[] } {
  const available = Math.min(Math.max(0, hitDiceToSpend), character.hitDiceRemaining);
  const conMod = abilityModifier(character.abilities.con);
  let healed = 0;
  const rolls: DiceRollResult[] = [];
  for (let i = 0; i < available; i++) {
    const notation = `1d${character.hitDie}${conMod >= 0 ? `+${conMod}` : conMod}`;
    const r = rollDice(notation, { rng, label: 'Short Rest Hit Die' });
    rolls.push(r);
    healed += Math.max(1, r.total);
  }
  // Warlock Pact Magic slots recharge on short rest
  const spellSlots = character.spellSlots.map((slot) =>
    slot.isPact ? { ...slot, used: 0 } : slot,
  );
  const classResource =
    character.classResource?.recharge === 'short'
      ? { ...character.classResource, current: character.classResource.max }
      : character.classResource;

  const updated = applyHealing(
    {
      ...character,
      spellSlots,
      classResource,
      hitDiceRemaining: character.hitDiceRemaining - available,
      updatedAt: new Date().toISOString(),
    },
    healed,
  );
  return { character: updated, healed, rolls };
}

export function takeLongRest(character: Character, rulesEra?: RulesEra): Character {
  const era = rulesEra ?? character.rulesEra ?? '2014';
  const hitDiceRemaining =
    era === '2024'
      ? character.level
      : Math.min(character.level, character.hitDiceRemaining + Math.max(1, Math.floor(character.level / 2)));
  return {
    ...character,
    hp: character.maxHp,
    tempHp: 0,
    hitDiceRemaining,
    spellSlots: character.spellSlots.map((slot) => ({ ...slot, used: 0 })),
    classResource: character.classResource
      ? { ...character.classResource, current: character.classResource.max }
      : undefined,
    conditions: character.conditions.filter((c) => c !== 'Unconscious'),
    updatedAt: new Date().toISOString(),
  };
}

export function castSpell(
  character: Character,
  spellId: string,
  rng?: RngFn,
): {
  ok: boolean;
  error?: string;
  character: Character;
  effectRoll?: DiceRollResult;
  spellName?: string;
} {
  const spell = character.spells.find((s) => s.id === spellId);
  if (!spell) {
    return { ok: false, error: 'Spell not known by this character.', character };
  }

  let spellSlots = character.spellSlots;
  if (spell.level > 0) {
    const slot = character.spellSlots.find((s) => s.level >= spell.level && s.used < s.max);
    if (!slot) {
      return { ok: false, error: `No level ${spell.level}+ spell slots remaining.`, character };
    }
    spellSlots = character.spellSlots.map((s) =>
      s.level === slot.level ? { ...s, used: s.used + 1 } : s,
    );
  }

  let effectRoll: DiceRollResult | undefined;
  const spellMod = character.spellcastingAbility
    ? abilityModifier(character.abilities[character.spellcastingAbility])
    : 0;

  if (spell.damageDice) {
    effectRoll = rollDice(spell.damageDice, { rng, label: `${spell.name} Damage` });
  } else if (spell.healDice) {
    const notation = `${spell.healDice}${spellMod >= 0 ? `+${spellMod}` : spellMod}`;
    effectRoll = rollDice(notation, { rng, label: `${spell.name} Healing` });
  }

  return {
    ok: true,
    character: { ...character, spellSlots, updatedAt: new Date().toISOString() },
    effectRoll,
    spellName: spell.name,
  };
}

export function lookupEnemyStatblock(typeOrName: string): EnemyStatblock {
  const key = typeOrName.toLowerCase().replace(/[^a-z0-9]+/g, '_').replace(/^_|_$/g, '');
  if (ENEMY_STATBLOCKS[key]) return ENEMY_STATBLOCKS[key];
  for (const block of Object.values(ENEMY_STATBLOCKS)) {
    if (key.includes(block.id) || block.name.toLowerCase().includes(typeOrName.toLowerCase())) {
      return block;
    }
  }
  return ENEMY_STATBLOCKS.goblin;
}

export function calculateGridDistanceFeet(
  x1: number,
  y1: number,
  x2: number,
  y2: number,
): number {
  return Math.max(Math.abs(x2 - x1), Math.abs(y2 - y1)) * 5;
}

export function getTileTypeAt(map: BattleMapState, x: number, y: number): TerrainType {
  const tile = map.tiles.find((t) => t.x === x && t.y === y);
  return tile?.type ?? 'floor';
}

export function isPassableTerrain(type: TerrainType, tile?: TerrainTile): boolean {
  if (type === 'wall' || type === 'pillar') return false;
  if (type === 'door' && tile?.doorOpen === false) return false;
  return true;
}

export function getTokensInTemplate(map: BattleMapState, tpl: MapTemplate): string[] {
  const hits: string[] = [];
  const sizeSq = Math.max(1, tpl.sizeFeet / 5);
  const rad = (tpl.angleDeg * Math.PI) / 180;
  const dirX = Math.cos(rad);
  const dirY = Math.sin(rad);

  for (const tok of map.tokens) {
    if (!tok.alive) continue;
    const dx = tok.x - tpl.originX;
    const dy = tok.y - tpl.originY;
    const dist = Math.hypot(dx, dy);

    if (tpl.shape === 'sphere') {
      if (dist <= sizeSq + 0.35) hits.push(tok.id);
    } else if (tpl.shape === 'cube') {
      const half = sizeSq / 2;
      if (Math.abs(dx) <= half + 0.1 && Math.abs(dy) <= half + 0.1) hits.push(tok.id);
    } else if (tpl.shape === 'cone') {
      if (dist <= sizeSq + 0.25 && dist > 0) {
        const dot = (dx * dirX + dy * dirY) / dist;
        if (dot >= Math.cos(Math.PI / 4)) hits.push(tok.id);
      } else if (dist === 0) {
        hits.push(tok.id);
      }
    } else if (tpl.shape === 'line') {
      const proj = dx * dirX + dy * dirY;
      const perp = Math.abs(-dx * dirY + dy * dirX);
      if (proj >= -0.25 && proj <= sizeSq + 0.25 && perp <= 0.7) hits.push(tok.id);
    }
  }
  return hits;
}

export function validateTokenMove(
  map: BattleMapState,
  tokenId: string,
  targetX: number,
  targetY: number,
  enforceSpeed = true,
): { ok: boolean; error?: string; distanceFeet: number } {
  const token = map.tokens.find((t) => t.id === tokenId);
  if (!token) return { ok: false, error: 'Token not found.', distanceFeet: 0 };
  if (!token.alive) return { ok: false, error: 'Defeated tokens cannot move.', distanceFeet: 0 };
  if (targetX < 0 || targetX >= map.width || targetY < 0 || targetY >= map.height) {
    return { ok: false, error: 'Target square is outside the battle map.', distanceFeet: 0 };
  }
  const tileObj = map.tiles.find((t) => t.x === targetX && t.y === targetY);
  const terrain = tileObj?.type ?? 'floor';
  if (!isPassableTerrain(terrain, tileObj)) {
    return {
      ok: false,
      error: terrain === 'door' ? 'That door is closed. Click it to open.' : `Cannot move onto ${terrain}.`,
      distanceFeet: 0,
    };
  }
  const occupied = map.tokens.find(
    (t) => t.id !== tokenId && t.alive && t.x === targetX && t.y === targetY,
  );
  if (occupied) {
    return { ok: false, error: `Square is occupied by ${occupied.name}.`, distanceFeet: 0 };
  }

  const baseDist = calculateGridDistanceFeet(token.x, token.y, targetX, targetY);
  const costMultiplier = terrain === 'difficult' || terrain === 'water' ? 2 : 1;
  const distanceFeet = baseDist * costMultiplier;

  if (enforceSpeed) {
    const budget = token.dashed ? token.speed * 2 : token.speed;
    const spent = token.movedFeetThisTurn ?? 0;
    if (spent + distanceFeet > budget) {
      return {
        ok: false,
        error: `Not enough movement (${budget - spent} ft left, need ${distanceFeet} ft).`,
        distanceFeet,
      };
    }
  }

  return { ok: true, distanceFeet };
}

export function createCombatState(
  characters: Character[],
  enemyRequests: Array<{ name?: string; type: string; count?: number }>,
  rng?: RngFn,
): CombatState {
  const combatants: Combatant[] = [];

  for (const ch of characters) {
    const initMod = abilityModifier(ch.abilities.dex) + (ch.initiativeBonus ?? 0);
    const initRoll = rollDice(`1d20${initMod >= 0 ? `+${initMod}` : initMod}`, { rng });
    const primaryWeapon = ch.weapons[0];
    combatants.push({
      id: `cmb_${ch.id}`,
      entityId: ch.id,
      name: ch.name,
      kind: 'player',
      initiative: initRoll.total,
      hp: ch.hp,
      maxHp: ch.maxHp,
      tempHp: ch.tempHp,
      ac: ch.armorClass,
      speed: ch.speed,
      attackBonus: primaryWeapon ? getWeaponAttackModifier(ch, primaryWeapon) : 2,
      damageDice: primaryWeapon ? primaryWeapon.damageDice : '1d4',
      damageBonus: primaryWeapon ? getWeaponDamageModifier(ch, primaryWeapon) : 0,
      damageType: primaryWeapon ? primaryWeapon.damageType : 'bludgeoning',
      rangeFeet: primaryWeapon ? primaryWeapon.rangeFeet : 5,
      conditions: [...ch.conditions],
      xpValue: 0,
      alive: ch.hp > 0,
    });
  }

  let enemyIdx = 1;
  for (const req of enemyRequests) {
    const block = lookupEnemyStatblock(req.type);
    const count = Math.min(Math.max(req.count ?? 1, 1), 6);
    for (let i = 0; i < count; i++) {
      const initRoll = rollDice(`1d20${block.dexMod >= 0 ? `+${block.dexMod}` : block.dexMod}`, { rng });
      const labelName =
        count > 1
          ? `${req.name || block.name} ${i + 1}`
          : req.name || block.name;
      combatants.push({
        id: `cmb_en_${enemyIdx++}_${generateId('e').slice(-4)}`,
        entityId: block.id,
        name: labelName,
        kind: 'enemy',
        initiative: initRoll.total,
        hp: block.maxHp,
        maxHp: block.maxHp,
        tempHp: 0,
        ac: block.ac,
        speed: block.speed,
        attackBonus: block.attackBonus,
        damageDice: block.damageDice,
        damageBonus: block.damageBonus,
        damageType: block.damageType,
        rangeFeet: block.rangeFeet,
        conditions: [],
        xpValue: block.xpValue,
        alive: true,
      });
    }
  }

  combatants.sort((a, b) => b.initiative - a.initiative || (a.kind === 'player' ? -1 : 1));

  return {
    active: true,
    round: 1,
    turnIndex: 0,
    combatants,
  };
}

export function generateProceduralBattleMap(
  biome: MapBiome,
  title: string,
  partyCharacters: Character[],
  enemies: Combatant[] = [],
): BattleMapState {
  const width = 16;
  const height = 12;
  const tileMap = new Map<string, TerrainType>();
  const setTile = (x: number, y: number, type: TerrainType) => {
    if (x >= 0 && x < width && y >= 0 && y < height) {
      tileMap.set(`${x},${y}`, type);
    }
  };

  if (biome === 'dungeon' || biome === 'crypt') {
    for (let x = 0; x < width; x++) {
      setTile(x, 0, 'wall');
      setTile(x, height - 1, 'wall');
    }
    for (let y = 0; y < height; y++) {
      setTile(0, y, 'wall');
      setTile(width - 1, y, 'wall');
    }
    setTile(0, 5, 'door');
    setTile(width - 1, 6, 'door');
    const pillars = [[5, 3], [5, 8], [10, 3], [10, 8]];
    for (const [px, py] of pillars) setTile(px, py, 'pillar');
    if (biome === 'crypt') {
      setTile(7, 5, 'hazard');
      setTile(8, 5, 'hazard');
      setTile(7, 6, 'hazard');
      setTile(8, 6, 'hazard');
    } else {
      setTile(7, 4, 'difficult');
      setTile(8, 7, 'difficult');
    }
  } else if (biome === 'tavern') {
    for (let x = 0; x < width; x++) {
      setTile(x, 0, 'wall');
      setTile(x, height - 1, 'wall');
    }
    for (let y = 0; y < height; y++) {
      setTile(0, y, 'wall');
      setTile(width - 1, y, 'wall');
    }
    setTile(7, height - 1, 'door');
    for (let x = 4; x <= 11; x++) setTile(x, 2, 'pillar');
    setTile(4, 6, 'difficult');
    setTile(5, 6, 'difficult');
    setTile(10, 6, 'difficult');
    setTile(11, 6, 'difficult');
    setTile(7, 8, 'difficult');
  } else if (biome === 'forest') {
    const trees = [[2, 2], [4, 1], [6, 3], [11, 2], [13, 3], [3, 9], [6, 8], [10, 9], [13, 8], [8, 5]];
    for (const [tx, ty] of trees) setTile(tx, ty, 'pillar');
    for (let y = 4; y <= 7; y++) setTile(5, y, 'water');
    setTile(5, 5, 'difficult');
    setTile(9, 4, 'difficult');
    setTile(10, 5, 'difficult');
  } else if (biome === 'ruins') {
    for (let x = 2; x <= 6; x++) setTile(x, 2, 'wall');
    for (let x = 9; x <= 13; x++) setTile(x, 9, 'wall');
    setTile(3, 5, 'pillar');
    setTile(12, 4, 'pillar');
    setTile(7, 5, 'difficult');
    setTile(8, 5, 'difficult');
    setTile(8, 6, 'difficult');
    setTile(11, 6, 'hazard');
  } else if (biome === 'cavern') {
    for (let x = 0; x < width; x++) {
      setTile(x, 0, 'wall');
      setTile(x, height - 1, 'wall');
    }
    setTile(1, 1, 'wall');
    setTile(14, 1, 'wall');
    setTile(1, 10, 'wall');
    setTile(14, 10, 'wall');
    setTile(6, 4, 'water');
    setTile(7, 4, 'water');
    setTile(8, 4, 'water');
    setTile(7, 5, 'water');
    setTile(10, 7, 'pillar');
    setTile(4, 7, 'difficult');
    setTile(12, 5, 'hazard');
  }

  const tiles: TerrainTile[] = Array.from(tileMap.entries()).map(([k, type]) => {
    const [x, y] = k.split(',').map(Number);
    return { x, y, type };
  });

  const used = new Set<string>();
  const findOpenSpot = (startX: number, startY: number, dirX: number): { x: number; y: number } => {
    for (let step = 0; step < width * height; step++) {
      const dx = Math.floor(step / 6) * dirX;
      const dy = (step % 6) - 2;
      const x = Math.min(width - 2, Math.max(1, startX + dx));
      const y = Math.min(height - 2, Math.max(1, startY + dy));
      const key = `${x},${y}`;
      if (!used.has(key) && isPassableTerrain(tileMap.get(key) ?? 'floor')) {
        used.add(key);
        return { x, y };
      }
    }
    return { x: Math.max(1, Math.min(width - 2, startX)), y: Math.max(1, Math.min(height - 2, startY)) };
  };

  const tokens: MapToken[] = [];
  partyCharacters.forEach((ch, idx) => {
    const spot = findOpenSpot(2, 4 + (idx % 4), 1);
    tokens.push({
      id: `tok_${ch.id}`,
      entityId: ch.id,
      name: ch.name,
      kind: 'player',
      x: spot.x,
      y: spot.y,
      color: ch.portraitColor,
      label: ch.name.slice(0, 2).toUpperCase(),
      portraitUrl: ch.portraitUrl,
      hp: ch.hp,
      maxHp: ch.maxHp,
      ac: ch.armorClass,
      speed: ch.speed,
      alive: ch.hp > 0,
      movedFeetThisTurn: 0,
    });
  });

  enemies.forEach((en, idx) => {
    const block = lookupEnemyStatblock(en.entityId);
    const spot = findOpenSpot(12, 4 + (idx % 5), -1);
    tokens.push({
      id: `tok_${en.id}`,
      entityId: en.id,
      name: en.name,
      kind: 'enemy',
      x: spot.x,
      y: spot.y,
      color: block.color,
      label: block.label,
      hp: en.hp,
      maxHp: en.maxHp,
      ac: en.ac,
      speed: en.speed,
      alive: en.alive,
      movedFeetThisTurn: 0,
    });
  });

  return {
    id: generateId('map'),
    title,
    biome,
    width,
    height,
    tiles,
    tokens,
  };
}
