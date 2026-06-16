# アーキテクチャ概要 (Phase 1 MVP)

## レイヤ構成

```
+-------------------------------------------+
|       Expo App (iOS / Android / Web)      |
|                                           |
|  app/             ... Expo Router 画面    |
|  src/domain       ... 型 + Zustand store  |
|  src/face         ... MediaPipe ラッパ    |
|  src/recommend    ... API クライアント    |
|  src/catalog      ... モック商品カタログ  |
+-------------------+-----------------------+
                    |
                    | HTTPS (Phase 1 はモック / Phase 2 から実 API)
                    v
+-------------------+-----------------------+
|     Firebase Cloud Functions (asia-ne1)   |
|                                           |
|  /recommend       ... Claude API プロキシ |
|  /rakutenSearch   ... 楽天 API プロキシ   |
+-------------------+-----------------------+
                    |
        +-----------+-----------+
        |                       |
        v                       v
+--------------+        +-----------------+
| Anthropic API |        |  Rakuten Web   |
| (claude-      |        |  Service API   |
|  sonnet-4-6)  |        +-----------------+
+--------------+
```

## 主な設計判断

### 1. Expo / React Native + RN Web で 1 コードベース
- iOS / Android / Web を 1 コードベースで運用
- Web 限定機能 (MediaPipe Web) は `*.web.ts(x)`, ネイティブ用は `*.ts(x)` で Metro が自動切替
- ビルド: `eas build` で iOS/Android、`expo export -p web` または Firebase Hosting で Web

### 2. 顔画像は端末内処理
- 依頼書 §7 に従い、画像はサーバに送らない
- Web: MediaPipe Tasks Vision (WASM/GPU)
- ネイティブ Phase 2: `react-native-vision-camera` + face-detector プラグイン
- 抽出した特徴量 (顔型, 縦横比, メモ) のみが推薦リクエストに含まれる

### 3. AI レコメンドは Cloud Functions プロキシ経由
- Claude API キーをクライアントに埋めない
- `EXPO_PUBLIC_FUNCTIONS_URL` 環境変数で接続先を切替 (未設定ならモック)
- `claude-sonnet-4-6` を使用、システムプロンプトで薬機法ガード
- システムプロンプトは ephemeral cache 指定済み (リクエスト毎の同一プロンプト分のコスト削減)

### 4. データストア
- Phase 1: Zustand (in-memory) + AsyncStorage (将来用)
- Phase 2: Firebase Auth + Firestore で「マイコスメ」永続化

### 5. アフィリエイト
- 4 社 (Amazon / 楽天 / Yahoo! / Qoo10) の検索 URL をモック生成
- 楽天のみ `affiliateId` をリンクに付与する正式 API 連携を Cloud Functions に用意
- Amazon PA-API は売上発生前は使えないため、Phase 2 後半で対応

## Phase 別ロードマップ

| Phase | スコープ | 状態 |
| --- | --- | --- |
| 1 | Web版 MVP: 顔分析 + 入力 + モックレコメンド | ★現在地 |
| 2 | iOS/Android Native ビルド (EAS) / マイコスメ / 今日の気分 |  |
| 3 | AdMob 導入 / レビュー機能 / レコメンド精度向上 |  |
| 4 | A/B テスト / アルゴ改善 / 事業化拡張 |  |

## ディレクトリ

```
cosme-app/
├── app/                   # Expo Router 画面
│   ├── _layout.tsx
│   ├── index.tsx          # ホーム
│   ├── face.tsx           # 顔分析
│   ├── form.tsx           # 入力フォーム
│   └── recommend.tsx      # 結果
├── src/
│   ├── domain/            # 型 / セッションストア
│   ├── face/              # MediaPipe ラッパ + 特徴量抽出
│   ├── recommend/         # API client / プロンプト / モック
│   ├── catalog/           # モック商品カタログ
│   └── theme.ts
├── functions/             # Firebase Cloud Functions
│   └── src/
│       ├── index.ts       # エンドポイント
│       ├── recommend.ts   # Claude API
│       ├── rakuten.ts     # 楽天 API
│       └── prompt.ts      # 共有プロンプト
├── docs/
└── app.json
```
