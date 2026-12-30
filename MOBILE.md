# Sprint 03 • Bibinóculos DEV

Os projetos de teste usam Capacitor 8 e o identificador io.github.maycofabricio.bibinoculos.dev. Os diretórios nativos são gerados a partir das versões fixadas em package-lock.json e do script mobile.cjs. Edite o gerador para mudanças que precisem sobreviver à próxima geração.

## Reprodução

Use Node 22 ou 24. Execute `npm ci`, depois `npm test`. Gere ambos com `npm run mobile -- android ios` ou indique somente a plataforma desejada. O script cria www com uma lista explícita de recursos e compara cada arquivo com sua cópia nativa. Não há servidor remoto configurado. O ranking é local e expira em 24 horas. No navegador DEV o site ainda depende de conexão para o primeiro carregamento.

- Android com JDK 21 e SDK 36. Na pasta android execute `bash gradlew assembleDebug`. O APK de depuração fica em app/build/outputs/apk/debug/. A assinatura gerada no executor é temporária. Builds de execuções diferentes podem não aceitar atualização sobre a instalação anterior. Não desinstale a única cópia que contém progresso importante.
- iOS com Xcode 26 e Swift Package Manager. Abra ios/App/App.xcodeproj e use o esquema App. O pacote de simulador da esteira não instala em iPhone físico.
- Para validar o pacote sem rede, com Playwright instalado, use `CHROME_BIN=/usr/bin/chromium node --test mobile.test.cjs`. O teste usa arquivos de www, simula quatro telas, troca a orientação, interrompe a partida, vence as cinco fases e recarrega o progresso. Não substitui testes em dispositivos físicos.

## Dados e assinaturas

No app, Preferences mantém as chaves de progresso v1, configurações e último nível. A cópia local serve de fallback. A sincronização é no mesmo aparelho. Não há conta, nuvem nem envio de progresso a outro dispositivo. A fase em andamento pausa durante interrupções. Se o processo for encerrado, a retomada usa a última fase concluída e os poderes já gastos. A desinstalação pode apagar tudo. O manifesto iOS declara o uso de UserDefaults. A cópia automática de dados Android fica desativada.

A esteira de teste não recebe credenciais de distribuição. Antes de liberar atualizações instaláveis, configurar identidade Android de teste estável e perfis Apple no ambiente protegido. Manter os arquivos de assinatura fora do repositório e restringir os segredos a jobs aprovados. Não usar o identificador DEV nas lojas.

## Guia visual

Use Fredoka em títulos e controles, tinta roxa #372257 sobre creme #fffdf6, céu #9fe3fd e amarelo #ffdd42 nas ações principais. Mantenha as proporções de Raquel. O ícone e a tela de abertura vêm de bibi.svg. No retrato, preserve o cenário neutro e as lentes empilhadas. Na paisagem, alinhe as lentes com o rosto. A preferência de movimento reduzido congela as lentes inclusive no difícil e usa a ilustração estática. O botão de som abre os controles de música, efeitos e movimento.

## Aceite em aparelho

Em cada plataforma, registrar modelo, sistema e versão. Instalar a primeira versão, ativar modo avião, iniciar do zero, girar a tela, bloquear e desbloquear, interromper durante acerto e retomar. Conferir tempo e vidas, concluir duas fases e instalar atualização com o mesmo identificador e assinatura, sem apagar o aplicativo. Verificar bônus e poderes e concluir até a vitória. Repetir com movimento reduzido e validar som e toques nas bordas. Registrar qualquer corte ou perda de progresso nos épicos #6 e #7.
