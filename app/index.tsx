import { router } from 'expo-router';
import { ScrollView, StyleSheet, View } from 'react-native';
import { Button, Card, Text } from 'react-native-paper';

import { useSession } from '../src/domain/store';

export default function HomeScreen() {
  const reset = useSession((s) => s.reset);

  const startFlow = () => {
    reset();
    router.push('/face');
  };

  const skipFace = () => {
    reset();
    router.push('/form');
  };

  return (
    <ScrollView contentContainerStyle={styles.container}>
      <Text variant="headlineMedium" style={styles.title}>
        自分に似合うコスメを{'\n'}AI が提案します
      </Text>
      <Text variant="bodyMedium" style={styles.lead}>
        年代・系統・価格帯と、必要なら顔の特徴を組み合わせて、おすすめの化粧品とその使い方をお届けします。
      </Text>

      <Card style={styles.card} mode="elevated">
        <Card.Title title="ご利用の流れ" titleVariant="titleMedium" />
        <Card.Content>
          <Text style={styles.step}>1. 顔を撮影して特徴を分析（端末内のみで処理）</Text>
          <Text style={styles.step}>2. 年代・なりたい系統・価格帯を入力</Text>
          <Text style={styles.step}>3. AI がおすすめコスメと使い方を提案</Text>
        </Card.Content>
      </Card>

      <View style={styles.actions}>
        <Button mode="contained" onPress={startFlow} style={styles.cta} contentStyle={styles.ctaInner}>
          顔分析からはじめる
        </Button>
        <Button mode="outlined" onPress={skipFace} style={styles.cta} contentStyle={styles.ctaInner}>
          顔分析をスキップして条件入力へ
        </Button>
      </View>

      <Text variant="labelSmall" style={styles.disclaimer}>
        ※ 撮影した画像は端末内でのみ解析され、サーバには送信されません。{'\n'}
        ※ 推薦は美容のための一般的な参考情報であり、医療上の効能効果を保証するものではありません。
      </Text>
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  container: { padding: 20, gap: 16 },
  title: { fontWeight: '700', marginTop: 12 },
  lead: { marginBottom: 8 },
  card: { backgroundColor: '#fff' },
  step: { marginVertical: 4 },
  actions: { gap: 12, marginTop: 8 },
  cta: { borderRadius: 12 },
  ctaInner: { paddingVertical: 6 },
  disclaimer: { marginTop: 16, color: '#7d6a6f' },
});
