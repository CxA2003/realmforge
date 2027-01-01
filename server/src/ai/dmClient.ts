import type {
  Campaign,
  CampaignNote,
  Character,
  DmStructuredResponse,
  FeedMessage,
  MapBiome,
  SkillKey,
} from '@realmforge/shared';

export interface ByokConfig {
  baseUrl?: string;
  apiKey?: string;
  model?: string;
}

export interface DmRollContext {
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

export interface DmNarrateContext {
  campaign: Campaign;
  party: Character[];
  recentMessages: FeedMessage[];
  notes?: CampaignNote[];
  rollContext?: DmRollContext;
  playerAction: string;
  playerName: string;
  characterName?: string;
  byok?: ByokConfig;
}

export function selectRelevantNotes(
  notes: CampaignNote[],
  playerAction: string,
  recentMessages: FeedMessage[],
): { relevant: CampaignNote[]; knownTitles: Array<{ id: string; title: string; category: string }> } {
  const knownTitles = notes.slice(0, 40).map((n) => ({
    id: n.id,
    title: n.title,
    category: n.category,
  }));
  const haystack = [playerAction, ...recentMessages.slice(-4).map((m) => m.content)]
    .join(' ')
    .toLowerCase();
  const words = new Set(haystack.split(/[^a-z0-9]+/).filter((w) => w.length >= 4));

  const scored = notes.map((n) => {
    let score = 0;
    if (n.pinned) score += 6;
    if (n.category === 'quest' && n.status !== 'resolved') score += 5;
    const titleLower = n.title.toLowerCase();
    if (titleLower && haystack.includes(titleLower)) score += 8;
    for (const tag of n.tags ?? []) {
      if (tag && haystack.includes(tag.toLowerCase())) score += 4;
    }
    for (const w of titleLower.split(/[^a-z0-9]+/)) {
      if (w.length >= 4 && words.has(w)) score += 2;
    }
    return { note: n, score };
  });

  const relevant = scored
    .filter((s) => s.score > 0)
    .sort((a, b) => b.score - a.score)
    .slice(0, 5)
    .map((s) => s.note);

  return { relevant, knownTitles };
}

export function getAiStatus(): {
  mode: 'cloudflare-qwen' | 'openai-compatible' | 'local-fallback';
  workerConfigured: boolean;
  openaiConfigured: boolean;
  model: string;
} {
  const workerConfigured = Boolean(
    process.env.CF_WORKER_URL?.trim() && process.env.WORKER_SHARED_SECRET?.trim(),
  );
  const openaiConfigured = Boolean(
    process.env.OPENAI_BASE_URL?.trim() && process.env.OPENAI_API_KEY?.trim(),
  );
  if (workerConfigured) {
    return {
      mode: 'cloudflare-qwen',
      workerConfigured,
      openaiConfigured,
      model: process.env.CF_QWEN_MODEL?.trim() || '@cf/qwen/qwen3-30b-a3b-fp8',
    };
  }
  if (openaiConfigured) {
    return {
      mode: 'openai-compatible',
      workerConfigured,
      openaiConfigured,
      model: process.env.OPENAI_MODEL?.trim() || 'qwen/qwen3-30b-a3b',
    };
  }
  return {
    mode: 'local-fallback',
    workerConfigured,
    openaiConfigured,
    model: 'realmforge-local-dm-v1',
  };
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

function parseDmJson(raw: string): DmStructuredResponse {
  const cleaned = stripThinkingAndFences(raw);
  const first = cleaned.indexOf('{');
  const last = cleaned.lastIndexOf('}');
  if (first !== -1 && last > first) {
    try {
      const parsed = JSON.parse(cleaned.slice(first, last + 1)) as DmStructuredResponse;
      if (typeof parsed.narration === 'string' && parsed.narration.trim().length > 0) {
        return {
          ...parsed,
          npcMessages: sanitizeNpcMessages(parsed.npcMessages),
          suggestedActions: sanitizeSuggestedActions(parsed.suggestedActions),
        };
      }
    } catch {
      // fall through
    }
  }
  return {
    narration:
      cleaned ||
      'A chill draft drifts through the hall, carrying the faint sound of distant iron on stone.',
  };
}

function buildSystemPrompt(): string {
  return [
    'You are the Dungeon Master of RealmForge, an atmospheric D&D 5e virtual tabletop.',
    'A deterministic code engine already handles dice math, HP, AC, spells, and map movement — NEVER invent fake HP numbers or claim unrolled dice results.',
    'Write vivid, concise fantasy narration (2–4 punchy sentences). Whenever an NPC speaks directly, place their spoken lines inside "npcMessages" with their exact name and optional role title.',
    'ALWAYS include EXACTLY 3 concise, distinct, scene-specific entries in "suggestedActions" that explicitly consider the current party members (names, classes, skills, spells, or conditions).',
    'When resolving a rolled dice check (rollContext / [DICE CHECK RESOLVED]), reward success/Nat 20 with concrete progress and impose real stakes on failure/Nat 1. Never narrate success on a failed roll and never re-ask the exact same check.',
    'Respond STRICTLY with JSON (no markdown fences, no reasoning tags):',
    '{ "narration": string, "npcMessages"?: [{ "speaker": string, "title"?: string, "content": string }], "suggestedActions": [string, string, string], "sceneTitle"?: string, "requestedChecks"?: [{ "skill": SkillKey, "dc": number, "reason": string }], "startCombat"?: { "biome"?: "dungeon|forest|tavern|crypt|ruins|cavern", "title"?: string, "enemies": [{ "name"?: string, "type": "goblin|skeleton|bandit|orc|dire_wolf|cult_fanatic|owlbear|shadow_drake", "count"?: number }] }, "worldSummaryUpdate"?: string, "journalUpdates"?: [{ "action": "create|append|resolve", "category": "quest|npc|location|clue|faction|lore", "title": string, "content": string, "tags"?: string[] }], "lootOrXp"?: { "xp"?: number, "gold"?: number, "items"?: [{ "name": string, "qty"?: number, "notes"?: string }] } }',
  ].join('\n');
}

export function buildPartyAwareSuggestions(
  party: Array<{ name: string; classId?: string; skills?: string[]; spells?: string[] }>,
  scene: string,
  hint: 'combat' | 'npc' | 'clue' | 'danger' | 'general' = 'general',
): string[] {
  const lead = party[0]?.name || 'You';
  const ally = party[1]?.name;
  const leadClass = party[0]?.classId || 'adventurer';
  const allyClass = party[1]?.classId;
  const shortScene = scene.split('—')[0].trim() || scene;

  if (hint === 'combat') {
    return [
      `${lead} charges the nearest foe and presses the attack`,
      ally
        ? `Coordinate with ${ally} (${allyClass || 'ally'}) to flank the enemy`
        : `${lead} takes cover and prepares a defensive counterstrike`,
      `Call out for terms while holding ground inside ${shortScene}`,
    ];
  }
  if (hint === 'npc') {
    return [
      `${lead} presses the speaker for names, motives, and proof`,
      ally
        ? `Signal ${ally} to watch the speaker's hands and exits`
        : `Read the speaker's tone carefully for hidden deceit`,
      `Offer a guarded bargain tied to ${shortScene}`,
    ];
  }
  if (hint === 'clue') {
    return [
      `${lead} follows the newly uncovered lead deeper inside ${shortScene}`,
      ally
        ? `Have ${ally} keep watch while ${lead} inspects the markings`
        : `Use ${leadClass} instincts to test the mechanism safely`,
      `Record the detail and question anyone who knows ${shortScene}`,
    ];
  }
  if (hint === 'danger') {
    return [
      `${lead} backs into cover and readies a weapon against the threat`,
      ally
        ? `Whisper to ${ally} to circle left before they close in`
        : `Create a quick distraction to slip past the danger`,
      `Challenge whatever stalks ${shortScene} to show itself`,
    ];
  }
  return [
    `${lead} scans ${shortScene} for hidden doors, tracks, or traps`,
    ally
      ? `Have ${ally} (${allyClass || 'ally'}) speak up and draw out witnesses`
      : `Step forward and call out calmly into ${shortScene}`,
    `Quietly reposition with ${leadClass} caution before committing`,
  ];
}

function buildLocalFallbackNarration(ctx: DmNarrateContext): DmStructuredResponse {
  const action = ctx.playerAction.toLowerCase();
  const actor = ctx.characterName || ctx.playerName;
  const scene = ctx.campaign.currentScene;
  const partyMeta = ctx.party.map((c) => ({
    name: c.name,
    classId: c.classId,
    skills: c.skillProficiencies,
    spells: c.spells.slice(0, 4).map((s) => s.name),
  }));

  // Direct dice outcome reaction — never ignore rolls and never re-request the same check
  if (ctx.rollContext) {
    const r = ctx.rollContext;
    const rollLabel = r.label || r.notation;
    if (r.outcome === 'critical_success') {
      return {
        narration: `A flawless stroke of fortune! ${r.actor}'s ${rollLabel} (nat 20, total ${r.total}) pierces every shadow in ${scene}. You spot a concealed latch etched with a crimson seal, hear two whispering guards just beyond the arch, and uncover a tucked coin pouch waiting for the taking.`,
        lootOrXp: { xp: 75, gold: 15 },
        journalUpdates: [
          {
            action: 'create',
            category: 'clue',
            title: `Hidden Latch at ${scene}`,
            content: `${r.actor} rolled a Natural 20 on ${rollLabel} (${r.total}), spotting a concealed latch with a crimson seal, two whispering guards beyond the arch, and a stashed pouch.`,
            tags: ['nat20', 'clue', 'secret'],
          },
        ],
        suggestedActions: buildPartyAwareSuggestions(partyMeta, scene, 'clue'),
        provider: 'local-fallback',
        model: 'realmforge-local-dm-v1',
      };
    }
    if (r.outcome === 'success') {
      return {
        narration: `${r.actor}'s ${rollLabel} (${r.total}${r.dc !== undefined ? ` vs DC ${r.dc}` : ''}) pays off cleanly. Through the gloom of ${scene}, you catch the glint of fresh bootprints leading toward a cracked side door — and the faint silhouette of a cloaked watcher watching from the upper gallery.`,
        npcMessages: [
          {
            speaker: 'Vespera Vance',
            title: 'Cloaked Watcher',
            content: '"Sharp eyes for someone still breathing in these halls. Come closer — if you dare hear who sent me."',
          },
        ],
        journalUpdates: [
          {
            action: 'create',
            category: 'clue',
            title: `Watcher's Gallery at ${scene}`,
            content: `${r.actor} succeeded on ${rollLabel} (${r.total}), spotting fresh bootprints toward a side door and a cloaked watcher calling out from above.`,
            tags: ['clue', 'watcher'],
          },
        ],
        suggestedActions: buildPartyAwareSuggestions(partyMeta, scene, 'npc'),
        provider: 'local-fallback',
        model: 'realmforge-local-dm-v1',
      };
    }
    if (r.outcome === 'critical_failure') {
      const canAmbush = !ctx.campaign.combat?.active;
      return {
        narration: `Disaster! ${r.actor}'s ${rollLabel} (nat 1, total ${r.total}) kicks loose a brittle flagstone that cracks through ${scene} like a bell. Hidden watchers spring straight from the shadows with blades drawn — prepare to fight!`,
        ...(canAmbush
          ? {
              startCombat: {
                biome: ctx.campaign.battleMap.biome || 'dungeon',
                title: `Sprung Ambush at ${scene}`,
                enemies: [{ name: 'Shadow Lookout', type: 'goblin', count: 2 }],
              },
            }
          : {}),
        suggestedActions: buildPartyAwareSuggestions(partyMeta, scene, canAmbush ? 'combat' : 'danger'),
        provider: 'local-fallback',
        model: 'realmforge-local-dm-v1',
      };
    }
    if (r.outcome === 'failure') {
      return {
        narration: `${r.actor}'s ${rollLabel} (${r.total}${r.dc !== undefined ? ` vs DC ${r.dc}` : ''}) comes up short. Flickering lantern smoke blurs the edges of ${scene}, and a floorboard groans sharply underfoot. Somewhere ahead, hurried footsteps halt and a muffled voice calls out into the dark.`,
        npcMessages: [
          {
            speaker: 'Unseen Sentinel',
            title: 'Voice in the Dark',
            content: '"Who slips past the threshold without the chime? Show your hands before steel answers!"',
          },
        ],
        suggestedActions: buildPartyAwareSuggestions(partyMeta, scene, 'danger'),
        provider: 'local-fallback',
        model: 'realmforge-local-dm-v1',
      };
    }
    return {
      narration: `${r.actor}'s ${rollLabel} lands at ${r.total}. The echoing clatter settles across ${scene} as watchful eyes shift toward your party, waiting to see what you do next.`,
      suggestedActions: buildPartyAwareSuggestions(partyMeta, scene, 'general'),
      provider: 'local-fallback',
      model: 'realmforge-local-dm-v1',
    };
  }

  if (
    !ctx.campaign.combat?.active &&
    /\b(attack|ambush|fight|strike|draw weapon|charge|kill|slash|shoot|battle|goblin|skeleton|orc|bandit|wolf|owlbear|drake|enemy|enemies)\b/.test(
      action,
    )
  ) {
    let enemyType = 'goblin';
    let enemyTitle = 'Ambush in the Shadows';
    let biome: MapBiome = ctx.campaign.battleMap.biome || 'dungeon';
    if (action.includes('skeleton') || action.includes('crypt') || action.includes('undead')) {
      enemyType = 'skeleton';
      enemyTitle = 'Risen Guardians of the Crypt';
      biome = 'crypt';
    } else if (action.includes('orc')) {
      enemyType = 'orc';
      enemyTitle = 'Ironfang Raiders';
    } else if (action.includes('bandit') || action.includes('tavern')) {
      enemyType = 'bandit';
      enemyTitle = 'Tavern Brawlers';
      biome = 'tavern';
    } else if (action.includes('wolf')) {
      enemyType = 'dire_wolf';
      enemyTitle = 'Pack of the Whispering Weald';
      biome = 'forest';
    } else if (action.includes('owlbear')) {
      enemyType = 'owlbear';
      enemyTitle = 'Territorial Owlbear';
      biome = 'forest';
    } else if (action.includes('drake') || action.includes('dragon')) {
      enemyType = 'shadow_drake';
      enemyTitle = 'Lair of the Shadow Drake';
      biome = 'cavern';
    }

    return {
      narration: `Steel flashes as ${actor} breaks the tense silence in ${scene}. From behind the fractured stone, shadows surge forward with snarling battle cries — Roll initiative!`,
      sceneTitle: enemyTitle,
      startCombat: {
        biome,
        title: enemyTitle,
        enemies: [{ name: enemyType.replace(/_/g, ' '), type: enemyType, count: enemyType === 'owlbear' || enemyType === 'shadow_drake' ? 1 : 2 }],
      },
      worldSummaryUpdate: `${ctx.campaign.worldSummary ? ctx.campaign.worldSummary + ' ' : ''}Skirmish erupted at ${scene} after ${actor} pressed forward.`,
      journalUpdates: [
        {
          action: 'create',
          category: 'location',
          title: enemyTitle,
          content: `Hostile ${enemyType.replace(/_/g, ' ')} forces ambushed the party when ${actor} forced the issue at ${scene}.`,
          tags: [enemyType, biome, 'combat'],
        },
      ],
      suggestedActions: buildPartyAwareSuggestions(partyMeta, enemyTitle, 'combat'),
      provider: 'local-fallback',
      model: 'realmforge-local-dm-v1',
    };
  }

  let skill: SkillKey = 'perception';
  let dc = 12;
  let reason = 'Notice hidden movement or clues';
  let narration = `As ${actor} acts within ${scene}, lanterns sway across weathered reliefs and the air thickens with suspense. Distant echoes answer your step — something watches from just beyond the torchlight. How does the party proceed?`;
  let npcMessages: Array<{ speaker: string; title?: string; content: string }> | undefined;
  let hint: 'combat' | 'npc' | 'clue' | 'danger' | 'general' = 'general';

  if (/\b(search|inspect|examine|clue|trap|door|lock|read|symbol|desk|chest)\b/.test(action)) {
    skill = 'investigation';
    dc = 13;
    reason = 'Uncover hidden mechanisms or secrets';
    narration = `${actor} kneels beside the soot-stained stonework of ${scene}, tracing hairline seams etched into the grain. A faint draft slips through a hairline crack, carrying the metallic tang of old wards.`;
    hint = 'clue';
  } else if (/\b(sneak|hide|stealth|quiet|shadow|creep|tiptoe)\b/.test(action)) {
    skill = 'stealth';
    dc = 14;
    reason = 'Slip unseen past watchful eyes';
    narration = `${actor} folds into the deep oxblood shadows lining ${scene}. Footsteps hush to the rhythm of dripping water while silhouettes pass only paces away.`;
    hint = 'danger';
  } else if (/\b(talk|persuade|convince|bargain|ask|speak|diploma|greet|negotiate)\b/.test(action)) {
    skill = 'persuasion';
    dc = 12;
    reason = 'Sway the wary figure before you';
    narration = `A hooded informant near the pillar pauses as ${actor} speaks, resting two fingers on a tarnished brass signet.`;
    npcMessages = [
      {
        speaker: 'Vespera Vance',
        title: 'Hooded Informant',
        content: '"Bold words for travelers so far from sunlit roads. State your price — or show me proof you can be trusted."',
      },
    ];
    hint = 'npc';
  } else if (/\b(intimidate|threaten|glare|roar|demand)\b/.test(action)) {
    skill = 'intimidation';
    dc = 13;
    reason = 'Force a fearful concession';
    narration = `${actor}'s gaze locks onto the room, drawing every whispered conversation to a dead stop. Chairs creak backward as hesitant hands inch away from dagger hilts.`;
    npcMessages = [
      {
        speaker: 'Alder Garrick',
        title: 'Shaken Watchman',
        content: '"Easy now! Put that iron down — I only follow the seal on the door, same as the rest."',
      },
    ];
    hint = 'npc';
  } else if (/\b(magic|arcane|spell|rune|glow|scroll|sense)\b/.test(action)) {
    skill = 'arcana';
    dc = 13;
    reason = 'Decipher the lingering enchantment';
    narration = `Silver filaments pulse beneath the dust as ${actor} attunes to the room. The runes resonate with a broken oath bound long before the citadel fell.`;
    hint = 'clue';
  } else if (/\b(climb|jump|lift|force|push|break|door|run)\b/.test(action)) {
    skill = 'athletics';
    dc = 13;
    reason = 'Overcome the physical obstacle';
    narration = `${actor} braces against slick stone and rusted iron. Dust cascades from the arch above as the barrier groans under steady strain.`;
    hint = 'general';
  } else if (/\b(loot|treasure|coin|gold|reward|chest|take)\b/.test(action)) {
    return {
      narration: `${actor} pries open the iron-banded coffer tucked behind a loose flagstone. Inside glints tarnished coin and a neatly corked crimson vial still warm to the touch.`,
      lootOrXp: {
        gold: 18,
        xp: 50,
        items: [{ name: 'Potion of Healing', qty: 1, notes: 'Heals 2d4+2 HP' }],
      },
      journalUpdates: [
        {
          action: 'create',
          category: 'clue',
          title: `Hidden Coffer of ${scene}`,
          content: `${actor} recovered 18 gp and a warm crimson Potion of Healing from beneath a loose flagstone.`,
          tags: ['loot', 'coffer', 'potion'],
        },
      ],
      suggestedActions: buildPartyAwareSuggestions(partyMeta, scene, 'clue'),
      provider: 'local-fallback',
      model: 'realmforge-local-dm-v1',
    };
  }

  const journalUpdates =
    skill === 'persuasion'
      ? [
          {
            action: 'create' as const,
            category: 'npc' as const,
            title: 'Vespera Vance',
            content: `Encountered at ${scene}; wears a brass signet and offered guarded terms after ${actor} spoke.`,
            tags: ['npc', 'informant', 'signet'],
          },
        ]
      : skill === 'investigation'
        ? [
            {
              action: 'create' as const,
              category: 'clue' as const,
              title: `Warded Seam at ${scene}`,
              content: `${actor} noticed hairline seams and a metallic draft hinting at an old warded passage.`,
              tags: ['clue', 'ward', 'secret'],
            },
          ]
        : undefined;

  return {
    narration,
    npcMessages,
    requestedChecks: [{ skill, dc, reason, targetCharacterName: actor }],
    journalUpdates,
    suggestedActions: buildPartyAwareSuggestions(partyMeta, scene, hint),
    provider: 'local-fallback',
    model: 'realmforge-local-dm-v1',
  };
}

async function callOpenAiCompatible(
  baseUrl: string,
  apiKey: string,
  model: string,
  messages: Array<{ role: 'system' | 'user'; content: string }>,
  maxTokens = 850,
): Promise<{ text: string; model: string }> {
  const endpoint = `${baseUrl.replace(/\/$/, '')}/chat/completions`;
  const resp = await fetch(endpoint, {
    method: 'POST',
    headers: {
      'Content-Type': 'application/json',
      Authorization: `Bearer ${apiKey}`,
    },
    body: JSON.stringify({ model, messages, max_tokens: maxTokens, temperature: 0.75 }),
    signal: AbortSignal.timeout(25000),
  });
  if (!resp.ok) {
    throw new Error(`OpenAI-compatible endpoint returned ${resp.status}`);
  }
  const data = (await resp.json()) as {
    choices?: Array<{ message?: { content?: string } }>;
  };
  const text = data.choices?.[0]?.message?.content ?? '';
  if (!text.trim()) {
    throw new Error('Empty AI response');
  }
  return { text, model };
}

export async function narrateWithDm(ctx: DmNarrateContext): Promise<DmStructuredResponse> {
  const { relevant, knownTitles } = selectRelevantNotes(
    ctx.notes ?? [],
    ctx.playerAction,
    ctx.recentMessages,
  );

  // 1. Optional per-session BYOK override
  if (ctx.byok?.baseUrl && ctx.byok?.apiKey) {
    try {
      const model = ctx.byok.model || 'qwen/qwen3-30b-a3b';
      const userPrompt = JSON.stringify({
        campaign: ctx.campaign.title,
        setting: ctx.campaign.setting,
        tone: ctx.campaign.tone,
        scene: ctx.campaign.currentScene,
        worldSummary: ctx.campaign.worldSummary,
        party: ctx.party.map((c) => ({
          name: c.name,
          race: c.race,
          class: c.classId,
          level: c.level,
          hp: `${c.hp}/${c.maxHp}`,
          ac: c.armorClass,
          conditions: c.conditions,
        })),
        combatActive: Boolean(ctx.campaign.combat?.active),
        recentLog: ctx.recentMessages.slice(-8).map((m) => `${m.senderName}: ${m.content.slice(0, 220)}`),
        latestAction: `${ctx.characterName || ctx.playerName}: ${ctx.playerAction}`,
      });
      const res = await callOpenAiCompatible(ctx.byok.baseUrl, ctx.byok.apiKey, model, [
        { role: 'system', content: buildSystemPrompt() },
        { role: 'user', content: userPrompt },
      ]);
      return { ...parseDmJson(res.text), provider: 'byok-openai', model: res.model };
    } catch {
      // fall through to configured providers
    }
  }

  // 2. Primary: Cloudflare Worker hosting Qwen on Workers AI
  const workerUrl = process.env.CF_WORKER_URL?.trim();
  const workerSecret = process.env.WORKER_SHARED_SECRET?.trim();
  if (workerUrl && workerSecret) {
    try {
      const resp = await fetch(`${workerUrl.replace(/\/$/, '')}/api/dm/narrate`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          Authorization: `Bearer ${workerSecret}`,
        },
        body: JSON.stringify({
          campaignTitle: ctx.campaign.title,
          setting: ctx.campaign.setting,
          tone: ctx.campaign.tone,
          currentScene: ctx.campaign.currentScene,
          worldSummary: ctx.campaign.worldSummary,
          party: ctx.party.map((c) => ({
            name: c.name,
            race: c.race,
            classId: c.classId,
            level: c.level,
            hp: c.hp,
            maxHp: c.maxHp,
            ac: c.armorClass,
            conditions: c.conditions,
            skills: c.skillProficiencies,
            spells: c.spells.slice(0, 6).map((s) => s.name),
          })),
          combatActive: Boolean(ctx.campaign.combat?.active),
          combatants: ctx.campaign.combat?.combatants.map((c) => ({
            name: c.name,
            kind: c.kind,
            hp: c.hp,
            maxHp: c.maxHp,
            ac: c.ac,
            alive: c.alive,
          })),
          recentMessages: ctx.recentMessages.slice(-10).map((m) => ({
            senderName: m.senderName,
            kind: m.kind,
            content: m.content,
          })),
          relevantNotes: relevant.map((n) => ({
            id: n.id,
            category: n.category,
            title: n.title,
            status: n.status,
            bodyMd: n.bodyMd,
          })),
          knownNoteTitles: knownTitles,
          rollContext: ctx.rollContext,
          playerAction: ctx.playerAction,
          playerName: ctx.playerName,
          characterName: ctx.characterName,
        }),
        signal: AbortSignal.timeout(55000),
      });
      if (resp.ok) {
        const raw = (await resp.json()) as DmStructuredResponse;
        return {
          ...raw,
          npcMessages: sanitizeNpcMessages(raw.npcMessages),
          suggestedActions: sanitizeSuggestedActions(raw.suggestedActions),
        };
      }
      const errBody = await resp.text().catch(() => '');
      console.warn(
        `[DM] Worker narrate failed (${resp.status}): ${errBody.slice(0, 200)}`,
      );
    } catch (err) {
      console.warn(
        '[DM] Worker narrate threw:',
        err instanceof Error ? err.message : String(err),
      );
    }
  }

