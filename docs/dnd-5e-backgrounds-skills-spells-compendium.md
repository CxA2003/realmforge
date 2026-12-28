# D&D 5e — Backgrounds, Skills, Spells & Homebrew Expansion (RealmForge reference)

> **TL;DR**
> - Companion to [dnd-5e-classes-compendium.md](dnd-5e-classes-compendium.md). Covers **all 13 official 5e classes**, **Blood Hunter**, and the **5 RealmForge homebrew classes** (*Cartomancer, Graftwright, Wardkeeper, Dreamwalker, Chainwarden*).
> - Reference tables for **PHB 2014 (13 + variants)** and **PHB 2024 (16)** backgrounds, selected supplement backgrounds, **all 10 PHB 2024 Origin Feats**, tools, equipment packs, and expanded class-by-class loadouts.
> - **Original RealmForge homebrew creations** based on every class in the compendium:
>   - **18 new backgrounds** (one per official + homebrew class, dual-compatible with 2014 & 2024 rules).
>   - **6 new optional skills** (with DC benchmarks and SRD-fallback mappings).
>   - **32 new original spells** (cantrip through 9th level) spanning all casters, half-casters, third-casters, and *Dreamwalker / Wardkeeper / Graftwright (Mind Flayer)*.
>   - **9 new Origin Feats** + **10 new signature gear/focus items**.
>
> **Sources & licensing:** PHB 2014, PHB 2024, SRD 5.1/5.2 (CC-BY-4.0), SCAG, VRGR, WBtW, ERLW, XGE, TCE. Only SRD content may be shipped verbatim in-app; all non-SRD official content is summarized for design reference. All homebrew entries (Sections 7–10) are original first-draft designs for RealmForge — **playtest before shipping**.

---

