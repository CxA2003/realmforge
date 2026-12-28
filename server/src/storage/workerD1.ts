import type { Campaign, CampaignNote, Character, FeedMessage, PlayerSession } from '@realmforge/shared';
import type { StorageAdapter } from './types.js';

export class WorkerD1Storage implements StorageAdapter {
  readonly kind = 'cloudflare-d1' as const;
  private baseUrl: string;
  private secret: string;

  constructor(baseUrl: string, secret: string) {
    this.baseUrl = baseUrl.replace(/\/$/, '');
    this.secret = secret;
  }

  private async req<T>(path: string, init: RequestInit = {}): Promise<T | null> {
    const resp = await fetch(`${this.baseUrl}${path}`, {
      ...init,
      headers: {
        'Content-Type': 'application/json',
        Authorization: `Bearer ${this.secret}`,
        ...(init.headers ?? {}),
      },
    });
    if (resp.status === 404) return null;
    if (!resp.ok) {
      const body = await resp.text().catch(() => '');
      throw new Error(`Cloudflare Worker DB error (${resp.status}): ${body.slice(0, 200)}`);
    }
    return (await resp.json()) as T;
  }

  async createPlayer(player: PlayerSession): Promise<PlayerSession> {
    const res = await this.req<PlayerSession>('/api/db/players', {
      method: 'POST',
      body: JSON.stringify(player),
    });
    return res ?? player;
  }

  async getPlayerByToken(token: string): Promise<PlayerSession | null> {
    return this.req<PlayerSession>(`/api/db/players/by-token?token=${encodeURIComponent(token)}`);
  }

  async listCharacters(ownerId: string): Promise<Character[]> {
    return (await this.req<Character[]>(`/api/db/characters?ownerId=${encodeURIComponent(ownerId)}`)) ?? [];
  }

  async getCharacter(id: string): Promise<Character | null> {
    return this.req<Character>(`/api/db/characters/${encodeURIComponent(id)}`);
  }

  async saveCharacter(character: Character): Promise<Character> {
    const res = await this.req<Character>('/api/db/characters', {
      method: 'POST',
      body: JSON.stringify(character),
    });
    return res ?? character;
  }

  async deleteCharacter(id: string): Promise<void> {
    await this.req(`/api/db/characters/${encodeURIComponent(id)}`, { method: 'DELETE' });
  }

  async listCampaigns(playerId: string): Promise<Campaign[]> {
    return (await this.req<Campaign[]>(`/api/db/campaigns?playerId=${encodeURIComponent(playerId)}`)) ?? [];
  }

  async getCampaign(id: string): Promise<Campaign | null> {
    return this.req<Campaign>(`/api/db/campaigns/${encodeURIComponent(id)}`);
  }

  async getCampaignByInviteCode(code: string): Promise<Campaign | null> {
    return this.req<Campaign>(`/api/db/campaigns/by-invite?code=${encodeURIComponent(code)}`);
  }

  async saveCampaign(campaign: Campaign): Promise<Campaign> {
    const res = await this.req<Campaign>('/api/db/campaigns', {
      method: 'POST',
      body: JSON.stringify(campaign),
    });
    return res ?? campaign;
  }

  async deleteCampaign(id: string): Promise<void> {
    await this.req(`/api/db/campaigns/${encodeURIComponent(id)}`, { method: 'DELETE' });
  }

  async listFeedMessages(campaignId: string, limit = 150): Promise<FeedMessage[]> {
    return (
      (await this.req<FeedMessage[]>(
        `/api/db/campaigns/${encodeURIComponent(campaignId)}/messages?limit=${limit}`,
      )) ?? []
    );
  }

  async addFeedMessage(message: FeedMessage): Promise<FeedMessage> {
    const res = await this.req<FeedMessage>(
      `/api/db/campaigns/${encodeURIComponent(message.campaignId)}/messages`,
      { method: 'POST', body: JSON.stringify(message) },
    );
    return res ?? message;
  }

  async listNotes(campaignId: string): Promise<CampaignNote[]> {
    return (
      (await this.req<CampaignNote[]>(
        `/api/db/campaigns/${encodeURIComponent(campaignId)}/notes`,
      )) ?? []
    );
  }

  async saveNote(note: CampaignNote): Promise<CampaignNote> {
    const res = await this.req<CampaignNote>(
      `/api/db/campaigns/${encodeURIComponent(note.campaignId)}/notes`,
      { method: 'POST', body: JSON.stringify(note) },
    );
    return res ?? note;
  }

  async deleteNote(campaignId: string, noteId: string): Promise<void> {
    await this.req(
      `/api/db/campaigns/${encodeURIComponent(campaignId)}/notes/${encodeURIComponent(noteId)}`,
      { method: 'DELETE' },
    );
  }
}
