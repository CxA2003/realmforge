import { useMemo, useState } from 'react';
import type { CampaignNote, JournalCategory } from '@realmforge/shared';
import {
  BookOpen,
  CheckCircle2,
  CircleDot,
  Download,
  Eye,
  EyeOff,
  Lock,
  Maximize2,
  Pin,
  Plus,
  Search,
  Sparkles,
  Trash2,
  X,
} from 'lucide-react';
import { CornerFlourishes, WaxSeal } from './Artwork';

const CATEGORY_LABELS: Record<JournalCategory, string> = {
  quest: 'Quest',
  npc: 'NPC',
  location: 'Location',
  clue: 'Clue',
  faction: 'Faction',
  lore: 'Lore',
};

function renderWithWikilinks(
  text: string,
  notes: CampaignNote[],
  onSelect: (id: string) => void,
) {
  const parts = text.split(/(\[\[[^\]]+\]\])/g);
  return parts.map((part, idx) => {
    const match = /^\[\[([^\]]+)\]\]$/.exec(part);
    if (!match) return <span key={idx}>{part}</span>;
    const targetTitle = match[1].trim().toLowerCase();
    const hit = notes.find((n) => n.title.toLowerCase() === targetTitle);
    return (
      <button
        key={idx}
        type="button"
        onClick={() => hit && onSelect(hit.id)}
        className={`font-semibold underline decoration-burgundy-600/60 underline-offset-2 ${
          hit ? 'text-burgundy-600 hover:text-rose-600' : 'text-parchment-900/60'
        }`}
      >
        {match[1]}
      </button>
    );
  });
}

