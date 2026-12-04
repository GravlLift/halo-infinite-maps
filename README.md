# @gravllift/halo-infinite-maps

Halo Infinite map data, self-contained.

- `images/` — top-down map background images (WebP).
- `data/film-coordinates.json` — map names, quantization bounds and explicit film position layouts; no objective placements.
- `data/weapon-pads.json` — static weapon-pad placements, not replaced by the objective decoder.
- `data/backgrounds.json` — image calibration (`entries`) and a map module/name → entry `index`.
- `data/film-layouts.json` — hand-measured film position layouts for maps that detection can't recover.

```ts
import { mapBackgroundFor } from '@gravllift/halo-infinite-maps';
```

`mapBackgroundFor` accepts a map asset ID and returns an image file name; serve `images/` however your app prefers.

Several backgrounds now contain images exported from [OpenSpartan Cartographer](https://github.com/OpenSpartan/cartographer) 1.0.2, while retaining their original filenames. Their catalog calibration converts Cartographer map coordinates into film space, including the quarter-turn and 0.1 scale verified against Aquarius objectives. `CARTOGRAPHER-LICENSE.txt` contains the MIT license for Cartographer's software; it does not establish redistribution rights for the Halo Infinite map imagery in these exports.

See [CARTOGRAPHER-EXPORTS.md](CARTOGRAPHER-EXPORTS.md) for the export and calibration process.

Backgrounds, calibration and weapon-pad data remain static; catalog generation is not implemented.

Objective placements are not included. Consumers can decode the match's exact map asset
version's MVAR file using upstream `libfilmshell`'s `MapVariant::objectives`, then convert
world placements and zone shapes using the film's coordinate calibration. Asset filenames
vary: a variant may use `map.mvar` or a level-specific name such as `ctf_bazaar.mvar`.
The imported objective catalog and `mapObjectivesFor` API have been removed.

## Validation

Run from this repository's root:

```sh
npm test
npm run typecheck
```
