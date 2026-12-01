import sharp from 'sharp';
import { readdir, mkdir, writeFile, copyFile } from 'node:fs/promises';
import { join } from 'node:path';
const assets = 'public/assets';
const sources = 'design/sources';
await mkdir(`${assets}/theme`, { recursive: true });
for (const theme of ['root', 'throne', 'fox']) {
  const input = `${sources}/${theme}.png`;
  for (const width of [800, 1600]) {
    const resize = width === 800 ? { width: 800, height: 1000, fit: 'cover', position: sharp.strategy.attention } : { width };
    await sharp(input).resize(resize).webp({ quality: 80 }).toFile(`${assets}/theme/${theme}-${width}.webp`);
    await sharp(input).resize(resize).avif({ quality: 55 }).toFile(`${assets}/theme/${theme}-${width}.avif`);
  }
  await sharp(input).resize(1200, 630, { fit: 'cover' }).jpeg({ quality: 86 }).toFile(`${assets}/theme/${theme}-social.jpg`);
  const color = { root: '#DCA075', throne: '#C7AE85', fox: '#CDE8A3' }[theme];
  const bg = { root: '#241B19', throne: '#10192B', fox: '#21442C' }[theme];
  await writeFile(`${assets}/favicon-${theme}.svg`, `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 64 64"><rect width="64" height="64" rx="14" fill="${bg}"/><path d="M10 16q12-4 22 5 10-9 22-5v32q-12-3-22 5-10-8-22-5Zm22 5v32" stroke="${color}" fill="none" stroke-width="2"/></svg>`);
}
for (const file of await readdir(`${assets}/covers`)) {
  if (!file.endsWith('.jpg')) continue;
  for (const width of [320, 640]) {
    for (const format of ['webp', 'avif']) {
      await sharp(join(assets, 'covers', file)).resize({ width }).toFormat(format, { quality: format === 'avif' ? 65 : 87 }).toFile(join(assets, 'covers', file.replace('.jpg', `-${width}.${format}`)));
    }
  }
}
await writeFile('public/.nojekyll', '');
console.log('Cenários e seis capas preparados em AVIF/WebP, com originais JPEG preservados.');
