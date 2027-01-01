import type {
  AbilityKey,
  AmbientEffect,
  BattleMapState,
  Campaign,
  CampaignNote,
  Character,
  CharacterWizardInput,
  CoverTheme,
  DiceRollResult,
  FeedMessage,
  HealthStatus,
  JournalCategory,
  MapBiome,
  MapTemplate,
  PlayerSession,
  RulesEra,
  SkillKey,
} from '@realmforge/shared';

const TOKEN_KEY = 'realmforge_player_token';
const BYOK_KEY = 'realmforge_byok_session';

export interface ByokSettings {
  baseUrl: string;
  apiKey: string;
  model: string;
}

export function getStoredToken(): string | null {
  try {
    return localStorage.getItem(TOKEN_KEY);
  } catch {
    return null;
  }
}

export function setStoredToken(token: string): void {
  try {
    localStorage.setItem(TOKEN_KEY, token);
  } catch {
    // ignore storage errors
  }
}

export function clearStoredToken(): void {
  try {
    localStorage.removeItem(TOKEN_KEY);
  } catch {
    // ignore
  }
}

export function getByokSettings(): ByokSettings | null {
  try {
    const raw = sessionStorage.getItem(BYOK_KEY);
    if (!raw) return null;
    const parsed = JSON.parse(raw) as ByokSettings;
    return parsed?.baseUrl && parsed?.apiKey ? parsed : null;
  } catch {
    return null;
  }
}

export function setByokSettings(settings: ByokSettings | null): void {
  try {
    if (!settings || (!settings.baseUrl && !settings.apiKey)) {
      sessionStorage.removeItem(BYOK_KEY);
    } else {
      sessionStorage.setItem(BYOK_KEY, JSON.stringify(settings));
    }
  } catch {
    // ignore
  }
}

async function request<T>(path: string, init: RequestInit = {}): Promise<T> {
  const headers: Record<string, string> = {
    'Content-Type': 'application/json',
    ...((init.headers as Record<string, string>) || {}),
  };
  const token = getStoredToken();
  if (token) headers['X-Player-Token'] = token;

  const byok = getByokSettings();
  if (byok?.baseUrl && byok?.apiKey) {
    headers['X-AI-Base-Url'] = byok.baseUrl;
    headers['X-AI-Api-Key'] = byok.apiKey;
    if (byok.model) headers['X-AI-Model'] = byok.model;
  }

  const resp = await fetch(path, { ...init, headers });
  const data = await resp.json().catch(() => ({ error: 'Unexpected response from server' }));
  if (!resp.ok) {
    throw new Error((data as { error?: string }).error || `Request failed (${resp.status})`);
  }
  return data as T;
}

