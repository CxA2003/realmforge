export interface Env {
  AI: Ai;
  DB: D1Database;
  WORKER_SHARED_SECRET: string;
  QWEN_MODEL?: string;
  QWEN_FALLBACK_MODELS?: string;
  FALLBACK_OPENAI_URL?: string;
  FALLBACK_OPENAI_KEY?: string;
  FALLBACK_OPENAI_MODEL?: string;
}

interface DmRollContext {
  actor: string;
  label: string;
  notation: string;
  total: number;
  naturalRoll?: number;
  modifier: number;
  dc?: number;
  outcome: 'critical_success' | 'critical_failure' | 'success' | 'failure' | 'rolled';
  reason?: string;
}

interface DmNarrateBody {
  campaignTitle: string;
  setting: string;
  tone: string;
  currentScene: string;
  worldSummary: string;
  party: Array<{
    name: string;
    race: string;
    classId: string;
    level: number;
    hp: number;
    maxHp: number;
    ac: number;
    conditions: string[];
    skills?: string[];
    spells?: string[];
  }>;
  combatActive: boolean;
  combatants?: Array<{ name: string; kind: string; hp: number; maxHp: number; ac: number; alive: boolean }>;
  recentMessages: Array<{ senderName: string; kind: string; content: string }>;
  relevantNotes?: Array<{ id: string; category: string; title: string; status: string; bodyMd: string }>;
  knownNoteTitles?: Array<{ id: string; title: string; category: string }>;
  rollContext?: DmRollContext;
  playerAction: string;
  playerName: string;
  characterName?: string;
}

interface DmGenerateBody {
  kind: 'backstory' | 'campaign_hook';
  prompt: string;
  context?: Record<string, string>;
}

const JSON_HEADERS = {
  'Content-Type': 'application/json',
  'X-Content-Type-Options': 'nosniff',
};

function json(data: unknown, status = 200): Response {
  return new Response(JSON.stringify(data), { status, headers: JSON_HEADERS });
}

function timingSafeEqual(a: string, b: string): boolean {
  if (a.length !== b.length) return false;
  let diff = 0;
  for (let i = 0; i < a.length; i++) {
    diff |= a.charCodeAt(i) ^ b.charCodeAt(i);
  }
  return diff === 0;
}

function stripThinkingAndFences(raw: string): string {
  return raw
    .replace(/<think>[\s\S]*?<\/think>/gi, '')
    .replace(/```json\s*/gi, '')
    .replace(/```\s*/g, '')
    .trim();
}

function sanitizeNpcMessages(raw: unknown): Array<{ speaker: string; title?: string; content: string }> | undefined {
  if (!Array.isArray(raw)) return undefined;
  const out: Array<{ speaker: string; title?: string; content: string }> = [];
  for (const item of raw) {
    if (!item || typeof item !== 'object') continue;
    const obj = item as Record<string, unknown>;
    const speaker = typeof obj.speaker === 'string' ? obj.speaker.trim().slice(0, 48) : '';
    const content = typeof obj.content === 'string' ? obj.content.trim().slice(0, 800) : '';
    const title = typeof obj.title === 'string' && obj.title.trim() ? obj.title.trim().slice(0, 40) : undefined;
    if (speaker && content) {
      out.push(title ? { speaker, title, content } : { speaker, content });
    }
    if (out.length >= 3) break;
  }
  return out.length > 0 ? out : undefined;
}

function sanitizeSuggestedActions(raw: unknown): string[] | undefined {
  if (!Array.isArray(raw)) return undefined;
  const out = raw
    .map((x) => (typeof x === 'string' ? x.trim().slice(0, 120) : ''))
    .filter((x) => x.length > 0)
    .slice(0, 3);
  return out.length > 0 ? out : undefined;
}

