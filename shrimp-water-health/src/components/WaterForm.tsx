import { useState } from "react";
import { Card } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Button } from "@/components/ui/button";
import { Droplets, Thermometer, Wind, FlaskConical, Activity, Eye, Atom, Beaker } from "lucide-react";
import type { WaterSample } from "@/lib/predict";

interface Props {
  onPredict: (sample: WaterSample) => void;
  loading?: boolean;
}

const FIELDS = [
  { key: "nitrate", label: "Nitrate", unit: "PPM", icon: FlaskConical, default: "18.3" },
  { key: "ph", label: "pH", unit: "", icon: Beaker, default: "7.5" },
  { key: "ammonia", label: "Ammonia", unit: "mg/l", icon: Atom, default: "0.05" },
  { key: "temp", label: "Nhiệt độ", unit: "°C", icon: Thermometer, default: "28" },
  { key: "do", label: "DO", unit: "mg/l", icon: Wind, default: "6.5" },
  { key: "turbidity", label: "Độ đục", unit: "NTU", icon: Eye, default: "25" },
  { key: "manganese", label: "Mangan", unit: "mg/l", icon: Activity, default: "0.3" },
] as const;

export function WaterForm({ onPredict, loading }: Props) {
  const [station, setStation] = useState("station1");
  const [date, setDate] = useState(new Date().toISOString().slice(0, 10));
  const [time, setTime] = useState("08:00");
  const [values, setValues] = useState<Record<string, string>>(
    Object.fromEntries(FIELDS.map((f) => [f.key, f.default]))
  );

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    onPredict({
      station,
      date,
      time,
      nitrate: parseFloat(values.nitrate),
      ph: parseFloat(values.ph),
      ammonia: parseFloat(values.ammonia),
      temp: parseFloat(values.temp),
      do: parseFloat(values.do),
      turbidity: parseFloat(values.turbidity),
      manganese: parseFloat(values.manganese),
    });
  };

  return (
    <Card className="bg-gradient-card border-border/60 p-8 shadow-soft">
      <form onSubmit={handleSubmit} className="space-y-6">
        <div className="flex items-center gap-3 pb-2">
          <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-gradient-hero shadow-glow">
            <Droplets className="h-5 w-5 text-primary-foreground" />
          </div>
          <div>
            <h2 className="text-xl font-semibold">Thông số mẫu nước</h2>
            <p className="text-sm text-muted-foreground">Nhập dữ liệu quan trắc để phân loại</p>
          </div>
        </div>

        <div className="grid grid-cols-1 gap-4 sm:grid-cols-3">
          <div className="space-y-2">
            <Label htmlFor="station">Trạm</Label>
            <Input id="station" value={station} onChange={(e) => setStation(e.target.value)} />
          </div>
          <div className="space-y-2">
            <Label htmlFor="date">Ngày</Label>
            <Input id="date" type="date" value={date} onChange={(e) => setDate(e.target.value)} />
          </div>
          <div className="space-y-2">
            <Label htmlFor="time">Giờ</Label>
            <Input id="time" type="time" value={time} onChange={(e) => setTime(e.target.value)} />
          </div>
        </div>

        <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-3">
          {FIELDS.map((f) => {
            const Icon = f.icon;
            return (
              <div key={f.key} className="space-y-2">
                <Label htmlFor={f.key} className="flex items-center gap-2">
                  <Icon className="h-3.5 w-3.5 text-ocean" />
                  {f.label} {f.unit && <span className="text-muted-foreground">({f.unit})</span>}
                </Label>
                <Input
                  id={f.key}
                  type="number"
                  step="any"
                  required
                  value={values[f.key]}
                  onChange={(e) => setValues({ ...values, [f.key]: e.target.value })}
                />
              </div>
            );
          })}
        </div>

        <Button
          type="submit"
          disabled={loading}
          className="w-full bg-gradient-hero text-primary-foreground shadow-glow hover:opacity-90 h-12 text-base font-semibold"
        >
          {loading ? "Đang phân tích..." : "🔬 Phân loại chất lượng nước"}
        </Button>
      </form>
    </Card>
  );
}
