import sharp from 'sharp';
import { mkdir } from 'node:fs/promises';
await mkdir('public/assets/art', { recursive: true });
for (const theme of ['root', 'throne', 'fox']) {
  const source = `design/sources/${theme}-v2.png`;
  for (const width of [800, 1600]) {
    const resize = width === 800 ? { width: 800, height: 1100, fit: 'cover', position: 'centre' } : { width };
    await sharp(source).resize(resize).webp({ quality: 87 }).toFile(`public/assets/art/${theme}-v2-${width}.webp`);
  }
  await sharp(source).resize(1200, 630, { fit: 'cover' }).jpeg({ quality: 87 }).toFile(`public/assets/art/${theme}-v2-social.jpg`);
}
for (const [name, width] of [['royal-portrait', 720], ['fox-character', 480], ['parchment', 1200]]) {
  const source = `design/sources/${name}-v2.png`;
  const metadata = await sharp(source).metadata();
  console.log(name, 'alpha:', metadata.hasAlpha, 'channels:', metadata.channels);
  await sharp(source).resize({ width }).webp({ quality: 90, alphaQuality: 100 }).toFile(`public/assets/art/${name}-v2.webp`);
}
console.log('Assets V2 preparados. Fontes V1 preservadas.');
