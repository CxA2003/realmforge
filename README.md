# RealmForge

Unlimited multiplayer AI **D&D 5e** Virtual Tabletop modeled after TableForge, built to run **free/unlimited with your friends** on **Render (via GitHub)** + **Cloudflare Worker (Qwen on Workers AI + D1 persistence)**, with zero-setup local SQLite and Local DM fallbacks.

## Key Features
- **Campaign Dashboard:** Full-cover fantasy cards, active combat badges, world memory, and 1-click invite links (`/?join=CODE`) with no player caps.
- **Persistent Heroes:** 3-step Character Wizard (6 races, 6 classes, 6 backgrounds, Standard Array or `4d6kh3`, skills, AI-generated backstories). XP, gold, HP, spell slots, and gear persist across campaigns.
- **Deterministic D&D 5e Rules Engine (`shared/`):** Code-enforced dice (`NdX±M`, `kh`, Adv/Dis, Crits/Fumbles), skill checks, saving throws, weapon attacks, spells, rests, conditions, and initiative — the AI never fakes math.
- **Interactive Tactical Battle Map:** Procedural 16×12 SVG maps across 6 biomes (`tavern`, `dungeon`, `crypt`, `forest`, `ruins`, `cavern`), terrain blocking (walls/pillars), difficult terrain & water (10 ft/sq), movement reach highlight, Dash, click-to-move tokens, targeting, and HP bars.
- **Live + Async Multiplayer:** Real-time WebSocket sync for party chat, rolls, combat, map movement, and presence. Includes Web Speech API voice input and optional party-chat-only mode.
- **Qwen AI Dungeon Master:** Runs via Cloudflare Workers AI (`@cf/qwen/qwen3-30b-a3b-fp8` with fallback to `@cf/qwen/qwen3.8-27b` and `@cf/qwen/qwq-32b`), strips `<think>` blocks, parses structured JSON (`narration`, `requestedChecks`, `startCombat`, `worldSummaryUpdate`, `lootOrXp`), and gracefully degrades if malformed. Includes optional per-session BYOK OpenAI-compatible override in the Setup modal (`sessionStorage` only).

---

## Quick Local Run (Zero Config)

```bash
npm install
npm run build
npm run start
```

Open `http://localhost:3001`. With no env vars set, RealmForge automatically uses:
- **Storage:** local SQLite (`./data/realmforge.sqlite`) via Node 24's built-in `node:sqlite`
- **AI DM:** built-in deterministic Local Tabletop DM (or set BYOK via the gear icon in the header)

---

## Production Deploy: Cloudflare Worker (Qwen + D1) + GitHub + Render

### 1. Deploy the Cloudflare Worker & D1 Database
```bash
cd cloudflare-worker
npx wrangler login
npx wrangler d1 create realmforge-db
```
Copy the returned `database_id` into `cloudflare-worker/wrangler.toml`, then migrate and deploy:
```bash
npx wrangler d1 execute realmforge-db --remote --file=./schema.sql
npx wrangler secret put WORKER_SHARED_SECRET
npx wrangler deploy
```
Save the deployed URL (e.g. `https://realmforge-worker.<your-subdomain>.workers.dev`) and the exact `WORKER_SHARED_SECRET`.

### 2. Push to GitHub
```bash
git init
git add .
git commit -m "feat: initial RealmForge AI D&D 5e VTT"
git remote add origin https://github.com/<you>/realmforge.git
git push -u origin main
```

### 3. Deploy on Render (Blueprint)
1. In Render, click **New → Blueprint** and select your GitHub repository.
2. Render automatically reads `render.yaml` and builds the monorepo.
3. Set the environment variables on the Render service:
   - `CF_WORKER_URL` = your Cloudflare Worker URL
   - `WORKER_SHARED_SECRET` = the exact secret you set in Wrangler
   - *(Optional fallback)* `OPENAI_BASE_URL`, `OPENAI_API_KEY`, `OPENAI_MODEL` (e.g. OpenRouter, Groq, or self-hosted Qwen)
4. Open your Render URL, forge a hero, create a campaign, and click **Invite** to send the `/?join=CODE` link to your friends.
