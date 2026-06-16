export type AgeBand = '10s' | '20s' | '30s' | '40s' | '50s' | '60s';

export const AGE_BAND_LABELS: Record<AgeBand, string> = {
  '10s': '10代',
  '20s': '20代',
  '30s': '30代',
  '40s': '40代',
  '50s': '50代',
  '60s': '60代',
};

export type StyleAxis = 'cute' | 'cool' | 'natural' | 'elegant' | 'edgy' | 'auto';

export const STYLE_LABELS: Record<StyleAxis, string> = {
  cute: 'かわいい',
  cool: 'かっこいい',
  natural: 'ナチュラル',
  elegant: 'エレガント',
  edgy: 'クール',
  auto: 'AIに任せる',
};

export type PriceTier = 'low' | 'mid' | 'high';

export const PRICE_TIER_LABELS: Record<PriceTier, string> = {
  low: 'プチプラ (〜1,500円)',
  mid: 'ミドル (〜5,000円)',
  high: 'デパコス (5,000円〜)',
};

export const PRICE_TIER_RANGES: Record<PriceTier, { min: number; max: number }> = {
  low: { min: 0, max: 1500 },
  mid: { min: 1500, max: 5000 },
  high: { min: 5000, max: 100000 },
};

export type FaceShape = 'oval' | 'round' | 'square' | 'long' | 'heart' | 'unknown';
export type SkinTone = 'cool' | 'warm' | 'neutral' | 'unknown';

export type FaceFeatures = {
  faceShape: FaceShape;
  skinTone: SkinTone;
  notes: string[];
  capturedAt: number;
};

export type UserPreferences = {
  ageBand: AgeBand;
  style: StyleAxis;
  targetCelebrity?: string;
  priceTier: PriceTier;
};

export type AffiliateLinks = {
  amazon?: string;
  rakuten?: string;
  yahoo?: string;
  qoo10?: string;
};

export type ProductCategory =
  | 'skincare-cleanser'
  | 'skincare-toner'
  | 'skincare-essence'
  | 'skincare-cream'
  | 'base-primer'
  | 'base-foundation'
  | 'base-concealer'
  | 'eye-shadow'
  | 'eye-liner'
  | 'eye-mascara'
  | 'eye-brow'
  | 'lip'
  | 'cheek'
  | 'other';

export const CATEGORY_LABELS: Record<ProductCategory, string> = {
  'skincare-cleanser': 'クレンザー',
  'skincare-toner': '化粧水',
  'skincare-essence': '美容液',
  'skincare-cream': 'クリーム',
  'base-primer': '化粧下地',
  'base-foundation': 'ファンデ',
  'base-concealer': 'コンシーラー',
  'eye-shadow': 'アイシャドウ',
  'eye-liner': 'アイライナー',
  'eye-mascara': 'マスカラ',
  'eye-brow': 'アイブロウ',
  lip: 'リップ',
  cheek: 'チーク',
  other: 'その他',
};

export type Product = {
  id: string;
  brand: string;
  name: string;
  category: ProductCategory;
  approxPriceJpy: number;
  description: string;
  imageUrl?: string;
  links: AffiliateLinks;
  tags: string[];
};

export type Recommendation = {
  productId: string;
  reason: string;
  usageGuide: string;
};

export type RecommendationResult = {
  generatedAt: number;
  source: 'mock' | 'claude';
  overallAdvice: string;
  recommendations: Recommendation[];
};
