import { router } from 'expo-router';
import { useEffect, useState } from 'react';
import { Linking, ScrollView, StyleSheet, View } from 'react-native';
import { ActivityIndicator, Button, Card, Chip, Divider, Text } from 'react-native-paper';

import { getProductById } from '../src/catalog/mockProducts';
import { useSession } from '../src/domain/store';
import { CATEGORY_LABELS, type AffiliateLinks, type RecommendationResult } from '../src/domain/types';
import { fetchRecommendation } from '../src/recommend/client';

const SHOP_LABELS: Record<keyof AffiliateLinks, string> = {
  amazon: 'Amazon',
  rakuten: '楽天',
  yahoo: 'Yahoo!',
  qoo10: 'Qoo10',
};

export default function RecommendScreen() {
  const features = useSession((s) => s.faceFeatures);
  const prefs = useSession((s) => s.preferences);
  const result = useSession((s) => s.result);
  const setResult = useSession((s) => s.setResult);

  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    if (!prefs) {
      router.replace('/form');
      return;
    }
    if (result) return;
    let cancelled = false;
    (async () => {
      setLoading(true);
      setError(null);
      try {
        const r = await fetchRecommendation(features, prefs);
        if (!cancelled) setResult(r);
      } catch (e: any) {
        if (!cancelled) setError(e?.message ?? 'おすすめの取得に失敗しました');
      } finally {
        if (!cancelled) setLoading(false);
      }
    })();
    return () => {
      cancelled = true;
    };
  }, [features, prefs, result, setResult]);

  if (!prefs) return null;

  if (loading) {
    return (
      <View style={styles.center}>
        <ActivityIndicator size="large" />
        <Text style={styles.loadingNote}>おすすめを生成しています…</Text>
      </View>
    );
  }

  if (error) {
    return (
      <View style={styles.center}>
        <Text style={styles.error}>{error}</Text>
        <Button onPress={() => setResult(null)}>やり直す</Button>
      </View>
    );
  }

  if (!result) return null;

  return (
    <ScrollView contentContainerStyle={styles.container}>
      <Card mode="elevated" style={styles.adviceCard}>
        <Card.Title title="全体方針" titleVariant="titleMedium" />
        <Card.Content>
          <Text style={styles.advice}>{result.overallAdvice}</Text>
          <Chip compact style={styles.sourceChip}>
            {result.source === 'claude' ? 'Claude API' : 'モック生成'}
          </Chip>
        </Card.Content>
      </Card>

      {result.recommendations.map((rec) => {
        const product = getProductById(rec.productId);
        if (!product) return null;
        return (
          <Card key={rec.productId} mode="elevated" style={styles.card}>
            <Card.Title
              title={`${product.brand} / ${product.name}`}
              titleVariant="titleMedium"
              subtitle={`${CATEGORY_LABELS[product.category]} ・ 約¥${product.approxPriceJpy.toLocaleString()}`}
            />
            <Card.Content>
              <Text variant="labelLarge" style={styles.section}>選んだ理由</Text>
              <Text style={styles.body}>{rec.reason}</Text>

              <Divider style={styles.divider} />

              <Text variant="labelLarge" style={styles.section}>使い方ガイド</Text>
              <Text style={styles.body}>{rec.usageGuide}</Text>

              <Divider style={styles.divider} />

              <Text variant="labelLarge" style={styles.section}>価格比較・購入リンク</Text>
              <View style={styles.shopRow}>
                {(['amazon', 'rakuten', 'yahoo', 'qoo10'] as const).map((shop) => {
                  const url = product.links[shop];
                  if (!url) return null;
                  return (
                    <Button
                      key={shop}
                      mode="outlined"
                      compact
                      onPress={() => Linking.openURL(url).catch(() => {})}
                      style={styles.shopBtn}
                    >
                      {SHOP_LABELS[shop]}
                    </Button>
                  );
                })}
              </View>
              <Text variant="labelSmall" style={styles.affiliateNote}>
                ※ 上記リンクはアフィリエイトリンクです。価格は時期により変動します。
              </Text>
            </Card.Content>
          </Card>
        );
      })}

      <Button
        mode="outlined"
        onPress={() => {
          setResult(null);
          router.replace('/');
        }}
        style={styles.restartBtn}
      >
        最初からやり直す
      </Button>

      <Text variant="labelSmall" style={styles.disclaimer}>
        ※ 本サービスの提案は美容に関する一般的な参考情報であり、医薬品・医療機器のような効能効果を保証するものではありません。{'\n'}
        ※ お肌に異常を感じた場合は使用を中止し、必要に応じて専門家にご相談ください。
      </Text>
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  container: { padding: 20, gap: 12 },
  center: { flex: 1, justifyContent: 'center', alignItems: 'center', gap: 12, padding: 20 },
  loadingNote: { color: '#7d6a6f' },
  error: { color: '#b3261e', textAlign: 'center' },
  adviceCard: { backgroundColor: '#fff' },
  card: { backgroundColor: '#fff' },
  advice: { lineHeight: 22 },
  sourceChip: { alignSelf: 'flex-start', marginTop: 8 },
  section: { marginTop: 4, marginBottom: 4, color: '#7d3a4e' },
  body: { lineHeight: 22 },
  divider: { marginVertical: 10 },
  shopRow: { flexDirection: 'row', flexWrap: 'wrap', gap: 8 },
  shopBtn: { marginRight: 4, marginBottom: 4, borderRadius: 999 },
  affiliateNote: { color: '#7d6a6f', marginTop: 8 },
  restartBtn: { borderRadius: 12, marginTop: 12 },
  disclaimer: { color: '#7d6a6f', marginTop: 8 },
});
