# Publicar com GitHub Desktop e Actions

Repositório: https://github.com/UEQGames/biblioteca_do_autor_francisco_ungaro_neto

O repositório remoto estava vazio na conferência inicial. Esta pasta `site` é o repositório local de produção e está ligada ao remoto como `origin`, na branch `main`. O pacote completo de planejamento e os seis livros integrais ficam fora desta pasta.

## 1. Adicionar ao GitHub Desktop

No GitHub Desktop, use **File → Add local repository → Choose** e selecione a pasta `site` deste projeto. Não selecione a pasta principal que contém o pacote editorial privado.

Os arquivos do site aparecerão em Changes. `node_modules`, cache, `dist`, capturas de testes, arquivos de ambiente e ZIPs estão ignorados. Os únicos PDFs permitidos são as duas amostras de três páginas para colorir, já verificadas por hash.

## 2. Commit e push

Use o resumo **Publicar Biblioteca do Autor — versão inicial** e clique em **Commit to main**. Em seguida, clique em **Push origin** ou **Publish branch**, conforme o rótulo mostrado no Desktop.

O destino já é o repositório existente informado acima; não é necessário criar outro repositório nem enviar o ZIP pelo GitHub.

## 3. Configurar Pages uma vez

Depois do primeiro push, acesse:

https://github.com/UEQGames/biblioteca_do_autor_francisco_ungaro_neto/settings/pages

Em **Build and deployment → Source**, escolha **GitHub Actions**. O workflow usa a branch `main`, gera e verifica o site e publica somente o conteúdo de `dist`.

Se a primeira execução acontecer antes de ativar Pages e falhar em “Configurar Pages”, finalize essa configuração e use **Actions → Publicar Biblioteca no GitHub Pages → Run workflow → main → Run workflow**.

## 4. Endereço e rotina

O endereço esperado, enquanto não houver domínio personalizado, é:

https://ueqgames.github.io/biblioteca_do_autor_francisco_ungaro_neto/

Esse endereço só estará ativo após uma execução bem-sucedida do deploy. A origem e a subpasta são obtidas automaticamente de `actions/configure-pages`, sem precisar editar caminhos de imagens ou links.

Para futuras alterações: edite o site, confira com `npm run dev`, faça commit no GitHub Desktop e use **Push origin**. Cada push em `main` inicia o workflow. Aguarde o job **deploy** ficar verde antes de conferir o site público.

Referências oficiais: [fonte de publicação do Pages](https://docs.github.com/en/pages/getting-started-with-github-pages/configuring-a-publishing-source-for-your-github-pages-site), [workflows personalizados](https://docs.github.com/en/pages/getting-started-with-github-pages/using-custom-workflows-with-github-pages).
