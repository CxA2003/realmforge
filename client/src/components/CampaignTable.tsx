import { useCallback, useEffect, useRef, useState } from 'react';
import type {
  AbilityKey,
  AmbientEffect,
  BattleMapState,
  Campaign,
  CampaignNote,
  Character,
  FeedMessage,
  HotbarSlot,
  InventoryItem,
  JournalCategory,
  MapBiome,
  MapTemplate,
  PlayerSession,
  SkillKey,
} from '@realmforge/shared';
import {
  ArrowLeft,
  Check,
  Copy,
  LayoutPanelLeft,
  Map as MapIcon,
  MessageSquare,
  Shield,
  Volume2,
  Wifi,
  WifiOff,
  X,
} from 'lucide-react';
import { api, getStoredToken } from '../lib/api';
import { audioEngine } from '../lib/audioEngine';
import { connectCampaignSocket } from '../lib/ws';
import { ActionHotbar } from './ActionHotbar';
import { AdventureFeed } from './AdventureFeed';
import { AudioMixer } from './AudioMixer';
import { BattleMap } from './BattleMap';
import { CharacterSidebar, type SideTab } from './CharacterSidebar';
import { DiceRollOverlay, type DiceRollEvent } from './DiceRollOverlay';
import { JournalView } from './JournalView';

type LayoutPreset = 'classic' | 'tactician' | 'storyteller' | 'flipped';

interface LayoutPrefs {
  preset: LayoutPreset;
  splitX: number; // % width of left main pane
  splitY: number; // % height of top-right map pane
  density: 'comfortable' | 'compact';
  fontSize: 'sm' | 'md' | 'lg';
}

const DEFAULT_PREFS: LayoutPrefs = {
  preset: 'classic',
  splitX: 64,
  splitY: 46,
  density: 'comfortable',
  fontSize: 'md',
};

const PREFS_KEY = 'realmforge_layout_prefs_v1';

function loadPrefs(): LayoutPrefs {
  try {
    const raw = localStorage.getItem(PREFS_KEY);
    if (!raw) return DEFAULT_PREFS;
    return { ...DEFAULT_PREFS, ...JSON.parse(raw) };
  } catch {
    return DEFAULT_PREFS;
  }
}

const TAB_ORDER: SideTab[] = ['sheet', 'combat', 'journal', 'bag', 'party'];

