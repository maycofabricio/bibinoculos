# Segurança e privacidade • Sprint 02

Escopo de desenvolvimento do Bibinóculos da Raquel. Este inventário orienta a revisão da LGPD. A aprovação jurídica, o uso em lojas e a liberação para coleta pública ficam pendentes.

## Fluxos de dados

| Dados e finalidade | Destino e prazo | Exclusão |
| --- | --- | --- |
| Nível, progresso, bônus, poderes e última vitória para retomar a aventura | Armazenamento local por dificuldade até reinício ou limpeza. Na falta de armazenamento, memória da aba | Recomeçar substitui o progresso do nível. A limpeza de dados do site apaga todos os níveis |
| Lentes, toques por identificador, poderes e saldo de cada fase para validar a vitória | Histórico local das fases vencidas até registro, reinício ou limpeza. No servidor de ensaio, o corpo existe só durante a requisição | Registro bem-sucedido limpa as etapas. Recomeçar descarta a aventura |
| Ranking opcional do Pages DEV com apelido pré-definido, UUID, nível, saldo e expiração | Somente navegador. Entradas expiram em 24 horas e são removidas na próxima leitura ou gravação do nível. Tempos das tentativas ficam em janela de um minuto, com limpeza na próxima tentativa | Limpar dados do site. Na abertura do DEV a lista antiga de apelidos livres é descartada |
| Servidor local e CI com apelido, UUID único, nível, saldo e identificador numérico | SQLite novo por processo. Cópia SQLite temporária em diretório privado, sem IP persistido ou logs de corpo. Contadores de requisições em memória | Encerramento normal remove banco e cópia. Nada é replicado para produção |
| Diagnóstico DEV | Até 100 trios numéricos de horário, categoria e duração em armazenamento local. API mantém sua própria janela em memória | Janela de 24 h. Eventos vencidos saem do armazenamento na gravação seguinte após a filtragem ou ao limpar o site |
| Ranking da versão anterior em produção | D1 do serviço externo. O esquema contém apelido livre, UUID, ID, saldo por componentes e nível. Não há prazo automático comprovado | Pendente definir responsável, prazo e canal de solicitações. Excluir por identificador após validar o pedido, verificar remoção e política de backups. Limpar navegador não apaga D1 |
| Metadados técnicos de acesso como IP | Infraestrutura GitHub Pages e, em produção, provedor da API. Prazos e eventuais transferências a confirmar com os provedores | Responsável pelo produto deve validar contratos e fluxo de atendimento |

O armazenamento do navegador é compartilhado pela origem GitHub Pages. Prefixos evitam colisões acidentais, mas não são controle de acesso. Limpar os dados da origem pode apagar progresso de outros ambientes. Nenhum segredo deve estar no cliente.

## Proteções e limites

- DEV estático usa simulação local. O código do jogo não chama o Worker público. A API real de ensaio escuta apenas em 127.0.0.1 e valida origem, host, tipo e tamanho de corpo. Só serve arquivos de jogo permitidos. Não recebe credenciais D1.
- O job de qualidade tem leitura do repositório, sem credencial persistente. Apenas a publicação por push ou execução manual tem escrita no Pages e identidade temporária. A revisão cobre o workflow e as ligações do código. Permissões individuais no provedor de produção não foram certificadas.
- Para todo o processo local, são 6 escritas e 60 leituras por minuto. Excesso gera HTTP 429. A lista fechada impede apelidos livres. Não há filtro por endereço IP. O limite local no Pages pode ser redefinido pelo usuário.
- A API reconta rodadas, interseções, erros, saldo máximo e poderes disponíveis nas etapas vencidas. Inserção única por UUID e resposta 409 para repetição. Não há prova de autoria, de tempo real ou do sorteio original. Um histórico coerente fabricado ou reenviado com outro UUID ainda é possível. Antes de integrar ao serviço público, emitir desafios no servidor, verificar a ordem e o tempo independentemente, incluir tentativas perdidas e consumir cada sessão atomicamente.
- A API de ensaio não substitui o Worker de produção. O arquivo worker.js representa a integração antiga. A política de produção requer revisão de acessos, isolamento por origem, limites distribuídos e credenciais distintas com menor privilégio.

## Revisão de público infantil

Tratar o jogo como potencialmente infantil. Priorizar o melhor interesse, experiência completa sem cadastro e ranking opcional. Evitar nome real, contato, data de nascimento, geolocalização, publicidade comportamental e identificadores de publicidade. Apelidos e UUID não asseguram anonimato. O DEV oferece apenas combinações pré-aprovadas e removeu um elogio inadequado.

Antes da liberação, o responsável e a assessoria jurídica devem registrar público e faixa etária, controlador e contato, finalidade e base legal por fluxo, necessidade de consentimento parental e método de verificação quando aplicável, prazos, transferências, direitos de acesso e exclusão e aviso em linguagem infantil. Validar especialmente o art. 14 da LGPD e o Enunciado CD/ANPD nº 1/2023. Não há parecer jurídico anexado.

## Auditoria de ativos

| Grupo | Evidência e decisão |
| --- | --- |
| Figuras embutidas nos seis arquivos figuras | 291 imagens PNG no total, incluindo recursos de interface. Scripts de obtenção consultados usam Microsoft Fluent UI Emoji 3D. Manter o aviso MIT de Microsoft Corporation em LICENSE e nos créditos de distribuição. Confirmar rastreabilidade por ativo e eventuais desenhos locais antes das lojas |
| Fonte font.ttf | Metadados Fredoka Bold. OFL.txt contém SIL OFL 1.1 e atribuição Fredoka Project Authors. Distribuir o aviso junto com a fonte |
| Raquel, animações, cenário, ícones e presentes | SVG, WebP e desenhos em código. Há scripts locais de composição e animação. Falta comprovação da titularidade das artes-base e autorização de uso comercial |
| Áudio | Faixas ativas mapa, bibi e vitoria, além de efeitos sintetizados. Há scripts de síntese no histórico de trabalho. Arquivar origem e direitos dos arquivos finais. capa e rasqueado estão no repositório e fora da trilha ativa. Excluir faixas não usadas do pacote comercial |
| Nome, personagem e locais | Sem prova de registro ou autorização de marca. Verificar disponibilidade no INPI, uso de nomes de terceiros e referências locais com o titular antes da divulgação comercial |

As licenças da fonte e das figuras não concedem licença geral do jogo. Esta triagem não substitui a autorização dos titulares.
