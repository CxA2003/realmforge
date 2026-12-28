import type {
  AbilityKey,
  BackgroundId,
  ClassId,
  CoverTheme,
  EnemyStatblock,
  EquipmentPackId,
  InventoryItem,
  MapBiome,
  OriginFeatId,
  RaceId,
  SkillKey,
  Spell,
  StandardSkillKey,
  Weapon,
} from './types.js';

export const STANDARD_ARRAY = [15, 14, 13, 12, 10, 8] as const;

export const ABILITY_KEYS: AbilityKey[] = ['str', 'dex', 'con', 'int', 'wis', 'cha'];

export const ABILITY_LABELS: Record<AbilityKey, string> = {
  str: 'Strength',
  dex: 'Dexterity',
  con: 'Constitution',
  int: 'Intelligence',
  wis: 'Wisdom',
  cha: 'Charisma',
};

export interface SkillDefinition {
  label: string;
  ability: AbilityKey;
  optional?: boolean;
  fallbackSkill?: StandardSkillKey;
  summary?: string;
}

export const SKILLS: Record<SkillKey, SkillDefinition> = {
  acrobatics: { label: 'Acrobatics', ability: 'dex' },
  animal_handling: { label: 'Animal Handling', ability: 'wis' },
  arcana: { label: 'Arcana', ability: 'int' },
  athletics: { label: 'Athletics', ability: 'str' },
  deception: { label: 'Deception', ability: 'cha' },
  history: { label: 'History', ability: 'int' },
  insight: { label: 'Insight', ability: 'wis' },
  intimidation: { label: 'Intimidation', ability: 'cha' },
  investigation: { label: 'Investigation', ability: 'int' },
  medicine: { label: 'Medicine', ability: 'wis' },
  nature: { label: 'Nature', ability: 'int' },
  perception: { label: 'Perception', ability: 'wis' },
  performance: { label: 'Performance', ability: 'cha' },
  persuasion: { label: 'Persuasion', ability: 'cha' },
  religion: { label: 'Religion', ability: 'int' },
  sleight_of_hand: { label: 'Sleight of Hand', ability: 'dex' },
  stealth: { label: 'Stealth', ability: 'dex' },
  survival: { label: 'Survival', ability: 'wis' },
  // 6 Optional RealmForge Homebrew Skills
  occultism: {
    label: 'Occultism',
    ability: 'int',
    optional: true,
    fallbackSkill: 'arcana',
    summary: 'Curses, eldritch pacts, ley lines & dream planes.',
  },
  grafting: {
    label: 'Grafting',
    ability: 'int',
    optional: true,
    fallbackSkill: 'medicine',
    summary: 'Harvest monster parts & stabilize chimeric strain.',
  },
  sigilcraft: {
    label: 'Sigilcraft',
    ability: 'int',
    optional: true,
    fallbackSkill: 'arcana',
    summary: 'Read, draft, or disrupt wards and spatial anchors.',
  },
  streetwise: {
    label: 'Streetwise',
    ability: 'cha',
    optional: true,
    fallbackSkill: 'persuasion',
    summary: 'Black markets, dead-drops, safehouses & syndicate moods.',
  },
  tactics: {
    label: 'Tactics',
    ability: 'int',
    optional: true,
    fallbackSkill: 'insight',
    summary: 'Predict ambush angles, morale & formation weak points.',
  },
  lucidity: {
    label: 'Lucidity',
    ability: 'wis',
    optional: true,
    fallbackSkill: 'insight',
    summary: 'Navigate dreamscapes & resist waking hallucinations.',
  },
};

export const STANDARD_SKILL_KEYS: StandardSkillKey[] = (
  Object.keys(SKILLS) as SkillKey[]
).filter((k): k is StandardSkillKey => !SKILLS[k].optional);

export const OPTIONAL_SKILL_KEYS: SkillKey[] = (
  Object.keys(SKILLS) as SkillKey[]
).filter((k) => Boolean(SKILLS[k].optional));

export const CONDITIONS = [
  'Blinded',
  'Charmed',
  'Deafened',
  'Frightened',
  'Grappled',
  'Incapacitated',
  'Invisible',
  'Paralyzed',
  'Petrified',
  'Poisoned',
  'Prone',
  'Restrained',
  'Stunned',
  'Unconscious',
] as const;

export interface RaceDefinition {
  id: RaceId;
  name: string;
  speed: number;
  darkvision?: number;
  bonuses: Partial<Record<AbilityKey, number>>;
  traits: string[];
  accentColor: string;
  source: 'srd' | 'expanded';
}

export const RACES: Record<RaceId, RaceDefinition> = {
  human: {
    id: 'human',
    name: 'Human',
    speed: 30,
    bonuses: { str: 1, dex: 1, con: 1, int: 1, wis: 1, cha: 1 },
    traits: ['+1 All Abilities', 'Extra Language', 'Versatile'],
    accentColor: '#c9a66b',
    source: 'srd',
  },
  elf: {
    id: 'elf',
    name: 'Elf',
    speed: 30,
    darkvision: 60,
    bonuses: { dex: 2, wis: 1 },
    traits: ['Darkvision 60ft', 'Fey Ancestry', 'Keen Senses'],
    accentColor: '#5da99c',
    source: 'srd',
  },
  dwarf: {
    id: 'dwarf',
    name: 'Dwarf',
    speed: 25,
    darkvision: 60,
    bonuses: { con: 2, str: 1 },
    traits: ['Darkvision 60ft', 'Dwarven Resilience', 'Stonecunning'],
    accentColor: '#c27b48',
    source: 'srd',
  },
  halfling: {
    id: 'halfling',
    name: 'Halfling',
    speed: 25,
    bonuses: { dex: 2, cha: 1 },
    traits: ['Lucky', 'Brave', 'Nimbleness'],
    accentColor: '#a6c46b',
    source: 'srd',
  },
  dragonborn: {
    id: 'dragonborn',
    name: 'Dragonborn',
    speed: 30,
    bonuses: { str: 2, cha: 1 },
    traits: ['Breath Weapon', 'Damage Resistance', 'Draconic Ancestry'],
    accentColor: '#c44d3f',
    source: 'srd',
  },
  gnome: {
    id: 'gnome',
    name: 'Gnome',
    speed: 25,
    darkvision: 60,
    bonuses: { int: 2, con: 1 },
    traits: ['Darkvision 60ft', 'Gnome Cunning', 'Tinker / Illusion'],
    accentColor: '#6fa8d6',
    source: 'srd',
  },
  half_elf: {
    id: 'half_elf',
    name: 'Half-Elf',
    speed: 30,
    darkvision: 60,
    bonuses: { cha: 2, dex: 1, con: 1 },
    traits: ['Darkvision 60ft', 'Fey Ancestry', 'Skill Versatility'],
    accentColor: '#8d9ec9',
    source: 'srd',
  },
  half_orc: {
    id: 'half_orc',
    name: 'Half-Orc',
    speed: 30,
    darkvision: 60,
    bonuses: { str: 2, con: 1 },
    traits: ['Darkvision 60ft', 'Relentless Endurance', 'Savage Attacks'],
    accentColor: '#7a8f58',
    source: 'srd',
  },
  tiefling: {
    id: 'tiefling',
    name: 'Tiefling',
    speed: 30,
    darkvision: 60,
    bonuses: { cha: 2, int: 1 },
    traits: ['Darkvision 60ft', 'Fire Resistance', 'Infernal Legacy'],
    accentColor: '#a84a6b',
    source: 'srd',
  },
  aasimar: {
    id: 'aasimar',
    name: 'Aasimar',
    speed: 30,
    darkvision: 60,
    bonuses: { cha: 2, wis: 1 },
    traits: ['Radiant/Necrotic Resist', 'Healing Hands', 'Celestial Shroud'],
    accentColor: '#e8d084',
    source: 'expanded',
  },
  goliath: {
    id: 'goliath',
    name: 'Goliath',
    speed: 30,
    bonuses: { str: 2, con: 1 },
    traits: ['Powerful Build', 'Stone Endurance', 'Cold Resistance'],
    accentColor: '#7e90a3',
    source: 'expanded',
  },
  tabaxi: {
    id: 'tabaxi',
    name: 'Tabaxi',
    speed: 30,
    darkvision: 60,
    bonuses: { dex: 2, cha: 1 },
    traits: ['Feline Agility', 'Claws', 'Stealth & Perception'],
    accentColor: '#d19858',
    source: 'expanded',
  },
  warforged: {
    id: 'warforged',
    name: 'Warforged',
    speed: 30,
    bonuses: { con: 2, str: 1 },
    traits: ['Integrated Protection (+1 AC)', 'Constructed Resilience', 'Sentry Rest'],
    accentColor: '#75919c',
    source: 'expanded',
  },
  changeling: {
    id: 'changeling',
    name: 'Changeling',
    speed: 30,
    bonuses: { cha: 2, dex: 1 },
    traits: ['Shapechanger', 'Social Instincts', 'Adaptive Mask'],
    accentColor: '#b39bc8',
    source: 'expanded',
  },
};

export interface OriginFeatDefinition {
  id: OriginFeatId;
  name: string;
  summary: string;
  source: 'srd' | 'homebrew';
}

