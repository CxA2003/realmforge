import { describe, it, before, after } from 'node:test';
import assert from 'node:assert/strict';
import type { AddressInfo } from 'node:net';
import { createRealmForgeApp, type RealmForgeApp } from './index.js';

describe('RealmForge server REST API integration', () => {
  let rf: RealmForgeApp;
  let baseUrl = '';
  let player1Token = '';
  let player2Token = '';
  let hero1Id = '';
  let hero2Id = '';
  let campaignId = '';
  let inviteCode = '';

  before(async () => {
    rf = createRealmForgeApp({ sqlitePath: ':memory:' });
    await new Promise<void>((resolve) => rf.server.listen(0, '127.0.0.1', resolve));
    const addr = rf.server.address() as AddressInfo;
    baseUrl = `http://127.0.0.1:${addr.port}`;
  });

  after(async () => {
    rf.hub.close();
    await new Promise<void>((resolve) => rf.server.close(() => resolve()));
    rf.storage.close?.();
  });

  async function api(path: string, init: RequestInit = {}, token?: string) {
    const headers: Record<string, string> = {
      'Content-Type': 'application/json',
      ...(init.headers as Record<string, string>),
    };
    if (token) headers['X-Player-Token'] = token;
    const resp = await fetch(`${baseUrl}${path}`, { ...init, headers });
    const data = await resp.json();
    return { status: resp.status, data };
  }

  it('reports health with sqlite + local fallback status', async () => {
    const { status, data } = await api('/api/health');
    assert.equal(status, 200);
    assert.equal(data.ok, true);
    assert.equal(data.storage, 'sqlite');
  });

  it('creates two player sessions and two persistent heroes', async () => {
    const s1 = await api('/api/session', { method: 'POST', body: JSON.stringify({ name: 'Cesar' }) });
    assert.equal(s1.status, 201);
    player1Token = s1.data.token;

    const s2 = await api('/api/session', { method: 'POST', body: JSON.stringify({ name: 'Elena' }) });
    assert.equal(s2.status, 201);
    player2Token = s2.data.token;

    const h1 = await api(
      '/api/characters',
      {
        method: 'POST',
        body: JSON.stringify({
          name: 'Theron',
          race: 'human',
          classId: 'fighter',
          background: 'soldier',
          alignment: 'Lawful Good',
          baseAbilities: { str: 15, dex: 12, con: 14, int: 10, wis: 13, cha: 8 },
          skillProficiencies: ['perception'],
          backstory: 'Former citadel guard.',
        }),
      },
      player1Token,
    );
    assert.equal(h1.status, 201);
    hero1Id = h1.data.id;

    const h2 = await api(
      '/api/characters',
      {
        method: 'POST',
        body: JSON.stringify({
          name: 'Vesper',
          race: 'elf',
          classId: 'wizard',
          background: 'sage',
          alignment: 'Chaotic Good',
          baseAbilities: { str: 8, dex: 14, con: 13, int: 15, wis: 12, cha: 10 },
          skillProficiencies: ['investigation'],
          backstory: 'Keeper of ember scrolls.',
        }),
      },
      player2Token,
    );
    assert.equal(h2.status, 201);
    hero2Id = h2.data.id;
  });

  it('creates a campaign and lets a second player join by invite code', async () => {
    const c = await api(
      '/api/campaigns',
      {
        method: 'POST',
        body: JSON.stringify({
          title: 'Echoes of Ironhold',
          characterId: hero1Id,
          biome: 'dungeon',
          coverTheme: 'dungeon',
        }),
      },
      player1Token,
    );
    assert.equal(c.status, 201);
    campaignId = c.data.id;
    inviteCode = c.data.inviteCode;
    assert.equal(inviteCode.length, 6);

    const j = await api(
      '/api/campaigns/join',
      {
        method: 'POST',
        body: JSON.stringify({ inviteCode, characterId: hero2Id }),
      },
      player2Token,
    );
    assert.equal(j.status, 200);
    assert.equal(j.data.members.length, 2);
  });

  it('rolls dice, invokes DM narration, validates map moves, and resolves combat', async () => {
    const roll = await api(
      `/api/campaigns/${campaignId}/roll`,
      { method: 'POST', body: JSON.stringify({ skill: 'perception', dc: 12 }) },
      player1Token,
    );
    assert.equal(roll.status, 200);
    assert.ok(typeof roll.data.roll.total === 'number');

    const action = await api(
      `/api/campaigns/${campaignId}/action`,
      { method: 'POST', body: JSON.stringify({ text: 'I search the soot-stained archway for traps.' }) },
      player1Token,
    );
    assert.equal(action.status, 200);
    assert.ok(action.data.dmMessage.content.length > 10);

    const start = await api(
      `/api/campaigns/${campaignId}/combat/start`,
      { method: 'POST', body: JSON.stringify({ biome: 'dungeon', enemies: [{ type: 'goblin', count: 2 }] }) },
      player1Token,
    );
    assert.equal(start.status, 200);
    assert.equal(start.data.campaign.combat.active, true);

    const enemy = start.data.campaign.combat.combatants.find((c: { kind: string }) => c.kind === 'enemy');
    const atk = await api(
      `/api/campaigns/${campaignId}/combat/attack`,
      { method: 'POST', body: JSON.stringify({ targetId: enemy.id }) },
      player1Token,
    );
    assert.equal(atk.status, 200);
    assert.ok(atk.data.resolution.attackRoll.total >= 1);

    const playerToken = start.data.campaign.battleMap.tokens.find(
      (t: { kind: string; entityId: string }) => t.kind === 'player' && t.entityId === hero1Id,
    );
    const moveOk = await api(
      `/api/campaigns/${campaignId}/map/move`,
      { method: 'POST', body: JSON.stringify({ tokenId: playerToken.id, x: playerToken.x + 1, y: playerToken.y }) },
      player1Token,
    );
    assert.equal(moveOk.status, 200);

    const moveWall = await api(
      `/api/campaigns/${campaignId}/map/move`,
      { method: 'POST', body: JSON.stringify({ tokenId: playerToken.id, x: 0, y: 0 }) },
      player1Token,
    );
    assert.equal(moveWall.status, 400);

    const next = await api(
      `/api/campaigns/${campaignId}/combat/next-turn`,
      { method: 'POST', body: JSON.stringify({}) },
      player1Token,
    );
    assert.equal(next.status, 200);

    const end = await api(
      `/api/campaigns/${campaignId}/combat/end`,
      { method: 'POST', body: JSON.stringify({}) },
      player1Token,
    );
    assert.equal(end.status, 200);
    assert.equal(end.data.campaign.combat, null);
  });

  it('creates homebrew heroes with unfiltered image uploads and shares feed images', async () => {
    const samplePng = 'data:image/png;base64,iVBORw0KGgoAAAANSUhEUgAAAAEAAAABCAQAAAC1HAwCAAAAC0lEQVR42mP8/x8AAwMCAO+ip1sAAAAASUVORK5CYII=';

    const hb = await api(
      '/api/characters',
      {
        method: 'POST',
        body: JSON.stringify({
          name: 'Sable',
          race: 'changeling',
          classId: 'cartomancer',
          background: 'high_roller_augur',
          rulesEra: '2024',
          originFeat: 'house_edge',
          backgroundAbilityBonuses: { cha: 2, dex: 1 },
          alignment: 'Chaotic Neutral',
          baseAbilities: { str: 8, dex: 14, con: 12, int: 10, wis: 13, cha: 15 },
          skillProficiencies: ['occultism', 'streetwise'],
          useOptionalSkills: true,
          portraitUrl: samplePng,
          backstory: 'Deals fate with razor-edged cards.',
        }),
      },
      player1Token,
    );
    assert.equal(hb.status, 201);
    assert.equal(hb.data.portraitUrl, samplePng);
    assert.equal(hb.data.classResource.name, 'Fate Deck Hand');

    const campWithCover = await api(
      '/api/campaigns',
      {
        method: 'POST',
        body: JSON.stringify({
          title: 'Velvet Spire',
          characterId: hb.data.id,
          biome: 'tavern',
          coverTheme: 'citadel',
          coverImageUrl: samplePng,
        }),
      },
      player1Token,
    );
    assert.equal(campWithCover.status, 201);
    assert.equal(campWithCover.data.coverImageUrl, samplePng);
    assert.equal(campWithCover.data.battleMap.tokens[0].portraitUrl, samplePng);

    const imgMsg = await api(
      `/api/campaigns/${campWithCover.data.id}/action`,
      { method: 'POST', body: JSON.stringify({ text: '', imageUrl: samplePng, chatOnly: true }) },
      player1Token,
    );
    assert.equal(imgMsg.status, 200);
    assert.equal(imgMsg.data.playerMessage.imageUrl, samplePng);
  });

  it('seeds opening quest, auto-updates journal, syncs AoE templates, doors, effects & custom items', async () => {
    const campResp = await api(
      `/api/campaigns/${campaignId}`,
      { method: 'GET' },
      player1Token,
    );
    assert.equal(campResp.status, 200);
    assert.ok(Array.isArray(campResp.data.notes));
    assert.ok(campResp.data.notes.length >= 1);

    // Action triggers automatic journal clue creation
    await api(
      `/api/campaigns/${campaignId}/action`,
      { method: 'POST', body: JSON.stringify({ text: 'I talk to the hooded stranger to persuade them.' }) },
      player1Token,
    );
    const notesAfter = await api(`/api/campaigns/${campaignId}/notes`, { method: 'GET' }, player1Token);
    assert.ok(notesAfter.data.some((n: { title: string }) => n.title.includes('Vespera Vance')));

    // Manual note CRUD
    const created = await api(
      `/api/campaigns/${campaignId}/notes`,
      { method: 'POST', body: JSON.stringify({ category: 'npc', title: 'Captain Vane', bodyMd: 'Guards the lower gate.', pinned: true }) },
      player1Token,
    );
    assert.equal(created.status, 201);
    const patched = await api(
      `/api/campaigns/${campaignId}/notes/${created.data.id}`,
      { method: 'PATCH', body: JSON.stringify({ status: 'resolved' }) },
      player1Token,
    );
    assert.equal(patched.data.status, 'resolved');

    // AoE Template sync
    const tpl = await api(
      `/api/campaigns/${campaignId}/map/template`,
      { method: 'POST', body: JSON.stringify({ shape: 'sphere', originX: 5, originY: 5, sizeFeet: 15, angleDeg: 0 }) },
      player1Token,
    );
    assert.equal(tpl.status, 200);
    assert.equal(tpl.data.battleMap.templates.length, 1);

    // Active effect application
    const eff = await api(
      `/api/campaigns/${campaignId}/effects`,
      { method: 'POST', body: JSON.stringify({ characterId: hero1Id, label: 'Bless', kind: 'buff', durationRounds: 10, concentration: true, attackBonusDice: '1d4', saveBonusDice: '1d4' }) },
      player1Token,
    );
    assert.equal(eff.status, 200);
    assert.ok(eff.data.character.activeEffects.some((e: { label: string }) => e.label === 'Bless'));

    // Freeform custom weapon + hotbar persistence
    const updatedHero = await api(
      `/api/characters/${hero1Id}`,
      {
        method: 'PATCH',
        body: JSON.stringify({
          weapons: [{ id: 'w-hb', name: 'Bloodglass Blade', damageDice: '1d10', damageType: 'slashing', ability: 'str', rangeFeet: 5, properties: ['Homebrew'] }],
          hotbar: [{ id: 'hb-1', label: 'Bloodglass Blade', kind: 'weapon', refId: 'w-hb' }],
        }),
      },
      player1Token,
    );
    assert.equal(updatedHero.status, 200);
    assert.equal(updatedHero.data.weapons[0].name, 'Bloodglass Blade');
    assert.equal(updatedHero.data.hotbar[0].label, 'Bloodglass Blade');
  });

  it('reacts to dice rolls with DM narration, emits NPC dialogue & 3 party-aware suggestions, and deletes campaigns with owner check', async () => {
    // 1. Roll triggers immediate DM consequence + 3 suggestedActions
    const rollRes = await api(
      `/api/campaigns/${campaignId}/roll`,
      {
        method: 'POST',
        body: JSON.stringify({
          skill: 'perception',
          dc: 12,
          reason: 'Spot hidden watchers',
          triggerDm: true,
        }),
      },
      player1Token,
    );
    assert.equal(rollRes.status, 200);
    assert.ok(rollRes.data.message.roll.total >= 1);
    assert.ok(rollRes.data.dmMessage && rollRes.data.dmMessage.content.length > 10);
    const tailMsg =
      rollRes.data.npcMessages?.length > 0
        ? rollRes.data.npcMessages[rollRes.data.npcMessages.length - 1]
        : rollRes.data.dmMessage;
    assert.equal(tailMsg.suggestedActions.length, 3);

    // 2. Social action emits NPC message with speaker name above bubble
    const talkRes = await api(
      `/api/campaigns/${campaignId}/action`,
      { method: 'POST', body: JSON.stringify({ text: 'I talk to the stranger and ask what they know.' }) },
      player1Token,
    );
    assert.equal(talkRes.status, 200);
    assert.ok(Array.isArray(talkRes.data.npcMessages) && talkRes.data.npcMessages.length >= 1);
    assert.equal(talkRes.data.npcMessages[0].senderRole, 'npc');
    assert.ok(talkRes.data.npcMessages[0].senderName.length > 0);
    const talkTail = talkRes.data.npcMessages[talkRes.data.npcMessages.length - 1];
    assert.equal(talkTail.suggestedActions.length, 3);

    // 3. Manual speakAs by owner creates NPC bubble; non-owner rejected with 403
    const forbidSpeak = await api(
      `/api/campaigns/${campaignId}/action`,
      {
        method: 'POST',
        body: JSON.stringify({
          text: 'Halt!',
          speakAs: { name: 'Captain Vane', title: 'Gate Watch', role: 'npc' },
        }),
      },
      player2Token,
    );
    assert.equal(forbidSpeak.status, 403);

    const npcSpeak = await api(
      `/api/campaigns/${campaignId}/action`,
      {
        method: 'POST',
        body: JSON.stringify({
          text: 'Show your seals before crossing the gate.',
          speakAs: { name: 'Captain Vane', title: 'Gate Watch', role: 'npc' },
        }),
      },
      player1Token,
    );
    assert.equal(npcSpeak.status, 200);
    assert.equal(npcSpeak.data.playerMessage.senderRole, 'npc');
    assert.equal(npcSpeak.data.playerMessage.senderName, 'Captain Vane');

    // 4. Delete campaign: non-owner 403, owner 200, subsequent GET 404
    const delForbid = await api(`/api/campaigns/${campaignId}`, { method: 'DELETE' }, player2Token);
    assert.equal(delForbid.status, 403);

    const delOk = await api(`/api/campaigns/${campaignId}`, { method: 'DELETE' }, player1Token);
    assert.equal(delOk.status, 200);
    assert.equal(delOk.data.ok, true);

    const getDeleted = await api(`/api/campaigns/${campaignId}`, { method: 'GET' }, player1Token);
    assert.equal(getDeleted.status, 404);
  });
});
