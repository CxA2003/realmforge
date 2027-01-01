export type AbilityKey = 'str' | 'dex' | 'con' | 'int' | 'wis' | 'cha';

export type RulesEra = '2014' | '2024';

export type StandardSkillKey =
  | 'acrobatics'
  | 'animal_handling'
  | 'arcana'
  | 'athletics'
  | 'deception'
  | 'history'
  | 'insight'
  | 'intimidation'
  | 'investigation'
  | 'medicine'
  | 'nature'
  | 'perception'
  | 'performance'
  | 'persuasion'
  | 'religion'
  | 'sleight_of_hand'
  | 'stealth'
  | 'survival';

export type OptionalSkillKey =
  | 'occultism'
  | 'grafting'
  | 'sigilcraft'
  | 'streetwise'
  | 'tactics'
  | 'lucidity';

export type SkillKey = StandardSkillKey | OptionalSkillKey;

export type RaceId =
  | 'human'
  | 'elf'
  | 'dwarf'
  | 'halfling'
  | 'dragonborn'
  | 'gnome'
  | 'half_elf'
  | 'half_orc'
  | 'tiefling'
  | 'aasimar'
  | 'goliath'
  | 'tabaxi'
  | 'warforged'
  | 'changeling';

export type ClassId =
  | 'artificer'
  | 'barbarian'
  | 'bard'
  | 'cleric'
  | 'druid'
  | 'fighter'
  | 'monk'
  | 'paladin'
  | 'ranger'
  | 'rogue'
  | 'sorcerer'
  | 'warlock'
  | 'wizard'
  | 'cartomancer'
  | 'graftwright'
  | 'wardkeeper'
  | 'dreamwalker'
  | 'chainwarden';

export type BackgroundId =
  | 'acolyte'
  | 'charlatan'
  | 'criminal'
  | 'entertainer'
  | 'folk_hero'
  | 'guild_artisan'
  | 'hermit'
  | 'noble'
  | 'outlander'
  | 'sage'
  | 'sailor'
  | 'soldier'
  | 'urchin'
  | 'relic_tinker'
  | 'ashborn_vanguard'
  | 'velvet_chronicler'
  | 'shroud_bell_keeper'
  | 'mycelium_shepherd'
  | 'siege_breaker'
  | 'stillwater_disciple'
  | 'covenant_standard'
  | 'border_stalker'
  | 'cipher_runner'
  | 'rift_blooded_heir'
  | 'cinder_broker'
  | 'ink_warden_archivist'
  | 'high_roller_augur'
  | 'carrion_taxidermist'
  | 'bastion_cartographer'
  | 'nocturne_lantern_bearer'
  | 'iron_bailiff';

export type OriginFeatId =
  | 'alert'
  | 'crafter'
  | 'healer'
  | 'lucky'
  | 'magic_initiate'
  | 'musician'
  | 'savage_attacker'
  | 'skilled'
  | 'tavern_brawler'
  | 'tough'
  | 'oathbound'
  | 'dead_drop_savvy'
  | 'arcane_resonance'
  | 'marginalia_scholar'
  | 'house_edge'
  | 'butchers_precision'
  | 'surveyors_ward'
  | 'lucid_anchor'
  | 'shackle_wise';

export type EquipmentPackId =
  | 'burglar'
  | 'diplomat'
  | 'dungeoneer'
  | 'entertainer'
  | 'explorer'
  | 'priest'
  | 'scholar';

export type CoverTheme = 'dungeon' | 'forest' | 'citadel' | 'marsh' | 'volcano';
export type MapBiome = 'dungeon' | 'forest' | 'tavern' | 'crypt' | 'ruins' | 'cavern';
export type TerrainType = 'floor' | 'wall' | 'pillar' | 'water' | 'difficult' | 'door' | 'hazard';

export interface AbilityScores {
  str: number;
  dex: number;
  con: number;
  int: number;
  wis: number;
  cha: number;
}

export interface Weapon {
  id: string;
  name: string;
  damageDice: string;
  damageType: string;
  ability: AbilityKey;
  finesse?: boolean;
  ranged?: boolean;
  rangeFeet: number;
  properties: string[];
}

export interface Spell {
  id: string;
  name: string;
  level: number; // 0 = cantrip
  school: string;
  castingTime: string;
  rangeFeet: number;
  description: string;
  damageDice?: string;
  damageType?: string;
  healDice?: string;
  saveAbility?: AbilityKey;
  isAttackRoll?: boolean;
  concentration?: boolean;
  ritual?: boolean;
  classes?: ClassId[];
  source?: 'srd' | 'homebrew';
}

export interface SpellSlotState {
  level: number;
  max: number;
  used: number;
  isPact?: boolean;
}