  // 3. Server-level OpenAI-compatible fallback
  const baseUrl = process.env.OPENAI_BASE_URL?.trim();
  const apiKey = process.env.OPENAI_API_KEY?.trim();
  if (baseUrl && apiKey) {
    try {
      const model = process.env.OPENAI_MODEL?.trim() || 'qwen/qwen3-30b-a3b';
      const userPrompt = `Campaign: ${ctx.campaign.title} (${ctx.campaign.setting}, ${ctx.campaign.tone}). Scene: ${ctx.campaign.currentScene}. Action by ${ctx.characterName || ctx.playerName}: ${ctx.playerAction}`;
      const res = await callOpenAiCompatible(baseUrl, apiKey, model, [
        { role: 'system', content: buildSystemPrompt() },
        { role: 'user', content: userPrompt },
      ]);
      return { ...parseDmJson(res.text), provider: 'openai-compatible', model: res.model };
    } catch {
      // fall through
    }
  }

  // 4. Built-in Local Tabletop DM fallback
  return buildLocalFallbackNarration(ctx);
}

export async function generateFlavorText(params: {
  kind: 'backstory' | 'campaign_hook';
  prompt: string;
  context?: Record<string, string>;
  byok?: ByokConfig;
}): Promise<{ text: string; provider: string }> {
  const system =
    params.kind === 'backstory'
      ? 'Write a vivid 2–3 sentence D&D 5e hero backstory. Plain prose only.'
      : 'Write a moody 2–3 sentence D&D 5e campaign opening hook that drops heroes right into intrigue or danger. Plain prose only.';

  if (params.byok?.baseUrl && params.byok?.apiKey) {
    try {
      const res = await callOpenAiCompatible(
        params.byok.baseUrl,
        params.byok.apiKey,
        params.byok.model || 'qwen/qwen3-30b-a3b',
        [
          { role: 'system', content: system },
          { role: 'user', content: `${params.prompt} ${JSON.stringify(params.context ?? {})}` },
        ],
        220,
      );
      return { text: stripThinkingAndFences(res.text), provider: 'byok-openai' };
    } catch {
      // fall through
    }
  }

  const workerUrl = process.env.CF_WORKER_URL?.trim();
  const workerSecret = process.env.WORKER_SHARED_SECRET?.trim();
  if (workerUrl && workerSecret) {
    try {
      const resp = await fetch(`${workerUrl.replace(/\/$/, '')}/api/dm/generate`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          Authorization: `Bearer ${workerSecret}`,
        },
        body: JSON.stringify({
          kind: params.kind,
          prompt: params.prompt,
          context: params.context,
        }),
        signal: AbortSignal.timeout(20000),
      });
      if (resp.ok) {
        const data = (await resp.json()) as { text: string; provider?: string };
        return { text: data.text, provider: data.provider || 'cloudflare-workers-ai' };
      }
    } catch {
      // fall through
    }
  }

  if (params.kind === 'backstory') {
    const name = params.context?.name || 'This traveler';
    const race = params.context?.race || 'wanderer';
    const cls = params.context?.classId || 'adventurer';
    const bg = params.context?.background || 'wanderer';
    return {
      text: `${name}, a ${race} ${cls} shaped by life as a ${bg}, carries a tarnished compass that only spins true near forgotten ruins. After a vow left half-kept, they chase rumors across candlelit taverns to settle an old debt before darkness claims it first.`,
      provider: 'local-fallback',
    };
  }

  const title = params.context?.title || 'the Shattered Spire';
  return {
    text: `Rain lashes the lantern-lit cobbles as a sealed summons draws every hero toward ${title}. Beneath the ringing watchtower bells, someone has shattered the ward-stone — and the first shadows are already crossing the threshold.`,
    provider: 'local-fallback',
  };
}