## Table of contents
1. [Official D&D 5e backgrounds](#1-official-dd-5e-backgrounds)
2. [Origin feats (PHB 2024) & key combat/caster feats](#2-origin-feats-phb-2024--key-combatcaster-feats)
3. [Skills, tools & starting equipment packs](#3-skills-tools--starting-equipment-packs)
4. [Class-by-class loadouts (13 official + Blood Hunter + 5 homebrew)](#4-class-by-class-loadouts-13-official--blood-hunter--5-homebrew)
5. [Expanded official spell lists by class](#5-expanded-official-spell-lists-by-class)
6. [Background ↔ class synergy matrix](#6-background--class-synergy-matrix)
7. [18 new original backgrounds (homebrew)](#7-18-new-original-backgrounds-homebrew)
8. [6 new optional skills (homebrew)](#8-6-new-optional-skills-homebrew)
9. [32 new original spells (homebrew)](#9-32-new-original-spells-homebrew)
10. [9 new origin feats & signature gear (homebrew)](#10-9-new-origin-feats--signature-gear-homebrew)
11. [Implementation notes for RealmForge](#11-implementation-notes-for-realmforge)

---

## 1. Official D&D 5e backgrounds

> **Rules era difference:**
> - **2014 PHB:** 2 skills, 2 tools/languages combined, starting gear, and a narrative **Background Feature**. No ASIs or feats.
> - **2024 PHB:** 3 listed abilities (**+2/+1** or **+1/+1/+1**), **1 Origin Feat**, 2 skills, 1 tool, and gear **or 50 gp**. Languages come from species/campaign instead.

### 1.1 PHB 2014 core backgrounds (13 + variants)

| Background (Variant) | Skills | Tools | Languages | Feature |
|---|---|---|---|---|
| **Acolyte** | Insight, Religion | — | 2 of choice | Shelter of the Faithful |
| **Charlatan** | Deception, Sleight of Hand | Disguise kit, forgery kit | — | False Identity |
| **Criminal** *(Spy)* | Deception, Stealth | 1 gaming set, thieves' tools | — | Criminal Contact |
| **Entertainer** *(Gladiator)* | Acrobatics, Performance | Disguise kit, 1 instrument *(Gladiator: unusual weapon)* | — | Popular Demand |
| **Folk Hero** | Animal Handling, Survival | 1 artisan's tool, land vehicles | — | Rustic Hospitality |
| **Guild Artisan** *(Guild Merchant)* | Insight, Persuasion | 1 artisan's tool | 1 of choice | Guild Membership |
| **Hermit** | Medicine, Religion | Herbalism kit | 1 of choice | Discovery |
| **Noble** *(Knight)* | History, Persuasion | 1 gaming set | 1 of choice | Position of Privilege *(Knight: Retainers)* |
| **Outlander** | Athletics, Survival | 1 musical instrument | 1 of choice | Wanderer |
| **Sage** | Arcana, History | — | 2 of choice | Researcher |
| **Sailor** *(Pirate)* | Athletics, Perception | Navigator's tools, water vehicles | — | Ship's Passage *(Pirate: Bad Reputation)* |
| **Soldier** | Athletics, Intimidation | 1 gaming set, land vehicles | — | Military Rank |
| **Urchin** | Sleight of Hand, Stealth | Disguise kit, thieves' tools | — | City Secrets |

### 1.2 PHB 2024 (5.5e) core backgrounds (16)

| Background | Ability scores (+2/+1 or +1/+1/+1) | Skills | Tool | Origin Feat |
|---|---|---|---|---|
| **Acolyte** | INT, WIS, CHA | Insight, Religion | Calligrapher's supplies | Magic Initiate (Cleric) |
| **Artisan** | STR, DEX, INT | Investigation, Persuasion | 1 artisan's tool | Crafter |
| **Charlatan** | DEX, CON, CHA | Deception, Sleight of Hand | Forgery kit | Skilled |
| **Criminal** | DEX, CON, INT | Sleight of Hand, Stealth | Thieves' tools | Alert |
| **Entertainer** | STR, DEX, CHA | Acrobatics, Performance | 1 musical instrument | Musician |
| **Farmer** | STR, CON, WIS | Animal Handling, Nature | Carpenter's tools | Tough |
| **Guard** | STR, INT, WIS | Athletics, Perception | 1 gaming set | Alert |
| **Guide** | DEX, CON, WIS | Stealth, Survival | Cartographer's or navigator's tools | Magic Initiate (Druid) |
| **Hermit** | CON, WIS, CHA | Medicine, Religion | Herbalism kit | Healer |
| **Merchant** | CON, INT, CHA | Animal Handling, Persuasion | Navigator's tools | Lucky |
| **Noble** | STR, INT, CHA | History, Persuasion | 1 gaming set | Skilled |
| **Sage** | CON, INT, WIS | Arcana, History | Calligrapher's supplies | Magic Initiate (Wizard) |
| **Sailor** | STR, DEX, WIS | Acrobatics, Perception | Navigator's tools | Tavern Brawler |
| **Scribe** | DEX, INT, WIS | Investigation, Perception | Calligrapher's supplies | Skilled |
| **Soldier** | STR, DEX, CON | Athletics, Intimidation | 1 gaming set | Savage Attacker |
| **Wayfarer** | DEX, WIS, CHA | Insight, Stealth | Thieves' tools | Lucky |

> *2024 Custom Background rule:* Pick any 3 abilities (+2/+1 or +1/+1/+1), 2 skills, 1 tool, and 1 Origin Feat to convert older backgrounds.

### 1.3 Selected official supplement backgrounds

| Background | Source | Skills | Tools | Languages |
|---|---|---|---|---|
| **Cloistered Scholar** | SCAG | History + 1 of (Arcana, Nature, Religion) | — | 2 of choice |
| **Far Traveler** | SCAG | Insight, Perception | 1 instrument or gaming set | 1 of choice |
| **Urban Bounty Hunter** | SCAG | 2 of (Deception, Insight, Persuasion, Stealth) | 2 of (gaming set, instrument, thieves' tools) | — |
| **Haunted One** | CoS / VRGR | 2 of (Arcana, Investigation, Religion, Survival) | — | 2 (1 exotic) |
| **Feylost** | WBtW | Deception, Survival | 1 musical instrument | 1 (Elvish, Gnomish, Goblin, or Sylvan) |
| **Witchlight Hand** | WBtW | Performance, Sleight of Hand | 1 gaming set or instrument | — |
| **House Agent** | ERLW | Investigation, Persuasion | 1 house artisan's tool or gaming set | 2 of choice |

---

## 2. Origin feats (PHB 2024) & key combat/caster feats

### 2.1 The 10 PHB 2024 Origin Feats (Level 1)

| Origin Feat | Summary effect | Best for |
|---|---|---|
| **Alert** | Add PB to Initiative; may swap Initiative with a willing ally | Rogue, Wizard, Ranger, Cartomancer |
| **Crafter** | 3 Artisan's Tools, 20% nonmagical discount, fast long-rest crafting | Artificer, Graftwright, Wardkeeper |
| **Healer** | Spend a target's Hit Die + PB with a healer's kit; reroll 1s on healing dice | Cleric, Druid, Dreamwalker, Graftwright |
| **Lucky** | PB Luck Points/long rest: advantage on a d20 test or disadvantage on an attacker | Cartomancer, Rogue, Bard, everyone |
| **Magic Initiate** | 2 cantrips + 1st-level spell (Cleric/Druid/Wizard list), 1 free cast/long rest; INT/WIS/CHA | Martials, Wardkeeper, Dreamwalker |
| **Musician** | 3 instrument profs; grant Heroic Inspiration to PB allies on short/long rest | Bard, Paladin, Cartomancer |
| **Savage Attacker** | Once/turn roll weapon damage dice twice, pick either | Barbarian, Paladin, Fighter, Chainwarden |
| **Skilled** | Gain proficiency in any 3 skills or tools | Rogue, Bard, Artificer, Wardkeeper |
| **Tavern Brawler** | d4 unarmed, reroll 1s, improvised weapon prof, push 5 ft on hit | Monk, Fighter, Barbarian, Chainwarden |
| **Tough** | +2 max HP per level (retroactive) | Barbarian, Fighter, Graftwright, Frontliners |

### 2.2 Classic 2014 / high-impact feats by archetype

- **Martial melee:** Great Weapon Master, Polearm Master, Sentinel, Slasher/Crusher/Piercer, Grappler (Chainwarden synergy).
- **Ranged / skirmisher:** Sharpshooter, Crossbow Expert, Mobile, Skulker.
- **Casters & half-casters:** War Caster, Resilient (CON), Fey Touched, Shadow Touched, Telekinetic, Metamagic Adept, Spell Sniper.
- **Support & utility:** Inspiring Leader, Alert, Observant, Keen Mind, Skill Expert, Ritually-focused *Ritual Caster*.

---

## 3. Skills, tools & starting equipment packs

### 3.1 All 18 official skills (with homebrew class access)

| Skill | Ability | Official classes (lv 1) | Homebrew classes (lv 1, §10 of classes doc) |
|---|---|---|---|
| **Acrobatics** | DEX | Bard, Fighter, Monk, Rogue | — |
| **Animal Handling** | WIS | Barbarian, Bard, Druid, Fighter, Ranger | — |
| **Arcana** | INT | Artificer, Bard, Druid, Sorcerer, Warlock, Wizard | Wardkeeper, Dreamwalker |
| **Athletics** | STR | Barbarian, Bard, Fighter, Monk, Paladin, Ranger, Rogue | Graftwright, Wardkeeper, Chainwarden |
| **Deception** | CHA | Bard, Rogue, Sorcerer, Warlock | Cartomancer, Dreamwalker |
| **History** | INT | Artificer, Bard, Cleric, Fighter, Monk, Warlock, Wizard | Wardkeeper |
| **Insight** | WIS | Bard, Cleric, Druid, Fighter, Monk, Paladin, Ranger, Rogue, Sorcerer, Wizard | Cartomancer, Wardkeeper, Dreamwalker, Chainwarden |
| **Intimidation** | CHA | Barbarian, Bard, Fighter, Paladin, Rogue, Sorcerer, Warlock | Graftwright, Chainwarden |
| **Investigation** | INT | Artificer, Bard, Ranger, Rogue, Warlock, Wizard | Cartomancer, Graftwright |
| **Medicine** | WIS | Artificer, Bard, Cleric, Druid, Paladin, Wizard | Graftwright, Dreamwalker |
| **Nature** | INT | Artificer, Barbarian, Bard, Druid, Ranger, Warlock | Graftwright |
| **Perception** | WIS | Artificer, Barbarian, Bard, Druid, Fighter, Ranger, Rogue | Wardkeeper, Dreamwalker, Chainwarden |
| **Performance** | CHA | Bard, Rogue | Cartomancer |
| **Persuasion** | CHA | Bard, Cleric, Paladin, Rogue, Sorcerer | Cartomancer |
| **Religion** | INT | Bard, Cleric, Druid, Monk, Paladin, Sorcerer, Warlock, Wizard | Wardkeeper, Chainwarden |
| **Sleight of Hand** | DEX | Artificer, Bard, Rogue | Cartomancer |
| **Stealth** | DEX | Bard, Monk, Ranger, Rogue | Dreamwalker |
| **Survival** | WIS | Barbarian, Bard, Druid, Fighter, Ranger | Graftwright, Chainwarden |

### 3.2 Tools, kits, gaming sets & instruments

- **Artisan's tools:** Alchemist's supplies, brewer's supplies, calligrapher's supplies, carpenter's tools, cartographer's tools, cobbler's tools, cook's utensils, glassblower's tools, jeweler's tools, leatherworker's tools, mason's tools, painter's supplies, potter's tools, smith's tools, tinker's tools, weaver's tools, woodcarver's tools.
- **Specialist kits:** Disguise kit, forgery kit, herbalism kit, navigator's tools, poisoner's kit, thieves' tools.
- **Gaming sets:** Dice set, Dragonchess set, Playing card set, Three-Dragon Ante set.
- **Musical instruments:** Bagpipes, drum, dulcimer, flute, lute, lyre, horn, pan flute, shawm, viol.
- **Vehicles:** Land vehicles, water vehicles (plus air vehicles in Eberron/settings).

### 3.3 Standard starting equipment packs

| Pack | Cost | Key contents | Best classes |
|---|---|---|---|
| **Burglar's** | 16 gp | Ball bearings, string, bell, 5 candles, crowbar, hammer, pitons, hooded lantern, oil, rations, tinderbox, rope | Rogue, Ranger, Cartomancer |
| **Diplomat's** | 39 gp | Chest, map/scroll cases, fine clothes, ink, paper, lamp, oil, perfume, sealing wax, soap | Bard, Paladin, Warlock, Cartomancer |
| **Dungeoneer's** | 12 gp | Crowbar, hammer, 10 pitons, 10 torches, tinderbox, 10 rations, waterskin, hempen rope | Fighter, Barbarian, Chainwarden, Wardkeeper |
| **Entertainer's** | 40 gp | Bedroll, 2 costumes, 5 candles, 5 rations, waterskin, disguise kit | Bard, Sorcerer, Cartomancer |
| **Explorer's** | 10 gp | Bedroll, mess kit, tinderbox, 10 torches, 10 rations, waterskin, hempen rope | Ranger, Druid, Barbarian, Graftwright |
| **Priest's** | 19 gp | Blanket, 10 candles, tinderbox, alms box, incense, censer, vestments, 2 rations, waterskin | Cleric, Paladin, Dreamwalker |
| **Scholar's** | 40 gp | Book of lore, ink, ink pen, 10 parchment, little bag of sand, small knife | Wizard, Artificer, Wardkeeper |

---

## 4. Class-by-class loadouts (13 official + Blood Hunter + 5 homebrew)

Each row pairs every class from [dnd-5e-classes-compendium.md](dnd-5e-classes-compendium.md) with its strongest official backgrounds, skill/tool priorities, key Origin/combat feats, gear pack, and matching **new RealmForge background** (§7).

### 4.1 Official 13 classes + Blood Hunter

| Class | Best official BGs (2014 / 2024) | Top skills & tools | Key feats (Origin → General) | Pack | New RealmForge BG (§7) |
|---|---|---|---|---|---|
| **Artificer** | Guild Artisan, Sage / Artisan, Sage | Arcana, Investigation, Perception; tinker's + thieves' tools | Crafter → War Caster, Fey Touched | Scholar's / Dungeoneer's | **Relic Tinker** |
| **Barbarian** | Outlander, Soldier / Farmer, Soldier | Athletics, Intimidation, Perception, Survival | Tough / Savage Attacker → GWM, Sentinel | Explorer's | **Ashborn Vanguard** |
| **Bard** | Entertainer, Charlatan / Entertainer, Noble | Persuasion, Deception, Performance, Perception; 3 instruments | Musician / Lucky → War Caster, Inspiring Leader | Diplomat's / Entertainer's | **Velvet Chronicler** |
| **Cleric** | Acolyte, Hermit / Acolyte, Hermit | Insight, Medicine, Religion, Persuasion; herbalism | Healer / Magic Initiate → War Caster, Resilient (CON) | Priest's | **Shroud-Bell Keeper** |
| **Druid** | Hermit, Outlander / Guide, Hermit | Nature, Perception, Survival, Animal Handling; herbalism | Magic Initiate / Healer → Resilient (CON), Telekinetic | Explorer's | **Mycelium Shepherd** |
| **Fighter** | Soldier, Noble / Soldier, Guard | Athletics, Perception, Intimidation, Acrobatics | Savage Attacker / Alert → GWM, PAM, Crossbow Expert | Dungeoneer's | **Siege-Breaker** |
| **Monk** | Hermit, Urchin / Wayfarer, Sailor | Acrobatics, Stealth, Insight, Perception | Tavern Brawler / Alert → Mobile, Crusher | Explorer's / Dungeoneer's | **Stillwater Disciple** |
| **Paladin** | Noble, Soldier / Noble, Guard | Athletics, Persuasion, Insight, Religion | Savage Attacker / Tough → PAM, Sentinel, War Caster | Priest's / Explorer's | **Covenant Standard** |
| **Ranger** | Outlander, Folk Hero / Guide, Wayfarer | Stealth, Perception, Survival, Nature | Alert / Magic Initiate → Sharpshooter, Crossbow Expert | Explorer's | **Border-Stalker** |
| **Rogue** | Criminal, Urchin / Criminal, Charlatan | Stealth, Sleight of Hand, Perception, Deception; thieves' tools | Alert / Lucky → Skulker, Crossbow Expert, Piercer | Burglar's | **Cipher-Runner** |
| **Sorcerer** | Noble, Charlatan / Noble, Merchant | Deception, Persuasion, Arcana, Intimidation | Lucky / Alert → Metamagic Adept, Fey Touched, War Caster | Dungeoneer's / Explorer's | **Rift-Blooded Heir** |
| **Warlock** | Charlatan, Haunted One / Charlatan, Scribe | Deception, Intimidation, Arcana, Investigation | Lucky / Alert → Fey Touched, Spell Sniper, Moderately Armored | Scholar's / Dungeoneer's | **Cinder-Broker** |
| **Wizard** | Sage, Cloistered Scholar / Sage, Scribe | Arcana, Investigation, History, Insight; calligrapher's | Alert / Lucky → Resilient (CON), War Caster, Telekinetic | Scholar's | **Ink-Warden Archivist** |
| **Blood Hunter** *(CR)* | Haunted One, Soldier / Guard, Hermit | Investigation, Survival, Athletics, Insight; alchemist's | Tough / Alert → Resilient (CON), Mobile, GWM | Explorer's | *(shares)* **Shroud-Bell Keeper** / **Ashborn Vanguard** |

### 4.2 The 5 RealmForge homebrew classes

| Class | Best official BGs (2014 / 2024) | Top skills & tools | Key feats (Origin → General) | Pack | New RealmForge BG (§7) |
|---|---|---|---|---|---|
| **Cartomancer** | Charlatan, Witchlight Hand / Charlatan, Wayfarer | Deception, Sleight of Hand, Insight, Persuasion; playing cards | Lucky / Musician → Alert, Fey Touched, Actor | Entertainer's / Burglar's | **High-Roller Augur** |
| **Graftwright** | Hermit, Haunted One / Farmer, Artisan | Medicine, Nature, Athletics, Survival; alchemist's, leatherworker's | Tough / Crafter → Resilient (CON), Mobile, Sentinel | Explorer's | **Carrion Taxidermist** |
| **Wardkeeper** | Sage, Soldier / Guard, Scribe | Arcana, Athletics, Perception, History; calligrapher's | Crafter / Magic Initiate (Wizard) → War Caster, Sentinel | Scholar's / Dungeoneer's | **Bastion Cartographer** |
| **Dreamwalker** | Feylost, Hermit / Hermit, Wayfarer | Insight, Stealth, Perception, Deception; herbalism kit | Healer / Alert → Shadow Touched, Fey Touched, Telepathic | Priest's / Explorer's | **Nocturne Lantern-Bearer** |
| **Chainwarden** | Soldier, Urban Bounty Hunter / Guard, Soldier | Athletics, Intimidation, Insight, Survival; smith's tools | Savage Attacker / Tavern Brawler → Sentinel, Grappler, Tough | Dungeoneer's | **Iron-Bailiff** |

---

## 5. Expanded official spell lists by class

> Compact curated highlights from cantrip (0) through 9th level (core SRD/PHB + XGE/TCE staples) so every class has a full-spectrum reference alongside the 32 new homebrew spells in §9.

| Class | Cantrips (0) | 1st–2nd level staples | 3rd–5th level staples | 6th–9th level staples |
|---|---|---|---|---|
| **Artificer** | *guidance, fire bolt, mending, mage hand* | *cure wounds, absorb elements, faerie fire, grease, web, heat metal, aid* | *haste, revivify, fly, dispel magic, arcane eye, animate objects* | *(Half-caster, max 5th)* |
| **Bard** | *vicious mockery, mage hand, minor illusion, prestidigitation* | *healing word, dissonant whispers, faerie fire, suggestion, heat metal, shatter* | *hypnotic pattern, slow, polymorph, greater invisibility, synaptic static, animate objects* | *eyebite, mass suggestion, forcecage, feeblemind, foresight* |
| **Cleric** | *guidance, sacred flame, toll the dead, thaumaturgy* | *bless, healing word, shield of faith, spiritual weapon, aid, lesser restoration* | *spirit guardians, revivify, banishment, death ward, mass cure wounds, greater restoration* | *heal, heroes' feast, plane shift, holy aura, true resurrection* |
| **Druid** | *shillelagh, produce flame, druidcraft, thorn whip* | *goodberry, entangle, healing word, pass without trace, spike growth, moonbeam* | *call lightning, conjure animals, polymorph, wall of fire, wall of stone, greater restoration* | *heal, transport via plants, whirlwind, antipathy/sympathy, shapechange* |
| **Paladin** | *(none in 2014/2024 core)* | *bless, shield of faith, wrathful smite, aid, find steed, lesser restoration* | *revivify, aura of vitality, banishment, find greater steed, destructive wave* | *(Half-caster, max 5th)* |
| **Ranger** | *(none in core; TCE Druidic Warrior)* | *hunter's mark, goodberry, absorb elements, pass without trace, spike growth, silence* | *conjure animals, lightning arrow, freedom of movement, swift quiver, steel wind strike* | *(Half-caster, max 5th)* |
| **Sorcerer** | *fire bolt, ray of frost, mind sliver, mage hand* | *shield, absorb elements, chromatic orb, misty step, web, mirror image* | *fireball, counterspell, haste, hypnotic pattern, polymorph, synaptic static* | *chain lightning, plane shift, dominate monster, meteor swarm, wish* |
| **Warlock** | *eldritch blast, toll the dead, minor illusion, mage hand* | *hex, armor of Agathys, hellish rebuke, misty step, shatter, darkness* | *hunger of Hadar, hypnotic pattern, fly, banishment, shadow of moil, synaptic static* | *eyebite, forcecage, demiplane, feeblemind, power word kill* |
| **Wizard** | *fire bolt, mage hand, prestidigitation, toll the dead* | *shield, find familiar, magic missile, detect magic, web, misty step* | *fireball, counterspell, hypnotic pattern, polymorph, wall of force, animate objects* | *contingency, simulacrum, forcecage, maze, wish* |
| **Eldritch Knight** *(Fighter ⅓)* | *booming blade, green-flame blade, fire bolt* | *shield, absorb elements, find familiar, blur, mirror image* | *haste, counterspell, fire shield* (max 4th at lv 19) | — |
| **Arcane Trickster** *(Rogue ⅓)* | *mage hand (legerdemain), minor illusion, booming blade* | *disguise self, silent image, find familiar, invisibility, mirror image* | *hypnotic pattern, hypnotic/fear, greater invisibility* (max 4th at lv 19) | — |
| **Dreamwalker** *(HB, WIS full)* | *minor illusion, mind sliver, message, guidance* | *sleep, silent image, command, detect thoughts, misty step, phantasmal force* | *hypnotic pattern, fear, phantasmal killer, dream, modify memory, dominate person* | *eyebite, astral projection, weird, foresight* |
| **Wardkeeper** *(HB, INT ⅓)* | *blade ward, mage hand, mending* | *shield, alarm, sanctuary, arcane lock, hold person, misty step* | *glyph of warding, counterspell, magic circle, banishment* (max 4th) | — |
| **Graftwright (Mind Flayer)** *(HB, INT)* | *mind sliver, mage hand, message* | *detect thoughts, dissonant whispers, shield* | *telekinesis, synaptic static* (subclass-gated) | — |

---

## 6. Background ↔ class synergy matrix

| Background archetype | ★★★ Top classes | ★★ Strong alternate | Core synergy |
|---|---|---|---|
| **Acolyte / Hermit** | Cleric, Druid, Dreamwalker | Paladin, Monk | WIS/CHA, Medicine/Religion, Healer/Magic Initiate |
| **Sage / Scribe / Cloistered Scholar** | Wizard, Artificer, Wardkeeper | Warlock, Knowledge Cleric | INT, Arcana/Investigation/History, calligrapher's |
| **Artisan / Guild Artisan** | Artificer, Graftwright, Wardkeeper | Fighter, Forge Cleric | Crafting tools, Crafter feat, Investigation |
| **Soldier / Guard** | Fighter, Paladin, Barbarian, Chainwarden | Ranger, Wardkeeper | Athletics/Intimidation/Perception, Tough/Alert/Savage Attacker |
| **Criminal / Urchin / Wayfarer** | Rogue, Cartomancer, Dreamwalker | Bard, Ranger, Monk | Stealth/Sleight of Hand, thieves' tools, Alert/Lucky |
| **Charlatan / Entertainer / Witchlight Hand** | Bard, Cartomancer, Warlock, Sorcerer | Rogue, Fey Wanderer | CHA face skills, gaming sets/instruments, Musician/Lucky |
| **Guide / Outlander / Farmer** | Ranger, Druid, Barbarian, Graftwright | Scout Rogue, Monk | Survival/Nature/Stealth, Tough/Magic Initiate (Druid) |
| **Noble / Merchant** | Paladin, Bard, Sorcerer, Cartomancer | Fighter, Warlock | Persuasion/History, Lucky/Skilled, social leverage |
| **Haunted One / Feylost** | Warlock, Dreamwalker, Graftwright, Blood Hunter | Shadow Sorcerer, Grave Cleric | Investigation/Survival/Deception, exotic languages |

---

## 7. 18 new original backgrounds (homebrew)

> Dual-compatible with **2014** (Feature + 2 skills + tools/languages) and **2024** (3 ASIs `+2/+1` or `+1/+1/+1` + Origin Feat + 2 skills + 1 tool). New Origin Feats marked `★` are defined in §10.

### 7.1 For the 13 official classes

| # | Background | Target class | 2024 ASIs | Skills | Tool / Language | Origin Feat | 2014 Feature |
|---|---|---|---|---|---|---|---|
| 1 | **Relic Tinker** | Artificer | INT, CON, DEX | Arcana, Investigation | Tinker's tools / 1 exotic lang | Crafter | **Salvager's Eye:** Identify nonmagical flaws and locate scrap parts in any ruin or market. |
| 2 | **Ashborn Vanguard** | Barbarian | STR, CON, WIS | Athletics, Survival | Cook's utensils / 1 tribal lang | Tough | **Scorched Hearth:** Find safe shelter and warm coals for your party even in blighted terrain. |
| 3 | **Velvet Chronicler** | Bard | CHA, DEX, INT | History, Performance | Calligrapher's supplies / 1 lang | Musician | **Rumormonger's Tab:** Trade one verified piece of local gossip for a night's lodging or an audience. |
| 4 | **Shroud-Bell Keeper** | Cleric *(+ Blood Hunter)* | WIS, CON, CHA | Medicine, Religion | Herbalism kit / 1 sacred lang | Healer | **Last Rites Passage:** Temples, graveyards, and mortuaries shelter you and never refuse a burial. |
| 5 | **Mycelium Shepherd** | Druid | WIS, CON, INT | Nature, Insight | Poisoner's kit / Sylvan | Magic Initiate (Druid) | **Spore-Sense:** Detect blighted soil, stagnant water, and underground caverns within 1 mile. |
| 6 | **Siege-Breaker** | Fighter | STR, CON, DEX | Athletics, Perception | Mason's tools / 1 lang | Savage Attacker | **Breach Instinct:** Spot weak gates, load-bearing beams, and siege angles in fortifications. |
| 7 | **Stillwater Disciple** | Monk | DEX, WIS, CON | Acrobatics, Insight | Painter's supplies / 1 lang | Alert | **Calm Courtyard:** Monasteries, bathhouses, and libraries let you rest quietly without charge. |
| 8 | **Covenant Standard** | Paladin | STR, CHA, WIS | Persuasion, Religion | Cartographer's tools / Celestial | **Oathbound★** | **Banner Credit:** Towns loyal to your order extend modest supply loans and courier favors. |
| 9 | **Border-Stalker** | Ranger | DEX, WIS, CON | Stealth, Survival | Leatherworker's tools / 1 lang | Alert | **Safe Trail:** You always recall the quickest legal or hidden crossing between two settlements. |
| 10 | **Cipher-Runner** | Rogue | DEX, INT, CHA | Sleight of Hand, Investigation | Forgery kit / Thieves' Cant *(or 1 lang)* | **Dead-Drop Savvy★** | **Coded Margins:** Leave silent chalk marks and ciphers that underworld couriers read reliably. |
| 11 | **Rift-Blooded Heir** | Sorcerer | CHA, CON, INT | Arcana, Intimidation | Glassblower's tools / Primordial | **Arcane Resonance★** | **Static Omen:** Locals sense something uncanny about you; minor arcane guilds grant you cautious audiences. |
| 12 | **Cinder-Broker** | Warlock | CHA, WIS, INT | Deception, Persuasion | Alchemist's supplies / Infernal | Lucky | **Favor Ledger:** Once per town, invoke an old petty debt for information, a lockpick, or a disguise. |
| 13 | **Ink-Warden Archivist** | Wizard | INT, WIS, CON | Arcana, History | Calligrapher's supplies / 2 langs | **Marginalia Scholar★** | **Stacks Access:** Restricted libraries, courts, and academies grant temporary reading passes. |

### 7.2 For the 5 RealmForge homebrew classes

| # | Background | Target class | 2024 ASIs | Skills | Tool / Language | Origin Feat | 2014 Feature |
|---|---|---|---|---|---|---|---|
| 14 | **High-Roller Augur** | Cartomancer | CHA, DEX, WIS | Deception, Sleight of Hand | Playing card set / 1 lang | **House Edge★** | **Open Seat:** Gambling dens and parlors never bar your entry; you hear debts and plots first. |
| 15 | **Carrion Taxidermist** | Graftwright | CON, INT, WIS | Medicine, Nature | Leatherworker's tools / 1 lang | **Butcher's Precision★** | **Cold Storage:** Apothecary guilds and tanners let you preserve monster organs for 1 gp/day. |
| 16 | **Bastion Cartographer** | Wardkeeper | INT, STR, CON | Arcana, Perception | Calligrapher's supplies / Dwarvish | **Surveyor's Ward★** | **Blueprint Privilege:** Guild halls and watchtowers share public floor plans on polite request. |
| 17 | **Nocturne Lantern-Bearer** | Dreamwalker | WIS, CHA, DEX | Insight, Stealth | Herbalism kit / Sylvan | **Lucid Anchor★** | **Watchman's Whisper:** People suffering nightmares recognize your lantern and confide freely. |
| 18 | **Iron-Bailiff** | Chainwarden | STR, WIS, CON | Athletics, Intimidation | Smith's tools / 1 lang | **Shackle-Wise★** | **Warrant Hospitality:** Constables and prisons grant safe holding cells and local bounty leads. |

---

## 8. 6 new optional skills (homebrew)

> Optional module for RealmForge campaigns. Keep **off** by default for strict SRD tables; each skill maps cleanly to an existing SRD skill as fallback.

| New skill | Ability | SRD fallback | Typical uses & DC benchmarks | Favored classes |
|---|---|---|---|---|
| **Occultism** | INT | Arcana / Religion | Identify curses, eldritch pacts, ley lines, dream planes (DC 12 minor sign, 16 planar echo, 20 true name). | Warlock, Dreamwalker, Blood Hunter, Cartomancer |
| **Grafting** | INT or WIS | Medicine / Nature | Harvest monster organs, stabilize chimeric strain, diagnose aberrant tissue (DC 12 common beast, 15 monstrosity, 19 aberration). | Graftwright, Artificer, Druid |
| **Sigilcraft** | INT | Arcana / Investigation | Read, draft, or disrupt wards, glyph traps, and spatial anchors (DC 12 chalk ward, 15 arcane trap, 20 ancient sanctum). | Wardkeeper, Wizard, Artificer |
| **Streetwise** | CHA | Persuasion / Investigation | Locate black markets, dead-drops, safehouses, and underworld moods (DC 10 local rumor, 15 fence, 19 syndicate boss). | Rogue, Cartomancer, Chainwarden, Bard |
| **Tactics** | INT or WIS | History / Insight | Predict ambush angles, read enemy morale, spot formation weak points (DC 12 squad, 15 siege, 18 legendary commander). | Fighter, Paladin, Wardkeeper, Chainwarden |
| **Lucidity** | WIS | Insight / Perception | Navigate dreamscapes, resist waking hallucinations, anchor astral tethers (DC 12 surface dream, 15 nightmare, 19 elder dream). | Dreamwalker, Monk, Cleric, Sorcerer |

---

## 9. 32 new original spells (homebrew)

> Balanced as first drafts against PHB equivalents (same slot level damage/control caps). Tag `C` = Concentration, `R` = Ritual. Class abbreviations: **Art** Artificer, **Brd** Bard, **Clr** Cleric, **Drd** Druid, **Pal** Paladin, **Rng** Ranger, **Src** Sorcerer, **Wlk** Warlock, **Wiz** Wizard, **Drm** Dreamwalker, **Wdk** Wardkeeper, **Ctm** Cartomancer *(via Stars/Arcana)*, **Gfw** Graftwright *(Mind Flayer)*.

### 9.1 Cantrips (0th level)

| Spell | School | Time / Range | Classes | Effect |
|---|---|---|---|---|
| **Ink Flare** | Illusion | 1A / 60 ft | Wiz, Brd, Wdk, Art | Ranged spell attack; `1d6` psychic and target has disadvantage on next Perception check until start of your next turn (scales +1d6 at 5/11/17). |
| **Stitch Wound** | Necromancy | 1A / Touch | Clr, Drd, Art, Gfw | Target stabilizes at 0 HP and gains `1d4` temp HP (scales to 2d4/3d4/4d4). |
| **Shuffle Step** | Conjuration | 1BA / Self | Brd, Ctm, Wiz, Src | Move 5 ft without provoking opportunity attacks from one creature you see; emits a dry card-snap sound. |
| **Lullaby Hum** | Enchantment | 1A / 30 ft | Drm, Brd, Clr | Target makes WIS save or takes `1d4` psychic damage and subtracts `1d4` from its next Initiative or passive Perception check for 1 min. |
| **Chalk Glyph** | Abjuration | 1A / Touch | Wdk, Wiz, Art | Draw a glowing 5-ft sigil lasting 1 hour; chimes softly in your mind when a Small+ creature crosses it. |
| **Bone Splinter** | Transmutation | 1A / 30 ft | Gfw, Wlk, Drd, Src | Spell attack; `1d8` piercing damage. On a critical hit, target's speed drops by 10 ft until end of its next turn. |

### 9.2 1st-level spells

| Spell | School | Time / Range / Dur | Classes | Effect |
|---|---|---|---|---|
| **Ward-Thread** | Abjuration | 1A / 30 ft / 10 min (C) | Wdk, Pal, Clr, Art | Tether an ally within 30 ft. When they take damage, use your reaction to reduce it by `1d6 + spellcasting mod` (once/round). +1d6 per 2 slot levels above 1st. |
| **Sanguine Brand** | Divination | 1BA / 60 ft / 1 hr (C) | Rng, Pal, Wlk, Gfw | Mark a target. First hit each turn deals `+1d4` necrotic damage and reveals its direction within 1 mile if it flees. |
| **Somnus Mist** | Illusion | 1A / 30 ft / 1 min (C) | Drm, Brd, Src, Wiz | 10-ft radius sphere of drowsy haze. Creatures starting turn inside make CON save or lose reactions until start of next turn and move at half speed. |
| **Iron Verdict** | Evocation | 1BA / Self / 1 min (C) | Pal, Wdk, Clr | Next weapon hit deals `+1d8` force damage; target makes STR save or is knocked prone. +1d8/slot level above 1st. |
| **False Draw** | Illusion | 1R / 30 ft / Instant | Ctm, Brd, Wiz, Wlk | Trigger: a creature attacks you or an ally within 30 ft. Create a flickered duplicate imposing disadvantage on that attack. |
| **Briar Snare** | Transmutation | 1A / 60 ft / 1 min (C) | Drd, Rng | 10-ft square sprouts barbed roots. Entering costs double movement; DEX save or restrained until end of its next turn. |

### 9.3 2nd-level spells

| Spell | School | Time / Range / Dur | Classes | Effect |
|---|---|---|---|---|
| **Reverie Echo** | Enchantment | 1A / 60 ft / 1 min (C) | Drm, Brd, Src | Repeat a memory into target's mind (INT save). On fail: `2d8` psychic damage and it cannot take bonus actions; repeats save each turn. |
| **Graft Overdrive** | Transmutation | 1BA / Touch / 1 min (C) | Gfw, Art, Drd | Willing creature gains +10 ft speed, advantage on STR checks, and `+1d4` poison or acid damage on melee hits. |
| **Sanctum Pivot** | Conjuration | 1BA / 30 ft / Instant | Wdk, Pal, Wiz, Wlk | Swap places with a willing ally or one of your active wards/sigils within 30 ft. Next attack against you before your turn has disadvantage. |
| **Cinder Ledger** | Divination (R) | 1 min / Touch / 24 hr | Wiz, Clr, Wlk, Art | Bind two creatures' promises in ash ink. Know instantly if either breaks the stated clause within the duration (directionless flare). |
| **Ghost Chord** | Evocation | 1A / 60 ft / Instant | Brd, Src, Wlk | 15-ft cube vibrates with dissonant tone. CON save: `3d6` thunder damage and deafened for 1 min (half on save, no deafened). |

### 9.4 3rd-level spells

| Spell | School | Time / Range / Dur | Classes | Effect |
|---|---|---|---|---|
| **Anchor of Silence** | Abjuration | 1A / 60 ft / 1 min (C) | Wdk, Clr, Pal, Wiz | Drop a spectral iron pillar in a 15-ft radius. Verbal spells cannot be cast inside; creatures cannot teleport out without passing a CHA save. |
| **Nightmare Stampede** | Illusion | 1A / 90 ft / Instant | Drm, Wlk, Brd, Src | 30-ft line of phantom beasts. WIS save: `5d6` psychic damage and frightened until end of your next turn (half damage on save). |
| **Aether Volley** | Evocation | 1A / 120 ft / Instant | Art, Wiz, Src, Rng | Fire 4 glowing bolts (`2d6` force each) split among creatures you see; targets hit by 2+ bolts are pushed 10 ft. |
| **Symbiont Bloom** | Conjuration | 1A / 60 ft / 1 min (C) | Drd, Gfw, Art | 15-ft radius of pulsing spores. Allies heal `1d6` HP at start of turn; enemies starting turn inside take `2d6` poison damage (CON save halves). |
| **Split the Deck** | Divination | 1R / 60 ft / Instant | Ctm, Wiz, Src, Brd | Trigger: an ally or enemy within 60 ft rolls a d20. Roll 2d20 and replace the original with your choice (higher or lower). |

### 9.5 4th–5th level spells

| Lvl | Spell | School | Time / Range / Dur | Classes | Effect |
|---|---|---|---|---|---|
| 4 | **Dream-Sever** | Necromancy | 1A / 60 ft / 1 min (C) | Drm, Wlk, Clr | Target makes INT save or loses access to reactions, telepathy, and concentration (auto-breaks). Takes `4d8` psychic damage (half on save). |
| 4 | **Iron Citadel** | Abjuration | 1A / Self / 10 min (C) | Wdk, Pal, Wiz, Art | Raise a 15-ft cube of runic walls with 20 ft ceilings. Allies inside gain half cover and +1 to saves; enemies take `2d6` force pushing through. |
| 4 | **Chitin Juggernaut** | Transmutation | 1A / Self / 10 min (C) | Gfw, Drd, Rng | Gain 30 temp HP, resistance to nonmagical BPS, and unarmed/natural strikes deal `2d8` + STR/CON damage. |
| 5 | **Astral Tether** | Conjuration | 1A / 90 ft / 1 min (C) | Drm, Wiz, Clr, Wlk | Bind up to 3 creatures within 30 ft of each other with silver cords (CHA save). When one takes damage, linked creatures take half as psychic. |
| 5 | **Aegis of Ash** | Abjuration | 1A / 60 ft / 1 min (C) | Pal, Clr, Wdk, Src | Grant up to 4 allies within 30 ft immunity to necrotic/fire damage and a burst of `3d8` radiant damage when first struck in melee. |

### 9.6 6th–9th level spells

| Lvl | Spell | School | Time / Range / Dur | Classes | Effect |
|---|---|---|---|---|---|
| 6 | **Apex Awakening** | Transmutation | 1A / Self / 1 min (C) | Gfw, Drd, Wiz | Choose 2 traits: fly 60 ft, blindsight 60 ft, regeneration 10 HP/turn, or +2 AC. Weapon/natural hits deal `+2d6` acid or psychic. |
| 6 | **Grand Decree** | Enchantment | 1A / 90 ft / 10 min (C) | Brd, Pal*, Clr, Wlk | Issue a spoken law in a 30-ft aura (*e.g., no fleeing, no lies, no drawing steel*). Creatures breaking it make WIS save or take `5d8` psychic + stunned 1 round. |
| 7 | **Unmaking Glyph** | Abjuration | 1A / 60 ft / Instant | Wdk*, Wiz, Clr | Shatter all spells of 6th level or lower in a 30-ft radius, dealing `4d8` force per dispelled spell (max `16d8`) to casters concentrating on them. |
| 8 | **Cataclysm of Sleep** | Enchantment | 1A / 150 ft / 10 min (C) | Drm, Brd, Wiz, Wlk | 40-ft radius falls into waking coma. Creatures make WIS save (immune if immune to sleep) or are incapacitated and take `6d6` psychic at start of turn. |
| 9 | **Rewrite the Hand** | Divination | 1A / Self / Instant | Ctm*, Wiz, Src, Brd | For 1 minute, you store **three** rolled d20 results (rolled immediately). Replace any attack, check, or save within 120 ft with a stored result as a free reaction. |

*\*Access note: Pal/Wdk/Ctm high-level entries apply when gained via subclass lists, Magical Secrets, scrolls, or RealmForge capstone/boon unlocks.*

---

## 10. 9 new origin feats & signature gear (homebrew)

### 10.1 New Origin Feats (Level 1 — paired with §7 backgrounds)

| Origin Feat | Summary effect | Paired background(s) |
|---|---|---|
| **Oathbound** | Gain +1 AC against attacks of opportunity; once/short rest, grant an ally within 10 ft advantage on a saving throw vs charmed or frightened. | Covenant Standard |
| **Dead-Drop Savvy** | Thieves' tools + forgery checks use either DEX or INT; once/day leave an encoded message readable only by chosen allies. | Cipher-Runner |
| **Arcane Resonance** | Know 1 extra cantrip (Sorcerer list); once/short rest add `+1d4` to a Concentration saving throw. | Rift-Blooded Heir |
| **Marginalia Scholar** | Half your spellbook/scroll copying time; gain +1d4 on Arcana or History checks when consulting notes for 1 minute. | Ink-Warden Archivist |
| **House Edge** | Proficiency with playing cards; once/long rest reroll a 1 on any d20 test made during Initiative, Deception, or Sleight of Hand. | High-Roller Augur |
| **Butcher's Precision** | Advantage on checks to harvest monster components; deal `+2` damage on critical hits against beasts, monstrosities, or aberrations. | Carrion Taxidermist |
| **Surveyor's Ward** | Advantage on saves against magical traps you've observed; learn *chalk glyph* cantrip (§9.1). | Bastion Cartographer |
| **Lucid Anchor** | Advantage on saves vs sleep and dream effects; learn *lullaby hum* cantrip (§9.1) or gain +1 temp HP on short-rest Dice spend. | Nocturne Lantern-Bearer |
| **Shackle-Wise** | Proficiency with improvised chains/ropes; creatures grappled by you take `-1` penalty to escape checks. | Iron-Bailiff |

### 10.2 Signature starting gear & focuses (10 new items)

| Item | Cost | Weight | Used by | Notes |
|---|---|---|---|---|
| **Weighted Tarot Deck** | 15 gp | — | Cartomancer, Bard | Valid spellcasting focus & dart ammunition (1d4 piercing, finesse, thrown 20/60). |
| **Bone-Saw Scalpel** | 10 gp | 1 lb | Graftwright, Cleric | Grants surgical leverage for harvesting parts; 1d4 slashing, finesse. |
| **Chalk-Core Stylus** | 8 gp | — | Wardkeeper, Wizard | Holds 10 charges of glowing arcane chalk for rapid sigil drawing. |
| **Moon-Glass Lantern** | 25 gp | 2 lb | Dreamwalker, Cleric | Casts dim violet light (15 ft); burns herbal incense instead of oil. |
| **Spiked Bailiff Chain** | 25 gp | 6 lb | Chainwarden, Fighter | Martial weapon: 1d10 piercing, reach 15 ft, grapple-capable (see classes doc §10.5). |
| **Cipher Signet Ring** | 12 gp | — | Rogue, Warlock | Stamps wax seals with reversible micro-symbols visible only under angled light. |
| **Folding Field Lectern** | 10 gp | 3 lb | Wizard, Artificer | Straps to a backpack; keeps scrolls dry and allows ritual reading while seated. |
| **Reliquary Bell** | 5 gp | 1 lb | Cleric, Paladin | Acts as holy symbol; rings silently underwater to signal allies within 30 ft. |
| **Spore-Safe Satchel** | 15 gp | 2 lb | Druid, Graftwright | Airtight leather pouch; preserves 3 organic samples for 7 days without rot. |
| **Bastion Plumb-Line** | 4 gp | 1 lb | Wardkeeper, Fighter | Brass weight that detects slopes, hollow masonry, and false floors within 5 ft. |

---

## 11. Implementation notes for RealmForge

- **Data model:** Extend `shared/src/srd.ts` with typed arrays for `backgrounds`, `originFeats`, `tools`, `equipmentPacks`, and `spells` tagged with `source: 'srd' | 'homebrew'` so copyright filtering stays trivial (only `'srd'` ships verbatim by default).
- **Rules-era toggle:** Store `rulesEra: '2014' | '2024'` on each character sheet. On `'2024'`, backgrounds supply ASIs + Origin Feat + 2 skills + 1 tool; on `'2014'`, backgrounds supply 2 skills + tools/languages + narrative Feature.
- **Optional skills flag:** Gate the 6 skills in §8 behind a campaign flag (`useOptionalSkills: false` by default) with automatic fallback to each skill's SRD equivalent when imported into strict 5e campaigns.
- **Cross-links:** All 18 class loadouts and 18 new backgrounds align 1:1 with the classes documented in [dnd-5e-classes-compendium.md](dnd-5e-classes-compendium.md).