function parseDmResponse(rawText: string): Record<string, unknown> {
  const cleaned = stripThinkingAndFences(rawText);
  const firstBrace = cleaned.indexOf('{');
  const lastBrace = cleaned.lastIndexOf('}');
  if (firstBrace !== -1 && lastBrace > firstBrace) {
    try {
      const parsed = JSON.parse(cleaned.slice(firstBrace, lastBrace + 1)) as Record<string, unknown>;
      if (parsed && typeof parsed.narration === 'string' && parsed.narration.trim().length > 0) {
        const npcMessages = sanitizeNpcMessages(parsed.npcMessages);
        const suggestedActions = sanitizeSuggestedActions(parsed.suggestedActions);
        return {
          ...parsed,
          ...(npcMessages ? { npcMessages } : { npcMessages: undefined }),
          ...(suggestedActions ? { suggestedActions } : { suggestedActions: undefined }),
        };
      }
    } catch {
      // fall through to partial JSON extraction
    }
  }
  // Recover cleanly from truncated JSON so raw braces never leak into narration
  const narMatch = /"narration"\s*:\s*"((?:[^"\\]|\\.)*)"/.exec(cleaned);
  if (narMatch?.[1]) {
    let narration = '';
    try {
      const parsedNar = JSON.parse(`"${narMatch[1]}"`);
      if (typeof parsedNar === 'string') narration = parsedNar;
    } catch {
      narration = narMatch[1].replace(/\\"/g, '"').replace(/\\n/g, '\n');
    }
    if (narration.trim()) {
      const out: Record<string, unknown> = { narration };
      const sugMatch = /"suggestedActions"\s*:\s*(\[[\s\S]*?\])/.exec(cleaned);
      if (sugMatch?.[1]) {
        try {
          const sa = sanitizeSuggestedActions(JSON.parse(sugMatch[1]));
          if (sa) out.suggestedActions = sa;
        } catch {
          // ignore partial suggestedActions
        }
      }
      const npcMatch = /"npcMessages"\s*:\s*(\[[\s\S]*?\])/.exec(cleaned);
      if (npcMatch?.[1]) {
        try {
          const npcs = sanitizeNpcMessages(JSON.parse(npcMatch[1]));
          if (npcs) out.npcMessages = npcs;
        } catch {
          // ignore partial npcMessages
        }
      }
      return out;
    }
  }
  return {
    narration:
      (cleaned && !cleaned.trimStart().startsWith('{') ? cleaned : '') ||
      'The torchlight flickers across ancient stone as the realm holds its breath.',
  };
}

function buildDmSystemPrompt(): string {
  return [
    'You are the Dungeon Master of RealmForge, an atmospheric D&D 5e virtual tabletop.',
    'A deterministic code engine already handles dice math, HP, AC, spells, and tactical map rules — NEVER invent fake HP numbers or claim unrolled dice results.',
    'Write vivid, concise fantasy narration (2–4 punchy sentences). Whenever an NPC or other character speaks directly, put their spoken lines inside "npcMessages" with their exact name and optional role title — keep environmental/action description in "narration".',
    'Respond STRICTLY with a single JSON object (no markdown fences, no reasoning tags) matching:',
    '{',
    '  "narration": "string",',
    '  "npcMessages": [{ "speaker": "NPC Name", "title": "optional short role", "content": "Direct spoken dialogue" }],',
    '  "suggestedActions": ["Action 1 tailored to party & scene", "Action 2 tailored to party & scene", "Action 3 tailored to party & scene"],',
    '  "sceneTitle": "optional short location title",',
    '  "requestedChecks": [{ "skill": "perception|stealth|persuasion|investigation|arcana|athletics|insight|intimidation|deception|survival|acrobatics|history|religion|nature|medicine|performance|sleight_of_hand|animal_handling", "dc": 10-20, "reason": "short reason" }],',
    '  "startCombat": { "biome": "dungeon|forest|tavern|crypt|ruins|cavern", "title": "Encounter title", "enemies": [{ "name": "optional", "type": "goblin|skeleton|bandit|orc|dire_wolf|cult_fanatic|owlbear|shadow_drake", "count": 1 }] },',
    '  "worldSummaryUpdate": "optional concise updated continuity note",',
    '  "journalUpdates": [{ "action": "create|append|resolve", "category": "quest|npc|location|clue|faction|lore", "title": "Exact existing title to update or concise new title", "content": "1-2 sentence factual log", "tags": ["keyword"] }],',
    '  "lootOrXp": { "xp": 0, "gold": 0, "items": [{ "name": "string", "qty": 1, "notes": "optional" }] }',
    '}',
    'RULES:',
    '- ALWAYS provide EXACTLY 3 entries in "suggestedActions": concise (5–14 words), distinct, directly following the latest narration/NPC dialogue, and referencing actual party members (names, classes, skills, spells, or conditions).',
    '- When a turn includes RESOLVED DICE ROLL / [DICE CHECK RESOLVED], narrate the real consequence immediately: on success or critical_success (Nat 20), reward concretely (reveal hidden clues/passages, sway the NPC, grant loot or tactical advantage; major breakthrough on Nat 20). On failure or critical_failure (Nat 1), impose real stakes (miss the clue, spring a trap, alert enemies, sour an NPC, or trigger combat on severe failure). NEVER narrate success on a failed roll and NEVER immediately re-ask the exact same check.',
    '- Only include startCombat when violence clearly erupts and combat is not already active. Only include lootOrXp when players earn a clear reward. Only include journalUpdates when a quest, NPC, clue, location, or faction meaningfully changes; reuse exact existing titles from Known Journal Titles to avoid duplicates.',
  ].join('\n');
}

