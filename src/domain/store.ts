import { create } from 'zustand';
import type { FaceFeatures, RecommendationResult, UserPreferences } from './types';

type SessionState = {
  faceFeatures: FaceFeatures | null;
  preferences: UserPreferences | null;
  result: RecommendationResult | null;
  setFaceFeatures: (f: FaceFeatures | null) => void;
  setPreferences: (p: UserPreferences) => void;
  setResult: (r: RecommendationResult | null) => void;
  reset: () => void;
};

export const useSession = create<SessionState>((set) => ({
  faceFeatures: null,
  preferences: null,
  result: null,
  setFaceFeatures: (faceFeatures) => set({ faceFeatures }),
  setPreferences: (preferences) => set({ preferences }),
  setResult: (result) => set({ result }),
  reset: () => set({ faceFeatures: null, preferences: null, result: null }),
}));
