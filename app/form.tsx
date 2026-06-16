import { router } from 'expo-router';
import { useState } from 'react';
import { ScrollView, StyleSheet, View } from 'react-native';
import { Button, Card, Chip, SegmentedButtons, Text, TextInput } from 'react-native-paper';

import { useSession } from '../src/domain/store';
import {
  AGE_BAND_LABELS,
  PRICE_TIER_LABELS,
  STYLE_LABELS,
  type AgeBand,
  type PriceTier,
  type StyleAxis,
} from '../src/domain/types';

const AGE_OPTIONS: AgeBand[] = ['10s', '20s', '30s', '40s', '50s', '60s'];
const STYLE_OPTIONS: StyleAxis[] = ['cute', 'cool', 'natural', 'elegant', 'edgy', 'auto'];
const PRICE_OPTIONS: PriceTier[] = ['low', 'mid', 'high'];

export default function FormScreen() {
  const setPreferences = useSession((s) => s.setPreferences);

  const [ageBand, setAgeBand] = useState<AgeBand>('20s');
  const [style, setStyle] = useState<StyleAxis>('natural');
  const [priceTier, setPriceTier] = useState<PriceTier>('mid');
  const [target, setTarget] = useState('');

  const submit = () => {
    setPreferences({
      ageBand,
      style,
      priceTier,
      targetCelebrity: target.trim() || undefined,
    });
    router.push('/recommend');
  };

  return (
    <ScrollView contentContainerStyle={styles.container}>
      <Card mode="elevated" style={styles.card}>
        <Card.Title title="年代" titleVariant="titleMedium" />
        <Card.Content>
          <View style={styles.chipRow}>
            {AGE_OPTIONS.map((a) => (
              <Chip
                key={a}
                selected={ageBand === a}
                onPress={() => setAgeBand(a)}
                style={styles.chip}
              >
                {AGE_BAND_LABELS[a]}
              </Chip>
            ))}
          </View>
        </Card.Content>
      </Card>

      <Card mode="elevated" style={styles.card}>
        <Card.Title title="なりたい系統" titleVariant="titleMedium" />
        <Card.Content>
          <View style={styles.chipRow}>
            {STYLE_OPTIONS.map((s) => (
              <Chip
                key={s}
                selected={style === s}
                onPress={() => setStyle(s)}
                style={styles.chip}
              >
                {STYLE_LABELS[s]}
              </Chip>
            ))}
          </View>
          <TextInput
            mode="outlined"
            label="目標タレント名 (任意)"
            value={target}
            onChangeText={setTarget}
            placeholder="例: 〇〇さんのような雰囲気"
            style={styles.input}
          />
        </Card.Content>
      </Card>

      <Card mode="elevated" style={styles.card}>
        <Card.Title title="価格帯" titleVariant="titleMedium" />
        <Card.Content>
          <SegmentedButtons
            value={priceTier}
            onValueChange={(v) => setPriceTier(v as PriceTier)}
            buttons={PRICE_OPTIONS.map((p) => ({ value: p, label: PRICE_TIER_LABELS[p] }))}
          />
        </Card.Content>
      </Card>

      <Button mode="contained" onPress={submit} style={styles.cta} contentStyle={styles.ctaInner}>
        おすすめを見る
      </Button>

      <Text variant="labelSmall" style={styles.disclaimer}>
        ※ 推薦結果は美容に関する一般的な情報であり、効能効果を保証するものではありません。
      </Text>
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  container: { padding: 20, gap: 16 },
  card: { backgroundColor: '#fff' },
  chipRow: { flexDirection: 'row', flexWrap: 'wrap', gap: 8 },
  chip: { marginRight: 4, marginBottom: 4 },
  input: { marginTop: 12, backgroundColor: '#fff' },
  cta: { borderRadius: 12, marginTop: 8 },
  ctaInner: { paddingVertical: 6 },
  disclaimer: { color: '#7d6a6f', textAlign: 'center', marginTop: 8 },
});
