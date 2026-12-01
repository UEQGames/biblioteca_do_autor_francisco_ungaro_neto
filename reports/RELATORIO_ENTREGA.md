# Relatório de entrega — Biblioteca do Autor

Data: 1 de dezembro de 2026, horário de São Paulo.

## Conteúdo autorizado V3

Biografia revisada a partir do texto fornecido pelo autor, incluindo a aventura visual infantil; e-mail público `escritorfranciscoungaroneto@gmail.com` com links de contato; dois recortes de cada romance em português e inglês, retirados das edições respectivas; e três páginas do Raposinho (4, 9 e 13 do PDF), com galeria e PDF de três páginas por idioma. A seleção prioriza atmosfera e apresentação dos personagens, sem a resolução das obras. Transcrição conferida contra os textos extraídos dos PDFs e páginas renderizadas. Nenhum trecho foi retraduzido ou inventado.

Os PDFs para colorir foram gerados somente com as três imagens selecionadas, sem copiar a estrutura dos arquivos integrais. A autorização para seleção e divulgação foi dada pelo autor nesta conversa em 1 de dezembro de 2026. Evidências em `reports/selecao-amostras.json`, `reports/editorial.json` e `src/content/amostras-manifesto.json`.

## Revisão visual V2

Revisão feita após o pedido de maior proximidade com as três referências de páginas individuais. As páginas agora usam novos cenários com enquadramento semelhante aos mockups, títulos com Cinzel/Cinzel Decorative/Bree Serif, marca com livro e pena, ícones na navegação, lombada decorativa em CSS, botões com relevos e iluminação, faixa temática com brasões ou medalhões, papel de borda irregular e ornamentos próprios de cada obra. As ilustrações conceituais centrais foram recriadas como assets independentes com transparência; não são páginas ou textos extraídos dos livros privados.

O quadro técnico e as pendências editoriais abaixo continuam aplicáveis. Detalhes, fontes dos assets e prompts finais em `design/ASSETS_V2.md`; estilos V2 em `src/styles/illustrated.css`. A implementação segue estática para GitHub Pages. Os mockups não são usados como interface em raster. As sinopses completas exigem mais altura do que os textos resumidos das imagens de referência.

## Resultado implementado

Projeto Astro estático em `site/`, com 16 páginas HTML: entrada por idioma, duas homes, dois catálogos, seis páginas individuais, duas páginas de autor, duas de contato e 404 bilíngue. As rotas propostas no planejamento foram preservadas. O repositório de produção é esta pasta, separada dos arquivos editoriais privados.

O carrossel é manual, com botões, indicadores, teclas direcionais e gesto horizontal de toque. A troca altera o cenário, cores, superfícies, molduras, botões, título, capa e conteúdo. O idioma não muda ao trocar de obra. A alternância de idioma conserva a obra por parâmetro de URL; nas páginas individuais, leva à edição equivalente. Nenhuma rotação automática foi implementada.

Os cenários são imagens novas, sem texto nem interface, acompanhadas de ornamentos SVG e CSS independentes. As capas oficiais continuam preservadas. O mapa entre cada mockup e os componentes reais está em `design/ASSETS_V2.md`, com os prompts finais e os caminhos das imagens geradas pela ferramenta integrada `image_gen`.

## Build e compatibilidade com GitHub Pages

- `npm run build`: aprovado, 16 páginas, 518 referências locais verificadas.
- Build com origem de simulação `https://biblioteca-teste.github.io` e base `/biblioteca`: aprovado. Este endereço serve apenas para o teste; não é um site publicado nem aparece como destino definitivo no código.
- Navegação do build estático em servidor local com subpasta: aprovada.
- O workflow `.github/workflows/deploy.yml` utiliza o domínio e a subpasta reais retornados por `actions/configure-pages`, gera o build e envia somente `dist/`.
- O deploy remoto no GitHub ainda não foi executado: repositório e endereço definitivo não foram informados.

Evidências: `reports/build.json`, `reports/build-subpath.json`, `reports/browser.json` e `reports/browser-subpath.json`.

## Navegação e responsividade