export function CampaignTable({
  campaignId,
  session,
  onBack,
  onCharacterUpdated,
}: {
  campaignId: string;
  session: PlayerSession;
  onBack: () => void;
  onCharacterUpdated: (ch: Character) => void;
}) {
  const [campaign, setCampaign] = useState<Campaign | null>(null);
  const [messages, setMessages] = useState<FeedMessage[]>([]);
  const [notes, setNotes] = useState<CampaignNote[]>([]);
  const [partyCharacters, setPartyCharacters] = useState<Character[]>([]);
  const [presence, setPresence] = useState<Array<{ playerId: string; playerName: string }>>([]);
  const [wsConnected, setWsConnected] = useState(false);
  const [dmTyping, setDmTyping] = useState(false);
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState('');

  const [prefs, setPrefs] = useState<LayoutPrefs>(loadPrefs);
  const [showLayoutMenu, setShowLayoutMenu] = useState(false);
  const [showAudio, setShowAudio] = useState(false);
  const [showMap, setShowMap] = useState(true);
  const [mapExpanded, setMapExpanded] = useState(false);
  const [journalExpanded, setJournalExpanded] = useState(false);

  const [dockTab, setDockTab] = useState<SideTab>('sheet');
  const [selectedTokenId, setSelectedTokenId] = useState<string | null>(null);
  const [targetedEnemyId, setTargetedEnemyId] = useState<string | null>(null);
  const [copied, setCopied] = useState(false);
  const [mobilePane, setMobilePane] = useState<'feed' | 'map' | 'sheet'>('feed');
  const [activeDieOverlay, setActiveDieOverlay] = useState<DiceRollEvent | null>(null);
  const seenRollIdsRef = useRef<Set<string>>(new Set());

  const triggerRollOverlay = useCallback((msg: FeedMessage) => {
    if (!msg.roll || seenRollIdsRef.current.has(msg.id)) return;
    seenRollIdsRef.current.add(msg.id);
    setActiveDieOverlay({
      id: msg.id,
      actor: msg.senderName,
      roll: msg.roll,
      outcome: typeof msg.metadata?.outcome === 'string' ? msg.metadata.outcome : undefined,
      dc: typeof msg.metadata?.dc === 'number' ? msg.metadata.dc : undefined,
    });
  }, []);

  const mergeMessages = useCallback((prev: FeedMessage[], incoming: Array<FeedMessage | undefined>) => {
    const next = [...prev];
    for (const m of incoming) {
      if (m && !next.some((existing) => existing.id === m.id)) {
        next.push(m);
      }
    }
    return next;
  }, []);

  const updatePrefs = (patch: Partial<LayoutPrefs>) => {
    setPrefs((prev) => {
      const next = { ...prev, ...patch };
      try {
        localStorage.setItem(PREFS_KEY, JSON.stringify(next));
      } catch {
        // ignore
      }
      return next;
    });
  };

  const myMember = campaign?.members.find((m) => m.playerId === session.id) || null;
  const myCharacter = partyCharacters.find((c) => c.id === myMember?.characterId) || null;

  const loadCampaign = useCallback(async () => {
    try {
      const data = await api.getCampaign(campaignId);
      setCampaign(data.campaign);
      for (const m of data.messages) {
        if (m.roll) seenRollIdsRef.current.add(m.id);
      }
      setMessages(data.messages);
      setNotes(data.notes ?? []);
      setPartyCharacters(data.partyCharacters);
      setPresence(data.presence);
      const mine = data.campaign.members.find((m) => m.playerId === session.id);
      if (mine) {
        const myTok = data.campaign.battleMap.tokens.find(
          (t) => t.kind === 'player' && t.entityId === mine.characterId,
        );
        if (myTok) setSelectedTokenId(myTok.id);
      }
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Could not load campaign.');
    }
  }, [campaignId, session.id]);

  useEffect(() => {
    void loadCampaign();
  }, [loadCampaign]);

  useEffect(() => {
    const token = getStoredToken();
    if (!token) return;
    return connectCampaignSocket(
      campaignId,
      token,
      (type, payload) => {
        if (type === 'presence:update') {
          setPresence(payload as Array<{ playerId: string; playerName: string }>);
        } else if (type === 'feed:message') {
          const msg = payload as FeedMessage;
          setMessages((prev) => (prev.some((m) => m.id === msg.id) ? prev : [...prev, msg]));
          if (msg.kind === 'dice') {
            audioEngine.playSfx(msg.roll?.isCrit ? 'crit' : 'dice');
            triggerRollOverlay(msg);
          } else if (msg.kind === 'combat') {
            audioEngine.playSfx('hit');
            if (msg.roll) triggerRollOverlay(msg);
          } else if (msg.metadata?.kind === 'journal') audioEngine.playSfx('quest');
        } else if (type === 'campaign:deleted') {
          onBack();
        } else if (type === 'campaign:state') {
          setCampaign(payload as Campaign);
        } else if (type === 'map:updated') {
          const nextMap = payload as BattleMapState;
          setCampaign((prev) => (prev ? { ...prev, battleMap: nextMap } : prev));
        } else if (type === 'journal:updated') {
          setNotes(payload as CampaignNote[]);
        } else if (type === 'audio:sync') {
          const a = payload as { ambienceActive?: boolean; musicUrl?: string; muted?: boolean };
          if (a.muted !== undefined) audioEngine.setVolumes({ muted: a.muted });
          if (a.ambienceActive !== undefined) audioEngine.toggleAmbience(a.ambienceActive);
          if (a.musicUrl) audioEngine.setMusicUrl(a.musicUrl, true);
        } else if (type === 'dm:typing') {
          setDmTyping(Boolean((payload as { active?: boolean })?.active));
        }
      },
      setWsConnected,
    );
  }, [campaignId, onBack, triggerRollOverlay]);

  const showNotice = (msg: string) => {
    setError(msg);
    window.setTimeout(() => setError((cur) => (cur === msg ? '' : cur)), 3500);
  };

  const syncHero = (ch: Character) => {
    setPartyCharacters((prev) => prev.map((x) => (x.id === ch.id ? ch : x)));
    onCharacterUpdated(ch);
  };

  // Actions
  const handleSendAction = async (
    text: string,
    chatOnly: boolean,
    imageUrl?: string,
    speakAs?: { name: string; title?: string; role?: 'npc' | 'dm' },
  ) => {
    setSubmitting(true);
    setError('');
    try {
      const res = await api.sendAction(campaignId, text, chatOnly, imageUrl, speakAs);
      setCampaign(res.campaign);
      setMessages((prev) =>
        mergeMessages(prev, [res.playerMessage, res.dmMessage, ...(res.npcMessages ?? [])]),
      );
      if (res.dmMessage?.metadata?.lootOrXp) void loadCampaign();
    } catch (err) {
      showNotice(err instanceof Error ? err.message : 'Action failed.');
    } finally {
      setSubmitting(false);
    }
  };

  const handleRollSkill = async (
    skill: SkillKey,
    dc?: number,
    sourceMessageId?: string,
    checkIndex?: number,
    reason?: string,
  ) => {
    setSubmitting(true);
    try {
      const res = await api.rollDice(campaignId, {
        skill,
        dc,
        sourceMessageId,
        checkIndex,
        reason,
        triggerDm: true,
      });
      triggerRollOverlay(res.message);
      setMessages((prev) =>
        mergeMessages(prev, [res.message, res.dmMessage, ...(res.npcMessages ?? [])]),
      );
      if (res.campaign) setCampaign(res.campaign);
      if (res.dmMessage?.metadata?.lootOrXp) void loadCampaign();
    } catch (err) {
      showNotice(err instanceof Error ? err.message : 'Roll failed.');
    } finally {
      setSubmitting(false);
    }
  };

  const handleRollSave = async (ability: AbilityKey) => {
    setSubmitting(true);
    try {
      const res = await api.rollDice(campaignId, { ability, triggerDm: true });
      triggerRollOverlay(res.message);
      setMessages((prev) =>
        mergeMessages(prev, [res.message, res.dmMessage, ...(res.npcMessages ?? [])]),
      );
      if (res.campaign) setCampaign(res.campaign);
    } catch (err) {
      showNotice(err instanceof Error ? err.message : 'Save roll failed.');
    } finally {
      setSubmitting(false);
    }
  };

  const handleQuickRoll = async (
    notation: string,
    advantage = false,
    disadvantage = false,
    label?: string,
  ) => {
    setSubmitting(true);
    try {
      const res = await api.rollDice(campaignId, {
        notation,
        advantage,
        disadvantage,
        label: label || `${notation} Roll`,
        triggerDm: true,
      });
      triggerRollOverlay(res.message);
      setMessages((prev) =>
        mergeMessages(prev, [res.message, res.dmMessage, ...(res.npcMessages ?? [])]),
      );
      if (res.campaign) setCampaign(res.campaign);
    } catch (err) {
      showNotice(err instanceof Error ? err.message : 'Roll failed.');
    } finally {
      setSubmitting(false);
    }
  };

  const handleRest = async (type: 'short' | 'long') => {
    if (!myCharacter) return;
    try {
      const res = await api.restCharacter(myCharacter.id, type, campaignId);
      syncHero(res.character);
    } catch (err) {
      showNotice(err instanceof Error ? err.message : 'Rest failed.');
    }
  };

  const handleAttack = async (weaponId: string) => {
    if (!campaign?.combat?.active) return;
    const livingEnemies = campaign.combat.combatants.filter((c) => c.kind === 'enemy' && c.alive);
    const targetId = targetedEnemyId && livingEnemies.some((e) => e.id === targetedEnemyId)
      ? targetedEnemyId
      : livingEnemies[0]?.id;
    if (!targetId) return;
    try {
      const res = await api.attack(campaignId, { targetId, weaponId });
      setCampaign(res.campaign);
    } catch (err) {
      showNotice(err instanceof Error ? err.message : 'Attack failed.');
    }
  };

  const handleCastSpell = async (spellId: string) => {
    if (!myCharacter) return;
    try {
      const res = await api.castSpell(myCharacter.id, spellId, campaignId, targetedEnemyId || undefined);
      audioEngine.playSfx('spell');
      syncHero(res.character);
    } catch (err) {
      showNotice(err instanceof Error ? err.message : 'Spell failed.');
    }
  };

  const handleTriggerHotbar = useCallback(
    (slot: HotbarSlot) => {
      if (slot.kind === 'weapon' && slot.refId) void handleAttack(slot.refId);
      else if (slot.kind === 'spell' && slot.refId) void handleCastSpell(slot.refId);
      else if (slot.kind === 'skill' && slot.refId) void handleRollSkill(slot.refId as SkillKey);
      else if (slot.kind === 'save' && slot.refId) void handleRollSave(slot.refId as AbilityKey);
      else if (slot.kind === 'resource') {
        if (myCharacter?.classResource && myCharacter.classResource.current > 0) {
          void api
            .updateCharacter(myCharacter.id, {
              classResource: { ...myCharacter.classResource, current: myCharacter.classResource.current - 1 },
            })
            .then(syncHero);
        }
      } else if (slot.kind === 'macro' && slot.notation) {
        void handleQuickRoll(slot.notation, false, false, slot.label);
      }
    },
    // eslint-disable-next-line react-hooks/exhaustive-deps
    [myCharacter, campaign, targetedEnemyId],
  );

  // Global Keyboard Shortcuts: 1-9 hotbar, Q/E cycle dock tabs, Space end turn, Esc close modals
  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      const target = e.target as HTMLElement | null;
      const typing = target && ['INPUT', 'TEXTAREA', 'SELECT'].includes(target.tagName);
      if (e.key === 'Escape') {
        setMapExpanded(false);
        setJournalExpanded(false);
        setShowAudio(false);
        setShowLayoutMenu(false);
        return;
      }
      if (typing) return;

      if (e.key === 'q' || e.key === 'Q') {
        const idx = TAB_ORDER.indexOf(dockTab);
        setDockTab(TAB_ORDER[(idx - 1 + TAB_ORDER.length) % TAB_ORDER.length]);
      } else if (e.key === 'e' || e.key === 'E') {
        const idx = TAB_ORDER.indexOf(dockTab);
        setDockTab(TAB_ORDER[(idx + 1) % TAB_ORDER.length]);
      } else if (e.key === ' ' && campaign?.combat?.active) {
        e.preventDefault();
        void api.nextTurn(campaignId).then((r) => setCampaign(r.campaign));
      } else if (/^[1-9]$/.test(e.key) && myCharacter?.hotbar) {
        const slot = myCharacter.hotbar[Number(e.key) - 1];
        if (slot) handleTriggerHotbar(slot);
      }
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [dockTab, campaign?.combat?.active, campaignId, myCharacter, handleTriggerHotbar]);

  // Draggable Resizable Splitters
  const startDragX = (e: React.MouseEvent) => {
    e.preventDefault();
    const startX = e.clientX;
    const startPct = prefs.splitX;
    const onMove = (ev: MouseEvent) => {
      const deltaPct = ((ev.clientX - startX) / Math.max(1, window.innerWidth)) * 100;
      const next = Math.max(38, Math.min(76, prefs.preset === 'flipped' ? startPct - deltaPct : startPct + deltaPct));
      updatePrefs({ splitX: next });
    };
    const onUp = () => {
      window.removeEventListener('mousemove', onMove);
      window.removeEventListener('mouseup', onUp);
    };
    window.addEventListener('mousemove', onMove);
    window.addEventListener('mouseup', onUp);
  };

  const copyInvite = async () => {
    if (!campaign) return;
    try {
      await navigator.clipboard.writeText(`${window.location.origin}/?join=${campaign.inviteCode}`);
    } catch {
      // ignore
    }
    setCopied(true);
    window.setTimeout(() => setCopied(false), 1800);
  };

  if (!campaign) {
    return (
      <div className="flex min-h-[60vh] items-center justify-center">
        <p className="text-sm text-parchment-300">{error || 'Unrolling the chronicle...'}</p>
      </div>
    );
  }

  const mapNode = (
    <BattleMap
      map={campaign.battleMap}
      combat={campaign.combat}
      selectedTokenId={selectedTokenId}
      targetedEnemyId={targetedEnemyId}
      onSelectToken={setSelectedTokenId}
      onTargetEnemy={setTargetedEnemyId}
      onMoveToken={(tid, x, y, dash) =>
        void api.moveToken(campaignId, tid, x, y, dash).then((r) =>
          setCampaign((prev) => (prev ? { ...prev, battleMap: r.battleMap } : prev)),
        ).catch((err) => showNotice(err.message))
      }
      onGenerateMap={(biome: MapBiome) =>
        void api.generateMap(campaignId, biome).then((r) => setCampaign(r.campaign))
      }
      onStartCombat={() => {
        const enemyByBiome: Record<MapBiome, string> = {
          dungeon: 'goblin', crypt: 'skeleton', tavern: 'bandit', forest: 'dire_wolf', ruins: 'orc', cavern: 'cult_fanatic',
        };
        void api.startCombat(campaignId, {
          biome: campaign.battleMap.biome,
          enemies: [{ type: enemyByBiome[campaign.battleMap.biome] || 'goblin', count: 2 }],
        }).then((r) => setCampaign(r.campaign));
      }}
      onNextTurn={() => void api.nextTurn(campaignId).then((r) => { setCampaign(r.campaign); void loadCampaign(); })}
      onEndCombat={() => void api.endCombat(campaignId).then((r) => { setCampaign(r.campaign); void loadCampaign(); })}
      onUpdateTemplate={(payload: Partial<MapTemplate> & { clear?: boolean; removeId?: string }) =>
        void api.updateMapTemplate(campaignId, payload).then((r) =>
          setCampaign((prev) => (prev ? { ...prev, battleMap: r.battleMap } : prev)),
        )
      }
      onToggleDoor={(x, y) =>
        void api.toggleDoor(campaignId, x, y).then((r) =>
          setCampaign((prev) => (prev ? { ...prev, battleMap: r.battleMap } : prev)),
        )
      }
      onUpdateSettings={(payload: { customImageUrl?: string | null; ambientEffect?: AmbientEffect }) =>
        void api.updateMapSettings(campaignId, payload).then((r) =>
          setCampaign((prev) => (prev ? { ...prev, battleMap: r.battleMap } : prev)),
        )
      }
      onExpand={() => setMapExpanded(true)}
    />
  );

  const feedAndHotbarNode = (
    <div className="flex min-h-0 flex-1 flex-col gap-2">
      <AdventureFeed
        messages={messages}
        partyCharacters={partyCharacters}
        isOwner={campaign.ownerId === session.id}
        dmTyping={dmTyping}
        submitting={submitting}
        fontSize={prefs.fontSize}
        density={prefs.density}
        onSendAction={handleSendAction}
        onRollCheck={handleRollSkill}
        onQuickRoll={handleQuickRoll}
        onOpenJournal={() => setJournalExpanded(true)}
      />
      {myCharacter && (
        <ActionHotbar
          slots={myCharacter.hotbar ?? []}
          onTrigger={handleTriggerHotbar}
          onAddMacro={(label, notation) => {
            const next = [...(myCharacter.hotbar ?? []), { id: `hb_${Date.now()}`, label, kind: 'macro' as const, notation }].slice(0, 9);
            void api.updateCharacter(myCharacter.id, { hotbar: next }).then(syncHero);
          }}
          onRemove={(id) => {
            const next = (myCharacter.hotbar ?? []).filter((s) => s.id !== id);
            void api.updateCharacter(myCharacter.id, { hotbar: next }).then(syncHero);
          }}
        />
      )}
    </div>
  );

  const sidebarNode = (
    <CharacterSidebar
      tab={dockTab}
      onTabChange={setDockTab}
      character={myCharacter}
      campaign={campaign}
      notes={notes}
      presence={presence}
      targetedEnemyId={targetedEnemyId}
      onRollSkill={(s) => void handleRollSkill(s)}
      onRollSave={(a) => void handleRollSave(a)}
      onRest={(t) => void handleRest(t)}
      onAttack={(id) => void handleAttack(id)}
      onCastSpell={(id) => void handleCastSpell(id)}
      onAddItem={(name, category) => {
        if (!myCharacter) return;
        const nextInv = [...myCharacter.inventory, { id: `itm_${Date.now()}`, name, qty: 1, weight: 1, category }];
        void api.updateCharacter(myCharacter.id, { inventory: nextInv }).then(syncHero);
      }}
      onUpdateItem={(itemId, patch: Partial<InventoryItem>) => {
        if (!myCharacter) return;
        const nextInv = myCharacter.inventory.map((i) => (i.id === itemId ? { ...i, ...patch } : i));
        void api.updateCharacter(myCharacter.id, { inventory: nextInv }).then(syncHero);
      }}
      onDeleteItem={(itemId) => {
        if (!myCharacter) return;
        const nextInv = myCharacter.inventory.filter((i) => i.id !== itemId);
        void api.updateCharacter(myCharacter.id, { inventory: nextInv }).then(syncHero);
      }}
      onUpdatePortrait={(portraitUrl) => {
        if (!myCharacter) return;
        void api.updateCharacter(myCharacter.id, { portraitUrl, campaignId }).then(syncHero);
      }}
      onAdjustResource={(delta) => {
        if (!myCharacter?.classResource) return;
        const current = Math.max(0, Math.min(myCharacter.classResource.max, myCharacter.classResource.current + delta));
        void api.updateCharacter(myCharacter.id, { classResource: { ...myCharacter.classResource, current } }).then(syncHero);
      }}
      onAddCustomWeapon={(name, damageDice, damageType) => {
        if (!myCharacter) return;
        const next = [...myCharacter.weapons, { id: `w_${Date.now()}`, name, damageDice, damageType, ability: 'str' as const, rangeFeet: 5, properties: ['Homebrew'] }];
        void api.updateCharacter(myCharacter.id, { weapons: next }).then(syncHero);
      }}
      onAddCustomSpell={(name, level, damageDice) => {
        if (!myCharacter) return;
        const next = [...myCharacter.spells, { id: `sp_${Date.now()}`, name, level, school: 'Homebrew', castingTime: '1 action', rangeFeet: 60, description: 'Custom spell', damageDice, damageType: 'force', source: 'homebrew' as const }];
        void api.updateCharacter(myCharacter.id, { spells: next }).then(syncHero);
      }}
      onAddCustomFeature={(name, description) => {
        if (!myCharacter) return;
        const next = [...(myCharacter.customFeatures ?? []), { id: `ft_${Date.now()}`, name, description }];
        void api.updateCharacter(myCharacter.id, { customFeatures: next }).then(syncHero);
      }}
      onUpdateFlatBonuses={(patch) => {
        if (!myCharacter) return;
        const next = { ...(myCharacter.flatBonuses ?? {}), ...patch };
        void api.updateCharacter(myCharacter.id, { flatBonuses: next }).then(syncHero);
      }}
      onPinToHotbar={(label, kind, refId) => {
        if (!myCharacter) return;
        const next = [...(myCharacter.hotbar ?? []), { id: `hb_${Date.now()}`, label, kind, refId }].slice(0, 9);
        void api.updateCharacter(myCharacter.id, { hotbar: next }).then(syncHero);
      }}
      onApplyEffect={(eff) => {
        if (!myCharacter) return;
        void api.updateEffects(campaignId, { characterId: myCharacter.id, ...eff }).then((r) => {
          syncHero(r.character);
          setCampaign(r.campaign);
        });
      }}
      onRemoveEffect={(removeId) => {
        if (!myCharacter) return;
        void api.updateEffects(campaignId, { characterId: myCharacter.id, removeId }).then((r) => {
          syncHero(r.character);
          setCampaign(r.campaign);
        });
      }}
      onCreateNote={(payload: { category: JournalCategory; questTier?: 'main' | 'secondary'; title: string; bodyMd: string; pinned?: boolean; visibility?: 'party' | 'dm' }) =>
        void api.createNote(campaignId, payload).then((n) => setNotes((prev) => [n, ...prev]))
      }
      onUpdateNote={(id, patch) =>
        void api.updateNote(campaignId, id, patch).then((n) => setNotes((prev) => prev.map((x) => (x.id === id ? n : x))))
      }
      onDeleteNote={(id) =>
        void api.deleteNote(campaignId, id).then(() => setNotes((prev) => prev.filter((x) => x.id !== id)))
      }
      onExpandJournal={() => setJournalExpanded(true)}
    />
  );

  return (
    <div className="flex min-h-[calc(100vh-4.5rem)] flex-col gap-2.5 lg:h-[calc(100vh-4.5rem)]">
      {/* Slim TableForge Header */}
      <div className="panel-bevel relative flex flex-wrap items-center justify-between gap-2 px-3.5 py-2">
        <div className="flex items-center gap-2.5">
          <button
            type="button"
            onClick={onBack}
            className="rounded-lg border border-parchment-100/15 p-1.5 text-parchment-300 hover:border-rose-400 hover:text-parchment-50"
            aria-label="Back to dashboard"
          >
            <ArrowLeft size={15} />
          </button>
          <div>
            <div className="flex items-center gap-2">
              <h1 className="font-display text-sm font-bold text-parchment-50 sm:text-base">{campaign.title}</h1>
              <button
                type="button"
                onClick={() =>
                  void api
                    .updateCampaign(campaignId, { rulesEra: campaign.rulesEra === '2024' ? '2014' : '2024' })
                    .then(setCampaign)
                }
                className="rounded bg-burgundy-850 px-1.5 py-0.5 font-mono text-[10px] font-semibold text-rose-400 hover:bg-burgundy-600 hover:text-parchment-50"
                title="Toggle campaign 2014 / 2024 rules"
              >
                {campaign.rulesEra || '2014'}
              </button>
            </div>
            <p className="text-[10px] text-parchment-300">{campaign.currentScene}</p>
          </div>
        </div>

        <div className="flex flex-wrap items-center gap-1.5">
          {myCharacter && (
            <div className="hidden items-center gap-2 rounded-[2px] border border-parchment-100/18 bg-burgundy-950 px-3 py-1 font-mono text-[11px] text-parchment-100 xl:flex">
              <span className="text-rose-400">HP {myCharacter.hp}/{myCharacter.maxHp}</span>
              <span className="opacity-35">|</span>
              <span>Lv{myCharacter.level}</span>
              <span className="opacity-35">|</span>
              <span>{myCharacter.gold} gp</span>
            </div>
          )}

          <span className={`inline-flex items-center gap-1 rounded-[2px] border px-2 py-0.5 text-[10px] ${
            wsConnected ? 'border-emerald-500/40 bg-emerald-500/10 text-emerald-500' : 'border-parchment-100/15 text-parchment-400'
          }`}>
            {wsConnected ? <Wifi size={10} /> : <WifiOff size={10} />}
            {presence.length || 1}
          </span>

          <button
            type="button"
            onClick={() => setShowLayoutMenu((v) => !v)}
            className="btn-tactile hidden items-center gap-1 border border-parchment-100/18 bg-burgundy-850 px-2.5 py-1 text-[11px] text-parchment-100 hover:border-rose-400 lg:inline-flex"
            title="Workspace Layout"
          >
            <LayoutPanelLeft size={12} /> Layout
          </button>

          <button
            type="button"
            onClick={() => setShowAudio((v) => !v)}
            className="btn-tactile border border-parchment-100/18 bg-burgundy-850 p-1.5 text-parchment-100 hover:border-rose-400"
            title="3-Channel Audio Mixer"
            aria-label="Open audio mixer"
          >
            <Volume2 size={13} />
          </button>

          <button
            type="button"
            onClick={() => setShowMap((v) => !v)}
            className="btn-tactile hidden items-center gap-1 border border-parchment-100/18 bg-burgundy-850 px-2.5 py-1 text-[11px] text-parchment-100 hover:border-rose-400 lg:inline-flex"
          >
            <MapIcon size={12} />
            {showMap ? 'Hide Map' : 'Show Map'}
          </button>

          <button
            type="button"
            onClick={copyInvite}
            className="btn-tactile inline-flex items-center gap-1 border border-rose-400/45 bg-burgundy-600 px-2.5 py-1 font-mono text-[11px] font-semibold text-parchment-50 hover:bg-burgundy-500"
          >
            {copied ? <Check size={11} /> : <Copy size={11} />}
            {campaign.inviteCode}
          </button>
        </div>

        {/* Layout Preset Popover */}
        {showLayoutMenu && (
          <div className="panel-bevel absolute right-3 top-14 z-40 w-64 space-y-2.5 p-3.5 text-xs">
            <div className="flex items-center justify-between font-display text-xs font-semibold text-parchment-50">
              <span>Workspace Layout</span>
              <button type="button" onClick={() => setShowLayoutMenu(false)}><X size={13} /></button>
            </div>
            <div className="grid grid-cols-2 gap-1.5">
              {([
                ['classic', 'Classic'],
                ['tactician', 'Tactician'],
                ['storyteller', 'Storyteller'],
                ['flipped', 'Flipped'],
              ] as const).map(([id, lbl]) => (
                <button
                  key={id}
                  type="button"
                  onClick={() => {
                    if (id === 'storyteller') setShowMap(false);
                    else setShowMap(true);
                    updatePrefs({ preset: id });
                  }}
                  className={`rounded-lg px-2 py-1.5 text-[11px] font-semibold ${
                    prefs.preset === id ? 'bg-burgundy-600 text-parchment-50' : 'bg-burgundy-850 text-parchment-300'
                  }`}
                >
                  {lbl}
                </button>
              ))}
            </div>
            <div className="flex items-center justify-between">
              <span className="text-parchment-300">Font Size</span>
              <div className="flex gap-1">
                {(['sm', 'md', 'lg'] as const).map((sz) => (
                  <button
                    key={sz}
                    type="button"
                    onClick={() => updatePrefs({ fontSize: sz })}
                    className={`rounded px-2 py-0.5 text-[10px] font-bold uppercase ${
                      prefs.fontSize === sz ? 'bg-burgundy-600 text-parchment-50' : 'bg-burgundy-850 text-parchment-300'
                    }`}
                  >
                    {sz}
                  </button>
                ))}
              </div>
            </div>
            <div className="flex items-center justify-between">
              <span className="text-parchment-300">Density</span>
              <button
                type="button"
                onClick={() => updatePrefs({ density: prefs.density === 'compact' ? 'comfortable' : 'compact' })}
                className="rounded bg-burgundy-850 px-2.5 py-0.5 text-[10px] font-semibold capitalize text-rose-400"
              >
                {prefs.density}
              </button>
            </div>
          </div>
        )}
      </div>

      {error && (
        <div role="alert" className="rounded-xl border border-rose-500/40 bg-burgundy-600/25 px-4 py-1.5 text-xs text-parchment-50">
          {error}
        </div>
      )}

      {/* Mobile Tab Switcher */}
      <div className="panel-bevel grid grid-cols-3 gap-1 p-1 lg:hidden">
        {([
          ['feed', 'Story', MessageSquare],
          ['map', 'Map', MapIcon],
          ['sheet', 'Hero', Shield],
        ] as const).map(([id, label, Icon]) => (
          <button
            key={id}
            type="button"
            onClick={() => setMobilePane(id)}
            className={`btn-tactile flex items-center justify-center gap-1.5 py-2 font-display text-[11px] font-semibold uppercase tracking-wider ${
              mobilePane === id ? 'border border-rose-400/50 bg-burgundy-600 text-parchment-50' : 'text-parchment-300'
            }`}
          >
            <Icon size={13} /> {label}
          </button>
        ))}
      </div>

      {/* Desktop Customizable TableForge Layout */}
      <div className="hidden min-h-0 flex-1 lg:flex">
        {prefs.preset === 'storyteller' ? (
          <div className="mx-auto flex w-full max-w-4xl flex-1 min-h-0">{feedAndHotbarNode}</div>
        ) : (
          <div className={`flex flex-1 min-h-0 gap-1 ${prefs.preset === 'flipped' ? 'flex-row-reverse' : 'flex-row'}`}>
            {/* Primary Left Pane: Feed + Hotbar (or Tactician Map) */}
            <div className="flex min-h-0 min-w-0 flex-col" style={{ width: `${prefs.splitX}%` }}>
              {prefs.preset === 'tactician' ? mapNode : feedAndHotbarNode}
            </div>

            {/* Draggable Horizontal Splitter */}
            <div
              onMouseDown={startDragX}
              className="w-1.5 shrink-0 cursor-col-resize rounded-full bg-transparent transition hover:bg-rose-500/45"
              title="Drag to resize panes"
            />

            {/* Right Dock: Top Map + Bottom 5-Tab Info Dock */}
            <div className="flex min-h-0 min-w-0 flex-1 flex-col gap-2.5">
              {prefs.preset === 'tactician' ? (
                <div className="flex min-h-0 flex-1 flex-col gap-2 overflow-y-auto">
                  {feedAndHotbarNode}
                </div>
              ) : (
                <>
                  {showMap && (
                    <div className="shrink-0 max-h-[52%] overflow-y-auto">{mapNode}</div>
                  )}
                  <div className="min-h-0 flex-1">{sidebarNode}</div>
                </>
              )}
            </div>
          </div>
        )}
      </div>

      {/* Mobile View */}
      <div className="flex flex-1 flex-col lg:hidden">
        {mobilePane === 'feed' && feedAndHotbarNode}
        {mobilePane === 'map' && mapNode}
        {mobilePane === 'sheet' && sidebarNode}
      </div>

      {/* Modals */}
      <DiceRollOverlay
        rollEvent={activeDieOverlay}
        onDismiss={() => setActiveDieOverlay(null)}
      />

      {showAudio && (
        <AudioMixer
          onClose={() => setShowAudio(false)}
          onSyncParty={(p) => void api.syncAudio(campaignId, p)}
        />
      )}

      {mapExpanded && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center bg-black/85 p-4 backdrop-blur-sm"
          role="dialog"
          aria-modal="true"
        >
          <div className="max-h-[94vh] w-full max-w-5xl overflow-y-auto">
            <div className="mb-2 flex justify-end">
              <button
                type="button"
                onClick={() => setMapExpanded(false)}
                className="inline-flex items-center gap-1 rounded-lg bg-burgundy-600 px-3 py-1.5 text-xs font-semibold text-parchment-50"
              >
                <X size={14} /> Close Expanded Map
              </button>
            </div>
            {mapNode}
          </div>
        </div>
      )}

      {journalExpanded && (
        <JournalView
          campaignTitle={campaign.title}
          notes={notes}
          expanded={true}
          onToggleExpand={() => setJournalExpanded(false)}
          onCreate={(payload) =>
            void api.createNote(campaignId, payload).then((n) => setNotes((prev) => [n, ...prev]))
          }
          onUpdate={(id, patch) =>
            void api.updateNote(campaignId, id, patch).then((n) =>
              setNotes((prev) => prev.map((x) => (x.id === id ? n : x))),
            )
          }
          onDelete={(id) =>
            void api.deleteNote(campaignId, id).then(() =>
              setNotes((prev) => prev.filter((x) => x.id !== id)),
            )
          }
        />
      )}
    </div>
  );
}
