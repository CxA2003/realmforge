import { useEffect, useRef, useState } from 'react';
import type { FeedMessage, RequestedCheck, SkillKey } from '@realmforge/shared';
import { BookOpen, Dices, ImagePlus, MessageSquare, Mic, MicOff, Send, Swords, X } from 'lucide-react';
import { processImageFile } from '../lib/imageUpload';
import { SKILLS } from '../lib/srdData';
import { DmPortrait } from './Artwork';

const QUICK_ACTIONS = [
  'Inspect the room carefully for clues or traps',
  'Speak calmly and ask who controls this place',
  'Move quietly into the shadows',
  'Draw steel and ambush the nearest threat',
];

const DIE_OPTIONS = ['1d4', '1d6', '1d8', '1d10', '1d12', '1d20', '1d100'];

function formatTime(iso: string): string {
  try {
    const d = new Date(iso);
    return d.toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' });
  } catch {
    return '';
  }
}

export function AdventureFeed({
  messages,
  dmTyping,
  submitting,
  fontSize = 'md',
  density = 'comfortable',
  onSendAction,
  onRollCheck,
  onQuickRoll,
  onOpenJournal,
}: {
  messages: FeedMessage[];
  dmTyping: boolean;
  submitting: boolean;
  fontSize?: 'sm' | 'md' | 'lg';
  density?: 'comfortable' | 'compact';
  onSendAction: (text: string, chatOnly: boolean, imageUrl?: string) => void;
  onRollCheck: (skill: SkillKey, dc: number) => void;
  onQuickRoll: (notation: string, advantage: boolean, disadvantage: boolean) => void;
  onOpenJournal?: () => void;
}) {
  const [input, setInput] = useState('');
  const [attachedImage, setAttachedImage] = useState<string | undefined>(undefined);
  const [lightboxUrl, setLightboxUrl] = useState<string | null>(null);
  const [chatOnly, setChatOnly] = useState(false);
  const [showDiceTray, setShowDiceTray] = useState(false);
  const [advantage, setAdvantage] = useState(false);
  const [disadvantage, setDisadvantage] = useState(false);
  const [listening, setListening] = useState(false);
  const bottomRef = useRef<HTMLDivElement>(null);
  const imgInputRef = useRef<HTMLInputElement>(null);

  const proseSizeClass =
    fontSize === 'sm' ? 'text-[13.5px]' : fontSize === 'lg' ? 'text-[17.5px]' : 'text-[15.5px]';
  const padClass = density === 'compact' ? 'p-3 space-y-3.5' : 'p-4 sm:p-5 space-y-5';

  useEffect(() => {
    bottomRef.current?.scrollIntoView({ behavior: 'smooth' });
  }, [messages.length, dmTyping]);

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    const trimmed = input.trim();
    if ((!trimmed && !attachedImage) || submitting) return;
    const imgToSend = attachedImage;
    setInput('');
    setAttachedImage(undefined);
    onSendAction(trimmed, chatOnly, imgToSend);
  };

  const handlePickFeedImage = async (file: File | undefined) => {
    if (!file) return;
    try {
      const url = await processImageFile(file, {
        maxWidth: 900,
        maxHeight: 650,
        quality: 0.82,
      });
      setAttachedImage(url);
    } catch {
      // ignore invalid file
    }
  };

  const toggleVoice = () => {
    const win = window as unknown as {
      SpeechRecognition?: new () => {
        lang: string;
        interimResults: boolean;
        onresult: (e: { results: ArrayLike<ArrayLike<{ transcript: string }>> }) => void;
        onend: () => void;
        onerror: () => void;
        start: () => void;
      };
      webkitSpeechRecognition?: new () => {
        lang: string;
        interimResults: boolean;
        onresult: (e: { results: ArrayLike<ArrayLike<{ transcript: string }>> }) => void;
        onend: () => void;
        onerror: () => void;
        start: () => void;
      };
    };
    const SR = win.SpeechRecognition || win.webkitSpeechRecognition;
    if (!SR) {
      setInput((prev) => prev || 'I step forward cautiously and inspect the chamber.');
      return;
    }
    if (listening) {
      setListening(false);
      return;
    }
    const rec = new SR();
    rec.lang = 'en-US';
    rec.interimResults = false;
    setListening(true);
    rec.onresult = (event) => {
      const transcript = event.results?.[0]?.[0]?.transcript;
      if (transcript) {
        setInput((prev) => (prev ? `${prev} ${transcript}` : transcript));
      }
    };
    rec.onend = () => setListening(false);
    rec.onerror = () => setListening(false);
    rec.start();
  };

  let dmCount = 0;

  return (
    <div className="panel-bevel flex min-h-[340px] flex-1 flex-col overflow-hidden">
      {/* Scrollable Chronicle Stream */}
      <div className={`flex-1 overflow-y-auto ${padClass}`}>
        {messages.map((msg, idx) => {
          if (msg.kind === 'dm') {
            dmCount += 1;
            const useDropCap = dmCount === 1 || idx === 0;
            return (
              <div key={msg.id} className="relative pl-5 pt-3.5 sm:pl-6">
                {/* Flush Top-Left Swallowtail Speaker Ribbon */}
                <div className="speaker-ribbon absolute left-8 top-0 z-20 flex items-center gap-1.5 py-0.5 pl-3.5 font-display text-[10px] font-semibold uppercase tracking-[0.14em] sm:left-10">
                  {msg.senderName}
                </div>

                {/* Overlapping Framed Engraved DM Lantern/d20 Portrait */}
                <div className="absolute left-0 top-1.5 z-20">
                  <DmPortrait size="sm" />
                </div>

                {/* Aged Fibrous Parchment Scroll Block */}
                <div className="parchment-sheet border-l-[3px] border-l-burgundy-600 p-1.5">
                  <div className="vellum-inner-frame px-4 pb-3.5 pt-5 sm:pl-6 sm:pr-5">
                    <p
                      className={`whitespace-pre-wrap font-prose leading-[1.68] text-parchment-900 ${proseSizeClass} ${
                        useDropCap ? 'drop-cap' : ''
                      }`}
                    >
                      {msg.content}
                    </p>

                    {msg.requestedChecks && msg.requestedChecks.length > 0 && (
                      <div className="mt-3.5 flex flex-wrap gap-2 border-t border-burgundy-600/20 pt-3">
                        {msg.requestedChecks.map((chk: RequestedCheck, i: number) =>
                          chk.skill ? (
                            <button
                              key={i}
                              type="button"
                              onClick={() => onRollCheck(chk.skill!, chk.dc)}
                              className="btn-tactile inline-flex items-center gap-1.5 border border-burgundy-700 bg-burgundy-600 px-3 py-1.5 text-xs font-semibold text-parchment-50 hover:bg-burgundy-500"
                              title={chk.reason}
                            >
                              <Dices size={13} />
                              Roll {SKILLS[chk.skill].label} (DC {chk.dc})
                            </button>
                          ) : null,
                        )}
                      </div>
                    )}
                  </div>
                </div>

                {/* Quiet corner metadata outside the parchment edge */}
                <div className="mt-1 flex items-center justify-between px-1 font-mono text-[9.5px] text-parchment-400/80">
                  <span>
                    {typeof msg.metadata?.provider === 'string'
                      ? msg.metadata.provider === 'cloudflare-workers-ai'
                        ? `Qwen · ${String(msg.metadata.model || 'Workers AI')}`
                        : String(msg.metadata.provider)
                      : ''}
                  </span>
                  <span className="tabular-nums">{formatTime(msg.createdAt)}</span>
                </div>
              </div>
            );
          }

          if (msg.kind === 'dice' || msg.kind === 'combat') {
            const isCrit = msg.roll?.isCrit;
            const isFumble = msg.roll?.isFumble;
            return (
              <div
                key={msg.id}
                className={`roll-plaque px-3.5 py-2.5 text-xs ${
                  isCrit ? 'ring-1 ring-rose-400/70' : ''
                }`}
              >
                <div className="flex items-center gap-3.5">
                  {/* Diamond Die Total Medallion */}
                  {msg.roll ? (
                    <div
                      className={`die-medallion ml-1 flex h-10 w-10 shrink-0 items-center justify-center ${
                        isCrit
                          ? 'border-rose-300 shadow-glow'
                          : isFumble
                            ? 'border-rose-600'
                            : ''
                      }`}
                    >
                      <span
                        className={`font-mono text-sm font-bold tabular-nums ${
                          isCrit
                            ? 'text-parchment-50'
                            : isFumble
                              ? 'text-rose-400'
                              : 'text-parchment-100'
                        }`}
                      >
                        {msg.roll.total}
                      </span>
                    </div>
                  ) : (
                    <div className="flex h-8 w-8 shrink-0 items-center justify-center rounded-[2px] border border-parchment-100/20 bg-burgundy-950">
                      <Swords size={14} className="text-rose-400" />
                    </div>
                  )}

                  <div className="min-w-0 flex-1">
                    <div className="flex flex-wrap items-center justify-between gap-1">
                      <span className="font-medium text-parchment-50">{msg.content}</span>
                      {isCrit && (
                        <span className="font-display text-[10px] font-bold uppercase tracking-widest text-rose-300">
                          Critical!
                        </span>
                      )}
                      {isFumble && (
                        <span className="font-display text-[10px] font-bold uppercase tracking-widest text-rose-500">
                          Nat 1
                        </span>
                      )}
                    </div>

                    {msg.roll?.breakdown && msg.roll.breakdown.length > 0 && (
                      <div className="mt-1.5 flex flex-wrap gap-1.5">
                        {msg.roll.breakdown.map((b, i) => (
                          <span
                            key={i}
                            className="rounded-[2px] border border-parchment-100/18 bg-burgundy-950/90 px-1.5 py-0.5 font-mono text-[10px] text-parchment-300 tabular-nums"
                          >
                            {b.label}{' '}
                            <strong className="text-parchment-50">{b.value}</strong>
                          </span>
                        ))}
                      </div>
                    )}
                  </div>
                </div>
              </div>
            );
          }

          if (msg.kind === 'system') {
            const isJournalToast = Boolean(msg.metadata?.kind === 'journal');
            return (
              <div key={msg.id} className="ornament-divider py-1">
                {isJournalToast ? (
                  <button
                    type="button"
                    onClick={() => onOpenJournal?.()}
                    className="inline-flex shrink-0 items-center gap-1.5 px-2 font-display text-[10.5px] font-semibold uppercase tracking-[0.12em] text-rose-300 transition hover:text-parchment-50"
                  >
                    <BookOpen size={11} className="text-rose-400" />
                    <span>{msg.content}</span>
                  </button>
                ) : (
                  <span className="shrink-0 px-2 font-mono text-[10px] tracking-wider text-parchment-300/90">
                    ❖ {msg.content}
                  </span>
                )}
              </div>
            );
          }

          return (
            <div key={msg.id} className="flex flex-col items-end pr-2 pt-2.5">
              <div className="relative max-w-[85%]">
                {/* Right-Aligned Swallowtail Burgundy Speaker Ribbon */}
                <div className="speaker-ribbon-right absolute -top-2.5 right-3 z-20 py-0.5 pr-3 font-display text-[10px] font-semibold uppercase tracking-[0.13em]">
                  {msg.senderName}
                </div>

                {/* Stitched Dark Burgundy Leather Player Speech Card with Tail */}
                <div className="leather-bubble px-4 pb-3 pt-4">
                  {msg.imageUrl && (
                    <button
                      type="button"
                      onClick={() => setLightboxUrl(msg.imageUrl!)}
                      className="relative z-10 mb-2 block overflow-hidden rounded-[2px] border border-parchment-100/25"
                    >
                      <img
                        src={msg.imageUrl}
                        alt={`Shared by ${msg.senderName}`}
                        className="max-h-64 w-auto object-contain"
                      />
                    </button>
                  )}
                  {msg.content && (
                    <p className={`relative z-10 whitespace-pre-wrap leading-relaxed ${proseSizeClass}`}>
                      {msg.content}
                    </p>
                  )}
                </div>

                <div className="mt-1 px-1 text-left font-mono text-[9.5px] tabular-nums text-parchment-400/75">
                  {formatTime(msg.createdAt)}
                </div>
              </div>
            </div>
          );
        })}

        {dmTyping && (
          <div className="ornament-divider py-1">
            <span className="shrink-0 px-2 font-prose text-xs italic text-rose-300 animate-pulse-soft">
              Ink dries upon the chronicle...
            </span>
          </div>
        )}
        <div ref={bottomRef} />
      </div>

      {/* Quick Action Suggestions */}
      <div className="flex gap-1.5 overflow-x-auto border-t border-parchment-100/14 bg-burgundy-950/75 px-3 py-1.5">
        {QUICK_ACTIONS.map((qa) => (
          <button
            key={qa}
            type="button"
            disabled={submitting}
            onClick={() => onSendAction(qa, false)}
            className="btn-tactile shrink-0 border border-parchment-100/16 bg-burgundy-850 px-2.5 py-1 text-[11px] text-parchment-100 hover:border-rose-500/55 hover:text-parchment-50 disabled:opacity-50"
          >
            {qa}
          </button>
        ))}
      </div>

      {/* Collapsible Dice Tray */}
      {showDiceTray && (
        <div className="flex flex-wrap items-center justify-between gap-2 border-t border-parchment-100/14 bg-burgundy-950 px-3 py-2">
          <div className="flex flex-wrap gap-1.5">
            {DIE_OPTIONS.map((die) => (
              <button
                key={die}
                type="button"
                onClick={() => onQuickRoll(die, advantage, disadvantage)}
                className="btn-tactile border border-rose-500/45 bg-burgundy-850 px-2.5 py-1 font-mono text-xs font-semibold text-parchment-50 hover:bg-burgundy-600"
              >
                {die.slice(1)}
              </button>
            ))}
          </div>
          <div className="flex gap-1.5 text-[11px]">
            <button
              type="button"
              onClick={() => {
                setAdvantage((v) => !v);
                setDisadvantage(false);
              }}
              className={`btn-tactile border px-2 py-1 ${
                advantage
                  ? 'border-emerald-500 bg-emerald-500/20 text-emerald-500'
                  : 'border-parchment-100/16 bg-burgundy-900 text-parchment-300'
              }`}
            >
              Adv
            </button>
            <button
              type="button"
              onClick={() => {
                setDisadvantage((v) => !v);
                setAdvantage(false);
              }}
              className={`btn-tactile border px-2 py-1 ${
                disadvantage
                  ? 'border-rose-500 bg-burgundy-600/45 text-parchment-50'
                  : 'border-parchment-100/16 bg-burgundy-900 text-parchment-300'
              }`}
            >
              Dis
            </button>
          </div>
        </div>
      )}

      {/* Attached Image Preview */}
      {attachedImage && (
        <div className="flex items-center gap-2 border-t border-parchment-100/14 bg-burgundy-950 px-3 py-2">
          <img
            src={attachedImage}
            alt="Attachment preview"
            className="h-12 w-16 rounded-[2px] border border-rose-500/45 object-cover"
          />
          <span className="flex-1 text-xs text-parchment-100">
            Image ready to share (no content filter)
          </span>
          <button
            type="button"
            onClick={() => setAttachedImage(undefined)}
            className="rounded-[2px] p-1 text-parchment-300 hover:text-rose-400"
            aria-label="Remove attached image"
          >
            <X size={15} />
          </button>
        </div>
      )}

      {/* Beveled Composer Bar */}
      <form
        onSubmit={handleSubmit}
        className="flex items-center gap-1.5 border-t border-parchment-100/18 bg-burgundy-950 p-2.5"
      >
        <input
          ref={imgInputRef}
          type="file"
          accept="image/png,image/jpeg,image/webp,image/gif"
          className="hidden"
          onChange={(e) => {
            void handlePickFeedImage(e.target.files?.[0]);
            e.target.value = '';
          }}
        />
        <button
          type="button"
          onClick={() => imgInputRef.current?.click()}
          className={`btn-tactile border p-2 ${
            attachedImage
              ? 'border-rose-500 bg-burgundy-600/40 text-parchment-50'
              : 'border-parchment-100/18 bg-burgundy-850 text-parchment-300 hover:text-parchment-50'
          }`}
          title="Attach image (no NSFW filter)"
          aria-label="Attach image"
        >
          <ImagePlus size={15} />
        </button>

        <button
          type="button"
          onClick={() => setShowDiceTray((v) => !v)}
          className={`btn-tactile border p-2 ${
            showDiceTray
              ? 'border-rose-500 bg-burgundy-600/40 text-parchment-50'
              : 'border-parchment-100/18 bg-burgundy-850 text-parchment-300 hover:text-parchment-50'
          }`}
          title="Toggle dice tray"
          aria-label="Toggle dice tray"
        >
          <Dices size={15} />
        </button>

        <button
          type="button"
          onClick={() => setChatOnly((v) => !v)}
          className={`btn-tactile border p-2 ${
            chatOnly
              ? 'border-rose-400 bg-burgundy-600/50 text-parchment-50'
              : 'border-parchment-100/18 bg-burgundy-850 text-parchment-300 hover:text-parchment-50'
          }`}
          title={chatOnly ? 'Party Chat Only (DM paused)' : 'Action to AI DM'}
          aria-label="Toggle party chat only mode"
        >
          <MessageSquare size={15} />
        </button>

        <input
          type="text"
          value={input}
          onChange={(e) => setInput(e.target.value)}
          placeholder={
            chatOnly
              ? 'Whisper to your party out of character...'
              : 'Declare your action or speak in character...'
          }
          className="min-w-0 flex-1 rounded-[2px] border border-parchment-100/20 bg-burgundy-900 px-3 py-2 text-sm text-parchment-50 shadow-[inset_0_2px_4px_rgba(0,0,0,0.45)] placeholder:text-parchment-400/60"
        />

        <button
          type="button"
          onClick={toggleVoice}
          className={`btn-tactile border p-2 ${
            listening
              ? 'border-rose-500 bg-burgundy-600 text-parchment-50'
              : 'border-parchment-100/18 bg-burgundy-850 text-parchment-300 hover:text-parchment-50'
          }`}
          title="Voice input (Web Speech API)"
          aria-label="Voice input"
        >
          {listening ? <MicOff size={15} /> : <Mic size={15} />}
        </button>

        <button
          type="submit"
          disabled={submitting || (!input.trim() && !attachedImage)}
          className="btn-tactile inline-flex items-center gap-1.5 border border-rose-400/45 bg-burgundy-600 px-4 py-2 font-display text-xs font-semibold uppercase tracking-wider text-parchment-50 hover:bg-burgundy-500 disabled:opacity-50"
        >
          <Send size={13} />
          <span className="hidden sm:inline">{chatOnly ? 'Chat' : 'Act'}</span>
        </button>
      </form>

      {lightboxUrl && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center bg-black/85 p-4 backdrop-blur-sm"
          onClick={() => setLightboxUrl(null)}
          role="dialog"
          aria-modal="true"
        >
          <img
            src={lightboxUrl}
            alt="Expanded shared image"
            className="max-h-[90vh] max-w-[92vw] rounded-[3px] border border-parchment-100/35 shadow-forge"
          />
        </div>
      )}
    </div>
  );
}
