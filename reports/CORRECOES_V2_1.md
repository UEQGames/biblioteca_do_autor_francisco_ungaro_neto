# Correções V2.1

## 1. Indicador de idioma

O seletor exibe o idioma atual: PT-BR nas páginas em português e EN nas páginas em inglês. O link continua alternando para o outro idioma, mantendo a obra atual. O texto acessível e a dica de mouse explicam a ação de troca. O idioma declarado do link corresponde ao texto visível, e `hreflang` informa o destino.

## 2. Estabilidade durante a rolagem

Retirado `position: sticky` de `.story-art` e `.expect-panel`. Ilustrações e painéis agora pertencem ao fluxo normal da página em todas as seis edições. Os testes comparam sua posição no documento antes e depois de uma rolagem de 700 px, em larguras de 390, 1440 e 1920 px, incluindo também a faixa temática e a categoria do livro. Não há parallax nem reposicionamento independente desses elementos.

## 3. Sobre o Autor e Contato

As quatro rotas institucionais (PT-BR/EN) passam a usar `theme-library`, com estantes decorativas em SVG, cores azul escuro e dourado e superfície de leitura neutra. Não usam o cenário de Raiz da Carne. Favicon, cor do navegador e imagem de compartilhamento acompanham a identidade institucional. O texto factual e as pendências de biografia e contato continuam preservados.

## Evidências

- `npm run build`: 16 páginas e 492 referências locais verificadas, sem PDFs.
- `npm run test:browser`: navegação, teclado, toque, responsividade, fallback sem JavaScript e análise automática de acessibilidade.
- `node scripts/check-corrections.mjs`: verificações específicas dos três itens, registradas em `reports/correcoes.json`.
- Capturas das páginas institucionais em `reports/screenshots/institucional-*.png`.

O projeto continua estático para GitHub Pages; nenhum deploy remoto foi realizado.
