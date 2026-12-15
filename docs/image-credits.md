# Image credits

Stand-in photos on /donate until the temple's own arrive. Each carries `placeholder: true` and a `credit` in `src/data/giving.json`; `tools/placeholder-images.mjs` downloads them (1600px, not hotlinked) and writes them to `public/img/placeholder/` at 1x and 2x. The spec has no shot list, so "Replace with" comes from the spec's Doors table and component rows (docs/donation-page-spec.md) and from the notes these slots carried before.

Every Unsplash photo is used under the [Unsplash License](https://unsplash.com/license). The photographer and the photo's Unsplash page are still to be filled in (`credit.photographer`, `credit.page`): only the image address was supplied, and it doesn't name the photographer.

| Slot | File | Source | Replace with |
| --- | --- | --- | --- |
| Annadanam door (`doors` annadanam) | `placeholder/annadanam-door` (4:5) | Unsplash `photo-1788619378696-c77352c43a88` | The Darbar's own Annadanam: prasad served on Thursday evening or a weekend meal |
| Silver palki (`projects` palki) | `placeholder/palki` (16:9) | Unsplash `photo-1774438023694-4ffaff17463d` | A photo or drawing of the silver palki the Darbar is raising for |
| Temple debt-free (`projects` debt-free) | `placeholder/debt-free` (16:9) | `/img/darbar-front.webp`, the temple's own photograph | A picture for the debt-free campaign, if the temple wants one other than the front of the Darbar |
| Where your gift goes, lamps | `placeholder/lamps` (4:3) | Unsplash `photo-1771929712047-3e7022669175` | The lamps being lit at an aarti in the Darbar |
| Where your gift goes, flowers | `placeholder/flowers` (4:3) | Unsplash `photo-1705475388142-a2700c4caeb5` | The day's flowers and garlands for Baba |
| Where your gift goes, kitchen | `placeholder/kitchen` (4:3) | Unsplash `photo-1633536704679-de310869515b` | The Darbar's Annadanam kitchen |

## Replacing one
1. Put the temple's photo in `public/img/` and write it at the slot's size: 4:5 at 640×800, 16:9 at 1280×720, or 4:3 at 800×600. Add a `<name>@2x.webp` beside it to get a 1x/2x srcset (`src/lib/photo.ts`).
2. In `giving.json`, set `image` to its name, update `alt`, remove `placeholder` and `credit`, and delete its row here.
