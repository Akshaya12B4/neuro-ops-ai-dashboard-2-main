'use client';

import { Machine } from '@/lib/types';
import {
  BarChart,
  Bar,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  Legend,
  ResponsiveContainer,
} from 'recharts';

interface HealthChartProps {
  machines: Machine[];
}

export function HealthChart({ machines }: HealthChartProps) {
  const data = machines.map((machine) => ({
    name: machine.name.split('-')[0],
    health: Math.round(machine.healthScore),
  }));

  const getBarColor = (value: number) => {
    if (value >= 80) return '#10b981';
    if (value >= 60) return '#f59e0b';
    return '#ef4444';
  };

  return (
    <div className="glass border border-slate-700/30 rounded-lg p-6">
      <h3 className="text-lg font-semibold text-foreground mb-4">Machine Health Score</h3>
      <ResponsiveContainer width="100%" height={300}>
        <BarChart data={data} margin={{ top: 5, right: 30, left: 0, bottom: 5 }}>
          <CartesianGrid strokeDasharray="3 3" stroke="rgba(148, 163, 184, 0.1)" />
          <XAxis dataKey="name" tick={{ fill: '#9ca3af', fontSize: 12 }} stroke="#64748b" />
          <YAxis tick={{ fill: '#9ca3af', fontSize: 12 }} stroke="#64748b" />
          <Tooltip
            contentStyle={{
              backgroundColor: '#1f2937',
              border: '1px solid #374151',
              borderRadius: '8px',
            }}
            labelStyle={{ color: '#e4e4e7' }}
            cursor={{ fill: 'rgba(16, 185, 129, 0.1)' }}
          />
          <Bar dataKey="health" fill="#10b981" radius={[8, 8, 0, 0]} />
        </BarChart>
      </ResponsiveContainer>
    </div>
  );
}
