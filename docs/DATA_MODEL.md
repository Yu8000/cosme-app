# データモデル

Phase 1 はクライアント内のみで完結（Zustand のセッションストア）。Phase 2 以降で Firestore に保存する想定で命名と型を揃えている。

## TypeScript 型 (現行)

```ts
// src/domain/types.ts
type AgeBand = '10s' | '20s' | '30s' | '40s' | '50s' | '60s';
type StyleAxis = 'cute' | 'cool' | 'natural' | 'elegant' | 'edgy' | 'auto';
type PriceTier = 'low' | 'mid' | 'high';
type FaceShape = 'oval' | 'round' | 'square' | 'long' | 'heart' | 'unknown';
type SkinTone = 'cool' | 'warm' | 'neutral' | 'unknown';

type FaceFeatures = {
  faceShape: FaceShape;
  skinTone: SkinTone;
  notes: string[];
  capturedAt: number;
};

type UserPreferences = {
  ageBand: AgeBand;
  style: StyleAxis;
  targetCelebrity?: string;
  priceTier: PriceTier;
};

type Product = {
  id: string;
  brand: string;
  name: string;
  category: ProductCategory;
  approxPriceJpy: number;
  description: string;
  imageUrl?: string;
  links: { amazon?: string; rakuten?: string; yahoo?: string; qoo10?: string };
  tags: string[];
};

type Recommendation = {
  productId: string;
  reason: string;
  usageGuide: string;
};

type RecommendationResult = {
  generatedAt: number;
  source: 'mock' | 'claude';
  overallAdvice: string;
  recommendations: Recommendation[];
};
```

## Phase 2 以降 Firestore コレクション設計（草案）

### `users/{uid}`
| フィールド | 型 | 用途 |
| --- | --- | --- |
| `createdAt` | timestamp | 作成日時 |
| `displayName` | string | 任意 |
| `ageBand` | string | 既定値（フォーム初期値） |
| `style` | string | 既定値 |
| `priceTier` | string | 既定値 |
| `lastFaceAnalyzedAt` | timestamp | 最後の顔分析時刻（特徴量はサーバ保存しない） |

### `users/{uid}/products/{productId}`  *（マイコスメ）*
| フィールド | 型 | 用途 |
| --- | --- | --- |
| `productId` | string | 商品マスタ ID |
| `nickname` | string | ユーザー命名 |
| `addedAt` | timestamp | 登録日 |
| `notes` | string | メモ |
| `tags` | array<string> | 自分でつけたタグ |

### `users/{uid}/recommendations/{recId}`  *（履歴）*
| フィールド | 型 | 用途 |
| --- | --- | --- |
| `generatedAt` | timestamp | 推薦日時 |
| `preferencesSnapshot` | map | リクエスト時の希望条件 |
| `featuresSnapshot` | map | 顔特徴量（画像は保存しない） |
| `overallAdvice` | string | 全体方針 |
| `recommendations` | array<{ productId, reason, usageGuide }> | 推薦項目 |

### `productMaster/{productId}` *（管理者書き込み専用）*
| フィールド | 型 | 用途 |
| --- | --- | --- |
| `brand` | string | |
| `name` | string | |
| `category` | string | |
| `approxPriceJpy` | number | |
| `description` | string | |
| `tags` | array<string> | |
| `links` | map | アフィリエイト URL（テンプレ） |

### `users/{uid}/dailyMood/{yyyymmdd}` *（Phase 2: 今日の気分）*
| フィールド | 型 | 用途 |
| --- | --- | --- |
| `mood` | string | `cool` / `feminine` / `energetic` / `relax` 等 |
| `suggestedFromOwned` | array<string> | マイコスメ ID リスト |
| `createdAt` | timestamp | |

## Firestore セキュリティルール（草案）

```
rules_version = '2';
service cloud.firestore {
  match /databases/{db}/documents {
    match /users/{uid}/{doc=**} {
      allow read, write: if request.auth != null && request.auth.uid == uid;
    }
    match /productMaster/{id} {
      allow read: if true;
      allow write: if request.auth != null && request.auth.token.admin == true;
    }
  }
}
```

## 個人情報・センシティブデータ

| データ | 保存場所 | 備考 |
| --- | --- | --- |
| 顔画像 | 端末内一時 | 解析直後に破棄、サーバ送信なし |
| 顔特徴量 (FaceFeatures) | クライアント / Phase 2 で Firestore | 画像復元はできない要約のみ |
| 希望条件 (UserPreferences) | クライアント / Phase 2 で Firestore | |
| マイコスメ | Phase 2 で Firestore | ユーザー所有のみ書き込み可 |
