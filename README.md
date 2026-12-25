# Bibinóculos da Raquel!

[Jogar no GitHub Pages](https://maycofabricio.github.io/bibinoculos/)

Ajude a Raquel a encontrar a figura em comum nas duas lentes. O jogo tem cinco fases, poderes, insígnias dos sentidos e um ranking por dificuldade. Funciona com mouse e toque.

## Sprint 01 • Fundação

[Quadro da release](https://github.com/users/maycofabricio/projects/1) · [Sprint 01](https://github.com/maycofabricio/bibinoculos/milestone/1)

### Como executar

Use Python 3 e Node.js 22 ou 24. Na raiz do repositório, rode `python3 -m http.server 8080 --bind 127.0.0.1` e abra http://127.0.0.1:8080. Não há pacotes para instalar. A cópia local sem transformação usa a API pública. Evite registrar pontuações de teste por ela.

### Como validar

```sh
node --check game.js
node --check lentes.js
node --test lentes.test.cjs
```

O teste verifica os recursos carregados pelo HTML, as 55 figuras de cada fase e 5.500 rodadas reproduzíveis. Cada lente tem oito itens. Apenas a resposta aparece em ambas e muda de posição em cada lente na próxima rodada.

### Arquitetura

- `lentes.js` contém a lógica de sorteio independente da interface. A geração recebe a partida e uma função aleatória opcional, devolve duas listas e atualiza as últimas posições.
- `game.js` controla telas, relógio, áudio, progresso e ranking. `game.css` define a apresentação.
- `groups.js` define cinco fases e um grupo auxiliar. Os arquivos `figuras-*.js` fornecem os PNGs.
- Decisão inicial para a versão 1.0.0 — extrair regras testáveis antes de migrar para TypeScript e Vite. Manter os scripts atuais enquanto a esteira de publicação transforma o código por ambiente. Próximos passos incluem separar persistência e áudio e substituir a transformação textual por configuração explícita.

### Entrega e recuperação

| Branch | Destino | Ranking |
| --- | --- | --- |
| [dev](https://maycofabricio.github.io/bibinoculos/dev/) | Desenvolvimento | Local por navegador |
| [hml](https://maycofabricio.github.io/bibinoculos/hml/) | Homologação | Local por navegador |
| [main](https://maycofabricio.github.io/bibinoculos/) | Produção | Compartilhado |

O GitHub Pages recebe um artefato único montado por `.github/workflows/ambientes.yml` a partir das três branches. Cada caminho tem seu próprio `version.txt` com o SHA publicado. DEV e HML são públicos e separam o progresso por prefixo de armazenamento. Não colocar segredos ou dados pessoais nos arquivos.

Faça PR para dev e verifique os testes, o SHA no site e uma partida. Após aprovação, promova por PR de dev para hml e depois de hml para main. Para reverter, abra um PR com `git revert SHA` na branch afetada. Em merges, confirme qual é o pai correto antes de usar a opção `-m`. Confirme a nova versão e valide capa, mapa e primeira fase. Não reescreva o histórico compartilhado.

## Ranking

O jogo publicado consulta a API em https://bibinoculos.sablepeach512.chatgpt.site/api/ranking. O GitHub Pages serve a interface. O ranking usa um Cloudflare Worker com banco D1. O arquivo `worker.js` e as migrações SQL documentam o servidor e não contêm dados de jogadores. Para hospedar outra instância, crie um banco D1, aplique os arquivos SQL em ordem, associe o banco ao Worker como DB e ajuste o endereço da API e a origem autorizada. A API valida os limites de tempo, mas depende do saldo informado pelo navegador.

## Créditos

Ícones Microsoft Fluent Emoji sob licença MIT (LICENSE). Fonte Fredoka sob SIL Open Font License (OFL.txt).
