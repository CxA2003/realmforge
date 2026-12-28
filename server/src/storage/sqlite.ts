import fs from 'node:fs';
import path from 'node:path';
import { DatabaseSync } from 'node:sqlite';
import type { Campaign, CampaignNote, Character, FeedMessage, PlayerSession } from '@realmforge/shared';
import type { StorageAdapter } from './types.js';

export class SqliteStorage implements StorageAdapter {
  readonly kind = 'sqlite' as const;
  private db: DatabaseSync;

  constructor(filePath: string) {
    if (filePath !== ':memory:') {
      fs.mkdirSync(path.dirname(filePath), { recursive: true });
    }
    this.db = new DatabaseSync(filePath);
    this.db.exec('PRAGMA journal_mode = WAL;');
    this.db.exec(`
      CREATE TABLE IF NOT EXISTS players (
        id TEXT PRIMARY KEY,
        name TEXT NOT NULL,
        token TEXT NOT NULL UNIQUE,
        created_at TEXT NOT NULL
      );
      CREATE TABLE IF NOT EXISTS characters (
        id TEXT PRIMARY KEY,
        owner_id TEXT NOT NULL,
        name TEXT NOT NULL,
        data_json TEXT NOT NULL,
        created_at TEXT NOT NULL,
        updated_at TEXT NOT NULL
      );
      CREATE INDEX IF NOT EXISTS idx_characters_owner ON characters(owner_id);
      CREATE TABLE IF NOT EXISTS campaigns (
        id TEXT PRIMARY KEY,
        title TEXT NOT NULL,
        invite_code TEXT NOT NULL UNIQUE,
        owner_id TEXT NOT NULL,
        data_json TEXT NOT NULL,
        created_at TEXT NOT NULL,
        updated_at TEXT NOT NULL
      );
      CREATE INDEX IF NOT EXISTS idx_campaigns_invite ON campaigns(invite_code);
      CREATE INDEX IF NOT EXISTS idx_campaigns_owner ON campaigns(owner_id);
      CREATE TABLE IF NOT EXISTS campaign_members (
        campaign_id TEXT NOT NULL,
        player_id TEXT NOT NULL,
        character_id TEXT NOT NULL,
        joined_at TEXT NOT NULL,
        PRIMARY KEY (campaign_id, player_id)
      );
      CREATE INDEX IF NOT EXISTS idx_members_player ON campaign_members(player_id);
      CREATE TABLE IF NOT EXISTS feed_messages (
        id TEXT PRIMARY KEY,
        campaign_id TEXT NOT NULL,
        data_json TEXT NOT NULL,
        created_at TEXT NOT NULL
      );
      CREATE INDEX IF NOT EXISTS idx_feed_campaign ON feed_messages(campaign_id, created_at);
      CREATE TABLE IF NOT EXISTS campaign_notes (
        id TEXT PRIMARY KEY,
        campaign_id TEXT NOT NULL,
        category TEXT NOT NULL,
        title TEXT NOT NULL,
        body_md TEXT NOT NULL,
        status TEXT NOT NULL DEFAULT 'active',
        tags_json TEXT NOT NULL DEFAULT '[]',
        pinned INTEGER NOT NULL DEFAULT 0,
        visibility TEXT NOT NULL DEFAULT 'party',
        source_message_id TEXT,
        data_json TEXT NOT NULL,
        updated_at TEXT NOT NULL
      );
      CREATE INDEX IF NOT EXISTS idx_notes_campaign ON campaign_notes(campaign_id, updated_at);
    `);
  }

  async createPlayer(player: PlayerSession): Promise<PlayerSession> {
    this.db
      .prepare('INSERT INTO players (id, name, token, created_at) VALUES (?, ?, ?, ?)')
      .run(player.id, player.name, player.token, player.createdAt);
    return player;
  }

  async getPlayerByToken(token: string): Promise<PlayerSession | null> {
    const row = this.db
      .prepare('SELECT id, name, token, created_at as createdAt FROM players WHERE token = ?')
      .get(token);
    if (!row) return null;
    return {
      id: String(row.id),
      name: String(row.name),
      token: String(row.token),
      createdAt: String(row.createdAt),
    };
  }

  async listCharacters(ownerId: string): Promise<Character[]> {
    const rows = this.db
      .prepare('SELECT data_json FROM characters WHERE owner_id = ? ORDER BY updated_at DESC')
      .all(ownerId);
    return rows.map((r) => JSON.parse(String(r.data_json)) as Character);
  }

  async getCharacter(id: string): Promise<Character | null> {
    const row = this.db.prepare('SELECT data_json FROM characters WHERE id = ?').get(id);
    return row ? (JSON.parse(String(row.data_json)) as Character) : null;
  }

  async saveCharacter(character: Character): Promise<Character> {
    this.db
      .prepare(
        `INSERT INTO characters (id, owner_id, name, data_json, created_at, updated_at)
         VALUES (?, ?, ?, ?, ?, ?)
         ON CONFLICT(id) DO UPDATE SET name=excluded.name, data_json=excluded.data_json, updated_at=excluded.updated_at`,
      )
      .run(
        character.id,
        character.ownerId,
        character.name,
        JSON.stringify(character),
        character.createdAt,
        character.updatedAt,
      );
    return character;
  }

