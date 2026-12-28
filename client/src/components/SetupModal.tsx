import { useState } from 'react';
import type { HealthStatus } from '@realmforge/shared';
import { CheckCircle2, Cloud, Cpu, Database, KeyRound, Server, X } from 'lucide-react';
import { getByokSettings, setByokSettings } from '../lib/api';

export function SetupModal({
  health,
  onClose,
}: {
  health: HealthStatus | null;
  onClose: () => void;
}) {
  const existing = getByokSettings();
  const [baseUrl, setBaseUrl] = useState(existing?.baseUrl || '');
  const [apiKey, setApiKey] = useState(existing?.apiKey || '');
  const [model, setModel] = useState(existing?.model || 'qwen/qwen3-30b-a3b');
  const [savedMsg, setSavedMsg] = useState('');

  const handleSave = (e: React.FormEvent) => {
    e.preventDefault();
    if (!baseUrl.trim() || !apiKey.trim()) {
      setByokSettings(null);
      setSavedMsg('Cleared session BYOK override.');
    } else {
      setByokSettings({ baseUrl: baseUrl.trim(), apiKey: apiKey.trim(), model: model.trim() });
      setSavedMsg('Saved in this browser session only (never stored on server).');
    }
  };

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center bg-black/75 p-4 backdrop-blur-sm"
      role="dialog"
      aria-modal="true"
      aria-labelledby="setup-title"
    >
      <div className="panel-bevel max-h-[90vh] w-full max-w-xl overflow-y-auto p-6">
        <div className="mb-5 flex items-center justify-between">
          <div>
            <h2 id="setup-title" className="text-xl font-semibold text-gold-300">
              Engine &amp; Cloud Setup
            </h2>
            <p className="text-sm text-parchment-400">
              Render + Cloudflare Worker (Qwen AI &amp; D1) status
            </p>
          </div>
          <button
            onClick={onClose}
            className="rounded-lg p-2 text-parchment-400 hover:bg-obsidian-750 hover:text-parchment-100"
            aria-label="Close setup modal"
          >
            <X size={18} />
          </button>
        </div>

        <div className="mb-6 grid gap-3 sm:grid-cols-3">
          <div className="rounded-xl border border-obsidian-700 bg-obsidian-900/80 p-3">
            <div className="mb-1 flex items-center gap-2 text-xs text-parchment-400">
              <Server size={14} className="text-emerald-500" />
              App Server
            </div>
            <div className="text-sm font-semibold text-parchment-100">
              {health?.ok ? 'Online' : 'Offline'}
            </div>
          </div>

          <div className="rounded-xl border border-obsidian-700 bg-obsidian-900/80 p-3">
            <div className="mb-1 flex items-center gap-2 text-xs text-parchment-400">
              <Database size={14} className="text-arcane-400" />
              Persistence
            </div>
            <div className="text-sm font-semibold text-parchment-100">
              {health?.storage === 'cloudflare-d1' ? 'Cloudflare D1' : 'Local SQLite'}
            </div>
          </div>

          <div className="rounded-xl border border-obsidian-700 bg-obsidian-900/80 p-3">
            <div className="mb-1 flex items-center gap-2 text-xs text-parchment-400">
              <Cpu size={14} className="text-gold-400" />
              AI DM Engine
            </div>
            <div className="truncate text-sm font-semibold text-parchment-100" title={health?.ai.model}>
              {health?.ai.mode === 'cloudflare-qwen'
                ? 'CF Qwen AI'
                : health?.ai.mode === 'openai-compatible'
                  ? 'Custom API'
                  : 'Local DM'}
            </div>
          </div>
        </div>

        <form onSubmit={handleSave} className="mb-6 space-y-3 rounded-xl border border-obsidian-700 bg-obsidian-900/60 p-4">
          <div className="flex items-center gap-2 text-sm font-semibold text-parchment-100">
            <KeyRound size={15} className="text-gold-400" />
            Optional BYOK Override (OpenAI-compatible)
          </div>
          <p className="text-xs text-parchment-400">
            Use OpenRouter, Groq, Ollama, or your own Qwen endpoint during this browser session. Stored only in <code className="font-mono text-gold-300">sessionStorage</code>.
          </p>
          <div className="grid gap-3">
            <input
              type="url"
              placeholder="Base URL (e.g. https://openrouter.ai/api/v1)"
              value={baseUrl}
              onChange={(e) => setBaseUrl(e.target.value)}
              className="w-full rounded-lg border border-obsidian-700 bg-obsidian-950 px-3 py-2 text-sm text-parchment-100 placeholder:text-parchment-400/50"
            />
            <div className="grid gap-3 sm:grid-cols-2">
              <input
                type="password"
                placeholder="API Key"
                value={apiKey}
                onChange={(e) => setApiKey(e.target.value)}
                className="w-full rounded-lg border border-obsidian-700 bg-obsidian-950 px-3 py-2 text-sm text-parchment-100 placeholder:text-parchment-400/50"
              />
              <input
                type="text"
                placeholder="Model name"
                value={model}
                onChange={(e) => setModel(e.target.value)}
                className="w-full rounded-lg border border-obsidian-700 bg-obsidian-950 px-3 py-2 text-sm text-parchment-100 placeholder:text-parchment-400/50"
              />
            </div>
          </div>
          <div className="flex items-center justify-between pt-1">
            <span className="text-xs text-emerald-500">{savedMsg}</span>
            <button
              type="submit"
              className="rounded-lg bg-gold-500 px-3 py-1.5 text-xs font-semibold text-obsidian-950 hover:bg-gold-400"
            >
              Save Override
            </button>
          </div>
        </form>

        <div className="space-y-2 rounded-xl border border-obsidian-700 bg-obsidian-900/50 p-4 text-xs text-parchment-300">
          <div className="flex items-center gap-2 text-sm font-semibold text-parchment-100">
            <Cloud size={15} className="text-arcane-400" />
            Quick Production Deploy Checklist
          </div>
          <div className="flex items-start gap-2">
            <CheckCircle2 size={14} className="mt-0.5 shrink-0 text-gold-400" />
            <span>
              Deploy <code className="font-mono text-gold-300">cloudflare-worker/</code> with D1 (<code className="font-mono">wrangler d1 create realmforge-db</code>) and set <code className="font-mono">WORKER_SHARED_SECRET</code>.
            </span>
          </div>
          <div className="flex items-start gap-2">
            <CheckCircle2 size={14} className="mt-0.5 shrink-0 text-gold-400" />
            <span>
              Push this repo to GitHub and connect it to Render via the included <code className="font-mono text-gold-300">render.yaml</code> blueprint.
            </span>
          </div>
          <div className="flex items-start gap-2">
            <CheckCircle2 size={14} className="mt-0.5 shrink-0 text-gold-400" />
            <span>
              Set <code className="font-mono text-gold-300">CF_WORKER_URL</code> and the matching <code className="font-mono text-gold-300">WORKER_SHARED_SECRET</code> on Render — unlimited campaigns persist in D1.
            </span>
          </div>
        </div>
      </div>
    </div>
  );
}
