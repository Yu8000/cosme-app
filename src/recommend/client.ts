import { MOCK_PRODUCTS } from '../catalog/mockProducts';
import type { FaceFeatures, RecommendationResult, UserPreferences } from '../domain/types';
import { generateMockRecommendation } from './mock';

const FUNCTIONS_BASE_URL = process.env.EXPO_PUBLIC_FUNCTIONS_URL ?? '';

export async function fetchRecommendation(
  features: FaceFeatures | null,
  prefs: UserPreferences,
): Promise<RecommendationResult> {
  if (!FUNCTIONS_BASE_URL) {
    return generateMockRecommendation(features, prefs);
  }

  try {
    const res = await fetch(`${FUNCTIONS_BASE_URL}/recommend`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        features,
        preferences: prefs,
        candidates: MOCK_PRODUCTS,
      }),
    });
    if (!res.ok) throw new Error(`recommend HTTP ${res.status}`);
    const data = (await res.json()) as RecommendationResult;
    return { ...data, source: 'claude' };
  } catch (err) {
    console.warn('[recommend] falling back to mock:', err);
    return generateMockRecommendation(features, prefs);
  }
}
