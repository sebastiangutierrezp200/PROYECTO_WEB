"use client";
import {
  BarChart,
  Bar,
  XAxis,
  YAxis,
  Tooltip,
  ResponsiveContainer,
} from "recharts";
export default function ContentChart({
  data,
}: {
  data: { name: string; total: number }[];
}) {
  return (
    <div
      className="content-chart"
      role="img"
      aria-label={data.map((d) => `${d.name}: ${d.total}`).join(", ")}
    >
      <ResponsiveContainer width="100%" height={240}>
        <BarChart data={data}>
          <XAxis dataKey="name" tick={{ fontSize: 12 }} />
          <YAxis allowDecimals={false} />
          <Tooltip />
          <Bar
            dataKey="total"
            name="Registros"
            fill="#3178FF"
            radius={[5, 5, 0, 0]}
          />
        </BarChart>
      </ResponsiveContainer>
    </div>
  );
}
