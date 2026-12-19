# Bibinóculos da Raquel!

[Jogar no GitHub Pages](https://maycofabricio.github.io/bibinoculos/)

Ajude a Raquel a encontrar a figura em comum nas duas lentes. O jogo tem cinco fases, poderes, insígnias dos sentidos e um ranking por dificuldade. Funciona com mouse e toque.

## Como executar

Abra a pasta do projeto no terminal e execute `python3 -m http.server 8080`. Acesse http://localhost:8080 para testar as fases. O progresso é salvo no navegador e é independente para cada endereço.

A publicação do GitHub Pages usa a raiz da branch `main`. O código da interface está em `game.js` e `game.css`. As coleções de cada fase ficam em `groups.js`. Os arquivos `figuras-*.js` contêm as ilustrações em PNG codificadas em Base64.

## Ranking

O jogo publicado consulta a API em https://bibinoculos.sablepeach512.chatgpt.site/api/ranking. O GitHub Pages serve a interface. O ranking usa um Cloudflare Worker com banco D1. O arquivo `worker.js` e as migrações SQL documentam o servidor e não contêm dados de jogadores. Para hospedar outra instância, crie um banco D1, aplique os arquivos SQL em ordem, associe o banco ao Worker como DB e ajuste o endereço da API e a origem autorizada. A API valida os limites de tempo, mas depende do saldo informado pelo navegador.

## Créditos

Ícones Microsoft Fluent Emoji sob licença MIT (LICENSE). Fonte Fredoka sob SIL Open Font License (OFL.txt).
