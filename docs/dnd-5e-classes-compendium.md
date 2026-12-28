# D&D 5e — Class Compendium (RealmForge reference)

> **TL;DR**
> - Covers the **13 official 5e classes** (12 PHB + Artificer): hit dice, primary abilities, saves, proficiencies, skills, spellcasting, feature progression, and **every official subclass** (2014 rules + supplements).
> - Includes **race/species ability modifiers & racial proficiencies**, a **race ↔ class synergy matrix**, spell slot tables, signature spells, and multiclass rules.
> - Section 9 summarizes the **2024 PHB (5.5e / "One D&D") changes**.
> - Section 10 proposes **5 original homebrew classes** for RealmForge.
>
> **Sources:** Player's Handbook (PHB 2014), Xanathar's Guide (XGE), Tasha's Cauldron (TCE), Sword Coast Adventurer's Guide (SCAG), Dungeon Master's Guide (DMG), Explorer's Guide to Wildemount (EGW), Guildmasters' Guide to Ravnica (GGR), Fizban's Treasury (FTD), Van Richten's Guide (VRGR), Bigby Presents (BGG), Dragonlance (DSotDQ), Mordenkainen Presents (MotM), Eberron: Rising (ERLW), PHB 2024, SRD 5.1/5.2 (CC-BY-4.0).
> Only SRD content may be shipped verbatim in-app; everything else here is a **summary for design reference**.

---

