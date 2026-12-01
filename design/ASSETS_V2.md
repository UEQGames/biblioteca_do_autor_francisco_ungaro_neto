# Direção visual V2 — aproximação das referências

A revisão solicitada aproxima as páginas funcionais dos três mockups PAGINA_TRONO, PAGINA_RAIZ e PAGINA_RAPOSINHO. O conteúdo continua em HTML, e os cenários, personagens decorativos, papel e ornamentos são camadas independentes. As imagens de referência não foram colocadas como uma página única com botões desenhados.

## Arquivos finais e processo

Todas as seis imagens novas foram produzidas pela ferramenta integrada `image_gen`, a partir das referências fornecidas pelo autor. Os PNGs originais V2 foram preservados em `design/sources/`; não substituem os arquivos originais do pacote nem as capas oficiais. A otimização é reproduzível com `node scripts/prepare-v2.mjs`.

| Elemento | Fonte preservada | Asset utilizado |
| --- | --- | --- |
| Catedral, vitrais e trono vermelho | `design/sources/throne-v2.png` | `public/assets/art/throne-v2-{800,1600}.webp` |
| Condomínio e raízes avermelhadas | `design/sources/root-v2.png` | `public/assets/art/root-v2-{800,1600}.webp` |
| Floresta luminosa, portal e riacho | `design/sources/fox-v2.png` | `public/assets/art/fox-v2-{800,1600}.webp` |
| Retrato conceitual inspirado no mockup aprovado | `design/sources/royal-portrait-v2.png` | `public/assets/art/royal-portrait-v2.webp` |
| Raposinho derivado da identidade visual da capa oficial | `design/sources/fox-character-v2.png` | `public/assets/art/fox-character-v2.webp` |
| Papel sem texto, com bordas irregulares | `design/sources/parchment-v2.png` | `public/assets/art/parchment-v2.webp` |

Os três últimos arquivos conservam transparência real, confirmada em seus canais alfa. Retratos e personagem são decorativos, com `alt` vazio; não afirmam cenas adicionais nem descrições canônicas dos personagens. As seis capas de produção permanecem as oficiais do pacote.

Os ornamentos de canto foram reconstruídos em SVG, com ramificações para Raiz, folhagens para Raposinho e arabescos para Trono. Brasões e medalhões recebem símbolos próprios para cada tema. O livro em perspectiva é composto pela capa oficial e uma lombada decorativa em CSS com o título real; não se trata de reprodução de uma lombada física comercial.

## Tipografia e composição

Cinzel e Cinzel Decorative dão maior caráter aos títulos de fantasia e horror; Bree Serif dá um desenho mais amigável ao Raposinho. As fontes são locais e suas licenças OFL estão em `licenses/`. O cabeçalho ganhou ícones, marca com livro e pena e navegação com destaque ornamental. A composição em desktop usa capa à esquerda, texto central e cenografia nas laterais; abaixo, temas ilustrados, papel da sinopse, arte central e painel de expectativas. Em mobile, os elementos se reorganizam em uma coluna e os temas em duas.

As sinopses completas aprovadas foram preservadas. Por isso, a página real ocupa mais altura que o mockup, que mostrava textos resumidos. A apresentação “Além da história” usa o último parágrafo aprovado, retirando somente a repetição do título no início quando aplicável. Amostras continuam indisponíveis até aprovação expressa; o botão auxiliar informa a seção de amostras, sem prometer um trecho já publicado.

## Prompts finais

### throne-v2.png

Create a production background artwork for a real website, faithfully matching the supplied approved reference's ornate cinematic dark fantasy art direction. Reference image is composition and style guidance ONLY. Output a wide landscape painting 1536x1024 or similar. Rebuild ONLY the environment: dark gothic cathedral with blue and violet stained glass, gilded slender arches and scrolling ornaments, moonlit opening and distant castle upper right, spectacular burgundy velvet ceremonial throne on far right, golden candelabra far left, ivory lilies and cobalt flowers at bottom corners. Center upper area from x35%-78% is quiet deep navy for real HTML title and paragraph. Lower middle has stained-glass arch and stone, quiet space for separate decorative portrait. Keep dense ornate framing at edges, gold metal foliage around corners, luminous blue/moonlight and warm candles. As rich, bright, detailed and saturated as reference, not minimalist. CRITICAL remove ALL text, lettering, logos, UI panels, buttons, shields with text, icons, book product and people. No text at all, no books, no people. Paint continuous environment behind removed objects. This is a clean full-bleed background layer, NOT a screenshot or interface.

