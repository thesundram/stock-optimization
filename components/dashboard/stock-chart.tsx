'use client';

import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import {
  AreaChart,
  Area,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  ResponsiveContainer,
} from 'recharts';
import type { StockTrend } from '@/lib/data';

interface StockChartProps {
  data: StockTrend[];
  title: string;
  materialName: string;
}

// Vibrant distinct colors for metrics
const METRIC_COLORS = {
  consumption: '#dc2626',  // Red
  receipt: '#16a34a',      // Green
  closing: '#2563eb',      // Blue
};

const legendItems = [
  { key: 'consumption', label: 'Consumption', color: METRIC_COLORS.consumption },
  { key: 'receipt', label: 'Receipt', color: METRIC_COLORS.receipt },
  { key: 'closing', label: 'Closing Stock', color: METRIC_COLORS.closing },
];

export function StockChart({ data, title, materialName }: StockChartProps) {
  return (
    <Card className="flex flex-col">
      <CardHeader className="flex-none px-4 pt-4 pb-3 border-b border-border">
        <CardTitle className="text-sm font-medium">{title}</CardTitle>
        <p className="text-xs text-muted-foreground mt-1">{materialName} - Last 7 Days</p>
      </CardHeader>
      
      {/* Legend - Separated from chart */}
      <div className="flex-none px-4 py-3 border-b border-border bg-muted/30">
        <div className="flex flex-wrap items-center justify-center gap-x-4 gap-y-2">
          {legendItems.map(({ key, label, color }) => (
            <div key={key} className="flex items-center gap-1.5">
              <span 
                className="inline-block w-2.5 h-2.5 rounded-full flex-shrink-0" 
                style={{ backgroundColor: color }}
              />
              <span className="text-xs font-medium text-muted-foreground">{label}</span>
            </div>
          ))}
        </div>
      </div>
      
      <CardContent className="flex-1 p-4 min-h-0">
        <div className="w-full h-[200px]">
          <ResponsiveContainer width="100%" height="100%">
            <AreaChart
              data={data}
              margin={{ top: 8, right: 8, left: -8, bottom: 4 }}
            >
              <defs>
                <linearGradient id="colorConsumption" x1="0" y1="0" x2="0" y2="1">
                  <stop offset="5%" stopColor={METRIC_COLORS.consumption} stopOpacity={0.3}/>
                  <stop offset="95%" stopColor={METRIC_COLORS.consumption} stopOpacity={0}/>
                </linearGradient>
                <linearGradient id="colorReceipt" x1="0" y1="0" x2="0" y2="1">
                  <stop offset="5%" stopColor={METRIC_COLORS.receipt} stopOpacity={0.3}/>
                  <stop offset="95%" stopColor={METRIC_COLORS.receipt} stopOpacity={0}/>
                </linearGradient>
                <linearGradient id="colorClosing" x1="0" y1="0" x2="0" y2="1">
                  <stop offset="5%" stopColor={METRIC_COLORS.closing} stopOpacity={0.3}/>
                  <stop offset="95%" stopColor={METRIC_COLORS.closing} stopOpacity={0}/>
                </linearGradient>
              </defs>
              <CartesianGrid strokeDasharray="3 3" stroke="hsl(var(--border))" vertical={false} />
              <XAxis 
                dataKey="date" 
                tick={{ fontSize: 10, fill: 'hsl(var(--muted-foreground))' }}
                tickLine={false}
                axisLine={false}
                tickFormatter={(value) => {
                  const date = new Date(value);
                  return `${date.getDate()}/${date.getMonth() + 1}`;
                }}
              />
              <YAxis 
                tick={{ fontSize: 10, fill: 'hsl(var(--muted-foreground))' }}
                tickLine={false}
                axisLine={false}
                tickFormatter={(value) => `${(value / 1000).toFixed(0)}K`}
                width={32}
              />
              <Tooltip 
                contentStyle={{
                  backgroundColor: 'hsl(var(--card))',
                  border: '1px solid hsl(var(--border))',
                  borderRadius: '6px',
                  fontSize: '11px',
                  padding: '8px 12px',
                  boxShadow: '0 4px 12px rgba(0,0,0,0.15)',
                }}
                labelFormatter={(value) => {
                  const date = new Date(value);
                  return date.toLocaleDateString('en-IN', { weekday: 'short', day: 'numeric', month: 'short' });
                }}
                formatter={(value: number) => [value.toLocaleString() + ' MT', '']}
              />
              <Area
                type="monotone"
                dataKey="consumption"
                name="Consumption"
                stroke={METRIC_COLORS.consumption}
                fillOpacity={1}
                fill="url(#colorConsumption)"
                strokeWidth={2}
              />
              <Area
                type="monotone"
                dataKey="receipt"
                name="Receipt"
                stroke={METRIC_COLORS.receipt}
                fillOpacity={1}
                fill="url(#colorReceipt)"
                strokeWidth={2}
              />
              <Area
                type="monotone"
                dataKey="closing"
                name="Closing Stock"
                stroke={METRIC_COLORS.closing}
                fillOpacity={1}
                fill="url(#colorClosing)"
                strokeWidth={2}
              />
            </AreaChart>
          </ResponsiveContainer>
        </div>
      </CardContent>
    </Card>
  );
}
