# EcoTrash Frontend (Ionic React + Capacitor)

Aplicativo frontend com fluxo de categorias/pontos integrado ao backend MySQL.

## Rodar local

```bash
npm install
npm run dev
```

## Qualidade

```bash
npm run lint
npm run test
npm run build
```

## Capacitor

1. Gere build web:

```bash
npm run build
```

2. Sincronize com plataformas nativas:

```bash
npm run cap:sync
```

3. Adicione as plataformas (apenas na primeira vez):

```bash
npx cap add android
npx cap add ios
```

4. Abra os projetos nativos:

```bash
npm run cap:android
npm run cap:ios
```

## Variaveis de ambiente

- `VITE_API_BASE_URL`: URL da API (deixe vazio para usar proxy local `/api`).
- `VITE_GOOGLE_MAPS_API_KEY`: chave Google Maps para preview nativo/web.
- `VITE_GOOGLE_CLIENT_ID`: client ID OAuth do Google para login/cadastro.

## Google Sign-In

- O login/cadastro usa Google Identity Services.
- Cadastre `http://localhost:5173` em **Authorized JavaScript origins** no Google Cloud.
- Em WebView o Google Sign-In web é bloqueado pelo próprio Google; use navegador externo.
- Para Android/iOS foi adicionado login Google nativo via Capacitor plugin.
- Após atualizar dependências, execute `npm run cap:sync` antes de abrir Android/iOS.
- Android nativo:
  - cadastrar package `com.ecotrash.app` e SHA-1/256 no Google Cloud.
  - baixar `google-services.json` e salvar em `android/app/google-services.json`.
  - adicionar `MAPS_API_KEY=<SUA_CHAVE_ANDROID_MAPS>` em `android/local.properties`.
- iOS nativo:
  - criar OAuth iOS e baixar `GoogleService-Info.plist`.
  - adicionar o arquivo no target `ios/App/App` via Xcode.
- Variáveis opcionais para nativo:
  - `VITE_GOOGLE_SERVER_CLIENT_ID`
  - `VITE_GOOGLE_IOS_CLIENT_ID`

## Permissoes nativas

- Android (`android/app/src/main/AndroidManifest.xml`):
  - `android.permission.ACCESS_COARSE_LOCATION`
  - `android.permission.ACCESS_FINE_LOCATION`
- iOS (`ios/App/App/Info.plist`):
  - `NSLocationWhenInUseUsageDescription`
  - `NSLocationAlwaysAndWhenInUseUsageDescription`

Essas entradas devem ser adicionadas apos `npx cap add android` e `npx cap add ios`.
