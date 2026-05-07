import { Card } from "@/components/ui/card";
import { CheckCircle2, AlertTriangle } from "lucide-react";
import type { PredictionResult } from "@/lib/predict";

export function ResultCard({ result }: { result: PredictionResult }) {
  const isGood = result.label === 0;
  const pct = Math.round(result.confidence * 100);

  return (
    <Card
      className={`relative overflow-hidden border-0 p-8 text-white shadow-glow ${
        isGood ? "bg-gradient-success" : "bg-gradient-danger"
      }`}
    >
      <div className="absolute -right-16 -top-16 h-48 w-48 rounded-full bg-white/10 animate-float" />
      <div className="absolute -bottom-20 -left-10 h-40 w-40 rounded-full bg-white/10 animate-float" style={{ animationDelay: "1s" }} />

      <div className="relative space-y-4">
        <div className="flex items-center gap-3">
          <div className="flex h-12 w-12 items-center justify-center rounded-2xl bg-white/20 backdrop-blur">
            {isGood ? <CheckCircle2 className="h-7 w-7" /> : <AlertTriangle className="h-7 w-7" />}
          </div>
          <div>
            <p className="text-sm font-medium uppercase tracking-wider opacity-80">
              Nhãn dự đoán: {result.label}
            </p>
            <h3 className="text-3xl font-bold">
              {isGood ? "Phù hợp nuôi tôm" : "Không phù hợp"}
            </h3>
          </div>
        </div>

        <div>
          <div className="mb-1 flex justify-between text-sm font-medium opacity-90">
            <span>Độ tin cậy</span>
            <span>{pct}%</span>
          </div>
          <div className="h-2 overflow-hidden rounded-full bg-white/20">
            <div
              className="h-full rounded-full bg-white transition-all duration-700"
              style={{ width: `${pct}%` }}
            />
          </div>
        </div>

        {result.reasons.length > 0 && (
          <div className="rounded-xl bg-white/10 p-4 backdrop-blur">
            <p className="mb-2 text-sm font-semibold uppercase tracking-wider opacity-90">
              {isGood ? "Lưu ý" : "Vấn đề phát hiện"}
            </p>
            <ul className="space-y-1 text-sm">
              {result.reasons.map((r, i) => (
                <li key={i} className="flex gap-2">
                  <span className="opacity-70">•</span>
                  <span>{r}</span>
                </li>
              ))}
            </ul>
          </div>
        )}
      </div>
    </Card>
  );
}