export const ORIGIN_FEATS: Record<OriginFeatId, OriginFeatDefinition> = {
  alert: { id: 'alert', name: 'Alert', summary: 'Add Proficiency Bonus to Initiative; may swap Initiative with a willing ally.', source: 'srd' },
  crafter: { id: 'crafter', name: 'Crafter', summary: '3 Artisan Tools, 20% nonmagical discount, fast crafting on long rests.', source: 'srd' },
  healer: { id: 'healer', name: 'Healer', summary: 'Spend a target Hit Die + PB with a healer kit; reroll 1s on healing dice.', source: 'srd' },
  lucky: { id: 'lucky', name: 'Lucky', summary: 'PB Luck Points/long rest for advantage on a d20 or disadvantage on an attacker.', source: 'srd' },
  magic_initiate: { id: 'magic_initiate', name: 'Magic Initiate', summary: '2 cantrips + 1st-level spell with 1 free cast per long rest.', source: 'srd' },
  musician: { id: 'musician', name: 'Musician', summary: '3 instruments; grant Heroic Inspiration to PB allies on rest.', source: 'srd' },
  savage_attacker: { id: 'savage_attacker', name: 'Savage Attacker', summary: 'Once per turn roll weapon damage dice twice and take either result.', source: 'srd' },
  skilled: { id: 'skilled', name: 'Skilled', summary: 'Gain proficiency in any 3 skills or tools.', source: 'srd' },
  tavern_brawler: { id: 'tavern_brawler', name: 'Tavern Brawler', summary: 'd4 unarmed strikes, reroll 1s, improvised weapons, push 5ft on hit.', source: 'srd' },
  tough: { id: 'tough', name: 'Tough', summary: '+2 maximum Hit Points per character level (applied immediately).', source: 'srd' },
  // 9 RealmForge Homebrew Origin Feats
  oathbound: { id: 'oathbound', name: 'Oathbound', summary: '+1 AC vs opportunity attacks; 1/short rest ally adv vs charmed/frightened.', source: 'homebrew' },
  dead_drop_savvy: { id: 'dead_drop_savvy', name: 'Dead-Drop Savvy', summary: 'Thieves tools/forgery use DEX or INT; leave secret coded messages 1/day.', source: 'homebrew' },
  arcane_resonance: { id: 'arcane_resonance', name: 'Arcane Resonance', summary: '+1 extra cantrip; 1/short rest add +1d4 to a Concentration save.', source: 'homebrew' },
  marginalia_scholar: { id: 'marginalia_scholar', name: 'Marginalia Scholar', summary: 'Half spell copying time; +1d4 on Arcana/History when consulting notes.', source: 'homebrew' },
  house_edge: { id: 'house_edge', name: 'House Edge', summary: 'Playing cards prof; 1/long rest reroll a 1 on Init, Deception, or Sleight of Hand.', source: 'homebrew' },
  butchers_precision: { id: 'butchers_precision', name: "Butcher's Precision", summary: 'Adv harvesting monster parts; +2 crit damage vs beasts/monstrosities/aberrations.', source: 'homebrew' },
  surveyors_ward: { id: 'surveyors_ward', name: "Surveyor's Ward", summary: 'Adv vs observed magical traps; learn Chalk Glyph cantrip.', source: 'homebrew' },
  lucid_anchor: { id: 'lucid_anchor', name: 'Lucid Anchor', summary: 'Adv vs sleep & dream effects; learn Lullaby Hum cantrip.', source: 'homebrew' },
  shackle_wise: { id: 'shackle_wise', name: 'Shackle-Wise', summary: 'Improvised chains/ropes prof; grappled foes take -1 to escape checks.', source: 'homebrew' },
};

export interface EquipmentPackDefinition {
  id: EquipmentPackId;
  name: string;
  costGp: number;
  items: InventoryItem[];
}

export const EQUIPMENT_PACKS: Record<EquipmentPackId, EquipmentPackDefinition> = {
  burglar: {
    id: 'burglar',
    name: "Burglar's Pack",
    costGp: 16,
    items: [
      { id: 'pk-lantern', name: 'Hooded Lantern & Oil', qty: 1, weight: 3 },
      { id: 'pk-crowbar', name: 'Crowbar & Pitons', qty: 1, weight: 7 },
      { id: 'pk-ballbearings', name: 'Ball Bearings & String', qty: 1, weight: 2 },
      { id: 'pk-rope-b', name: 'Hempen Rope (50 ft)', qty: 1, weight: 10 },
      { id: 'pk-rations-b', name: 'Rations (days)', qty: 5, weight: 10 },
    ],
  },
  diplomat: {
    id: 'diplomat',
    name: "Diplomat's Pack",
    costGp: 39,
    items: [
      { id: 'pk-fineclothes', name: 'Fine Clothes & Wax Seal', qty: 1, weight: 6 },
      { id: 'pk-cases', name: 'Map/Scroll Cases & Ink', qty: 2, weight: 2 },
      { id: 'pk-paper', name: 'Parchment Sheets', qty: 5, weight: 0.5 },
      { id: 'pk-lamp', name: 'Brass Lamp & Perfume', qty: 1, weight: 2 },
    ],
  },
  dungeoneer: {
    id: 'dungeoneer',
    name: "Dungeoneer's Pack",
    costGp: 12,
    items: [
      { id: 'pk-torches-d', name: 'Torch', qty: 10, weight: 10 },
      { id: 'pk-crowbar-d', name: 'Crowbar & Hammer', qty: 1, weight: 8 },
      { id: 'pk-pitons', name: 'Iron Pitons', qty: 10, weight: 2.5 },
      { id: 'pk-rope-d', name: 'Hempen Rope (50 ft)', qty: 1, weight: 10 },
      { id: 'pk-rations-d', name: 'Rations (days)', qty: 10, weight: 20 },
    ],
  },
  entertainer: {
    id: 'entertainer',
    name: "Entertainer's Pack",
    costGp: 40,
    items: [
      { id: 'pk-costumes', name: 'Stage Costumes', qty: 2, weight: 8 },
      { id: 'pk-disguise', name: 'Disguise Kit', qty: 1, weight: 3 },
      { id: 'pk-candles', name: 'Tallow Candles', qty: 5, weight: 0.5 },
      { id: 'pk-rations-e', name: 'Rations (days)', qty: 5, weight: 10 },
    ],
  },
  explorer: {
    id: 'explorer',
    name: "Explorer's Pack",
    costGp: 10,
    items: [
      { id: 'pk-bedroll', name: 'Bedroll & Mess Kit', qty: 1, weight: 8 },
      { id: 'pk-torches-x', name: 'Torch', qty: 10, weight: 10 },
      { id: 'pk-rope-x', name: 'Hempen Rope (50 ft)', qty: 1, weight: 10 },
      { id: 'pk-rations-x', name: 'Rations (days)', qty: 10, weight: 20 },
    ],
  },
  priest: {
    id: 'priest',
    name: "Priest's Pack",
    costGp: 19,
    items: [
      { id: 'pk-vestments', name: 'Vestments & Blanket', qty: 1, weight: 7 },
      { id: 'pk-censer', name: 'Incense & Censer', qty: 1, weight: 2 },
      { id: 'pk-alms', name: 'Alms Box', qty: 1, weight: 1 },
      { id: 'pk-candles-p', name: 'Candles', qty: 10, weight: 1 },
    ],
  },
  scholar: {
    id: 'scholar',
    name: "Scholar's Pack",
    costGp: 40,
    items: [
      { id: 'pk-lorebook', name: 'Book of Lore', qty: 1, weight: 5 },
      { id: 'pk-ink', name: 'Ink Bottle & Quill', qty: 1, weight: 0.5 },
      { id: 'pk-parchment', name: 'Parchment Sheets', qty: 10, weight: 1 },
      { id: 'pk-knife', name: 'Small Knife & Sand', qty: 1, weight: 1 },
    ],
  },
};

export const SIGNATURE_GEAR: Record<string, InventoryItem> = {
  weighted_tarot: { id: 'sig-tarot', name: 'Weighted Tarot Deck', qty: 1, weight: 0.5, notes: 'Spell focus & 1d4 dart weapon' },
  bonesaw_scalpel: { id: 'sig-scalpel', name: 'Bone-Saw Scalpel', qty: 1, weight: 1, notes: 'Harvesting precision tool' },
  chalk_stylus: { id: 'sig-stylus', name: 'Chalk-Core Stylus', qty: 1, weight: 0.5, notes: '10 charges of glowing chalk' },
  moon_lantern: { id: 'sig-lantern', name: 'Moon-Glass Lantern', qty: 1, weight: 2, notes: 'Dim violet light (15 ft)' },
  cipher_ring: { id: 'sig-ring', name: 'Cipher Signet Ring', qty: 1, weight: 0.1, notes: 'Hidden micro-symbol seal' },
  field_lectern: { id: 'sig-lectern', name: 'Folding Field Lectern', qty: 1, weight: 3, notes: 'Protects scrolls during ritual prep' },
  reliquary_bell: { id: 'sig-bell', name: 'Reliquary Bell', qty: 1, weight: 1, notes: 'Holy symbol; rings silently underwater' },
  spore_satchel: { id: 'sig-satchel', name: 'Spore-Safe Satchel', qty: 1, weight: 2, notes: 'Preserves 3 organic samples 7 days' },
  plumb_line: { id: 'sig-plumb', name: 'Bastion Plumb-Line', qty: 1, weight: 1, notes: 'Detects hollow masonry within 5 ft' },
};