function buildDmUserPrompt(body: DmNarrateBody): string {
  const partyText = body.party
    .map((p) => {
      const extras: string[] = [];
      if (p.conditions.length) extras.push(`conditions: ${p.conditions.join(', ')}`);
      if (p.skills?.length) extras.push(`skills: ${p.skills.join(', ')}`);
      if (p.spells?.length) extras.push(`spells: ${p.spells.join(', ')}`);
      return `- ${p.name} (${p.race} ${p.classId} Lv${p.level}, HP ${p.hp}/${p.maxHp}, AC ${p.ac}${
        extras.length ? `, ${extras.join('; ')}` : ''
      })`;
    })
    .join('\n');

  const combatText = body.combatActive && body.combatants?.length
    ? `\nACTIVE COMBAT:\n${body.combatants
        .filter((c) => c.alive)
        .map((c) => `- ${c.name} [${c.kind}] HP ${c.hp}/${c.maxHp} AC ${c.ac}`)
        .join('\n')}`
    : '';

  const recentText = body.recentMessages
    .slice(-10)
    .map((m) => `[${m.kind.toUpperCase()}] ${m.senderName}: ${m.content.slice(0, 260)}`)
    .join('\n');

  const notesText = body.relevantNotes?.length
    ? `\nRELEVANT JOURNAL / ACTIVE QUESTS:\n${body.relevantNotes
        .map((n) => `- [${n.category.toUpperCase()} · ${n.status}] ${n.title}: ${n.bodyMd.slice(0, 220)}`)
        .join('\n')}`
    : '';

  const dedupText = body.knownNoteTitles?.length
    ? `\nKNOWN JOURNAL TITLES (reuse exact title to append/resolve):\n${body.knownNoteTitles
        .map((n) => `${n.title} (${n.category})`)
        .join(', ')}`
    : '';

  const outcomeLabel =
    body.rollContext?.outcome === 'critical_success'
      ? 'CRITICAL SUCCESS (NAT 20)'
      : body.rollContext?.outcome === 'critical_failure'
        ? 'CRITICAL FAILURE (NAT 1)'
        : body.rollContext?.outcome === 'success'
          ? 'SUCCESS'
          : body.rollContext?.outcome === 'failure'
            ? 'FAILED'
            : 'ROLLED';

  const rollText = body.rollContext
    ? `\nRESOLVED DICE ROLL:\n- Actor: ${body.rollContext.actor}\n- Check: ${body.rollContext.label} (${body.rollContext.notation})\n- Result: ${body.rollContext.total}${
        body.rollContext.naturalRoll !== undefined ? ` (natural ${body.rollContext.naturalRoll}, mod ${body.rollContext.modifier >= 0 ? '+' : ''}${body.rollContext.modifier})` : ''
      }${body.rollContext.dc !== undefined ? ` vs DC ${body.rollContext.dc}` : ''}\n- Outcome: ${outcomeLabel}${
        body.rollContext.reason ? `\n- Stakes/Reason: ${body.rollContext.reason}` : ''
      }\nNarrate the direct outcome of this roll right now and do NOT re-request the same check.`
    : '';

  return [
    `Campaign: ${body.campaignTitle}`,
    `Setting: ${body.setting}`,
    `Tone: ${body.tone}`,
    `Current Scene: ${body.currentScene}`,
    `World Memory: ${body.worldSummary || 'The adventure has just begun.'}`,
    `Party:\n${partyText || '- Solo traveler'}`,
    combatText,
    notesText,
    dedupText,
    `Recent Log:\n${recentText || '(none yet)'}`,
    rollText,
    '',
    `LATEST ACTION from ${body.characterName || body.playerName}: "${body.playerAction}"`,
  ].join('\n');
}

