import { StyleSheet, View } from 'react-native';
import { Button, Text } from 'react-native-paper';

import type { FaceFeatures } from '../domain/types';

type Props = {
  onComplete: (features: FaceFeatures) => void;
};

// Phase 1 native fallback: skip face analysis with a neutral feature set.
// Phase 2 will replace this with react-native-vision-camera + face-detector.
export function FaceCapture({ onComplete }: Props) {
  const skip = () => {
    onComplete({
      faceShape: 'unknown',
      skinTone: 'unknown',
      notes: ['Phase 1 ネイティブ版では顔分析は未対応のためスキップしました'],
      capturedAt: Date.now(),
    });
  };

  return (
    <View style={styles.container}>
      <Text variant="bodyMedium" style={styles.note}>
        Phase 1 ではネイティブアプリ向けの顔分析は未実装です。
        Web 版（ブラウザ）でお試しいただくか、ここから条件入力画面へ進んでください。
      </Text>
      <Button mode="contained" onPress={skip} style={styles.btn}>
        スキップして条件入力へ
      </Button>
    </View>
  );
}

const styles = StyleSheet.create({
  container: { gap: 16, padding: 8 },
  note: { color: '#7d6a6f', lineHeight: 22 },
  btn: { borderRadius: 12 },
});
