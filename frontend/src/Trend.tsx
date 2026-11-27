import {
  Area,
  AreaChart,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from "recharts";
import { useData } from "./api";
export function Trend({
  filters,
  enabled,
}: {
  filters: string;
  enabled: boolean;
}) {
  const q = useData<{ day: string; minutes: number }[]>(
    "/reports/activity-trend?" + filters,
    enabled,
  );
  return (
    <section>
      <header>
        <h2>Activity trend</h2>
        <small>Latest 30 recorded days</small>
      </header>
      {enabled &&
        (q.error ? (
          <p role="alert">{q.error.message}</p>
        ) : q.isPending ? (
          <p>Loading trend…</p>
        ) : q.data?.length ? (
          <ResponsiveContainer width="100%" height={180}>
            <AreaChart data={q.data}>
              <XAxis dataKey="day" tick={{ fontSize: 11 }} />
              <YAxis width={40} />
              <Tooltip />
              <Area
                dataKey="minutes"
                stroke="#167668"
                fill="#c5e6db"
                isAnimationActive={false}
              />
            </AreaChart>
          </ResponsiveContainer>
        ) : (
          <p>No recorded days in this period.</p>
        ))}
    </section>
  );
}
