import { MOCK_PRODUCTS } from '../catalog/mockProducts';
import type {
  FaceFeatures,
  Product,
  Recommendation,
  RecommendationResult,
  UserPreferences,
} from '../domain/types';
import { PRICE_TIER_RANGES } from '../domain/types';

function priceTierTag(priceTier: UserPreferences['priceTier']) {
  return priceTier;
}

function score(p: Product, prefs: UserPreferences, features: FaceFeatures | null): number {
  let s = 0;
  if (p.tags.includes(prefs.ageBand)) s += 3;
  if (p.tags.includes(prefs.style)) s += 3;
  if (p.tags.includes(priceTierTag(prefs.priceTier))) s += 2;

  const range = PRICE_TIER_RANGES[prefs.priceTier];
  if (p.approxPriceJpy >= range.min && p.approxPriceJpy <= range.max) s += 1;

  if (features?.skinTone === 'cool' && p.tags.includes('cool')) s += 0.5;
  if (features?.skinTone === 'warm' && p.tags.includes('warm')) s += 0.5;

  return s;
}

const REASONS_BY_STYLE: Record<UserPreferences['style'], string> = {
  cute: '愛らしい印象を作りやすいトーンとテクスチャを選定しました。',
  cool: '凛とした印象に合わせやすい色味と質感を選びました。',
  natural: 'ナチュラルで日常使いしやすいアイテムを優先しています。',
  elegant: '上品で落ち着いた仕上がりに寄せて選定しました。',
  edgy: '個性を出しやすい発色やマット感のあるアイテム中心です。',
  auto: '年代と価格帯に合わせて、扱いやすい王道アイテムを選びました。',
};

const USAGE_BY_CATEGORY: Record<string, string> = {
  'skincare-cleanser': 'たっぷり泡立てて優しく包むように洗い、ぬるま湯で十分にすすいでください。',
  'skincare-toner': '洗顔後すぐ、手のひらで温めながら顔全体に押し込むようにつけてください。',
  'skincare-essence': '化粧水のあとに2〜3滴を顔全体になじませ、乾燥が気になる部位は重ねづけしてください。',
  'skincare-cream': 'スキンケアの最後に少量を顔全体に薄く広げてください。',
  'base-primer': '少量を頬・額・鼻・あごの順に薄く伸ばし、ファンデーションの密着を高めます。',
  'base-foundation': 'スポンジまたはブラシで顔の中心から外側に向かって薄く広げてください。',
  'base-concealer': '気になる部分に少量のせ、指先で境目を軽くたたいてなじませてください。',
  'eye-shadow': 'ベースカラーを瞼全体、ミディアムを二重幅、締め色を目のキワに使い分けてください。',
  'eye-liner': '目のキワに沿って細く描き、目尻だけ少し延長すると印象を作りやすいです。',
  'eye-mascara': '根元からジグザグに動かして塗布し、ダマになりにくいようコームで整えてください。',
  'eye-brow': 'パウダーで眉全体の形を取り、ペンシルで毛流れを足すと自然に仕上がります。',
  lip: '輪郭を意識して中央から外側に向かって塗ると形が整いやすいです。',
  cheek: '笑った時に高くなる位置にふんわり乗せて外側にぼかしてください。',
  other: '商品の取扱説明書に従って使用してください。',
};

export function generateMockRecommendation(
  features: FaceFeatures | null,
  prefs: UserPreferences,
): RecommendationResult {
  const ranked = [...MOCK_PRODUCTS]
    .map((p) => ({ p, score: score(p, prefs, features) }))
    .filter((x) => x.score > 0)
    .sort((a, b) => b.score - a.score)
    .slice(0, 5);

  const recommendations: Recommendation[] = ranked.map(({ p }) => ({
    productId: p.id,
    reason: REASONS_BY_STYLE[prefs.style],
    usageGuide: USAGE_BY_CATEGORY[p.category] ?? USAGE_BY_CATEGORY.other,
  }));

  return {
    generatedAt: Date.now(),
    source: 'mock',
    overallAdvice:
      'お肌や雰囲気を整える方向で、年代と価格帯に合った定番アイテムを中心に選びました。気になるアイテムから少しずつ試してみてください。',
    recommendations,
  };
}
