import React, { useEffect, useMemo, useState } from "react";
import { createRoot } from "react-dom/client";
import {
  CartesianGrid,
  Legend,
  Line,
  LineChart,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from "recharts";

type DailyUsageStat = {
  date: string;
  runs: number;
  total: number;
  input: number;
  output: number;
  reasoning: number;
};

const fmt = new Intl.NumberFormat();

function formatNumber(n: number) {
  return fmt.format(n);
}

async function fetchDaily(days: number): Promise<DailyUsageStat[]> {
  const url = new URL("/api/daily", window.location.origin);
  if (Number.isFinite(days) && days > 0) url.searchParams.set("days", String(days));
  const res = await fetch(url.toString(), { headers: { accept: "application/json" } });
  if (!res.ok) throw new Error(`HTTP ${res.status}`);
  const json = await res.json();
  return Array.isArray(json) ? (json as DailyUsageStat[]) : [];
}

function Chart({ data }: { data: DailyUsageStat[] }) {
  return (
    <ResponsiveContainer>
      <LineChart data={data} margin={{ top: 16, right: 12, left: 4, bottom: 8 }}>
        <CartesianGrid strokeDasharray="3 3" />
        <XAxis dataKey="date" tick={{ fontSize: 12 }} />
        <YAxis
          tick={{ fontSize: 12 }}
          tickFormatter={(v: number) => (v >= 1000 ? `${Math.round(v / 1000)}k` : String(v))}
        />
        <Tooltip formatter={(value) => formatNumber(Number(value))} />
        <Legend wrapperStyle={{ fontSize: 12 }} />
        <Line type="monotone" dataKey="total" name="total" stroke="#111827" strokeWidth={2} dot={false} />
        <Line type="monotone" dataKey="input" name="input" stroke="#2563eb" strokeWidth={2} dot={false} />
        <Line type="monotone" dataKey="output" name="output" stroke="#16a34a" strokeWidth={2} dot={false} />
      </LineChart>
    </ResponsiveContainer>
  );
}

function Table({ data }: { data: DailyUsageStat[] }) {
  return (
    <table>
      <thead>
        <tr>
          <th>date</th>
          <th>runs</th>
          <th>total</th>
          <th>input</th>
          <th>output</th>
          <th>reasoning</th>
        </tr>
      </thead>
      <tbody>
        {data.map((row) => (
          <tr key={row.date}>
            <td>{row.date}</td>
            <td>{formatNumber(row.runs)}</td>
            <td>{formatNumber(row.total)}</td>
            <td>{formatNumber(row.input)}</td>
            <td>{formatNumber(row.output)}</td>
            <td>{formatNumber(row.reasoning)}</td>
          </tr>
        ))}
      </tbody>
    </table>
  );
}

function App() {
  const initialDays = useMemo(() => {
    const params = new URLSearchParams(window.location.search);
    const daysStr = params.get("days") || "30";
    const n = Number.parseInt(daysStr, 10);
    return Number.isFinite(n) && n > 0 ? n : 30;
  }, []);

  const [days, setDays] = useState<number>(initialDays);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [data, setData] = useState<DailyUsageStat[]>([]);

  async function load() {
    setLoading(true);
    setError("");
    try {
      const rows = await fetchDaily(days);
      setData(rows);
    } catch (e: any) {
      setError(e?.message ?? String(e));
      setData([]);
    } finally {
      setLoading(false);
    }
  }

  useEffect(() => {
    void load();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  return (
    <div className="wrap">
      <div className="header">
        <div>
          <h1>Codex Usage Monitor</h1>
          <div className="muted">
            Reads daily CSV from <code>~/code/zzp/codex-usage-monitor/artifacts</code>
          </div>
        </div>
        <div className="controls">
          <span className="muted">days</span>
          <input
            value={String(days)}
            onChange={(e) => setDays(Number.parseInt(e.target.value || "0", 10) || 0)}
            inputMode="numeric"
          />
          <button onClick={() => void load()}>reload</button>
          {loading ? (
            <span className="muted">loading…</span>
          ) : error ? (
            <span className="err">error: {error}</span>
          ) : (
            <span className="ok">days: {data.length}</span>
          )}
        </div>
      </div>

      <div className="card" style={{ height: 360 }}>
        <div style={{ width: "100%", height: "100%" }}>
          <Chart data={data} />
        </div>
      </div>

      <div className="card">
        <div className="muted" style={{ marginBottom: 8 }}>
          {error ? `Failed to load /api/daily: ${error}` : loading ? "Loading…" : `Loaded ${data.length} day(s).`}
        </div>
        <Table data={data} />
      </div>
    </div>
  );
}

const el = document.getElementById("root");
if (!el) throw new Error("Missing #root element");
createRoot(el).render(<App />);