export interface ClassResourceState {
  name: string;
  max: number;
  current: number;
  recharge: 'short' | 'long';
}

export interface InventoryItem {
  id: string;
  name: string;
  qty: number;
  weight: number;
  notes?: string;
  category?: 'weapon' | 'armor' | 'potion' | 'gear';
  equipped?: boolean;
}

export interface HotbarSlot {
  id: string;
  label: string;
  kind: 'weapon' | 'spell' | 'skill' | 'save' | 'resource' | 'macro';
  refId?: string;
  notation?: string;
}

export interface ActiveEffect {
  id: string;
  label: string;
  kind: 'condition' | 'buff' | 'debuff';
  source?: string;
  durationRounds?: number;
  concentration?: boolean;
  attackBonusDice?: string;
  saveBonusDice?: string;
  acBonus?: number;
  disadvantageAttacks?: boolean;
}

export interface CustomFeature {
  id: string;
  name: string;
  description: string;
}

export interface FlatBonuses {
  ac?: number;
  hp?: number;
  speed?: number;
  init?: number;
}

export type MapTemplateShape = 'cone' | 'cube' | 'sphere' | 'line';
export type AmbientEffect = 'none' | 'torch' | 'rain' | 'mist' | 'water';

export interface MapTemplate {
  id: string;
  shape: MapTemplateShape;
  originX: number;
  originY: number;
  sizeFeet: number;
  angleDeg: number;
  color?: string;
  label?: string;
}

export type JournalCategory = 'quest' | 'npc' | 'location' | 'clue' | 'faction' | 'lore';
export type JournalStatus = 'active' | 'updated' | 'resolved';

export interface JournalObjective {
  id: string;
  text: string;
  status: 'done' | 'active' | 'locked';
}

export interface CampaignNote {
  id: string;
  campaignId: string;
  category: JournalCategory;
  questTier?: 'main' | 'secondary';
  title: string;
  bodyMd: string;
  objectives?: JournalObjective[];
  status: JournalStatus;
  tags: string[];
  pinned: boolean;
  tracked?: boolean;
  visibility: 'party' | 'dm';
  autoUpdated?: boolean;
  sourceMessageId?: string;
  updatedAt: string;
}

export interface PlayerSession {
  id: string;
  name: string;
  token: string;
  createdAt: string;
}

export interface Character {
  id: string;
  ownerId: string;
  name: string;
  race: RaceId;
  classId: ClassId;
  background: BackgroundId;
  rulesEra?: RulesEra;
  subclass?: string;
  originFeat?: OriginFeatId;
  classResource?: ClassResourceState;
  equipmentPack?: EquipmentPackId;
  tools?: string[];
  featureNote?: string;
  initiativeBonus?: number;
  useOptionalSkills?: boolean;
  portraitUrl?: string;
  level: number;
  xp: number;
  alignment: string;
  portraitColor: string;
  abilities: AbilityScores;
  maxHp: number;
  hp: number;
  tempHp: number;
  armorClass: number;
  speed: number;
  hitDie: number;
  hitDiceRemaining: number;
  savingThrowProficiencies: AbilityKey[];
  skillProficiencies: SkillKey[];
  spellcastingAbility?: AbilityKey;
  spellSlots: SpellSlotState[];
  spells: Spell[];
  weapons: Weapon[];
  inventory: InventoryItem[];
  gold: number;
  conditions: string[];
  activeEffects?: ActiveEffect[];
  hotbar?: HotbarSlot[];
  customFeatures?: CustomFeature[];
  flatBonuses?: FlatBonuses;
  backstory: string;
  createdAt: string;
  updatedAt: string;
}

export interface CharacterWizardInput {
  ownerId: string;
  name: string;
  race: RaceId;
  classId: ClassId;
  background: BackgroundId;
  alignment: string;
  baseAbilities: AbilityScores;
  skillProficiencies: SkillKey[];
  backstory: string;
  portraitColor?: string;
  portraitUrl?: string;
  rulesEra?: RulesEra;
  subclass?: string;
  originFeat?: OriginFeatId;
  backgroundAbilityBonuses?: Partial<Record<AbilityKey, number>>;
  selectedSpellIds?: string[];
  equipmentPack?: EquipmentPackId;
  useOptionalSkills?: boolean;
}

export interface CampaignMember {
  playerId: string;
  playerName: string;
  characterId: string;
  characterName: string;
  classId: ClassId;
  race: RaceId;
  level: number;
  portraitColor: string;
  portraitUrl?: string;
  joinedAt: string;
}

