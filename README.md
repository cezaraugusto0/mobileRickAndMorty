# Rick and Morty Mobile

Aplicação móvel **híbrida** (Ionic + Angular + Capacitor) para consulta de personagens e episódios da série *Rick and Morty*, consumindo a [Rick and Morty API](https://rickandmortyapi.com/).

## Identificação do aluno

- **Nome completo:** CEZAR AUGUSTO GONDIM FERREIRA
- **Matrícula:** 01815891
- **Atividade:** Mobile – Atividade Extra (Segunda Chamada) – trabalho individual

## Descrição e objetivo

O app possui duas telas principais, acessadas por uma barra de abas inferior (padrão mobile):

**Personagens**
- Lista obtida em tempo real da API (nada é fixo ou simulado).
- Mostra imagem, nome, status (vivo/morto/desconhecido), espécie, gênero, origem e localização atual.
- Busca por nome e filtros por status e gênero (parâmetros `name`, `status` e `gender` da API).
- Rolagem infinita respeitando a paginação da API (`?page=N`) e *pull-to-refresh*.

**Episódios**
- Lista obtida em tempo real da API.
- Mostra nome, código (ex.: S01E01), data de exibição, temporada e número do episódio (extraídos do código).
- Busca por nome ou por código (ex.: `S02E05`, `S03`) e filtro por temporada (parâmetros `name` e `episode`).
- Rolagem infinita respeitando a paginação da API e *pull-to-refresh*.

**Estados de interface (nas duas telas):** carregamento (*skeleton*/spinner), nenhum resultado e falha de comunicação com botão "Tentar novamente".

> ⚠️ **O app precisa de conexão com a internet** para acessar a Rick and Morty API (`https://rickandmortyapi.com/api`). Não há backend próprio nem dados locais.

## Tecnologias e versões

| Item | Versão |
| --- | --- |
| Ionic Framework (`@ionic/angular`) | 8.x (testado com 8.8.21) |
| Angular | 19.x (testado com 19.2.25) |
| Angular CLI / `@angular/build` | 19.x |
| Capacitor (`@capacitor/core`, `cli`, `android`) | 7.x (testado com 7.6.11) |
| TypeScript | 5.7 |
| RxJS | 7.8 |
| Ionicons | 7.4 |
| Linguagens | TypeScript, HTML, CSS |

As versões exatas das dependências estão fixadas em `package-lock.json`.

## Sistemas operacionais compatíveis

Windows 10/11, macOS e Linux (para rodar no navegador e no Android). Compilar para iOS exigiria macOS + Xcode e **não** está incluído neste projeto (alvo móvel suportado: **Android**).

## Ferramentas necessárias

**Para executar no navegador (mínimo):**

1. [Git](https://git-scm.com/downloads)
2. [Node.js](https://nodejs.org/) **versão 20.19 ou superior** (recomendado: 22 LTS) – já inclui o `npm` (versão 10 ou superior)

Verifique com:

```bash
git --version
node -v
npm -v
```

**Para executar em emulador/dispositivo Android (adicional):**

3. [Android Studio](https://developer.android.com/studio) (versão Ladybug 2024.2 ou mais nova), com o **Android SDK Platform 35** instalado (SDK Manager).
4. **JDK 21** (já acompanha o Android Studio, em *Settings → Build Tools → Gradle → Gradle JDK*, escolha o "jbr-21"/"Embedded JDK").
5. Um emulador (AVD com Android 7.0/API 23 ou superior) criado no *Device Manager*, **ou** um celular Android com *Depuração USB* ativada.
6. Variável de ambiente `ANDROID_HOME` apontando para o Android SDK (o Android Studio mostra o caminho em *SDK Manager*), necessária apenas para os comandos via terminal (`npx cap run`, `gradlew`).

Não é necessário instalar Ionic CLI nem Angular CLI globalmente: tudo é executado via `npx`/`npm run`, usando as versões do projeto.

## 1. Obter o código e instalar as dependências

```bash
git clone https://github.com/cezaraugusto0/mobileRickAndMorty.git
cd mobileRickAndMorty
npm ci
```

(`npm ci` instala exatamente as versões do `package-lock.json`. Se preferir, use `npm install`.)

## 2. Executar no navegador

```bash
npm start
```

Abra **http://localhost:4200** no navegador. Para simular um celular, abra as Ferramentas do Desenvolvedor (F12) e ative o modo dispositivo (Ctrl+Shift+M).

## 3. Gerar o build web (opcional)

```bash
npm run build
```

Os arquivos são gerados na pasta `www/` (a mesma usada pelo Capacitor).

## 4. Executar no Android (emulador ou dispositivo físico)

A pasta `android/` (projeto nativo do Capacitor) já está incluída no repositório.

**Opção A – pelo Android Studio (recomendada):**

```bash
npm run build
npx cap sync android
npx cap open android
```

No Android Studio, aguarde o *Gradle Sync* terminar, escolha o emulador (ou o celular conectado) na barra superior e clique em **Run ▶**.

**Opção B – direto pelo terminal** (com emulador aberto ou celular conectado e `ANDROID_HOME` configurado):

```bash
npm run cap:run:android
```

Será pedido para escolher o dispositivo de destino.

## 5. Gerar o APK para instalação

```bash
npm run build
npx cap sync android
cd android
./gradlew assembleDebug        # Windows: gradlew.bat assembleDebug
```

O APK será gerado em `android/app/build/outputs/apk/debug/app-debug.apk`. Para instalar no celular conectado por USB:

```bash
adb install -r app/build/outputs/apk/debug/app-debug.apk
```

(Ou copie o arquivo para o celular e abra-o, permitindo a instalação de fontes desconhecidas.)

## Estrutura do projeto

```
mobileRickAndMorty/
├── README.md  LICENSE  .gitignore
├── package.json  package-lock.json  angular.json  capacitor.config.ts
├── android/                      # projeto nativo Android (Capacitor)
└── src/
    ├── main.ts  index.html  theme.css  global.css
    └── app/
        ├── app.component.ts  app.routes.ts
        ├── tabs/                 # navegação por abas (Personagens | Episódios)
        ├── services/rick-morty.service.ts   # acesso HTTP à API
        └── pages/
            ├── characters/       # tela de personagens
            └── episodes/         # tela de episódios
```

## API utilizada

- Site: https://rickandmortyapi.com/
- Documentação: https://rickandmortyapi.com/documentation
- Personagens: `GET https://rickandmortyapi.com/api/character` (filtros `name`, `status`, `gender`, `page`)
- Episódios: `GET https://rickandmortyapi.com/api/episode` (filtros `name`, `episode`, `page`)

A API é pública e gratuita; o app faz apenas requisições de leitura e respeita a paginação oferecida por ela.

## Solução de problemas

- **`node` ou `npm` não encontrado / versão antiga:** instale o Node.js 20.19+ (ou 22 LTS) e abra um novo terminal.
- **Porta 4200 ocupada:** `npx ng serve --port 4300`.
- **Erro de `JAVA_HOME`/JDK no Gradle:** use o JDK 21 (o *Embedded JDK* do Android Studio) e, no terminal, defina `JAVA_HOME` para ele.
- **`SDK location not found`:** defina `ANDROID_HOME` ou crie `android/local.properties` com `sdk.dir=CAMINHO_DO_ANDROID_SDK` (arquivo local, ignorado pelo Git).
- **App abre mas não carrega dados:** verifique a conexão com a internet do emulador/celular e se `https://rickandmortyapi.com/api/character` abre no navegador.

## Licença

Distribuído sob a licença **MIT** – veja o arquivo [LICENSE](LICENSE).