  async deleteCharacter(id: string): Promise<void> {
    this.db.prepare('DELETE FROM characters WHERE id = ?').run(id);
  }

  async listCampaigns(playerId: string): Promise<Campaign[]> {
    const rows = this.db
      .prepare(
        `SELECT DISTINCT c.data_json FROM campaigns c
         LEFT JOIN campaign_members m ON m.campaign_id = c.id
         WHERE c.owner_id = ? OR m.player_id = ?
         ORDER BY c.updated_at DESC`,
      )
      .all(playerId, playerId);
    return rows.map((r) => JSON.parse(String(r.data_json)) as Campaign);
  }

  async getCampaign(id: string): Promise<Campaign | null> {
    const row = this.db.prepare('SELECT data_json FROM campaigns WHERE id = ?').get(id);
    return row ? (JSON.parse(String(row.data_json)) as Campaign) : null;
  }

  async getCampaignByInviteCode(code: string): Promise<Campaign | null> {
    const row = this.db
      .prepare('SELECT data_json FROM campaigns WHERE invite_code = ?')
      .get(code.toUpperCase());
    return row ? (JSON.parse(String(row.data_json)) as Campaign) : null;
  }

  async saveCampaign(campaign: Campaign): Promise<Campaign> {
    this.db
      .prepare(
        `INSERT INTO campaigns (id, title, invite_code, owner_id, data_json, created_at, updated_at)
         VALUES (?, ?, ?, ?, ?, ?, ?)
         ON CONFLICT(id) DO UPDATE SET title=excluded.title, data_json=excluded.data_json, updated_at=excluded.updated_at`,
      )
      .run(
        campaign.id,
        campaign.title,
        campaign.inviteCode.toUpperCase(),
        campaign.ownerId,
        JSON.stringify(campaign),
        campaign.createdAt,
        campaign.updatedAt,
      );

    for (const member of campaign.members) {
      this.db
        .prepare(
          `INSERT INTO campaign_members (campaign_id, player_id, character_id, joined_at)
           VALUES (?, ?, ?, ?)
           ON CONFLICT(campaign_id, player_id) DO UPDATE SET character_id=excluded.character_id`,
        )
        .run(campaign.id, member.playerId, member.characterId, member.joinedAt);
    }
    return campaign;
  }

  async deleteCampaign(id: string): Promise<void> {
    this.db.prepare('DELETE FROM campaign_notes WHERE campaign_id = ?').run(id);
    this.db.prepare('DELETE FROM feed_messages WHERE campaign_id = ?').run(id);
    this.db.prepare('DELETE FROM campaign_members WHERE campaign_id = ?').run(id);
    this.db.prepare('DELETE FROM campaigns WHERE id = ?').run(id);
  }

  async listNotes(campaignId: string): Promise<CampaignNote[]> {
    const rows = this.db
      .prepare('SELECT data_json FROM campaign_notes WHERE campaign_id = ? ORDER BY pinned DESC, updated_at DESC')
      .all(campaignId);
    return rows.map((r) => JSON.parse(String(r.data_json)) as CampaignNote);
  }

  async saveNote(note: CampaignNote): Promise<CampaignNote> {
    this.db
      .prepare(
        `INSERT INTO campaign_notes (id, campaign_id, category, title, body_md, status, tags_json, pinned, visibility, source_message_id, data_json, updated_at)
         VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)
         ON CONFLICT(id) DO UPDATE SET
           category=excluded.category, title=excluded.title, body_md=excluded.body_md,
           status=excluded.status, tags_json=excluded.tags_json, pinned=excluded.pinned,
           visibility=excluded.visibility, source_message_id=excluded.source_message_id,
           data_json=excluded.data_json, updated_at=excluded.updated_at`,
      )
      .run(
        note.id,
        note.campaignId,
        note.category,
        note.title,
        note.bodyMd,
        note.status,
        JSON.stringify(note.tags ?? []),
        note.pinned ? 1 : 0,
        note.visibility,
        note.sourceMessageId ?? null,
        JSON.stringify(note),
        note.updatedAt,
      );
    return note;
  }

  async deleteNote(campaignId: string, noteId: string): Promise<void> {
    this.db
      .prepare('DELETE FROM campaign_notes WHERE campaign_id = ? AND id = ?')
      .run(campaignId, noteId);
  }

  async listFeedMessages(campaignId: string, limit = 150): Promise<FeedMessage[]> {
    const rows = this.db
      .prepare(
        'SELECT data_json FROM feed_messages WHERE campaign_id = ? ORDER BY created_at DESC LIMIT ?',
      )
      .all(campaignId, limit);
    return rows.reverse().map((r) => JSON.parse(String(r.data_json)) as FeedMessage);
  }

  async addFeedMessage(message: FeedMessage): Promise<FeedMessage> {
    this.db
      .prepare(
        'INSERT INTO feed_messages (id, campaign_id, data_json, created_at) VALUES (?, ?, ?, ?)',
      )
      .run(message.id, message.campaignId, JSON.stringify(message), message.createdAt);
    return message;
  }

  close(): void {
    this.db.close();
  }
}
