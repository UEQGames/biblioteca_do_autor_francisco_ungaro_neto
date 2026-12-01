# Biblioteca do Autor — Francisco Ungaro Neto

Site estático bilíngue em Astro, preparado para GitHub Pages. O projeto de produção está inteiramente nesta pasta. **Envie somente o conteúdo de `site/` para o repositório.** O pacote de referência que contém os livros completos deve permanecer privado.

## Ver no computador

Requer Node.js 22.23.4 ou superior e npm; Node.js 24 é a versão usada nos testes locais e no Actions.

```powershell
npm ci
npm run dev
```

Abra o endereço mostrado no terminal, normalmente `http://127.0.0.1:4321/`. A entrada permite escolher português ou inglês. O terminal precisa continuar aberto durante a prévia.

## Publicar no GitHub Pages

1. Crie o repositório escolhido no GitHub.
2. Envie **o conteúdo desta pasta** à raiz do repositório, incluindo `.github/workflows/deploy.yml`, `package.json`, `package-lock.json`, `src/` e `public/`. Não envie `node_modules/`, `.npm-cache/` nem o pacote editorial completo.
3. Em **Settings → Pages → Build and deployment → Source**, escolha **GitHub Actions**.
4. Envie para a branch `main` ou execute o workflow **Publicar Biblioteca no GitHub Pages** na aba Actions.
5. O workflow instala as dependências, gera o HTML, verifica links/conteúdo/SEO/ausência de PDFs e publica somente `dist/`.

O workflow usa o domínio e a subpasta retornados por `actions/configure-pages`. Assim, os mesmos arquivos funcionam em `usuario.github.io/repositorio/`, em `usuario.github.io/` e com domínio personalizado configurado no Pages. O domínio definitivo não está inventado nos arquivos. Em desenvolvimento, os metadados usam localhost; no build do GitHub, usam o endereço real retornado pelo Pages.

Para conferir manualmente um endereço antes do deploy:

```powershell
$env:SITE_URL = 'https://SEU-USUARIO.github.io'
$env:BASE_PATH = '/SEU-REPOSITORIO'
npm run build
npm run preview
```

Não preencha essas variáveis com exemplos ao publicar. O workflow obtém os valores reais automaticamente. Caso sua branch principal tenha outro nome, ajuste `branches: [main]` no workflow.

## Manutenção

- `src/content/catalogo_bilingue.json`: fonte dos textos das seis edições e dos links comerciais. Copiada sem alteração do pacote aprovado.
- `src/content/interfaces_bilingues.json`: interface aprovada; mensagens auxiliares bilíngues ficam em `library.ts`.
- `src/styles/global.css`: componentes, três temas e regras responsivas.
- `src/components/Home.astro`: carrossel manual, teclado, gesto de toque e preservação de obra entre idiomas por parâmetro `book`.
- `public/assets/covers/`: seis capas oficiais em JPEG e versões otimizadas AVIF/WebP.
- `design/sources/`: cenários gerados sem texto para o projeto, preservados fora da pasta pública; descrição e prompts em `design/ASSETS.md`.
- `licenses/`: licenças SIL Open Font License das fontes locais. Não há requisições ao Google Fonts.

As páginas HTML existem mesmo sem JavaScript. Nesse caso, a home mostra os três destaques em sequência, com links reais para as páginas das obras e a loja. Com JavaScript, mostra um por vez. Não há rotação automática. A troca de idioma na home conserva a obra ativa; nas páginas individuais, abre a edição correspondente.

## Verificações

```powershell
npm run build
# Com o servidor local aberto em outro terminal:
npm run test:browser
```

O teste de navegador usa Edge ou Chrome instalados no Windows. Em outros ambientes, instale o Chromium do Playwright com `npx playwright install chromium`, ou indique o executável em `BROWSER_PATH`. Os relatórios JSON e capturas ficam em `reports/`. Testes automáticos de acessibilidade não substituem uma avaliação humana completa de WCAG.

Os cenários e as capas otimizadas já estão incluídos. `npm run assets` só é necessário se houver alteração das imagens originais de produção.

## Pendências editoriais e de publicação

Biografia e e-mail foram incorporados com autorização do autor. As amostras também foram autorizadas: dois recortes por romance em cada idioma e três ilustrações do Raposinho. Permanecem revisão final do inglês, conferência em dispositivos reais e publicação no repositório escolhido. Não há analytics, cookies próprios, formulário, backend ou venda dentro do site.

Nenhum deploy remoto foi executado na entrega local. O relatório detalhado está em `reports/RELATORIO_ENTREGA.md`.

## Biografia, contato e amostras autorizadas — V3

- `src/content/autor.json`: biografia adaptada a partir do texto fornecido pelo autor, em PT-BR/EN, e o e-mail público autorizado.
- `src/content/amostras_autorizadas.json`: somente os recortes selecionados das edições correspondentes e os dados das três ilustrações.
- `public/assets/samples/`: prévias das páginas 4, 9 e 13 do Raposinho, mais dois PDFs derivados de exatamente três páginas para impressão. As ilustrações são as mesmas nas duas edições, e as legendas são traduzidas.
- `src/content/amostras-manifesto.json`: lista restrita dos dois PDFs de amostra permitidos, tamanhos e SHA-256. O build rejeita qualquer PDF extra ou arquivo de amostra com integridade diferente.

Os PDFs integrais continuam privados e não foram copiados para este projeto. Os dois PDFs de amostra foram gerados a partir de imagens das três páginas autorizadas, sem importar objetos, anexos ou páginas restantes dos arquivos completos. Há exceções específicas no `.gitignore` somente para esses dois arquivos.

As amostras e imagens já estão prontas. O build do GitHub não precisa de Python, dos manuscritos nem dos scripts privados de seleção. Para conferir biografia, e-mail, leitura dos recortes, galeria e downloads no navegador, execute `node scripts/check-editorial.mjs` com a prévia local aberta.

Configuração baseada na [documentação oficial do Astro para GitHub Pages](https://docs.astro.build/en/guides/deploy/github/).

## Abrir com dois cliques no Windows

Com as dependências instaladas e o build gerado, abra ABRIR_SITE.cmd. Ele inicia a prévia local quando necessário e abre o navegador. O arquivo dist/index.html é a entrada de publicação e precisa ser servido por HTTP; não é uma página independente para file://.


## Revisão visual V2

As páginas individuais foram aproximadas das três referências aprovadas: cenários mais ricos, títulos expressivos, livro com lombada decorativa, navegação com ícones, botões iluminados, brasões e medalhões, cantos em SVG e papel com borda irregular. As ilustrações e o papel são camadas independentes; os textos e controles continuam reais e acessíveis. Os fontes e prompts da revisão estão em design/ASSETS_V2.md; os estilos adicionais ficam em src/styles/illustrated.css. Os arquivos V1 de imagem foram preservados para histórico. Para reconstruir os assets V2: node scripts/prepare-v2.mjs.

## Correções V2.1

O indicador no cabeçalho mostra o idioma atual, PT-BR ou EN. Ilustrações e painéis das páginas de livros acompanham a rolagem normal, sem aderência à tela. Sobre e Contato usam uma identidade institucional própria (theme-library), sem cenário de horror. As verificações específicas podem ser executadas com node scripts/check-corrections.mjs; o relatório está em reports/CORRECOES_V2_1.md.
