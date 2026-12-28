import { describe, it } from 'node:test';
import assert from 'node:assert/strict';
import {
  abilityModifier,
  applyDamage,
  applyHealing,
  buildCharacterFromWizard,
  calculateGridDistanceFeet,
  castSpell,
  checkConcentrationRequired,
  computePointBuyCost,
  createCombatState,
  decrementRoundEffects,
  generateProceduralBattleMap,
  getEffectiveCombatModifiers,
  getTokensInTemplate,
  performSkillCheck,
  proficiencyBonus,
  resolveAttack,
  rollDice,
  takeLongRest,
  takeShortRest,
  validateImageDataUrl,
  validateTokenMove,
} from './rules.js';
import { BACKGROUNDS, CLASSES, ORIGIN_FEATS, RACES, SPELLS_CATALOG } from './srd.js';

const fixedRng = (values: number[]) => {
  let i = 0;
  return () => values[i++ % values.length];
};

describe('D&D 5e deterministic rules engine & expanded compendium', () => {
  it('ships full expanded compendium counts', () => {
    assert.equal(Object.keys(RACES).length, 14);
    assert.equal(Object.keys(CLASSES).length, 18);
    assert.equal(Object.keys(BACKGROUNDS).length, 31);
    assert.equal(Object.keys(ORIGIN_FEATS).length, 19);
    assert.ok(SPELLS_CATALOG.length >= 30);
  });

  it('computes ability modifiers, point buy, and proficiency bonus accurately', () => {
    assert.equal(abilityModifier(8), -1);
    assert.equal(abilityModifier(10), 0);
    assert.equal(abilityModifier(15), 2);
    assert.equal(abilityModifier(20), 5);
    assert.equal(proficiencyBonus(1), 2);
    assert.equal(proficiencyBonus(5), 3);
    assert.equal(computePointBuyCost({ str: 15, dex: 14, con: 13, int: 12, wis: 10, cha: 8 }), 27);
  });

  it('rolls dice with modifiers, keep-highest, advantage, disadvantage, crits and fumbles', () => {
    const r = rollDice('2d6+3', { rng: fixedRng([0.5, 0.99]) });
    assert.deepEqual(r.rolls, [4, 6]);
    assert.equal(r.total, 13);

    const kh = rollDice('4d6kh3', { rng: fixedRng([0.0, 0.5, 0.7, 0.9]) });
    assert.equal(kh.total, 15);
    assert.equal(kh.kept.length, 3);

    const adv = rollDice('1d20+2', { advantage: true, rng: fixedRng([0.1, 0.99]) });
    assert.equal(adv.mode, 'advantage');
    assert.equal(adv.isCrit, true);
    assert.equal(adv.total, 22);

    const dis = rollDice('1d20+2', { disadvantage: true, rng: fixedRng([0.0, 0.9]) });
    assert.equal(dis.mode, 'disadvantage');
    assert.equal(dis.isFumble, true);
    assert.equal(dis.total, 3);
  });

  it('supports 2014 racial bonuses and 2024 background ASIs + Origin Feats', () => {
    const wizard = buildCharacterFromWizard({
      ownerId: 'plr_1',
      name: 'Lyra Vance',
      race: 'elf',
      classId: 'wizard',
      background: 'sage',
      rulesEra: '2014',
      alignment: 'Neutral Good',
      baseAbilities: { str: 8, dex: 14, con: 13, int: 15, wis: 12, cha: 10 },
      skillProficiencies: ['investigation', 'perception'],
      backstory: 'Seeks the shattered compass.',
    });
    assert.equal(wizard.abilities.dex, 16);
    assert.equal(wizard.maxHp, 7);
    assert.equal(wizard.armorClass, 15);

    const barb2024 = buildCharacterFromWizard({
      ownerId: 'plr_1',
      name: 'Korr',
      race: 'goliath',
      classId: 'barbarian',
      background: 'ashborn_vanguard',
      rulesEra: '2024',
      originFeat: 'tough',
      backgroundAbilityBonuses: { str: 2, con: 1 },
      alignment: 'Chaotic Good',
      baseAbilities: { str: 15, dex: 13, con: 14, int: 8, wis: 12, cha: 10 },
      skillProficiencies: ['athletics', 'intimidation'],
      backstory: '',
    });
    assert.equal(barb2024.abilities.str, 17); // 15 + 2 bg
    assert.equal(barb2024.abilities.con, 15); // 14 + 1 bg
    assert.equal(barb2024.maxHp, 16); // d12(12) + con(+2) + tough(+2)
    assert.equal(barb2024.armorClass, 13); // 10 + dex(+1) + con(+2)
    assert.equal(barb2024.classResource?.name, 'Rage');
    assert.equal(barb2024.classResource?.max, 2);
  });

  it('builds all 5 homebrew classes and grants Alert/Surveyor bonuses + optional skills', () => {
    const carto = buildCharacterFromWizard({
      ownerId: 'plr_1',
      name: 'Vespera',
      race: 'changeling',
      classId: 'cartomancer',
      background: 'high_roller_augur',
      rulesEra: '2024',
      originFeat: 'alert',
      backgroundAbilityBonuses: { cha: 2, dex: 1 },
      alignment: 'Chaotic Neutral',
      baseAbilities: { str: 8, dex: 14, con: 12, int: 10, wis: 13, cha: 15 },
      skillProficiencies: ['occultism', 'streetwise'],
      useOptionalSkills: true,
      backstory: '',
    });
    assert.equal(carto.classResource?.name, 'Fate Deck Hand');
    assert.equal(carto.classResource?.max, 6); // 3 + cha(+3)
    assert.equal(carto.initiativeBonus, 2);
    assert.ok(carto.skillProficiencies.includes('occultism'));

    const graft = buildCharacterFromWizard({
      ownerId: 'plr_1',
      name: 'Mire',
      race: 'warforged',
      classId: 'graftwright',
      background: 'carrion_taxidermist',
      alignment: 'True Neutral',
      baseAbilities: { str: 14, dex: 10, con: 15, int: 13, wis: 12, cha: 8 },
      skillProficiencies: ['grafting'],
      backstory: '',
    });
    // warforged +1 AC, graftwright living armor 12 + con(+3 from 17) = 16
    assert.equal(graft.armorClass, 16);
    assert.equal(graft.classResource?.name, 'Active Grafts');

    const ward = buildCharacterFromWizard({
      ownerId: 'plr_1',
      name: 'Bram',
      race: 'dwarf',
      classId: 'wardkeeper',
      background: 'bastion_cartographer',
      originFeat: 'surveyors_ward',
      alignment: 'Lawful Neutral',
      baseAbilities: { str: 14, dex: 10, con: 14, int: 15, wis: 12, cha: 8 },
      skillProficiencies: ['sigilcraft'],
      backstory: '',
    });
    assert.ok(ward.spells.some((s) => s.id === 'chalk-glyph'));
    assert.equal(ward.classResource?.name, 'Sigil Charges');

    const dream = buildCharacterFromWizard({
      ownerId: 'plr_1',
      name: 'Selene',
      race: 'elf',
      classId: 'dreamwalker',
      background: 'nocturne_lantern_bearer',
      alignment: 'Neutral Good',
      baseAbilities: { str: 8, dex: 14, con: 12, int: 10, wis: 15, cha: 13 },
      skillProficiencies: ['lucidity'],
      backstory: '',
    });
    assert.equal(dream.classResource?.name, 'Lucidity');
    assert.equal(dream.spellSlots[0]?.max, 2);

    const chain = buildCharacterFromWizard({
      ownerId: 'plr_1',
      name: 'Dredge',
      race: 'half_orc',
      classId: 'chainwarden',
      background: 'iron_bailiff',
      alignment: 'Lawful Neutral',
      baseAbilities: { str: 15, dex: 12, con: 14, int: 8, wis: 13, cha: 10 },
      skillProficiencies: ['tactics'],
      backstory: '',
    });
    assert.equal(chain.classResource?.name, 'Bindings');
    assert.equal(chain.weapons[0]?.name, 'Spiked Bailiff Chain');
  });

  it('recharges Warlock Pact Magic slots on short rest and validates image data URLs', () => {
    const lock = buildCharacterFromWizard({
      ownerId: 'plr_1',
      name: 'Malakor',
      race: 'tiefling',
      classId: 'warlock',
      background: 'cinder_broker',
      alignment: 'Chaotic Neutral',
      baseAbilities: { str: 8, dex: 14, con: 13, int: 12, wis: 10, cha: 15 },
      skillProficiencies: ['arcana'],
      backstory: '',
    });
    assert.equal(lock.spellSlots[0]?.isPact, true);
    const afterCast = castSpell(lock, 'hex', fixedRng([0.5]));
    assert.equal(afterCast.ok, true);
    assert.equal(afterCast.character.spellSlots[0]?.used, 1);

    const afterShort = takeShortRest(afterCast.character, 0, fixedRng([0.5]));
    assert.equal(afterShort.character.spellSlots[0]?.used, 0);

    const tinyPng = 'data:image/png;base64,iVBORw0KGgoAAAANSUhEUgAAAAEAAAABCAQAAAC1HAwCAAAAC0lEQVR42mP8/x8AAwMCAO+ip1sAAAAASUVORK5CYII=';
    assert.equal(validateImageDataUrl(tinyPng), tinyPng);
    assert.equal(validateImageDataUrl('data:image/svg+xml;base64,PHN2Zz4='), undefined);
    assert.equal(validateImageDataUrl('javascript:alert(1)'), undefined);
  });

  it('handles skill checks, crits, damage, healing, rests, and battle map moves', () => {
    const rogue = buildCharacterFromWizard({
      ownerId: 'plr_1',
      name: 'Kael',
      race: 'halfling',
      classId: 'rogue',
      background: 'criminal',
      alignment: 'Chaotic Neutral',
      baseAbilities: { str: 10, dex: 15, con: 12, int: 13, wis: 14, cha: 8 },
      skillProficiencies: ['acrobatics', 'perception'],
      backstory: '',
    });
    const check = performSkillCheck(rogue, 'stealth', { dc: 15, rng: fixedRng([0.5]) });
    assert.equal(check.success, true);

    const crit = resolveAttack({
      attackBonus: 5,
      targetAc: 25,
      damageDice: '1d8',
      damageBonus: 3,
      rng: fixedRng([0.99, 0.5, 0.5]),
    });
    assert.equal(crit.isCrit, true);
    assert.equal(crit.totalDamage, 13);

    const down = applyDamage({ ...rogue, tempHp: 5 }, 30);
    assert.equal(down.hp, 0);
    assert.ok(down.conditions.includes('Unconscious'));
    const revived = applyHealing(down, 4);
    assert.equal(revived.hp, 4);
    const rested = takeLongRest(revived);
    assert.equal(rested.hp, rested.maxHp);

    const combat = createCombatState([rested], [{ type: 'goblin', count: 2 }], fixedRng([0.6, 0.2, 0.4]));
    const map = generateProceduralBattleMap('dungeon', 'Vault', [rested], combat.combatants.filter((c) => c.kind === 'enemy'));
    const tok = map.tokens.find((t) => t.kind === 'player')!;
    assert.equal(calculateGridDistanceFeet(0, 0, 3, 2), 15);
    assert.equal(validateTokenMove(map, tok.id, 0, 0).ok, false);
    assert.equal(validateTokenMove(map, tok.id, tok.x + 1, tok.y).ok, true);
  });

  it('handles hotbar defaults, conditions, concentration, round decrement, doors, AoE templates & 2024 rest', () => {
    const hero = buildCharacterFromWizard({
      ownerId: 'plr_1',
      name: 'Valen',
      race: 'human',
      classId: 'cleric',
      background: 'acolyte',
      rulesEra: '2024',
      alignment: 'Lawful Good',
      baseAbilities: { str: 14, dex: 10, con: 14, int: 10, wis: 15, cha: 12 },
      skillProficiencies: ['medicine'],
      backstory: '',
    });
    assert.ok((hero.hotbar?.length ?? 0) >= 3);

    const check = performSkillCheck(hero, 'perception', { dc: 12, rng: fixedRng([0.5]) });
    assert.ok(check.roll.breakdown && check.roll.breakdown.length >= 3);

    const mods = getEffectiveCombatModifiers({
      conditions: ['Prone'],
      activeEffects: [{ id: 'e1', label: 'Bless', kind: 'buff', attackBonusDice: '1d4', saveBonusDice: '1d4', durationRounds: 2, concentration: true }],
    });
    assert.equal(mods.disadvantageAttacks, true);
    assert.deepEqual(mods.attackBonusDice, ['1d4']);

    const conc = checkConcentrationRequired(
      { activeEffects: [{ id: 'e1', label: 'Bless', kind: 'buff', concentration: true }] },
      24,
    );
    assert.equal(conc.required, true);
    assert.equal(conc.dc, 12);

    const dec = decrementRoundEffects([
      { id: 'a', label: 'Stunned', kind: 'condition', durationRounds: 1 },
      { id: 'b', label: 'Bless', kind: 'buff', durationRounds: 3 },
    ]);
    assert.equal(dec.expired.length, 1);
    assert.equal(dec.remaining[0].durationRounds, 2);

    const map = generateProceduralBattleMap('dungeon', 'Door Test', [hero], []);
    const heroTok = map.tokens[0];
    // Add closed door directly next to hero
    map.tiles.push({ x: heroTok.x + 1, y: heroTok.y, type: 'door', doorOpen: false });
    assert.equal(validateTokenMove(map, heroTok.id, heroTok.x + 1, heroTok.y, false).ok, false);
    map.tiles[map.tiles.length - 1].doorOpen = true;
    assert.equal(validateTokenMove(map, heroTok.id, heroTok.x + 1, heroTok.y, false).ok, true);

    const sphereHits = getTokensInTemplate(map, {
      id: 't1',
      shape: 'sphere',
      originX: heroTok.x,
      originY: heroTok.y,
      sizeFeet: 15,
      angleDeg: 0,
    });
    assert.ok(sphereHits.includes(heroTok.id));

    const rested2024 = takeLongRest({ ...hero, level: 4, hitDiceRemaining: 0 }, '2024');
    assert.equal(rested2024.hitDiceRemaining, 4);
  });
});