export const SPELLS_CATALOG: Spell[] = [
  // Core SRD Cantrips
  { id: 'fire-bolt', name: 'Fire Bolt', level: 0, school: 'Evocation', castingTime: '1 action', rangeFeet: 120, description: 'Hurl a mote of fire at a creature or object.', damageDice: '1d10', damageType: 'fire', isAttackRoll: true, classes: ['wizard', 'sorcerer', 'artificer'], source: 'srd' },
  { id: 'eldritch-blast', name: 'Eldritch Blast', level: 0, school: 'Evocation', castingTime: '1 action', rangeFeet: 120, description: 'A beam of crackling force streaks toward a creature.', damageDice: '1d10', damageType: 'force', isAttackRoll: true, classes: ['warlock'], source: 'srd' },
  { id: 'sacred-flame', name: 'Sacred Flame', level: 0, school: 'Evocation', castingTime: '1 action', rangeFeet: 60, description: 'Flame-like radiance descends on a creature.', damageDice: '1d8', damageType: 'radiant', saveAbility: 'dex', classes: ['cleric'], source: 'srd' },
  { id: 'vicious-mockery', name: 'Vicious Mockery', level: 0, school: 'Enchantment', castingTime: '1 action', rangeFeet: 60, description: 'Unleash barbed insults laced with subtle enchantments.', damageDice: '1d4', damageType: 'psychic', saveAbility: 'wis', classes: ['bard'], source: 'srd' },
  { id: 'guidance', name: 'Guidance', level: 0, school: 'Divination', castingTime: '1 action', rangeFeet: 5, description: 'Touch a creature to add 1d4 to one ability check.', concentration: true, classes: ['cleric', 'druid', 'artificer', 'dreamwalker'], source: 'srd' },
  { id: 'mage-hand', name: 'Mage Hand', level: 0, school: 'Conjuration', castingTime: '1 action', rangeFeet: 30, description: 'Conjure a spectral floating hand to manipulate objects.', classes: ['wizard', 'sorcerer', 'warlock', 'bard', 'artificer', 'wardkeeper', 'graftwright'], source: 'srd' },
  { id: 'minor-illusion', name: 'Minor Illusion', level: 0, school: 'Illusion', castingTime: '1 action', rangeFeet: 30, description: 'Create a faint sound or still image for 1 minute.', classes: ['wizard', 'sorcerer', 'warlock', 'bard', 'dreamwalker'], source: 'srd' },
  { id: 'shillelagh', name: 'Shillelagh', level: 0, school: 'Transmutation', castingTime: '1 bonus action', rangeFeet: 5, description: 'Imbue a club or staff with nature power (1d8, WIS).', classes: ['druid'], source: 'srd' },
  { id: 'produce-flame', name: 'Produce Flame', level: 0, school: 'Conjuration', castingTime: '1 action', rangeFeet: 30, description: 'A flickering flame appears in your hand and can be hurled.', damageDice: '1d8', damageType: 'fire', isAttackRoll: true, classes: ['druid'], source: 'srd' },
  { id: 'ray-of-frost', name: 'Ray of Frost', level: 0, school: 'Evocation', castingTime: '1 action', rangeFeet: 60, description: 'A frigid beam chills a foe and slows its speed by 10 ft.', damageDice: '1d8', damageType: 'cold', isAttackRoll: true, classes: ['wizard', 'sorcerer'], source: 'srd' },
  { id: 'toll-the-dead', name: 'Toll the Dead', level: 0, school: 'Necromancy', castingTime: '1 action', rangeFeet: 60, description: 'A mournful bell tolls; 1d8 necrotic (1d12 if target is wounded).', damageDice: '1d8', damageType: 'necrotic', saveAbility: 'wis', classes: ['cleric', 'warlock', 'wizard'], source: 'srd' },
  // 6 New Homebrew Cantrips (§9.1)
  { id: 'ink-flare', name: 'Ink Flare', level: 0, school: 'Illusion', castingTime: '1 action', rangeFeet: 60, description: '1d6 psychic; target has disadvantage on next Perception check.', damageDice: '1d6', damageType: 'psychic', isAttackRoll: true, classes: ['wizard', 'bard', 'wardkeeper', 'artificer'], source: 'homebrew' },
  { id: 'stitch-wound', name: 'Stitch Wound', level: 0, school: 'Necromancy', castingTime: '1 action', rangeFeet: 5, description: 'Stabilize at 0 HP and grant 1d4 temp HP.', healDice: '1d4', classes: ['cleric', 'druid', 'artificer', 'graftwright'], source: 'homebrew' },
  { id: 'shuffle-step', name: 'Shuffle Step', level: 0, school: 'Conjuration', castingTime: '1 bonus action', rangeFeet: 0, description: 'Move 5 ft without provoking opportunity attacks from one foe.', classes: ['bard', 'cartomancer', 'wizard', 'sorcerer'], source: 'homebrew' },
  { id: 'lullaby-hum', name: 'Lullaby Hum', level: 0, school: 'Enchantment', castingTime: '1 action', rangeFeet: 30, description: 'WIS save: 1d4 psychic and -1d4 to next Initiative or Perception.', damageDice: '1d4', damageType: 'psychic', saveAbility: 'wis', classes: ['dreamwalker', 'bard', 'cleric'], source: 'homebrew' },
  { id: 'chalk-glyph', name: 'Chalk Glyph', level: 0, school: 'Abjuration', castingTime: '1 action', rangeFeet: 5, description: 'Draw a 5-ft glowing sigil that chimes when crossed.', classes: ['wardkeeper', 'wizard', 'artificer'], source: 'homebrew' },
  { id: 'bone-splinter', name: 'Bone Splinter', level: 0, school: 'Transmutation', castingTime: '1 action', rangeFeet: 30, description: '1d8 piercing attack; crits reduce target speed by 10 ft.', damageDice: '1d8', damageType: 'piercing', isAttackRoll: true, classes: ['graftwright', 'warlock', 'druid', 'sorcerer'], source: 'homebrew' },
  // Core SRD 1st-level Spells
  { id: 'magic-missile', name: 'Magic Missile', level: 1, school: 'Evocation', castingTime: '1 action', rangeFeet: 120, description: 'Three glowing darts strike unerringly.', damageDice: '3d4+3', damageType: 'force', classes: ['wizard', 'sorcerer'], source: 'srd' },
  { id: 'shield', name: 'Shield', level: 1, school: 'Abjuration', castingTime: '1 reaction', rangeFeet: 0, description: '+5 AC until the start of your next turn.', classes: ['wizard', 'sorcerer', 'wardkeeper', 'graftwright'], source: 'srd' },
  { id: 'burning-hands', name: 'Burning Hands', level: 1, school: 'Evocation', castingTime: '1 action', rangeFeet: 15, description: 'A 15-ft cone of flame erupts from your hands.', damageDice: '3d6', damageType: 'fire', saveAbility: 'dex', classes: ['wizard', 'sorcerer'], source: 'srd' },
  { id: 'cure-wounds', name: 'Cure Wounds', level: 1, school: 'Evocation', castingTime: '1 action', rangeFeet: 5, description: 'Restore hit points with warm light.', healDice: '1d8', classes: ['cleric', 'druid', 'bard', 'paladin', 'ranger', 'artificer'], source: 'srd' },
  { id: 'healing-word', name: 'Healing Word', level: 1, school: 'Evocation', castingTime: '1 bonus action', rangeFeet: 60, description: 'A whispered word mends wounds from afar.', healDice: '1d4', classes: ['cleric', 'druid', 'bard'], source: 'srd' },
  { id: 'guiding-bolt', name: 'Guiding Bolt', level: 1, school: 'Evocation', castingTime: '1 action', rangeFeet: 120, description: 'Radiant bolt deals 4d6 damage and grants next attacker adv.', damageDice: '4d6', damageType: 'radiant', isAttackRoll: true, classes: ['cleric'], source: 'srd' },
  { id: 'bless', name: 'Bless', level: 1, school: 'Enchantment', castingTime: '1 action', rangeFeet: 30, description: 'Up to three allies add 1d4 to attacks and saves.', concentration: true, classes: ['cleric', 'paladin'], source: 'srd' },
  { id: 'faerie-fire', name: 'Faerie Fire', level: 1, school: 'Evocation', castingTime: '1 action', rangeFeet: 60, description: 'Outline foes in pale light, granting adv against them.', concentration: true, classes: ['artificer', 'bard', 'druid'], source: 'srd' },
  { id: 'entangle', name: 'Entangle', level: 1, school: 'Conjuration', castingTime: '1 action', rangeFeet: 90, description: 'Grasping weeds sprout and restrain foes in a 20-ft square.', concentration: true, saveAbility: 'str', classes: ['druid'], source: 'srd' },
  { id: 'dissonant-whispers', name: 'Dissonant Whispers', level: 1, school: 'Enchantment', castingTime: '1 action', rangeFeet: 60, description: 'WIS save: 3d6 psychic and target flees on reaction.', damageDice: '3d6', damageType: 'psychic', saveAbility: 'wis', classes: ['bard', 'graftwright'], source: 'srd' },
  { id: 'hex', name: 'Hex', level: 1, school: 'Enchantment', castingTime: '1 bonus action', rangeFeet: 90, description: 'Curse a target for +1d6 necrotic on your hits.', damageDice: '1d6', damageType: 'necrotic', concentration: true, classes: ['warlock'], source: 'srd' },
  { id: 'armor-of-agathys', name: 'Armor of Agathys', level: 1, school: 'Abjuration', castingTime: '1 action', rangeFeet: 0, description: 'Gain 5 temp HP; melee attackers take 5 cold damage.', classes: ['warlock'], source: 'srd' },
  { id: 'hunters-mark', name: "Hunter's Mark", level: 1, school: 'Divination', castingTime: '1 bonus action', rangeFeet: 90, description: 'Mark a quarry for +1d6 weapon damage.', damageDice: '1d6', damageType: 'piercing', concentration: true, classes: ['ranger'], source: 'srd' },
  { id: 'divine-smite', name: 'Divine Smite', level: 1, school: 'Evocation', castingTime: 'on hit', rangeFeet: 5, description: 'Channel radiant wrath into a weapon strike.', damageDice: '2d8', damageType: 'radiant', classes: ['paladin'], source: 'srd' },
  { id: 'sleep', name: 'Sleep', level: 1, school: 'Enchantment', castingTime: '1 action', rangeFeet: 90, description: 'Put 5d8 HP worth of creatures into magical slumber.', classes: ['bard', 'sorcerer', 'wizard', 'dreamwalker'], source: 'srd' },
  { id: 'chromatic-orb', name: 'Chromatic Orb', level: 1, school: 'Evocation', castingTime: '1 action', rangeFeet: 90, description: 'Hurl a 4-inch sphere of chosen elemental energy.', damageDice: '3d8', damageType: 'lightning', isAttackRoll: true, classes: ['sorcerer', 'wizard'], source: 'srd' },
  // 6 New Homebrew 1st-level Spells (§9.2)
  { id: 'ward-thread', name: 'Ward-Thread', level: 1, school: 'Abjuration', castingTime: '1 action', rangeFeet: 30, description: 'Tether an ally; reaction reduces damage by 1d6 + mod.', concentration: true, classes: ['wardkeeper', 'paladin', 'cleric', 'artificer'], source: 'homebrew' },
  { id: 'sanguine-brand', name: 'Sanguine Brand', level: 1, school: 'Divination', castingTime: '1 bonus action', rangeFeet: 60, description: 'Mark a target for +1d4 necrotic once/turn & track within 1 mile.', damageDice: '1d4', damageType: 'necrotic', concentration: true, classes: ['ranger', 'paladin', 'warlock', 'graftwright'], source: 'homebrew' },
  { id: 'somnus-mist', name: 'Somnus Mist', level: 1, school: 'Illusion', castingTime: '1 action', rangeFeet: 30, description: '10-ft hazy sphere; CON save or half speed & no reactions.', concentration: true, saveAbility: 'con', classes: ['dreamwalker', 'bard', 'sorcerer', 'wizard'], source: 'homebrew' },
  { id: 'iron-verdict', name: 'Iron Verdict', level: 1, school: 'Evocation', castingTime: '1 bonus action', rangeFeet: 0, description: 'Next hit deals +1d8 force; STR save or knocked prone.', damageDice: '1d8', damageType: 'force', concentration: true, saveAbility: 'str', classes: ['paladin', 'wardkeeper', 'cleric'], source: 'homebrew' },
  { id: 'false-draw', name: 'False Draw', level: 1, school: 'Illusion', castingTime: '1 reaction', rangeFeet: 30, description: 'Impose disadvantage on an attack against you or an ally.', classes: ['cartomancer', 'bard', 'wizard', 'warlock'], source: 'homebrew' },
  { id: 'briar-snare', name: 'Briar Snare', level: 1, school: 'Transmutation', castingTime: '1 action', rangeFeet: 60, description: '10-ft barbed roots; DEX save or restrained.', concentration: true, saveAbility: 'dex', classes: ['druid', 'ranger'], source: 'homebrew' },
];

