import sharp from 'sharp';
import { readFile, mkdir } from 'node:fs/promises';
const { books,author } = JSON.parse(await readFile('src/content/catalogo_bilingue.json','utf8'));
const xml = value => value.replace(/[<>&"']/g,char=>({ '<':'&lt;', '>':'&gt;', '&':'&amp;', '"':'&quot;', "'":'&apos;' })[char]);
function lines(text,limit) {
  const result=[''];
  for(const word of text.split(' ')) {
    if((result.at(-1)+' '+word).trim().length>limit && result.at(-1)) result.push(word);
    else result[result.length-1]=(result.at(-1)+' '+word).trim();
  }
  return result;
}
await mkdir('public/assets/social',{ recursive:true });
for(const lang of ['pt','en']) for(const [id,book] of [['library',null],...Object.entries(books)]) {
  const edition=book?.[lang];
  const theme=book?.theme.replace('theme-','') || 'throne';
  const ink=theme==='root'?'#27130f':theme==='fox'?'#15321f':'#081625';
  const accent=theme==='root'?'#f4bd81':theme==='fox'?'#ffe4a0':'#f4d28a';
  const title=edition?.title || (lang==='pt'?'Biblioteca do Autor':"Author's Library");
  const label=lang==='pt'?'HISTÓRIAS PARA SEREM VIVIDAS POR DENTRO':'STORIES TO EXPERIENCE FROM WITHIN';
  const start=book ? 440 : 590;
  const titles=lines(title,book ? 22 : 14);
  const size=book ? 60 : 48;
  const svg=`<svg xmlns="http://www.w3.org/2000/svg" width="1200" height="630"><rect width="1200" height="630" fill="${ink}" opacity=".62"/><rect x="30" y="30" width="1140" height="570" rx="20" fill="${ink}" opacity=".93" stroke="${accent}"/><path d="M${start} 160h620M${start} 490h620" stroke="${accent}" opacity=".55"/><text x="${start}" y="112" fill="${accent}" font-family="Georgia,serif" font-size="28">${xml(author)}</text><text fill="#fff4dc" font-family="Georgia,serif" font-size="${size}">${titles.map((line,i)=>`<tspan x="${start}" y="${240+i*(size+8)}">${xml(line)}</tspan>`).join('')}</text><text x="${start}" y="540" fill="${accent}" font-family="sans-serif" font-size="14">${label}</text><text x="${start}" y="570" fill="#eee4cd" font-family="sans-serif" font-size="17">${lang==='pt'?'Biblioteca do Autor · Edição em português':"Author's Library · English edition"}</text></svg>`;
  const overlays=[{ input:Buffer.from(svg),left:0,top:0 }];
  if(book) overlays.push({ input:await sharp(`public/assets/covers/${edition.cover}`).resize(280,440,{ fit:'contain',background:'#00000000' }).png().toBuffer(),left:95,top:95 });
  else for(const [i,entry] of Object.values(books).entries()) {
    const height=i===1?390:340;
    overlays.push({ input:await sharp(`public/assets/covers/${entry[lang].cover}`).resize(210,height,{ fit:'contain',background:'#00000000' }).png().toBuffer(),left:55+i*150,top:i===1?150:195 });
  }
  await sharp(`public/assets/art/${theme}-v2-1600.webp`).resize(1200,630,{ fit:'cover' }).composite(overlays).jpeg({ quality:88,mozjpeg:true }).toFile(`public/assets/social/${id}-${lang}.jpg`);
}
console.log('8 cartões sociais 1200×630 gerados com capas e cenários oficiais.');
