// src and srcset for a photo in public/img named in src/data (no extension). A photo written at two sizes
// (<name>.webp and <name>-2x.webp, as tools/placeholder-images.mjs does) gets a 1x/2x srcset; a single file gets src
// alone. Runs at build time only (it checks the file).
import { existsSync } from 'node:fs';

export function photo(image: string): { src: string; srcset?: string } {
  const src = `/img/${image}.webp`;
  const two = `/img/${image}-2x.webp`;
  return existsSync(`public${two}`) ? { src, srcset: `${src} 1x, ${two} 2x` } : { src };
}