export function JournalView({
  campaignTitle,
  notes,
  expanded,
  onToggleExpand,
  onCreate,
  onUpdate,
  onDelete,
}: {
  campaignTitle: string;
  notes: CampaignNote[];
  expanded: boolean;
  onToggleExpand: () => void;
  onCreate: (payload: {
    category: JournalCategory;
    questTier?: 'main' | 'secondary';
    title: string;
    bodyMd: string;
    pinned?: boolean;
    visibility?: 'party' | 'dm';
  }) => void;
  onUpdate: (id: string, patch: Partial<CampaignNote>) => void;
  onDelete: (id: string) => void;
}) {
  const [subTab, setSubTab] = useState<'main' | 'secondary' | 'wiki'>('main');
  const [query, setQuery] = useState('');
  const [selectedId, setSelectedId] = useState<string | null>(notes[0]?.id ?? null);
  const [creating, setCreating] = useState(false);
  const [draftTitle, setDraftTitle] = useState('');
  const [draftBody, setDraftBody] = useState('');
  const [draftCat, setDraftCat] = useState<JournalCategory>('quest');

  const filtered = useMemo(() => {
    const q = query.trim().toLowerCase();
    return notes.filter((n) => {
      if (subTab === 'main' && !(n.category === 'quest' && n.questTier === 'main')) return false;
      if (subTab === 'secondary' && !(n.category === 'quest' && n.questTier !== 'main')) return false;
      if (subTab === 'wiki' && n.category === 'quest') return false;
      if (!q) return true;
      return (
        n.title.toLowerCase().includes(q) ||
        n.bodyMd.toLowerCase().includes(q) ||
        n.tags.some((t) => t.toLowerCase().includes(q))
      );
    });
  }, [notes, subTab, query]);

  const activeNote =
    notes.find((n) => n.id === selectedId) || filtered[0] || notes[0] || null;

  const exportMarkdown = () => {
    const md = [
      `# ${campaignTitle} — Chronicle Journal`,
      '',
      ...notes.flatMap((n) => [
        `## [${CATEGORY_LABELS[n.category]}] ${n.title} (${n.status})`,
        n.tags.length ? `Tags: ${n.tags.map((t) => `#${t}`).join(' ')}` : '',
        '',
        n.bodyMd,
        '',
        '---',
        '',
      ]),
    ].join('\n');
    const blob = new Blob([md], { type: 'text/markdown' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `${campaignTitle.toLowerCase().replace(/[^a-z0-9]+/g, '-')}-journal.md`;
    a.click();
    URL.revokeObjectURL(url);
  };

  const submitCreate = (e: React.FormEvent) => {
    e.preventDefault();
    if (!draftTitle.trim()) return;
    onCreate({
      category: draftCat,
      questTier: draftCat === 'quest' ? (subTab === 'main' ? 'main' : 'secondary') : undefined,
      title: draftTitle.trim(),
      bodyMd: draftBody.trim() || 'Details yet to be uncovered.',
      pinned: draftCat === 'quest' && subTab === 'main',
    });
    setDraftTitle('');
    setDraftBody('');
    setCreating(false);
  };

  const sealEmblemFor = (cat: JournalCategory): 'quill' | 'crown' | 'flame' | 'eye' => {
    if (cat === 'quest') return 'crown';
    if (cat === 'npc' || cat === 'faction') return 'eye';
    if (cat === 'clue') return 'flame';
    return 'quill';
  };

  const body = (
    <div className={`flex flex-col gap-3 ${expanded ? 'h-full' : ''}`}>
      {/* Header Controls */}
      <div className="flex flex-wrap items-center justify-between gap-2">
        <div className="flex items-center gap-1">
          {([
            ['main', 'Main Story'],
            ['secondary', 'Secondary'],
            ['wiki', 'Wiki'],
          ] as const).map(([id, label]) => (
            <button
              key={id}
              type="button"
              onClick={() => setSubTab(id)}
              className={`btn-tactile border px-2.5 py-1 font-display text-[10px] font-semibold uppercase tracking-wider ${
                subTab === id
                  ? 'border-rose-400/50 bg-burgundy-600 text-parchment-50'
                  : 'border-parchment-100/16 bg-burgundy-850 text-parchment-300 hover:text-parchment-50'
              }`}
            >
              {label}
            </button>
          ))}
        </div>

        <div className="flex items-center gap-1.5">
          <button
            type="button"
            onClick={() => setCreating((v) => !v)}
            className="btn-tactile inline-flex items-center gap-1 border border-rose-400/45 bg-burgundy-600 px-2.5 py-1 text-[11px] font-semibold text-parchment-50 hover:bg-burgundy-500"
          >
            <Plus size={12} />
            New
          </button>
          <button
            type="button"
            onClick={exportMarkdown}
            className="btn-tactile border border-parchment-100/16 bg-burgundy-850 p-1.5 text-parchment-300 hover:text-parchment-50"
            title="Export Journal as Markdown"
            aria-label="Export Journal as Markdown"
          >
            <Download size={13} />
          </button>
          {!expanded ? (
            <button
              type="button"
              onClick={onToggleExpand}
              className="btn-tactile border border-parchment-100/16 bg-burgundy-850 p-1.5 text-parchment-300 hover:text-rose-400"
              title="Open Manuscript Dossier"
              aria-label="Open full manuscript journal"
            >
              <Maximize2 size={13} />
            </button>
          ) : (
            <button
              type="button"
              onClick={onToggleExpand}
              className="btn-tactile border border-parchment-100/16 bg-burgundy-850 p-1.5 text-parchment-300 hover:text-parchment-50"
              aria-label="Close full manuscript journal"
            >
              <X size={15} />
            </button>
          )}
        </div>
      </div>

      {/* Create Form */}
      {creating && (
        <form
          onSubmit={submitCreate}
          className="panel-bevel space-y-2 p-3"
        >
          <div className="grid gap-2 sm:grid-cols-[1fr_130px]">
            <input
              type="text"
              value={draftTitle}
              onChange={(e) => setDraftTitle(e.target.value)}
              placeholder="Entry title (e.g. Captain Vane)"
              className="rounded-[2px] border border-parchment-100/20 bg-burgundy-950 px-2.5 py-1.5 text-xs text-parchment-50"
            />
            <select
              value={draftCat}
              onChange={(e) => setDraftCat(e.target.value as JournalCategory)}
              className="rounded-[2px] border border-parchment-100/20 bg-burgundy-950 px-2 py-1.5 text-xs text-parchment-50"
            >
              {(Object.keys(CATEGORY_LABELS) as JournalCategory[]).map((c) => (
                <option key={c} value={c}>{CATEGORY_LABELS[c]}</option>
              ))}
            </select>
          </div>
          <textarea
            rows={2}
            value={draftBody}
            onChange={(e) => setDraftBody(e.target.value)}
            placeholder="Write facts, clues, or use [[Entry Title]] wikilinks..."
            className="w-full rounded-[2px] border border-parchment-100/20 bg-burgundy-950 px-2.5 py-1.5 text-xs text-parchment-50"
          />
          <div className="flex justify-end gap-2">
            <button
              type="button"
              onClick={() => setCreating(false)}
              className="px-2 py-1 text-xs text-parchment-300 hover:text-parchment-50"
            >
              Cancel
            </button>
            <button
              type="submit"
              className="btn-tactile border border-rose-400/45 bg-burgundy-600 px-3 py-1 text-xs font-semibold text-parchment-50"
            >
              Save Entry
            </button>
          </div>
        </form>
      )}

      {/* Search */}
      <div className="relative">
        <Search size={13} className="absolute left-2.5 top-2 text-parchment-400" />
        <input
          type="text"
          value={query}
          onChange={(e) => setQuery(e.target.value)}
          placeholder="Search quests, NPCs, clues..."
          className="w-full rounded-[2px] border border-parchment-100/18 bg-burgundy-950 py-1.5 pl-8 pr-3 text-xs text-parchment-50 shadow-[inset_0_2px_4px_rgba(0,0,0,0.45)] placeholder:text-parchment-400/60"
        />
      </div>

      {/* Chapter Index + Unrolled Parchment Scroll Dossier */}
      <div className={`grid gap-4 ${expanded ? 'min-h-0 flex-1 md:grid-cols-[260px_1fr]' : 'grid-cols-1'}`}>
        {/* Left Sharp-Edged Index */}
        <div className={`space-y-1.5 overflow-y-auto pr-1 ${expanded ? '' : 'max-h-36'}`}>
          {filtered.map((n) => {
            const active = activeNote?.id === n.id;
            return (
              <button
                key={n.id}
                type="button"
                onClick={() => setSelectedId(n.id)}
                className={`flex w-full items-center justify-between gap-2 rounded-[3px] border px-3 py-2 text-left transition ${
                  active
                    ? 'border-parchment-100/25 border-l-[3px] border-l-rose-500 bg-burgundy-800 text-parchment-50'
                    : 'border-parchment-100/12 bg-burgundy-850/75 text-parchment-300 hover:border-parchment-100/25'
                }`}
              >
                <div className="min-w-0">
                  <div className="flex items-center gap-1.5">
                    {n.pinned && <Pin size={10} className="text-rose-400" />}
                    <span className="truncate font-display text-[11.5px] font-semibold tracking-wide">
                      {n.title}
                    </span>
                  </div>
                  <div className="mt-0.5 flex items-center gap-1.5 font-mono text-[9.5px] text-parchment-400">
                    <span className="uppercase">{CATEGORY_LABELS[n.category]}</span>
                    {n.autoUpdated && (
                      <span className="inline-flex items-center gap-0.5 text-rose-400">
                        <Sparkles size={9} /> Auto
                      </span>
                    )}
                  </div>
                </div>
                {n.tracked && (
                  <span className="shrink-0 border border-rose-400/50 bg-burgundy-600 px-1.5 py-0.5 font-display text-[8.5px] font-bold uppercase tracking-wider text-parchment-50">
                    Track
                  </span>
                )}
              </button>
            );
          })}

          {expanded && subTab === 'main' && (
            <div className="flex items-center gap-2 rounded-[3px] border border-dashed border-parchment-100/18 bg-burgundy-950/60 px-3 py-2 font-prose text-xs italic text-parchment-400">
              <Lock size={12} />
              <span>Chapter II — Sealed</span>
            </div>
          )}

          {filtered.length === 0 && (
            <p className="py-3 text-center font-prose text-xs italic text-parchment-400">
              No entries inscribed in this section yet.
            </p>
          )}
        </div>

        {/* Right Unrolled Parchment Scroll resting on the dark table */}
        {activeNote && (
          <div className="relative flex min-h-0 flex-col pt-1">
            {expanded && <div className="scroll-rod z-10 mx-1" aria-hidden="true" />}

            <article className="parchment-sheet relative flex flex-1 flex-col overflow-y-auto p-2">
              {expanded && <CornerFlourishes variant="parchment" />}

              {/* Overhanging Irregular Melted Organic SVG Wax Seal */}
              <div className="pointer-events-none absolute -right-2 -top-2 z-20 -rotate-6 sm:right-2 sm:top-2">
                <WaxSeal
                  size={expanded ? 58 : 48}
                  emblem={sealEmblemFor(activeNote.category)}
                  title={`${CATEGORY_LABELS[activeNote.category]} Wax Seal`}
                />
              </div>

              <div className="vellum-inner-frame flex flex-1 flex-col p-4 sm:p-5">
                <div className="pr-14">
                  <div className="flex flex-wrap items-center gap-1.5">
                    <span className="bg-burgundy-600 px-2 py-0.5 font-display text-[9.5px] font-bold uppercase tracking-[0.14em] text-parchment-50">
                      {CATEGORY_LABELS[activeNote.category]}
                    </span>
                    <span className="border border-burgundy-600/35 bg-parchment-50 px-2 py-0.5 font-mono text-[9.5px] font-semibold uppercase text-parchment-900">
                      {activeNote.status}
                    </span>
                    {activeNote.autoUpdated && (
                      <span className="inline-flex items-center gap-1 border border-burgundy-600/25 bg-rose-500/15 px-2 py-0.5 text-[9.5px] font-semibold text-burgundy-600">
                        <Sparkles size={9} /> Auto-updated
                      </span>
                    )}
                  </div>
                  <h3 className="mt-2 font-display text-xl font-bold tracking-wide text-parchment-900 sm:text-2xl">
                    {activeNote.title}
                  </h3>
                </div>

                <div className="ornament-divider-ink my-3">
                  <span className="text-[10px] text-burgundy-600/70">◆</span>
                </div>

                <p className="whitespace-pre-wrap font-prose text-sm leading-[1.7] text-parchment-900/95 sm:text-[15px]">
                  {renderWithWikilinks(activeNote.bodyMd, notes, (id) => setSelectedId(id))}
                </p>

                {/* Objectives Checklist */}
                {activeNote.objectives && activeNote.objectives.length > 0 && (
                  <div className="mt-4">
                    <div className="ornament-divider-ink mb-2.5">
                      <span className="font-display text-[9.5px] font-bold uppercase tracking-[0.16em] text-burgundy-600">
                        Objectives
                      </span>
                    </div>
                    <div className="space-y-1">
                      {activeNote.objectives.map((obj) => (
                        <button
                          key={obj.id}
                          type="button"
                          onClick={() => {
                            const next = activeNote.objectives!.map((o) =>
                              o.id === obj.id
                                ? { ...o, status: (o.status === 'done' ? 'active' : 'done') as 'done' | 'active' }
                                : o,
                            );
                            onUpdate(activeNote.id, { objectives: next });
                          }}
                          className="flex w-full items-center gap-2 rounded-[2px] px-2 py-1 text-left font-prose text-xs text-parchment-900 hover:bg-burgundy-600/10"
                        >
                          {obj.status === 'done' ? (
                            <CheckCircle2 size={14} className="shrink-0 text-emerald-700" />
                          ) : obj.status === 'active' ? (
                            <CircleDot size={14} className="shrink-0 text-burgundy-600" />
                          ) : (
                            <Lock size={13} className="shrink-0 text-parchment-900/45" />
                          )}
                          <span className={obj.status === 'done' ? 'line-through opacity-60' : ''}>
                            {obj.text}
                          </span>
                        </button>
                      ))}
                    </div>
                  </div>
                )}

                {activeNote.tags.length > 0 && (
                  <div className="mt-4 flex flex-wrap gap-1.5">
                    {activeNote.tags.map((t) => (
                      <span
                        key={t}
                        className="border border-burgundy-600/25 bg-parchment-50/80 px-2 py-0.5 font-mono text-[10px] text-burgundy-600"
                      >
                        #{t}
                      </span>
                    ))}
                  </div>
                )}

                <div className="mt-auto flex flex-wrap items-center justify-between gap-2 border-t border-burgundy-600/20 pt-3.5">
                  <div className="flex flex-wrap gap-1.5">
                    <button
                      type="button"
                      onClick={() => onUpdate(activeNote.id, { tracked: !activeNote.tracked })}
                      className={`btn-tactile px-3 py-1 font-display text-[10px] font-bold uppercase tracking-[0.14em] ${
                        activeNote.tracked
                          ? 'border border-burgundy-700 bg-burgundy-600 text-parchment-50'
                          : 'border border-burgundy-600/45 bg-parchment-50 text-burgundy-600 hover:bg-burgundy-600/10'
                      }`}
                    >
                      {activeNote.tracked ? 'Tracking' : 'Track'}
                    </button>
                    <button
                      type="button"
                      onClick={() =>
                        onUpdate(activeNote.id, {
                          visibility: activeNote.visibility === 'dm' ? 'party' : 'dm',
                        })
                      }
                      className="btn-tactile inline-flex items-center gap-1 border border-burgundy-600/35 bg-parchment-50 px-2 py-1 text-[11px] text-parchment-900 hover:bg-burgundy-600/10"
                    >
                      {activeNote.visibility === 'dm' ? <EyeOff size={12} /> : <Eye size={12} />}
                      {activeNote.visibility === 'dm' ? 'DM Only' : 'Party'}
                    </button>
                  </div>
                  <button
                    type="button"
                    onClick={() => onDelete(activeNote.id)}
                    className="rounded-[2px] p-1.5 text-burgundy-600/70 hover:bg-burgundy-600/10 hover:text-burgundy-600"
                    title="Delete entry"
                  >
                    <Trash2 size={14} />
                  </button>
                </div>
              </div>
            </article>

            {expanded && <div className="scroll-rod z-10 mx-1" aria-hidden="true" />}
          </div>
        )}
      </div>
    </div>
  );

  if (expanded) {
    return (
      <div
        className="fixed inset-0 z-50 flex items-center justify-center bg-black/82 p-4 backdrop-blur-sm"
        role="dialog"
        aria-modal="true"
        aria-label="Campaign Manuscript Journal"
      >
        <div className="panel-bevel flex h-[88vh] w-full max-w-5xl flex-col p-5">
          <div className="section-rule mb-3 flex items-center gap-2 text-lg font-bold text-parchment-50">
            <BookOpen size={18} className="shrink-0 text-rose-400" />
            <span>Chronicle Journal &amp; Campaign Wiki</span>
          </div>
          <div className="min-h-0 flex-1">{body}</div>
        </div>
      </div>
    );
  }

  return body;
}