export interface MapToken {
  id: string;
  entityId: string; // characterId or combatantId
  name: string;
  kind: 'player' | 'enemy' | 'npc';
  x: number;
  y: number;
  color: string;
  label: string; // short 1-2 char initials
  portraitUrl?: string;
  hp: number;
  maxHp: number;
  ac: number;
  speed: number;
  elevationFt?: number;
  alive: boolean;
  dashed?: boolean;
  movedFeetThisTurn?: number;
}

export interface TerrainTile {
  x: number;
  y: number;
  type: TerrainType;
  elevationFt?: number;
  doorOpen?: boolean;
}

export interface BattleMapState {
  id: string;
  title: string;
  biome: MapBiome;
  width: number;
  height: number;
  tiles: TerrainTile[];
  tokens: MapToken[];
  templates?: MapTemplate[];
  customImageUrl?: string;
  ambientEffect?: AmbientEffect;
}

export interface Combatant {
  id: string;
  entityId: string; // characterId for players, statblock id for enemies
  name: string;
  kind: 'player' | 'enemy';
  initiative: number;
  hp: number;
  maxHp: number;
  tempHp: number;
  ac: number;
  speed: number;
  attackBonus: number;
  damageDice: string;
  damageBonus: number;
  damageType: string;
  rangeFeet: number;
  conditions: string[];
  activeEffects?: ActiveEffect[];
  xpValue: number;
  alive: boolean;
}

export interface CombatState {
  active: boolean;
  round: number;
  turnIndex: number;
  combatants: Combatant[];
}

export interface DiceRollResult {
  notation: string;
  rolls: number[];
  kept: number[];
  modifier: number;
  total: number;
  mode: 'normal' | 'advantage' | 'disadvantage';
  isCrit: boolean;
  isFumble: boolean;
  label?: string;
  breakdown?: Array<{ label: string; value: string }>;
}

export interface RequestedCheck {
  skill?: SkillKey;
  ability?: AbilityKey;
  dc: number;
  reason: string;
  targetCharacterName?: string;
}

export interface NpcDialogueMessage {
  speaker: string;
  title?: string;
  content: string;
}

export interface DmStructuredResponse {
  narration: string;
  npcMessages?: NpcDialogueMessage[];
  suggestedActions?: string[];
  sceneTitle?: string;
  requestedChecks?: RequestedCheck[];
  startCombat?: {
    biome?: MapBiome;
    title?: string;
    enemies: Array<{ name: string; type: string; count?: number }>;
  };
  enemyActions?: Array<{
    enemyName: string;
    targetName: string;
    description: string;
  }>;
  worldSummaryUpdate?: string;
  journalUpdates?: Array<{
    action: 'create' | 'append' | 'resolve';
    category: JournalCategory;
    title: string;
    content: string;
    tags?: string[];
  }>;
  lootOrXp?: {
    xp?: number;
    gold?: number;
    items?: Array<{ name: string; qty?: number; notes?: string }>;
  };
  provider?: string;
  model?: string;
}

export type FeedMessageKind = 'dm' | 'player' | 'dice' | 'combat' | 'system';

export interface FeedMessage {
  id: string;
  campaignId: string;
  kind: FeedMessageKind;
  senderName: string;
  senderRole: 'dm' | 'npc' | 'player' | 'system';
  speakerTitle?: string;
  characterId?: string;
  content: string;
  imageUrl?: string;
  roll?: DiceRollResult;
  requestedChecks?: RequestedCheck[];
  suggestedActions?: string[];
  metadata?: Record<string, unknown>;
  createdAt: string;
}

export interface Campaign {
  id: string;
  title: string;
  inviteCode: string;
  ownerId: string;
  setting: string;
  tone: string;
  coverTheme: CoverTheme;
  coverImageUrl?: string;
  rulesEra?: RulesEra;
  turnMode: 'live' | 'async';
  status: 'active' | 'paused' | 'completed';
  currentScene: string;
  worldSummary: string;
  members: CampaignMember[];
  combat: CombatState | null;
  battleMap: BattleMapState;
  createdAt: string;
  updatedAt: string;
}

export interface EnemyStatblock {
  id: string;
  name: string;
  cr: string;
  maxHp: number;
  ac: number;
  speed: number;
  attackBonus: number;
  damageDice: string;
  damageBonus: number;
  damageType: string;
  rangeFeet: number;
  dexMod: number;
  xpValue: number;
  color: string;
  label: string;
}

export interface HealthStatus {
  ok: boolean;
  service: string;
  storage: 'cloudflare-d1' | 'sqlite';
  ai: {
    mode: 'cloudflare-qwen' | 'openai-compatible' | 'local-fallback';
    workerConfigured: boolean;
    openaiConfigured: boolean;
    model: string;
  };
  timestamp: string;
}

export interface ApiError {
  error: string;
}