export interface ClassResourceDef {
  name: string;
  recharge: 'short' | 'long';
  computeMax: (level: number, abilities: Record<AbilityKey, number>, pb: number) => number;
}

export interface ClassDefinition {
  id: ClassId;
  name: string;
  hitDie: number;
  baseArmorClass: number;
  maxDexBonus: number | null; // null = unlimited
  acFormula?: 'standard' | 'barbarian_unarmored' | 'monk_unarmored' | 'graftwright_living';
  savingThrows: AbilityKey[];
  skillChoices: SkillKey[];
  skillCount: number;
  spellcastingAbility?: AbilityKey;
  casterType?: 'full' | 'half_lv1' | 'half' | 'third' | 'pact';
  subclassLabel: string;
  subclassLevel: number;
  subclasses: string[];
  resource?: ClassResourceDef;
  startingGold: number;
  startingWeapons: Weapon[];
  defaultSpellIds: string[];
  startingItems: InventoryItem[];
  defaultPack: EquipmentPackId;
  portraitColor: string;
  flavor: string;
  source: 'srd' | 'homebrew';
}

const ALL_STANDARD_SKILLS: SkillKey[] = [...STANDARD_SKILL_KEYS];
const mod = (s: number) => Math.floor((s - 10) / 2);

export const CLASSES: Record<ClassId, ClassDefinition> = {
  artificer: {
    id: 'artificer',
    name: 'Artificer',
    hitDie: 8,
    baseArmorClass: 14,
    maxDexBonus: 2,
    savingThrows: ['con', 'int'],
    skillChoices: ['arcana', 'history', 'investigation', 'medicine', 'nature', 'perception', 'sleight_of_hand', 'grafting', 'sigilcraft'],
    skillCount: 2,
    spellcastingAbility: 'int',
    casterType: 'half_lv1',
    subclassLabel: 'Specialist',
    subclassLevel: 3,
    subclasses: ['Alchemist', 'Armorer', 'Artillerist', 'Battle Smith'],
    resource: { name: 'Infusions', recharge: 'long', computeMax: (l) => (l >= 2 ? 2 : 1) },
    startingGold: 15,
    startingWeapons: [
      { id: 'light-crossbow', name: 'Light Crossbow', damageDice: '1d8', damageType: 'piercing', ability: 'dex', ranged: true, rangeFeet: 80, properties: ['Loading'] },
      { id: 'handaxe', name: 'Handaxe', damageDice: '1d6', damageType: 'slashing', ability: 'str', rangeFeet: 20, properties: ['Light', 'Thrown'] },
    ],
    defaultSpellIds: ['fire-bolt', 'guidance', 'cure-wounds', 'faerie-fire'],
    startingItems: [
      { id: 'tinkers-tools', name: "Tinker's Tools", qty: 1, weight: 10 },
      { id: 'scale-mail-a', name: 'Scale Mail', qty: 1, weight: 45, notes: 'AC 14 + DEX (max 2)' },
      SIGNATURE_GEAR.field_lectern,
    ],
    defaultPack: 'scholar',
    portraitColor: '#4c8e99',
    flavor: 'Arcane inventor infusing steel and clockwork with spells.',
    source: 'srd',
  },
  barbarian: {
    id: 'barbarian',
    name: 'Barbarian',
    hitDie: 12,
    baseArmorClass: 10,
    maxDexBonus: null,
    acFormula: 'barbarian_unarmored',
    savingThrows: ['str', 'con'],
    skillChoices: ['animal_handling', 'athletics', 'intimidation', 'nature', 'perception', 'survival'],
    skillCount: 2,
    subclassLabel: 'Primal Path',
    subclassLevel: 3,
    subclasses: ['Berserker', 'Totem Warrior', 'Wild Heart', 'World Tree', 'Zealot', 'Ancestral Guardian', 'Storm Herald', 'Beast', 'Wild Magic', 'Giant'],
    resource: { name: 'Rage', recharge: 'long', computeMax: (l) => (l >= 17 ? 6 : l >= 12 ? 5 : l >= 6 ? 4 : l >= 3 ? 3 : 2) },
    startingGold: 10,
    startingWeapons: [
      { id: 'greataxe', name: 'Greataxe', damageDice: '1d12', damageType: 'slashing', ability: 'str', rangeFeet: 5, properties: ['Heavy', 'Two-Handed'] },
      { id: 'javelin-b', name: 'Javelin', damageDice: '1d6', damageType: 'piercing', ability: 'str', ranged: true, rangeFeet: 30, properties: ['Thrown'] },
    ],
    defaultSpellIds: [],
    startingItems: [
      { id: 'healing-potion', name: 'Potion of Healing', qty: 1, weight: 0.5, notes: 'Heals 2d4+2 HP' },
    ],
    defaultPack: 'explorer',
    portraitColor: '#a63838',
    flavor: 'Primal fury incarnate — shrugs off blows through sheer Rage.',
    source: 'srd',
  },
  bard: {
    id: 'bard',
    name: 'Bard',
    hitDie: 8,
    baseArmorClass: 11,
    maxDexBonus: null,
    savingThrows: ['dex', 'cha'],
    skillChoices: [...ALL_STANDARD_SKILLS, 'streetwise'],
    skillCount: 3,
    spellcastingAbility: 'cha',
    casterType: 'full',
    subclassLabel: 'College',
    subclassLevel: 3,
    subclasses: ['Lore', 'Valor', 'Dance', 'Glamour', 'Swords', 'Whispers', 'Creation', 'Eloquence', 'Spirits'],
    resource: { name: 'Bardic Inspiration', recharge: 'long', computeMax: (_l, ab) => Math.max(1, mod(ab.cha)) },
    startingGold: 15,
    startingWeapons: [
      { id: 'rapier-b', name: 'Rapier', damageDice: '1d8', damageType: 'piercing', ability: 'dex', finesse: true, rangeFeet: 5, properties: ['Finesse'] },
      { id: 'dagger-b', name: 'Dagger', damageDice: '1d4', damageType: 'piercing', ability: 'dex', finesse: true, rangeFeet: 20, properties: ['Finesse', 'Light'] },
    ],
    defaultSpellIds: ['vicious-mockery', 'mage-hand', 'healing-word', 'dissonant-whispers', 'faerie-fire', 'sleep'],
    startingItems: [
      { id: 'lute', name: 'Carved Lute', qty: 1, weight: 2, notes: 'Spellcasting focus' },
      { id: 'leather-b', name: 'Leather Armor', qty: 1, weight: 10, notes: 'AC 11 + DEX' },
    ],
    defaultPack: 'entertainer',
    portraitColor: '#9c4e8a',
    flavor: 'Virtuoso weaving song, memory, and biting illusion.',
    source: 'srd',
  },
  cleric: {
    id: 'cleric',
    name: 'Cleric',
    hitDie: 8,
    baseArmorClass: 14,
    maxDexBonus: 2,
    savingThrows: ['wis', 'cha'],
    skillChoices: ['history', 'insight', 'medicine', 'persuasion', 'religion', 'lucidity'],
    skillCount: 2,
    spellcastingAbility: 'wis',
    casterType: 'full',
    subclassLabel: 'Divine Domain',
    subclassLevel: 1,
    subclasses: ['Life', 'Light', 'Trickery', 'War', 'Knowledge', 'Nature', 'Tempest', 'Forge', 'Grave', 'Order', 'Peace', 'Twilight'],
    resource: { name: 'Channel Divinity', recharge: 'short', computeMax: (l) => (l >= 6 ? 2 : 1) },
    startingGold: 15,
    startingWeapons: [
      { id: 'mace', name: 'Mace', damageDice: '1d6', damageType: 'bludgeoning', ability: 'str', rangeFeet: 5, properties: [] },
      { id: 'light-crossbow-c', name: 'Light Crossbow', damageDice: '1d8', damageType: 'piercing', ability: 'dex', ranged: true, rangeFeet: 80, properties: ['Loading'] },
    ],
    defaultSpellIds: ['sacred-flame', 'guidance', 'toll-the-dead', 'cure-wounds', 'healing-word', 'guiding-bolt', 'bless'],
    startingItems: [
      { id: 'scale-mail', name: 'Scale Mail', qty: 1, weight: 45, notes: 'AC 14 + DEX (max 2)' },
      SIGNATURE_GEAR.reliquary_bell,
      { id: 'healers-kit', name: "Healer's Kit", qty: 1, weight: 3 },
    ],
    defaultPack: 'priest',
    portraitColor: '#c9a246',
    flavor: 'Conduit of sanctuary, radiant judgment, and restored breath.',
    source: 'srd',
  },
  druid: {
    id: 'druid',
    name: 'Druid',
    hitDie: 8,
    baseArmorClass: 11,
    maxDexBonus: null,
    savingThrows: ['int', 'wis'],
    skillChoices: ['arcana', 'animal_handling', 'insight', 'medicine', 'nature', 'perception', 'religion', 'survival', 'grafting'],
    skillCount: 2,
    spellcastingAbility: 'wis',
    casterType: 'full',
    subclassLabel: 'Druid Circle',
    subclassLevel: 2,
    subclasses: ['Land', 'Moon', 'Sea', 'Stars', 'Dreams', 'Shepherd', 'Spores', 'Wildfire'],
    resource: { name: 'Wild Shape', recharge: 'short', computeMax: () => 2 },
    startingGold: 12,
    startingWeapons: [
      { id: 'scimitar', name: 'Scimitar', damageDice: '1d6', damageType: 'slashing', ability: 'dex', finesse: true, rangeFeet: 5, properties: ['Finesse', 'Light'] },
      { id: 'quarterstaff-d', name: 'Wooden Staff', damageDice: '1d6', damageType: 'bludgeoning', ability: 'str', rangeFeet: 5, properties: ['Versatile (1d8)'] },
    ],
    defaultSpellIds: ['shillelagh', 'produce-flame', 'guidance', 'entangle', 'healing-word', 'faerie-fire'],
    startingItems: [
      { id: 'herbalism-kit', name: 'Herbalism Kit', qty: 1, weight: 3 },
      SIGNATURE_GEAR.spore_satchel,
    ],
    defaultPack: 'explorer',
    portraitColor: '#3f7d4f',
    flavor: 'Voice of the deep wilds, shifting beast, and living stone.',
    source: 'srd',
  },
  fighter: {
    id: 'fighter',
    name: 'Fighter',
    hitDie: 10,
    baseArmorClass: 16,
    maxDexBonus: 0,
    savingThrows: ['str', 'con'],
    skillChoices: ['acrobatics', 'animal_handling', 'athletics', 'history', 'insight', 'intimidation', 'perception', 'survival', 'tactics'],
    skillCount: 2,
    subclassLabel: 'Archetype',
    subclassLevel: 3,
    subclasses: ['Champion', 'Battle Master', 'Eldritch Knight', 'Psi Warrior', 'Rune Knight', 'Echo Knight', 'Samurai', 'Cavalier', 'Arcane Archer'],
    resource: { name: 'Second Wind', recharge: 'short', computeMax: () => 1 },
    startingGold: 15,
    startingWeapons: [
      { id: 'longsword', name: 'Longsword', damageDice: '1d8', damageType: 'slashing', ability: 'str', rangeFeet: 5, properties: ['Versatile (1d10)'] },
      { id: 'light-crossbow', name: 'Light Crossbow', damageDice: '1d8', damageType: 'piercing', ability: 'dex', ranged: true, rangeFeet: 80, properties: ['Loading', 'Two-Handed'] },
    ],
    defaultSpellIds: [],
    startingItems: [
      { id: 'chain-mail', name: 'Chain Mail', qty: 1, weight: 55, notes: 'AC 16' },
      { id: 'healing-potion', name: 'Potion of Healing', qty: 1, weight: 0.5, notes: 'Heals 2d4+2 HP' },
    ],
    defaultPack: 'dungeoneer',
    portraitColor: '#b54c43',
    flavor: 'Master of martial steel, grit, and front-line command.',
    source: 'srd',
  },
  monk: {
    id: 'monk',
    name: 'Monk',
    hitDie: 8,
    baseArmorClass: 10,
    maxDexBonus: null,
    acFormula: 'monk_unarmored',
    savingThrows: ['str', 'dex'],
    skillChoices: ['acrobatics', 'athletics', 'history', 'insight', 'religion', 'stealth', 'lucidity'],
    skillCount: 2,
    subclassLabel: 'Tradition',
    subclassLevel: 3,
    subclasses: ['Open Hand', 'Shadow', 'Four Elements', 'Mercy', 'Kensei', 'Drunken Master', 'Astral Self', 'Ascendant Dragon'],
    resource: { name: 'Ki / Focus', recharge: 'short', computeMax: (l) => Math.max(2, l) },
    startingGold: 10,
    startingWeapons: [
      { id: 'shortsword-m', name: 'Shortsword', damageDice: '1d6', damageType: 'piercing', ability: 'dex', finesse: true, rangeFeet: 5, properties: ['Finesse', 'Light'] },
      { id: 'unarmed-m', name: 'Unarmed Strike', damageDice: '1d4', damageType: 'bludgeoning', ability: 'dex', finesse: true, rangeFeet: 5, properties: ['Martial Arts'] },
    ],
    defaultSpellIds: [],
    startingItems: [{ id: 'darts', name: 'Darts', qty: 10, weight: 2.5 }],
    defaultPack: 'explorer',
    portraitColor: '#5c8a8a',
    flavor: 'Disciplined striker channeling breath and kinetic stillness.',
    source: 'srd',
  },
  paladin: {
    id: 'paladin',
    name: 'Paladin',
    hitDie: 10,
    baseArmorClass: 16,
    maxDexBonus: 0,
    savingThrows: ['wis', 'cha'],
    skillChoices: ['athletics', 'insight', 'intimidation', 'medicine', 'persuasion', 'religion', 'tactics'],
    skillCount: 2,
    spellcastingAbility: 'cha',
    casterType: 'half',
    subclassLabel: 'Sacred Oath',
    subclassLevel: 3,
    subclasses: ['Devotion', 'Ancients', 'Vengeance', 'Glory', 'Watchers', 'Conquest', 'Redemption', 'Crown', 'Oathbreaker'],
    resource: { name: 'Lay on Hands', recharge: 'long', computeMax: (l) => 5 * l },
    startingGold: 15,
    startingWeapons: [
      { id: 'warhammer', name: 'Warhammer', damageDice: '1d8', damageType: 'bludgeoning', ability: 'str', rangeFeet: 5, properties: ['Versatile (1d10)'] },
      { id: 'javelin', name: 'Javelin', damageDice: '1d6', damageType: 'piercing', ability: 'str', ranged: true, rangeFeet: 30, properties: ['Thrown'] },
    ],
    defaultSpellIds: ['divine-smite', 'bless'],
    startingItems: [
      { id: 'chain-mail', name: 'Chain Mail', qty: 1, weight: 55, notes: 'AC 16' },
      { id: 'shield-item', name: 'Crested Shield', qty: 1, weight: 6 },
    ],
    defaultPack: 'priest',
    portraitColor: '#c98842',
    flavor: 'Sworn vanguard uniting unbreakable oath with radiant steel.',
    source: 'srd',
  },
  ranger: {
    id: 'ranger',
    name: 'Ranger',
    hitDie: 10,
    baseArmorClass: 14,
    maxDexBonus: 2,
    savingThrows: ['str', 'dex'],
    skillChoices: ['animal_handling', 'athletics', 'insight', 'investigation', 'nature', 'perception', 'stealth', 'survival'],
    skillCount: 3,
    spellcastingAbility: 'wis',
    casterType: 'half',
    subclassLabel: 'Conclave',
    subclassLevel: 3,
    subclasses: ['Hunter', 'Beast Master', 'Gloom Stalker', 'Fey Wanderer', 'Horizon Walker', 'Monster Slayer', 'Swarmkeeper', 'Drakewarden'],
    startingGold: 14,
    startingWeapons: [
      { id: 'longbow', name: 'Longbow', damageDice: '1d8', damageType: 'piercing', ability: 'dex', ranged: true, rangeFeet: 150, properties: ['Heavy', 'Two-Handed'] },
      { id: 'shortsword', name: 'Shortsword', damageDice: '1d6', damageType: 'piercing', ability: 'dex', finesse: true, rangeFeet: 5, properties: ['Finesse', 'Light'] },
    ],
    defaultSpellIds: ['hunters-mark', 'cure-wounds'],
    startingItems: [
      { id: 'arrows', name: 'Arrows', qty: 20, weight: 1 },
      { id: 'cloak', name: 'Weathered Cloak', qty: 1, weight: 2 },
    ],
    defaultPack: 'explorer',
    portraitColor: '#3f8f65',
    flavor: 'Tracker of the wild borderlands, patient bow and keen eye.',
    source: 'srd',
  },
  rogue: {
    id: 'rogue',
    name: 'Rogue',
    hitDie: 8,
    baseArmorClass: 12,
    maxDexBonus: null,
    savingThrows: ['dex', 'int'],
    skillChoices: ['acrobatics', 'athletics', 'deception', 'insight', 'intimidation', 'investigation', 'perception', 'performance', 'persuasion', 'sleight_of_hand', 'stealth', 'streetwise'],
    skillCount: 4,
    subclassLabel: 'Archetype',
    subclassLevel: 3,
    subclasses: ['Thief', 'Assassin', 'Arcane Trickster', 'Soulknife', 'Swashbuckler', 'Mastermind', 'Inquisitive', 'Scout', 'Phantom'],
    startingGold: 20,
    startingWeapons: [
      { id: 'rapier', name: 'Rapier', damageDice: '1d8', damageType: 'piercing', ability: 'dex', finesse: true, rangeFeet: 5, properties: ['Finesse'] },
      { id: 'shortbow', name: 'Shortbow', damageDice: '1d6', damageType: 'piercing', ability: 'dex', ranged: true, rangeFeet: 80, properties: ['Two-Handed'] },
      { id: 'dagger', name: 'Dagger', damageDice: '1d4', damageType: 'piercing', ability: 'dex', finesse: true, rangeFeet: 20, properties: ['Finesse', 'Light', 'Thrown'] },
    ],
    defaultSpellIds: [],
    startingItems: [
      { id: 'leather-armor', name: 'Studded Leather', qty: 1, weight: 13, notes: 'AC 12 + DEX' },
      { id: 'thieves-tools', name: "Thieves' Tools", qty: 1, weight: 1 },
      SIGNATURE_GEAR.cipher_ring,
    ],
    defaultPack: 'burglar',
    portraitColor: '#6f5a9e',
    flavor: 'Shadowed opportunist striking where armor parts.',
    source: 'srd',
  },
  sorcerer: {
    id: 'sorcerer',
    name: 'Sorcerer',
    hitDie: 6,
    baseArmorClass: 10,
    maxDexBonus: null,
    savingThrows: ['con', 'cha'],
    skillChoices: ['arcana', 'deception', 'insight', 'intimidation', 'persuasion', 'religion', 'lucidity'],
    skillCount: 2,
    spellcastingAbility: 'cha',
    casterType: 'full',
    subclassLabel: 'Origin',
    subclassLevel: 1,
    subclasses: ['Draconic Bloodline', 'Wild Magic', 'Aberrant Mind', 'Clockwork Soul', 'Divine Soul', 'Shadow Magic', 'Storm Sorcery', 'Lunar Sorcery'],
    resource: { name: 'Sorcery Points', recharge: 'long', computeMax: (l) => Math.max(1, l) },
    startingGold: 12,
    startingWeapons: [
      { id: 'light-crossbow-s', name: 'Light Crossbow', damageDice: '1d8', damageType: 'piercing', ability: 'dex', ranged: true, rangeFeet: 80, properties: ['Loading'] },
      { id: 'dagger-s', name: 'Dagger', damageDice: '1d4', damageType: 'piercing', ability: 'dex', finesse: true, rangeFeet: 20, properties: ['Finesse', 'Light'] },
    ],
    defaultSpellIds: ['fire-bolt', 'ray-of-frost', 'minor-illusion', 'shield', 'chromatic-orb', 'burning-hands'],
    startingItems: [{ id: 'arcane-focus', name: 'Ember Crystal Focus', qty: 1, weight: 1 }],
    defaultPack: 'dungeoneer',
    portraitColor: '#c95c3c',
    flavor: 'Innate conduit bending raw magic by sheer force of blood.',
    source: 'srd',
  },
  warlock: {
    id: 'warlock',
    name: 'Warlock',
    hitDie: 8,
    baseArmorClass: 11,
    maxDexBonus: null,
    savingThrows: ['wis', 'cha'],
    skillChoices: ['arcana', 'deception', 'history', 'intimidation', 'investigation', 'nature', 'religion', 'occultism'],
    skillCount: 2,
    spellcastingAbility: 'cha',
    casterType: 'pact',
    subclassLabel: 'Patron',
    subclassLevel: 1,
    subclasses: ['Fiend', 'Archfey', 'Great Old One', 'Celestial', 'Hexblade', 'Fathomless', 'Genie', 'Undead'],
    resource: { name: 'Eldritch Invocations', recharge: 'short', computeMax: (l) => (l >= 2 ? 2 : 1) },
    startingGold: 14,
    startingWeapons: [
      { id: 'dagger-w', name: 'Ritual Dagger', damageDice: '1d4', damageType: 'piercing', ability: 'dex', finesse: true, rangeFeet: 20, properties: ['Finesse', 'Light'] },
      { id: 'quarterstaff-w', name: 'Pact Staff', damageDice: '1d6', damageType: 'bludgeoning', ability: 'str', rangeFeet: 5, properties: ['Versatile (1d8)'] },
    ],
    defaultSpellIds: ['eldritch-blast', 'toll-the-dead', 'hex', 'armor-of-agathys'],
    startingItems: [
      { id: 'leather-w', name: 'Leather Armor', qty: 1, weight: 10, notes: 'AC 11 + DEX' },
      { id: 'rod-focus', name: 'Obsidian Rod Focus', qty: 1, weight: 2 },
    ],
    defaultPack: 'scholar',
    portraitColor: '#6b3b8c',
    flavor: 'Bearer of short-rest Pact Magic bargained from beyond.',
    source: 'srd',
  },
  wizard: {
    id: 'wizard',
    name: 'Wizard',
    hitDie: 6,
    baseArmorClass: 12,
    maxDexBonus: null,
    savingThrows: ['int', 'wis'],
    skillChoices: ['arcana', 'history', 'insight', 'investigation', 'medicine', 'religion', 'sigilcraft'],
    skillCount: 2,
    spellcastingAbility: 'int',
    casterType: 'full',
    subclassLabel: 'Tradition',
    subclassLevel: 2,
    subclasses: ['Evocation', 'Abjuration', 'Divination', 'Illusion', 'Conjuration', 'Enchantment', 'Necromancy', 'Transmutation', 'Bladesinging', 'War Magic', 'Chronurgy', 'Order of Scribes'],
    resource: { name: 'Arcane Recovery', recharge: 'long', computeMax: () => 1 },
    startingGold: 12,
    startingWeapons: [
      { id: 'quarterstaff', name: 'Quarterstaff', damageDice: '1d6', damageType: 'bludgeoning', ability: 'str', rangeFeet: 5, properties: ['Versatile (1d8)'] },
      { id: 'dagger', name: 'Dagger', damageDice: '1d4', damageType: 'piercing', ability: 'dex', finesse: true, rangeFeet: 20, properties: ['Finesse', 'Light', 'Thrown'] },
    ],
    defaultSpellIds: ['fire-bolt', 'mage-hand', 'minor-illusion', 'magic-missile', 'shield', 'burning-hands'],
    startingItems: [
      { id: 'spellbook', name: 'Arcane Spellbook', qty: 1, weight: 3, notes: 'Leather-bound grimoire' },
      SIGNATURE_GEAR.field_lectern,
    ],
    defaultPack: 'scholar',
    portraitColor: '#4e7ad4',
    flavor: 'Scholar of forbidden geometry, force, and elemental fire.',
    source: 'srd',
  },
  // 5 Original RealmForge Homebrew Classes (§10)
  cartomancer: {
    id: 'cartomancer',
    name: 'Cartomancer',
    hitDie: 8,
    baseArmorClass: 11,
    maxDexBonus: null,
    savingThrows: ['dex', 'cha'],
    skillChoices: ['deception', 'insight', 'investigation', 'performance', 'persuasion', 'sleight_of_hand', 'occultism', 'streetwise'],
    skillCount: 2,
    spellcastingAbility: 'cha',
    subclassLabel: 'Arcana',
    subclassLevel: 3,
    subclasses: ['Major Arcana', 'House Dealer', 'Cursed Deck'],
    resource: { name: 'Fate Deck Hand', recharge: 'long', computeMax: (_l, ab) => Math.max(3, 3 + mod(ab.cha)) },
    startingGold: 18,
    startingWeapons: [
      { id: 'razor-cards', name: 'Weighted Tarot Cards', damageDice: '1d4', damageType: 'piercing', ability: 'dex', finesse: true, ranged: true, rangeFeet: 60, properties: ['Finesse', 'Thrown', 'Focus'] },
      { id: 'dagger-ctm', name: 'Sleeve Dagger', damageDice: '1d4', damageType: 'piercing', ability: 'dex', finesse: true, rangeFeet: 20, properties: ['Finesse', 'Light'] },
    ],
    defaultSpellIds: ['shuffle-step', 'false-draw'],
    startingItems: [
      SIGNATURE_GEAR.weighted_tarot,
      { id: 'leather-ctm', name: 'Tailored Coat (Leather)', qty: 1, weight: 10, notes: 'AC 11 + DEX' },
    ],
    defaultPack: 'entertainer',
    portraitColor: '#c95e8b',
    flavor: 'Every hand is a prophecy — manipulate luck with your Fate Deck.',
    source: 'homebrew',
  },
  graftwright: {
    id: 'graftwright',
    name: 'Graftwright',
    hitDie: 10,
    baseArmorClass: 12,
    maxDexBonus: null,
    acFormula: 'graftwright_living',
    savingThrows: ['str', 'con'],
    skillChoices: ['athletics', 'medicine', 'nature', 'survival', 'intimidation', 'investigation', 'grafting'],
    skillCount: 2,
    spellcastingAbility: 'int',
    subclassLabel: 'Lineage',
    subclassLevel: 3,
    subclasses: ['Lineage of the Hydra', 'Lineage of the Mantis', 'Lineage of the Mind Flayer'],
    resource: { name: 'Active Grafts', recharge: 'long', computeMax: (_l, _ab, pb) => pb },
    startingGold: 14,
    startingWeapons: [
      { id: 'graft-claws', name: 'Grafted Claws', damageDice: '1d8', damageType: 'slashing', ability: 'str', rangeFeet: 5, properties: ['Natural'] },
      { id: 'bonesaw', name: 'Bone-Saw Scalpel', damageDice: '1d4', damageType: 'slashing', ability: 'dex', finesse: true, rangeFeet: 5, properties: ['Finesse', 'Light'] },
    ],
    defaultSpellIds: ['stitch-wound', 'bone-splinter', 'sanguine-brand'],
    startingItems: [
      SIGNATURE_GEAR.bonesaw_scalpel,
      SIGNATURE_GEAR.spore_satchel,
      { id: 'alch-supplies', name: "Alchemist's Supplies", qty: 1, weight: 8 },
    ],
    defaultPack: 'explorer',
    portraitColor: '#589e6f',
    flavor: 'Every monster slain makes you stronger — harvest & graft parts.',
    source: 'homebrew',
  },
  wardkeeper: {
    id: 'wardkeeper',
    name: 'Wardkeeper',
    hitDie: 10,
    baseArmorClass: 16,
    maxDexBonus: 0,
    savingThrows: ['con', 'int'],
    skillChoices: ['arcana', 'athletics', 'history', 'insight', 'perception', 'religion', 'sigilcraft', 'tactics'],
    skillCount: 2,
    spellcastingAbility: 'int',
    casterType: 'third',
    subclassLabel: 'Order',
    subclassLevel: 3,
    subclasses: ['Order of the Bulwark', 'Order of the Prison', 'Order of the Beacon'],
    resource: { name: 'Sigil Charges', recharge: 'short', computeMax: (l, ab) => Math.max(1, mod(ab.int) + Math.floor(l / 2)) },
    startingGold: 15,
    startingWeapons: [
      { id: 'halberd-wdk', name: 'Runed Halberd', damageDice: '1d10', damageType: 'slashing', ability: 'str', rangeFeet: 10, properties: ['Heavy', 'Reach', 'Two-Handed'] },
      { id: 'mace-wdk', name: 'Ward Mace', damageDice: '1d6', damageType: 'bludgeoning', ability: 'str', rangeFeet: 5, properties: [] },
    ],
    defaultSpellIds: ['chalk-glyph', 'ink-flare', 'ward-thread', 'iron-verdict'],
    startingItems: [
      { id: 'chain-mail-wdk', name: 'Chain Mail', qty: 1, weight: 55, notes: 'AC 16' },
      SIGNATURE_GEAR.chalk_stylus,
      SIGNATURE_GEAR.plumb_line,
    ],
    defaultPack: 'dungeoneer',
    portraitColor: '#4c6ea8',
    flavor: 'Here, nothing passes — inscribe glowing tactical ward zones.',
    source: 'homebrew',
  },
  dreamwalker: {
    id: 'dreamwalker',
    name: 'Dreamwalker',
    hitDie: 8,
    baseArmorClass: 11,
    maxDexBonus: null,
    savingThrows: ['wis', 'cha'],
    skillChoices: ['arcana', 'deception', 'insight', 'medicine', 'perception', 'stealth', 'lucidity', 'occultism'],
    skillCount: 2,
    spellcastingAbility: 'wis',
    casterType: 'full',
    subclassLabel: 'Path',
    subclassLevel: 3,
    subclasses: ['Path of the Oneiromancer', 'Path of the Nightmare', 'Path of the Somnambulist'],
    resource: { name: 'Lucidity', recharge: 'long', computeMax: (l) => Math.max(1, l) },
    startingGold: 12,
    startingWeapons: [
      { id: 'dagger-drm', name: 'Silver Dream-Blade', damageDice: '1d4', damageType: 'piercing', ability: 'dex', finesse: true, rangeFeet: 20, properties: ['Finesse', 'Light'] },
      { id: 'hand-xbow-drm', name: 'Hand Crossbow', damageDice: '1d6', damageType: 'piercing', ability: 'dex', ranged: true, rangeFeet: 30, properties: ['Light', 'Loading'] },
    ],
    defaultSpellIds: ['lullaby-hum', 'minor-illusion', 'somnus-mist', 'sleep'],
    startingItems: [
      SIGNATURE_GEAR.moon_lantern,
      { id: 'herbal-drm', name: 'Herbalism Kit', qty: 1, weight: 3 },
    ],
    defaultPack: 'priest',
    portraitColor: '#785ca8',
    flavor: 'Sleep is a door, and you hold the key — bend nightmares & psyche.',
    source: 'homebrew',
  },
  chainwarden: {
    id: 'chainwarden',
    name: 'Chainwarden',
    hitDie: 10,
    baseArmorClass: 16,
    maxDexBonus: 0,
    savingThrows: ['str', 'wis'],
    skillChoices: ['athletics', 'intimidation', 'insight', 'perception', 'religion', 'survival', 'tactics', 'streetwise'],
    skillCount: 2,
    subclassLabel: 'Oath of Chains',
    subclassLevel: 3,
    subclasses: ['Jailer', 'Reaper', 'Leviathan'],
    resource: { name: 'Bindings', recharge: 'short', computeMax: (_l, _ab, pb) => pb },
    startingGold: 15,
    startingWeapons: [
      { id: 'spiked-chain', name: 'Spiked Bailiff Chain', damageDice: '1d10', damageType: 'piercing', ability: 'str', finesse: true, rangeFeet: 15, properties: ['Reach 15ft', 'Grapple'] },
      { id: 'handaxe-cw', name: 'Handaxe', damageDice: '1d6', damageType: 'slashing', ability: 'str', rangeFeet: 20, properties: ['Light', 'Thrown'] },
    ],
    defaultSpellIds: [],
    startingItems: [
      { id: 'chain-mail-cw', name: 'Chain Mail', qty: 1, weight: 55, notes: 'AC 16' },
      { id: 'smith-tools-cw', name: "Smith's Tools", qty: 1, weight: 8 },
    ],
    defaultPack: 'dungeoneer',
    portraitColor: '#6d6d7a',
    flavor: 'What I bind stays bound — tether foes across 15 ft of iron.',
    source: 'homebrew',
  },
};

