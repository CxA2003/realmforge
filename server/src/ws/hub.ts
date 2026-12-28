import type { Server as HttpServer } from 'node:http';
import { URL } from 'node:url';
import { WebSocket, WebSocketServer } from 'ws';
import type { StorageAdapter } from '../storage/types.js';

interface ClientConn {
  ws: WebSocket;
  playerId: string;
  playerName: string;
  campaignId: string;
}

export class CampaignHub {
  private wss: WebSocketServer;
  private rooms = new Map<string, Set<ClientConn>>();

  constructor(server: HttpServer, private storage: StorageAdapter) {
    this.wss = new WebSocketServer({ server, path: '/ws' });

    this.wss.on('connection', async (ws, req) => {
      try {
        const reqUrl = new URL(req.url || '/ws', 'http://localhost');
        const campaignId = reqUrl.searchParams.get('campaignId') || '';
        const token = reqUrl.searchParams.get('token') || '';
        if (!campaignId || !token) {
          ws.close(1008, 'Missing campaignId or token');
          return;
        }
        const player = await this.storage.getPlayerByToken(token);
        if (!player) {
          ws.close(1008, 'Invalid player token');
          return;
        }

        const conn: ClientConn = {
          ws,
          playerId: player.id,
          playerName: player.name,
          campaignId,
        };

        let room = this.rooms.get(campaignId);
        if (!room) {
          room = new Set();
          this.rooms.set(campaignId, room);
        }
        room.add(conn);
        this.broadcastPresence(campaignId);

        ws.on('close', () => {
          const r = this.rooms.get(campaignId);
          if (r) {
            r.delete(conn);
            if (r.size === 0) this.rooms.delete(campaignId);
            else this.broadcastPresence(campaignId);
          }
        });

        ws.on('message', (raw) => {
          try {
            const parsed = JSON.parse(String(raw)) as { type?: string };
            if (parsed.type === 'ping') {
              ws.send(JSON.stringify({ type: 'pong' }));
            }
          } catch {
            // ignore malformed client messages
          }
        });
      } catch {
        ws.close(1011, 'Connection error');
      }
    });
  }

  getPresence(campaignId: string): Array<{ playerId: string; playerName: string }> {
    const room = this.rooms.get(campaignId);
    if (!room) return [];
    const seen = new Map<string, string>();
    for (const c of room) {
      seen.set(c.playerId, c.playerName);
    }
    return Array.from(seen.entries()).map(([playerId, playerName]) => ({
      playerId,
      playerName,
    }));
  }

  broadcastPresence(campaignId: string): void {
    this.broadcast(campaignId, 'presence:update', this.getPresence(campaignId));
  }

  broadcast(campaignId: string, type: string, payload: unknown): void {
    const room = this.rooms.get(campaignId);
    if (!room) return;
    const data = JSON.stringify({ type, payload });
    for (const conn of room) {
      if (conn.ws.readyState === WebSocket.OPEN) {
        conn.ws.send(data);
      }
    }
  }

  close(): void {
    this.wss.close();
  }
}
