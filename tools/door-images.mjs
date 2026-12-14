// Crops the /donate doors (4:5, 640x800) from the Darbar's own photographs in public/img, so a door does not load a
// 1600px file. Run once after a source photo changes: node tools/door-images.mjs. Not part of the build.
import sharp from 'sharp';
import { writeFile } from 'node:fs/promises';

const doors = [
  // name, source, crop box in source pixels (left, top, width, height: 4:5)
  ['door-general', 'darbar-shrine.webp', { left: 440, top: 0, width: 720, height: 900 }],
  ['door-robe', 'murti-arch.webp', { left: 0, top: 0, width: 900, height: 1125 }],
  ['door-seva', 'murti-face-wide.webp', { left: 375, top: 0, width: 850, height: 1062 }],
];

for (const [name, source, box] of doors) {
  await sharp(`public/img/${source}`).extract(box).resize(640, 800).webp({ quality: 78 }).toFile(`public/img/${name}.webp`);
  await writeFile(`public/img/${name}.webp.json`, `${JSON.stringify({
    prompt: `origin: sourced, not generated. A 4:5 crop of public/img/${source} (the Darbar's own photograph, from the design system's asset store) made by tools/door-images.mjs.`,
    createdAt: new Date().toISOString(),
  }, null, 2)}\n`);
  console.log(name);
}