Testes automatizados em Edge/Chromium, com larguras de 320, 390, 768 e 1440 px nas homes e 320, 390 e 1440 px nas seis páginas individuais. Foram verificados os três temas, botões, teclado, toque simulado, idioma, recarregamento, entrada, catálogo, autor, contato e 404. Nenhum corte horizontal foi encontrado após os ajustes.

Sem JavaScript, a home mantém os três destaques em sequência e todos os links editoriais e comerciais. Os controles interativos ficam ocultos. `prefers-reduced-motion` elimina as transições e o deslocamento suave. Não foram identificados erros de execução JavaScript ou recursos locais quebrados no percurso testado.

Evidências visuais locais em `reports/screenshots/`: três homes em desktop/mobile, três páginas individuais em desktop e fallback mobile sem JavaScript. As capturas ficam fora do repositório por padrão; `npm run test:browser` as recria.

## Acessibilidade

Análise axe de 20 combinações de página/tela em cada conjunto de testes: três temas de home em desktop e mobile, seis livros, seis páginas auxiliares, entrada e 404. Nenhuma violação automática nas regras WCAG A/AA selecionadas foi detectada. Foram incluídos link de salto, foco visível, rótulos dos controles, região de anúncio da obra, texto real, imagens decorativas com alt vazio e capas com alt informativo.

Isso não equivale a uma certificação completa de WCAG 2.2 AA. A avaliação humana com leitor de tela e dispositivos reais continua recomendada antes da publicação definitiva.

## Conteúdo e SEO

Sinopses conferidas contra os JSONs fornecidos, sem alterações de enredo ou títulos. Cada página individual possui dois links de compra da edição correta, antes e depois da leitura. Os seis endereços comerciais retornaram HTTP 200 e títulos correspondentes à obra e ao autor na conferência registrada em `reports/links-compra.json`.

Cada rota tem título, descrição, canonical, alternâncias `pt-BR`, `en` e `x-default`, Open Graph e Twitter. O sitemap inclui as 15 páginas indexáveis; a página 404 tem `noindex`. As seis páginas de livro contêm JSON-LD de Book com os dados fornecidos, sem preço, ISBN, avaliações ou disponibilidade inventados. Domínio, subpasta e URLs absolutas são definidos no build.

## Imagens, fontes e performance

As seis capas têm versões AVIF e WebP com dois tamanhos e fallback JPEG oficial. Cenários têm variantes para desktop e mobile; apenas o cenário ativo é aplicado à página. Imagens secundárias e do catálogo usam carregamento preguiçoso. Fontes Cormorant Garamond, Nunito Sans, Cinzel, Cinzel Decorative e Bree Serif são servidas localmente, com licenças SIL OFL preservadas em `licenses/`.

Na V2, os cenários WebP de desktop têm aproximadamente 422–607 KiB e os de mobile 167–281 KiB. O build completo tem aproximadamente 20 MiB, incluindo as amostras autorizadas, incluindo alternativas de formato, capas originais e imagens sociais. Esse total é o conjunto de arquivos, não o download inicial de uma visita. Não foi realizado um ensaio Lighthouse de rede/dispositivo para atribuir pontuação de performance.

## Segurança editorial e integridade

Nenhum PDF integral foi copiado para o projeto, build ou pacote de entrega. A conferência do build rejeita PDFs fora da lista restrita dos dois derivados autorizados de três páginas e confere o SHA-256 de ambos. Os 32 arquivos originais do pacote continuam correspondendo ao manifesto SHA-256: zero divergências. Evidência em `reports/integridade-originais.json`.

Há regras de `.gitignore` para os PDFs e para a pasta privada no diretório do pacote, além das exclusões do projeto. O ZIP de entrega contém somente arquivos permitidos do site. O pacote original completo não deve ser enviado ao GitHub.

## Pendências reais

1. Aprovação visual do autor para a implementação produzida.
2. Biografia e exposição do e-mail: atendidas com o conteúdo e a autorização fornecidos pelo autor.
3. Amostras: atendidas com oito recortes de romances (dois por edição) e três ilustrações únicas do Raposinho, disponibilizadas nos dois idiomas.
4. Revisão ortotipográfica final PT/EN. Os textos aprovados foram preservados.
5. Repositório, domínio definitivo e execução do workflow no GitHub Pages.

Não foram incluídos analytics, backend, formulário nem serviços externos de coleta de dados.
