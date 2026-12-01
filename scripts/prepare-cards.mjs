import sharp from 'sharp';
for (const theme of ['root','throne','fox']) {
  // Same portrait crop and artwork, sized for a translucent decorative card.
  await sharp(`public/assets/art/${theme}-v2-800.webp`).resize(480,660).webp({quality:82}).toFile(`public/assets/art/${theme}-card-480.webp`);
}
console.log('3 imagens decorativas de cartões otimizadas; cenários oficiais preservados.');
