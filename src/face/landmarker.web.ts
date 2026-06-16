// Load MediaPipe Tasks Vision at runtime from CDN to bypass Metro's static
// analysis (the npm bundle uses `import(t.toString())` which Metro cannot
// transform). Web-only.

const CDN_MODULE_URL =
  'https://cdn.jsdelivr.net/npm/@mediapipe/tasks-vision@0.10.22/+esm';
const WASM_BASE = 'https://cdn.jsdelivr.net/npm/@mediapipe/tasks-vision@0.10.22/wasm';
const MODEL_URL =
  'https://storage.googleapis.com/mediapipe-models/face_landmarker/face_landmarker/float16/latest/face_landmarker.task';

type FaceLandmarkerType = {
  detect: (image: any) => { faceLandmarks?: Array<Array<{ x: number; y: number; z: number }>> };
};

let cached: FaceLandmarkerType | null = null;
let loading: Promise<FaceLandmarkerType> | null = null;

const dynamicImport = new Function('url', 'return import(url)') as (
  url: string,
) => Promise<any>;

export async function getFaceLandmarker(): Promise<FaceLandmarkerType> {
  if (cached) return cached;
  if (loading) return loading;
  loading = (async () => {
    const mod = await dynamicImport(CDN_MODULE_URL);
    const { FilesetResolver, FaceLandmarker } = mod;
    const fileset = await FilesetResolver.forVisionTasks(WASM_BASE);
    const lm = (await FaceLandmarker.createFromOptions(fileset, {
      baseOptions: { modelAssetPath: MODEL_URL, delegate: 'GPU' },
      runningMode: 'IMAGE',
      numFaces: 1,
      outputFaceBlendshapes: false,
      outputFacialTransformationMatrixes: false,
    })) as FaceLandmarkerType;
    cached = lm;
    return lm;
  })();
  return loading;
}

export async function detectFromImage(
  image: HTMLImageElement | HTMLCanvasElement | ImageBitmap,
) {
  const lm = await getFaceLandmarker();
  return lm.detect(image);
}
