import { useEffect, useRef, useState } from 'react';
import { ActivityIndicator, Button, Text } from 'react-native-paper';
import { StyleSheet, View } from 'react-native';

import { deriveFaceFeatures } from './deriveFeatures';
import { detectFromImage, getFaceLandmarker } from './landmarker.web';
import type { FaceFeatures } from '../domain/types';

type Props = {
  onComplete: (features: FaceFeatures) => void;
};

export function FaceCapture({ onComplete }: Props) {
  const videoRef = useRef<HTMLVideoElement | null>(null);
  const canvasRef = useRef<HTMLCanvasElement | null>(null);
  const streamRef = useRef<MediaStream | null>(null);
  const [status, setStatus] = useState<'idle' | 'loading' | 'streaming' | 'analyzing' | 'error'>(
    'idle',
  );
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    let cancelled = false;
    (async () => {
      try {
        setStatus('loading');
        await getFaceLandmarker();
        if (cancelled) return;
        const stream = await navigator.mediaDevices.getUserMedia({
          video: { facingMode: 'user', width: 640, height: 480 },
          audio: false,
        });
        if (cancelled) {
          stream.getTracks().forEach((t) => t.stop());
          return;
        }
        streamRef.current = stream;
        if (videoRef.current) {
          videoRef.current.srcObject = stream;
          await videoRef.current.play().catch(() => {});
        }
        setStatus('streaming');
      } catch (e: any) {
        setError(e?.message ?? 'カメラ初期化に失敗しました');
        setStatus('error');
      }
    })();
    return () => {
      cancelled = true;
      streamRef.current?.getTracks().forEach((t) => t.stop());
      streamRef.current = null;
    };
  }, []);

  const capture = async () => {
    if (!videoRef.current || !canvasRef.current) return;
    setStatus('analyzing');
    try {
      const video = videoRef.current;
      const canvas = canvasRef.current;
      canvas.width = video.videoWidth || 640;
      canvas.height = video.videoHeight || 480;
      const ctx = canvas.getContext('2d');
      if (!ctx) throw new Error('canvas context unavailable');
      ctx.drawImage(video, 0, 0, canvas.width, canvas.height);

      const result = await detectFromImage(canvas);
      const landmarks = result.faceLandmarks?.[0];
      if (!landmarks || landmarks.length === 0) {
        setError('顔を検出できませんでした。明るい場所で顔を中央に合わせてください。');
        setStatus('streaming');
        return;
      }
      const points = landmarks.map((p) => ({
        x: p.x * canvas.width,
        y: p.y * canvas.height,
      }));
      const features = deriveFaceFeatures(points);

      streamRef.current?.getTracks().forEach((t) => t.stop());
      streamRef.current = null;
      onComplete(features);
    } catch (e: any) {
      setError(e?.message ?? '解析に失敗しました');
      setStatus('error');
    }
  };

  return (
    <View style={styles.container}>
      {status === 'loading' && (
        <View style={styles.center}>
          <ActivityIndicator size="large" />
          <Text style={styles.note}>顔分析モデルを読み込んでいます…</Text>
        </View>
      )}

      <View style={styles.videoBox} pointerEvents="none">
        <video
          ref={videoRef}
          autoPlay
          muted
          playsInline
          style={{
            width: '100%',
            height: '100%',
            objectFit: 'cover',
            borderRadius: 16,
            transform: 'scaleX(-1)',
          }}
        />
      </View>
      <canvas ref={canvasRef} style={{ display: 'none' }} />

      {error && (
        <Text style={styles.error}>{error}</Text>
      )}

      <Button
        mode="contained"
        onPress={capture}
        disabled={status !== 'streaming'}
        loading={status === 'analyzing'}
        style={styles.btn}
      >
        撮影して分析する
      </Button>
    </View>
  );
}

const styles = StyleSheet.create({
  container: { gap: 12 },
  center: { alignItems: 'center', gap: 8, paddingVertical: 16 },
  note: { color: '#7d6a6f' },
  videoBox: {
    width: '100%',
    aspectRatio: 4 / 3,
    backgroundColor: '#000',
    borderRadius: 16,
    overflow: 'hidden',
  },
  btn: { borderRadius: 12 },
  error: { color: '#b3261e' },
});
