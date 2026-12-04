import { existsSync } from 'node:fs';
import assert from 'node:assert/strict';
import { describe, it } from 'node:test';
import backgrounds from '../data/backgrounds.json';
import {
  filmLayoutFor,
  filmPlaneBoundsFor,
  filmWorldBoundsFor,
  GameVariantCategory,
  mapBackgroundFor,
  mapObjectivesFor,
  normalizedPerMeter,
  weaponPadsFor,
} from './maps';

describe('mapBackgroundFor', () => {
  it('returns an image file name and normalized extents', () => {
    const bg = mapBackgroundFor('f1cc3b4e-471c-4ec5-b855-1db7d9e6ce42');
    assert.ok(bg);
    assert.match(bg.image, /\.(png|webp)$/);
    assert.ok(bg.maxX > bg.minX && bg.maxY > bg.minY);
    assert.ok(bg.xToYUnitRatio > 0);
  });

  it('uses Cartographer image data under the original filenames', () => {
    const backgrounds = {
      'c395f3ac-4614-45f9-a83a-56f69e8ae962': 'ctf_aquarius.webp',
      '298d5036-cd43-47b3-a4bd-31e127566593': 'ctf_bazaar.webp',
      'e9a5a982-6c4e-4db6-9383-7b03671460eb': 'va_behemoth.webp',
      'e6cbfe01-665b-4a8c-bf3a-d63a65a7c890': 'ctf_breaker.webp',
      'e859cf75-9b8a-429a-91be-2376681c8537': 'catalyst.webp',
      'a455572d-3141-48bc-ac55-dac78d9b52c9': 'chasm.webp',
      '5324364b-39a8-4f93-96a6-b80a1f18ce8a': 'ridgeline.webp',
      '08607bf4-6abe-4a5b-9547-290a6cc1433e': 'btb_drydock.webp',
      '87c03bfd-2db3-4a5b-bbf9-d5369c5894d1': 'ctf_forbidden.webp',
      'e8d56863-9ad4-4efe-9059-81270884589c': 'forest.webp',
      '4f196016-0101-4844-8358-2504f7c44656': 'btb_fragmentation.webp',
      '33c6505d-1cfa-43c6-9fa9-311eb0502ad9': 'btb_highpower.webp',
      '9e821f5e-042f-407c-97f3-de165b1cdb26': 'ctf_illusion.webp',
      '5646ce03-a86e-40d7-9cac-08d442d32606': 'va_launchsite.webp',
      '6c01f693-c968-4a71-b157-efc35ffcf71f': 'sgh_interlock.webp',
      '6aa0a116-66a6-4242-a1b3-41aa417d6dc6': 'btb_exiled.webp',
      '2fdb8370-e5ac-4a1a-bdce-a08bc738b9ad': 'sgh_crystalcaves.webp',
      '2b6d2baf-7645-4e16-8a80-c7006f595812': 'sgh_blueprint.webp',
      '247637f8-1ed2-47de-8ff0-fd4b68f50888': 'btb_engine.webp',
      '9c7b0b0f-e933-4c2d-9d4a-3e4500d0de99': 'sgh_streets.webp',
    };

    for (const [mapId, image] of Object.entries(backgrounds)) {
      const bg = mapBackgroundFor(mapId);
      assert.ok(bg, mapId);
      assert.equal(bg.image, image);
      assert.ok(existsSync(new URL(`../images/${bg.image}`, import.meta.url)));
      assert.ok(bg.maxX > bg.minX && bg.maxY > bg.minY);
    }

    assert.equal(
      mapBackgroundFor('667072ae-ba00-4414-adda-8203e8c49295')?.image,
      mapBackgroundFor('c395f3ac-4614-45f9-a83a-56f69e8ae962')?.image,
    );
    assert.equal(
      mapBackgroundFor('c395f3ac-4614-45f9-a83a-56f69e8ae962')?.xToYUnitRatio,
      (38.79729 + 39.014282) / (18.353075 + 27.861597),
    );
  });

  it('is undefined for an unknown map', () => {
    assert.equal(mapBackgroundFor('No Such Map'), undefined);
    assert.equal(mapBackgroundFor('Solitude - Ranked'), undefined);
    assert.equal(mapBackgroundFor('ctf_aquarius'), undefined);
  });

  it('resolves backgrounds using map asset IDs', () => {
    assert.equal(
      mapBackgroundFor('4a5e5612-2b2e-4375-a0b3-9335a68815f3')?.image,
      '4a5e5612-2b2e-4375-a0b3-9335a68815f3.webp',
    );
    assert.deepEqual(
      mapBackgroundFor('298d5036-cd43-47b3-a4bd-31e127566593'),
      mapBackgroundFor('3e1e4cec-4f2c-44c6-b8d2-96b85c66c702'),
    );
    assert.ok(mapBackgroundFor('298d5036-cd43-47b3-a4bd-31e127566593'));
  });

  it('covers every background with valid asset ID mappings', () => {
    const entries: Record<string, { image: string }> = backgrounds.entries;
    const covered = new Set<string>();
    for (const [mapId, key] of Object.entries(backgrounds.index)) {
      if (!/^[0-9a-f]{8}-(?:[0-9a-f]{4}-){3}[0-9a-f]{12}$/.test(mapId))
        continue;
      assert.ok(entries[key], mapId);
      assert.equal(mapBackgroundFor(mapId)?.image, entries[key].image);
      covered.add(key);
    }
    assert.deepEqual(
      Object.keys(entries).filter((key) => !covered.has(key)),
      [],
    );
  });
});