export interface BackgroundDefinition {
  id: BackgroundId;
  name: string;
  skills: SkillKey[];
  abilities2024: [AbilityKey, AbilityKey, AbilityKey];
  tool: string;
  originFeat: OriginFeatId;
  featureName: string;
  summary: string;
  recommendedClasses?: ClassId[];
  source: 'srd' | 'homebrew';
}

export const BACKGROUNDS: Record<BackgroundId, BackgroundDefinition> = {
  // 13 Official PHB Backgrounds
  acolyte: { id: 'acolyte', name: 'Acolyte', skills: ['insight', 'religion'], abilities2024: ['int', 'wis', 'cha'], tool: "Calligrapher's supplies", originFeat: 'magic_initiate', featureName: 'Shelter of the Faithful', summary: 'Raised among temple chants and hidden reliquaries.', recommendedClasses: ['cleric', 'paladin'], source: 'srd' },
  charlatan: { id: 'charlatan', name: 'Charlatan', skills: ['deception', 'sleight_of_hand'], abilities2024: ['dex', 'con', 'cha'], tool: 'Forgery kit', originFeat: 'skilled', featureName: 'False Identity', summary: 'A master of forged seals, loaded dice, and silver tongues.', recommendedClasses: ['bard', 'rogue', 'cartomancer'], source: 'srd' },
  criminal: { id: 'criminal', name: 'Criminal', skills: ['deception', 'stealth'], abilities2024: ['dex', 'con', 'int'], tool: "Thieves' tools", originFeat: 'alert', featureName: 'Criminal Contact', summary: 'Knows back alleys, fences, and guarded ledgers.', recommendedClasses: ['rogue', 'warlock'], source: 'srd' },
  entertainer: { id: 'entertainer', name: 'Entertainer', skills: ['acrobatics', 'performance'], abilities2024: ['str', 'dex', 'cha'], tool: 'Musical instrument', originFeat: 'musician', featureName: 'Popular Demand', summary: 'Thrives under tavern lamps and royal balconies alike.', recommendedClasses: ['bard', 'cartomancer'], source: 'srd' },
  folk_hero: { id: 'folk_hero', name: 'Folk Hero', skills: ['animal_handling', 'survival'], abilities2024: ['str', 'con', 'wis'], tool: "Carpenter's tools", originFeat: 'tough', featureName: 'Rustic Hospitality', summary: 'Trusted by villages for standing against tyranny.', recommendedClasses: ['ranger', 'barbarian', 'fighter'], source: 'srd' },
  guild_artisan: { id: 'guild_artisan', name: 'Guild Artisan', skills: ['insight', 'persuasion'], abilities2024: ['str', 'dex', 'int'], tool: "Artisan's tools", originFeat: 'crafter', featureName: 'Guild Membership', summary: 'Carries charter papers and craft guild leverage.', recommendedClasses: ['artificer', 'graftwright'], source: 'srd' },
  hermit: { id: 'hermit', name: 'Hermit', skills: ['medicine', 'religion'], abilities2024: ['con', 'wis', 'cha'], tool: 'Herbalism kit', originFeat: 'healer', featureName: 'Discovery', summary: 'Emerges from quiet exile bearing an unsettling truth.', recommendedClasses: ['druid', 'cleric', 'monk', 'dreamwalker'], source: 'srd' },
  noble: { id: 'noble', name: 'Noble', skills: ['history', 'persuasion'], abilities2024: ['str', 'int', 'cha'], tool: 'Gaming set', originFeat: 'skilled', featureName: 'Position of Privilege', summary: 'Carries a signet ring, debts, and courtly leverage.', recommendedClasses: ['paladin', 'sorcerer', 'bard'], source: 'srd' },
  outlander: { id: 'outlander', name: 'Outlander', skills: ['athletics', 'survival'], abilities2024: ['str', 'con', 'wis'], tool: 'Musical instrument', originFeat: 'tough', featureName: 'Wanderer', summary: 'Reads weather, tracks, and mountain passes effortlessly.', recommendedClasses: ['barbarian', 'ranger', 'druid'], source: 'srd' },
  sage: { id: 'sage', name: 'Sage', skills: ['arcana', 'history'], abilities2024: ['con', 'int', 'wis'], tool: "Calligrapher's supplies", originFeat: 'magic_initiate', featureName: 'Researcher', summary: 'Obsessed with lost lore and fractured chronicles.', recommendedClasses: ['wizard', 'artificer', 'wardkeeper'], source: 'srd' },
  sailor: { id: 'sailor', name: 'Sailor', skills: ['athletics', 'perception'], abilities2024: ['str', 'dex', 'wis'], tool: "Navigator's tools", originFeat: 'tavern_brawler', featureName: "Ship's Passage", summary: 'Hardened by rigging, squalls, and port-side brawls.', recommendedClasses: ['monk', 'fighter', 'rogue'], source: 'srd' },
  soldier: { id: 'soldier', name: 'Soldier', skills: ['athletics', 'intimidation'], abilities2024: ['str', 'dex', 'con'], tool: 'Gaming set', originFeat: 'savage_attacker', featureName: 'Military Rank', summary: 'Hardened by watchtowers, marches, and siege lines.', recommendedClasses: ['fighter', 'paladin', 'barbarian', 'chainwarden'], source: 'srd' },
  urchin: { id: 'urchin', name: 'Urchin', skills: ['sleight_of_hand', 'stealth'], abilities2024: ['dex', 'wis', 'cha'], tool: "Thieves' tools", originFeat: 'lucky', featureName: 'City Secrets', summary: 'Knows every rooftop shortcut and cellar grate in town.', recommendedClasses: ['rogue', 'monk'], source: 'srd' },
  // 18 Original RealmForge Homebrew Backgrounds (§7)
  relic_tinker: { id: 'relic_tinker', name: 'Relic Tinker', skills: ['arcana', 'investigation'], abilities2024: ['int', 'con', 'dex'], tool: "Tinker's tools", originFeat: 'crafter', featureName: "Salvager's Eye", summary: 'Spot nonmagical flaws and salvage scrap parts in any ruin.', recommendedClasses: ['artificer'], source: 'homebrew' },
  ashborn_vanguard: { id: 'ashborn_vanguard', name: 'Ashborn Vanguard', skills: ['athletics', 'survival'], abilities2024: ['str', 'con', 'wis'], tool: "Cook's utensils", originFeat: 'tough', featureName: 'Scorched Hearth', summary: 'Find safe shelter and warm coals even in blighted terrain.', recommendedClasses: ['barbarian'], source: 'homebrew' },
  velvet_chronicler: { id: 'velvet_chronicler', name: 'Velvet Chronicler', skills: ['history', 'performance'], abilities2024: ['cha', 'dex', 'int'], tool: "Calligrapher's supplies", originFeat: 'musician', featureName: "Rumormonger's Tab", summary: 'Trade verified gossip for lodging or a quiet audience.', recommendedClasses: ['bard'], source: 'homebrew' },
  shroud_bell_keeper: { id: 'shroud_bell_keeper', name: 'Shroud-Bell Keeper', skills: ['medicine', 'religion'], abilities2024: ['wis', 'con', 'cha'], tool: 'Herbalism kit', originFeat: 'healer', featureName: 'Last Rites Passage', summary: 'Temples, graveyards & mortuaries grant safe shelter.', recommendedClasses: ['cleric'], source: 'homebrew' },
  mycelium_shepherd: { id: 'mycelium_shepherd', name: 'Mycelium Shepherd', skills: ['nature', 'insight'], abilities2024: ['wis', 'con', 'int'], tool: "Poisoner's kit", originFeat: 'magic_initiate', featureName: 'Spore-Sense', summary: 'Detect blighted soil and subterranean caves within 1 mile.', recommendedClasses: ['druid'], source: 'homebrew' },
  siege_breaker: { id: 'siege_breaker', name: 'Siege-Breaker', skills: ['athletics', 'perception'], abilities2024: ['str', 'con', 'dex'], tool: "Mason's tools", originFeat: 'savage_attacker', featureName: 'Breach Instinct', summary: 'Spot weak gates, load-bearing beams & siege angles.', recommendedClasses: ['fighter'], source: 'homebrew' },
  stillwater_disciple: { id: 'stillwater_disciple', name: 'Stillwater Disciple', skills: ['acrobatics', 'insight'], abilities2024: ['dex', 'wis', 'con'], tool: "Painter's supplies", originFeat: 'alert', featureName: 'Calm Courtyard', summary: 'Monasteries and bathhouses let you rest without charge.', recommendedClasses: ['monk'], source: 'homebrew' },
  covenant_standard: { id: 'covenant_standard', name: 'Covenant Standard', skills: ['persuasion', 'religion'], abilities2024: ['str', 'cha', 'wis'], tool: "Cartographer's tools", originFeat: 'oathbound', featureName: 'Banner Credit', summary: 'Order-loyal towns extend supply loans and couriers.', recommendedClasses: ['paladin'], source: 'homebrew' },
  border_stalker: { id: 'border_stalker', name: 'Border-Stalker', skills: ['stealth', 'survival'], abilities2024: ['dex', 'wis', 'con'], tool: "Leatherworker's tools", originFeat: 'alert', featureName: 'Safe Trail', summary: 'Recall the quickest hidden crossing between settlements.', recommendedClasses: ['ranger'], source: 'homebrew' },
  cipher_runner: { id: 'cipher_runner', name: 'Cipher-Runner', skills: ['sleight_of_hand', 'investigation'], abilities2024: ['dex', 'int', 'cha'], tool: 'Forgery kit', originFeat: 'dead_drop_savvy', featureName: 'Coded Margins', summary: 'Leave silent chalk ciphers underworld couriers read.', recommendedClasses: ['rogue'], source: 'homebrew' },
  rift_blooded_heir: { id: 'rift_blooded_heir', name: 'Rift-Blooded Heir', skills: ['arcana', 'intimidation'], abilities2024: ['cha', 'con', 'int'], tool: "Glassblower's tools", originFeat: 'arcane_resonance', featureName: 'Static Omen', summary: 'Arcane guilds sense your charge and grant cautious entry.', recommendedClasses: ['sorcerer'], source: 'homebrew' },
  cinder_broker: { id: 'cinder_broker', name: 'Cinder-Broker', skills: ['deception', 'persuasion'], abilities2024: ['cha', 'wis', 'int'], tool: "Alchemist's supplies", originFeat: 'lucky', featureName: 'Favor Ledger', summary: 'Invoke an old petty debt once per town for gear or rumors.', recommendedClasses: ['warlock'], source: 'homebrew' },
  ink_warden_archivist: { id: 'ink_warden_archivist', name: 'Ink-Warden Archivist', skills: ['arcana', 'history'], abilities2024: ['int', 'wis', 'con'], tool: "Calligrapher's supplies", originFeat: 'marginalia_scholar', featureName: 'Stacks Access', summary: 'Restricted libraries & courts grant reading passes.', recommendedClasses: ['wizard'], source: 'homebrew' },
  high_roller_augur: { id: 'high_roller_augur', name: 'High-Roller Augur', skills: ['deception', 'sleight_of_hand'], abilities2024: ['cha', 'dex', 'wis'], tool: 'Playing card set', originFeat: 'house_edge', featureName: 'Open Seat', summary: 'Gambling dens never bar you; you hear debts & plots first.', recommendedClasses: ['cartomancer'], source: 'homebrew' },
  carrion_taxidermist: { id: 'carrion_taxidermist', name: 'Carrion Taxidermist', skills: ['medicine', 'nature'], abilities2024: ['con', 'int', 'wis'], tool: "Leatherworker's tools", originFeat: 'butchers_precision', featureName: 'Cold Storage', summary: 'Apothecaries preserve monster organs cheaply for you.', recommendedClasses: ['graftwright'], source: 'homebrew' },
  bastion_cartographer: { id: 'bastion_cartographer', name: 'Bastion Cartographer', skills: ['arcana', 'perception'], abilities2024: ['int', 'str', 'con'], tool: "Calligrapher's supplies", originFeat: 'surveyors_ward', featureName: 'Blueprint Privilege', summary: 'Guild halls share public floor plans on polite request.', recommendedClasses: ['wardkeeper'], source: 'homebrew' },
  nocturne_lantern_bearer: { id: 'nocturne_lantern_bearer', name: 'Nocturne Lantern-Bearer', skills: ['insight', 'stealth'], abilities2024: ['wis', 'cha', 'dex'], tool: 'Herbalism kit', originFeat: 'lucid_anchor', featureName: "Watchman's Whisper", summary: 'Insomniacs recognize your lantern and confide freely.', recommendedClasses: ['dreamwalker'], source: 'homebrew' },
  iron_bailiff: { id: 'iron_bailiff', name: 'Iron-Bailiff', skills: ['athletics', 'intimidation'], abilities2024: ['str', 'wis', 'con'], tool: "Smith's tools", originFeat: 'shackle_wise', featureName: 'Warrant Hospitality', summary: 'Constables & prisons share holding cells and bounty leads.', recommendedClasses: ['chainwarden'], source: 'homebrew' },
};

