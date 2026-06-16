import { router } from 'expo-router';
import { ScrollView, StyleSheet } from 'react-native';
import { Text } from 'react-native-paper';

import { FaceCapture } from '../src/face/FaceCapture';
import { useSession } from '../src/domain/store';
import type { FaceFeatures } from '../src/domain/types';

export default function FaceScreen() {
  const setFaceFeatures = useSession((s) => s.setFaceFeatures);

  const handleComplete = (features: FaceFeatures) => {
    setFaceFeatures(features);
    router.push('/form');
  };

  return (
    <ScrollView contentContainerStyle={styles.container}>
      <Text variant="titleMedium" style={styles.title}>
        顔の特徴を分析します
      </Text>
      <Text variant="bodyMedium" style={styles.lead}>
        画像はブラウザ内で処理され、サーバには送信されません。明るい場所で正面を向き、髪が顔にかからない状態で撮影してください。
      </Text>
      <FaceCapture onComplete={handleComplete} />
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  container: { padding: 20, gap: 12 },
  title: { fontWeight: '700' },
  lead: { color: '#7d6a6f', marginBottom: 8 },
});
