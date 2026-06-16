import type { FaceFeatures, FaceShape } from '../domain/types';

type Point = { x: number; y: number };

const IDX = {
  chin: 152,
  forehead: 10,
  leftCheek: 234,
  rightCheek: 454,
  leftJaw: 172,
  rightJaw: 397,
  leftBrowOuter: 70,
  rightBrowOuter: 300,
};

function dist(a: Point, b: Point) {
  const dx = a.x - b.x;
  const dy = a.y - b.y;
  return Math.sqrt(dx * dx + dy * dy);
}

export function deriveFaceFeatures(landmarks: Point[]): FaceFeatures {
  if (!landmarks || landmarks.length < 468) {
    return {
      faceShape: 'unknown',
      skinTone: 'unknown',
      notes: ['ランドマーク取得に失敗しました'],
      capturedAt: Date.now(),
    };
  }

  const faceHeight = dist(landmarks[IDX.forehead], landmarks[IDX.chin]);
  const cheekWidth = dist(landmarks[IDX.leftCheek], landmarks[IDX.rightCheek]);
  const jawWidth = dist(landmarks[IDX.leftJaw], landmarks[IDX.rightJaw]);
  const browWidth = dist(landmarks[IDX.leftBrowOuter], landmarks[IDX.rightBrowOuter]);

  const ratio = faceHeight / Math.max(cheekWidth, 1e-6);
  const taper = jawWidth / Math.max(cheekWidth, 1e-6);
  const browToJaw = browWidth / Math.max(jawWidth, 1e-6);

  let faceShape: FaceShape = 'oval';
  if (ratio > 1.5) faceShape = 'long';
  else if (ratio < 1.1) {
    faceShape = taper > 0.95 ? 'square' : 'round';
  } else if (browToJaw > 1.15) faceShape = 'heart';

  const notes: string[] = [];
  notes.push(`縦横比 ${ratio.toFixed(2)}`);
  notes.push(`頬-顎比 ${taper.toFixed(2)}`);
  if (faceShape === 'long') notes.push('縦長傾向: 横方向のチークやアイブロウで横幅を意識');
  if (faceShape === 'round') notes.push('丸み傾向: シェーディングで縦のラインを意識');
  if (faceShape === 'square') notes.push('四角傾向: 角を柔らかく見せるアイテム');
  if (faceShape === 'heart') notes.push('逆三角傾向: 下半分にボリュームを補う配色');

  return {
    faceShape,
    skinTone: 'unknown',
    notes,
    capturedAt: Date.now(),
  };
}
