import { useCallback, useEffect, useState } from 'react';
import type { Campaign, Character, HealthStatus, PlayerSession } from '@realmforge/shared';
import { Flame, LayoutGrid, Settings, Shield, Sparkles } from 'lucide-react';
import { api, getStoredToken, setStoredToken } from './lib/api';
import { CampaignTable } from './components/CampaignTable';
import { Dashboard } from './components/Dashboard';
import { HeroesView } from './components/HeroesView';
import { HeroWizard } from './components/HeroWizard';
import { SetupModal } from './components/SetupModal';
import { CornerFlourishes, WaxSeal } from './components/Artwork';

type RouteView = 'dashboard' | 'heroes' | 'table';

export function App() {
  const [booting, setBooting] = useState(true);
  const [session, setSession] = useState<PlayerSession | null>(null);
  const [nameInput, setNameInput] = useState('');
  const [authError, setAuthError] = useState('');
  const [health, setHealth] = useState<HealthStatus | null>(null);

  const [view, setView] = useState<RouteView>('dashboard');
  const [activeCampaignId, setActiveCampaignId] = useState<string | null>(null);
  const [campaigns, setCampaigns] = useState<Campaign[]>([]);
  const [heroes, setHeroes] = useState<Character[]>([]);
  const [showHeroWizard, setShowHeroWizard] = useState(false);
  const [showSetup, setShowSetup] = useState(false);
  const [pendingJoinCode, setPendingJoinCode] = useState('');

  const loadData = useCallback(async () => {
    const [camps, chars] = await Promise.all([api.listCampaigns(), api.listCharacters()]);
    setCampaigns(camps);
    setHeroes(chars);
  }, []);

  useEffect(() => {
    const params = new URLSearchParams(window.location.search);
    const join = params.get('join');
    if (join) setPendingJoinCode(join.toUpperCase());

    api.health().then(setHealth).catch(() => null);

    const token = getStoredToken();
    if (token) {
      api
        .ensureSession(undefined, token)
        .then(async (s) => {
          setSession(s);
          setStoredToken(s.token);
          await loadData();
        })
        .catch(() => {
          // stale token, prompt login
        })
        .finally(() => setBooting(false));
    } else {
      setBooting(false);
    }
  }, [loadData]);

  const handleStartSession = async (e: React.FormEvent) => {
    e.preventDefault();
    const trimmed = nameInput.trim();
    if (!trimmed) {
      setAuthError('Enter your adventurer or table name.');
      return;
    }
    setAuthError('');
    try {
      const s = await api.ensureSession(trimmed);
      setStoredToken(s.token);
      setSession(s);
      await loadData();
    } catch (err) {
      setAuthError(err instanceof Error ? err.message : 'Could not start session.');
    }
  };

  const handleDeleteHero = async (id: string) => {
    await api.deleteCharacter(id);
    setHeroes((prev) => prev.filter((h) => h.id !== id));
  };

  const handleDeleteCampaign = async (id: string) => {
    await api.deleteCampaign(id);
    setCampaigns((prev) => prev.filter((c) => c.id !== id));
    if (activeCampaignId === id) {
      setActiveCampaignId(null);
      setView('dashboard');
    }
  };

  if (booting) {
    return (
      <div className="forge-bg flex min-h-screen items-center justify-center">
        <div className="flex items-center gap-2 text-sm text-gold-300 animate-pulse-soft">
          <Flame size={18} />
          Lighting the lanterns...
        </div>
      </div>
    );
  }

  // Onboarding / Name Entry Gate
  if (!session) {
    return (
      <div className="forge-bg flex min-h-screen items-center justify-center p-4">
        <div className="panel-bevel relative w-full max-w-md p-8">
          <CornerFlourishes variant="dark" />
          <div className="mb-6 text-center">
            <div className="mx-auto mb-3 flex justify-center">
              <WaxSeal size={60} emblem="flame" title="RealmForge Seal" />
            </div>
            <h1 className="text-3xl font-bold tracking-[0.12em] text-parchment-50">RealmForge</h1>
            <div className="ornament-divider my-2">
              <span className="text-[10px] text-rose-400">❖</span>
            </div>
            <p className="font-prose text-sm text-parchment-300">
              Unlimited AI D&amp;D 5e campaigns with friends — powered by Qwen on Cloudflare Workers.
            </p>
          </div>

          <form onSubmit={handleStartSession} className="space-y-4">
            <label className="block space-y-1.5">
              <span className="font-display text-[11px] font-semibold uppercase tracking-[0.16em] text-parchment-300">
                Your Player Name
              </span>
              <input
                type="text"
                value={nameInput}
                onChange={(e) => setNameInput(e.target.value)}
                placeholder="e.g. Cesar"
                maxLength={36}
                autoFocus
                className="w-full rounded-[2px] border border-parchment-100/22 bg-burgundy-950 px-4 py-3 text-sm text-parchment-50 shadow-[inset_0_2px_5px_rgba(0,0,0,0.5)] placeholder:text-parchment-400/55"
              />
            </label>

            {pendingJoinCode && (
              <div className="rounded-[2px] border border-rose-500/40 bg-burgundy-600/25 px-3 py-2 text-xs text-parchment-100">
                Invite detected: <span className="font-mono font-bold text-rose-300">{pendingJoinCode}</span> — enter your name to claim a seat.
              </div>
            )}

            {authError && <p className="text-xs text-rose-400">{authError}</p>}

            <button
              type="submit"
              className="btn-tactile flex w-full items-center justify-center gap-2 border border-rose-400/45 bg-burgundy-600 px-5 py-3 font-display text-xs font-bold uppercase tracking-[0.16em] text-parchment-50 hover:bg-burgundy-500"
            >
              <Sparkles size={14} />
              Enter the Tavern
            </button>
          </form>

          <p className="mt-5 text-center font-prose text-xs italic text-parchment-400">
            No credit card, no turn caps, no account bloat. Your heroes persist automatically.
          </p>
        </div>
      </div>
    );
  }

  return (
    <div className="forge-bg min-h-screen flex flex-col">
      {/* Persistent Top Nav */}
      <header className="sticky top-0 z-30 border-b border-parchment-100/15 bg-burgundy-950/90 backdrop-blur-md">
        <div className="mx-auto flex max-w-[1600px] items-center justify-between gap-4 px-4 py-2">
          <button
            type="button"
            onClick={() => {
              setView('dashboard');
              void loadData();
            }}
            className="flex items-center gap-2.5 text-left"
          >
            <div className="flex h-8 w-8 items-center justify-center rounded-[3px] border border-rose-400/45 bg-burgundy-600 shadow-seal">
              <Flame size={15} className="text-parchment-50" />
            </div>
            <span className="font-display text-lg font-bold tracking-wider text-parchment-50">
              RealmForge
            </span>
          </button>

          <nav className="flex items-center gap-1.5">
            <button
              type="button"
              onClick={() => {
                setView('dashboard');
                void loadData();
              }}
              className={`inline-flex items-center gap-1.5 rounded-lg px-3 py-1.5 text-xs font-medium transition ${
                view === 'dashboard'
                  ? 'bg-gold-500/15 text-gold-300'
                  : 'text-parchment-300 hover:bg-obsidian-800'
              }`}
            >
              <LayoutGrid size={14} />
              <span className="hidden sm:inline">Dashboard</span>
            </button>
            <button
              type="button"
              onClick={() => setView('heroes')}
              className={`inline-flex items-center gap-1.5 rounded-lg px-3 py-1.5 text-xs font-medium transition ${
                view === 'heroes'
                  ? 'bg-gold-500/15 text-gold-300'
                  : 'text-parchment-300 hover:bg-obsidian-800'
              }`}
            >
              <Shield size={14} />
              <span className="hidden sm:inline">Heroes ({heroes.length})</span>
            </button>
            <button
              type="button"
              onClick={() => setShowSetup(true)}
              className="inline-flex items-center gap-1.5 rounded-lg border border-obsidian-700 bg-obsidian-900 px-2.5 py-1.5 text-xs text-parchment-300 hover:border-gold-500/40 hover:text-gold-300"
              title="Cloud & Qwen AI Setup"
              aria-label="Open engine and cloud setup"
            >
              <Settings size={14} />
              <span className="hidden md:inline">
                {health?.ai.mode === 'cloudflare-qwen'
                  ? 'Qwen Live'
                  : health?.ai.mode === 'openai-compatible'
                    ? 'Custom AI'
                    : 'Local DM'}
              </span>
            </button>
          </nav>
        </div>
      </header>

      {/* Main Content */}
      <main className="mx-auto w-full max-w-[1600px] flex-1 p-3 sm:p-4">
        {view === 'dashboard' && (
          <Dashboard
            playerId={session.id}
            playerName={session.name}
            campaigns={campaigns}
            heroes={heroes}
            pendingJoinCode={pendingJoinCode}
            onOpenCampaign={(id) => {
              setActiveCampaignId(id);
              setView('table');
            }}
            onNewHero={() => setShowHeroWizard(true)}
            onCampaignCreatedOrJoined={(camp) => {
              setCampaigns((prev) =>
                prev.some((c) => c.id === camp.id)
                  ? prev.map((c) => (c.id === camp.id ? camp : c))
                  : [camp, ...prev],
              );
              setPendingJoinCode('');
              setActiveCampaignId(camp.id);
              setView('table');
            }}
            onDeleteCampaign={handleDeleteCampaign}
          />
        )}

        {view === 'heroes' && (
          <HeroesView
            heroes={heroes}
            onNewHero={() => setShowHeroWizard(true)}
            onDeleteHero={(id) => void handleDeleteHero(id)}
            onHeroUpdated={(hero) =>
              setHeroes((prev) => prev.map((x) => (x.id === hero.id ? hero : x)))
            }
          />
        )}

        {view === 'table' && activeCampaignId && (
          <CampaignTable
            campaignId={activeCampaignId}
            session={session}
            onBack={() => {
              setView('dashboard');
              void loadData();
            }}
            onCharacterUpdated={(ch) =>
              setHeroes((prev) => prev.map((x) => (x.id === ch.id ? ch : x)))
            }
          />
        )}
      </main>

      {showHeroWizard && (
        <HeroWizard
          onClose={() => setShowHeroWizard(false)}
          onCreated={(hero) => {
            setHeroes((prev) => [hero, ...prev]);
            setShowHeroWizard(false);
          }}
        />
      )}

      {showSetup && <SetupModal health={health} onClose={() => setShowSetup(false)} />}
    </div>
  );
}