describe('filmLayoutFor', () => {
  it('provides horizontal bounds for maps without vertical calibration', () => {
    const bounds = filmPlaneBoundsFor('70dd38c5-2eb7-4db3-8901-0dfca292ff18');
    assert.ok(bounds && bounds.maxX > bounds.minX && bounds.maxY > bounds.minY);
    assert.equal(filmPlaneBoundsFor('unknown'), undefined);
  });
  it('provides verified three-axis bounds for Live Fire', () => {
    assert.deepEqual(
      filmWorldBoundsFor('309253f8-7a75-48ff-83e1-e7fb3db2ac47'),
      {
        min: [-16.719454, -10.102863, -9.330649],
        max: [46.513535, 53.67172, 13.5679],
      },
    );
    assert.equal(filmWorldBoundsFor('unknown'), undefined);
  });
  it("resolves Bazaar's API asset ID to its position layout", () => {
    assert.deepEqual(filmLayoutFor('298d5036-cd43-47b3-a4bd-31e127566593'), {
      gateBits: 5,
      axisBits: [17, 17, 16],
    });
  });
});

describe('ranked Fortress', () => {
  it('uses the Fortress objectives and film coordinates', () => {
    const ranked = 'a54808fb-9bf5-432a-a3c3-f76cbea944c1';
    const fortress = '0d1c9255-d912-416c-befc-5f3e5e176df2';
    const objectives = mapObjectivesFor(
      ranked,
      GameVariantCategory.MultiplayerCtf,
    );
    assert.ok(objectives.some((objective) => objective.role === 'flag_spawn'));
    assert.deepEqual(
      objectives,
      mapObjectivesFor(fortress, GameVariantCategory.MultiplayerCtf),
    );
    assert.ok(normalizedPerMeter(ranked));
    assert.equal(normalizedPerMeter(ranked), normalizedPerMeter(fortress));
    assert.deepEqual(filmWorldBoundsFor(ranked), filmWorldBoundsFor(fortress));
  });
});

describe('ranked Catalyst', () => {
  it('resolves the ranked asset ID to its team flag spawns', () => {
    const objectives = mapObjectivesFor(
      '74b8c681-a3b0-422b-9fea-c111d3c979da',
      GameVariantCategory.MultiplayerCtf,
    );
    assert.deepEqual(
      objectives
        .filter(
          (objective) => objective.role === 'flag_spawn' && objective.team >= 0,
        )
        .map((objective) => objective.team),
      [0, 1],
    );
  });
});

describe('ranked Origin', () => {
  it('uses the Origin team flag spawns and film coordinates', () => {
    const ranked = '46a8319c-2c63-46ee-9382-788906dcb049';
    const origin = 'b302eb62-da9a-480b-a409-3c89df8c1a04';
    const objectives = mapObjectivesFor(
      ranked,
      GameVariantCategory.MultiplayerCtf,
    );
    assert.deepEqual(
      objectives
        .filter((objective) => objective.role === 'flag_spawn')
        .map((objective) => objective.team),
      [0, 1],
    );
    assert.deepEqual(
      objectives,
      mapObjectivesFor(origin, GameVariantCategory.MultiplayerCtf),
    );
    assert.equal(normalizedPerMeter(ranked), normalizedPerMeter(origin));
    assert.deepEqual(filmPlaneBoundsFor(ranked), filmPlaneBoundsFor(origin));
  });
});

describe('weaponPadsFor', () => {
  it('returns normalized pads for a catalogued map', () => {
    const pads = weaponPadsFor('4a5e5612-2b2e-4375-a0b3-9335a68815f3');
    assert.ok(pads.length > 0);
    for (const p of pads) {
      assert.ok(p.x >= 0 && p.x <= 1 && p.y >= 0 && p.y <= 1);
    }
  });

  it('is empty for an unknown map', () => {
    assert.deepEqual(weaponPadsFor('nope'), []);
  });
});
