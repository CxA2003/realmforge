import { useRef } from 'react';
import type { Character } from '@realmforge/shared';
import { Camera, Heart, Plus, Shield, Sparkles, Trash2, Zap } from 'lucide-react';
import { api } from '../lib/api';
import { processImageFile } from '../lib/imageUpload';
import { abilityMod, CLASSES, fmtMod, ORIGIN_FEATS, RACES } from '../lib/srdData';
import { HeroCrest } from './Artwork';

export function HeroesView({
  heroes,
  onNewHero,
  onDeleteHero,
  onHeroUpdated,
}: {
  heroes: Character[];
  onNewHero: () => void;
  onDeleteHero: (id: string) => void;
  onHeroUpdated: (hero: Character) => void;
}) {
  const fileRefs = useRef<Record<string, HTMLInputElement | null>>({});

  const handleUploadPortrait = async (hero: Character, file: File | undefined) => {
    if (!file) return;
    try {
      const portraitUrl = await processImageFile(file, {
        maxWidth: 384,
        maxHeight: 384,
        square: true,
        quality: 0.85,
      });
      const updated = await api.updateCharacter(hero.id, { portraitUrl });
      onHeroUpdated(updated);
    } catch (err) {
      console.error('Portrait upload failed:', err);
    }
  };

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-end justify-between gap-4">
        <div>
          <h1 className="text-2xl font-bold text-parchment-100 sm:text-3xl">Hall of Heroes</h1>
          <p className="mt-1 text-sm text-parchment-400">
            14 species, 18 classes (5 homebrew), 31 backgrounds &amp; unfiltered custom hero portraits.
          </p>
        </div>
        <button
          onClick={onNewHero}
          className="btn-tactile inline-flex items-center gap-2 border border-rose-400/45 bg-burgundy-600 px-4 py-2.5 font-display text-xs font-semibold uppercase tracking-wider text-parchment-50 hover:bg-burgundy-500"
        >
          <Plus size={15} />
          Forge New Hero
        </button>
      </div>

      {heroes.length === 0 ? (
        <div className="rounded-2xl border border-dashed border-gold-500/30 bg-obsidian-850/70 p-12 text-center">
          <Sparkles className="mx-auto mb-3 text-gold-400" size={28} />
          <h2 className="text-lg font-semibold text-parchment-100">No Heroes Forged Yet</h2>
          <p className="mx-auto mt-1 max-w-md text-sm text-parchment-400">
            Build your first adventurer from 18 classes, upload any custom portrait, and carry them across every campaign.
          </p>
          <button
            onClick={onNewHero}
            className="mt-5 inline-flex items-center gap-2 rounded-xl bg-gold-500 px-5 py-2.5 text-sm font-semibold text-obsidian-950 hover:bg-gold-400"
          >
            <Plus size={16} />
            Create Your First Hero
          </button>
        </div>
      ) : (
        <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
          {heroes.map((h) => {
            const cls = CLASSES[h.classId];
            const race = RACES[h.race];
            return (
              <div
                key={h.id}
                className="panel-bevel group relative flex flex-col p-5 transition hover:border-rose-400/50"
              >
                <div className="flex items-start justify-between gap-3">
                  <div className="flex items-center gap-3">
                    <div className="relative">
                      <HeroCrest
                        classId={h.classId}
                        color={h.portraitColor}
                        size="lg"
                        name={h.name}
                        portraitUrl={h.portraitUrl}
                      />
                      <input
                        ref={(el) => {
                          fileRefs.current[h.id] = el;
                        }}
                        type="file"
                        accept="image/png,image/jpeg,image/webp,image/gif"
                        className="hidden"
                        onChange={(e) => void handleUploadPortrait(h, e.target.files?.[0])}
                      />
                      <button
                        type="button"
                        onClick={() => fileRefs.current[h.id]?.click()}
                        className="absolute -bottom-1 -right-1 flex h-6 w-6 items-center justify-center rounded-full border border-gold-400/60 bg-obsidian-900 text-gold-300 shadow hover:bg-gold-500 hover:text-obsidian-950"
                        title="Upload custom portrait"
                        aria-label={`Upload portrait for ${h.name}`}
                      >
                        <Camera size={11} />
                      </button>
                    </div>
                    <div className="min-w-0">
                      <h3 className="truncate text-lg font-semibold text-parchment-100">{h.name}</h3>
                      <p className="text-xs text-gold-300">
                        Lv {h.level} {race.name} {cls.name}
                      </p>
                      {h.subclass && (
                        <p className="text-[11px] text-parchment-400">{h.subclass}</p>
                      )}
                    </div>
                  </div>
                  <button
                    onClick={() => onDeleteHero(h.id)}
                    className="rounded-lg p-1.5 text-parchment-400 opacity-70 hover:bg-crimson-500/15 hover:text-crimson-500 hover:opacity-100"
                    title="Delete hero"
                    aria-label={`Delete ${h.name}`}
                  >
                    <Trash2 size={15} />
                  </button>
                </div>

                {(h.originFeat || h.classResource) && (
                  <div className="mt-3 flex flex-wrap gap-1.5">
                    {h.originFeat && ORIGIN_FEATS[h.originFeat] && (
                      <span className="rounded-full border border-arcane-500/35 bg-arcane-500/10 px-2 py-0.5 text-[10px] font-medium text-arcane-400">
                        {ORIGIN_FEATS[h.originFeat].name}
                      </span>
                    )}
                    {h.classResource && (
                      <span className="rounded-full border border-gold-500/35 bg-gold-500/10 px-2 py-0.5 text-[10px] font-medium text-gold-300">
                        {h.classResource.name}: {h.classResource.current}/{h.classResource.max}
                      </span>
                    )}
                  </div>
                )}

                <div className="mt-3 grid grid-cols-3 gap-2">
                  <div className="rounded-lg bg-obsidian-900/90 p-2 text-center">
                    <div className="flex items-center justify-center gap-1 text-[10px] uppercase text-parchment-400">
                      <Heart size={11} className="text-crimson-500" /> HP
                    </div>
                    <div className="font-mono text-sm font-semibold text-parchment-100 tabular-nums">
                      {h.hp}/{h.maxHp}
                    </div>
                  </div>
                  <div className="rounded-lg bg-obsidian-900/90 p-2 text-center">
                    <div className="flex items-center justify-center gap-1 text-[10px] uppercase text-parchment-400">
                      <Shield size={11} className="text-arcane-400" /> AC
                    </div>
                    <div className="font-mono text-sm font-semibold text-parchment-100 tabular-nums">
                      {h.armorClass}
                    </div>
                  </div>
                  <div className="rounded-lg bg-obsidian-900/90 p-2 text-center">
                    <div className="flex items-center justify-center gap-1 text-[10px] uppercase text-parchment-400">
                      <Zap size={11} className="text-gold-400" /> Init
                    </div>
                    <div className="font-mono text-sm font-semibold text-parchment-100 tabular-nums">
                      {fmtMod(abilityMod(h.abilities.dex) + (h.initiativeBonus ?? 0))}
                    </div>
                  </div>
                </div>

                <div className="mt-3 flex justify-between border-t border-obsidian-700/80 pt-3 font-mono text-[11px] text-parchment-400 tabular-nums">
                  <span>{h.xp} XP</span>
                  <span>{h.gold} gp</span>
                  <span>{h.spells.length > 0 ? `${h.spells.length} spells` : `${h.weapons.length} weapons`}</span>
                </div>

                {h.backstory && (
                  <p className="mt-2.5 line-clamp-2 text-xs leading-relaxed text-parchment-400">
                    {h.backstory}
                  </p>
                )}
              </div>
            );
          })}
        </div>
      )}
    </div>
  );
}