export const SPELL_SLOT_TABLE: Record<ClassId, Record<number, Record<number, number>>> = {
  artificer: { 1: { 1: 2 }, 2: { 1: 2 }, 3: { 1: 3 }, 4: { 1: 3 }, 5: { 1: 4, 2: 2 } },
  barbarian: {},
  bard: { 1: { 1: 2 }, 2: { 1: 3 }, 3: { 1: 4, 2: 2 }, 4: { 1: 4, 2: 3 }, 5: { 1: 4, 2: 3, 3: 2 } },
  cleric: { 1: { 1: 2 }, 2: { 1: 3 }, 3: { 1: 4, 2: 2 }, 4: { 1: 4, 2: 3 }, 5: { 1: 4, 2: 3, 3: 2 } },
  druid: { 1: { 1: 2 }, 2: { 1: 3 }, 3: { 1: 4, 2: 2 }, 4: { 1: 4, 2: 3 }, 5: { 1: 4, 2: 3, 3: 2 } },
  fighter: {},
  monk: {},
  paladin: { 1: {}, 2: { 1: 2 }, 3: { 1: 3 }, 4: { 1: 3 }, 5: { 1: 4, 2: 2 } },
  ranger: { 1: {}, 2: { 1: 2 }, 3: { 1: 3 }, 4: { 1: 3 }, 5: { 1: 4, 2: 2 } },
  rogue: {},
  sorcerer: { 1: { 1: 2 }, 2: { 1: 3 }, 3: { 1: 4, 2: 2 }, 4: { 1: 4, 2: 3 }, 5: { 1: 4, 2: 3, 3: 2 } },
  warlock: { 1: { 1: 1 }, 2: { 1: 2 }, 3: { 2: 2 }, 4: { 2: 2 }, 5: { 3: 2 } },
  wizard: { 1: { 1: 2 }, 2: { 1: 3 }, 3: { 1: 4, 2: 2 }, 4: { 1: 4, 2: 3 }, 5: { 1: 4, 2: 3, 3: 2 } },
  cartomancer: {},
  graftwright: {},
  wardkeeper: { 1: {}, 2: {}, 3: { 1: 2 }, 4: { 1: 3 }, 5: { 1: 3 } },
  dreamwalker: { 1: { 1: 2 }, 2: { 1: 3 }, 3: { 1: 4, 2: 2 }, 4: { 1: 4, 2: 3 }, 5: { 1: 4, 2: 3, 3: 2 } },
  chainwarden: {},
};

