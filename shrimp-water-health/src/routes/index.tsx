import { createFileRoute } from "@tanstack/react-router";
import { useState } from "react";
import { Droplets, Sparkles, Fish } from "lucide-react";
import { WaterForm } from "@/components/WaterForm";
import { ResultCard } from "@/components/ResultCard";
import { StatsPanel, type HistoryEntry } from "@/components/StatsPanel";
import { predictWaterQuality, type WaterSample, type PredictionResult } from "@/lib/predict";
import { toast } from "sonner";
import { Toaster } from "@/components/ui/sonner";

export const Route = createFileRoute("/")({
  head: () => ({
    meta: [
      { title: "AquaSense — Phân loại chất lượng nước nuôi tôm" },
      { name: "description", content: "Phân loại chất lượng nước nuôi tôm bằng AI (AdaBoost). Nhập thông số quan trắc và nhận chuẩn đoán Phù hợp / Không phù hợp." },
    ],
  }),
  component: Index,
});

function Index() {
  const [result, setResult] = useState<PredictionResult | null>(null);
  const [history, setHistory] = useState<HistoryEntry[]>([]);
  const [loading, setLoading] = useState(false);
  const [currentStation, setCurrentStation] = useState("");

  const handlePredict = async (sample: WaterSample) => {
    setLoading(true);
    setCurrentStation(sample.station);
    try {
      const r = await predictWaterQuality(sample);
      setResult(r);
      setHistory((h) => [
        { id: crypto.randomUUID(), station: sample.station, label: r.label, confidence: r.confidence, at: Date.now() },
        ...h,
      ]);
      toast.success(r.label === 0 ? "Nước phù hợp ✓" : "Cảnh báo: nước không phù hợp");
    } catch (err) {
      toast.error("Lỗi khi phân loại. Kiểm tra lại API model.");
      console.error(err);
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="min-h-screen">
      <Toaster richColors position="top-right" />

      {/* Hero */}
      <header className="relative overflow-hidden">
        <div className="absolute inset-0 bg-gradient-hero opacity-95" />
        <div className="absolute inset-0 bg-[url('data:image/svg+xml;utf8,<svg xmlns=%22http://www.w3.org/2000/svg%22 width=%2260%22 height=%2260%22><circle cx=%2230%22 cy=%2230%22 r=%221%22 fill=%22white%22 opacity=%220.15%22/></svg>')]" />

        <div className="relative mx-auto max-w-6xl px-6 py-16 sm:py-24">
          <div className="flex items-center gap-2 text-primary-foreground/90">
            <Sparkles className="h-4 w-4" />
            <span className="text-sm font-medium uppercase tracking-[0.2em]">
              AdaBoost · Water Quality AI
            </span>
          </div>

          <h1 className="mt-4 max-w-3xl text-4xl font-bold leading-tight text-primary-foreground sm:text-6xl">
            Phân loại chất lượng nước
            <span className="block text-aqua">nuôi tôm thông minh</span>
          </h1>

          <p className="mt-5 max-w-2xl text-lg text-primary-foreground/85">
            Nhập các thông số quan trắc — pH, DO, Ammonia, Nitrate, Nhiệt độ, Độ đục, Mangan —
            mô hình sẽ chuẩn đoán môi trường nước <strong>phù hợp</strong> hay{" "}
            <strong>không phù hợp</strong>.
          </p>

          <div className="mt-8 flex flex-wrap gap-6 text-primary-foreground/90">
            <Stat icon={Fish} label="Bảo vệ vật nuôi" value="24/7" />
            <Stat icon={Droplets} label="7 chỉ số" value="Realtime" />
            <Stat icon={Sparkles} label="Mô hình" value="AdaBoost" />
          </div>
        </div>

        <div className="absolute bottom-0 left-0 right-0 h-16 bg-gradient-to-t from-background to-transparent" />
      </header>

      {/* Main */}
      <main className="mx-auto max-w-6xl px-6 py-12">
        <div className="grid gap-6 lg:grid-cols-[1.6fr_1fr]">
          <div className="space-y-6">
            <WaterForm onPredict={handlePredict} loading={loading} />
            {result && (
              <div className="animate-in fade-in slide-in-from-bottom-4 duration-500">
                <p className="mb-3 text-sm text-muted-foreground">
                  Kết quả cho trạm <span className="font-semibold text-foreground">{currentStation}</span>
                </p>
                <ResultCard result={result} />
              </div>
            )}
          </div>

          <div className="space-y-6">
            <StatsPanel history={history} />

            <div className="rounded-2xl border border-border/60 bg-card/60 p-5 backdrop-blur">
              <h4 className="mb-2 font-semibold">📌 Hướng dẫn nhãn</h4>
              <ul className="space-y-2 text-sm text-muted-foreground">
                <li><strong className="text-foreground">0</strong> — Môi trường nước phù hợp để nuôi tôm</li>
                <li><strong className="text-foreground">1</strong> — Môi trường không phù hợp, cần xử lý</li>
              </ul>
            </div>
          </div>
        </div>
      </main>

      <footer className="border-t border-border/50 py-8 text-center text-sm text-muted-foreground">
        AquaSense © {new Date().getFullYear()} — Powered by AdaBoost Classifier
      </footer>
    </div>
  );
}

function Stat({ icon: Icon, label, value }: { icon: React.ElementType; label: string; value: string }) {
  return (
    <div className="flex items-center gap-3">
      <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-white/15 backdrop-blur">
        <Icon className="h-5 w-5" />
      </div>
      <div>
        <p className="text-xs uppercase tracking-wider opacity-75">{label}</p>
        <p className="font-semibold">{value}</p>
      </div>
    </div>
  );
}
