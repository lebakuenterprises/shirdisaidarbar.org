// Placeholder photos for /donate until the temple's own arrive (docs/image-credits.md lists each one and what replaces
// it). Downloads the Unsplash originals (1600px) once into .cache/unsplash, then writes each slot at 1x and 2x as WebP
// into public/img/placeholder: <name>.webp and <name>-2x.webp, at the sizes the components use. Not part of the build.
// Run: node tools/placeholder-images.mjs
import sharp from 'sharp';
import { mkdir, writeFile, access } from 'node:fs/promises';

const cache = '.cache/unsplash';
const out = 'public/img/placeholder';
const unsplash = (id) => `https://images.unsplash.com/${id}?w=1600&q=80`;

// name, source (an Unsplash photo id, or a file in public/img), 2x size, sharp crop position
const slots = [
  ['annadanam-door', 'photo-1788619378696-c77352c43a88', [640, 800], 'centre'],   // OfferingDoor, 4:5
  ['palki', 'photo-1774438023694-4ffaff17463d', [1280, 720], 'centre'],           // CampaignCard, 16:9
  ['debt-free', 'darbar-front.webp', [1280, 720], 'centre'],                      // CampaignCard, the temple's own photo
  ['lamps', 'photo-1771929712047-3e7022669175', [800, 600], 'centre'],            // WhereGiftsGo, 4:3
  ['flowers', 'photo-1705475388142-a2700c4caeb5', [800, 600], 'centre'],
  ['kitchen', 'photo-1633536704679-de310869515b', [800, 600], 'top'],
];

await mkdir(cache, { recursive: true });
await mkdir(out, { recursive: true });

async function source(src) {
  if (!src.startsWith('photo-')) return `public/img/${src}`;
  const file = `${cache}/${src}.jpg`;
  try { await access(file); } catch {
    const res = await fetch(unsplash(src));
    if (!res.ok) throw new Error(`${src}: ${res.status}`);
    await writeFile(file, Buffer.from(await res.arrayBuffer()));
  }
  return file;
}

for (const [name, src, [w, h], position] of slots) {
  const file = await source(src);
  for (const [suffix, scale] of [['', 0.5], ['-2x', 1]]) {
    await sharp(file).resize(Math.round(w * scale), Math.round(h * scale), { fit: 'cover', position })
      .webp({ quality: 78 }).toFile(`${out}/${name}${suffix}.webp`);
  }
  console.log(name);
}
