# Biblioteca do Autor — SEO técnico e indexação V1

Auditoria de 1 de dezembro de 2026. Repositório: [UEQGames/biblioteca_do_autor_francisco_ungaro_neto](https://github.com/UEQGames/biblioteca_do_autor_francisco_ungaro_neto).

As correções foram implementadas e verificadas localmente. Não houve commit, push, publicação nem envio de URLs aos buscadores nesta tarefa. O snapshot da versão publicada está separado dos testes do novo build. **A indexação não está concluída nem garantida:** Google, Bing e outros buscadores decidem o rastreamento e a inclusão nos índices.

## 1. O que já estava correto

- Astro estático, HTML acessível sem JavaScript e rotas próprias PT-BR/EN.
- Actions já usava `actions/configure-pages` para obter a origem e o subdiretório reais.
- As 15 páginas públicas existentes responderam HTTP 200 na consulta ao site publicado, sem redirecionamento em suas URLs canônicas e sem `noindex` indevido.
- Canonical próprio nas páginas públicas, sem misturar as edições brasileira e inglesa.
- Sitemap simples com as 15 páginas; 404 e PDFs já ficavam fora dele.
- Tags `lang`, descrições, Open Graph, Twitter Cards e alternância entre idiomas já existiam.
- Página inexistente respondeu HTTP 404 real e trouxe `noindex,follow`. Acesso sem barra final à home PT foi redirecionado para a URL com barra.
- Capas responsivas em AVIF/WebP, dimensões nas imagens, fontes locais, lazy loading fora do destaque e movimento reduzido.
- Sinopses e amostras já tinham verificações de integridade. Os livros completos não estavam no build.

Evidência externa anterior às correções: [seo-live-before.json](seo-live-before.json). O documento `/404.html` solicitado diretamente responde 200 no Pages, com `noindex`; uma URL inexistente responde 404. Não se trata de uma página pública a incluir no sitemap.

## 2. Problemas encontrados

1. Um build sem variáveis de ambiente gerava URLs de localhost e base `/`, embora o Actions já as configurasse corretamente.
2. Faltava `sitemap-index.xml`; a consulta publicada confirmou HTTP 404 nesse endereço.
3. O `x-default` de livros, catálogo, biografia e contato apontava sempre para a entrada de idioma, sem preservar a equivalência da página. O registro da entrada no XML não trazia suas próprias relações de idioma.
4. As descrições da homepage e do catálogo eram iguais; títulos de livros incluíam gênero e ficavam desnecessariamente longos.
5. Havia JSON-LD básico de Book ou WebSite, mas faltava um grafo consistente de Person, páginas e breadcrumbs. A entrada de idioma não tinha esse grafo.
6. O canonical da página de erro apontava para `/404/`, apesar de o arquivo gerado ser `/404.html`.
7. Os cartões do catálogo pulavam de `h1` para `h3`.
8. As imagens sociais eram cenários sem as capas das respectivas edições; faltavam dimensões e alguns metadados de compartilhamento.
9. Os três fundos principais eram declarados como imagens de todas as camadas, mesmo quando invisíveis. Imagens decorativas de cartões reutilizavam arquivos maiores que o necessário.
10. O `robots.txt` dentro do projeto não era o arquivo efetivamente consultado na raiz do host. A raiz `https://ueqgames.github.io/robots.txt` respondeu 404 nesta auditoria.

## 3. Correções realizadas

### Origem, caminhos e sitemaps

`config/site.mjs` centraliza os valores de produção: origem `https://ueqgames.github.io` e base `/biblioteca_do_autor_francisco_ungaro_neto`. O Actions continua podendo sobrescrevê-los com os valores oficiais do Pages, inclusive para domínio próprio. `npm run dev` usa localhost sem alterar os padrões de produção.

O gerador de sitemap existente foi reaproveitado, sem instalar uma segunda integração. Cada build gera um índice e um urlset com 15 URLs absolutas, canônicas, únicas e indexáveis. A lista inclui entrada, duas homepages, dois catálogos, duas biografias, dois contatos e seis páginas de edições. Não inclui parâmetros `?book=`, fragmentos, amostras PDF, arquivos privados ou páginas de erro. Não foram inventados valores de `lastmod`.

HTML e XML compartilham as relações de idioma em `src/content/seo.ts`. Cada grupo inclui PT-BR, EN e `x-default`, com retorno recíproco e referência à própria versão. Somente o grupo das homepages usa a entrada como `x-default`; os demais usam a página PT-BR equivalente como padrão. Essa estratégia mantém a equivalência descrita nas [orientações de versões localizadas do Google](https://developers.google.com/search/docs/specialty/international/localized-versions).

### Metadados, estrutura e imagens

- Títulos e descrições únicos, em português ou inglês conforme a página; sinopses e textos de leitura não foram reescritos.
- Canonical sem query em cada página; 404 continua com `noindex` e agora referencia o arquivo correto.
- Entrada bilíngue indexável, com canonical próprio e escolha explícita de idioma. Sem redirecionamento automático por navegador ou localização. As homes de conteúdo mantêm canonical próprio.
- Um grafo JSON-LD por página indexável: Person e WebSite com identificadores estáveis; WebPage, CollectionPage, ProfilePage ou ContactPage conforme o caso; Book nas seis edições; BreadcrumbList nas páginas internas.
- Dados de livros limitados ao catálogo real: título, autor, idioma, gênero, descrição, capa, página e loja. Sem ISBN, preço, avaliações ou datas inventadas. Referências: [Book](https://schema.org/Book) e [BreadcrumbList](https://schema.org/BreadcrumbList).
- Hierarquia de títulos do catálogo corrigida para `h1 → h2`, preservando o estilo dos cartões. Um `h1` por documento.
- Oito JPEGs sociais 1200 × 630: biblioteca PT/EN e seis edições, com capas e cenários oficiais. Tags OG/Twitter apontam para URLs absolutas; dimensões, tipo MIME, texto alternativo e locale alternativo foram incluídos.
- Capas com alt descritivo; cenários, molduras e ornamentos permanecem decorativos, sem texto alternativo redundante.

O WebSite descreve a biblioteca, mas não promete um nome de site separado no resultado do Google: esse recurso não é suportado por subdiretório. [Limitação documentada pelo Google](https://developers.google.com/search/docs/appearance/site-names).

### Robots e isolamento dos outros projetos

O arquivo do projeto informa seu sitemap e `Allow` restrito à própria base, sem `Disallow` global. Nenhum arquivo da raiz do domínio ou de outro projeto foi alterado. O sitemap também é descobrível no `<head>` e pode ser cadastrado diretamente nos buscadores.

O arquivo efetivo é **`https://ueqgames.github.io/robots.txt`**. Um arquivo em `/biblioteca_do_autor_francisco_ungaro_neto/robots.txt` não substitui o da raiz. O HTTP 404 observado na raiz significa ausência desse arquivo, não bloqueio de rastreamento. Se futuramente houver um repositório `UEQGames.github.io` com robots próprio, ele deve ser revisado antes de mudar regras; pode apenas acrescentar a linha `Sitemap` desta biblioteca, preservando todos os demais projetos. [Especificação do Google](https://developers.google.com/crawling/docs/robots-txt/robots-txt-spec).

### Desempenho e IndexNow

Somente o cenário ativo é solicitado inicialmente como fundo. Temas visitados na homepage permanecem preparados para a transição manual, sem rotação automática. As ilustrações dos cartões passaram a usar derivados com o mesmo enquadramento e proporção: redução de 68% em Raiz, 65% em Trono e 63% em Raposinho em relação aos arquivos antes reutilizados. Os cenários principais, capas, ornamentos e PDFs originais não foram recomprimidos ou substituídos.

O relatório [performance-seo-lab.json](performance-seo-lab.json) registra LCP, CLS, transferências e observações de interação em oito amostras locais. Celular: 390 px, CPU 4× mais lenta, 1,6 Mbps e latência de 150 ms. Desktop: 1440 px, sem limitação de rede. São amostras de laboratório, uma por cenário, sujeitas à máquina e ao servidor local. Durações de eventos e tempo do teste automatizado **não equivalem ao INP real**. Não há comprovação de aprovação de Core Web Vitals em campo; isso requer dados reais de usuários e período suficiente nos relatórios dos buscadores. [Medição e diferenças entre laboratório e campo](https://web.dev/articles/vitals).

Na amostra final, LCP em desktop ficou entre 0,33 e 0,47 s; em celular, entre 2,27 e 3,82 s. CLS ficou entre 0,0008 e 0,0023. **A homepage móvel, com LCP de 3,82 s, continua sendo um ponto a acompanhar:** esta auditoria não declara desempenho móvel aprovado em campo. As imagens dos cartões ficaram menores, mas o cenário cinematográfico principal foi preservado.

**IndexNow avaliado e não ativado nesta versão.** Para 15 páginas com alterações editoriais ocasionais, sitemap e Webmaster Tools são uma solução simples. IndexNow pode ser acrescentado depois, com chave pública dentro deste projeto e `keyLocation` explícito limitado à sua subpasta, notificando apenas após deploy válido. Não foram adicionados POSTs externos, chaves fictícias nem dependência de IndexNow para o deploy. [Documentação oficial de IndexNow](https://www.indexnow.org/documentation).

## 4. Endereços definitivos dos sitemaps

Cadastrar preferencialmente o índice:

**https://ueqgames.github.io/biblioteca_do_autor_francisco_ungaro_neto/sitemap-index.xml**

Urlset referenciado por ele:

**https://ueqgames.github.io/biblioteca_do_autor_francisco_ungaro_neto/sitemap.xml**

São os endereços definitivos configurados no build, disponíveis publicamente após commit/push e conclusão bem-sucedida do Actions. Na versão publicada consultada antes destas alterações, somente `sitemap.xml` existia.

## 5. Google Search Console

Em [Google Search Console](https://search.google.com/search-console/), adicionar uma propriedade do tipo **Prefixo do URL** com o valor exato:

**https://ueqgames.github.io/biblioteca_do_autor_francisco_ungaro_neto/**

Usar a barra final. Esse prefixo isola a biblioteca dos demais projetos. Não é necessário tentar verificar o domínio de infraestrutura `github.io` por DNS. [Tipos de propriedade e cobertura por prefixo](https://support.google.com/webmasters/answer/34592).

Após verificar a propriedade e publicar o novo build, cadastrar o índice acima na área **Sitemaps**. Se o formulário já mostrar o prefixo, digitar apenas `sitemap-index.xml`.

## 6. Bing Webmaster Tools

Em [Bing Webmaster Tools](https://www.bing.com/webmasters/), adicionar o mesmo endereço exato:

**https://ueqgames.github.io/biblioteca_do_autor_francisco_ungaro_neto/**

É possível importar uma propriedade já verificada no Search Console ou usar a verificação fornecida pelo Bing. Depois, cadastrar o mesmo `sitemap-index.xml`. [Adicionar e verificar site no Bing](https://www.bing.com/webmasters/help/add-and-verify-site-12184f8b?action=learn&source=helpdocvnext&type=verificationtrouble).

## 7. O que depende das contas e da publicação

1. Fazer commit/push pelo GitHub Desktop após revisar a versão local. Conferir o Actions e abrir o índice no endereço público. Esta tarefa não publicou o novo build.
2. Entrar nas contas Google e Bing e adicionar/verificar as propriedades. Esses acessos não foram usados nesta auditoria.
3. Para verificar por meta tag, copiar somente o valor `content` do código real do buscador. Em **GitHub → Settings → Secrets and variables → Actions → Variables**, criar `GOOGLE_SITE_VERIFICATION` e/ou `BING_SITE_VERIFICATION`. O workflow já repassa esses valores ao build e as tags só são emitidas quando configuradas. São identificadores de verificação públicos; não inserir senhas ou tokens de API nesses campos.
4. Publicar o build com a tag e clicar em **Verificar** na conta. Manter o código depois da confirmação. Alternativamente, usar o arquivo HTML/XML real fornecido pelo buscador em `public/`, conforme as instruções daquela propriedade. [Verificação do Google por tag HTML](https://support.google.com/webmasters/answer/9008080) e [verificação Bing com `msvalidate.01`](https://learn.microsoft.com/en-us/bingwebmaster/verifying-wordpress).
5. Enviar o sitemap, verificar a leitura e usar Inspeção de URL no Google/Bing para amostras das duas línguas e das três obras. Solicitar rastreamento quando apropriado.
6. Após publicar, conferir os dados com [Schema Markup Validator](https://validator.schema.org/) e [Rich Results Test](https://search.google.com/test/rich-results). As verificações locais conferem sintaxe, tipos usados, identificadores, idiomas e referências, mas não substituem a avaliação externa nem garantem resultados enriquecidos.
7. Acompanhar páginas indexadas/excluídas, canonical escolhido pelo buscador, sitemap, problemas de dados estruturados e Core Web Vitals. O [PageSpeed Insights](https://pagespeed.web.dev/) ajuda a medir a URL publicada; dados CrUX podem não existir até haver tráfego suficiente.

## Evidências e reprodução

- `npm run build`: produção com origem e base reais; 16 HTMLs, 15 páginas indexáveis, 518 referências locais, seis edições e somente dois PDFs derivados autorizados, com SHA-256 conferido.
- `npm run check:seo`: sitemaps, HTTP de cada URL, canonical exato, hreflang recíproco em HTML/XML, idioma, títulos/descrições únicos, grafos JSON-LD, hierarquia, imagens sociais e resposta 404. [Resultado do novo build](seo-production.json).
- `npm run test:browser`: desktop/celular, três temas, navegação e idioma, teclado, toque, movimento reduzido, fallback sem JS, recursos e acessibilidade automatizada. [Resultado](browser-subpath.json).
- `node scripts/check-editorial.mjs`: biografia/e-mail, oito recortes preservados e as três páginas de cada amostra do Raposinho.
- `node scripts/check-corrections.mjs`: idioma atual, estabilidade dos elementos na rolagem e páginas institucionais. [Resultado](correcoes-subpath.json).

Para repetir o teste HTTP do build de produção em dois terminais PowerShell:

```powershell
npm run build
$env:BASE_PATH='/biblioteca_do_autor_francisco_ungaro_neto'
$env:PORT='4322'
node scripts/serve-static.mjs
```

```powershell
$env:TEST_URL='http://127.0.0.1:4322'
$env:BASE_PATH='/biblioteca_do_autor_francisco_ungaro_neto'
npm run check:seo
npm run test:browser
```

O servidor de teste serve os arquivos de produção no caminho real do projeto; não reescreve canonical e metadados para localhost. `node --use-system-ca scripts/check-seo.mjs --live` faz somente consultas HTTP à versão já publicada e salva um snapshot separado, sem notificações aos buscadores.