function extractAiText(result: unknown, requireJsonNarration: boolean): string {
  if (!result || typeof result !== 'object') return '';
  const r = result as {
    response?: unknown;
    choices?: Array<{
      message?: {
        content?: unknown;
        reasoning_content?: unknown;
        reasoning?: unknown;
      };
    }>;
  };
  if (typeof r.response === 'string' && r.response.trim().length > 0) {
    return r.response;
  }
  const msg = r.choices?.[0]?.message;
  if (typeof msg?.content === 'string' && msg.content.trim().length > 0) {
    return msg.content;
  }
  // Cloudflare Workers AI quirk: with reasoning_effort='none', output can land in reasoning_content / reasoning
  const fallbackField =
    typeof msg?.reasoning_content === 'string' && msg.reasoning_content.trim().length > 0
      ? msg.reasoning_content
      : typeof msg?.reasoning === 'string' && msg.reasoning.trim().length > 0
        ? msg.reasoning
        : '';
  if (fallbackField) {
    if (!requireJsonNarration || fallbackField.includes('"narration"')) {
      return fallbackField;
    }
  }
  return '';
}

async function runQwenWithFallback(
  env: Env,
  messages: Array<{ role: 'system' | 'user' | 'assistant'; content: string }>,
  maxTokens = 2048,
  requireJsonNarration = false,
): Promise<{ text: string; model: string; provider: string }> {
  const primary = env.QWEN_MODEL || '@cf/qwen/qwen3.8-27b';
  const extras = (env.QWEN_FALLBACK_MODELS || '@cf/qwen/qwen3-30b-a3b-fp8')
    .split(',')
    .map((m) => m.trim())
    .filter(Boolean);
  const candidates = Array.from(new Set([primary, ...extras]));

  // Copy messages and append /no_think to the last user message so Qwen3 skips long thinking chains
  const preparedMessages = messages.map((m, idx) =>
    idx === messages.length - 1 && m.role === 'user' && !m.content.includes('/no_think')
      ? { ...m, content: `${m.content}\n/no_think` }
      : m,
  );

  const errors: string[] = [];
  for (const model of candidates) {
    try {
      let result: unknown;
      try {
        result = await env.AI.run(model as keyof AiModels, {
          messages: preparedMessages,
          max_tokens: maxTokens,
          temperature: 0.75,
          reasoning_effort: 'none',
        } as unknown as AiTextGenerationInput);
      } catch (paramErr) {
        const msg = paramErr instanceof Error ? paramErr.message : String(paramErr);
        if (/reasoning_effort|additionalProperties|invalid|schema|400/i.test(msg)) {
          result = await env.AI.run(model as keyof AiModels, {
            messages: preparedMessages,
            max_tokens: maxTokens,
            temperature: 0.75,
          });
        } else {
          throw paramErr;
        }
      }

      const text = extractAiText(result, requireJsonNarration);
      if (text.trim().length > 0) {
        return { text, model, provider: 'cloudflare-workers-ai' };
      }
      errors.push(`${model}: empty response`);
    } catch (err) {
      errors.push(`${model}: ${err instanceof Error ? err.message : String(err)}`);
    }
  }

  // Optional BYOK OpenAI-compatible fallback
  if (env.FALLBACK_OPENAI_URL && env.FALLBACK_OPENAI_KEY) {
    const endpoint = `${env.FALLBACK_OPENAI_URL.replace(/\/$/, '')}/chat/completions`;
    const model = env.FALLBACK_OPENAI_MODEL || 'qwen/qwen3-30b-a3b';
    const resp = await fetch(endpoint, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        Authorization: `Bearer ${env.FALLBACK_OPENAI_KEY}`,
      },
      body: JSON.stringify({ model, messages: preparedMessages, max_tokens: maxTokens, temperature: 0.75 }),
    });
    if (resp.ok) {
      const data = (await resp.json()) as {
        choices?: Array<{ message?: { content?: string } }>;
      };
      const text = data.choices?.[0]?.message?.content ?? '';
      if (text.trim()) {
        return { text, model, provider: 'openai-compatible' };
      }
    }
  }

  throw new Error(`All Qwen models failed: ${errors.join(' | ')}`);
}

