import { Router, type Request, type Response, type NextFunction } from 'express';
import {
  applyDamage,
  applyHealing,
  buildCharacterFromWizard,
  castSpell,
  checkConcentrationRequired,
  createCombatState,
  decrementRoundEffects,
  generateId,
  generateInviteCode,
  generateProceduralBattleMap,
  getEffectiveCombatModifiers,
  getWeaponAttackModifier,
  getWeaponDamageModifier,
  performSavingThrow,
  performSkillCheck,
  resolveAttack,
  rollDice,
  takeLongRest,
  takeShortRest,
  validateImageDataUrl,
  validateTokenMove,
} from '@realmforge/shared';
import type {
  AbilityKey,
  ActiveEffect,
  AmbientEffect,
  Campaign,
  CampaignNote,
  Character,
  CharacterWizardInput,
  CoverTheme,
  DmStructuredResponse,
  FeedMessage,
  JournalCategory,
  MapBiome,
  MapTemplate,
  PlayerSession,
  SkillKey,
} from '@realmforge/shared';
import {
  buildPartyAwareSuggestions,
  generateFlavorText,
  getAiStatus,
  narrateWithDm,
  type ByokConfig,
  type DmRollContext,
} from '../ai/dmClient.js';
import type { StorageAdapter } from '../storage/types.js';
import type { CampaignHub } from '../ws/hub.js';

interface AuthedRequest extends Request {
  player?: PlayerSession;
}

function getByokFromHeaders(req: Request): ByokConfig | undefined {
  const baseUrl = req.header('X-AI-Base-Url')?.trim();
  const apiKey = req.header('X-AI-Api-Key')?.trim();
  const model = req.header('X-AI-Model')?.trim();
  if (!baseUrl || !apiKey) return undefined;
  return { baseUrl, apiKey, model };
}

function asyncHandler(
  fn: (req: AuthedRequest, res: Response) => Promise<void>,
) {
  return (req: AuthedRequest, res: Response, next: NextFunction) => {
    Promise.resolve(fn(req, res)).catch(next);
  };
}

function makeMessage(
  campaignId: string,
  partial: Omit<FeedMessage, 'id' | 'campaignId' | 'createdAt'>,
): FeedMessage {
  return {
    id: generateId('msg'),
    campaignId,
    createdAt: new Date().toISOString(),
    ...partial,
  };
}

