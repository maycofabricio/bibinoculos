# Operação e lançamento • DEV

## Diagnóstico

Em painel.html, use **Testar ranking** para consultar o nível médio. Use **Atualizar** após jogar em outra aba. O Pages só mede o dispositivo atual e pode perder eventos simultâneos de outras abas. No servidor de laboratório na porta 8182, o painel consulta a API local. Sem exportação, plantão externo ou acesso ao D1.

| Indicador | Referência de teste | Resposta |
|---|---|---|
| Disponibilidade por consulta | Pelo menos 99% nas últimas 100 amostras de até 24 h. Falha inclui 5xx, erro de rede e tempo esgotado no cliente. 4xx é resposta do serviço | Alerta imediato de queda no servidor e estado da última consulta no painel. Repetir leitura e testar partida |
| Latência | p95 até 500 ms, duração no servidor ou no navegador conforme a fonte. Cliente interrompe após 4 s | Conferir carga, janela e conexão |
| Falha do cliente | Zero erros globais ou promessas rejeitadas | Reproduzir a sequência com dados sintéticos. Registrar versão e aparelho sem mensagens brutas |
| Consumo | API de teste aceita 60 leituras e 6 gravações por minuto por processo. Resposta 429 aciona aviso. CI avisa aos 20 MiB de recursos web e bloqueia aos 25 MiB | Esperar 60 s ou reduzir os recursos. Revisar custo antes de habilitar serviço pago |

Os limites de volume reduzem risco de custo. Não há consulta de fatura nem teto monetário configurado. Antes de conectar à produção, definir orçamento com o titular, configurar alertas de gasto e destino externo e ensaiar recuperação com dados anonimizados.

## Procedimento de incidente

1. Manutenção registra horário, versão e categoria. Preserva o processo local, evita reenvios e mantém as partidas abertas. QA confirma que um acerto continua possível.
2. A cada gravação, o laboratório prepara uma cópia SQLite com VACUUM INTO e a renomeia antes da confirmação. Manutenção usa start(0,{restore:servidor.snapshot}) em outra instância. A cópia é lida após verificação de integridade. Não publicar o arquivo. Recusar uma cópia corrompida.
3. QA compara quantidade, ordem, saldo e resposta a reenvio. Manutenção registra o tempo até a primeira leitura íntegra (RTO observado) e quantas gravações confirmadas se perderam (RPO observado). Se houver perda, interromper promoção e investigar. Encerrar as instâncias após verificar.
4. A cópia é substituída por gravação e removida no encerramento normal. Uma interrupção abrupta pode deixar resíduos no diretório temporário. O responsável pelo laboratório deve remover apenas o diretório privado da instância após a análise. Não há redundância contra perda da máquina.

Com Node 24, Playwright e porta 8182 livre, execute `CHROME_BIN=/usr/bin/chromium node --test sre.test.cjs`. O teste injeta 503 em memória, verifica alerta e jogabilidade, restaura em outra porta e exige zero perdas. O resumo da ação registra cada medição. O painel exibe o ensaio de referência em ensaio.json, renovável com SRE_REPORT=ensaio.json. Um registro sintético não representa carga real.

## Preparação das lojas

O responsável informou que as contas Apple Developer e Google Play Console ainda não existem. Antes dos cadastros, definir titular, contato privado, política definitiva e orçamento. Não incluir documentos ou chaves em issues. A página de suporte aceita somente relatos técnicos públicos por adultos.

Pré-avaliação para os questionários de conteúdo da Apple e IARC do Google Play
- Jogo de observação em família, com leitura de instruções, tempo limitado e perda de corações. Avaliar a faixa inicial de 6 a 8 anos com responsáveis. Sem classificação oficial atribuída.
- Na versão DEV não foram identificados violência gráfica, apostas, compras, publicidade, chat ou apelido livre. Revisar as figuras, termos e links externos antes da submissão. Avaliar barreira parental para saída do app e as declarações de dados se o ranking mudar.
- Após abrir contas, confirmar público e classificação pelos formulários oficiais, ajustar dimensões das capturas por aparelho, validar no TestFlight e nos testes fechados, obter aceite de HML e autorização de publicação. Não há tag de lançamento nesta sprint.
