# Bibinóculos da Raquel!

[Jogar no GitHub Pages](https://maycofabricio.github.io/bibinoculos/)

[Sprint 03 • Aplicativos, testes e guia visual](MOBILE.md)

Ajude a Raquel a encontrar a figura em comum nas duas lentes. O jogo tem cinco fases, poderes, insígnias dos sentidos e um ranking por dificuldade. Funciona com mouse e toque.

## Sprint 02 • Segurança e privacidade

[Épico 04](https://github.com/maycofabricio/bibinoculos/issues/4) · [Inventário e decisões pendentes](PRIVACIDADE.md)

Para testar a API com Node 24, execute `node servidor-dev.cjs` e abra http://127.0.0.1:8182/. Cada inicialização cria um SQLite vazio em memória. Para o modo estático use a porta 8080. Em ambos, escolha um apelido sugerido após a quinta fase. Vitórias anteriores sem o histórico necessário continuam acessíveis, mas exigem nova aventura para entrar no ranking de testes.

Execute `node --test lentes.test.cjs servicos.test.cjs seguranca.test.cjs`. Para as jornadas com o servidor ativo, use `GAME_URL=http://127.0.0.1:8182/ CHROME_BIN=/usr/bin/chromium node --test jornadas.test.cjs` com Playwright instalado. Reinicie o servidor entre suítes para isolar dados e limites.

Não promova este cliente de ensaio diretamente para produção. O serviço público ainda precisa de integração e validação próprias.

## Sprint 01 • Fundação

[Quadro da release](https://github.com/users/maycofabricio/projects/1) · [Sprint 01](https://github.com/maycofabricio/bibinoculos/milestone/1)

### Como executar

Use Python 3 e Node.js 22 ou 24. Na raiz do repositório, rode `python3 -m http.server 8080 --bind 127.0.0.1` e abra http://127.0.0.1:8080. Não há pacotes para instalar. A cópia local usa apenas o simulador do navegador nessa porta.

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

A versão de produção anterior à Sprint 02 consulta a API em https://bibinoculos.sablepeach512.chatgpt.site/api/ranking. O GitHub Pages serve a interface. O ranking usa um Cloudflare Worker com banco D1. O arquivo `worker.js` e as migrações SQL documentam o servidor e não contêm dados de jogadores. Para hospedar outra instância, crie um banco D1, aplique os arquivos SQL em ordem, associe o banco ao Worker como DB e ajuste o endereço da API e a origem autorizada. A API valida os limites de tempo, mas depende do saldo informado pelo navegador.

## Créditos

Ícones Microsoft Fluent Emoji sob licença MIT (LICENSE). Fonte Fredoka sob SIL Open Font License (OFL.txt).

### Serviços e testes de jornada

O módulo `progresso.js` recebe o prefixo definido na inicialização de `game.js` e um provedor opcional de armazenamento. As operações `current`, `load` e `save` preservam as chaves v1 por dificuldade. Se o navegador bloquear o armazenamento, o jogo mantém a sessão em memória até fechar ou recarregar a página. O módulo `audio.js` recebe o estado de som, tela e navegador e controla as faixas e efeitos existentes.

Para validar os serviços, execute `node --test servicos.test.cjs`. Para testar jornadas em uma cópia local com o servidor acima em execução, use Node 22 e Chrome instalado. Ajuste CHROME_BIN para o executável do seu sistema.

```sh
npm install --prefix ../bibi-tools --no-save --ignore-scripts playwright@1.56.1
NODE_PATH="$PWD/../bibi-tools/node_modules" CHROME_BIN=/usr/bin/google-chrome GAME_URL=http://127.0.0.1:8080/ node --test jornadas.test.cjs
```

As jornadas usam um perfil descartável, bloqueiam o ranking HTTPS externo e exercitam o ranking de ensaio e simulam o relógio. São seis combinações de dificuldade e orientação. O teste toca os controles e dispara cliques nos itens identificados pelas lentes. A validação física de toque e desempenho segue necessária.

### Ensaio de recuperação

Crie uma branch temporária a partir da versão boa. Faça uma alteração de teste, confirme que a validação acusa o defeito e execute `git revert --no-edit HEAD` nessa branch. Compare a árvore restaurada com a original, rode os testes e descarte o ambiente temporário. Em um incidente real, publique a reversão por PR, confira `version.txt` e reteste a jornada. Mantenha segredos fora do artefato do Pages. Credenciais de publicação são temporárias e restritas ao job pages.

## Sprint 04 no DEV

- [Painel do ranking local](https://maycofabricio.github.io/bibinoculos/dev/painel.html) e [procedimento de recuperação](OPERACAO.md)
- [Ajuda e privacidade](https://maycofabricio.github.io/bibinoculos/dev/suporte.html)
- [Texto, imagens e vídeo para revisão](https://maycofabricio.github.io/bibinoculos/dev/lojas.html)

O laboratório SQLite guarda uma cópia temporária após gravações confirmadas. Os materiais das lojas e o painel ficam fora do pacote móvel.
