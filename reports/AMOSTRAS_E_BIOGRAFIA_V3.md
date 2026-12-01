# Biografia, contato e amostras — V3

## Autorização

Em 1 de dezembro de 2026, o autor forneceu sua biografia, autorizou a adaptação para incorporar O Mistério do Raposinho, informou o e-mail para exposição pública e autorizou a escolha de trechos dos romances e três páginas do PDF infantil, evitando grandes spoilers. Essa autorização foi aplicada à versão local do site; não houve deploy remoto.

## Biografia e contato

A biografia distingue os romances em terceira pessoa profunda da narrativa visual infantil, mantendo o conceito “histórias para serem vividas por dentro”. Há versão inglesa equivalente. O texto está em `src/content/autor.json` e nas páginas Sobre. O endereço público autorizado é `escritorfranciscoungaroneto@gmail.com`, com links `mailto:` nas duas páginas Contato.

## Seleção literária

| Obra e edição | Recorte | Páginas do PDF |
| --- | --- | --- |
| Raiz da Carne, PT-BR | A sombra no pátio | 10–11 |
| Raiz da Carne, PT-BR | Sob a luz do escritório | 56 |
| Root of Flesh, EN | The shade in the courtyard | 10–11 |
| Root of Flesh, EN | Under the office light | 56 |
| Trono Entre Mentiras, PT-BR | Um instante antes do rito | 5 |
| Trono Entre Mentiras, PT-BR | A beleza do trono | 38 |
| Throne Among Lies, EN | A moment before the rite | 5 |
| Throne Among Lies, EN | The beauty of the throne | 37–38 |

Os títulos dos recortes são rótulos editoriais de navegação, não novos títulos de capítulo. Os capítulos de origem são identificados na interface. Os recortes mantêm o texto da edição correspondente; foram corrigidas apenas quebras de linha e hifenizações de fim de linha da extração do PDF. Não foram traduzidos trechos de uma edição para substituir os da outra.

Foram selecionadas cenas de percepção, cansaço cotidiano e apresentação de personagens, antes de acontecimentos de resolução. O total é de 445 palavras em Raiz PT-BR, 472 em Root EN, 521 em Trono PT-BR e 576 em Throne EN. Os trechos estão em HTML, abrem por controles nativos de expansão e funcionam sem JavaScript.

## Raposinho

São três ilustrações únicas, extraídas das páginas 4, 9 e 13 dos PDFs: pistas na floresta, observação de uma folha e encontro dos amigos. A resolução da aventura ficou fora da seleção. As ilustrações das duas edições foram comparadas visualmente e por pixels, confirmando correspondência.

Há prévias WebP responsivas, imagens ampliadas e um PDF A4 com exatamente três páginas para cada idioma. Os derivados foram reconstruídos somente com as imagens escolhidas em 200 dpi, preservando margens e enquadramento, sem copiar a estrutura dos PDFs integrais. A conversão para tons de cinza só foi aplicada após confirmar igualdade dos três canais de cor, preservando a aparência das linhas.

Os dois PDFs finais foram reabertos, conferidos com três páginas e sem anexos e renderizados para inspeção visual. O manifesto em `src/content/amostras-manifesto.json` registra os hashes SHA-256 e a lista exata de arquivos autorizados. O build rejeita qualquer PDF adicional ou divergência de hash. As exceções do `.gitignore` abrangem apenas esses dois nomes.

## Verificação e limites

As sinopses e capas oficiais permanecem intactas. Os 32 arquivos originais do pacote continuam conferindo com seu manifesto. A seleção e a renderização aconteceram em uma subpasta privada, fora do projeto de produção. O ZIP do site inclui apenas os recortes e os dois PDFs derivados autorizados; nenhum dos seis PDFs integrais foi incluído.

Evidências em `reports/selecao-amostras.json`, `reports/editorial.json`, `reports/browser.json`, `reports/build.json` e `reports/build-subpath.json`. Os testes específicos verificam a biografia, e-mail, oito recortes, expansão por teclado e sem JavaScript, galeria com três imagens, ampliação e integridade dos downloads, em desktop e mobile. A revisão fina do inglês, a avaliação em outros dispositivos reais e o deploy no GitHub continuam como próximos passos.
