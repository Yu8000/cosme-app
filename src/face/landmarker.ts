// Native targets get a stub for Phase 1.
// Phase 2 will replace this with react-native-vision-camera + face-detector plugin.
export async function getFaceLandmarker(): Promise<never> {
  throw new Error('Face landmarker is not available on native targets in Phase 1.');
}

export async function detectFromImage(): Promise<never> {
  throw new Error('Face landmarker is not available on native targets in Phase 1.');
}