export const api = {
  health: () => request<HealthStatus>('/api/health'),

  ensureSession: (name?: string, token?: string) =>
    request<PlayerSession>('/api/session', {
      method: 'POST',
      body: JSON.stringify({ name, token }),
    }),

  listCharacters: () => request<Character[]>('/api/characters'),

  createCharacter: (input: Omit<CharacterWizardInput, 'ownerId'>) =>
    request<Character>('/api/characters', {
      method: 'POST',
      body: JSON.stringify(input),
    }),

  updateCharacter: (id: string, patch: Record<string, unknown>) =>
    request<Character>(`/api/characters/${id}`, {
      method: 'PATCH',
      body: JSON.stringify(patch),
    }),

  deleteCharacter: (id: string) =>
    request<{ ok: boolean }>(`/api/characters/${id}`, { method: 'DELETE' }),

  restCharacter: (id: string, type: 'short' | 'long', campaignId?: string) =>
    request<{ character: Character; summary: string }>(`/api/characters/${id}/rest`, {
      method: 'POST',
      body: JSON.stringify({ type, campaignId, hitDice: 1 }),
    }),

  castSpell: (id: string, spellId: string, campaignId?: string, targetId?: string) =>
    request<{ character: Character; effectRoll?: DiceRollResult; summary: string }>(
      `/api/characters/${id}/cast`,
      {
        method: 'POST',
        body: JSON.stringify({ spellId, campaignId, targetId }),
      },
    ),

  generateBackstory: (payload: { name: string; race: string; classId: string; background: string }) =>
    request<{ text: string; provider: string }>('/api/characters/generate-backstory', {
      method: 'POST',
      body: JSON.stringify(payload),
    }),

  listCampaigns: () => request<Campaign[]>('/api/campaigns'),

  generateCampaignHook: (payload: { title: string; setting: string; tone: string }) =>
    request<{ text: string; provider: string }>('/api/campaigns/generate-hook', {
      method: 'POST',
      body: JSON.stringify(payload),
    }),

  createCampaign: (payload: {
    title: string;
    characterId: string;
    setting: string;
    tone: string;
    coverTheme: CoverTheme;
    coverImageUrl?: string;
    rulesEra?: RulesEra;
    biome: MapBiome;
    turnMode: 'live' | 'async';
    openingHook?: string;
  }) =>
    request<Campaign>('/api/campaigns', {
      method: 'POST',
      body: JSON.stringify(payload),
    }),

  joinCampaign: (inviteCode: string, characterId: string) =>
    request<Campaign>('/api/campaigns/join', {
      method: 'POST',
      body: JSON.stringify({ inviteCode, characterId }),
    }),

  getCampaign: (id: string) =>
    request<{
      campaign: Campaign;
      messages: FeedMessage[];
      partyCharacters: Character[];
      notes: CampaignNote[];
      presence: Array<{ playerId: string; playerName: string }>;
    }>(`/api/campaigns/${id}`),

  updateCampaign: (
    id: string,
    patch: {
      turnMode?: 'live' | 'async';
      rulesEra?: RulesEra;
      status?: 'active' | 'paused' | 'completed';
      currentScene?: string;
    },
  ) =>
    request<Campaign>(`/api/campaigns/${id}`, {
      method: 'PATCH',
      body: JSON.stringify(patch),
    }),

  deleteCampaign: (id: string) =>
    request<{ ok: boolean; id: string }>(`/api/campaigns/${id}`, { method: 'DELETE' }),

  sendAction: (
    campaignId: string,
    text: string,
    chatOnly = false,
    imageUrl?: string,
    speakAs?: { name: string; title?: string; role?: 'npc' | 'dm' },
  ) =>
    request<{
      playerMessage: FeedMessage;
      dmMessage?: FeedMessage;
      npcMessages?: FeedMessage[];
      campaign: Campaign;
    }>(`/api/campaigns/${campaignId}/action`, {
      method: 'POST',
      body: JSON.stringify({ text, chatOnly, imageUrl, speakAs }),
    }),

  rollDice: (
    campaignId: string,
    payload: {
      notation?: string;
      label?: string;
      skill?: SkillKey;
      ability?: AbilityKey;
      dc?: number;
      advantage?: boolean;
      disadvantage?: boolean;
      sourceMessageId?: string;
      checkIndex?: number;
      reason?: string;
      triggerDm?: boolean;
    },
  ) =>
    request<{
      message: FeedMessage;
      roll: DiceRollResult;
      dmMessage?: FeedMessage;
      npcMessages?: FeedMessage[];
      campaign?: Campaign;
    }>(`/api/campaigns/${campaignId}/roll`, {
      method: 'POST',
      body: JSON.stringify(payload),
    }),

  startCombat: (
    campaignId: string,
    payload: { biome: MapBiome; title?: string; enemies: Array<{ type: string; count: number; name?: string }> },
  ) =>
    request<{ campaign: Campaign }>(`/api/campaigns/${campaignId}/combat/start`, {
      method: 'POST',
      body: JSON.stringify(payload),
    }),

  attack: (
    campaignId: string,
    payload: { targetId: string; weaponId?: string; advantage?: boolean; disadvantage?: boolean },
  ) =>
    request<{ campaign: Campaign }>(`/api/campaigns/${campaignId}/combat/attack`, {
      method: 'POST',
      body: JSON.stringify(payload),
    }),

  nextTurn: (campaignId: string) =>
    request<{ campaign: Campaign }>(`/api/campaigns/${campaignId}/combat/next-turn`, {
      method: 'POST',
      body: JSON.stringify({}),
    }),

  endCombat: (campaignId: string) =>
    request<{ campaign: Campaign; xpAwarded: number }>(`/api/campaigns/${campaignId}/combat/end`, {
      method: 'POST',
      body: JSON.stringify({}),
    }),

  moveToken: (campaignId: string, tokenId: string, x: number, y: number, dash = false) =>
    request<{ battleMap: BattleMapState; movedFeet: number }>(
      `/api/campaigns/${campaignId}/map/move`,
      {
        method: 'POST',
        body: JSON.stringify({ tokenId, x, y, dash }),
      },
    ),

  generateMap: (campaignId: string, biome: MapBiome, title?: string) =>
    request<{ battleMap: BattleMapState; campaign: Campaign }>(
      `/api/campaigns/${campaignId}/map/generate`,
      {
        method: 'POST',
        body: JSON.stringify({ biome, title }),
      },
    ),

  updateMapTemplate: (
    campaignId: string,
    payload: Partial<MapTemplate> & { clear?: boolean; removeId?: string },
  ) =>
    request<{ battleMap: BattleMapState }>(`/api/campaigns/${campaignId}/map/template`, {
      method: 'POST',
      body: JSON.stringify(payload),
    }),

  toggleDoor: (campaignId: string, x: number, y: number) =>
    request<{ battleMap: BattleMapState; doorOpen: boolean }>(`/api/campaigns/${campaignId}/map/door`, {
      method: 'POST',
      body: JSON.stringify({ x, y }),
    }),

  updateMapSettings: (
    campaignId: string,
    payload: {
      customImageUrl?: string | null;
      ambientEffect?: AmbientEffect;
      tokenId?: string;
      elevationFt?: number;
    },
  ) =>
    request<{ battleMap: BattleMapState }>(`/api/campaigns/${campaignId}/map/settings`, {
      method: 'POST',
      body: JSON.stringify(payload),
    }),

  updateEffects: (
    campaignId: string,
    payload: {
      characterId: string;
      removeId?: string;
      label?: string;
      kind?: 'condition' | 'buff' | 'debuff';
      durationRounds?: number;
      concentration?: boolean;
      attackBonusDice?: string;
      saveBonusDice?: string;
      acBonus?: number;
      disadvantageAttacks?: boolean;
    },
  ) =>
    request<{ character: Character; campaign: Campaign }>(`/api/campaigns/${campaignId}/effects`, {
      method: 'POST',
      body: JSON.stringify(payload),
    }),

  listNotes: (campaignId: string) =>
    request<CampaignNote[]>(`/api/campaigns/${campaignId}/notes`),

  createNote: (
    campaignId: string,
    payload: {
      category: JournalCategory;
      questTier?: 'main' | 'secondary';
      title: string;
      bodyMd: string;
      tags?: string[];
      pinned?: boolean;
      tracked?: boolean;
      visibility?: 'party' | 'dm';
    },
  ) =>
    request<CampaignNote>(`/api/campaigns/${campaignId}/notes`, {
      method: 'POST',
      body: JSON.stringify(payload),
    }),

  updateNote: (campaignId: string, noteId: string, patch: Partial<CampaignNote>) =>
    request<CampaignNote>(`/api/campaigns/${campaignId}/notes/${noteId}`, {
      method: 'PATCH',
      body: JSON.stringify(patch),
    }),

  deleteNote: (campaignId: string, noteId: string) =>
    request<{ ok: boolean }>(`/api/campaigns/${campaignId}/notes/${noteId}`, {
      method: 'DELETE',
    }),

  syncAudio: (campaignId: string, payload: { ambienceActive?: boolean; musicUrl?: string; muted?: boolean }) =>
    request<{ ok: boolean }>(`/api/campaigns/${campaignId}/audio`, {
      method: 'POST',
      body: JSON.stringify(payload),
    }),
};