## Table of contents
1. [Quick comparison table](#1-quick-comparison-table)
2. [Ability scores & modifiers](#2-ability-scores--modifiers)
3. [Races / species: ability modifiers & proficiencies](#3-races--species-ability-modifiers--proficiencies)
4. [Race ↔ class synergy matrix](#4-race--class-synergy-matrix)
5. [Skills reference](#5-skills-reference)
6. [Class-by-class breakdown](#6-class-by-class-breakdown)
7. [Spellcasting tables & signature spells](#7-spellcasting-tables--signature-spells)
8. [Multiclassing](#8-multiclassing)
9. [2024 PHB changes](#9-2024-phb-55e-changes)
10. [5 new original classes (homebrew)](#10-five-new-original-classes-homebrew)

---

## 1. Quick comparison table

| Class | Hit Die | Primary ability | Saving throws | Armor | Skills (choose) | Caster type | Subclass at |
|---|---|---|---|---|---|---|---|
| Artificer | d8 | INT | CON, INT | Light, medium, shields | 2 | Half (rounds up, prepared, INT) | 3 |
| Barbarian | d12 | STR | STR, CON | Light, medium, shields | 2 | — | 3 |
| Bard | d8 | CHA | DEX, CHA | Light | **any 3** | Full (known, CHA) | 3 |
| Cleric | d8 | WIS | WIS, CHA | Light, medium, shields | 2 | Full (prepared, WIS) | **1** |
| Druid | d8 | WIS | INT, WIS | Light, medium, shields (non-metal) | 2 | Full (prepared, WIS) | 2 |
| Fighter | d10 | STR or DEX | STR, CON | All, shields | 2 | — (Eldritch Knight: ⅓) | 3 |
| Monk | d8 | DEX & WIS | STR, DEX | None | 2 | — | 3 |
| Paladin | d10 | STR & CHA | WIS, CHA | All, shields | 2 | Half (prepared, CHA) | 3 |
| Ranger | d10 | DEX & WIS | STR, DEX | Light, medium, shields | **3** | Half (known, WIS) | 3 |
| Rogue | d8 | DEX | DEX, INT | Light | **4** | — (Arcane Trickster: ⅓) | 3 |
| Sorcerer | d6 | CHA | CON, CHA | None | 2 | Full (known, CHA) | **1** |
| Warlock | d8 | CHA | WIS, CHA | Light | 2 | Pact Magic (known, CHA) | **1** |
| Wizard | d6 | INT | INT, WIS | None | 2 | Full (spellbook/prepared, INT) | 2 |

**HP formula:** Level 1 = max hit die + CON mod. Each later level = roll hit die (or fixed average: d6→4, d8→5, d10→6, d12→7) + CON mod.
**Proficiency bonus:** +2 (lv 1–4), +3 (5–8), +4 (9–12), +5 (13–16), +6 (17–20).
**ASI levels (all classes):** 4, 8, 12, 16, 19 — **Fighter** also 6 & 14; **Rogue** also 10.

---

## 2. Ability scores & modifiers

**Modifier = floor((score − 10) / 2).**

| Score | 1 | 2–3 | 4–5 | 6–7 | 8–9 | 10–11 | 12–13 | 14–15 | 16–17 | 18–19 | 20–21 | 22–23 | 24–25 | 26–27 | 28–29 | 30 |
|---|---|---|---|---|---|---|---|---|---|---|---|---|---|---|---|---|
| Mod | −5 | −4 | −3 | −2 | −1 | +0 | +1 | +2 | +3 | +4 | +5 | +6 | +7 | +8 | +9 | +10 |

**Generation methods:** Standard Array `15, 14, 13, 12, 10, 8` · Point Buy (27 pts, scores 8–15 before racial bonuses; 8=0, 9=1, 10=2, 11=3, 12=4, 13=5, 14=7, 15=9) · Roll `4d6kh3` ×6.
**Cap:** 20 via ASIs (Barbarian capstone raises STR/CON to 24).

| Ability | Governs | Classes that lean on it |
|---|---|---|
| STR | Melee attack/damage, Athletics, carrying | Barbarian, Fighter, Paladin |
| DEX | AC, initiative, finesse/ranged attacks, Acrobatics, Stealth | Rogue, Monk, Ranger, Fighter (Dex), Bard |
| CON | HP, concentration saves | Everyone (2nd priority for casters) |
| INT | Wizard/Artificer casting, Arcana, Investigation, History | Wizard, Artificer, Eldritch Knight, Arcane Trickster |
| WIS | Cleric/Druid/Ranger casting, Perception, Insight, Wis saves | Cleric, Druid, Monk, Ranger |
| CHA | Bard/Sorc/Warlock/Paladin casting, social skills | Bard, Sorcerer, Warlock, Paladin |

---

## 3. Races / species: ability modifiers & proficiencies

> **Rules eras:**
> - **PHB 2014 / Volo's / EGtW etc.** — fixed racial ASIs (table below).
> - **Tasha's "Custom Origin" (2020)** — you may move any racial ASI to any ability.
> - **Mordenkainen Presents: Monsters of the Multiverse (2022)** — races give **+2/+1 or +1/+1/+1 to any**.
> - **PHB 2024** — species give **no** ASIs; the **background** grants +2/+1 or +1/+1/+1 across three listed abilities plus an Origin feat.

### 3.1 Core PHB races (2014)

| Race / subrace | Ability modifiers | Size / Speed | Darkvision | Proficiencies & key traits |
|---|---|---|---|---|
| **Human** | +1 to all six | M / 30 | — | 1 extra language |
| Human (Variant) | +1 to two abilities | M / 30 | — | 1 skill of choice + 1 **feat** |
| **Dwarf** | +2 CON | M / 25 (not slowed by heavy armor) | 60 ft | Battleaxe, handaxe, light hammer, warhammer; 1 artisan tool (smith/brewer/mason); Dwarven Resilience (poison adv. + resistance); Stonecunning |
| — Hill Dwarf | +1 WIS | | | Dwarven Toughness (+1 HP/level) |
| — Mountain Dwarf | +2 STR | | | **Light & medium armor** |
| **Elf** | +2 DEX | M / 30 | 60 ft | **Perception**; Fey Ancestry (charm adv., no magic sleep); Trance |
| — High Elf | +1 INT | | | Longsword, shortsword, shortbow, longbow; 1 wizard cantrip; +1 language |
| — Wood Elf | +1 WIS | M / 35 | | Elf weapon training; Mask of the Wild |
| — Drow | +1 CHA | | 120 ft | Rapier, shortsword, hand crossbow; *dancing lights*, *faerie fire*, *darkness*; Sunlight Sensitivity |
| **Halfling** | +2 DEX | S / 25 | — | Lucky (reroll nat 1), Brave, Halfling Nimbleness |
| — Lightfoot | +1 CHA | | | Naturally Stealthy |
| — Stout | +1 CON | | | Poison resilience |
| **Dragonborn** | +2 STR, +1 CHA | M / 30 | — | Breath Weapon (2d6 scaling), damage resistance by ancestry |
| **Gnome** | +2 INT | S / 25 | 60 ft | Gnome Cunning (adv. on INT/WIS/CHA saves vs magic) |
| — Forest Gnome | +1 DEX | | | *Minor illusion*; Speak with Small Beasts |
| — Rock Gnome | +1 CON | | | **Tinker's tools**; Artificer's Lore |
| **Half-Elf** | +2 CHA, +1 to two others | M / 30 | 60 ft | **2 skills of choice**; Fey Ancestry |
| **Half-Orc** | +2 STR, +1 CON | M / 30 | 60 ft | **Intimidation**; Relentless Endurance; Savage Attacks |
| **Tiefling** | +2 CHA, +1 INT | M / 30 | 60 ft | Fire resistance; *thaumaturgy*, *hellish rebuke*, *darkness* |

### 3.2 Expanded races (Volo's, Elemental Evil, Eberron, Ravnica, etc. — original fixed ASIs)

| Race | Ability modifiers | Proficiencies / signature traits |
|---|---|---|
| Aasimar (Protector / Scourge / Fallen) | +2 CHA; +1 WIS / CON / STR | Necrotic & radiant resistance; Healing Hands; celestial transformation |
| Firbolg | +2 WIS, +1 STR | *Detect magic*, *disguise self*; Hidden Step; Powerful Build |
| Goliath | +2 STR, +1 CON | **Athletics**; Stone's Endurance; Powerful Build; cold resistance |
| Kenku | +2 DEX, +1 WIS | 2 of Acrobatics, Deception, Stealth, Sleight of Hand; Mimicry |
| Lizardfolk | +2 CON, +1 WIS | 2 of Animal Handling, Nature, Perception, Stealth, Survival; natural armor 13+DEX; bite |
| Tabaxi | +2 DEX, +1 CHA | **Perception, Stealth**; claws; Feline Agility |
| Triton | +1 STR, +1 CON, +1 CHA | Swim 30; amphibious; *fog cloud*, *gust of wind*, *wall of water* |
| Bugbear | +2 STR, +1 DEX | **Stealth**; Long-Limbed (+5 ft reach); Surprise Attack |
| Goblin | +2 DEX, +1 CON | Fury of the Small; Nimble Escape (Disengage/Hide as bonus action) |
| Hobgoblin | +2 CON, +1 INT | Light armor + 2 martial weapons; Saving Face |
| Kobold | +2 DEX, −2 STR (Volo's) | Pack Tactics; Sunlight Sensitivity |
| Orc (Volo's) | +2 STR, +1 CON, −2 INT | Aggressive (bonus-action dash toward enemy); Menacing (Intimidation) |
| Yuan-ti Pureblood | +2 CHA, +1 INT | Magic Resistance; poison immunity; *animal friendship* (snakes), *suggestion* |
| Genasi (Air / Earth / Fire / Water) | +2 CON; +1 DEX / STR / INT / WIS | Element-themed innate spells & resistances |
| Tortle | +2 STR, +1 WIS | Natural armor AC 17; Shell Defense; **Survival** |
| Warforged | +2 CON, +1 any | +1 AC; 1 skill + 1 tool; no sleep/breathing/eating |
| Changeling | +2 CHA, +1 any | 2 of Deception, Insight, Intimidation, Persuasion; Shapechanger |
| Shifter (4 subraces) | +1 DEX & varies | Shifting (temp HP + subrace boon) |
| Kalashtar | +2 WIS, +1 CHA | Telepathy; psychic resistance; Dual Mind |
| Githyanki / Githzerai | +2 STR +1 INT / +2 WIS +1 INT | Gith psionics; Githyanki: light & medium armor, short/long/greatsword |
| Centaur | +2 STR, +1 WIS | 1 of Animal Handling, Medicine, Nature, Survival; Charge; Hooves |
| Minotaur | +2 STR, +1 CON | 1 of Intimidation, Persuasion; Horns; Goring Rush |
| Satyr | +2 CHA, +1 DEX | **Performance, Persuasion**; 1 instrument; Magic Resistance |
| Loxodon / Simic Hybrid / Vedalken | +2 CON +1 WIS / +2 CON +1 any / +2 INT +1 WIS | Setting-specific traits |
| Aarakocra | +2 DEX, +1 WIS | Flying speed 50 |
| Owlin (Strixhaven) | +2/+1 any | **Stealth**; flying speed = walking |
| Fairy / Harengon (Wild Beyond) | +2/+1 any | Fairy: flight, *druidcraft*; Harengon: **Perception**, Rabbit Hop |

### 3.3 PHB 2024 species (no ASIs — ASIs come from background)
Aasimar · Dragonborn · Dwarf · Elf (Drow / High / Wood) · Gnome (Forest / Rock) · Goliath (Cloud / Fire / Frost / Hill / Stone / Storm) · Halfling · Human (Skillful + Versatile Origin feat) · Orc · Tiefling (Abyssal / Chthonic / Infernal).
Half-elf and half-orc were removed as separate options (mixed heritage = pick traits from one parent species).

---

## 4. Race ↔ class synergy matrix

★★★ = ideal fixed ASIs + traits · ★★ = good · ★ = playable (with Tasha's/MotM flexible ASIs **every combo is viable**).

| Class | ★★★ Best fits | ★★ Good fits | Why |
|---|---|---|---|
| Artificer | Rock Gnome, Hobgoblin, Vedalken | High Elf, Tiefling, Warforged | INT + CON, tinker's tools, armor access |
| Barbarian | Half-Orc, Goliath, Mountain Dwarf | Dragonborn, Bugbear, Orc | STR + CON, Relentless Endurance, Powerful Build |
| Bard | Half-Elf, Lightfoot Halfling, Satyr | Tiefling, Changeling, Tabaxi | CHA + DEX, extra skills |
| Cleric | Hill Dwarf, Wood Elf, Firbolg | Aasimar (Protector), Kalashtar, Mountain Dwarf | WIS + CON, armor, healing traits |
| Druid | Firbolg, Wood Elf, Kalashtar | Hill Dwarf, Lizardfolk, Water Genasi | WIS + CON, nature flavor |
| Fighter (STR) | Mountain Dwarf, Half-Orc, Variant Human | Dragonborn, Goliath, Githyanki | STR + CON, feats |
| Fighter (DEX) | Variant Human, Wood Elf, Tabaxi | Stout Halfling, Goblin | DEX + CON, mobility |
| Monk | Wood Elf, Tabaxi, Kenku | Aarakocra, Goblin, Githzerai | DEX + WIS, speed |
| Paladin | Half-Elf, Dragonborn, Aasimar | Variant Human, Half-Orc, Tiefling | STR + CHA, auras |
| Ranger | Wood Elf, Kenku, Tabaxi | Variant Human, Firbolg, Lizardfolk | DEX + WIS, stealth/perception |
| Rogue | Lightfoot Halfling, Goblin, Tabaxi | Drow, Kenku, Bugbear | DEX, Nimble Escape, stealth |
| Sorcerer | Tiefling, Half-Elf, Dragonborn (Draconic) | Aasimar, Yuan-ti, Lightfoot Halfling | CHA, resistances |
| Warlock | Tiefling, Half-Elf, Yuan-ti | Drow, Changeling, Aasimar | CHA, Magic Resistance |
| Wizard | High Elf, Gnome, Tiefling | Hobgoblin, Vedalken, Variant Human | INT + CON/DEX |

---

## 5. Skills reference

| Skill | Ability | Classes that can pick it at lv 1 |
|---|---|---|
| Acrobatics | DEX | Bard, Fighter, Monk, Rogue |
| Animal Handling | WIS | Barbarian, Bard, Druid, Fighter, Ranger |
| Arcana | INT | Artificer, Bard, Druid, Sorcerer, Warlock, Wizard |
| Athletics | STR | Barbarian, Bard, Fighter, Monk, Paladin, Ranger, Rogue |
| Deception | CHA | Bard, Rogue, Sorcerer, Warlock |
| History | INT | Artificer, Bard, Cleric, Fighter, Monk, Warlock, Wizard |
| Insight | WIS | Bard, Cleric, Druid, Fighter, Monk, Paladin, Ranger, Rogue, Sorcerer, Wizard |
| Intimidation | CHA | Barbarian, Bard, Fighter, Paladin, Rogue, Sorcerer, Warlock |
| Investigation | INT | Artificer, Bard, Ranger, Rogue, Warlock, Wizard |
| Medicine | WIS | Artificer, Bard, Cleric, Druid, Paladin, Wizard |
| Nature | INT | Artificer, Barbarian, Bard, Druid, Ranger, Warlock |
| Perception | WIS | Artificer, Barbarian, Bard, Druid, Fighter, Ranger, Rogue |
| Performance | CHA | Bard, Rogue |
| Persuasion | CHA | Bard, Cleric, Paladin, Rogue, Sorcerer |
| Religion | INT | Bard, Cleric, Druid, Monk, Paladin, Sorcerer, Warlock, Wizard |
| Sleight of Hand | DEX | Artificer, Bard, Rogue |
| Stealth | DEX | Bard, Monk, Ranger, Rogue |
| Survival | WIS | Barbarian, Bard, Druid, Fighter, Ranger |

Backgrounds add **2 skills** (+ tools/languages); races may add more (see §3). Duplicates can be swapped for any other skill.

---

## 6. Class-by-class breakdown

Format per class: **Core** → **Proficiencies** → **Key features by level** → **Subclasses** → **Signature spells / playstyle**.

### 6.1 Artificer (Eberron / TCE)
- **Core:** d8 · INT · Saves CON, INT · Multiclass req. INT 13.
- **Armor/Weapons:** light, medium, shields; simple weapons (firearms if setting allows).
- **Tools:** thieves' tools, tinker's tools, 1 artisan's tool.
- **Skills (2):** Arcana, History, Investigation, Medicine, Nature, Perception, Sleight of Hand.
- **Spellcasting:** half caster rounding **up** (slots from lv 1), prepared = INT mod + ½ level; casts through tools (focus). Cantrips 2 → 3 (10) → 4 (14).
- **Features:** 1 Magical Tinkering, Spellcasting · 2 Infuse Item (infusions known 4→12) · 3 Specialist, The Right Tool for the Job · 6 Tool Expertise · 7 Flash of Genius (add INT to a check/save as reaction) · 10 Magic Item Adept · 11 Spell-Storing Item · 14 Magic Item Savant · 18 Magic Item Master · 20 Soul of Artifice.
- **Subclasses (Specialist, lv 3):** Alchemist · Armorer · Artillerist · Battle Smith.
- **Signature spells:** *cure wounds, faerie fire, absorb elements, web, heat metal, haste, revivify, fly*.
- **Playstyle:** support/utility crafter; Armorer = tank, Battle Smith = pet + melee, Artillerist = blaster.

### 6.2 Barbarian
- **Core:** d12 · STR · Saves STR, CON · MC req. STR 13.
- **Armor/Weapons:** light, medium, shields; simple & martial.
- **Skills (2):** Animal Handling, Athletics, Intimidation, Nature, Perception, Survival.
- **Resources:** Rage 2/day (lv1) → 3 (3) → 4 (6) → 5 (12) → 6 (17) → unlimited (20); Rage damage +2 (1) / +3 (9) / +4 (16). Rage = adv. on STR checks/saves, resistance to bludgeoning/piercing/slashing.
- **Features:** 1 Rage, Unarmored Defense (10 + DEX + CON) · 2 Reckless Attack, Danger Sense · 3 Primal Path · 5 Extra Attack, Fast Movement (+10 ft) · 7 Feral Instinct · 9/13/17 Brutal Critical (+1/+2/+3 dice) · 11 Relentless Rage · 15 Persistent Rage · 18 Indomitable Might · 20 Primal Champion (+4 STR & CON, max 24).
- **Subclasses (Primal Path, lv 3):** Path of the Berserker (PHB) · Totem Warrior (PHB) · Ancestral Guardian (XGE) · Storm Herald (XGE) · Zealot (XGE) · Battlerager (SCAG, dwarf) · Beast (TCE) · Wild Magic (TCE) · Giant (BGG) · *2024:* World Tree, Wild Heart.
- **Playstyle:** frontline damage sponge; Totem (Bear) is the classic tank.

### 6.3 Bard
- **Core:** d8 · CHA · Saves DEX, CHA · MC req. CHA 13.
- **Armor/Weapons:** light armor; simple weapons, hand crossbows, longswords, rapiers, shortswords.
- **Tools:** 3 musical instruments. **Skills:** **any 3**.
- **Spellcasting:** full caster, spells known (4 → 22), cantrips 2 → 3 (4) → 4 (10); instrument as focus.
- **Resources:** Bardic Inspiration (CHA mod uses) d6 → d8 (5) → d10 (10) → d12 (15); recharges on short rest from lv 5 (Font of Inspiration).
- **Features:** 1 Spellcasting, Bardic Inspiration · 2 Jack of All Trades (½ PB to non-proficient checks), Song of Rest · 3 Bard College, Expertise (2 skills) · 5 Font of Inspiration · 6 Countercharm · 10 Expertise (2 more), Magical Secrets (any class's spells; again 14, 18) · 20 Superior Inspiration.
- **Subclasses (College, lv 3):** Lore (PHB) · Valor (PHB) · Glamour (XGE) · Swords (XGE) · Whispers (XGE) · Creation (TCE) · Eloquence (TCE/MOoT) · Spirits (VRGR) · *2024:* Dance.
- **Signature spells:** *vicious mockery, healing word, faerie fire, dissonant whispers, suggestion, hypnotic pattern, polymorph, greater invisibility, foresight*.

### 6.4 Cleric
- **Core:** d8 · WIS · Saves WIS, CHA · MC req. WIS 13.
- **Armor/Weapons:** light, medium, shields; simple weapons (some domains grant heavy armor/martial weapons).
- **Skills (2):** History, Insight, Medicine, Persuasion, Religion.
- **Spellcasting:** full caster, prepared = WIS mod + level from the entire cleric list; always-prepared domain spells; holy symbol focus. Cantrips 3 → 4 (4) → 5 (10).
- **Features:** 1 Spellcasting, Divine Domain · 2 Channel Divinity (Turn Undead + domain option; 1/rest → 2 at 6 → 3 at 18) · 5 Destroy Undead (CR ½ → CR 4 by 17) · 8 Divine Strike or Potent Spellcasting (domain) · 10 Divine Intervention (auto-success at 20).
- **Subclasses (Domain, lv 1):** Knowledge · Life · Light · Nature · Tempest · Trickery · War (all PHB) · Death (DMG) · Arcana (SCAG) · Forge (XGE) · Grave (XGE) · Order (TCE) · Peace (TCE) · Twilight (TCE).
- **Signature spells:** *guidance, sacred flame, toll the dead, bless, healing word, spiritual weapon, spirit guardians, revivify, banishment, mass cure wounds, heal, true resurrection*.

### 6.5 Druid
- **Core:** d8 · WIS · Saves INT, WIS · MC req. WIS 13.
- **Armor/Weapons:** light, medium, shields (no metal); clubs, daggers, darts, javelins, maces, quarterstaffs, scimitars, sickles, slings, spears.
- **Tools:** herbalism kit. **Skills (2):** Arcana, Animal Handling, Insight, Medicine, Nature, Perception, Religion, Survival.
- **Spellcasting:** full caster, prepared = WIS + level; druidic focus. Cantrips 2 → 3 (4) → 4 (10).
- **Features:** 1 Druidic (secret language), Spellcasting · 2 Wild Shape (2/short rest; max CR ¼ no fly/swim → CR ½ no fly at 4 → CR 1 at 8), Druid Circle · 18 Timeless Body, Beast Spells · 20 Archdruid (unlimited Wild Shape).
- **Subclasses (Circle, lv 2):** Land (PHB; Arctic/Coast/Desert/Forest/Grassland/Mountain/Swamp/Underdark) · Moon (PHB) · Dreams (XGE) · Shepherd (XGE) · Spores (GGR/TCE) · Stars (TCE) · Wildfire (TCE) · *2024:* Sea.
- **Signature spells:** *shillelagh, produce flame, goodberry, entangle, moonbeam, pass without trace, call lightning, conjure animals, polymorph, wall of stone, heal, shapechange*.

### 6.6 Fighter
- **Core:** d10 · STR or DEX · Saves STR, CON · MC req. STR 13 or DEX 13.
- **Armor/Weapons:** all armor, shields; simple & martial.
- **Skills (2):** Acrobatics, Animal Handling, Athletics, History, Insight, Intimidation, Perception, Survival.
- **Features:** 1 Fighting Style (Archery, Defense, Dueling, Great Weapon, Protection, Two-Weapon; TCE adds Blind Fighting, Interception, Superior Technique, Thrown, Unarmed), Second Wind (1d10 + level) · 2 Action Surge (2 uses at 17) · 3 Martial Archetype · 5/11/20 Extra Attack (2/3/4 attacks) · 9/13/17 Indomitable (reroll a save; 1→2→3 uses) · **7 ASIs** (4, 6, 8, 12, 14, 16, 19).
- **Subclasses (Archetype, lv 3):** Champion · Battle Master · Eldritch Knight (⅓ caster, INT, abjuration/evocation) (all PHB) · Purple Dragon Knight / Banneret (SCAG) · Arcane Archer · Cavalier · Samurai (XGE) · Echo Knight (EGW) · Psi Warrior · Rune Knight (TCE).
- **Playstyle:** most flexible martial; best feat user.

### 6.7 Monk
- **Core:** d8 · DEX & WIS · Saves STR, DEX · MC req. DEX 13 & WIS 13.
- **Armor/Weapons:** no armor; simple weapons, shortswords.
- **Tools:** 1 artisan's tool **or** musical instrument. **Skills (2):** Acrobatics, Athletics, History, Insight, Religion, Stealth.
- **Resources:** Ki points = monk level (from lv 2), short rest; Martial Arts die d4 → d6 (5) → d8 (11) → d10 (17); Unarmored Movement +10 ft → +30 ft (18).
- **Features:** 1 Unarmored Defense (10 + DEX + WIS), Martial Arts · 2 Ki (Flurry of Blows, Patient Defense, Step of the Wind), Unarmored Movement · 3 Monastic Tradition, Deflect Missiles · 4 Slow Fall · 5 Extra Attack, Stunning Strike · 6 Ki-Empowered Strikes · 7 Evasion, Stillness of Mind · 10 Purity of Body · 13 Tongue of the Sun and Moon · 14 Diamond Soul (proficient in all saves) · 15 Timeless Body · 18 Empty Body · 20 Perfect Self.
- **Subclasses (Tradition, lv 3):** Open Hand · Shadow · Four Elements (PHB) · Long Death · Sun Soul (SCAG/XGE) · Drunken Master · Kensei (XGE) · Mercy · Astral Self (TCE) · Ascendant Dragon (FTD).

### 6.8 Paladin
- **Core:** d10 · STR & CHA · Saves WIS, CHA · MC req. STR 13 & CHA 13.
- **Armor/Weapons:** all armor, shields; simple & martial.
- **Skills (2):** Athletics, Insight, Intimidation, Medicine, Persuasion, Religion.
- **Spellcasting:** half caster from lv 2, prepared = CHA + ½ level; oath spells always prepared.
- **Features:** 1 Divine Sense, Lay on Hands (5 × level HP pool) · 2 Fighting Style, Spellcasting, **Divine Smite** (2d8 radiant + 1d8 per slot level above 1st, +1d8 vs undead/fiends, max 5d8) · 3 Divine Health, Sacred Oath (Channel Divinity) · 5 Extra Attack · 6 Aura of Protection (+CHA to saves, 10 ft → 30 ft at 18) · 10 Aura of Courage · 11 Improved Divine Smite (+1d8 on every hit) · 14 Cleansing Touch.
- **Subclasses (Oath, lv 3):** Devotion · Ancients · Vengeance (PHB) · Oathbreaker (DMG) · Crown (SCAG) · Conquest · Redemption (XGE) · Glory · Watchers (TCE).
- **Signature spells:** *bless, shield of faith, find steed, aid, revivify, aura of vitality, banishment, destructive wave*.

### 6.9 Ranger
- **Core:** d10 · DEX & WIS · Saves STR, DEX · MC req. DEX 13 & WIS 13.
- **Armor/Weapons:** light, medium, shields; simple & martial.
- **Skills (3):** Animal Handling, Athletics, Insight, Investigation, Nature, Perception, Stealth, Survival.
- **Spellcasting:** half caster from lv 2, spells known (2 → 11).
- **Features:** 1 Favored Enemy, Natural Explorer (TCE alternatives: Favored Foe, Deft Explorer) · 2 Fighting Style, Spellcasting · 3 Ranger Archetype, Primeval Awareness (TCE: Primal Awareness) · 5 Extra Attack · 8 Land's Stride · 10 Hide in Plain Sight (TCE: Nature's Veil) · 14 Vanish · 18 Feral Senses · 20 Foe Slayer.
- **Subclasses (Conclave, lv 3):** Hunter · Beast Master (PHB; TCE Primal Companion) · Gloom Stalker · Horizon Walker · Monster Slayer (XGE) · Fey Wanderer · Swarmkeeper (TCE) · Drakewarden (FTD).
- **Signature spells:** *hunter's mark, goodberry, absorb elements, pass without trace, spike growth, conjure animals, conjure barrage, swift quiver*.

### 6.10 Rogue
- **Core:** d8 · DEX · Saves DEX, INT · MC req. DEX 13.
- **Armor/Weapons:** light armor; simple weapons, hand crossbows, longswords, rapiers, shortswords.
- **Tools:** thieves' tools. **Skills (4):** Acrobatics, Athletics, Deception, Insight, Intimidation, Investigation, Perception, Performance, Persuasion, Sleight of Hand, Stealth.
- **Resources:** Sneak Attack 1d6 at lv 1, +1d6 every odd level (10d6 at 19).
- **Features:** 1 Expertise (2), Sneak Attack, Thieves' Cant · 2 Cunning Action (Dash/Disengage/Hide as bonus action) · 3 Roguish Archetype (TCE: Steady Aim) · 5 Uncanny Dodge · 6 Expertise (2 more) · 7 Evasion · 11 Reliable Talent (min 10 on proficient checks) · 14 Blindsense · 15 Slippery Mind (WIS saves) · 18 Elusive · 20 Stroke of Luck · ASIs incl. lv 10.
- **Subclasses (Archetype, lv 3):** Thief · Assassin · Arcane Trickster (⅓ caster, INT, enchantment/illusion) (PHB) · Mastermind · Swashbuckler (SCAG/XGE) · Inquisitive · Scout (XGE) · Phantom · Soulknife (TCE).

### 6.11 Sorcerer
- **Core:** d6 · CHA · Saves CON, CHA · MC req. CHA 13.
- **Armor/Weapons:** none; daggers, darts, slings, quarterstaffs, light crossbows.
- **Skills (2):** Arcana, Deception, Insight, Intimidation, Persuasion, Religion.
- **Spellcasting:** full caster, spells known (2 → 15), cantrips 4 → 5 (4) → 6 (10).
- **Resources:** Sorcery Points = sorcerer level (from lv 2); Flexible Casting (convert points ↔ slots).
- **Features:** 1 Spellcasting, Sorcerous Origin · 2 Font of Magic · 3/10/17 Metamagic (2/3/4 options: Careful, Distant, Empowered, Extended, Heightened, Quickened, Subtle, Twinned; TCE adds Seeking, Transmuted) · 20 Sorcerous Restoration.
- **Subclasses (Origin, lv 1):** Draconic Bloodline · Wild Magic (PHB) · Storm Sorcery (SCAG/XGE) · Divine Soul · Shadow Magic (XGE) · Aberrant Mind · Clockwork Soul (TCE) · Lunar Sorcery (DSotDQ).
- **Signature spells:** *fire bolt, shield, chromatic orb, misty step, fireball, haste, counterspell, polymorph, wall of force (via Divine Soul/Aberrant lists), wish*.

### 6.12 Warlock
- **Core:** d8 · CHA · Saves WIS, CHA · MC req. CHA 13.
- **Armor/Weapons:** light armor; simple weapons.
- **Skills (2):** Arcana, Deception, History, Intimidation, Investigation, Nature, Religion.
- **Spellcasting:** **Pact Magic** — few slots, always cast at highest slot level, recharge on **short rest**; spells known 2 → 15.
- **Features:** 1 Otherworldly Patron, Pact Magic · 2 Eldritch Invocations (2 → 8; e.g., Agonizing Blast, Repelling Blast, Devil's Sight, Mask of Many Faces) · 3 Pact Boon (Blade, Chain, Tome; TCE adds Talisman) · 11/13/15/17 Mystic Arcanum (one 6th/7th/8th/9th-level spell 1/long rest each) · 20 Eldritch Master.
- **Subclasses (Patron, lv 1):** Archfey · Fiend · Great Old One (PHB) · Undying (SCAG) · Celestial · Hexblade (XGE) · Fathomless · Genie (TCE) · Undead (VRGR).
- **Signature spells:** *eldritch blast, hex, armor of Agathys, misty step, hunger of Hadar, hypnotic pattern, banishment, synaptic static, eyebite, forcecage, power word kill*.

### 6.13 Wizard
- **Core:** d6 · INT · Saves INT, WIS · MC req. INT 13.
- **Armor/Weapons:** none; daggers, darts, slings, quarterstaffs, light crossbows.
- **Skills (2):** Arcana, History, Insight, Investigation, Medicine, Religion.
- **Spellcasting:** full caster; **spellbook** (6 spells at lv 1, +2 per level, copy scrolls/books at 50 gp × spell level); prepared = INT + level; **ritual casting** from the book. Cantrips 3 → 4 (4) → 5 (10).
- **Features:** 1 Spellcasting, Arcane Recovery (recover slots totaling ½ level on short rest, 1/day) · 2 Arcane Tradition · 18 Spell Mastery (one 1st + one 2nd at will) · 20 Signature Spells (two 3rd-level free 1/short rest).
- **Subclasses (Tradition, lv 2):** Abjuration · Conjuration · Divination · Enchantment · Evocation · Illusion · Necromancy · Transmutation (PHB) · Bladesinging (SCAG/TCE) · War Magic (XGE) · Chronurgy · Graviturgy (EGW) · Order of Scribes (TCE).
- **Signature spells:** *mage hand, fire bolt, shield, find familiar, magic missile, misty step, web, fireball, counterspell, polymorph, wall of force, simulacrum, wish*.

### 6.14 Unofficial but popular
- **Blood Hunter** (Critical Role / DMs Guild, Matt Mercer): d10, STR or DEX + WIS, Crimson Rites, Blood Curses; Orders: Ghostslayer, Lycan, Mutant, Profane Soul.
- **Unearthed Arcana:** Mystic (psionics, cancelled), Revised Ranger, Psion (UA 2025).

---

## 7. Spellcasting tables & signature spells

### 7.1 Spellcasting ability & focus

| Class | Ability | Known / Prepared | Ritual casting | Focus |
|---|---|---|---|---|
| Artificer | INT | Prepared (INT + ½ lvl) | Yes (prepared) | Thieves'/artisan's tools |
| Bard | CHA | Known | Yes (known) | Musical instrument |
| Cleric | WIS | Prepared (WIS + lvl) | Yes (prepared) | Holy symbol |
| Druid | WIS | Prepared (WIS + lvl) | Yes (prepared) | Druidic focus |
| Paladin | CHA | Prepared (CHA + ½ lvl) | No | Holy symbol |
| Ranger | WIS | Known | No (TCE optional: no) | — (TCE: druidic focus) |
| Sorcerer | CHA | Known | No | Arcane focus |
| Warlock | CHA | Known | Only with Book of Ancient Secrets | Arcane focus |
| Wizard | INT | Spellbook + prepared | Yes (from book, unprepared) | Arcane focus |

**Spell save DC** = 8 + proficiency bonus + ability mod · **Spell attack** = proficiency bonus + ability mod.

### 7.2 Full casters (Bard, Cleric, Druid, Sorcerer, Wizard)

| Lvl | 1st | 2nd | 3rd | 4th | 5th | 6th | 7th | 8th | 9th |
|---|---|---|---|---|---|---|---|---|---|
| 1 | 2 | | | | | | | | |
| 2 | 3 | | | | | | | | |
| 3 | 4 | 2 | | | | | | | |
| 4 | 4 | 3 | | | | | | | |
| 5 | 4 | 3 | 2 | | | | | | |
| 6 | 4 | 3 | 3 | | | | | | |
| 7 | 4 | 3 | 3 | 1 | | | | | |
| 8 | 4 | 3 | 3 | 2 | | | | | |
| 9 | 4 | 3 | 3 | 3 | 1 | | | | |
| 10 | 4 | 3 | 3 | 3 | 2 | | | | |
| 11–12 | 4 | 3 | 3 | 3 | 2 | 1 | | | |
| 13–14 | 4 | 3 | 3 | 3 | 2 | 1 | 1 | | |
| 15–16 | 4 | 3 | 3 | 3 | 2 | 1 | 1 | 1 | |
| 17 | 4 | 3 | 3 | 3 | 2 | 1 | 1 | 1 | 1 |
| 18 | 4 | 3 | 3 | 3 | 3 | 1 | 1 | 1 | 1 |
| 19 | 4 | 3 | 3 | 3 | 3 | 2 | 1 | 1 | 1 |
| 20 | 4 | 3 | 3 | 3 | 3 | 2 | 2 | 1 | 1 |

### 7.3 Half casters (Paladin, Ranger from lv 2 · Artificer from lv 1)

| Lvl | 1st | 2nd | 3rd | 4th | 5th |
|---|---|---|---|---|---|
| 1 (Artificer only) | 2 | | | | |
| 2 | 2 | | | | |
| 3–4 | 3 | | | | |
| 5–6 | 4 | 2 | | | |
| 7–8 | 4 | 3 | | | |
| 9–10 | 4 | 3 | 2 | | |
| 11–12 | 4 | 3 | 3 | | |
| 13–14 | 4 | 3 | 3 | 1 | |
| 15–16 | 4 | 3 | 3 | 2 | |
| 17–18 | 4 | 3 | 3 | 3 | 1 |
| 19–20 | 4 | 3 | 3 | 3 | 2 |

**Third casters** (Eldritch Knight, Arcane Trickster): slots from lv 3, max 4th-level spells at lv 19.

### 7.4 Warlock Pact Magic

| Lvl | Slots | Slot level | Cantrips | Spells known | Invocations |
|---|---|---|---|---|---|
| 1 | 1 | 1st | 2 | 2 | — |
| 2 | 2 | 1st | 2 | 3 | 2 |
| 3–4 | 2 | 2nd | 2 → 3 (4) | 4–5 | 2 |
| 5–6 | 2 | 3rd | 3 | 6–7 | 3 |
| 7–8 | 2 | 4th | 3 | 8–9 | 4 |
| 9–10 | 2 | 5th | 3 → 4 (10) | 10 | 5 |
| 11–16 | 3 | 5th | 4 | 11–13 | 5–7 |
| 17–20 | 4 | 5th | 4 | 14–15 | 7–8 |

### 7.5 Signature spells by spell level (class access)

| Lvl | Spell | School | Classes |
|---|---|---|---|
| 0 | *Eldritch Blast* | Evocation | Warlock |
| 0 | *Fire Bolt* | Evocation | Sorcerer, Wizard, Artificer |
| 0 | *Sacred Flame* | Evocation | Cleric |
| 0 | *Guidance* | Divination | Cleric, Druid, Artificer |
| 0 | *Vicious Mockery* | Enchantment | Bard |
| 0 | *Mage Hand* | Conjuration | Bard, Sorcerer, Warlock, Wizard, Artificer |
| 1 | *Cure Wounds* / *Healing Word* | Evocation | Bard, Cleric, Druid, Paladin*, Ranger*, Artificer* (*Cure Wounds only) |
| 1 | *Shield* | Abjuration | Sorcerer, Wizard (Artificer via Armorer) |
| 1 | *Bless* | Enchantment | Cleric, Paladin |
| 1 | *Hunter's Mark* | Divination | Ranger |
| 1 | *Hex* | Enchantment | Warlock |
| 1 | *Sleep* | Enchantment | Bard, Sorcerer, Wizard |
| 2 | *Misty Step* | Conjuration | Sorcerer, Warlock, Wizard |
| 2 | *Spiritual Weapon* | Evocation | Cleric |
| 2 | *Pass without Trace* | Abjuration | Druid, Ranger |
| 2 | *Hold Person* | Enchantment | Bard, Cleric, Druid, Sorcerer, Warlock, Wizard |
| 3 | *Fireball* | Evocation | Sorcerer, Wizard |
| 3 | *Spirit Guardians* | Conjuration | Cleric |
| 3 | *Counterspell* | Abjuration | Sorcerer, Warlock, Wizard |
| 3 | *Hypnotic Pattern* | Illusion | Bard, Sorcerer, Warlock, Wizard |
| 3 | *Revivify* | Necromancy | Cleric, Paladin, Artificer, Druid (TCE), Ranger (TCE) |
| 4 | *Polymorph* | Transmutation | Bard, Druid, Sorcerer, Wizard |
| 4 | *Banishment* | Abjuration | Cleric, Paladin, Sorcerer, Warlock, Wizard |
| 5 | *Wall of Force* | Evocation | Wizard |
| 5 | *Mass Cure Wounds* | Evocation | Bard, Cleric, Druid |
| 6 | *Heal* | Evocation | Cleric, Druid |
| 7 | *Forcecage* | Evocation | Bard, Warlock, Wizard |
| 8 | *Feeblemind* | Enchantment | Bard, Druid, Warlock, Wizard |
| 9 | *Wish* | Conjuration | Sorcerer, Wizard |
| 9 | *True Resurrection* | Necromancy | Cleric, Druid |

---

## 8. Multiclassing

**Prerequisites** (must meet both current & new class): Artificer INT 13 · Barbarian STR 13 · Bard CHA 13 · Cleric WIS 13 · Druid WIS 13 · Fighter STR 13 or DEX 13 · Monk DEX 13 + WIS 13 · Paladin STR 13 + CHA 13 · Ranger DEX 13 + WIS 13 · Rogue DEX 13 · Sorcerer CHA 13 · Warlock CHA 13 · Wizard INT 13.

**Proficiencies gained when multiclassing in:**

| Class | Gains |
|---|---|
| Artificer | Light & medium armor, shields, thieves' & tinker's tools |
| Barbarian | Shields, simple & martial weapons |
| Bard | Light armor, 1 skill, 1 instrument |
| Cleric | Light & medium armor, shields |
| Druid | Light & medium armor, shields (non-metal) |
| Fighter | Light & medium armor, shields, simple & martial weapons |
| Monk | Simple weapons, shortswords |
| Paladin | Light & medium armor, shields, simple & martial weapons |
| Ranger | Light & medium armor, shields, simple & martial weapons, 1 skill |
| Rogue | Light armor, 1 skill, thieves' tools |
| Sorcerer / Wizard | — |
| Warlock | Light armor, simple weapons |

**Caster level** = full levels (Bard, Cleric, Druid, Sorc, Wizard) + ½ (Paladin, Ranger, rounded down) + ½ Artificer (rounded **up**) + ⅓ (EK/AT, rounded down). Use the full-caster table for slots. Warlock Pact Magic stays separate but slots are interchangeable.
**Extra Attack doesn't stack** across classes. **Unarmored Defense** — only one source.

---

## 9. 2024 PHB (5.5e) changes

- **Origins:** species have no ASIs; **backgrounds** grant ASIs (+2/+1 or +1/+1/+1 among three abilities), 2 skills, 1 tool, and an **Origin feat** (e.g., Alert, Magic Initiate, Tough, Lucky).
- **All subclasses start at level 3**; level 19 = **Epic Boon** feat; feats have levels/prerequisites.
- **Weapon Mastery** (Barbarian, Fighter, Paladin, Ranger, Rogue): properties like Cleave, Graze, Nick, Push, Sap, Slow, Topple, Vex.
- **Class highlights:** Barbarian *Brutal Strike*; Bard inspiration on short rest from lv 1 tweaks; Cleric/Druid choose *Divine Order* / *Primal Order*; Druid Wild Shape = known forms + temp HP; Fighter *Tactical Mind*, *Studied Attacks*; Monk Ki → **Focus**, larger martial arts die; Paladin *Divine Smite* becomes a spell, Lay on Hands as bonus action; Ranger *Hunter's Mark* built in; Rogue *Cunning Strike*; Sorcerer *Innate Sorcery*; Warlock invocations from lv 1 (Pact Boons become invocations); Wizard *Scholar* (expertise) and *Memorize Spell*.
- **PHB 2024 subclasses (4 per class):**

| Class | Subclasses |
|---|---|
| Barbarian | Berserker, Wild Heart, World Tree, Zealot |
| Bard | Dance, Glamour, Lore, Valor |
| Cleric | Life, Light, Trickery, War |
| Druid | Land, Moon, Sea, Stars |
| Fighter | Battle Master, Champion, Eldritch Knight, Psi Warrior |
| Monk | Mercy, Shadow, Elements, Open Hand |
| Paladin | Devotion, Glory, Ancients, Vengeance |
| Ranger | Beast Master, Fey Wanderer, Gloom Stalker, Hunter |
| Rogue | Arcane Trickster, Assassin, Soulknife, Thief |
| Sorcerer | Aberrant, Clockwork, Draconic, Wild Magic |
| Warlock | Archfey, Celestial, Fiend, Great Old One |
| Wizard | Abjurer, Diviner, Evoker, Illusionist |

Older (2014-era) subclasses remain compatible with 2024 classes per WotC guidance.

---

## 10. Five new original classes (homebrew)

> Original designs for RealmForge. Balanced as first drafts against PHB classes — **playtest before shipping**. Each uses one new core resource so the rules engine (`shared/`) can model it cleanly.

| # | Class | Hit Die | Primary | Saves | Role | Core resource |
|---|---|---|---|---|---|---|
| 1 | **Cartomancer** | d8 | CHA | DEX, CHA | Controller / luck manipulator | Fate Deck (hand of cards) |
| 2 | **Graftwright** | d10 | CON & INT | STR, CON | Shapeshifting bruiser | Grafts (harvested monster parts) |
| 3 | **Wardkeeper** | d10 | INT | CON, INT | Battlefield tank / zone control | Sigil Charges |
| 4 | **Dreamwalker** | d8 | WIS | WIS, CHA | Psychic support / infiltrator | Lucidity points |
| 5 | **Chainwarden** | d10 | STR | STR, WIS | Grappler / tether controller | Bindings |

### 10.1 Cartomancer — "Every hand is a prophecy."
- **Proficiencies:** light armor; simple weapons, hand crossbows, darts (cards count as darts, 1d4); gaming set (cards). **Skills (2):** Deception, Insight, Investigation, Performance, Persuasion, Sleight of Hand.
- **Fate Deck:** 20-card personal deck (5 suits × values 1–4). Draw a hand of 3 + CHA mod cards on a long rest; redraw 2 on a short rest.
  - **Play a card** (bonus action): *Blades* add damage = card value × 1d6; *Shields* grant temp HP/AC; *Coins* swap a d20 result with card value × 5; *Stars* = minor utility spell effect; *Masks* impose disadvantage/charm.
- **Features:** 1 Fate Deck, Read the Omens (adv. on initiative after a short rest) · 2 Stacked Deck (peek top card) · 3 Arcana (subclass) · 5 Double Draw (play 2 cards/turn) · 7 Fool's Gambit (reaction: force reroll of any d20 within 60 ft) · 11 Wild Card · 15 Full House (play 3 identical suits for a massive combo) · 20 The World (once/day, choose the result of any d20 roll).
- **Subclasses:** *Major Arcana* (big single-target fate effects) · *House Dealer* (party buffs, "dealing" cards to allies) · *Cursed Deck* (draws shared with enemies, high risk/reward).
- **Synergy races:** Half-Elf, Tiefling, Satyr, Changeling.

### 10.2 Graftwright — "Every monster I kill makes me stronger."
- **Proficiencies:** light & medium armor; simple & martial weapons; alchemist's supplies, leatherworker's tools. **Skills (2):** Athletics, Medicine, Nature, Survival, Intimidation, Investigation.
- **Grafts:** after defeating a creature (CR ≥ ¼ level), harvest a part during a short rest (Medicine check). Attach up to **PB** grafts: *Claws* (1d8 natural weapons), *Gills*, *Chitin plates* (+2 AC), *Eye stalks* (darkvision 60 / see invisible at 11), *Wings* (fly speed at 9), *Venom glands* (+1d6 poison).
- **Graft Strain:** each graft beyond CON mod gives 1 level of exhaustion-like "strain" until a long rest.
- **Features:** 1 Grafting, Living Armor (AC 12 + CON) · 2 Adaptive Biology (resistance to last damage type taken, 1/short rest) · 3 Lineage (subclass) · 5 Extra Attack · 7 Regenerative Tissue (regain HP = CON mod at start of turn when bloodied) · 11 Apex Graft (a CR-scaled legendary part) · 15 Chimeric Form · 20 Abomination Ascendant.
- **Subclasses:** *Lineage of the Hydra* (regeneration, multiple bite attacks) · *Lineage of the Mantis* (speed, crit-based) · *Lineage of the Mind Flayer* (psionic grafts, INT spells).
- **Synergy races:** Half-Orc, Lizardfolk, Simic Hybrid, Warforged (mechanical grafts flavor).

### 10.3 Wardkeeper — "Here, nothing passes."
- **Proficiencies:** all armor, shields; simple & martial weapons; calligrapher's supplies. **Skills (2):** Arcana, Athletics, History, Insight, Perception, Religion.
- **Sigil Charges:** INT mod + ½ level (short rest). Spend 1 to inscribe a 10-ft **ward zone** within 60 ft (lasts 1 min, max zones = PB):
  - *Ward of Thorns* (difficult terrain + 1d6 piercing) · *Ward of Sanctuary* (allies +2 AC) · *Ward of Silence* (no verbal spells) · *Ward of Gravity* (pull 10 ft toward center).
- **Spellcasting:** ⅓ caster (INT, abjuration & conjuration focus).
- **Features:** 1 Sigils, Steadfast (adv. vs shoved/knocked prone) · 2 Interdiction (reaction: enemy entering your zone makes a STR save or stops) · 3 Order (subclass) · 5 Extra Attack · 7 Layered Wards (zones overlap & stack) · 11 Glyph Fortress (zones last 10 min) · 15 Bastion (allies in your zones gain half cover) · 20 Unbreakable Sanctum.
- **Subclasses:** *Order of the Bulwark* (pure tank) · *Order of the Prison* (lock down single targets, anti-teleport) · *Order of the Beacon* (healing/radiant zones).
- **Synergy races:** Mountain Dwarf, Hobgoblin, Warforged, Rock Gnome.

### 10.4 Dreamwalker — "Sleep is a door, and I hold the key."
- **Proficiencies:** light armor; simple weapons, hand crossbows; herbalism kit. **Skills (2):** Arcana, Deception, Insight, Medicine, Perception, Stealth.
- **Lucidity:** points = level (long rest). **Full caster** (WIS, known spells) with a custom list (enchantment, illusion, psychic).
- **Dream mechanics:** *Dream Projection* (lv 1) — touch a sleeping/unconscious creature to read surface memories; *Nightmare* (spend Lucidity: target makes WIS save or is frightened + 1d8 psychic per point); *Waking Dream* (illusions become semi-real, deal half damage on failed INT save).
- **Features:** 1 Lucidity, Dream Projection · 2 Restful Lullaby (allies regain extra HP dice on short rest) · 3 Path (subclass) · 6 Sleepless Mind (immune to magical sleep; resist psychic) · 9 Dreamgate (travel between two sleepers' locations, 1/long rest) · 14 Shared Dream (telepathic link across party) · 18 Lord of Reverie · 20 Endless Night.
- **Subclasses:** *Path of the Oneiromancer* (prophecy, divination) · *Path of the Nightmare* (fear & psychic damage) · *Path of the Somnambulist* (sleepwalking body acts as a second "self").
- **Synergy races:** Kalashtar, Firbolg, Elf (Trance flavor), Changeling.

### 10.5 Chainwarden — "What I bind stays bound."
- **Proficiencies:** light, medium & heavy armor; simple & martial weapons; **spiked chain** (special: 1d10 piercing, reach 15 ft, finesse-optional, grapple-capable); smith's tools. **Skills (2):** Athletics, Intimidation, Insight, Perception, Religion, Survival.
- **Bindings:** PB uses (short rest). On a hit, spend 1 to **tether** a creature (STR save vs 8 + PB + STR): it can't move more than 15 ft from you, and you may pull it 10 ft as a bonus action.
- **Features:** 1 Chain Mastery, Binding · 2 Fighting Style · 3 Oath of Chains (subclass) · 5 Extra Attack · 6 Anchor (can't be moved against your will while tethered) · 9 Multi-Tether (bind 2 creatures; slam them together for 2d8) · 13 Iron Judgment (tethered foes have disadvantage on saves vs your effects) · 17 Unbreakable Links · 20 The Last Chain (banish a tethered creature to a pocket prison for 1 min).
- **Subclasses:** *Jailer* (anti-mage: tethered casters must make concentration checks to cast) · *Reaper* (scythe-chain, necrotic, life drain) · *Leviathan* (giant anchor chain, forced movement & prone).
- **Synergy races:** Goliath, Half-Orc, Bugbear (reach), Dragonborn.

---

### Implementation notes for RealmForge
- Current Character Wizard ships **6 races / 6 classes** (see `shared/src/srd.ts`, `client/src/lib/srdData.ts`). Expanding to the full 13 classes + subclasses requires: class data (HD, saves, skills, profs), slot progression tables (§7), and subclass feature hooks in the rules engine.
- Only **SRD 5.1/5.2** content is CC-BY-4.0 (1 subclass per class in SRD 5.1; e.g., Berserker, Lore, Life, Land, Champion, Open Hand, Devotion, Hunter, Thief, Draconic, Fiend, Evocation). Other subclasses/races need original descriptions, not verbatim text.