async function handleDbRoute(request: Request, env: Env, path: string): Promise<Response> {
  const method = request.method;
  const db = env.DB;

  // Players
  if (path === '/api/db/players' && method === 'POST') {
    const body = (await request.json()) as {
      id: string;
      name: string;
      token: string;
      createdAt: string;
    };
    await db
      .prepare('INSERT INTO players (id, name, token, created_at) VALUES (?, ?, ?, ?)')
      .bind(body.id, body.name, body.token, body.createdAt)
      .run();
    return json(body, 201);
  }

  if (path === '/api/db/players/by-token' && method === 'GET') {
    const url = new URL(request.url);
    const token = url.searchParams.get('token') ?? '';
    const row = await db
      .prepare('SELECT id, name, token, created_at as createdAt FROM players WHERE token = ?')
      .bind(token)
      .first();
    return row ? json(row) : json({ error: 'Not found' }, 404);
  }

  // Characters
  if (path === '/api/db/characters' && method === 'GET') {
    const ownerId = new URL(request.url).searchParams.get('ownerId') ?? '';
    const { results } = await db
      .prepare('SELECT data_json FROM characters WHERE owner_id = ? ORDER BY updated_at DESC')
      .bind(ownerId)
      .all<{ data_json: string }>();
    return json((results ?? []).map((r) => JSON.parse(r.data_json)));
  }

  if (path === '/api/db/characters' && method === 'POST') {
    const ch = (await request.json()) as {
      id: string;
      ownerId: string;
      name: string;
      createdAt: string;
      updatedAt: string;
    };
    await db
      .prepare(
        `INSERT INTO characters (id, owner_id, name, data_json, created_at, updated_at)
         VALUES (?, ?, ?, ?, ?, ?)
         ON CONFLICT(id) DO UPDATE SET name=excluded.name, data_json=excluded.data_json, updated_at=excluded.updated_at`,
      )
      .bind(ch.id, ch.ownerId, ch.name, JSON.stringify(ch), ch.createdAt, ch.updatedAt)
      .run();
    return json(ch);
  }

  const charMatch = /^\/api\/db\/characters\/([^/]+)$/.exec(path);
  if (charMatch) {
    const id = decodeURIComponent(charMatch[1]);
    if (method === 'GET') {
      const row = await db
        .prepare('SELECT data_json FROM characters WHERE id = ?')
        .bind(id)
        .first<{ data_json: string }>();
      return row ? json(JSON.parse(row.data_json)) : json({ error: 'Not found' }, 404);
    }
    if (method === 'DELETE') {
      await db.prepare('DELETE FROM characters WHERE id = ?').bind(id).run();
      return json({ ok: true });
    }
  }

  // Campaigns
  if (path === '/api/db/campaigns' && method === 'GET') {
    const playerId = new URL(request.url).searchParams.get('playerId') ?? '';
    const { results } = await db
      .prepare(
        `SELECT DISTINCT c.data_json FROM campaigns c
         LEFT JOIN campaign_members m ON m.campaign_id = c.id
         WHERE c.owner_id = ? OR m.player_id = ?
         ORDER BY c.updated_at DESC`,
      )
      .bind(playerId, playerId)
      .all<{ data_json: string }>();
    return json((results ?? []).map((r) => JSON.parse(r.data_json)));
  }

  if (path === '/api/db/campaigns' && method === 'POST') {
    const camp = (await request.json()) as {
      id: string;
      title: string;
      inviteCode: string;
      ownerId: string;
      createdAt: string;
      updatedAt: string;
      members?: Array<{ playerId: string; characterId: string; joinedAt: string }>;
    };
    await db
      .prepare(
        `INSERT INTO campaigns (id, title, invite_code, owner_id, data_json, created_at, updated_at)
         VALUES (?, ?, ?, ?, ?, ?, ?)
         ON CONFLICT(id) DO UPDATE SET title=excluded.title, data_json=excluded.data_json, updated_at=excluded.updated_at`,
      )
      .bind(camp.id, camp.title, camp.inviteCode, camp.ownerId, JSON.stringify(camp), camp.createdAt, camp.updatedAt)
      .run();

    for (const member of camp.members ?? []) {
      await db
        .prepare(
          `INSERT INTO campaign_members (campaign_id, player_id, character_id, joined_at)
           VALUES (?, ?, ?, ?)
           ON CONFLICT(campaign_id, player_id) DO UPDATE SET character_id=excluded.character_id`,
        )
        .bind(camp.id, member.playerId, member.characterId, member.joinedAt)
        .run();
    }
    return json(camp);
  }

  if (path === '/api/db/campaigns/by-invite' && method === 'GET') {
    const code = (new URL(request.url).searchParams.get('code') ?? '').toUpperCase();
    const row = await db
      .prepare('SELECT data_json FROM campaigns WHERE invite_code = ?')
      .bind(code)
      .first<{ data_json: string }>();
    return row ? json(JSON.parse(row.data_json)) : json({ error: 'Not found' }, 404);
  }

  const campMatch = /^\/api\/db\/campaigns\/([^/]+)$/.exec(path);
  if (campMatch) {
    const id = decodeURIComponent(campMatch[1]);
    if (method === 'GET') {
      const row = await db
        .prepare('SELECT data_json FROM campaigns WHERE id = ?')
        .bind(id)
        .first<{ data_json: string }>();
      return row ? json(JSON.parse(row.data_json)) : json({ error: 'Not found' }, 404);
    }
    if (method === 'DELETE') {
      await db.prepare('DELETE FROM campaign_notes WHERE campaign_id = ?').bind(id).run();
      await db.prepare('DELETE FROM feed_messages WHERE campaign_id = ?').bind(id).run();
      await db.prepare('DELETE FROM campaign_members WHERE campaign_id = ?').bind(id).run();
      await db.prepare('DELETE FROM campaigns WHERE id = ?').bind(id).run();
      return json({ ok: true });
    }
  }

  // Feed messages
  const feedMatch = /^\/api\/db\/campaigns\/([^/]+)\/messages$/.exec(path);
  if (feedMatch) {
    const campaignId = decodeURIComponent(feedMatch[1]);
    if (method === 'GET') {
      const limitParam = Number(new URL(request.url).searchParams.get('limit') ?? '120');
      const limit = Number.isFinite(limitParam) ? Math.min(Math.max(limitParam, 1), 300) : 120;
      const { results } = await db
        .prepare(
          'SELECT data_json FROM feed_messages WHERE campaign_id = ? ORDER BY created_at DESC LIMIT ?',
        )
        .bind(campaignId, limit)
        .all<{ data_json: string }>();
      return json((results ?? []).reverse().map((r) => JSON.parse(r.data_json)));
    }
    if (method === 'POST') {
      const msg = (await request.json()) as { id: string; createdAt: string };
      await db
        .prepare(
          'INSERT INTO feed_messages (id, campaign_id, data_json, created_at) VALUES (?, ?, ?, ?)',
        )
        .bind(msg.id, campaignId, JSON.stringify(msg), msg.createdAt)
        .run();
      return json(msg, 201);
    }
  }

  // Campaign Notes / Quest Journal
  const notesMatch = /^\/api\/db\/campaigns\/([^/]+)\/notes$/.exec(path);
  if (notesMatch) {
    const campaignId = decodeURIComponent(notesMatch[1]);
    if (method === 'GET') {
      const { results } = await db
        .prepare('SELECT data_json FROM campaign_notes WHERE campaign_id = ? ORDER BY pinned DESC, updated_at DESC')
        .bind(campaignId)
        .all<{ data_json: string }>();
      return json((results ?? []).map((r) => JSON.parse(r.data_json)));
    }
    if (method === 'POST') {
      const note = (await request.json()) as {
        id: string;
        category: string;
        title: string;
        bodyMd: string;
        status: string;
        tags?: string[];
        pinned?: boolean;
        visibility?: string;
        sourceMessageId?: string;
        updatedAt: string;
      };
      await db
        .prepare(
          `INSERT INTO campaign_notes (id, campaign_id, category, title, body_md, status, tags_json, pinned, visibility, source_message_id, data_json, updated_at)
           VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)
           ON CONFLICT(id) DO UPDATE SET
             category=excluded.category, title=excluded.title, body_md=excluded.body_md,
             status=excluded.status, tags_json=excluded.tags_json, pinned=excluded.pinned,
             visibility=excluded.visibility, source_message_id=excluded.source_message_id,
             data_json=excluded.data_json, updated_at=excluded.updated_at`,
        )
        .bind(
          note.id,
          campaignId,
          note.category,
          note.title,
          note.bodyMd,
          note.status || 'active',
          JSON.stringify(note.tags ?? []),
          note.pinned ? 1 : 0,
          note.visibility || 'party',
          note.sourceMessageId ?? null,
          JSON.stringify(note),
          note.updatedAt,
        )
        .run();
      return json(note);
    }
  }

  const noteItemMatch = /^\/api\/db\/campaigns\/([^/]+)\/notes\/([^/]+)$/.exec(path);
  if (noteItemMatch && method === 'DELETE') {
    const campaignId = decodeURIComponent(noteItemMatch[1]);
    const noteId = decodeURIComponent(noteItemMatch[2]);
    await db
      .prepare('DELETE FROM campaign_notes WHERE campaign_id = ? AND id = ?')
      .bind(campaignId, noteId)
      .run();
    return json({ ok: true });
  }

  return json({ error: 'Unknown DB route' }, 404);
}

