# Cartographer Background Export Process

This documents how the Cartographer backgrounds currently in `images/` were produced. It is a manual export workflow, not a catalog generator.

## Prerequisites

- Cartographer Windows x64 release 1.0.2. The release archive used was `cartographer-1.0.2-windows-x64.zip`, SHA-256 `77936d3eadec066b86dec5fb364a4ad91bdcb9edcd884aad7e4012ea5b17e297`.
- No running Halo Infinite match or LAN server is required. The release contains the map data needed by its viewer.
- Use a temporary export directory outside `libs/halo-infinite-maps/images/` so exports can be matched and checked before replacing assets.

Cartographer's source build embeds map data from a separate `OpenSpartan/film-assets` checkout. Adding the Cartographer GitHub repository as a package dependency does not provide that data or expose the viewer renderer as a standalone library.

## Start the Viewer

Extract the verified archive and start the viewer on an unused local port:

```powershell
$exe = Join-Path $env:TEMP 'cartographer-1.0.2/cartographer.exe'
Start-Process -FilePath $exe -ArgumentList @('serve', '17844', '--no-browser')
```

Open `http://127.0.0.1:17844/`. The viewer may say it is waiting for a match; that is expected. Choose a map from the Map menu. Set Orientation to `-x`, keep Floor plan enabled, and use All floors. The export should contain only the floor plan, not players, pads, or objectives.

## Render an Image

The viewer's renderer is available in its page as `/js/map.js`. With a map selected, run this in the browser developer console to render a 4096-pixel image and download it as WebP:

```js
const { floorImage } = await import('/js/map.js');
const rendered = floorImage(4096);
if (!rendered) throw new Error('No floor plan is ready');
const blob = await new Promise((resolve) => rendered.canvas.toBlob(resolve, 'image/webp', 0.92));
if (!blob) throw new Error('WebP export failed');
const url = URL.createObjectURL(blob);
const link = document.createElement('a');
link.href = url;
link.download = `${rendered.name}.webp`;
link.click();
setTimeout(() => URL.revokeObjectURL(url), 5000);
```

Repeat for every map with a floor plan that matches a map entry in `data/backgrounds.json`. `floorImage` uses Cartographer's own floor/terrain renderer. The chosen `-x` orientation and 4096-pixel long edge must remain consistent when regenerating calibrations.

## Apply the Shared Color Grade

All 90 backgrounds, including legacy and Cartographer-derived images, use the same Halo Query slate grade. For each pixel, compute normalized luminance `L = 0.2126R + 0.7152G + 0.0722B`, with RGB channels normalized to 0..1, then linearly interpolate the output RGB between these stops:

| Luminance | Output color |
| --------- | ------------ |
| 0.00      | `#1a202c`    |
| 0.30      | `#4a5568`    |
| 0.72      | `#a0aec0`    |
| 1.00      | `#e2e8f0`    |

Leave each pixel's alpha unchanged. Keep image dimensions and original filenames; encode WebP at quality 95, alpha quality 100, effort 5. This reduces Cartographer's strong cyan/blue saturation and gives older grayscale backgrounds a matching cool slate tint without changing transparent framing.

## Calibrate to Film Coordinates

Fetch `/api/geometry/<levelId>` for each selected level. The geometry rings are the source used by the renderer. Compute their min/max X/Y across every ring, then form the padded frame used by Cartographer's `ringBox`:

- `box.x` and `box.y` are the centers of the ring bounds.
- `box.width = max(80, maxX - minX + 40)`.
- `box.height = max(80, maxY - minY + 40)`.
- `scale = 4096 / max(box.width, box.height)`.

For orientation `-x`, the output dimensions are `widthPx = round(box.height * scale)` and `heightPx = round(box.width * scale)`. The backgrounds catalog uses a 0.1 scale into film map coordinates, verified by matching Aquarius flag and hill positions. Thus:

- `metersPerPixel = 0.1 / scale`
- `originX = 0.1 * (box.y - widthPx / (2 * scale))`
- `originY = -0.1 * (box.x - heightPx / (2 * scale))`

Keep each entry's existing film-space `bounds` and name/index aliases. Change its calibration dimensions, scale, and origin to the values from the export. Confirm a second map objective/player landmark aligns before applying the same transform across the remaining maps.

## Replace Existing Assets

Use the `image` value already stored in the matching `backgrounds.json` entry as the destination filename. Overwrite that existing image with the exported WebP bytes; do not add a second `cartographer-*.webp` file. This preserves current consumers and avoids duplicate map images.

Run Halo Query's existing `scripts/sync-map-images.mjs` from `packages/halo-query` to refresh `public/map-backgrounds/`.

## Validate

- Run `npm test -w @gravllift/halo-infinite-maps` and `npm run typecheck -w @gravllift/halo-infinite-maps`.
- Confirm every `backgrounds.json` image filename exists and every overwritten original-named file matches its export.
- Open representative replay maps and check alignment, orientation, transparency, and image loading through `/map-backgrounds/`.

## Licensing

The included `CARTOGRAPHER-LICENSE.txt` is Cartographer's MIT software license. It does not by itself establish redistribution rights for Halo Infinite map imagery or for the separate film-assets data. Confirm applicable permissions before distributing the exported art.
