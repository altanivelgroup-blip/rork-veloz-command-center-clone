import { useMemo } from "react";
import {
  Area,
  AreaChart,
  Bar,
  BarChart,
  CartesianGrid,
  Line,
  LineChart,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from "recharts";
import { TrendingUp, Truck, DollarSign, Gauge } from "lucide-react";
import { PageHeader } from "@/components/dashboard/PageHeader";
import { useOps } from "@/state/OpsContext";

const VOLUME = [
  { d: "Mon", ship: 18, del: 16 },
  { d: "Tue", ship: 22, del: 20 },
  { d: "Wed", ship: 25, del: 23 },
  { d: "Thu", ship: 21, del: 19 },
  { d: "Fri", ship: 28, del: 25 },
  { d: "Sat", ship: 24, del: 22 },
  { d: "Sun", ship: 27, del: 24 },
];

const ONTIME = [
  { d: "Mon", v: 91 },
  { d: "Tue", v: 93 },
  { d: "Wed", v: 89 },
  { d: "Thu", v: 94 },
  { d: "Fri", v: 96 },
  { d: "Sat", v: 92 },
  { d: "Sun", v: 95 },
];

const REVENUE = [
  { d: "W1", v: 184_200 },
  { d: "W2", v: 198_400 },
  { d: "W3", v: 212_900 },
  { d: "W4", v: 226_800 },
];

const Analytics = () => {
  const { shipments } = useOps();
  const avgRisk = useMemo(
    () => Math.round(shipments.reduce((s, x) => s + x.riskScore, 0) / shipments.length),
    [shipments]
  );

  return (
    <div className="flex min-w-0 flex-1 flex-col">
      <PageHeader
        eyebrow="Performance · 7-day window"
        title="Operations Analytics"
        description="Aggregated fleet performance, dispatch throughput, and revenue surface."
      />

      <div className="mb-3 grid grid-cols-2 gap-3 md:grid-cols-4">
        <Kpi label="On-Time Rate" value="94.2%" tone="emerald" Icon={TrendingUp} sub="+1.4% wow" />
        <Kpi label="Total Shipments" value="172" tone="cyan" Icon={Truck} sub="+12 wow" />
        <Kpi label="Avg Risk Score" value={String(avgRisk)} tone="amber" Icon={Gauge} sub="composite" />
        <Kpi label="Revenue" value="$822K" tone="cyan" Icon={DollarSign} sub="+8.4% wow" />
      </div>

      <div className="grid min-h-0 flex-1 grid-cols-1 gap-3 xl:grid-cols-2">
        <Card title="Dispatched vs Delivered" eyebrow="Throughput">
          <ResponsiveContainer width="100%" height="100%">
            <BarChart data={VOLUME}>
              <CartesianGrid strokeDasharray="3 3" stroke="hsl(210 40% 60% / 0.08)" />
              <XAxis dataKey="d" stroke="hsl(210 20% 70% / 0.5)" fontSize={10} />
              <YAxis stroke="hsl(210 20% 70% / 0.5)" fontSize={10} />
              <Tooltip
                contentStyle={{
                  background: "hsl(220 45% 8%)",
                  border: "1px solid hsl(210 40% 60% / 0.15)",
                  borderRadius: 8,
                  fontSize: 11,
                }}
              />
              <Bar dataKey="ship" fill="hsl(188 95% 55%)" radius={[6, 6, 0, 0]} />
              <Bar dataKey="del" fill="hsl(218 95% 65%)" radius={[6, 6, 0, 0]} />
            </BarChart>
          </ResponsiveContainer>
        </Card>

        <Card title="On-Time Performance" eyebrow="SLA · 7d">
          <ResponsiveContainer width="100%" height="100%">
            <AreaChart data={ONTIME}>
              <defs>
                <linearGradient id="otGrad" x1="0" y1="0" x2="0" y2="1">
                  <stop offset="0%" stopColor="hsl(145 70% 50%)" stopOpacity={0.55} />
                  <stop offset="100%" stopColor="hsl(145 70% 50%)" stopOpacity={0.0} />
                </linearGradient>
              </defs>
              <CartesianGrid strokeDasharray="3 3" stroke="hsl(210 40% 60% / 0.08)" />
              <XAxis dataKey="d" stroke="hsl(210 20% 70% / 0.5)" fontSize={10} />
              <YAxis domain={[80, 100]} stroke="hsl(210 20% 70% / 0.5)" fontSize={10} />
              <Tooltip
                contentStyle={{
                  background: "hsl(220 45% 8%)",
                  border: "1px solid hsl(210 40% 60% / 0.15)",
                  borderRadius: 8,
                  fontSize: 11,
                }}
              />
              <Area type="monotone" dataKey="v" stroke="hsl(145 70% 50%)" strokeWidth={2} fill="url(#otGrad)" />
            </AreaChart>
          </ResponsiveContainer>
        </Card>

        <Card title="Revenue Trend" eyebrow="Last 4 weeks">
          <ResponsiveContainer width="100%" height="100%">
            <LineChart data={REVENUE}>
              <CartesianGrid strokeDasharray="3 3" stroke="hsl(210 40% 60% / 0.08)" />
              <XAxis dataKey="d" stroke="hsl(210 20% 70% / 0.5)" fontSize={10} />
              <YAxis stroke="hsl(210 20% 70% / 0.5)" fontSize={10} tickFormatter={(v) => `$${Math.round(v / 1000)}k`} />
              <Tooltip
                contentStyle={{
                  background: "hsl(220 45% 8%)",
                  border: "1px solid hsl(210 40% 60% / 0.15)",
                  borderRadius: 8,
                  fontSize: 11,
                }}
                formatter={(v: number) => [`$${v.toLocaleString()}`, "Revenue"]}
              />
              <Line type="monotone" dataKey="v" stroke="hsl(188 95% 55%)" strokeWidth={2} dot={{ r: 3, fill: "hsl(188 95% 55%)" }} />
            </LineChart>
          </ResponsiveContainer>
        </Card>

        <Card title="Lane Distribution" eyebrow="Top corridors">
          <div className="h-full overflow-hidden p-4">
            <ul className="space-y-3">
              {[
                { lane: "LAX → PHX", v: 28, color: "hsl(188 95% 55%)" },
                { lane: "DAL → DEN", v: 22, color: "hsl(218 95% 65%)" },
                { lane: "ATL → MIA", v: 19, color: "hsl(145 70% 50%)" },
                { lane: "CHI → NYC", v: 17, color: "hsl(38 95% 58%)" },
                { lane: "SEA → SLC", v: 14, color: "hsl(272 80% 65%)" },
              ].map((l) => (
                <li key={l.lane}>
                  <div className="mb-1 flex justify-between text-[11px]">
                    <span className="text-white/80">{l.lane}</span>
                    <span className="font-mono text-white/55">{l.v} shipments</span>
                  </div>
                  <div className="h-2 overflow-hidden rounded-full bg-white/5">
                    <div
                      className="h-full rounded-full"
                      style={{
                        width: `${(l.v / 28) * 100}%`,
                        background: `linear-gradient(90deg, ${l.color}, hsl(0 0% 100% / 0.3))`,
                        boxShadow: `0 0 12px ${l.color}33`,
                      }}
                    />
                  </div>
                </li>
              ))}
            </ul>
          </div>
        </Card>
      </div>
    </div>
  );
};

function Card({ title, eyebrow, children }: { title: string; eyebrow: string; children: React.ReactNode }) {
  return (
    <div className="glass flex min-h-[260px] flex-col rounded-2xl">
      <div className="border-b border-white/5 px-4 py-3">
        <div className="text-[10px] font-mono uppercase tracking-[0.22em] text-cyan-300/80">{eyebrow}</div>
        <div className="text-sm font-semibold text-white">{title}</div>
      </div>
      <div className="min-h-0 flex-1 p-2">{children}</div>
    </div>
  );
}

function Kpi({
  label,
  value,
  tone,
  sub,
  Icon,
}: {
  label: string;
  value: string;
  tone: "emerald" | "cyan" | "amber";
  sub: string;
  Icon: typeof Truck;
}) {
  const map = {
    emerald: "text-emerald-300 ring-emerald-400/25",
    cyan: "text-cyan-300 ring-cyan-400/25",
    amber: "text-amber-300 ring-amber-400/25",
  } as const;
  return (
    <div className={`glass relative overflow-hidden rounded-xl p-3.5 ring-1 ${map[tone]}`}>
      <div className="flex items-center justify-between">
        <span className="text-[10px] font-mono uppercase tracking-[0.2em] text-white/45">{label}</span>
        <Icon className={`h-3.5 w-3.5 ${map[tone].split(" ")[0]}`} />
      </div>
      <div className={`mt-2 font-mono text-2xl font-semibold ${map[tone].split(" ")[0]}`}>{value}</div>
      <div className="mt-0.5 text-[10px] font-mono uppercase tracking-[0.18em] text-white/45">{sub}</div>
    </div>
  );
}

export default Analytics;
