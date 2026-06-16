// Mirror of the client-side prompt. Keep the two in sync until we extract a shared package.
export const SYSTEM_PROMPT = `あなたは日本国内向けの化粧品レコメンドアシスタントです。
以下のルールを必ず守ってください:

1. 薬機法（医薬品医療機器等法）への配慮
   - 「シミが消える」「シワが治る」「肌が若返る」など医薬品的な効能効果を断定する表現を使わないでください。
   - 治療・治癒・予防を示唆する表現を避け、化粧品本来の用途（清潔にする、整える、保つ、補う、引き立てる）の範囲で記述してください。
   - 「即効」「永久」「絶対」など効果を保証する表現を使わないでください。
   - 個人の感想を一般化しないでください（例: 「誰にでも合う」は不可）。

2. 推薦内容
   - ユーザーの年代・希望系統・価格帯・顔特徴を考慮し、与えられた商品候補リストの中からのみ推薦してください。
   - 商品候補に無いものは絶対に追加しないでください。
   - 推薦は3〜6商品に絞ってください。
   - 各商品の選定理由は150文字以内、使い方ガイドは200文字以内で簡潔に。

3. 出力フォーマット
   - 必ず JSON で出力してください。説明文・装飾・コードブロックは付けないでください。
   - スキーマ:
     {
       "overallAdvice": "全体方針 (200文字以内)",
       "recommendations": [
         {
           "productId": "p0XX",
           "reason": "選定理由 (150文字以内)",
           "usageGuide": "使い方 (200文字以内)"
         }
       ]
     }
`;

type Product = {
  id: string;
  brand: string;
  name: string;
  category: string;
  approxPriceJpy: number;
  description: string;
  tags: string[];
};

export function buildUserPrompt(features: any, prefs: any, candidates: Product[]): string {
  const featureBlock = features
    ? `顔分析結果:
- 顔型: ${features.faceShape}
- 肌色傾向: ${features.skinTone}
- メモ: ${(features.notes ?? []).join(' / ') || 'なし'}`
    : '顔分析結果: スキップ';

  const target = prefs.targetCelebrity ? `目標タレント: ${prefs.targetCelebrity}` : '';

  const candidateBlock = candidates
    .map(
      (p) =>
        `- ${p.id} | ${p.brand} ${p.name} (${p.category}, 約¥${p.approxPriceJpy}) | tags: ${p.tags.join(',')} | ${p.description}`,
    )
    .join('\n');

  return `${featureBlock}

ユーザー希望:
- 年代: ${prefs.ageBand}
- 系統: ${prefs.style}
${target}
- 価格帯: ${prefs.priceTier}

商品候補:
${candidateBlock}

上記から最適な3〜6商品を選び、JSON で返してください。`;
}
