# @gravllift/halo-infinite-maps

Halo Infinite map data, self-contained.

- `images/` — top-down map background images (WebP).
- `data/objectives.json` — objective placements (flags, hills, zones…) and the quantization bounds film positions are normalized to.
- `data/backgrounds.json` — image calibration (`entries`) and a map module/name → entry `index`.
- `data/film-layouts.json` — hand-measured film position layouts for maps that detection can't recover.

```ts
import { mapBackgroundFor, mapObjectivesFor } from '@gravllift/halo-infinite-maps';
```

`mapBackgroundFor` accepts a map asset ID and returns an image file name; serve `images/` however your app prefers.

Several backgrounds now contain images exported from [OpenSpartan Cartographer](https://github.com/OpenSpartan/cartographer) 1.0.2, while retaining their original filenames. Their catalog calibration converts Cartographer map coordinates into film space, including the quarter-turn and 0.1 scale verified against Aquarius objectives. `CARTOGRAPHER-LICENSE.txt` contains the MIT license for Cartographer's software; it does not establish redistribution rights for the Halo Infinite map imagery in these exports.

See [CARTOGRAPHER-EXPORTS.md](CARTOGRAPHER-EXPORTS.md) for the export and calibration process.

The `data/` and `images/` contents are currently a one-off import. Generation from game data is
not implemented yet (`npm run build:catalog` throws).
