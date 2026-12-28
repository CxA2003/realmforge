# RealmForge — Product, UX & Visual Design Blueprint

> **Purpose:** Consolidates community research from D&D subreddits (`r/DnD`, `r/AskDND`, `r/DMAcademy`), the current codebase audit, the automatic quest-aware journal design, the customizable **tableforge.gg**-style workspace layout, and a cohesive visual design system built around the 4-color core palette (`#800020`, `#F3E6D5`, `#FFF9F2`, `#D45060`).

---

## 1. Strategic Positioning & Core Guardrail

The single loudest complaint across online D&D threads is **subscription fatigue and double-buying digital books**. RealmForge already holds a strong competitive moat:

- **Unlimited invited players** via 1-click invite links (`/?join=CODE`) with zero player caps.
- **Free-tier friendly stack:** Render + Cloudflare Worker (Workers AI Qwen + D1) with zero-config local SQLite fallback and optional session-only BYOK OpenAI-compatible override.
- **Monetization guardrail:** Never paywall character sheets, player seats, homebrew fields, or action hotbars. If ever monetized, follow the community-preferred model: **optional host/DM one-time license or hosted AI credits — invited players always join 100% free.**

---

## 2. Research Gap Matrix (Reddit Insights vs. Current Codebase)

| Research Theme | Status in RealmForge | Codebase Reality & Key Files |
|---|---|---|
| **Built-in Spell Area Templates** | Missing | [BattleMap.tsx](../client/src/components/BattleMap.tsx) renders a 16×12 SVG grid (`CELL = 40`) with reachability highlights only; no AoE shapes. |
| **Automated Condition & Buff Tracking** | Partial | `conditions: string[]` exists on `Character` and `Combatant` ([types.ts](../shared/src/types.ts)); `Unconscious` toggles on HP drop/heal ([rules.ts](../shared/src/rules.ts)). Missing UI toggles, round durations, concentration checks, and buff math. |
| **3D / Animated Battlemaps** | Missing (by design) | Static procedural 2D SVG across 6 biomes (`dungeon`, `crypt`, `tavern`, `forest`, `ruins`, `cavern`). `'door'` terrain already exists. |
| **2014 vs. 2024 Ruleset Toggles** | Wizard only | `RulesEra = '2014' \| '2024'` works in [HeroWizard.tsx](../client/src/components/HeroWizard.tsx) and `buildCharacterFromWizard` ([rules.ts](../shared/src/rules.ts)). Missing on `Campaign`, combat math, rests, and encounter balancing. |
| **Campaign Wiki & Shared Journals** | Minimal | Single `Campaign.worldSummary` plain-text field shown at the bottom of the `Party` tab in [CharacterSidebar.tsx](../client/src/components/CharacterSidebar.tsx). No structured `campaign_notes` table in [schema.sql](../cloudflare-worker/schema.sql). |
| **Non-Paywalled Homebrew Sheets** | Foundation ready | 5 homebrew classes & `Spell.source?: 'srd' \| 'homebrew'` exist, but players cannot freely type custom spells, weapons, features, or modifiers on a live sheet. |
| **Customizable Action Hotbar** | Missing | Attacks, spells, skills, saves, and dice tray are split across `Sheet`, `Combat`, and [AdventureFeed.tsx](../client/src/components/AdventureFeed.tsx). |
| **Built-in Audio & Multi-Channel Mixer** | Missing | No audio playback in the repo (only Web Speech API voice-to-text input in [AdventureFeed.tsx](../client/src/components/AdventureFeed.tsx)). |
| **"DM Pays, Players Free" Pricing** | **Already a moat** | Unlimited players, free-tier hosting/AI, and BYOK override already implemented. |

---

## 3. Prioritized Feature Roadmap

### P0 — High-Impact Combat & UX Wins
1. **Persistent Bottom Action Hotbar**
   - Add `hotbar?: HotbarSlot[]` to `Character` in [types.ts](../shared/src/types.ts) (persisted inside `characters.data_json` — zero DB migration).
   - Render a compact, collapsible bar anchored under the feed in [CampaignTable.tsx](../client/src/components/CampaignTable.tsx) with keyboard shortcuts `1–9`.
   - Allow pinning any weapon strike, spell, skill check, saving throw, class resource counter, or custom dice macro (e.g., `1d20+5`, `2d6+3`).
