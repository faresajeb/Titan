import { Area, AreaChart, CartesianGrid, ResponsiveContainer, Tooltip, XAxis, YAxis } from 'recharts';
import type { ThemeName } from '../types';

interface Props {
  data: { day: string; minutes: number }[];
  title: string;
  theme: ThemeName;
}

export default function WeeklyChart({ data, title, theme }: Props) {
  const dark = theme === 'dark';
  const axis = dark ? '#64748b' : '#64748b';
  const grid = dark ? '#1e293b' : '#e2e8f0';
  const tooltipBg = dark ? '#0f172a' : '#ffffff';
  const tooltipBorder = dark ? '#334155' : '#cbd5e1';
  const tooltipText = dark ? '#e2e8f0' : '#0f172a';
  const maxMinutes = Math.max(80, ...data.map((d) => d.minutes));
  const yMax = Math.ceil(maxMinutes / 20) * 20;
  const ticks = Array.from({ length: yMax / 20 + 1 }, (_, i) => i * 20);

  return (
    <div className="rounded-2xl border border-line/60 bg-surface p-5">
      <h2 className="mb-4 text-base font-bold text-ink">{title}</h2>
      <div className="h-64 w-full">
        <ResponsiveContainer width="100%" height="100%">
          <AreaChart data={data} margin={{ top: 8, right: 8, bottom: 0, left: -12 }}>
            <defs>
              <linearGradient id="titanGreen" x1="0" y1="0" x2="0" y2="1">
                <stop offset="0%" stopColor="#10b981" stopOpacity={0.45} />
                <stop offset="100%" stopColor="#10b981" stopOpacity={0} />
              </linearGradient>
            </defs>
            <CartesianGrid strokeDasharray="4 4" stroke={grid} vertical={false} />
            <XAxis dataKey="day" stroke={axis} fontSize={12} tickLine={false} axisLine={false} dy={6} />
            <YAxis
              domain={[0, yMax]}
              ticks={ticks}
              tickFormatter={(v) => `${v}m`}
              stroke={axis}
              fontSize={12}
              tickLine={false}
              axisLine={false}
            />
            <Tooltip
              cursor={{ stroke: '#10b981', strokeDasharray: '4 4' }}
              contentStyle={{
                background: tooltipBg,
                border: `1px solid ${tooltipBorder}`,
                borderRadius: 8,
                color: tooltipText,
              }}
              labelStyle={{ color: dark ? '#94a3b8' : '#475569' }}
            />
            <Area
              type="monotone"
              dataKey="minutes"
              stroke="#10b981"
              strokeWidth={3}
              fill="url(#titanGreen)"
              dot={false}
              activeDot={{ r: 4, fill: '#10b981' }}
            />
          </AreaChart>
        </ResponsiveContainer>
      </div>
    </div>
  );
}