export function createApiRouter(storage: StorageAdapter, hub: CampaignHub): Router {
  const router = Router();

  const authMiddleware = (req: AuthedRequest, res: Response, next: NextFunction) => {
    const token = req.header('X-Player-Token')?.trim();
    if (!token) {
      res.status(401).json({ error: 'Missing player session token.' });
      return;
    }
    storage
      .getPlayerByToken(token)
      .then((player) => {
        if (!player) {
          res.status(401).json({ error: 'Invalid or expired player session.' });
          return;
        }
        req.player = player;
        next();
      })
      .catch(next);
  };

  async function loadPartyCharacters(campaign: Campaign): Promise<Character[]> {
    const chars: Character[] = [];
    for (const member of campaign.members) {
      const ch = await storage.getCharacter(member.characterId);
      if (ch) chars.push(ch);
    }
    return chars;
  }

  function syncTokenWithCharacter(campaign: Campaign, ch: Character): void {
    const tok = campaign.battleMap.tokens.find((t) => t.kind === 'player' && t.entityId === ch.id);
    if (tok) {
      tok.hp = ch.hp;
      tok.maxHp = ch.maxHp;
      tok.ac = ch.armorClass;
      tok.alive = ch.hp > 0;
      tok.portraitUrl = ch.portraitUrl;
    }
    const member = campaign.members.find((m) => m.characterId === ch.id);
    if (member) {
      member.portraitUrl = ch.portraitUrl;
    }
    if (campaign.combat) {
      const cmb = campaign.combat.combatants.find((c) => c.kind === 'player' && c.entityId === ch.id);
      if (cmb) {
        cmb.hp = ch.hp;
        cmb.tempHp = ch.tempHp;
        cmb.conditions = [...ch.conditions];
        cmb.alive = ch.hp > 0;
      }
    }
  }

  // Health (public)
  router.get('/health', (_req, res) => {
    res.json({
      ok: true,
      service: 'realmforge-server',
      storage: storage.kind,
      ai: getAiStatus(),
      timestamp: new Date().toISOString(),
    });
  });

  // Player session create / resume (public)
  router.post(
    '/session',
    asyncHandler(async (req, res) => {
      const existingToken = String(req.body?.token || req.header('X-Player-Token') || '').trim();
      if (existingToken) {
        const existing = await storage.getPlayerByToken(existingToken);
        if (existing) {
          res.json(existing);
          return;
        }
      }
      const name = String(req.body?.name || '').trim().slice(0, 36);
      if (!name) {
        res.status(400).json({ error: 'Display name is required.' });
        return;
      }
      const player: PlayerSession = {
        id: generateId('plr'),
        name,
        token: generateId('tkn') + generateId('k').slice(2),
        createdAt: new Date().toISOString(),
      };
      await storage.createPlayer(player);
      res.status(201).json(player);
    }),
  );

  // Authenticated routes
  router.use(authMiddleware);

  // --- Characters ---
  router.get(
    '/characters',
    asyncHandler(async (req, res) => {
      const list = await storage.listCharacters(req.player!.id);
      res.json(list);
    }),
  );

  router.post(
    '/characters',
    asyncHandler(async (req, res) => {
      const body = req.body as Partial<CharacterWizardInput>;
      if (!body.name || !body.race || !body.classId || !body.background || !body.baseAbilities) {
        res.status(400).json({ error: 'Missing required character creation fields.' });
        return;
      }
      const ch = buildCharacterFromWizard({
        ownerId: req.player!.id,
        name: body.name,
        race: body.race,
        classId: body.classId,
        background: body.background,
        alignment: body.alignment || 'Neutral Good',
        baseAbilities: body.baseAbilities,
        skillProficiencies: Array.isArray(body.skillProficiencies) ? body.skillProficiencies : [],
        backstory: body.backstory || '',
        portraitColor: body.portraitColor,
        portraitUrl: validateImageDataUrl(body.portraitUrl),
        rulesEra: body.rulesEra === '2024' ? '2024' : '2014',
        subclass: typeof body.subclass === 'string' ? body.subclass.slice(0, 60) : undefined,
        originFeat: body.originFeat,
        backgroundAbilityBonuses: body.backgroundAbilityBonuses,
        selectedSpellIds: Array.isArray(body.selectedSpellIds) ? body.selectedSpellIds : undefined,
        equipmentPack: body.equipmentPack,
        useOptionalSkills: Boolean(body.useOptionalSkills),
      });
      await storage.saveCharacter(ch);
      res.status(201).json(ch);
    }),
  );

  router.post(
    '/characters/generate-backstory',
    asyncHandler(async (req, res) => {
      const { name, race, classId, background, tone } = req.body ?? {};
      const out = await generateFlavorText({
        kind: 'backstory',
        prompt: 'Create a memorable D&D 5e hero backstory.',
        context: {
          name: String(name || 'Traveler'),
          race: String(race || 'human'),
          classId: String(classId || 'fighter'),
          background: String(background || 'folk_hero'),
          tone: String(tone || 'Dark heroic fantasy'),
        },
        byok: getByokFromHeaders(req),
      });
      res.json(out);
    }),
  );

  router.patch(
    '/characters/:id',
    asyncHandler(async (req, res) => {
      const ch = await storage.getCharacter(req.params.id);
      if (!ch || ch.ownerId !== req.player!.id) {
        res.status(404).json({ error: 'Character not found.' });
        return;
      }
      const b = req.body ?? {};
      const nextPortraitUrl =
        b.portraitUrl === null
          ? undefined
          : typeof b.portraitUrl === 'string'
            ? validateImageDataUrl(b.portraitUrl) ?? ch.portraitUrl
            : ch.portraitUrl;

      const nextResource =
        b.classResource && ch.classResource && typeof b.classResource.current === 'number'
          ? {
              ...ch.classResource,
              current: Math.max(0, Math.min(ch.classResource.max, Math.round(b.classResource.current))),
            }
          : ch.classResource;

      const updated: Character = {
        ...ch,
        hp: typeof b.hp === 'number' ? Math.max(0, Math.min(ch.maxHp, Math.round(b.hp))) : ch.hp,
        tempHp: typeof b.tempHp === 'number' ? Math.max(0, Math.round(b.tempHp)) : ch.tempHp,
        gold: typeof b.gold === 'number' ? Math.max(0, Math.round(b.gold)) : ch.gold,
        xp: typeof b.xp === 'number' ? Math.max(0, Math.round(b.xp)) : ch.xp,
        portraitUrl: nextPortraitUrl,
        subclass: typeof b.subclass === 'string' ? b.subclass.slice(0, 60) : ch.subclass,
        classResource: nextResource,
        hotbar: Array.isArray(b.hotbar) ? b.hotbar.slice(0, 9) : ch.hotbar,
        weapons: Array.isArray(b.weapons) ? b.weapons : ch.weapons,
        spells: Array.isArray(b.spells) ? b.spells : ch.spells,
        customFeatures: Array.isArray(b.customFeatures) ? b.customFeatures : ch.customFeatures,
        flatBonuses: b.flatBonuses && typeof b.flatBonuses === 'object' ? b.flatBonuses : ch.flatBonuses,
        activeEffects: Array.isArray(b.activeEffects) ? b.activeEffects : ch.activeEffects,
        armorClass: typeof b.armorClass === 'number' ? Math.max(1, Math.round(b.armorClass)) : ch.armorClass,
        maxHp: typeof b.maxHp === 'number' ? Math.max(1, Math.round(b.maxHp)) : ch.maxHp,
        speed: typeof b.speed === 'number' ? Math.max(0, Math.round(b.speed)) : ch.speed,
        conditions: Array.isArray(b.conditions)
          ? b.conditions.filter((c: unknown): c is string => typeof c === 'string')
          : ch.conditions,
        inventory: Array.isArray(b.inventory) ? b.inventory : ch.inventory,
        backstory: typeof b.backstory === 'string' ? b.backstory.slice(0, 1200) : ch.backstory,
        updatedAt: new Date().toISOString(),
      };
      await storage.saveCharacter(updated);

      if (typeof b.campaignId === 'string') {
        const campaign = await storage.getCampaign(b.campaignId);
        if (campaign) {
          syncTokenWithCharacter(campaign, updated);
          campaign.updatedAt = new Date().toISOString();
          await storage.saveCampaign(campaign);
          hub.broadcast(campaign.id, 'campaign:state', campaign);
        }
      }
      res.json(updated);
    }),
  );

  router.delete(
    '/characters/:id',
    asyncHandler(async (req, res) => {
      const ch = await storage.getCharacter(req.params.id);
      if (!ch || ch.ownerId !== req.player!.id) {
        res.status(404).json({ error: 'Character not found.' });
        return;
      }
      await storage.deleteCharacter(ch.id);
      res.json({ ok: true });
    }),
  );

  router.post(
    '/characters/:id/rest',
    asyncHandler(async (req, res) => {
      const ch = await storage.getCharacter(req.params.id);
      if (!ch || ch.ownerId !== req.player!.id) {
        res.status(404).json({ error: 'Character not found.' });
        return;
      }
      const restType = req.body?.type === 'long' ? 'long' : 'short';
      const campaignId = typeof req.body?.campaignId === 'string' ? req.body.campaignId : undefined;

      let updated: Character;
      let summary = '';
      const campRulesEra = campaignId ? (await storage.getCampaign(campaignId))?.rulesEra : undefined;
      if (restType === 'long') {
        updated = takeLongRest(ch, campRulesEra);
        summary = `${ch.name} takes a Long Rest${campRulesEra === '2024' ? ' (2024 rules)' : ''} — HP, spell slots, and resolve are fully restored.`;
      } else {
        const spend = Number(req.body?.hitDice ?? 1);
        const result = takeShortRest(ch, spend);
        updated = result.character;
        summary = `${ch.name} takes a Short Rest and recovers ${result.healed} HP (${result.rolls.map((r) => r.total).join(', ') || 'no hit dice left'}).`;
      }

      await storage.saveCharacter(updated);

      if (campaignId) {
        const campaign = await storage.getCampaign(campaignId);
        if (campaign) {
          syncTokenWithCharacter(campaign, updated);
          campaign.updatedAt = new Date().toISOString();
          await storage.saveCampaign(campaign);
          const msg = makeMessage(campaign.id, {
            kind: 'system',
            senderName: 'Rules Engine',
            senderRole: 'system',
            characterId: ch.id,
            content: summary,
          });
          await storage.addFeedMessage(msg);
          hub.broadcast(campaign.id, 'feed:message', msg);
          hub.broadcast(campaign.id, 'campaign:state', campaign);
        }
      }

      res.json({ character: updated, summary });
    }),
  );

  router.post(
    '/characters/:id/cast',
    asyncHandler(async (req, res) => {
      const ch = await storage.getCharacter(req.params.id);
      if (!ch || ch.ownerId !== req.player!.id) {
        res.status(404).json({ error: 'Character not found.' });
        return;
      }
      const spellId = String(req.body?.spellId || '');
      const campaignId = typeof req.body?.campaignId === 'string' ? req.body.campaignId : undefined;
      const targetId = typeof req.body?.targetId === 'string' ? req.body.targetId : undefined;

      const cast = castSpell(ch, spellId);
      if (!cast.ok) {
        res.status(400).json({ error: cast.error });
        return;
      }
      await storage.saveCharacter(cast.character);

      let extra = '';
      if (campaignId) {
        const campaign = await storage.getCampaign(campaignId);
        if (campaign) {
          const spell = ch.spells.find((s) => s.id === spellId);
          if (spell?.damageDice && cast.effectRoll && targetId && campaign.combat?.active) {
            const target = campaign.combat.combatants.find((c) => c.id === targetId && c.alive);
            if (target) {
              const after = applyDamage(target, cast.effectRoll.total);
              Object.assign(target, after, { alive: after.hp > 0 });
              const tok = campaign.battleMap.tokens.find((t) => t.entityId === target.id);
              if (tok) {
                tok.hp = target.hp;
                tok.alive = target.alive;
              }
              extra = ` Deals ${cast.effectRoll.total} ${spell.damageType || 'magical'} damage to ${target.name} (${target.hp}/${target.maxHp} HP).`;
            }
          } else if (spell?.healDice && cast.effectRoll) {
            const healed = applyHealing(cast.character, cast.effectRoll.total);
            await storage.saveCharacter(healed);
            cast.character = healed;
            syncTokenWithCharacter(campaign, healed);
            extra = ` Restores ${cast.effectRoll.total} HP (${healed.hp}/${healed.maxHp}).`;
          }

          campaign.updatedAt = new Date().toISOString();
          await storage.saveCampaign(campaign);

          const msg = makeMessage(campaign.id, {
            kind: 'combat',
            senderName: ch.name,
            senderRole: 'player',
            characterId: ch.id,
            content: `${ch.name} casts ${cast.spellName}!${extra}`,
            roll: cast.effectRoll,
          });
          await storage.addFeedMessage(msg);
          hub.broadcast(campaign.id, 'feed:message', msg);
          hub.broadcast(campaign.id, 'campaign:state', campaign);
        }
      }

      res.json({ character: cast.character, effectRoll: cast.effectRoll, summary: extra.trim() });
    }),
  );

  // --- Campaigns ---
  router.get(
    '/campaigns',
    asyncHandler(async (req, res) => {
      const list = await storage.listCampaigns(req.player!.id);
      res.json(list);
    }),
  );

  router.post(
    '/campaigns/generate-hook',
    asyncHandler(async (req, res) => {
      const { title, setting, tone } = req.body ?? {};
      const out = await generateFlavorText({
        kind: 'campaign_hook',
        prompt: 'Write an atmospheric D&D 5e opening hook.',
        context: {
          title: String(title || 'Untitled Chronicle'),
          setting: String(setting || 'Dark medieval frontier'),
          tone: String(tone || 'Atmospheric dark fantasy'),
        },
        byok: getByokFromHeaders(req),
      });
      res.json(out);
    }),
  );

  router.post(
    '/campaigns',
    asyncHandler(async (req, res) => {
      const b = req.body ?? {};
      const title = String(b.title || '').trim().slice(0, 64);
      const characterId = String(b.characterId || '');
      if (!title || !characterId) {
        res.status(400).json({ error: 'Campaign title and starting hero are required.' });
        return;
      }
      const ch = await storage.getCharacter(characterId);
      if (!ch || ch.ownerId !== req.player!.id) {
        res.status(404).json({ error: 'Selected hero not found.' });
        return;
      }

      const biome: MapBiome = (['dungeon', 'forest', 'tavern', 'crypt', 'ruins', 'cavern'].includes(b.biome)
        ? b.biome
        : 'tavern') as MapBiome;
      const coverTheme: CoverTheme = (['dungeon', 'forest', 'citadel', 'marsh', 'volcano'].includes(b.coverTheme)
        ? b.coverTheme
        : 'dungeon') as CoverTheme;
      const now = new Date().toISOString();
      const openingHook =
        String(b.openingHook || '').trim() ||
        `Rain rattles the stained glass as ${ch.name} arrives at the lantern-lit threshold of ${title}. Something old stirs beneath the stones — what do you do first?`;

      const battleMap = generateProceduralBattleMap(biome, `${title} — Opening Scene`, [ch], []);

      const campaign: Campaign = {
        id: generateId('cmp'),
        title,
        inviteCode: generateInviteCode(),
        ownerId: req.player!.id,
        setting: String(b.setting || 'The Ashen Marches').slice(0, 120),
        tone: String(b.tone || 'Dark heroic fantasy').slice(0, 80),
        coverTheme,
        coverImageUrl: validateImageDataUrl(b.coverImageUrl),
        rulesEra: b.rulesEra === '2024' ? '2024' : '2014',
        turnMode: b.turnMode === 'async' ? 'async' : 'live',
        status: 'active',
        currentScene: `${title} — Opening Scene`,
        worldSummary: openingHook.slice(0, 300),
        members: [
          {
            playerId: req.player!.id,
            playerName: req.player!.name,
            characterId: ch.id,
            characterName: ch.name,
            classId: ch.classId,
            race: ch.race,
            level: ch.level,
            portraitColor: ch.portraitColor,
            portraitUrl: ch.portraitUrl,
            joinedAt: now,
          },
        ],
        combat: null,
        battleMap,
        createdAt: now,
        updatedAt: now,
      };

      await storage.saveCampaign(campaign);

      // Seed opening Main Story quest note so the automatic journal is immediately alive
      const openingQuest: CampaignNote = {
        id: generateId('note'),
        campaignId: campaign.id,
        category: 'quest',
        questTier: 'main',
        title: title,
        bodyMd: openingHook,
        objectives: [
          { id: generateId('obj'), text: 'Investigate the opening scene and gather clues', status: 'active' },
          { id: generateId('obj'), text: 'Uncover who threatens the realm', status: 'locked' },
        ],
        status: 'active',
        tags: ['main-quest', biome, coverTheme],
        pinned: true,
        tracked: true,
        visibility: 'party',
        autoUpdated: true,
        updatedAt: now,
      };
      await storage.saveNote(openingQuest);

      const introSuggestions = buildPartyAwareSuggestions(
        [{ name: ch.name, classId: ch.classId, skills: ch.skillProficiencies }],
        title,
        biome === 'tavern' ? 'npc' : 'general',
      );
      const introMsg = makeMessage(campaign.id, {
        kind: 'dm',
        senderName: 'RealmForge DM',
        senderRole: 'dm',
        content: openingHook,
        requestedChecks: [
          { skill: 'perception', dc: 12, reason: 'Scan the room for quiet threats or watching eyes' },
        ],
        suggestedActions: introSuggestions,
      });
      await storage.addFeedMessage(introMsg);

      res.status(201).json(campaign);
    }),
  );

  router.post(
    '/campaigns/join',
    asyncHandler(async (req, res) => {
      const code = String(req.body?.inviteCode || '').trim().toUpperCase();
      const characterId = String(req.body?.characterId || '');
      if (!code || !characterId) {
        res.status(400).json({ error: 'Invite code and hero selection are required.' });
        return;
      }
      const campaign = await storage.getCampaignByInviteCode(code);
      if (!campaign) {
        res.status(404).json({ error: 'No campaign found for that invite code.' });
        return;
      }
      const ch = await storage.getCharacter(characterId);
      if (!ch || ch.ownerId !== req.player!.id) {
        res.status(404).json({ error: 'Selected hero not found.' });
        return;
      }

      const existingIdx = campaign.members.findIndex((m) => m.playerId === req.player!.id);
      const member = {
        playerId: req.player!.id,
        playerName: req.player!.name,
        characterId: ch.id,
        characterName: ch.name,
        classId: ch.classId,
        race: ch.race,
        level: ch.level,
        portraitColor: ch.portraitColor,
        portraitUrl: ch.portraitUrl,
        joinedAt: new Date().toISOString(),
      };
      if (existingIdx >= 0) {
        campaign.members[existingIdx] = member;
      } else {
        campaign.members.push(member);
      }

      // Place token on map if not already present
      const hasToken = campaign.battleMap.tokens.some(
        (t) => t.kind === 'player' && t.entityId === ch.id,
      );
      if (!hasToken) {
        const occupied = new Set(campaign.battleMap.tokens.map((t) => `${t.x},${t.y}`));
        let sx = 2;
        let sy = 5;
        for (let y = 2; y < campaign.battleMap.height - 2; y++) {
          for (let x = 1; x < 6; x++) {
            const tile = campaign.battleMap.tiles.find((t) => t.x === x && t.y === y);
            if ((!tile || (tile.type !== 'wall' && tile.type !== 'pillar')) && !occupied.has(`${x},${y}`)) {
              sx = x;
              sy = y;
              break;
            }
          }
        }
        campaign.battleMap.tokens.push({
          id: `tok_${ch.id}`,
          entityId: ch.id,
          name: ch.name,
          kind: 'player',
          x: sx,
          y: sy,
          color: ch.portraitColor,
          label: ch.name.slice(0, 2).toUpperCase(),
          portraitUrl: ch.portraitUrl,
          hp: ch.hp,
          maxHp: ch.maxHp,
          ac: ch.armorClass,
          speed: ch.speed,
          alive: ch.hp > 0,
          movedFeetThisTurn: 0,
        });
      }

      campaign.updatedAt = new Date().toISOString();
      await storage.saveCampaign(campaign);

      const joinMsg = makeMessage(campaign.id, {
        kind: 'system',
        senderName: 'Table',
        senderRole: 'system',
        characterId: ch.id,
        content: `${ch.name} (${req.player!.name}) joins the party!`,
      });
      await storage.addFeedMessage(joinMsg);
      hub.broadcast(campaign.id, 'feed:message', joinMsg);
      hub.broadcast(campaign.id, 'campaign:state', campaign);

      res.json(campaign);
    }),
  );

  router.get(
    '/campaigns/:id',
    asyncHandler(async (req, res) => {
      const campaign = await storage.getCampaign(req.params.id);
      if (!campaign) {
        res.status(404).json({ error: 'Campaign not found.' });
        return;
      }
      const isMember =
        campaign.ownerId === req.player!.id ||
        campaign.members.some((m) => m.playerId === req.player!.id);
      if (!isMember) {
        res.status(403).json({ error: 'Join this campaign using its invite code first.' });
        return;
      }
      const [messages, partyCharacters, notes] = await Promise.all([
        storage.listFeedMessages(campaign.id, 150),
        loadPartyCharacters(campaign),
        storage.listNotes(campaign.id),
      ]);
      res.json({
        campaign,
        messages,
        partyCharacters,
        notes,
        presence: hub.getPresence(campaign.id),
      });
    }),
  );

  router.patch(
    '/campaigns/:id',
    asyncHandler(async (req, res) => {
      const campaign = await storage.getCampaign(req.params.id);
      if (!campaign) {
        res.status(404).json({ error: 'Campaign not found.' });
        return;
      }
      const b = req.body ?? {};
      if (b.turnMode === 'live' || b.turnMode === 'async') campaign.turnMode = b.turnMode;
      if (b.rulesEra === '2014' || b.rulesEra === '2024') campaign.rulesEra = b.rulesEra;
      if (typeof b.currentScene === 'string') campaign.currentScene = b.currentScene.slice(0, 80);
      if (b.status === 'active' || b.status === 'paused' || b.status === 'completed') {
        campaign.status = b.status;
      }
      campaign.updatedAt = new Date().toISOString();
      await storage.saveCampaign(campaign);
      hub.broadcast(campaign.id, 'campaign:state', campaign);
      res.json(campaign);
    }),
  );

  router.delete(
    '/campaigns/:id',
    asyncHandler(async (req, res) => {
      const campaign = await storage.getCampaign(req.params.id);
      if (!campaign) {
        res.status(404).json({ error: 'Campaign not found.' });
        return;
      }
      if (campaign.ownerId !== req.player!.id) {
        res.status(403).json({ error: 'Only the campaign owner can delete this campaign.' });
        return;
      }
      await storage.deleteCampaign(campaign.id);
      hub.broadcast(campaign.id, 'campaign:deleted', { campaignId: campaign.id });
      res.json({ ok: true, id: campaign.id });
    }),
  );

  async function applyDmTurn(params: {
    campaign: Campaign;
    party: Character[];
    memberCharacterId?: string;
    dmResp: DmStructuredResponse;
    suggestionHint?: 'combat' | 'npc' | 'clue' | 'danger' | 'general';
  }): Promise<{ dmMessage: FeedMessage; npcMessages: FeedMessage[]; campaign: Campaign }> {
    const { campaign, party, memberCharacterId, dmResp } = params;

    if (dmResp.sceneTitle) {
      campaign.currentScene = dmResp.sceneTitle.slice(0, 80);
      campaign.battleMap.title = campaign.currentScene;
    }
    if (dmResp.worldSummaryUpdate) {
      campaign.worldSummary = dmResp.worldSummaryUpdate.slice(0, 1500);
    }

    // Apply loot or XP deterministically
    if (dmResp.lootOrXp && memberCharacterId) {
      const ch = await storage.getCharacter(memberCharacterId);
      if (ch) {
        if (dmResp.lootOrXp.xp && dmResp.lootOrXp.xp > 0) ch.xp += Math.round(dmResp.lootOrXp.xp);
        if (dmResp.lootOrXp.gold && dmResp.lootOrXp.gold > 0) ch.gold += Math.round(dmResp.lootOrXp.gold);
        if (Array.isArray(dmResp.lootOrXp.items)) {
          for (const item of dmResp.lootOrXp.items) {
            ch.inventory.push({
              id: generateId('itm'),
              name: String(item.name).slice(0, 60),
              qty: Math.max(1, Number(item.qty || 1)),
              weight: 1,
              notes: item.notes ? String(item.notes).slice(0, 100) : undefined,
            });
          }
        }
        ch.updatedAt = new Date().toISOString();
        await storage.saveCharacter(ch);
      }
    }

    // Apply encounter trigger deterministically
    if (dmResp.startCombat && !campaign.combat?.active && dmResp.startCombat.enemies?.length) {
      const combat = createCombatState(party, dmResp.startCombat.enemies);
      campaign.combat = combat;
      const biome: MapBiome = dmResp.startCombat.biome || campaign.battleMap.biome || 'dungeon';
      campaign.battleMap = generateProceduralBattleMap(
        biome,
        dmResp.startCombat.title || campaign.currentScene,
        party,
        combat.combatants.filter((c) => c.kind === 'enemy'),
      );
    }

    campaign.updatedAt = new Date().toISOString();
    await storage.saveCampaign(campaign);

    const npcList = Array.isArray(dmResp.npcMessages)
      ? dmResp.npcMessages
          .filter((n) => n && typeof n.speaker === 'string' && n.speaker.trim() && typeof n.content === 'string' && n.content.trim())
          .slice(0, 3)
      : [];

    const fallbackHint: 'combat' | 'npc' | 'clue' | 'danger' | 'general' =
      params.suggestionHint ??
      (campaign.combat?.active ? 'combat' : npcList.length > 0 ? 'npc' : 'general');

    const rawSuggestions = Array.isArray(dmResp.suggestedActions)
      ? dmResp.suggestedActions
          .map((s) => (typeof s === 'string' ? s.trim().slice(0, 120) : ''))
          .filter(Boolean)
          .slice(0, 3)
      : [];

    const fallbackSuggestions = buildPartyAwareSuggestions(
      party.map((c) => ({
        name: c.name,
        classId: c.classId,
        skills: c.skillProficiencies,
        spells: c.spells.slice(0, 4).map((s) => s.name),
      })),
      campaign.currentScene,
      fallbackHint,
    );

    const suggestedActions =
      rawSuggestions.length === 3
        ? rawSuggestions
        : [...rawSuggestions, ...fallbackSuggestions.filter((f) => !rawSuggestions.includes(f))].slice(0, 3);

    const hasNpcTail = npcList.length > 0;
    const dmMsg = makeMessage(campaign.id, {
      kind: 'dm',
      senderName: 'RealmForge DM',
      senderRole: 'dm',
      content: dmResp.narration,
      ...(!hasNpcTail
        ? {
            requestedChecks: dmResp.requestedChecks,
            suggestedActions,
          }
        : {}),
      metadata: {
        provider: dmResp.provider,
        model: dmResp.model,
        lootOrXp: dmResp.lootOrXp,
      },
    });
    await storage.addFeedMessage(dmMsg);
    hub.broadcast(campaign.id, 'feed:message', dmMsg);

    const npcMsgs: FeedMessage[] = [];
    for (let i = 0; i < npcList.length; i++) {
      const npc = npcList[i];
      const isLast = i === npcList.length - 1;
      const npcMsg = makeMessage(campaign.id, {
        kind: 'dm',
        senderName: npc.speaker.trim().slice(0, 48),
        senderRole: 'npc',
        speakerTitle: npc.title?.trim().slice(0, 40) || undefined,
        content: npc.content.trim().slice(0, 800),
        ...(isLast
          ? {
              requestedChecks: dmResp.requestedChecks,
              suggestedActions,
            }
          : {}),
        metadata: {
          provider: dmResp.provider,
          model: dmResp.model,
        },
      });
      await storage.addFeedMessage(npcMsg);
      hub.broadcast(campaign.id, 'feed:message', npcMsg);
      npcMsgs.push(npcMsg);
    }

    // Two-way automatic Journal upsert with case-insensitive title deduplication
    const touchedTitles: string[] = [];
    if (Array.isArray(dmResp.journalUpdates) && dmResp.journalUpdates.length > 0) {
      const allNotes = await storage.listNotes(campaign.id);
      const nowIso = new Date().toISOString();
      for (const upd of dmResp.journalUpdates.slice(0, 4)) {
        const cleanTitle = String(upd.title || '').trim().slice(0, 80);
        const cleanContent = String(upd.content || '').trim().slice(0, 1200);
        if (!cleanTitle || !cleanContent) continue;

        const existing = allNotes.find(
          (n) => n.title.toLowerCase() === cleanTitle.toLowerCase(),
        );
        if (existing) {
          if (!existing.bodyMd.includes(cleanContent)) {
            existing.bodyMd = `${existing.bodyMd}\n\n- ${cleanContent}`.slice(0, 4000);
          }
          existing.status = upd.action === 'resolve' ? 'resolved' : 'updated';
          existing.tags = Array.from(new Set([...(existing.tags ?? []), ...(upd.tags ?? [])])).slice(0, 12);
          existing.autoUpdated = true;
          existing.sourceMessageId = dmMsg.id;
          existing.updatedAt = nowIso;
          await storage.saveNote(existing);
          touchedTitles.push(existing.title);
        } else {
          const newNote: CampaignNote = {
            id: generateId('note'),
            campaignId: campaign.id,
            category: (['quest', 'npc', 'location', 'clue', 'faction', 'lore'].includes(upd.category)
              ? upd.category
              : 'lore') as JournalCategory,
            questTier: upd.category === 'quest' ? 'secondary' : undefined,
            title: cleanTitle,
            bodyMd: cleanContent,
            status: upd.action === 'resolve' ? 'resolved' : 'active',
            tags: Array.isArray(upd.tags) ? upd.tags.slice(0, 10) : [],
            pinned: false,
            visibility: 'party',
            autoUpdated: true,
            sourceMessageId: dmMsg.id,
            updatedAt: nowIso,
          };
          await storage.saveNote(newNote);
          allNotes.push(newNote);
          touchedTitles.push(newNote.title);
        }
      }
      if (touchedTitles.length > 0) {
        const updatedList = await storage.listNotes(campaign.id);
        hub.broadcast(campaign.id, 'journal:updated', updatedList);
        const toastMsg = makeMessage(campaign.id, {
          kind: 'system',
          senderName: 'Journal',
          senderRole: 'system',
          content: `Journal Updated: ${touchedTitles.join(', ')}`,
          metadata: { toast: true, kind: 'journal' },
        });
        await storage.addFeedMessage(toastMsg);
        hub.broadcast(campaign.id, 'feed:message', toastMsg);
      }
    }

    hub.broadcast(campaign.id, 'campaign:state', campaign);
    return { dmMessage: dmMsg, npcMessages: npcMsgs, campaign };
  }

  // --- Player Action -> Rules + AI DM ---
  router.post(
    '/campaigns/:id/action',
    asyncHandler(async (req, res) => {
      const campaign = await storage.getCampaign(req.params.id);
      if (!campaign) {
        res.status(404).json({ error: 'Campaign not found.' });
        return;
      }
      const text = String(req.body?.text || '').trim().slice(0, 1200);
      const imageUrl = validateImageDataUrl(req.body?.imageUrl);
      if (!text && !imageUrl) {
        res.status(400).json({ error: 'Action text or image attachment is required.' });
        return;
      }

      // Optional manual DM / NPC speaker mode for campaign owner
      const speakAs = req.body?.speakAs as { name?: string; title?: string; role?: 'npc' | 'dm' } | undefined;
      if (speakAs && typeof speakAs.name === 'string' && speakAs.name.trim()) {
        if (campaign.ownerId !== req.player!.id) {
          res.status(403).json({ error: 'Only the campaign owner can speak as an NPC or DM.' });
          return;
        }
        const speakerRole = speakAs.role === 'dm' ? 'dm' : 'npc';
        const npcMsg = makeMessage(campaign.id, {
          kind: 'dm',
          senderName: speakAs.name.trim().slice(0, 48),
          senderRole: speakerRole,
          speakerTitle: speakAs.title?.trim().slice(0, 40) || undefined,
          content: text || '(shared an image)',
          imageUrl,
          metadata: { manualSpeaker: true },
        });
        await storage.addFeedMessage(npcMsg);
        hub.broadcast(campaign.id, 'feed:message', npcMsg);
        res.json({ playerMessage: npcMsg, campaign });
        return;
      }

      const member = campaign.members.find((m) => m.playerId === req.player!.id);
      const actorName = member?.characterName || req.player!.name;

      const playerMsg = makeMessage(campaign.id, {
        kind: 'player',
        senderName: actorName,
        senderRole: 'player',
        characterId: member?.characterId,
        content: text || '(shared an image)',
        imageUrl,
      });
      await storage.addFeedMessage(playerMsg);
      hub.broadcast(campaign.id, 'feed:message', playerMsg);

      const skipDm = Boolean(req.body?.chatOnly) || (!text && Boolean(imageUrl));
      if (skipDm) {
        res.json({ playerMessage: playerMsg, campaign });
        return;
      }

      hub.broadcast(campaign.id, 'dm:typing', { active: true });
      try {
        const [party, recentMessages, existingNotes] = await Promise.all([
          loadPartyCharacters(campaign),
          storage.listFeedMessages(campaign.id, 14),
          storage.listNotes(campaign.id),
        ]);

        const dmResp = await narrateWithDm({
          campaign,
          party,
          recentMessages,
          notes: existingNotes,
          playerAction: text,
          playerName: req.player!.name,
          characterName: member?.characterName,
          byok: getByokFromHeaders(req),
        });

        const turn = await applyDmTurn({
          campaign,
          party,
          memberCharacterId: member?.characterId,
          dmResp,
        });

        res.json({
          playerMessage: playerMsg,
          dmMessage: turn.dmMessage,
          npcMessages: turn.npcMessages,
          campaign: turn.campaign,
        });
      } finally {
        hub.broadcast(campaign.id, 'dm:typing', { active: false });
      }
    }),
  );

  // --- Deterministic Dice / Checks + Immediate DM Consequence ---
  router.post(
    '/campaigns/:id/roll',
    asyncHandler(async (req, res) => {
      const campaign = await storage.getCampaign(req.params.id);
      if (!campaign) {
        res.status(404).json({ error: 'Campaign not found.' });
        return;
      }
      const member = campaign.members.find((m) => m.playerId === req.player!.id);
      const ch = member ? await storage.getCharacter(member.characterId) : null;
      const actorName = member?.characterName || req.player!.name;
      const b = req.body ?? {};
      const advantage = Boolean(b.advantage);
      const disadvantage = Boolean(b.disadvantage);
      const dc = typeof b.dc === 'number' ? b.dc : undefined;
      const sourceMessageId = typeof b.sourceMessageId === 'string' ? b.sourceMessageId : undefined;
      const checkIndex = typeof b.checkIndex === 'number' ? b.checkIndex : undefined;
      const reason = typeof b.reason === 'string' ? b.reason.slice(0, 160) : undefined;
      const triggerDm = b.triggerDm !== false;

      let roll;
      let content = '';
      let success: boolean | undefined;

      if (b.skill && ch) {
        const resCheck = performSkillCheck(ch, b.skill as SkillKey, { advantage, disadvantage, dc });
        roll = resCheck.roll;
        success = resCheck.success;
        const outcomeStr =
          resCheck.success === undefined ? '' : resCheck.success ? ' — SUCCESS!' : ' — Failed';
        content = `${ch.name} rolled ${roll.label}: ${roll.total}${outcomeStr}`;
      } else if (b.ability && ch) {
        const resSave = performSavingThrow(ch, b.ability as AbilityKey, {
          advantage,
          disadvantage,
          dc,
        });
        roll = resSave.roll;
        success = resSave.success;
        const outcomeStr =
          resSave.success === undefined ? '' : resSave.success ? ' — SAVED!' : ' — Failed';
        content = `${ch.name} rolled ${roll.label}: ${roll.total}${outcomeStr}`;
      } else {
        const notation = String(b.notation || '1d20');
        roll = rollDice(notation, {
          advantage,
          disadvantage,
          label: typeof b.label === 'string' ? b.label.slice(0, 60) : `${notation} Roll`,
        });
        if (dc !== undefined) {
          success = roll.isCrit || (!roll.isFumble && roll.total >= dc);
          const outcomeStr = success ? ' — SUCCESS!' : ' — Failed';
          content = `${actorName} rolled ${roll.label}: ${roll.total} (DC ${dc})${outcomeStr}`;
        } else {
          content = `${actorName} rolled ${roll.label}: ${roll.total}`;
        }
      }

      const outcome: DmRollContext['outcome'] = roll.isCrit
        ? 'critical_success'
        : roll.isFumble
          ? 'critical_failure'
          : success === true
            ? 'success'
            : success === false
              ? 'failure'
              : 'rolled';

      const msg = makeMessage(campaign.id, {
        kind: 'dice',
        senderName: actorName,
        senderRole: 'player',
        characterId: ch?.id,
        content,
        roll,
        metadata: {
          sourceMessageId,
          checkIndex,
          dc,
          success,
          outcome,
          skill: typeof b.skill === 'string' ? b.skill : undefined,
          ability: typeof b.ability === 'string' ? b.ability : undefined,
          reason,
        },
      });
      await storage.addFeedMessage(msg);
      hub.broadcast(campaign.id, 'feed:message', msg);

      if (!triggerDm) {
        res.json({ message: msg, roll });
        return;
      }

      hub.broadcast(campaign.id, 'dm:typing', { active: true });
      try {
        const [party, recentMessages, existingNotes] = await Promise.all([
          loadPartyCharacters(campaign),
          storage.listFeedMessages(campaign.id, 14),
          storage.listNotes(campaign.id),
        ]);

        const rollContext: DmRollContext = {
          actor: actorName,
          label: roll.label || roll.notation,
          notation: roll.notation,
          total: roll.total,
          naturalRoll: roll.kept?.[0],
          modifier: roll.modifier,
          dc,
          outcome,
          reason,
        };

        const outcomeLabel =
          outcome === 'critical_success'
            ? 'CRITICAL SUCCESS (NAT 20)'
            : outcome === 'critical_failure'
              ? 'CRITICAL FAILURE (NAT 1)'
              : outcome === 'success'
                ? 'SUCCESS'
                : outcome === 'failure'
                  ? 'FAILED'
                  : 'ROLLED';

        const dmResp = await narrateWithDm({
          campaign,
          party,
          recentMessages,
          notes: existingNotes,
          rollContext,
          playerAction: `[DICE CHECK RESOLVED] ${actorName} rolled ${rollContext.label}: ${roll.total}${
            dc !== undefined ? ` vs DC ${dc}` : ''
          } — ${outcomeLabel}.${reason ? ` Stakes: ${reason}` : ''} Narrate what happens right now.`,
          playerName: req.player!.name,
          characterName: ch?.name,
          byok: getByokFromHeaders(req),
        });

        const turn = await applyDmTurn({
          campaign,
          party,
          memberCharacterId: member?.characterId,
          dmResp,
        });

        res.json({
          message: msg,
          roll,
          dmMessage: turn.dmMessage,
          npcMessages: turn.npcMessages,
          campaign: turn.campaign,
        });
      } finally {
        hub.broadcast(campaign.id, 'dm:typing', { active: false });
      }
    }),
  );

  // --- Combat ---
  router.post(
    '/campaigns/:id/combat/start',
    asyncHandler(async (req, res) => {
      const campaign = await storage.getCampaign(req.params.id);
      if (!campaign) {
        res.status(404).json({ error: 'Campaign not found.' });
        return;
      }
      const party = await loadPartyCharacters(campaign);
      const enemies = Array.isArray(req.body?.enemies) && req.body.enemies.length
        ? req.body.enemies
        : [{ type: 'goblin', count: 2 }];
      const biome: MapBiome = (req.body?.biome as MapBiome) || campaign.battleMap.biome || 'dungeon';
      const title = String(req.body?.title || `${campaign.currentScene} Skirmish`).slice(0, 80);

      const combat = createCombatState(party, enemies);
      campaign.combat = combat;
      campaign.currentScene = title;
      campaign.battleMap = generateProceduralBattleMap(
        biome,
        title,
        party,
        combat.combatants.filter((c) => c.kind === 'enemy'),
      );
      campaign.updatedAt = new Date().toISOString();
      await storage.saveCampaign(campaign);

      const orderStr = combat.combatants.map((c) => `${c.name} (${c.initiative})`).join(' · ');
      const msg = makeMessage(campaign.id, {
        kind: 'combat',
        senderName: 'Combat Engine',
        senderRole: 'system',
        content: `Combat started! Initiative: ${orderStr}`,
      });
      await storage.addFeedMessage(msg);
      hub.broadcast(campaign.id, 'feed:message', msg);
      hub.broadcast(campaign.id, 'campaign:state', campaign);

      res.json({ campaign, message: msg });
    }),
  );

  router.post(
    '/campaigns/:id/combat/attack',
    asyncHandler(async (req, res) => {
      const campaign = await storage.getCampaign(req.params.id);
      if (!campaign || !campaign.combat?.active) {
        res.status(400).json({ error: 'No active combat in this campaign.' });
        return;
      }
      const member = campaign.members.find((m) => m.playerId === req.player!.id);
      const ch = member ? await storage.getCharacter(member.characterId) : null;
      if (!ch) {
        res.status(404).json({ error: 'Hero not found.' });
        return;
      }
      const targetId = String(req.body?.targetId || '');
      const target = campaign.combat.combatants.find((c) => c.id === targetId && c.alive);
      if (!target) {
        res.status(404).json({ error: 'Valid living target not found.' });
        return;
      }
      const weapon = ch.weapons.find((w) => w.id === req.body?.weaponId) || ch.weapons[0];
      if (!weapon) {
        res.status(400).json({ error: 'No weapon equipped.' });
        return;
      }

      const effMods = getEffectiveCombatModifiers(ch);
      const resolution = resolveAttack({
        attackBonus: getWeaponAttackModifier(ch, weapon),
        targetAc: target.ac,
        damageDice: weapon.damageDice,
        damageBonus: getWeaponDamageModifier(ch, weapon),
        advantage: Boolean(req.body?.advantage),
        disadvantage: Boolean(req.body?.disadvantage) || effMods.disadvantageAttacks,
        bonusAttackDice: effMods.attackBonusDice,
        label: `${weapon.name} vs ${target.name} (AC ${target.ac})`,
      });

      let summary = '';
      if (resolution.hit) {
        const after = applyDamage(target, resolution.totalDamage);
        target.hp = after.hp;
        target.tempHp = after.tempHp;
        target.conditions = after.conditions;
        target.alive = after.hp > 0;
        const tok = campaign.battleMap.tokens.find((t) => t.entityId === target.id);
        if (tok) {
          tok.hp = target.hp;
          tok.alive = target.alive;
        }
        summary = `${ch.name} ${resolution.isCrit ? 'CRITS' : 'hits'} ${target.name} with ${weapon.name} for ${resolution.totalDamage} ${weapon.damageType} damage! (${target.hp}/${target.maxHp} HP${target.alive ? '' : ' — DEFEATED'})`;
      } else {
        summary = `${ch.name} swings ${weapon.name} at ${target.name} and ${resolution.isFumble ? 'fumbles!' : `misses (rolled ${resolution.attackRoll.total} vs AC ${target.ac}).`}`;
      }

      campaign.updatedAt = new Date().toISOString();
      await storage.saveCampaign(campaign);

      const msg = makeMessage(campaign.id, {
        kind: 'combat',
        senderName: ch.name,
        senderRole: 'player',
        characterId: ch.id,
        content: summary,
        roll: resolution.damageRoll ?? resolution.attackRoll,
        metadata: { attackRoll: resolution.attackRoll, hit: resolution.hit },
      });
      await storage.addFeedMessage(msg);
      hub.broadcast(campaign.id, 'feed:message', msg);
      hub.broadcast(campaign.id, 'campaign:state', campaign);

      res.json({ campaign, resolution, message: msg });
    }),
  );

  router.post(
    '/campaigns/:id/combat/next-turn',
    asyncHandler(async (req, res) => {
      const campaign = await storage.getCampaign(req.params.id);
      if (!campaign || !campaign.combat?.active) {
        res.status(400).json({ error: 'No active combat.' });
        return;
      }

      const combat = campaign.combat;
      const living = combat.combatants.filter((c) => c.alive);
      if (living.length === 0) {
        combat.active = false;
        await storage.saveCampaign(campaign);
        res.json({ campaign });
        return;
      }

      // Advance to next alive combatant
      let steps = 0;
      do {
        combat.turnIndex = (combat.turnIndex + 1) % combat.combatants.length;
        if (combat.turnIndex === 0) combat.round += 1;
        steps++;
      } while (!combat.combatants[combat.turnIndex].alive && steps <= combat.combatants.length);

      const active = combat.combatants[combat.turnIndex];

      // Auto-decrement round durations on activeEffects
      if (active.activeEffects?.length) {
        const dec = decrementRoundEffects(active.activeEffects);
        active.activeEffects = dec.remaining;
        if (dec.expired.length > 0) {
          const expMsg = makeMessage(campaign.id, {
            kind: 'system',
            senderName: 'Effects',
            senderRole: 'system',
            content: `${active.name}: ${dec.expired.map((e) => e.label).join(', ')} expired.`,
            metadata: { toast: true },
          });
          await storage.addFeedMessage(expMsg);
          hub.broadcast(campaign.id, 'feed:message', expMsg);
        }
      }

      // Reset movement budget for the active token
      const activeTok = campaign.battleMap.tokens.find((t) => t.entityId === active.entityId || t.entityId === active.id);
      if (activeTok) {
        activeTok.movedFeetThisTurn = 0;
        activeTok.dashed = false;
      }

      const messages: FeedMessage[] = [];

      // If enemy turn, auto-resolve deterministic attack against a living hero
      if (active.kind === 'enemy') {
        const playerTargets = combat.combatants.filter((c) => c.kind === 'player' && c.alive);
        if (playerTargets.length > 0) {
          const target = playerTargets[Math.floor(Math.random() * playerTargets.length)];
          const resAtk = resolveAttack({
            attackBonus: active.attackBonus,
            targetAc: target.ac,
            damageDice: active.damageDice,
            damageBonus: active.damageBonus,
            label: `${active.name} strikes ${target.name} (AC ${target.ac})`,
          });

          let text = '';
          if (resAtk.hit) {
            const after = applyDamage(target, resAtk.totalDamage);
            target.hp = after.hp;
            target.tempHp = after.tempHp;
            target.conditions = after.conditions;
            target.alive = after.hp > 0;
            const ch = await storage.getCharacter(target.entityId);
            if (ch) {
              ch.hp = after.hp;
              ch.tempHp = after.tempHp;
              ch.conditions = after.conditions;
              ch.updatedAt = new Date().toISOString();
              await storage.saveCharacter(ch);
              syncTokenWithCharacter(campaign, ch);
            }
            text = `[Round ${combat.round}] ${active.name} ${resAtk.isCrit ? 'CRITS' : 'hits'} ${target.name} for ${resAtk.totalDamage} ${active.damageType} damage! (${target.hp}/${target.maxHp} HP${target.alive ? '' : ' — UNCONSCIOUS'})`;
            const conc = checkConcentrationRequired(target, resAtk.totalDamage);
            if (conc.required && target.alive) {
              text += ` · Concentration Check Required (CON DC ${conc.dc} for ${conc.source})!`;
            }
          } else {
            text = `[Round ${combat.round}] ${active.name} attacks ${target.name} and misses (${resAtk.attackRoll.total} vs AC ${target.ac}).`;
          }

          const enemyMsg = makeMessage(campaign.id, {
            kind: 'combat',
            senderName: active.name,
            senderRole: 'dm',
            content: text,
            roll: resAtk.damageRoll ?? resAtk.attackRoll,
          });
          await storage.addFeedMessage(enemyMsg);
          hub.broadcast(campaign.id, 'feed:message', enemyMsg);
          messages.push(enemyMsg);
        }
      } else {
        const turnMsg = makeMessage(campaign.id, {
          kind: 'system',
          senderName: 'Combat Engine',
          senderRole: 'system',
          content: `Round ${combat.round} — ${active.name}'s turn.`,
        });
        await storage.addFeedMessage(turnMsg);
        hub.broadcast(campaign.id, 'feed:message', turnMsg);
        messages.push(turnMsg);
      }

      campaign.updatedAt = new Date().toISOString();
      await storage.saveCampaign(campaign);
      hub.broadcast(campaign.id, 'campaign:state', campaign);

      res.json({ campaign, messages });
    }),
  );

  router.post(
    '/campaigns/:id/combat/end',
    asyncHandler(async (req, res) => {
      const campaign = await storage.getCampaign(req.params.id);
      if (!campaign) {
        res.status(404).json({ error: 'Campaign not found.' });
        return;
      }
      const defeatedXp = (campaign.combat?.combatants ?? [])
        .filter((c) => c.kind === 'enemy' && !c.alive)
        .reduce((sum, c) => sum + c.xpValue, 0);
      campaign.combat = null;
      campaign.updatedAt = new Date().toISOString();
      await storage.saveCampaign(campaign);

      const xpPerHero =
        campaign.members.length > 0 ? Math.floor(defeatedXp / campaign.members.length) : 0;
      if (xpPerHero > 0) {
        for (const m of campaign.members) {
          const ch = await storage.getCharacter(m.characterId);
          if (ch) {
            ch.xp += xpPerHero;
            ch.updatedAt = new Date().toISOString();
            await storage.saveCharacter(ch);
          }
        }
      }

      const msg = makeMessage(campaign.id, {
        kind: 'combat',
        senderName: 'Combat Engine',
        senderRole: 'system',
        content:
          xpPerHero > 0
            ? `Combat ended! Each hero earns ${xpPerHero} XP.`
            : 'Combat ended.',
      });
      await storage.addFeedMessage(msg);
      hub.broadcast(campaign.id, 'feed:message', msg);
      hub.broadcast(campaign.id, 'campaign:state', campaign);

      res.json({ campaign, xpAwarded: xpPerHero });
    }),
  );

  // --- Battle Map ---
  router.post(
    '/campaigns/:id/map/move',
    asyncHandler(async (req, res) => {
      const campaign = await storage.getCampaign(req.params.id);
      if (!campaign) {
        res.status(404).json({ error: 'Campaign not found.' });
        return;
      }
      const tokenId = String(req.body?.tokenId || '');
      const x = Number(req.body?.x);
      const y = Number(req.body?.y);
      const dash = Boolean(req.body?.dash);
      const enforceSpeed = Boolean(campaign.combat?.active);

      const token = campaign.battleMap.tokens.find((t) => t.id === tokenId);
      if (!token) {
        res.status(404).json({ error: 'Token not found.' });
        return;
      }
      if (dash) token.dashed = true;

      const check = validateTokenMove(campaign.battleMap, tokenId, x, y, enforceSpeed);
      if (!check.ok) {
        res.status(400).json({ error: check.error });
        return;
      }

      token.x = x;
      token.y = y;
      token.movedFeetThisTurn = (token.movedFeetThisTurn ?? 0) + check.distanceFeet;
      campaign.updatedAt = new Date().toISOString();
      await storage.saveCampaign(campaign);

      hub.broadcast(campaign.id, 'map:updated', campaign.battleMap);
      res.json({ battleMap: campaign.battleMap, movedFeet: check.distanceFeet });
    }),
  );

  router.post(
    '/campaigns/:id/map/generate',
    asyncHandler(async (req, res) => {
      const campaign = await storage.getCampaign(req.params.id);
      if (!campaign) {
        res.status(404).json({ error: 'Campaign not found.' });
        return;
      }
      const biome: MapBiome = (['dungeon', 'forest', 'tavern', 'crypt', 'ruins', 'cavern'].includes(req.body?.biome)
        ? req.body.biome
        : 'dungeon') as MapBiome;
      const title = String(req.body?.title || `${biome[0].toUpperCase() + biome.slice(1)} Encounter`).slice(0, 80);
      const party = await loadPartyCharacters(campaign);
      const enemies = campaign.combat?.combatants.filter((c) => c.kind === 'enemy') ?? [];
      campaign.battleMap = generateProceduralBattleMap(biome, title, party, enemies);
      campaign.currentScene = title;
      campaign.updatedAt = new Date().toISOString();
      await storage.saveCampaign(campaign);

      hub.broadcast(campaign.id, 'campaign:state', campaign);
      res.json({ battleMap: campaign.battleMap, campaign });
    }),
  );

  // --- Map AoE Templates, Doors & 2.5D Settings ---
  router.post(
    '/campaigns/:id/map/template',
    asyncHandler(async (req, res) => {
      const campaign = await storage.getCampaign(req.params.id);
      if (!campaign) {
        res.status(404).json({ error: 'Campaign not found.' });
        return;
      }
      const b = req.body ?? {};
      if (b.clear) {
        campaign.battleMap.templates = [];
      } else if (b.removeId) {
        campaign.battleMap.templates = (campaign.battleMap.templates ?? []).filter(
          (t) => t.id !== b.removeId,
        );
      } else {
        const shape = (['cone', 'cube', 'sphere', 'line'].includes(b.shape) ? b.shape : 'sphere') as MapTemplate['shape'];
        const tpl: MapTemplate = {
          id: typeof b.id === 'string' ? b.id : generateId('tpl'),
          shape,
          originX: Math.max(0, Math.min(campaign.battleMap.width - 1, Number(b.originX ?? 4))),
          originY: Math.max(0, Math.min(campaign.battleMap.height - 1, Number(b.originY ?? 4))),
          sizeFeet: Math.max(5, Math.min(60, Number(b.sizeFeet ?? 15))),
          angleDeg: Number(b.angleDeg ?? 0) % 360,
          color: typeof b.color === 'string' ? b.color : '#D45060',
          label: typeof b.label === 'string' ? b.label.slice(0, 40) : undefined,
        };
        const rest = (campaign.battleMap.templates ?? []).filter((t) => t.id !== tpl.id);
        campaign.battleMap.templates = [...rest, tpl];
      }
      campaign.updatedAt = new Date().toISOString();
      await storage.saveCampaign(campaign);
      hub.broadcast(campaign.id, 'map:updated', campaign.battleMap);
      res.json({ battleMap: campaign.battleMap });
    }),
  );

  router.post(
    '/campaigns/:id/map/door',
    asyncHandler(async (req, res) => {
      const campaign = await storage.getCampaign(req.params.id);
      if (!campaign) {
        res.status(404).json({ error: 'Campaign not found.' });
        return;
      }
      const x = Number(req.body?.x);
      const y = Number(req.body?.y);
      const tile = campaign.battleMap.tiles.find((t) => t.x === x && t.y === y && t.type === 'door');
      if (!tile) {
        res.status(404).json({ error: 'No door found at that coordinate.' });
        return;
      }
      tile.doorOpen = tile.doorOpen === false ? true : false;
      campaign.updatedAt = new Date().toISOString();
      await storage.saveCampaign(campaign);
      hub.broadcast(campaign.id, 'map:updated', campaign.battleMap);
      res.json({ battleMap: campaign.battleMap, doorOpen: tile.doorOpen });
    }),
  );

  router.post(
    '/campaigns/:id/map/settings',
    asyncHandler(async (req, res) => {
      const campaign = await storage.getCampaign(req.params.id);
      if (!campaign) {
        res.status(404).json({ error: 'Campaign not found.' });
        return;
      }
      const b = req.body ?? {};
      if (b.customImageUrl === null) {
        campaign.battleMap.customImageUrl = undefined;
      } else if (typeof b.customImageUrl === 'string') {
        const valid = validateImageDataUrl(b.customImageUrl);
        if (valid) campaign.battleMap.customImageUrl = valid;
      }
      if (['none', 'torch', 'rain', 'mist', 'water'].includes(b.ambientEffect)) {
        campaign.battleMap.ambientEffect = b.ambientEffect as AmbientEffect;
      }
      if (typeof b.tokenId === 'string' && typeof b.elevationFt === 'number') {
        const tok = campaign.battleMap.tokens.find((t) => t.id === b.tokenId);
        if (tok) tok.elevationFt = Math.max(-60, Math.min(120, Math.round(b.elevationFt)));
      }
      campaign.updatedAt = new Date().toISOString();
      await storage.saveCampaign(campaign);
      hub.broadcast(campaign.id, 'map:updated', campaign.battleMap);
      res.json({ battleMap: campaign.battleMap });
    }),
  );

  // --- Active Effects / Conditions / Buffs ---
  router.post(
    '/campaigns/:id/effects',
    asyncHandler(async (req, res) => {
      const campaign = await storage.getCampaign(req.params.id);
      if (!campaign) {
        res.status(404).json({ error: 'Campaign not found.' });
        return;
      }
      const b = req.body ?? {};
      const characterId = typeof b.characterId === 'string' ? b.characterId : undefined;
      const removeId = typeof b.removeId === 'string' ? b.removeId : undefined;
      const label = typeof b.label === 'string' ? b.label.trim().slice(0, 40) : '';

      if (characterId) {
        const ch = await storage.getCharacter(characterId);
        if (!ch) {
          res.status(404).json({ error: 'Hero not found.' });
          return;
        }
        const current = ch.activeEffects ?? [];
        if (removeId) {
          ch.activeEffects = current.filter((e) => e.id !== removeId);
          ch.conditions = ch.conditions.filter((c) => ch.activeEffects!.some((e) => e.label === c));
        } else if (label) {
          const eff: ActiveEffect = {
            id: generateId('eff'),
            label,
            kind: b.kind === 'buff' ? 'buff' : b.kind === 'debuff' ? 'debuff' : 'condition',
            durationRounds: typeof b.durationRounds === 'number' ? Math.max(1, Math.round(b.durationRounds)) : undefined,
            concentration: Boolean(b.concentration),
            attackBonusDice: typeof b.attackBonusDice === 'string' ? b.attackBonusDice : undefined,
            saveBonusDice: typeof b.saveBonusDice === 'string' ? b.saveBonusDice : undefined,
            acBonus: typeof b.acBonus === 'number' ? Math.round(b.acBonus) : undefined,
            disadvantageAttacks: Boolean(b.disadvantageAttacks),
          };
          ch.activeEffects = [...current, eff];
          if (eff.kind === 'condition' && !ch.conditions.includes(label)) {
            ch.conditions = [...ch.conditions, label];
          }
          const toast = makeMessage(campaign.id, {
            kind: 'system',
            senderName: 'Effects',
            senderRole: 'system',
            content: `${ch.name}: ${eff.label} applied${eff.durationRounds ? ` (${eff.durationRounds} rd)` : ''}.`,
            metadata: { toast: true },
          });
          await storage.addFeedMessage(toast);
          hub.broadcast(campaign.id, 'feed:message', toast);
        }
        ch.updatedAt = new Date().toISOString();
        await storage.saveCharacter(ch);
        if (campaign.combat) {
          const cmb = campaign.combat.combatants.find((c) => c.kind === 'player' && c.entityId === ch.id);
          if (cmb) {
            cmb.activeEffects = ch.activeEffects;
            cmb.conditions = ch.conditions;
          }
        }
        campaign.updatedAt = new Date().toISOString();
        await storage.saveCampaign(campaign);
        hub.broadcast(campaign.id, 'campaign:state', campaign);
        res.json({ character: ch, campaign });
        return;
      }

      res.status(400).json({ error: 'characterId required.' });
    }),
  );

  // --- Campaign Notes / Quest Journal CRUD ---
  router.get(
    '/campaigns/:id/notes',
    asyncHandler(async (req, res) => {
      const notes = await storage.listNotes(req.params.id);
      res.json(notes);
    }),
  );

  router.post(
    '/campaigns/:id/notes',
    asyncHandler(async (req, res) => {
      const b = req.body ?? {};
      const title = String(b.title || '').trim().slice(0, 80);
      if (!title) {
        res.status(400).json({ error: 'Title is required.' });
        return;
      }
      const note: CampaignNote = {
        id: generateId('note'),
        campaignId: req.params.id,
        category: (['quest', 'npc', 'location', 'clue', 'faction', 'lore'].includes(b.category)
          ? b.category
          : 'lore') as JournalCategory,
        questTier: b.category === 'quest' ? (b.questTier === 'main' ? 'main' : 'secondary') : undefined,
        title,
        bodyMd: String(b.bodyMd || '').slice(0, 4000),
        objectives: Array.isArray(b.objectives) ? b.objectives : undefined,
        status: b.status === 'resolved' ? 'resolved' : b.status === 'updated' ? 'updated' : 'active',
        tags: Array.isArray(b.tags) ? b.tags.map(String).slice(0, 12) : [],
        pinned: Boolean(b.pinned),
        tracked: Boolean(b.tracked),
        visibility: b.visibility === 'dm' ? 'dm' : 'party',
        autoUpdated: false,
        updatedAt: new Date().toISOString(),
      };
      await storage.saveNote(note);
      const list = await storage.listNotes(req.params.id);
      hub.broadcast(req.params.id, 'journal:updated', list);
      res.status(201).json(note);
    }),
  );

  router.patch(
    '/campaigns/:id/notes/:noteId',
    asyncHandler(async (req, res) => {
      const notes = await storage.listNotes(req.params.id);
      const existing = notes.find((n) => n.id === req.params.noteId);
      if (!existing) {
        res.status(404).json({ error: 'Note not found.' });
        return;
      }
      const b = req.body ?? {};
      const updated: CampaignNote = {
        ...existing,
        title: typeof b.title === 'string' ? b.title.trim().slice(0, 80) : existing.title,
        bodyMd: typeof b.bodyMd === 'string' ? b.bodyMd.slice(0, 4000) : existing.bodyMd,
        category: ['quest', 'npc', 'location', 'clue', 'faction', 'lore'].includes(b.category)
          ? b.category
          : existing.category,
        questTier: b.questTier === 'main' || b.questTier === 'secondary' ? b.questTier : existing.questTier,
        objectives: Array.isArray(b.objectives) ? b.objectives : existing.objectives,
        status: ['active', 'updated', 'resolved'].includes(b.status) ? b.status : existing.status,
        tags: Array.isArray(b.tags) ? b.tags.map(String).slice(0, 12) : existing.tags,
        pinned: typeof b.pinned === 'boolean' ? b.pinned : existing.pinned,
        tracked: typeof b.tracked === 'boolean' ? b.tracked : existing.tracked,
        visibility: b.visibility === 'dm' || b.visibility === 'party' ? b.visibility : existing.visibility,
        updatedAt: new Date().toISOString(),
      };
      await storage.saveNote(updated);
      const list = await storage.listNotes(req.params.id);
      hub.broadcast(req.params.id, 'journal:updated', list);
      res.json(updated);
    }),
  );

  router.delete(
    '/campaigns/:id/notes/:noteId',
    asyncHandler(async (req, res) => {
      await storage.deleteNote(req.params.id, req.params.noteId);
      const list = await storage.listNotes(req.params.id);
      hub.broadcast(req.params.id, 'journal:updated', list);
      res.json({ ok: true });
    }),
  );

  // --- Party Audio Sync Broadcast ---
  router.post(
    '/campaigns/:id/audio',
    asyncHandler(async (req, res) => {
      hub.broadcast(req.params.id, 'audio:sync', req.body ?? {});
      res.json({ ok: true });
    }),
  );

  return router;
}