2. **Automated Conditions, Buffs & Concentration**
   - Upgrade or augment `conditions: string[]` with `activeEffects`: `{ id, label, source?, durationRounds?, concentration?, modifier? }`.
   - Show compact condition pills on the initiative strip and map tokens in [BattleMap.tsx](../client/src/components/BattleMap.tsx).
   - Auto-decrement durations in `nextTurn` ([api.ts](../server/src/routes/api.ts)), prompt a CON saving throw whenever a concentrating caster takes damage, and apply core 5e modifiers inside [rules.ts](../shared/src/rules.ts) (`Prone`, `Bless` +1d4, `Poisoned`, etc.).
3. **SVG Spell Area Templates**
   - Add a toolbar tool in [BattleMap.tsx](../client/src/components/BattleMap.tsx) for `cone`, `cube`, `sphere`, and `line` snapped to the 5-ft grid (`CELL = 40`), rotatable and resizable.
   - Automatically outline tokens inside the template so players and DMs immediately see who rolls a save.
   - Sync active templates over the campaign WebSocket (`hub`).

### P1 — Retention, Lore & Customization
4. **Campaign-Level 2014 vs. 2024 Rules Toggle**
   - Add `rulesEra?: RulesEra` to `Campaign` ([types.ts](../shared/src/types.ts)) with a visible toggle in campaign creation/settings and the table header.
   - Route encounter balancing, rest recovery, and condition/exhaustion behavior through era-aware helpers in [rules.ts](../shared/src/rules.ts).
5. **Freeform Homebrew Sheet Editor**
   - Add inline **+ Custom** CRUD forms in [CharacterSidebar.tsx](../client/src/components/CharacterSidebar.tsx) for custom weapons, spells (`source: 'homebrew'`), inventory items, features, and flat modifiers (AC, HP, speed, saves, skills).
   - Store directly in `characters.data_json` — zero paywall, zero migration.
6. **Automatic Quest-Aware Journal & Campaign Wiki** *(detailed in Section 4)*

### P2 — Immersion (Pragmatic Scope)
7. **2.5D Map Enhancements (Skip Heavy 3D WebGL)**
   - Avoid heavy WebGL engines that degrade mobile performance and free-tier hosting.
   - Deliver 80% of the visual value with:
     - **Custom battlemap image import** reusing `imageUpload.ts` + `validateImageDataUrl`.
     - **Elevation tags** (`elevationFt?: number`) on `TerrainTile` and `MapToken` with subtle badge and drop-shadow depth.
     - **Interactive doors** (click `'door'` tiles to open/close).
     - **Lightweight CSS/SVG ambient overlays** (torch flicker, rain streaks, mist, water shimmer).
8. **3-Channel Built-in Audio Mixer**
   - Header popover with independent volume sliders for **Ambience** (biome-linked loops), **SFX** (dice roll, crit chime, sword hit, spell cast triggered by feed events), and **Music** (optional custom URL stream).
   - Optional DM-synced play/mute broadcast via WebSocket.

---

## 4. Automatic Quest-Aware Journal & Campaign Wiki

