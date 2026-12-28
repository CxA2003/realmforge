import fs from 'node:fs';
import http from 'node:http';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import cors from 'cors';
import express, { type Request, type Response, type NextFunction } from 'express';
import { createApiRouter } from './routes/api.js';
import { createStorage, type StorageAdapter } from './storage/index.js';
import { CampaignHub } from './ws/hub.js';

export interface RealmForgeApp {
  app: express.Express;
  server: http.Server;
  storage: StorageAdapter;
  hub: CampaignHub;
}

export function createRealmForgeApp(options?: { sqlitePath?: string }): RealmForgeApp {
  const storage = createStorage(options);
  const app = express();
  const server = http.createServer(app);
  const hub = new CampaignHub(server, storage);

  // Security headers
  app.use((_req, res, next) => {
    res.setHeader('X-Content-Type-Options', 'nosniff');
    res.setHeader('X-Frame-Options', 'SAMEORIGIN');
    res.setHeader('Referrer-Policy', 'strict-origin-when-cross-origin');
    next();
  });

  app.use(cors());
  app.use(express.json({ limit: '2mb' }));

  app.use('/api', createApiRouter(storage, hub));

  // Serve built client in production
  const __dirname = path.dirname(fileURLToPath(import.meta.url));
  const clientDist = path.resolve(__dirname, '..', '..', 'client', 'dist');
  if (fs.existsSync(clientDist)) {
    app.use(express.static(clientDist));
    app.get('*', (req, res, next) => {
      if (req.path.startsWith('/api') || req.path.startsWith('/ws')) {
        next();
        return;
      }
      res.sendFile(path.join(clientDist, 'index.html'));
    });
  }

  // Error handler
  app.use((err: Error, _req: Request, res: Response, _next: NextFunction) => {
    console.error('[realmforge-server]', err.message);
    res.status(500).json({ error: err.message || 'Internal server error' });
  });

  return { app, server, storage, hub };
}

const isMain = process.argv[1] && path.resolve(process.argv[1]) === fileURLToPath(import.meta.url);
if (isMain) {
  const port = Number(process.env.PORT || 3001);
  const { server, storage } = createRealmForgeApp();
  server.listen(port, '0.0.0.0', () => {
    console.log(
      `RealmForge server listening on http://localhost:${port} (storage=${storage.kind})`,
    );
  });

  const shutdown = () => {
    server.close(() => {
      storage.close?.();
      process.exit(0);
    });
  };
  process.on('SIGINT', shutdown);
  process.on('SIGTERM', shutdown);
}
