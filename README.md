# DexPocket `v1.0.0`

Aplicativo Pokédex **mobile-first** e **offline-first** desenvolvido com **React, TypeScript, Vite, Tailwind CSS e Capacitor 7**, com suporte completo à Web/PWA e empacotamento nativo em **APK Android**.

---

## O que há na versão 1.0.0

### Pokédex Nacional (Híbrida: Offline + PokéAPI com Cache)
- **Grade minimalista**: cards coloridos exibindo apenas o **sprite** (Pixel Art ou Artwork Oficial) e o **número** do Pokémon, com carregamento sob demanda em **scroll infinito** (50 por lote) e animação de carregamento.
- **Busca e filtros avançados**: pesquise por nome ou número (`#`) e filtre por **Geração (I–IX)** e **Tipo elemental**.
- **Modo offline imediato**: catálogo base integrado para acesso instantâneo e cache automático no **IndexedDB** de todos os **1.025 Pokémon**, fichas detalhadas, golpes, cadeias evolutivas, sprites e mapas de captura.

### Ficha Completa do Pokémon (5 abas)
- **Status**: altura, peso, habilidades, barras de atributos base (BST) e perfil defensivo de fraquezas, resistências e imunidades.
- **Sprites por Geração**: galeria histórica da **Gen I (Red/Blue, Yellow)** até **Gen VIII / Showdown 3D e Artwork Oficial**, com alternância **Normal / Shiny** e renderização nítida (`pixelated`).
- **Mapa de Localização**: onde encontrar cada Pokémon por versão de jogo, incluindo área do mapa, método de encontro, faixa de nível e taxa de aparição (com filtro por jogo e scroll infinito).
- **Evolução**: cadeia evolutiva interativa (incluindo ramificações como Eevee) exibindo os gatilhos de evolução (nível, pedra, amizade, troca).
- **Golpes**: lista de movimentos filtrável por método (**Nível, TM/HM, Ovo e Tutor**) com scroll infinito e acesso direto à ficha de cada golpe.

### Jogos Principais da Série
- Catálogo dedicado com os **21 títulos principais** (de *Pokémon Red & Blue* até *Scarlet & Violet*), exibindo as **capas oficiais** armazenadas localmente e visualização em tela cheia (lightbox).
- Filtros por **geração** e **plataforma** (Game Boy, GBC, GBA, DS, 3DS e Switch), resumo histórico, destaques mecânicos e atalhos interativos para iniciais e lendários de capa.

### Catálogo de Golpes
- Aba dedicada para consultar golpes por nome, **tipo elemental** e **categoria** (Físico, Especial ou Status), com busca sob demanda na PokéAPI, cache offline e lista de Pokémon que aprendem cada movimento.

### Identidade Visual Tátil 3DS & 3 Temas
- Interface inspirada nos consoles portáteis da linha 3DS: fundo pontilhado, cartões perolados com relevo suave, botões glossy/almofada com afundamento ao toque, divisores pontilhados e tipografia **M PLUS Rounded 1c** + **JetBrains Mono** (`tabular-nums`).
- **3 temas completos** em Ajustes:
  - **Pokédex 3DS** *(padrão)* — vermelho retrô pontilhado (`#C43741` / `#B02430`) com cartões marfim perolados e destaque laranja glossy.
  - **Creme 3DS** — creme pastel (`#EFE7A3`) com superfícies peroladas claras.
  - **Escuro 3DS** — grafite oliva quente (`#1C1B17`) com alto contraste.
- Novo **ícone do aplicativo** alinhado à identidade Pokédex 3DS (cabeçalho, PWA, launcher adaptativo e telas de abertura do Android).

### Experiência Mobile, PWA e Android 15/16+ Edge-to-Edge
- Navegação inferior fixa com **4 abas principais** (**Pokédex**, **Jogos**, **Golpes** e **Ajustes**) no celular e navegação superior no desktop.
- **Área segura nativa (edge-to-edge)**: configuração nativa no `MainActivity.java` via `WindowInsetsCompat` (barras do sistema, recorte de câmera e teclado IME) combinada com `env(safe-area-inset-*)` no CSS para Web/PWA sem espaçamento duplicado.
- **Backup Offline (JSON) & Gerenciador de Cache**: exportação e importação em `.json` (via compartilhamento nativo no Android com `@capacitor/filesystem` e `@capacitor/share`, ou download direto na Web), fallback **Copiar/Colar em texto** e limpeza do cache IndexedDB.

---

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
