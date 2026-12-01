# Cenários e elementos visuais

Os sete mockups aprovados foram usados como direção visual, sem exportar suas interfaces ou textos em raster. As seis capas oficiais foram copiadas sem alterar os originais. As frentes do Raposinho são as derivações fornecidas no pacote.

Os três cenários novos foram criados com a ferramenta integrada `image_gen`, sem uso de API/CLI externa. Fontes em `design/sources/{root,throne,fox}.png`; versões responsivas e imagens de compartilhamento em `public/assets/theme/`. São ambientações decorativas, não novas cenas canônicas dos livros. Ornamentos, símbolos e marca em SVG são separados dos textos reais.

## Mapeamento das sete referências

| Referência | Implementação real |
| --- | --- |
| HOME_01_BIBLIOTECA_BASE | Marca institucional, abertura editorial, destaque com capa e dois CTAs, indicadores e catálogo persistente. |
| HOME_04_RAIZ | Cenário urbano ao entardecer, árvore e raízes, cobre/ferrugem, luz quente, superfícies escuras e capa oficial. |
| HOME_03_TRONO | Catedral, vitrais, luar e trono, azul profundo, prata e ouro, serifas nobres, moldura dupla e botões cerimoniais. |
| HOME_02_RAPOSINHO | Floresta ilustrada, portal e riacho, luz solar, verde/creme, painel de leitura claro e contornos orgânicos. |
| PAGINA_RAIZ | Hero, gancho, temas simbólicos, sinopse em painel claro, expectativas e compra. |
| PAGINA_TRONO | Mesma ordem editorial com cenário gótico, símbolos cerimoniais e enquadramento próprio. |
| PAGINA_RAPOSINHO | Mesma ordem com painéis claros e motivos de folhas; amostras de ilustrações não publicadas sem aprovação. |

Os três temas são aplicados no `body` e no atributo `data-theme` do HTML. Variáveis CSS controlam as cores e os materiais; seletores temáticos ajustam composição, molduras, tipografia, sombras, painéis e ornamentos. Cabeçalho, posição dos controles e ordem das seções permanecem consistentes. Cada card do catálogo mantém a identidade da própria obra.

## Prompts finais utilizados

### root.png

Use case: stylized-concept. Production website background asset, wide landscape cinematic matte painting. Abandoned aging Brazilian apartment courtyard at dusk, central old tree with twisting organic roots across cracked concrete, warm dim windows, rusty details, unsettling elegant psychological horror atmosphere. Dark brown charcoal copper burnt orange warm sunset. Foreground branches frame the far edges, center spacious dark atmospheric negative space for HTML overlay. No people, no gore, no text, no letters, no logos, no books, no interface. Detailed painterly realism, sophisticated literary art direction. Save image for project use.

### throne.png

Use case: stylized-concept. Wide landscape background for literary dark fantasy website, no interface. Vast gothic cathedral-library in midnight blue, tall elegant stone arches, luminous blue stained glass at left, full moon through open arch at right, ornate empty silver throne draped in midnight silk on far right, small warm candles and gold ceremonial flourishes, sophisticated painterly cinematic realism. Center relatively dark spacious negative space for live HTML content. Rich navy, icy silver, antique gold, subtle fog and light beams. No people, no text, no lettering, no logos, no books covers, no UI. Ornate captivating atmosphere, beauty that imprisons.

### fox.png

Use case: illustration-story. Production landscape background for children's coloring adventure book website. Rich hand-painted enchanted forest, welcoming sunlight through leafy canopy, mossy trees arch around edges, tiny heart and star shaped leaves, a luminous cyan spiral portal within an old tree on far right, a little stream gently crossing lower right with flowers on banks. Golden sunbeams, deep forest green, warm cream and fresh leaf green. Center spacious comparatively quiet for live HTML overlay. Whimsical polished storybook illustration, lush layered environment, no characters or animals, no text, no letters, no book covers, no UI, no watermarks. Cinematic landscape 16:9.
