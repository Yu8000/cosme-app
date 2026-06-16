# コスメレコメンドアプリ (Phase 1 MVP)

AI による化粧品レコメンドサービス。Expo + React Native Paper で iOS / Android / Web を 1 コードベースで開発。

> Phase 1 では Web 版プロトタイプを優先実装。Native ビルドはコードは動くものの、顔分析機能のみ Phase 2 で `react-native-vision-camera` に置き換える。

## クイックスタート (Web)

```bash
npm install
npm run web
```

`http://localhost:8081` でアプリが起動します。Cloud Functions / Claude API キー未設定でも、内蔵モックでレコメンドが動作します。

## 構成

| 領域 | パス | 役割 |
| --- | --- | --- |
| ルーティング | `app/` | Expo Router (Stack) |
| ドメイン型 | `src/domain/` | 型定義 + Zustand セッションストア |
| 顔分析 | `src/face/` | MediaPipe ラッパ + 特徴量抽出 |
| レコメンド | `src/recommend/` | プロンプト / API クライアント / モック |
| カタログ | `src/catalog/` | モック商品 16 件（差替可） |
| バックエンド | `functions/` | Firebase Cloud Functions (Claude / Rakuten プロキシ) |
| ドキュメント | `docs/` | アーキテクチャ・データモデル・プロンプト・規約類 |

## 画面遷移

```
/  →  /face  →  /form  →  /recommend
       (skip可)
```

詳細は [docs/WIREFRAME.md](docs/WIREFRAME.md)。

## Cloud Functions と Claude API の接続

1. Firebase プロジェクトを作成し `firebase init functions` （codebase は default）
2. `functions/` 直下で `npm install`
3. シークレット登録
   ```
   firebase functions:secrets:set ANTHROPIC_API_KEY
   firebase functions:secrets:set RAKUTEN_APP_ID
   ```
4. デプロイ
   ```
   cd functions && npm run build
   firebase deploy --only functions
   ```
5. アプリ側で接続先を環境変数に設定
   ```
   # .env.local
   EXPO_PUBLIC_FUNCTIONS_URL=https://asia-northeast1-<project-id>.cloudfunctions.net
   ```
6. `npm run web` を再起動。`recommend` 画面で source が `Claude API` になれば連携成功。

## Firebase 未設定時の動作

`EXPO_PUBLIC_FUNCTIONS_URL` が未設定 / Functions が落ちている場合、クライアント側の `generateMockRecommendation` が即座にフォールバック動作します（コスト 0、UI 確認のみ可）。

## EAS Build

```bash
npm install -g eas-cli
eas login
eas build:configure
eas build --profile development --platform android  # 開発ビルド
```

ネイティブの顔分析は Phase 2 で実装予定（`react-native-vision-camera`）。

## ドキュメント

- [docs/ARCHITECTURE.md](docs/ARCHITECTURE.md) — レイヤ構成 / Phase ロードマップ
- [docs/DATA_MODEL.md](docs/DATA_MODEL.md) — TS 型 / Firestore コレクション草案
- [docs/AI_PROMPT.md](docs/AI_PROMPT.md) — Claude プロンプト設計と薬機法ガード
- [docs/WIREFRAME.md](docs/WIREFRAME.md) — 画面ワイヤーと遷移
- [docs/PRIVACY_POLICY.md](docs/PRIVACY_POLICY.md) — プライバシーポリシー雛形
- [docs/TERMS_OF_SERVICE.md](docs/TERMS_OF_SERVICE.md) — 利用規約雛形

## ライセンス / 注意

- 顔画像は端末内処理のみ。サーバ送信なし。
- 推薦結果は美容に関する一般的な参考情報であり、医薬品的効能効果を保証するものではありません。
- プライバシーポリシー / 利用規約は雛形です。本番公開前に専門家の確認が必要です。