### root-v2.png

Production website background artwork, match approved reference very closely in rich cinematic organic horror styling. Wide landscape 1536x1024. Remove EVERY UI element, all text and letters, all book products, all parchment panels, all buttons and icons, all logos, all people. Keep/repaint ONLY background as continuous environmental layer: aging Brazilian apartment blocks framing both sides, rusty windows lit orange, a tree in courtyard under burnt orange dusk sky, organic dark red roots crawling up far edges and across bottom and around subtle dark central clearing. Very rich root framing with fine red/orange glowing fissures, rough concrete, rust, smoky amber depth. Upper center-right quiet dark space for HTML title and synopsis. Bottom central area has the ominous large tree and building silhouettes, surrounded by arching tangled roots at left/right. Contrast black-brown and brilliant copper ember/red like reference, no gore. Keep painterly highly detailed photorealistic book art. Absolutely NO text, NO interface, NO book, NO human. Not a website mockup, only background painting.

### fox-v2.png

Create a clean production background layer for a real website based very closely on the approved reference art. Wide landscape painting 1536x1024. Whimsical rich glossy storybook enchanted woodland. Preserve reference's dense sunny leaf canopy and branches framing entire perimeter, hanging golden lantern upper far left with small shelf of old books at left edge, orange and violet flowers bottom corners, warm magical golden sunbeams and little glowing particles. Upper center and center-left a pale warm clearing for live HTML content, right side magical ancient tree with brilliant cyan spiral portal and a little stream and tiny waterfall; bottom center continuation of tree portal and stream. A few heart/star-shaped leaves in canopy. EXTREMELY lush and detailed, saturated emerald green, golden yellow, turquoise, warm cream. Same sumptuous fairy tale style and appealing lighting as reference. CRITICAL remove all text, labels, banners, parchment panels, book product, characters/animals, buttons, icons and navigation from the reference. Generate only the continuous environmental painting, no UI, no text at all, no fox or other animals. Use reference as art direction, not a screenshot to reuse.

### royal-portrait-v2.png

Production isolated decorative character illustration for literary website. Use ONLY the two illustrated adult characters visible at bottom center of the supplied reference as the artistic reference. Recreate their appearance and pose faithfully: adult princess with dark brown braided updo, delicate golden tiara, blue/gold embroidered ceremonial dress, standing back-to-back with adult dark-haired prince in a richly embroidered midnight-blue and gold high-collared coat. She faces left in profile, he faces right in profile, serious contemplative expressions. Waist-up portrait, close together, lower edge a soft painterly fade. Ornate painterly cinematic fantasy realism matching reference, cold moonlight rim and golden details. Portrait composition, complete heads and hair with margins. Fully TRANSPARENT background. No scene, no frame, no text, no lettering, no logo, no book, no UI. Only the two figures isolated. These are decorative conceptual portrayals already in the approved reference.

### fox-character-v2.png

Isolated transparent-background production illustration for author's website. Recreate ONLY the little orange fox on the supplied official book cover, preserving its exact recognizable design and colors: cute orange fox with oversized ears and dark inner ear tips, cream muzzle and cheek tufts, big brown eyes, tiny dark nose, cream tipped fluffy tail, teal backpack with golden yellow straps, small golden star at chest, short brown boots, holding the small coloring pencil from reference. Full body in a friendly curious walking pose facing right, same polished children's storybook style, warm golden lighting. No new costume, no humanization beyond reference, no other animals. No book cover, no text, no logo, no scenery, no paper, no frame, no ground. Truly TRANSPARENT background, just the fox, generous clear margins around the entire character and tail.

### parchment-v2.png

Production UI material asset, one completely BLANK antique cream parchment panel isolated on a transparent background. Horizontal rectangle 3:2 proportion with softly uneven torn scalloped edges and gently curled corners, warm ivory center subtle fine paper fibers, brown aged golden edges, delicate realistic edge shadow. Center must be light and uniform for dark HTML text readability. No text, no lines, no writing, no symbols, no buttons, no decoration, no other objects, no scene. Genuine transparent margin around all four edges. Rich realistic fantasy manuscript material, elegant and clean, not heavily dirty or distressed. Entire sheet fully visible.
