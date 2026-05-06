'use client';

import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import {
  PieChart,
  Pie,
  Cell,
  ResponsiveContainer,
  Tooltip,
} from 'recharts';
import type { Material } from '@/lib/data';

interface StockHealthGaugeProps {
  materials: Material[];
}

// Vibrant distinct colors for each status
const STATUS_COLORS = {
  optimal: '#16a34a',   // Green
  low: '#eab308',       // Yellow/Amber
  critical: '#dc2626',  // Red
  excess: '#2563eb',    // Blue
};

export function StockHealthGauge({ materials }: StockHealthGaugeProps) {
  const statusCounts = {
    optimal: materials.filter(m => m.status === 'optimal').length,
    low: materials.filter(m => m.status === 'low').length,
    critical: materials.filter(m => m.status === 'critical').length,
    excess: materials.filter(m => m.status === 'excess').length,
  };

  const data = [
    { name: 'Optimal', value: statusCounts.optimal, color: STATUS_COLORS.optimal },
    { name: 'Low', value: statusCounts.low, color: STATUS_COLORS.low },
    { name: 'Critical', value: statusCounts.critical, color: STATUS_COLORS.critical },
    { name: 'Excess', value: statusCounts.excess, color: STATUS_COLORS.excess },
  ].filter(d => d.value > 0);

  const total = materials.length;
  const healthyPercentage = Math.round((statusCounts.optimal / total) * 100);

  return (
    <Card className="flex flex-col h-full">
      <CardHeader className="flex-none px-4 pt-4 pb-3 border-b border-border">
        <CardTitle className="text-sm font-medium">Stock Status Distribution</CardTitle>
        <p className="text-xs text-muted-foreground mt-1">{total} materials tracked</p>
      </CardHeader>
      
      {/* Legend */}
      <div className="flex-none px-4 py-3 border-b border-border bg-muted/30">
        <div className="flex flex-wrap items-center justify-center gap-x-4 gap-y-2">
          {data.map((entry) => (
            <div key={entry.name} className="flex items-center gap-1.5">
              <span 
                className="inline-block w-2.5 h-2.5 rounded-full flex-shrink-0" 
                style={{ backgroundColor: entry.color }}
              />
              <span className="text-xs font-medium text-muted-foreground">
                {entry.name} ({entry.value})
              </span>
            </div>
          ))}
        </div>
      </div>
      
      <CardContent className="flex-1 p-4 min-h-0">
        <div className="w-full h-[160px] relative">
          <ResponsiveContainer width="100%" height="100%">
            <PieChart>
              <Pie
                data={data}
                cx="50%"
                cy="50%"
                innerRadius={45}
                outerRadius={65}
                paddingAngle={3}
                dataKey="value"
                strokeWidth={0}
              >
                {data.map((entry) => (
                  <Cell key={`cell-${entry.name}`} fill={entry.color} />
                ))}
              </Pie>
              <Tooltip 
                contentStyle={{
                  backgroundColor: 'hsl(var(--card))',
                  border: '1px solid hsl(var(--border))',
                  borderRadius: '6px',
                  fontSize: '11px',
                  padding: '8px 12px',
                  boxShadow: '0 4px 12px rgba(0,0,0,0.15)',
                }}
                formatter={(value: number, name: string) => [`${value} items`, name]}
              />
            </PieChart>
          </ResponsiveContainer>
          {/* Center text */}
          <div className="absolute inset-0 flex items-center justify-center pointer-events-none">
            <div className="text-center">
              <p className="text-2xl font-bold">{healthyPercentage}%</p>
              <p className="text-xs text-muted-foreground">Healthy</p>
            </div>
          </div>
        </div>
      </CardContent>
    </Card>
  );
}
