// ============================================================================
// 🤖 PREDICT — chạy model AdaBoost (ONNX) trực tiếp trong browser
// ============================================================================
// Quy trình:
//   1. Convert .pkl → .onnx bằng script `convert_to_onnx.py` (ở thư mục gốc)
//   2. File output đặt ở `public/models/AdaBoost_*.onnx`
//   3. Code dưới đây tự fetch & inference, KHÔNG cần server.
//
// Pipeline khi predict:  raw input → imputer → scaler → model → label
// ============================================================================

import * as ort from "onnxruntime-web";

// Trỏ wasm assets của onnxruntime-web tới CDN để khỏi cần copy file
ort.env.wasm.wasmPaths = "https://cdn.jsdelivr.net/npm/onnxruntime-web/dist/";

export interface WaterSample {
  station: string;
  date: string;
  time: string;
  nitrate: number;
  ph: number;
  ammonia: number;
  temp: number;
  do: number;
  turbidity: number;
  manganese: number;
}

export interface PredictionResult {
  label: 0 | 1;
  confidence: number;
  reasons: string[];
}

// Thứ tự feature PHẢI khớp lúc train
const FEATURE_ORDER = (s: WaterSample) =>
  Float32Array.from([
    s.nitrate,
    s.ph,
    s.ammonia,
    s.temp,
    s.do,
    s.turbidity,
    s.manganese,
  ]);

let pipelineSession: ort.InferenceSession | null = null;
let loadPromise: Promise<void> | null = null;
let modelAvailable = false;

async function loadModels() {
  if (loadPromise) return loadPromise;
  loadPromise = (async () => {
    try {
      pipelineSession = await ort.InferenceSession.create("/models/AdaBoost_pipeline.onnx");
      modelAvailable = true;
      console.info("[predict] ✓ ONNX models loaded");
    } catch (err) {
      modelAvailable = false;
      console.warn(
        "[predict] ⚠ Không tìm thấy file ONNX trong /public/models/. " +
          "Đang dùng heuristic tạm thời. Chạy `python convert_to_onnx.py` để bật model thật.",
        err,
      );
    }
  })();
  return loadPromise;
}

async function runStep(
  session: ort.InferenceSession,
  input: Float32Array,
  rows = 1,
  cols = 7,
): Promise<Float32Array> {
  const inputName = session.inputNames[0];
  const tensor = new ort.Tensor("float32", input, [rows, cols]);
  const out = await session.run({ [inputName]: tensor });
  const first = out[session.outputNames[0]];
  return first.data as Float32Array;
}

export async function predictWaterQuality(
  sample: WaterSample,
): Promise<PredictionResult> {
  await loadModels();
  const reasons = buildReasons(sample);

  if (modelAvailable && pipelineSession) {
    try {
      const raw = FEATURE_ORDER(sample);

      // Model output có thể là label hoặc probability tuỳ lúc export
      const inputName = pipelineSession.inputNames[0];
      const tensor = new ort.Tensor("float32", raw, [1, 7]);
      const out = await pipelineSession.run({ [inputName]: tensor });

      // skl2onnx thường trả 2 output: label + probabilities
      let label: 0 | 1 = 0;
      let confidence = 0.9;

      const labelOut = out[pipelineSession.outputNames[0]];
      const probOut = pipelineSession.outputNames[1]
        ? out[pipelineSession.outputNames[1]]
        : null;

      const labelData = labelOut.data as BigInt64Array | Int32Array | Float32Array;
      label = Number(labelData[0]) === 1 ? 1 : 0;

      if (probOut) {
        // probOut thường là sequence/map; với binary classifier shape [1,2]
        const probs = probOut.data as Float32Array;
        if (probs.length >= 2) {
          confidence = probs[label];
        }
      }

      return { label, confidence, reasons };
    } catch (err) {
      console.error("[predict] ONNX inference failed, fallback heuristic", err);
    }
  }

  // 🔬 Heuristic fallback (chỉ dùng khi chưa có file ONNX)
  const badCount = reasons.length;
  const label: 0 | 1 = badCount >= 2 ? 1 : 0;
  const confidence = Math.min(0.5 + badCount * 0.12, 0.98);
  return { label, confidence, reasons };
}

function buildReasons(s: WaterSample): string[] {
  const r: string[] = [];
  if (s.ph < 6.5 || s.ph > 9) r.push(`pH ${s.ph} ngoài ngưỡng an toàn (6.5–9.0)`);
  if (s.do < 4) r.push(`DO ${s.do} mg/l quá thấp (<4)`);
  if (s.ammonia > 0.1) r.push(`Ammonia ${s.ammonia} mg/l vượt ngưỡng (>0.1)`);
  if (s.nitrate > 60) r.push(`Nitrate ${s.nitrate} PPM cao (>60)`);
  if (s.temp < 20 || s.temp > 32)
    r.push(`Nhiệt độ ${s.temp}°C ngoài khoảng tối ưu (26–32)`);
  if (s.turbidity > 50) r.push(`Độ đục ${s.turbidity} cao (>50)`);
  if (s.manganese > 0.5)
    r.push(`Mangan ${s.manganese} mg/l vượt ngưỡng (>0.5)`);
  return r;
}
