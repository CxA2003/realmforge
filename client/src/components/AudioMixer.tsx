import { useState } from 'react';
import { Music, Radio, Volume2, VolumeX, X } from 'lucide-react';
import { audioEngine } from '../lib/audioEngine';

export function AudioMixer({
  onClose,
  onSyncParty,
}: {
  onClose: () => void;
  onSyncParty: (payload: { ambienceActive?: boolean; musicUrl?: string; muted?: boolean }) => void;
}) {
  const [ambienceVol, setAmbienceVol] = useState(0.25);
  const [sfxVol, setSfxVol] = useState(0.6);
  const [musicVol, setMusicVol] = useState(0.3);
  const [muted, setMuted] = useState(false);
  const [ambienceOn, setAmbienceOn] = useState(false);
  const [musicUrl, setMusicUrl] = useState('');
  const [musicPlaying, setMusicPlaying] = useState(false);

  const update = (next: { ambience?: number; sfx?: number; music?: number; muted?: boolean }) => {
    if (next.ambience !== undefined) setAmbienceVol(next.ambience);
    if (next.sfx !== undefined) setSfxVol(next.sfx);
    if (next.music !== undefined) setMusicVol(next.music);
    if (next.muted !== undefined) setMuted(next.muted);
    audioEngine.setVolumes(next);
  };

  return (
    <div
      className="panel-bevel fixed right-4 top-16 z-50 w-72 p-4"
      role="dialog"
      aria-label="3-Channel Audio Mixer"
    >
      <div className="mb-3 flex items-center justify-between">
        <div className="flex items-center gap-2 font-display text-sm font-semibold text-parchment-50">
          <Volume2 size={15} className="text-rose-400" />
          Audio Mixer
        </div>
        <div className="flex items-center gap-1">
          <button
            type="button"
            onClick={() => update({ muted: !muted })}
            className={`rounded-md p-1.5 text-xs ${
              muted ? 'bg-burgundy-600 text-parchment-50' : 'text-parchment-300 hover:bg-burgundy-850'
            }`}
            title={muted ? 'Unmute all' : 'Mute all'}
          >
            {muted ? <VolumeX size={14} /> : <Volume2 size={14} />}
          </button>
          <button
            type="button"
            onClick={onClose}
            className="rounded-md p-1.5 text-parchment-300 hover:bg-burgundy-850"
            aria-label="Close audio mixer"
          >
            <X size={14} />
          </button>
        </div>
      </div>

      <div className="space-y-3 text-xs">
        <div className="space-y-1">
          <div className="flex items-center justify-between">
            <span className="text-parchment-100">Ambience</span>
            <button
              type="button"
              onClick={() => {
                const next = !ambienceOn;
                setAmbienceOn(next);
                audioEngine.toggleAmbience(next);
              }}
              className={`rounded px-2 py-0.5 text-[10px] font-semibold ${
                ambienceOn ? 'bg-burgundy-600 text-parchment-50' : 'bg-burgundy-850 text-parchment-300'
              }`}
            >
              {ambienceOn ? 'ON' : 'OFF'}
            </button>
          </div>
          <input
            type="range"
            min={0}
            max={1}
            step={0.05}
            value={ambienceVol}
            onChange={(e) => update({ ambience: Number(e.target.value) })}
            className="w-full accent-rose-500"
          />
        </div>

        <div className="space-y-1">
          <div className="flex items-center justify-between">
            <span className="text-parchment-100">SFX (Dice, Hits, Spells)</span>
            <button
              type="button"
              onClick={() => audioEngine.playSfx('dice')}
              className="rounded bg-burgundy-850 px-2 py-0.5 text-[10px] text-rose-400 hover:bg-burgundy-800"
            >
              Test
            </button>
          </div>
          <input
            type="range"
            min={0}
            max={1}
            step={0.05}
            value={sfxVol}
            onChange={(e) => update({ sfx: Number(e.target.value) })}
            className="w-full accent-rose-500"
          />
        </div>

        <div className="space-y-1.5 border-t border-parchment-100/10 pt-2">
          <div className="flex items-center justify-between">
            <span className="flex items-center gap-1 text-parchment-100">
              <Music size={12} className="text-rose-400" />
              Music Stream
            </span>
            <button
              type="button"
              onClick={() => {
                const next = !musicPlaying;
                setMusicPlaying(next);
                audioEngine.setMusicUrl(musicUrl, next);
              }}
              className={`rounded px-2 py-0.5 text-[10px] font-semibold ${
                musicPlaying ? 'bg-burgundy-600 text-parchment-50' : 'bg-burgundy-850 text-parchment-300'
              }`}
            >
              {musicPlaying ? 'Pause' : 'Play'}
            </button>
          </div>
          <input
            type="url"
            value={musicUrl}
            onChange={(e) => setMusicUrl(e.target.value)}
            placeholder="Optional audio URL (.mp3/.ogg)"
            className="w-full rounded-md border border-parchment-100/15 bg-burgundy-950 px-2 py-1 text-[11px] text-parchment-50 placeholder:text-parchment-400/60"
          />
          <input
            type="range"
            min={0}
            max={1}
            step={0.05}
            value={musicVol}
            onChange={(e) => update({ music: Number(e.target.value) })}
            className="w-full accent-rose-500"
          />
        </div>

        <button
          type="button"
          onClick={() => onSyncParty({ ambienceActive: ambienceOn, musicUrl, muted })}
          className="flex w-full items-center justify-center gap-1.5 rounded-lg border border-rose-500/40 bg-burgundy-850 py-1.5 text-[11px] font-semibold text-parchment-100 hover:bg-burgundy-600"
        >
          <Radio size={12} className="text-rose-400" />
          Broadcast Audio State to Party
        </button>
      </div>
    </div>
  );
}
