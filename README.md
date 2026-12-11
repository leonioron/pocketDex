# DexPocket

Aplicativo Pokédex **mobile-first** e **offline-first** desenvolvido com **React, TypeScript, Vite, Tailwind CSS e Capacitor**, com suporte completo à Web e empacotamento em **APK Android instalável**.

## Funcionalidades

- **Pokédex Nacional (Híbrida: Base Offline + PokéAPI com Cache)**:
  - Funciona imediatamente offline com catálogo local curado (Pokémon clássicos, golpes, tipos e cadeias evolutivas).
  - Ao estar online, indexa todos os **1.025 Pokémon** e salva automaticamente no **IndexedDB** fichas detalhadas, golpes, cadeias evolutivas e sprites históricos.
- **Galeria de Sprites por Geração de Jogos**:
  - Visualização dedicada de sprites da **Gen I (Red/Blue, Yellow)** até **Gen VIII/Showdown 3D e Artwork Oficial**, com alternância **Normal / Shiny** e renderização nítida (`image-rendering: pixelated`) para pixel art clássica.
- **Evoluções, Localização no Mapa & Golpes**:
  - Cadeia evolutiva interativa (incluindo ramificações como Eevee) com gatilhos (nível, pedra, amizade, troca).
  - Aba **Mapa** dentro da ficha de cada Pokémon mostrando onde localizá-lo por jogo, área do mapa, método de encontro, faixa de nível e taxa de aparição.
  - Lista de golpes por Pokémon (filtrável por Nível, TM/HM, Ovo e Tutor) + aba **Golpes** dedicada com busca local e sob demanda.
- **Jogos Principais da Série**:
  - Catálogo completo das gerações principais (de Red & Blue até Scarlet & Violet), com filtros por geração e plataforma, resumo, destaques mecânicos e atalhos para iniciais e lendários de capa.
- **3 Temas Visuais**:
  - **Escuro** (`#090D14`, padrão de alto contraste), **Claro** e **Vermelho Pokédex Clássico**.
- **Portabilidade Offline (JSON & CSV)**:
  - Exportar e importar `.json` (com opção de **Mesclar** ou **Substituir tudo**), exportar relatório `.csv` e fallback **Copiar/Colar JSON em texto** para WebViews restritos.
  - No Android nativo via Capacitor, utiliza `@capacitor/filesystem` e `@capacitor/share`.

## Como rodar localmente

```bash
npm install --legacy-peer-deps
npm run dev
```

O servidor iniciará em `http://localhost:3000`.

### Scripts úteis

- `npm run dev` — executa o app em desenvolvimento (porta 3000)
- `npm run build` — gera o build de produção em `dist/`
- `npm run lint` — verifica tipagem TypeScript (`tsc --noEmit`)
- `npm run android:sync` — compila a Web e sincroniza o projeto Android (`vite build && npx cap sync android`)
- `npm run android:open` — abre o projeto nativo `android/` no Android Studio

## Gerar APK Android

Consulte o guia completo em [`BUILD_APK.md`](./BUILD_APK.md) para gerar e baixar o `app-debug.apk` automaticamente pelo GitHub Actions ou localmente via Android Studio.