export const ENEMY_STATBLOCKS: Record<string, EnemyStatblock> = {
  goblin: { id: 'goblin', name: 'Goblin Raider', cr: '1/4', maxHp: 7, ac: 13, speed: 30, attackBonus: 4, damageDice: '1d6', damageBonus: 2, damageType: 'slashing', rangeFeet: 5, dexMod: 2, xpValue: 50, color: '#6d9444', label: 'G' },
  skeleton: { id: 'skeleton', name: 'Crypt Skeleton', cr: '1/4', maxHp: 13, ac: 13, speed: 30, attackBonus: 4, damageDice: '1d6', damageBonus: 2, damageType: 'piercing', rangeFeet: 5, dexMod: 2, xpValue: 50, color: '#9c9586', label: 'S' },
  bandit: { id: 'bandit', name: 'Road Bandit', cr: '1/8', maxHp: 11, ac: 12, speed: 30, attackBonus: 3, damageDice: '1d6', damageBonus: 1, damageType: 'slashing', rangeFeet: 5, dexMod: 1, xpValue: 25, color: '#b05a46', label: 'B' },
  orc: { id: 'orc', name: 'Ironfang Orc', cr: '1/2', maxHp: 15, ac: 13, speed: 30, attackBonus: 5, damageDice: '1d12', damageBonus: 3, damageType: 'slashing', rangeFeet: 5, dexMod: 1, xpValue: 100, color: '#8f4739', label: 'O' },
  dire_wolf: { id: 'dire_wolf', name: 'Dire Wolf', cr: '1', maxHp: 37, ac: 14, speed: 50, attackBonus: 5, damageDice: '2d6', damageBonus: 3, damageType: 'piercing', rangeFeet: 5, dexMod: 2, xpValue: 200, color: '#5b6678', label: 'W' },
  cult_fanatic: { id: 'cult_fanatic', name: 'Cult Fanatic', cr: '2', maxHp: 33, ac: 13, speed: 30, attackBonus: 4, damageDice: '1d8', damageBonus: 2, damageType: 'necrotic', rangeFeet: 30, dexMod: 2, xpValue: 450, color: '#7a3f7d', label: 'C' },
  owlbear: { id: 'owlbear', name: 'Owlbear', cr: '3', maxHp: 59, ac: 13, speed: 40, attackBonus: 7, damageDice: '2d8', damageBonus: 5, damageType: 'slashing', rangeFeet: 5, dexMod: 1, xpValue: 700, color: '#87603c', label: 'OB' },
  shadow_drake: { id: 'shadow_drake', name: 'Young Shadow Drake', cr: '4', maxHp: 75, ac: 15, speed: 40, attackBonus: 6, damageDice: '2d6', damageBonus: 4, damageType: 'necrotic', rangeFeet: 15, dexMod: 2, xpValue: 1100, color: '#3e3866', label: 'DR' },
};

