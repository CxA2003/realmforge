import { useRef, useState } from 'react';
import type { Campaign, Character, CoverTheme, MapBiome, RulesEra } from '@realmforge/shared';
import { Check, Copy, ImagePlus, Link2, Plus, Sparkles, Trash2, Users, X } from 'lucide-react';
import { api } from '../lib/api';
import { processImageFile } from '../lib/imageUpload';
import { CLASSES, COVER_THEMES, MAP_BIOMES, RACES } from '../lib/srdData';
import { CampaignCover, DmPortrait, HeroCrest } from './Artwork';

export function Dashboard({
  playerId,
  playerName,
  campaigns,
  heroes,
  pendingJoinCode,
  onOpenCampaign,
  onNewHero,
  onCampaignCreatedOrJoined,
  onDeleteCampaign,
}: {
  playerId: string;
  playerName: string;
  campaigns: Campaign[];
  heroes: Character[];
  pendingJoinCode: string;
  onOpenCampaign: (id: string) => void;
  onNewHero: () => void;
  onCampaignCreatedOrJoined: (camp: Campaign) => void;
  onDeleteCampaign: (id: string) => Promise<void>;
}) {
  const [showNew, setShowNew] = useState(false);
  const [confirmDeleteCamp, setConfirmDeleteCamp] = useState<Campaign | null>(null);
  const [deleting, setDeleting] = useState(false);
  const [deleteError, setDeleteError] = useState('');
  const [joinCode, setJoinCode] = useState(pendingJoinCode);
  const [joinHeroId, setJoinHeroId] = useState(heroes[0]?.id || '');
  const [joinError, setJoinError] = useState('');
  const [joining, setJoining] = useState(false);
  const [copiedId, setCopiedId] = useState<string | null>(null);

  // New campaign state
  const [title, setTitle] = useState('');
  const [setting, setSetting] = useState('The Ashen Marches');
  const [tone, setTone] = useState('Dark heroic fantasy');
  const [coverTheme, setCoverTheme] = useState<CoverTheme>('dungeon');
  const [coverImageUrl, setCoverImageUrl] = useState<string | undefined>(undefined);
  const coverInputRef = useRef<HTMLInputElement>(null);
  const [biome, setBiome] = useState<MapBiome>('tavern');
  const [rulesEra, setRulesEra] = useState<RulesEra>('2024');
  const [turnMode, setTurnMode] = useState<'live' | 'async'>('live');
  const [selectedHeroId, setSelectedHeroId] = useState(heroes[0]?.id || '');
  const [openingHook, setOpeningHook] = useState('');
  const [generatingHook, setGeneratingHook] = useState(false);
  const [createError, setCreateError] = useState('');
  const [creating, setCreating] = useState(false);

  const effectiveHeroId = (id: string) =>
    heroes.some((h) => h.id === id) ? id : heroes[0]?.id || '';

  const copyInvite = async (e: React.MouseEvent, camp: Campaign) => {
    e.stopPropagation();
    const url = `${window.location.origin}/?join=${camp.inviteCode}`;
    try {
      await navigator.clipboard.writeText(url);
    } catch {
      // ignore clipboard fallback
    }
    setCopiedId(camp.id);
    window.setTimeout(() => setCopiedId(null), 1800);
  };

  const handleJoin = async (e: React.FormEvent) => {
    e.preventDefault();
    const heroId = effectiveHeroId(joinHeroId);
    if (!heroId) {
      setJoinError('Forge a hero first before joining a table.');
      return;
    }
    if (!joinCode.trim()) {
      setJoinError('Enter a 6-character invite code.');
      return;
    }
    setJoining(true);
    setJoinError('');
    try {
      const camp = await api.joinCampaign(joinCode.trim().toUpperCase(), heroId);
      setJoinCode('');
      onCampaignCreatedOrJoined(camp);
    } catch (err) {
      setJoinError(err instanceof Error ? err.message : 'Failed to join campaign.');
    } finally {
      setJoining(false);
    }
  };

  const handleGenerateHook = async () => {
    setGeneratingHook(true);
    setCreateError('');
    try {
      const res = await api.generateCampaignHook({
        title: title.trim() || 'Untitled Chronicle',
        setting,
        tone,
      });
      setOpeningHook(res.text);
    } catch (err) {
      setCreateError(err instanceof Error ? err.message : 'Could not generate hook.');
    } finally {
      setGeneratingHook(false);
    }
  };

  const handleCreate = async (e: React.FormEvent) => {
    e.preventDefault();
    const heroId = effectiveHeroId(selectedHeroId);
    if (!heroId) {
      setCreateError('Create a hero first to launch a campaign.');
      return;
    }
    if (!title.trim()) {
      setCreateError('Campaign title is required.');
      return;
    }
    setCreating(true);
    setCreateError('');
    try {
      const camp = await api.createCampaign({
        title: title.trim(),
        characterId: heroId,
        setting,
        tone,
        coverTheme,
        coverImageUrl,
        rulesEra,
        biome,
        turnMode,
        openingHook: openingHook.trim() || undefined,
      });
      setShowNew(false);
      setTitle('');
      setCoverImageUrl(undefined);
      setOpeningHook('');
      onCampaignCreatedOrJoined(camp);
    } catch (err) {
      setCreateError(err instanceof Error ? err.message : 'Could not create campaign.');
    } finally {
      setCreating(false);
    }
  };

  return (
    <div className="space-y-8">
      {/* Hero Banner */}
      <section className="panel-bevel relative overflow-hidden p-6 sm:p-8">
        <div className="flex flex-col justify-between gap-6 lg:flex-row lg:items-center">
          <div className="flex items-start gap-4">
            <DmPortrait />
            <div>
              <p className="text-xs font-semibold uppercase tracking-[0.2em] text-gold-400">
                Welcome back, {playerName}
              </p>
              <h1 className="mt-1 text-2xl font-bold text-parchment-100 sm:text-3xl">
                Your Adventure Table Awaits
              </h1>
              <p className="mt-1.5 max-w-xl text-sm text-parchment-400">
                Deterministic D&amp;D 5e rules, live tactical battle maps, and unlimited AI narration powered by Qwen on Cloudflare Workers.
              </p>
            </div>
          </div>

          <div className="flex flex-wrap gap-3">
            <button
              onClick={onNewHero}
              className="btn-tactile inline-flex items-center gap-2 border border-parchment-100/25 bg-burgundy-850 px-4 py-2.5 font-display text-xs font-semibold uppercase tracking-wider text-parchment-50 hover:border-rose-400"
            >
              <Plus size={15} />
              Forge Hero
            </button>
            <button
              onClick={() => {
                if (heroes.length === 0) {
                  onNewHero();
                } else {
                  setSelectedHeroId(effectiveHeroId(selectedHeroId));
                  setShowNew(true);
                }
              }}
              className="btn-tactile inline-flex items-center gap-2 border border-rose-400/45 bg-burgundy-600 px-5 py-2.5 font-display text-xs font-semibold uppercase tracking-wider text-parchment-50 hover:bg-burgundy-500"
            >
              <Sparkles size={15} />
              New Campaign
            </button>
          </div>
        </div>

        {/* Join by Invite Code Strip */}
        <form
          onSubmit={handleJoin}
          className="mt-6 flex flex-col gap-2.5 border-t border-obsidian-700/80 pt-5 sm:flex-row sm:items-center"
        >
          <div className="flex items-center gap-2 text-xs font-semibold uppercase tracking-wider text-parchment-400">
            <Link2 size={14} className="text-gold-400" />
            Join Friend&apos;s Table
          </div>
          <input
            type="text"
            value={joinCode}
            onChange={(e) => setJoinCode(e.target.value.toUpperCase())}
            placeholder="CODE (e.g. A7K9P2)"
            maxLength={8}
            className="w-full rounded-lg border border-obsidian-700 bg-obsidian-950 px-3 py-2 font-mono text-sm uppercase tracking-widest text-parchment-100 placeholder:normal-case placeholder:tracking-normal placeholder:text-parchment-400/50 sm:w-44"
          />
          {heroes.length > 0 && (
            <select
              value={effectiveHeroId(joinHeroId)}
              onChange={(e) => setJoinHeroId(e.target.value)}
              className="w-full rounded-lg border border-obsidian-700 bg-obsidian-950 px-3 py-2 text-sm text-parchment-100 sm:w-52"
              aria-label="Select hero to join with"
            >
              {heroes.map((h) => (
                <option key={h.id} value={h.id}>
                  {h.name} ({CLASSES[h.classId].name})
                </option>
              ))}
            </select>
          )}
          <button
            type="submit"
            disabled={joining}
            className="rounded-lg border border-gold-500/40 bg-gold-500/15 px-4 py-2 text-sm font-semibold text-gold-300 hover:bg-gold-500/25 disabled:opacity-50"
          >
            {joining ? 'Joining...' : 'Join Table'}
          </button>
          {joinError && <span className="text-xs text-crimson-500">{joinError}</span>}
        </form>
      </section>

      {/* Active Campaigns Grid */}
      <section className="space-y-4">
        <div className="flex items-center justify-between gap-4">
          <h2 className="section-rule flex-1 text-lg font-semibold text-parchment-50">Active Campaigns</h2>
          <span className="font-mono text-xs text-parchment-400">
            {campaigns.length} {campaigns.length === 1 ? 'chronicle' : 'chronicles'}
          </span>
        </div>

        {campaigns.length === 0 ? (
          <div className="rounded-2xl border border-dashed border-gold-500/25 bg-obsidian-850/60 p-10 text-center">
            <p className="text-sm text-parchment-400">
              {heroes.length === 0
                ? 'Step 1: Forge your first hero. Step 2: Launch a campaign and share the invite link with friends.'
                : 'No campaigns yet. Start a new adventure or paste a friend’s invite code above.'}
            </p>
          </div>
        ) : (
          <div className="grid gap-5 md:grid-cols-2 xl:grid-cols-3">
            {campaigns.map((camp) => (
              <div
                key={camp.id}
                onClick={() => onOpenCampaign(camp.id)}
                role="button"
                tabIndex={0}
                onKeyDown={(e) => {
                  if (e.key === 'Enter' || e.key === ' ') {
                    e.preventDefault();
                    onOpenCampaign(camp.id);
                  }
                }}
                className="panel-bevel group relative flex h-64 cursor-pointer flex-col justify-between overflow-hidden transition hover:-translate-y-0.5 hover:border-rose-400/60"
              >
                <div className="absolute inset-0">
                  <CampaignCover
                    theme={camp.coverTheme}
                    coverImageUrl={camp.coverImageUrl}
                    className="transition duration-500 group-hover:scale-105"
                  />
                  <div className="absolute inset-0 bg-gradient-to-t from-obsidian-950 via-obsidian-950/65 to-obsidian-950/20" />
                </div>

                {/* Top overlays */}
                <div className="relative flex items-start justify-between p-4">
                  <div className="flex flex-wrap gap-1.5">
                    <span
                      className={`rounded-full border px-2.5 py-0.5 text-[11px] font-medium backdrop-blur-sm ${
                        camp.combat?.active
                          ? 'border-crimson-500/50 bg-crimson-500/20 text-crimson-500'
                          : 'border-emerald-500/40 bg-emerald-500/15 text-emerald-500'
                      }`}
                    >
                      {camp.combat?.active ? `Combat R${camp.combat.round}` : camp.turnMode === 'async' ? 'Async' : 'Live Table'}
                    </span>
                    <span className="rounded-full border border-white/10 bg-black/40 px-2.5 py-0.5 font-mono text-[11px] text-gold-300 backdrop-blur-sm">
                      {camp.inviteCode}
                    </span>
                  </div>

                  <div className="flex items-center gap-1.5">
                    <button
                      type="button"
                      onClick={(e) => copyInvite(e, camp)}
                      className="inline-flex items-center gap-1 rounded-[2px] border border-white/15 bg-black/55 px-2.5 py-1 text-[11px] font-medium text-parchment-200 backdrop-blur-sm hover:border-gold-400/60 hover:text-gold-300"
                      title="Copy invite link"
                    >
                      {copiedId === camp.id ? <Check size={12} className="text-emerald-500" /> : <Copy size={12} />}
                      {copiedId === camp.id ? 'Copied' : 'Invite'}
                    </button>
                    {camp.ownerId === playerId && (
                      <button
                        type="button"
                        onClick={(e) => {
                          e.stopPropagation();
                          setDeleteError('');
                          setConfirmDeleteCamp(camp);
                        }}
                        className="inline-flex items-center justify-center rounded-[2px] border border-rose-500/40 bg-black/55 p-1.5 text-parchment-300 backdrop-blur-sm hover:border-rose-400 hover:bg-burgundy-600/80 hover:text-parchment-50"
                        title="Delete campaign"
                        aria-label={`Delete ${camp.title}`}
                      >
                        <Trash2 size={12} />
                      </button>
                    )}
                  </div>
                </div>

                {/* Bottom metadata */}
                <div className="relative p-5">
                  <p className="text-[11px] font-medium uppercase tracking-wider text-gold-400">
                    {camp.currentScene}
                  </p>
                  <h3 className="mt-0.5 text-xl font-bold text-parchment-100">{camp.title}</h3>
                  <div className="mt-3 flex items-center justify-between gap-2">
                    <div className="flex items-center gap-1.5 text-xs text-parchment-300">
                      <Users size={13} className="text-gold-400" />
                      <span>
                        {camp.members.length} {camp.members.length === 1 ? 'hero' : 'heroes'}
                      </span>
                      <span className="text-parchment-400">
                        · {camp.members.map((m) => m.characterName).slice(0, 2).join(', ')}
                      </span>
                    </div>
                    <span className="text-xs font-semibold text-gold-300 group-hover:underline">
                      Enter →
                    </span>
                  </div>
                </div>
              </div>
            ))}
          </div>
        )}
      </section>

      {/* Heroes Quick Strip */}
      {heroes.length > 0 && (
        <section className="space-y-3">
          <h2 className="text-lg font-semibold text-parchment-100">Your Roster</h2>
          <div className="flex gap-3 overflow-x-auto pb-2">
            {heroes.map((h) => (
              <div
                key={h.id}
                className="flex min-w-[230px] items-center gap-3 rounded-xl border border-obsidian-700 bg-obsidian-850/90 p-3"
              >
                <HeroCrest
                  classId={h.classId}
                  color={h.portraitColor}
                  size="sm"
                  name={h.name}
                  portraitUrl={h.portraitUrl}
                />
                <div className="min-w-0">
                  <div className="truncate text-sm font-semibold text-parchment-100">{h.name}</div>
                  <div className="text-xs text-parchment-400">
                    Lv{h.level} {RACES[h.race].name} {CLASSES[h.classId].name} · HP {h.hp}/{h.maxHp}
                  </div>
                </div>
              </div>
            ))}
          </div>
        </section>
      )}

      {/* New Campaign Modal */}
      {showNew && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center bg-black/80 p-4 backdrop-blur-sm"
          role="dialog"
          aria-modal="true"
          aria-labelledby="new-campaign-title"
        >
          <form
            onSubmit={handleCreate}
            className="panel-bevel max-h-[92vh] w-full max-w-lg overflow-y-auto p-6"
          >
            <div className="mb-4 flex items-center justify-between">
              <h2 id="new-campaign-title" className="text-xl font-semibold text-gold-300">
                Launch New Campaign
              </h2>
              <button
                type="button"
                onClick={() => setShowNew(false)}
                className="rounded-lg p-2 text-parchment-400 hover:bg-obsidian-750"
                aria-label="Close new campaign modal"
              >
                <X size={18} />
              </button>
            </div>

            {createError && (
              <div className="mb-3 rounded-lg border border-crimson-500/40 bg-crimson-500/10 px-3 py-2 text-xs text-crimson-500">
                {createError}
              </div>
            )}

            <div className="space-y-3.5">
              <label className="block space-y-1">
                <span className="text-xs font-medium text-parchment-300">Campaign Title</span>
                <input
                  type="text"
                  value={title}
                  onChange={(e) => setTitle(e.target.value)}
                  placeholder="e.g. Shadows of Ironhold"
                  maxLength={64}
                  className="w-full rounded-lg border border-obsidian-700 bg-obsidian-950 px-3 py-2 text-sm text-parchment-100"
                />
              </label>

              <label className="block space-y-1">
                <span className="text-xs font-medium text-parchment-300">Starting Hero</span>
                <select
                  value={effectiveHeroId(selectedHeroId)}
                  onChange={(e) => setSelectedHeroId(e.target.value)}
                  className="w-full rounded-lg border border-obsidian-700 bg-obsidian-950 px-3 py-2 text-sm text-parchment-100"
                >
                  {heroes.map((h) => (
                    <option key={h.id} value={h.id}>
                      {h.name} — Lv{h.level} {RACES[h.race].name} {CLASSES[h.classId].name}
                    </option>
                  ))}
                </select>
              </label>

              <div className="grid gap-3 sm:grid-cols-2">
                <label className="block space-y-1">
                  <span className="text-xs font-medium text-parchment-300">Setting</span>
                  <input
                    type="text"
                    value={setting}
                    onChange={(e) => setSetting(e.target.value)}
                    className="w-full rounded-lg border border-obsidian-700 bg-obsidian-950 px-3 py-2 text-sm text-parchment-100"
                  />
                </label>
                <label className="block space-y-1">
                  <span className="text-xs font-medium text-parchment-300">Tone</span>
                  <input
                    type="text"
                    value={tone}
                    onChange={(e) => setTone(e.target.value)}
                    className="w-full rounded-lg border border-obsidian-700 bg-obsidian-950 px-3 py-2 text-sm text-parchment-100"
                  />
                </label>
              </div>

              <div className="grid gap-3 sm:grid-cols-3">
                <label className="block space-y-1">
                  <span className="text-xs font-medium text-parchment-300">Cover Theme</span>
                  <select
                    value={coverTheme}
                    onChange={(e) => setCoverTheme(e.target.value as CoverTheme)}
                    className="w-full rounded-lg border border-obsidian-700 bg-obsidian-950 px-2.5 py-2 text-xs text-parchment-100"
                  >
                    {COVER_THEMES.map((t) => (
                      <option key={t.id} value={t.id}>{t.label}</option>
                    ))}
                  </select>
                </label>
                <label className="block space-y-1">
                  <span className="text-xs font-medium text-parchment-300">Opening Map</span>
                  <select
                    value={biome}
                    onChange={(e) => setBiome(e.target.value as MapBiome)}
                    className="w-full rounded-lg border border-obsidian-700 bg-obsidian-950 px-2.5 py-2 text-xs text-parchment-100"
                  >
                    {MAP_BIOMES.map((b) => (
                      <option key={b.id} value={b.id}>{b.label}</option>
                    ))}
                  </select>
                </label>
                <label className="block space-y-1">
                  <span className="text-xs font-medium text-parchment-300">Rules Era</span>
                  <select
                    value={rulesEra}
                    onChange={(e) => setRulesEra(e.target.value as RulesEra)}
                    className="w-full rounded-lg border border-obsidian-700 bg-obsidian-950 px-2.5 py-2 text-xs text-parchment-100"
                  >
                    <option value="2024">2024 Rules</option>
                    <option value="2014">2014 Classic</option>
                  </select>
                </label>
                <label className="block space-y-1">
                  <span className="text-xs font-medium text-parchment-300">Play Mode</span>
                  <select
                    value={turnMode}
                    onChange={(e) => setTurnMode(e.target.value as 'live' | 'async')}
                    className="w-full rounded-lg border border-obsidian-700 bg-obsidian-950 px-2.5 py-2 text-xs text-parchment-100"
                  >
                    <option value="live">Live Sync</option>
                    <option value="async">Async Turns</option>
                  </select>
                </label>
              </div>

              {/* Custom Cover Image Upload */}
              <div className="flex flex-wrap items-center justify-between gap-2 rounded-xl border border-dashed border-gold-500/30 bg-obsidian-900/60 p-2.5">
                <div className="flex items-center gap-2.5">
                  <div className="h-10 w-16 overflow-hidden rounded-md border border-obsidian-700 bg-obsidian-950">
                    <CampaignCover theme={coverTheme} coverImageUrl={coverImageUrl} />
                  </div>
                  <div className="text-[11px] text-parchment-300">
                    Custom Cover Art (no filter)
                  </div>
                </div>
                <div className="flex items-center gap-1.5">
                  <input
                    ref={coverInputRef}
                    type="file"
                    accept="image/png,image/jpeg,image/webp,image/gif"
                    className="hidden"
                    onChange={async (e) => {
                      const f = e.target.files?.[0];
                      if (!f) return;
                      try {
                        const url = await processImageFile(f, { maxWidth: 900, maxHeight: 500, quality: 0.82 });
                        setCoverImageUrl(url);
                      } catch (err) {
                        setCreateError(err instanceof Error ? err.message : 'Invalid cover image.');
                      }
                    }}
                  />
                  <button
                    type="button"
                    onClick={() => coverInputRef.current?.click()}
                    className="inline-flex items-center gap-1 rounded-md border border-gold-500/40 bg-gold-500/15 px-2.5 py-1 text-[11px] font-semibold text-gold-300 hover:bg-gold-500/25"
                  >
                    <ImagePlus size={12} />
                    {coverImageUrl ? 'Change' : 'Upload'}
                  </button>
                  {coverImageUrl && (
                    <button
                      type="button"
                      onClick={() => setCoverImageUrl(undefined)}
                      className="rounded-md p-1 text-parchment-400 hover:text-crimson-500"
                      aria-label="Remove cover image"
                    >
                      <Trash2 size={13} />
                    </button>
                  )}
                </div>
              </div>

              <div>
                <div className="mb-1 flex items-center justify-between">
                  <span className="text-xs font-medium text-parchment-300">Opening Hook (optional)</span>
                  <button
                    type="button"
                    disabled={generatingHook}
                    onClick={handleGenerateHook}
                    className="inline-flex items-center gap-1 rounded-md border border-arcane-500/40 bg-arcane-500/15 px-2 py-0.5 text-[11px] font-medium text-arcane-400 hover:bg-arcane-500/25"
                  >
                    <Sparkles size={12} />
                    {generatingHook ? 'Generating...' : 'AI Generate'}
                  </button>
                </div>
                <textarea
                  rows={3}
                  value={openingHook}
                  onChange={(e) => setOpeningHook(e.target.value)}
                  placeholder="Leave blank for an atmospheric intro woven automatically..."
                  className="w-full rounded-lg border border-obsidian-700 bg-obsidian-950 px-3 py-2 text-xs text-parchment-100 placeholder:text-parchment-400/50"
                />
              </div>
            </div>

            <div className="mt-5 flex justify-end gap-2 border-t border-obsidian-700 pt-4">
              <button
                type="button"
                onClick={() => setShowNew(false)}
                className="rounded-lg border border-obsidian-700 px-4 py-2 text-sm text-parchment-300 hover:bg-obsidian-800"
              >
                Cancel
              </button>
              <button
                type="submit"
                disabled={creating}
                className="rounded-lg bg-gold-500 px-5 py-2 text-sm font-semibold text-obsidian-950 hover:bg-gold-400 disabled:opacity-60"
              >
                {creating ? 'Creating...' : 'Create Campaign'}
              </button>
            </div>
          </form>
        </div>
      )}
      {/* Delete Campaign Confirmation Modal */}
      {confirmDeleteCamp && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center bg-black/80 p-4 backdrop-blur-sm"
          role="dialog"
          aria-modal="true"
          aria-labelledby="delete-campaign-title"
          onClick={() => !deleting && setConfirmDeleteCamp(null)}
        >
          <div
            className="panel-bevel w-full max-w-md p-6"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="mb-3 flex items-start justify-between gap-3">
              <div>
                <h2 id="delete-campaign-title" className="text-lg font-semibold text-parchment-50">
                  Delete Campaign?
                </h2>
                <p className="mt-1 font-prose text-sm text-parchment-300">
                  This permanently erases <strong className="text-parchment-50">{confirmDeleteCamp.title}</strong> along with its feed history, journal entries, and party membership.
                </p>
              </div>
              <button
                type="button"
                disabled={deleting}
                onClick={() => setConfirmDeleteCamp(null)}
                className="rounded-[2px] p-1.5 text-parchment-400 hover:bg-burgundy-850"
                aria-label="Close delete confirmation"
              >
                <X size={16} />
              </button>
            </div>

            {deleteError && (
              <div className="mb-3 rounded-[2px] border border-rose-500/45 bg-burgundy-600/20 px-3 py-2 text-xs text-rose-300">
                {deleteError}
              </div>
            )}

            <div className="mt-5 flex justify-end gap-2 border-t border-parchment-100/15 pt-4">
              <button
                type="button"
                disabled={deleting}
                onClick={() => setConfirmDeleteCamp(null)}
                className="btn-tactile border border-parchment-100/20 bg-burgundy-850 px-4 py-2 text-xs font-semibold text-parchment-200 hover:text-parchment-50"
              >
                Cancel
              </button>
              <button
                type="button"
                disabled={deleting}
                onClick={async () => {
                  setDeleting(true);
                  setDeleteError('');
                  try {
                    await onDeleteCampaign(confirmDeleteCamp.id);
                    setConfirmDeleteCamp(null);
                  } catch (err) {
                    setDeleteError(err instanceof Error ? err.message : 'Failed to delete campaign.');
                  } finally {
                    setDeleting(false);
                  }
                }}
                className="btn-tactile inline-flex items-center gap-1.5 border border-rose-400/50 bg-burgundy-600 px-4 py-2 text-xs font-semibold text-parchment-50 hover:bg-burgundy-500 disabled:opacity-60"
              >
                <Trash2 size={13} />
                {deleting ? 'Deleting...' : 'Delete Permanently'}
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