export default {
  async fetch(request: Request, env: Env): Promise<Response> {
    const url = new URL(request.url);
    const path = url.pathname;

    if (path === '/health' && request.method === 'GET') {
      return json({
        ok: true,
        service: 'realmforge-worker',
        model: env.QWEN_MODEL || '@cf/qwen/qwen3.8-27b',
        d1Bound: Boolean(env.DB),
        aiBound: Boolean(env.AI),
      });
    }

    if (path.startsWith('/api/')) {
      const secret = env.WORKER_SHARED_SECRET || '';
      const auth = request.headers.get('Authorization') || '';
      const expected = `Bearer ${secret}`;
      if (!secret || !timingSafeEqual(auth, expected)) {
        return json({ error: 'Unauthorized' }, 401);
      }

      try {
        if (path === '/api/dm/narrate' && request.method === 'POST') {
          const body = (await request.json()) as DmNarrateBody;
          const result = await runQwenWithFallback(
            env,
            [
              { role: 'system', content: buildDmSystemPrompt() },
              { role: 'user', content: buildDmUserPrompt(body) },
            ],
            2048,
            true,
          );
          const parsed = parseDmResponse(result.text);
          return json({
            ...parsed,
            provider: result.provider,
            model: result.model,
          });
        }

        if (path === '/api/dm/generate' && request.method === 'POST') {
          const body = (await request.json()) as DmGenerateBody;
          const system =
            body.kind === 'backstory'
              ? 'Write a vivid 2–3 sentence D&D 5e hero backstory grounded in the character details. Return plain prose only, no markdown.'
              : 'Write a moody 2–3 sentence D&D 5e campaign opening hook that drops the party straight into danger. Return plain prose only, no markdown.';
          const result = await runQwenWithFallback(
            env,
            [
              { role: 'system', content: system },
              { role: 'user', content: `${body.prompt}\n${JSON.stringify(body.context ?? {})}` },
            ],
            260,
          );
          return json({
            text: stripThinkingAndFences(result.text),
            provider: result.provider,
            model: result.model,
          });
        }

        if (path.startsWith('/api/db/')) {
          return await handleDbRoute(request, env, path);
        }

        return json({ error: 'Not found' }, 404);
      } catch (err) {
        return json(
          { error: err instanceof Error ? err.message : 'Internal worker error' },
          500,
        );
      }
    }

    return json({ ok: true, service: 'realmforge-worker', note: 'Use /health or /api/*' });
  },
};