export const ALIGNMENTS = [
  'Lawful Good',
  'Neutral Good',
  'Chaotic Good',
  'Lawful Neutral',
  'True Neutral',
  'Chaotic Neutral',
  'Lawful Evil',
  'Neutral Evil',
  'Chaotic Evil',
] as const;

export const CAMPAIGN_COVER_THEMES: Array<{ id: CoverTheme; label: string }> = [
  { id: 'dungeon', label: 'Obsidian Crypt' },
  { id: 'forest', label: 'Whispering Weald' },
  { id: 'citadel', label: 'Gilded Citadel' },
  { id: 'marsh', label: 'Ashen Fen' },
  { id: 'volcano', label: 'Ember Spire' },
];

export const MAP_BIOMES: Array<{ id: MapBiome; label: string }> = [
  { id: 'tavern', label: 'Lantern Tavern' },
  { id: 'dungeon', label: 'Stone Dungeon' },
  { id: 'crypt', label: 'Ancient Crypt' },
  { id: 'forest', label: 'Whispering Woods' },
  { id: 'ruins', label: 'Shattered Ruins' },
  { id: 'cavern', label: 'Underdeep Cavern' },
];

export const ENEMY_PRESETS = Object.values(ENEMY_STATBLOCKS).map((e) => ({
  id: e.id,
  label: `${e.name} (CR ${e.cr})`,
}));
