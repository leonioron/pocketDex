# Como Gerar e Baixar o APK do DexPocket

Este projeto já está configurado com **Capacitor**, pasta nativa `android/`, ícone personalizado do **DexPocket**, espelho do Google Maven Central no Gradle (para evitar erros `HTTP 429`) e pipeline pronto no **GitHub Actions**.

---

## Opção 1 — Gerar e Baixar pelo GitHub Actions (Recomendado, sem Android Studio)

1. Suba este repositório para o **GitHub** (branch `main` ou `master`).
2. Abra a aba **Actions** no seu repositório.
3. O workflow **Build Android APK** (`.github/workflows/build-apk.yml`) é executado automaticamente a cada `push` em `main`/`master`, ou você pode dispará-lo manualmente clicando em **Run workflow**.
4. Aguarde a conclusão da execução (normalmente 3 a 5 minutos).
5. Dentro da execução concluída, role até a seção **Artifacts** e clique em **`dexpocket-debug-apk`** para baixar o arquivo compactado contendo `app-debug.apk`.
6. Transfira o `app-debug.apk` para o seu celular Android, habilite *Instalar apps desconhecidos* quando solicitado e instale normalmente.

### O que o workflow executa automaticamente
- Node.js 22 (`actions/setup-node@v4`) e Java 21 Temurin (`actions/setup-java@v4`);
- Aceite automático das licenças do Android SDK pré-instalado no runner (`sdkmanager --licenses`);
- Redirecionamento automático via `init.d` do Gradle para o espelho oficial do Google Maven Central (`https://maven-central.storage-download.googleapis.com/maven2/`);
- `npm install --legacy-peer-deps`, `npm run build` e `npx cap sync android`;
- `./gradlew assembleDebug --no-daemon --max-workers=2`;
- Publicação do artefato `android/app/build/outputs/apk/debug/app-debug.apk`.

---

## Opção 2 — Compilar Localmente (Android Studio / Gradle)

### Pré-requisitos
- Node.js 22+
- Java 21 (JDK)
- Android Studio com Android SDK instalado

### Passos
```bash
npm install --legacy-peer-deps
npm run android:sync
```

Para abrir no Android Studio e gerar o APK pela interface gráfica:
```bash
npm run android:open
```

Ou compilar diretamente pela linha de comando:
```bash
cd android
./gradlew assembleDebug --no-daemon --max-workers=2
```

O APK gerado ficará em:
```text
android/app/build/outputs/apk/debug/app-debug.apk
```
