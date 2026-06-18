'use client';

import { TelemetryPoint } from '@/lib/types';
import {
  LineChart,
  Line,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  Legend,
  ResponsiveContainer,
} from 'recharts';

interface TemperatureChartProps {
  data: TelemetryPoint[];
  machines: any[];
}

export function TemperatureChart({ data, machines }: TemperatureChartProps) {
  if (!data || data.length === 0) {
    return (
      <div className="w-full h-80 flex items-center justify-center bg-slate-800/30 rounded-lg border border-slate-700/30">
        <p className="text-muted-foreground">Loading chart...</p>
      </div>
    );
  }

  const colors = ['#10b981', '#f59e0b', '#ef4444', '#3b82f6', '#8b5cf6', '#06b6d4', '#ec4899', '#f97316'];

  return (
    <div className="glass border border-slate-700/30 rounded-lg p-6">
      <h3 className="text-lg font-semibold text-foreground mb-4">Temperature Trends</h3>
      <ResponsiveContainer width="100%" height={300}>
        <LineChart data={data} margin={{ top: 5, right: 30, left: 0, bottom: 5 }}>
          <CartesianGrid strokeDasharray="3 3" stroke="rgba(148, 163, 184, 0.1)" />
          <XAxis
            dataKey="timestamp"
            tick={{ fill: '#9ca3af', fontSize: 12 }}
            stroke="#64748b"
          />
          <YAxis tick={{ fill: '#9ca3af', fontSize: 12 }} stroke="#64748b" label={{ value: '°C', angle: -90, position: 'insideLeft' }} />
          <Tooltip
            contentStyle={{
              backgroundColor: '#1f2937',
              border: '1px solid #374151',
              borderRadius: '8px',
            }}
            labelStyle={{ color: '#e4e4e7' }}
          />
          <Legend
            wrapperStyle={{ paddingTop: '20px' }}
            iconType="line"
          />
          {machines.slice(0, 3).map((machine, index) => (
            <Line
              key={machine.id}
              type="monotone"
              dataKey={machine.id}
              stroke={colors[index]}
              dot={false}
              strokeWidth={2}
              isAnimationActive={false}
              name={machine.name}
            />
          ))}
        </LineChart>
      </ResponsiveContainer>
    </div>
  );
}
