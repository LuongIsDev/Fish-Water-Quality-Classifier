import { Card } from "@/components/ui/card";
import { TrendingUp } from "lucide-react";

export interface HistoryEntry {
  id: string;
  station: string;
  label: 0 | 1;
  confidence: number;
  at: number;
}

export function StatsPanel({ history }: { history: HistoryEntry[] }) {
  const total = history.length;
  const good = history.filter((h) => h.label === 0).length;
  const bad = total - good;
  const goodPct = total ? Math.round((good / total) * 100) : 0;
  const badPct = total ? 100 - goodPct : 0;

  return (
    <Card className="bg-gradient-card p-6 shadow-soft">
      <div className="mb-5 flex items-center gap-2">
        <TrendingUp className="h-5 w-5 text-ocean" />
        <h3 className="font-semibold">Tỉ lệ phân loại</h3>
        <span className="ml-auto text-sm text-muted-foreground">{total} mẫu</span>
      </div>

      {total === 0 ? (
        <p className="py-8 text-center text-sm text-muted-foreground">
          Chưa có dữ liệu. Hãy phân loại mẫu đầu tiên!
        </p>
      ) : (
        <>
          <div className="mb-4 flex h-3 overflow-hidden rounded-full bg-muted">
            <div className="bg-gradient-success transition-all" style={{ width: `${goodPct}%` }} />
            <div className="bg-gradient-danger transition-all" style={{ width: `${badPct}%` }} />
          </div>

          <div className="grid grid-cols-2 gap-3">
            <div className="rounded-xl border border-border/50 bg-success/10 p-4">
              <div className="flex items-baseline justify-between">
                <span className="text-xs font-medium uppercase tracking-wider text-success-foreground/80">
                  Phù hợp (0)
                </span>
                <span className="text-2xl font-bold" style={{ color: "var(--success)" }}>
                  {goodPct}%
                </span>
              </div>
              <p className="mt-1 text-sm text-muted-foreground">{good} mẫu</p>
            </div>
            <div className="rounded-xl border border-border/50 bg-destructive/10 p-4">
              <div className="flex items-baseline justify-between">
                <span className="text-xs font-medium uppercase tracking-wider text-destructive/80">
                  Không phù hợp (1)
                </span>
                <span className="text-2xl font-bold text-destructive">{badPct}%</span>
              </div>
              <p className="mt-1 text-sm text-muted-foreground">{bad} mẫu</p>
            </div>
          </div>

          <div className="mt-5 space-y-2">
            <p className="text-xs font-semibold uppercase tracking-wider text-muted-foreground">
              Lịch sử gần đây
            </p>
            <div className="max-h-48 space-y-1.5 overflow-y-auto">
              {history.slice(0, 8).map((h) => (
                <div
                  key={h.id}
                  className="flex items-center justify-between rounded-lg border border-border/40 bg-background/60 px-3 py-2 text-sm"
                >
                  <span className="font-medium">{h.station}</span>
                  <div className="flex items-center gap-2">
                    <span className="text-xs text-muted-foreground">
                      {Math.round(h.confidence * 100)}%
                    </span>
                    <span
                      className={`rounded-full px-2 py-0.5 text-xs font-semibold ${
                        h.label === 0
                          ? "bg-success/20 text-success-foreground"
                          : "bg-destructive/20 text-destructive"
                      }`}
                      style={h.label === 0 ? { color: "var(--success)" } : undefined}
                    >
                      {h.label === 0 ? "Phù hợp" : "Không phù hợp"}
                    </span>
                  </div>
                </div>
              ))}
            </div>
          </div>
        </>
      )}
    </Card>
  );
}