RealmForge is already 70% wired for an automatic journal: [dmClient.ts](../server/src/ai/dmClient.ts) returns structured JSON (`DmStructuredResponse`), and [api.ts](../server/src/routes/api.ts#L713-L715) reads `worldSummaryUpdate`. Extending that same call gives you **zero extra LLM calls per turn** and no vector database requirement.

### 4.1 Data Model (`campaign_notes`)
Add to [schema.sql](../cloudflare-worker/schema.sql) and the SQLite adapter:
- `id` (`TEXT PRIMARY KEY`)
- `campaign_id` (`TEXT NOT NULL`)
- `category` (`quest | npc | location | clue | faction | lore`)
- `title` (`TEXT NOT NULL`)
- `body_md` (`TEXT NOT NULL`)
- `status` (`active | updated | resolved`)
- `tags_json` (`TEXT` — entity & keyword list for recall)
- `pinned` (`INTEGER DEFAULT 0`)
- `visibility` (`party | dm`)
- `source_message_id` (`TEXT`) — deep link back to the feed turn that created/updated it
- `updated_at` (`TEXT NOT NULL`)

### 4.2 Two-Way Automatic Loop
1. **Auto-Write (Same AI Turn)**
   Extend `DmStructuredResponse` in [types.ts](../shared/src/types.ts) and the system prompt in [dmClient.ts](../server/src/ai/dmClient.ts):
   ```ts
   journalUpdates?: Array<{
     action: 'create' | 'append' | 'resolve';
     category: 'quest' | 'npc' | 'location' | 'clue' | 'faction' | 'lore';
     title: string;
     content: string;
     tags?: string[];
   }>;
   ```
   - Omit when nothing notable occurs (keeps token usage low and avoids clutter).
   - In `api.ts`, upsert entries by matching existing IDs/titles (case-insensitive) and emit `journal:updated` over WebSocket.
   - **Deduplication guard:** pass a tiny list of existing `{ id, title, category }` into the DM prompt so smaller models (e.g., Qwen 30B) update `"Captain Vane"` instead of duplicating `"Vane"`.
   - **Offline/Fallback parity:** in `local-fallback` mode, deterministically log scene changes, combat starts/victories, and loot/XP awards.

2. **Auto-Recall (When a Quest Needs Past Context)**
   Before calling the AI DM, score existing journal entries against:
   - Keywords/entities in `playerAction` + recent messages
   - All `active` quests and `pinned` notes
   Inject only the **top 3–5 relevant entries** (plus active quests) into the prompt. This lets the DM seamlessly connect new scenes to older clues and append updates to the right quest without bloating context length.

3. **Human Override & Portability**
   - Full manual CRUD (create, edit, pin, delete, toggle `party`/`dm` visibility).
   - Show a subtle `"Auto-updated"` badge linking to the triggering chat message.
   - Simple `[[wikilink]]` syntax between entries + 1-click **Export as Markdown** (ready for Obsidian/Notion).

---

## 5. Customizable Workspace Layout (`tableforge.gg`-Inspired)

### 5.1 Default Desktop Layout
Matches the clean, focused spatial hierarchy of the **tableforge.gg** reference (Image 1):

```
┌──────────────────────────────────────────────────────────────────────┐
│ Top Bar: Brand · Campaign Title   [Hero HP/Lv/GP] [Party] [Audio][⚙]│
├───────────────────────────────────────────────┬──────────────────────┤
│                                               │  TOP RIGHT           │
│  LEFT MAIN COLUMN (~66%)                      │  Tactical Battle Map │
│  • Narrative Adventure Feed                   │  (coords + toolbar)  │
│  • Framed portraits + burgundy speaker tags   │  [Hide Map / Popout] │
│  • Inline XP / Quest update toast banners     ├──────────────────────┤
│  • Parchment prose + skill check cards        │  BOTTOM RIGHT        │
│                                               │  Tabbed Info Dock    │
│  ───────────────────────────────────────────  │  [Sheet|Combat|      │
│  Collapsible Action Hotbar (keys 1–9)         │   Journal|Bag|Party] │
│  Message / Action Composer + Dice Tray        │  (compact stats/HP)  │
└───────────────────────────────────────────────┴──────────────────────┘
```

### 5.2 User Customization Controls
Store layout preferences per user in `localStorage` (syncable later if desired):
- **Layout presets:**
  - *Classic TableForge* (Chat Left · Map Top-Right · Info Bottom-Right) — default
  - *Tactician* (Map expanded Left/Center · Chat & Info Right)
  - *Storyteller / Theater of the Mind* (Full-width Chat · Map collapsed to toggle button)
  - *Flipped* (Swap Left and Right columns for left-handed/personal preference)
- **Draggable splitters:** Resize horizontal column ratio (Chat vs. Right Dock, default `66 / 34`) and vertical right-dock split (Map vs. Info, default `48 / 52`).
- **Map visibility & pop-out:** `Hide Map`, `Expand Map` (modal/fullscreen overlay during complex fights), or detach to a second browser window.
- **Density toggle:** *Comfortable* (larger portraits, generous prose spacing) vs. *Compact* (high-density stats and shorter feed cards).
- **Mobile layout:** Clean 3-tab bottom switcher (`Story` | `Map` | `Hero`) with slide-up drawers for Dice Tray and Item Details (inspired by Image 2).

---

## 6. Visual Design System & Color Palette

The aesthetic blends **dark-fantasy elegance** (Image 1 & 4), **burgundy leather & ornate mobile cards** (Image 2), and **royal wax-sealed parchment manuscripts** (Image 3).

### 6.1 Core Mandated Palette

| Swatch | Hex | Semantic Role | Usage Guidelines |
|---|---|---|---|
| **Royal Burgundy** | `#800020` | Primary Brand / Structural Accent | Wax seals, player action card headers, speaker name ribbons, active section borders, primary CTAs on light parchment. |
| **Aged Parchment** | `#F3E6D5` | Warm Secondary Surface / UI Ink | Secondary vellum cards, stat plaques, map coordinate frame accents, subtle prose text on dark surfaces, borders/hairlines at 15–30% opacity. |
| **Ivory Vellum** | `#FFF9F2` | Primary Light Canvas / High-Contrast Ink | Quest dossier sheets, narration reading surfaces, primary headlines and body text on dark surfaces (`#1A0D10` / `#201014`). |
| **Velvet Rose** | `#D45060` | Interactive Highlight / Focus & Alert | Hover states, active tab underlines, focus rings, HP bar fills, notification dots, "Auto-updated" badges, secondary highlights against dark burgundy. |

### 6.2 Derived Dark Surfaces (Tinted Toward `#800020` for Cohesion)
To preserve the moody readability of Images 1–4 without introducing clashing cold grays, tint neutral backgrounds with subtle oxblood/espresso undertones:

| Token | Hex | Purpose |
|---|---|---|
| `--surface-void` | `#120A0D` | App backdrop / outer viewport canvas |
| `--surface-panel` | `#1A0E12` | Left feed column, right dock panels, top bar |
| `--surface-elevated` | `#26131A` | Stat tiles, input wells, inactive cards |
| `--surface-border` | `rgba(243, 230, 213, 0.14)` | Crisp hairline dividers & frame strokes |
| `--surface-border-strong` | `rgba(212, 80, 96, 0.42)` | Selected cards, active turn token ring, focused pane |
| `--ink-on-parchment` | `#2A1218` | Body text inside `#F3E6D5` / `#FFF9F2` parchment cards |
| `--ink-muted-dark` | `#C7B2A0` | Timestamps, secondary labels on dark surfaces |

### 6.3 WCAG Contrast Notes
- `#FFF9F2` on `#800020` → **~8.9:1** (AAA — ideal for headers, badges, buttons).
- `#FFF9F2` on `#1A0E12` → **~17.5:1** (AAA — crisp dark-mode reading).
- `#2A1218` on `#FFF9F2` → **~16.2:1** (AAA — manuscript quest sheet readability).
- `#2A1218` on `#F3E6D5` → **~13.1:1** (AAA — aged parchment cards).
- `#D45060` on `#1A0E12` → **~4.5:1** (AA for UI icons, borders, active accents; pair with `#FFF9F2` text inside filled `#D45060` pills or use `#F3E6D5` for small labels).

### 6.4 Suggested Tailwind Theme Tokens
```js
// client/tailwind.config.js (conceptual addition)
colors: {
  burgundy: {
    950: '#120A0D',
    900: '#1A0E12',
    850: '#26131A',
    700: '#5C0017',
    600: '#800020', // Core Royal Burgundy
  },
  rose: {
    400: '#E27280',
    500: '#D45060', // Core Velvet Rose
  },
  parchment: {
    50: '#FFF9F2',  // Core Ivory Vellum
    100: '#F3E6D5', // Core Aged Parchment
    300: '#C7B2A0',
    900: '#2A1218',
  },
}
```

### 6.5 Typography & Tactile Motifs
- **Display / Headings:** Serif with classic fantasy character (e.g., *Cinzel*, *Cormorant Garamond*, or *EB Garamond*).
- **Body & Narration:** High-legibility readable serif/sans pairing (*Source Serif 4* or *Inter* for crisp UI controls, `tabular-nums` for HP, AC, XP, dice totals).
- **Signature Motifs:**
  - **Burgundy wax seal badge** (`#800020` with `#D45060` rim highlight) on active/main quests and milestone completions (Image 3).
  - **Ribbon speaker tags** overlapping the top edge of chat message cards (Image 1).
  - **Torn/soft-edged parchment insets** (`#FFF9F2` / `#F3E6D5`) for AI narration and quest dossiers (Images 2 & 3).
  - **Fine coordinate ruler** (`0–19` / `A–P`) around the battle map frame (Image 1).

---

## 7. Reference-to-Screen Visual Mapping

| Reference Image | What to Adopt in RealmForge |
|---|---|
| **Image 1 (`tableforge.gg`)** | Slim top header with hero vital pill + party avatars; left narrative feed with framed portraits & inline XP toast banner; top-right coordinate-ruled battle map with `Hide Map` toggle; bottom-right tabbed info dock with HP/XP bars and compact stat tiles. |
| **Image 2 (`nopotions` Mobile)** | Tarot-style class selection carousel in `HeroWizard.tsx` with clean Details/Features cards; burgundy player action card paired with parchment narration block; inline skill-check breakdown card (`Wisdom +1 \| Perception 0 \| Other 0`); 2-column dark inventory grid with filter icons & slide-up `Use / Drop` item drawer. |
| **Image 3 (Quest Manuscript)** | Dedicated **Journal / Quests** view with `Main Story` / `Secondary` sub-tabs, left chapter grid including locked/undiscovered silhouette slots (`???`), right `#FFF9F2` parchment dossier stamped with a `#800020` wax seal, objective checklist (`done`, `active ?`, `locked ◆`), and a pinned `TRACK` button. |
| **Image 4 (Main Menu)** | Low-friction dashboard entry: clicking a campaign card or mode card (`Continue Chronicle` / `New Campaign` / `Join Code`) launches directly — **no redundant extra "Play" button**; compact top bar with collection/progress counter that highlights green/gold at 100%. |

---

## 8. Additional UI & UX Recommendations

1. **Zero-Friction Navigation & Entry (from Image 4):** Remove extra confirmation clicks when launching a campaign or opening a hero; cards act directly as triggers.
2. **Inline Skill Check & Combat Breakdown Cards (from Image 2):** Render dice rolls as rich cards inside the feed showing the exact formula pills (`d20: 14`, `WIS +1`, `Prof +2`, `Bless +3`) so players trust the deterministic math immediately.
3. **Micro-Toasts for Progression (from Image 1):** Show compact centered horizontal pills in the feed for `+15 XP`, `Journal Updated: Captain Vane`, or `Condition Applied: Prone` — keeping momentum without interrupting prose.
4. **Actionable Empty & Pause States (without Paywall Nags):** Replace generic blank screens with atmospheric "The Adventure Pauses" recap cards showing turns played, sessions logged, active tracked quest, and a 1-click `Resume` button — keeping RealmForge's free ethos intact.
5. **Keyboard-First Power User Flow (from Image 3):**
   - `Q` / `E` to cycle right-dock tabs (`Sheet`, `Combat`, `Journal`, `Bag`, `Party`)
   - `1–9` to trigger pinned action hotbar slots
   - `Space` to end turn (during combat) or track selected quest (in journal)
   - `Esc` to close drawers/modals
   - Show subtle keycap hints on tabs for discoverability.
6. **Inventory Quick-Action Drawer (from Image 2):** Upgrade the flat `Pack` list in [CharacterSidebar.tsx](../client/src/components/CharacterSidebar.tsx) to a filterable grid (`All`, `Weapons`, `Armor`, `Gear`, `Potions`) with 1-click `Equip` / `Use` / `Drop` badges and a compact detail sheet.
7. **Accessibility & Readability:**
   - Provide a **Font Size** toggle (`S / M / L`) for long narrative sessions.
   - Respect `prefers-reduced-motion` for ambient map effects, wax-seal pulses, and card transitions.
   - Maintain clear `focus-visible` rings in `#D45060` across all interactive tokens, tabs, and grid cells.
8. **Onboarding Clarity:** On a brand-new campaign, pre-populate the **Journal** with one opening Main Quest card derived from the campaign hook so players immediately understand how automatic tracking works.

---

## 9. Suggested Implementation Order

1. **Design Tokens & Palette Swap:** Add the `#800020` / `#F3E6D5` / `#FFF9F2` / `#D45060` tokens and derived dark surfaces to `tailwind.config.js` and `index.css`.
2. **Customizable TableForge Layout Shell:** Upgrade `CampaignTable.tsx` with resizable split panes, layout presets, `Hide Map` / `Expand Map`, and persisted user layout preferences.
3. **Automatic Quest-Aware Journal:** Implement `campaign_notes` table, `journalUpdates` in `dmClient.ts`, auto-recall scoring, deduplication, and the wax-sealed Manuscript Journal view.
4. **P0 Combat QoL:** Persistent Action Hotbar (`1–9`), Automated Conditions/Concentration, and SVG Spell Area Templates on `BattleMap.tsx`.
5. **P1 Polish:** Campaign-level 2014/2024 toggle, freeform Homebrew editor, inventory grid/drawer, and keyboard shortcuts.
6. **P2 Immersion:** Custom map upload + elevation/doors + ambient overlays, and the 3-channel Audio Mixer.
