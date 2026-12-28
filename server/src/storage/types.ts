import type { Campaign, CampaignNote, Character, FeedMessage, PlayerSession } from '@realmforge/shared';

export interface StorageAdapter {
  readonly kind: 'cloudflare-d1' | 'sqlite';
  createPlayer(player: PlayerSession): Promise<PlayerSession>;
  getPlayerByToken(token: string): Promise<PlayerSession | null>;
  listCharacters(ownerId: string): Promise<Character[]>;
  getCharacter(id: string): Promise<Character | null>;
  saveCharacter(character: Character): Promise<Character>;
  deleteCharacter(id: string): Promise<void>;
  listCampaigns(playerId: string): Promise<Campaign[]>;
  getCampaign(id: string): Promise<Campaign | null>;
  getCampaignByInviteCode(code: string): Promise<Campaign | null>;
  saveCampaign(campaign: Campaign): Promise<Campaign>;
  deleteCampaign(id: string): Promise<void>;
  listFeedMessages(campaignId: string, limit?: number): Promise<FeedMessage[]>;
  addFeedMessage(message: FeedMessage): Promise<FeedMessage>;
  listNotes(campaignId: string): Promise<CampaignNote[]>;
  saveNote(note: CampaignNote): Promise<CampaignNote>;
  deleteNote(campaignId: string, noteId: string): Promise<void>;
  close?(): void;
}
