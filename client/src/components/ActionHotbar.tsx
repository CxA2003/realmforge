import { useState } from 'react';
import type { HotbarSlot } from '@realmforge/shared';
import { ChevronDown, ChevronUp, Dices, Flame, Plus, Shield, Sparkles, Swords, X } from 'lucide-react';

export function ActionHotbar({
  slots,
  onTrigger,
  onAddMacro,
  onRemove,
}: {
  slots: HotbarSlot[];
  onTrigger: (slot: HotbarSlot) => void;
  onAddMacro: (label: string, notation: string) => void;
  onRemove: (id: string) => void;
}) {
  const [collapsed, setCollapsed] = useState(false);
  const [adding, setAdding] = useState(false);
  const [label, setLabel] = useState('');
  const [notation, setNotation] = useState('1d20+5');

  const iconFor = (kind: HotbarSlot['kind']) => {
    switch (kind) {
      case 'weapon': return <Swords size={12} className="text-rose-400" />;
      case 'spell': return <Sparkles size={12} className="text-rose-300" />;
      case 'skill': return <Shield size={12} className="text-parchment-200" />;
      case 'save': return <Shield size={12} className="text-rose-400" />;
      case 'resource': return <Flame size={12} className="text-parchment-100" />;
      default: return <Dices size={12} className="text-rose-400" />;
    }
  };

  return (
    <div className="panel-bevel px-2.5 py-1.5">
      <div className="flex items-center gap-2">
        <button
          type="button"
          onClick={() => setCollapsed((v) => !v)}
          className="inline-flex shrink-0 items-center gap-1 rounded-[2px] px-1.5 py-1 font-display text-[10px] font-semibold uppercase tracking-[0.14em] text-parchment-300 hover:bg-burgundy-850 hover:text-parchment-50"
          title="Toggle action hotbar"
        >
          {collapsed ? <ChevronUp size={12} /> : <ChevronDown size={12} />}
          <span>Hotbar</span>
        </button>

        {!collapsed && (
          <div className="flex flex-1 items-center gap-1.5 overflow-x-auto py-0.5">
            {slots.slice(0, 9).map((slot, idx) => (
              <div
                key={slot.id}
                className="btn-tactile group relative flex shrink-0 items-center border border-parchment-100/18 bg-burgundy-850 transition hover:border-rose-500/60 hover:bg-burgundy-800"
              >
                <button
                  type="button"
                  onClick={() => onTrigger(slot)}
                  className="flex items-center gap-1.5 px-2.5 py-1.5 text-xs font-medium text-parchment-50"
                  title={`${slot.label} (Key ${idx + 1})`}
                >
                  <span className="rounded-[2px] border border-parchment-100/15 bg-burgundy-950 px-1 font-mono text-[10px] text-rose-400">
                    {idx + 1}
                  </span>
                  {iconFor(slot.kind)}
                  <span className="max-w-[110px] truncate">{slot.label}</span>
                </button>
                <button
                  type="button"
                  onClick={() => onRemove(slot.id)}
                  className="w-0 overflow-hidden text-parchment-400 opacity-0 transition-all hover:text-rose-400 group-hover:w-5 group-hover:pr-1.5 group-hover:opacity-100 focus-visible:w-5 focus-visible:pr-1.5 focus-visible:opacity-100"
                  aria-label={`Unpin ${slot.label}`}
                >
                  <X size={11} />
                </button>
              </div>
            ))}

            {slots.length < 9 && (
              <button
                type="button"
                onClick={() => setAdding((v) => !v)}
                className="inline-flex shrink-0 items-center gap-1 rounded-[2px] border border-dashed border-parchment-100/28 px-2.5 py-1.5 text-[11px] font-medium text-parchment-300 hover:border-rose-400 hover:text-parchment-50"
              >
                <Plus size={12} />
                Macro
              </button>
            )}
          </div>
        )}
      </div>

      {!collapsed && adding && (
        <form
          onSubmit={(e) => {
            e.preventDefault();
            if (!label.trim() || !notation.trim()) return;
            onAddMacro(label.trim(), notation.trim());
            setLabel('');
            setAdding(false);
          }}
          className="mt-2 flex flex-wrap items-center gap-2 border-t border-parchment-100/10 pt-2"
        >
          <input
            type="text"
            value={label}
            onChange={(e) => setLabel(e.target.value)}
            placeholder="Label (e.g. Sneak Attack)"
            maxLength={24}
            className="min-w-[130px] flex-1 rounded-md border border-parchment-100/15 bg-burgundy-950 px-2.5 py-1 text-xs text-parchment-50"
          />
          <input
            type="text"
            value={notation}
            onChange={(e) => setNotation(e.target.value)}
            placeholder="2d6+3"
            className="w-24 rounded-md border border-parchment-100/15 bg-burgundy-950 px-2 py-1 font-mono text-xs text-parchment-50"
          />
          <button
            type="submit"
            className="btn-tactile border border-rose-400/45 bg-burgundy-600 px-3 py-1 text-xs font-semibold text-parchment-50 hover:bg-burgundy-500"
          >
            Pin
          </button>
        </form>
      )}
    </div>
  );
}
