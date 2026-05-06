'use client';

import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import {
  LineChart,
  Line,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  ResponsiveContainer,
} from 'recharts';

interface ConsumptionChartProps {
  title?: string;
}

// Sample consumption data for the past 7 days
const consumptionData = [
  { date: '2026-03-18', bf: 18500, sms: 12200, hrm: 8400, crm: 4200 },
  { date: '2026-03-19', bf: 19200, sms: 11800, hrm: 8800, crm: 4100 },
  { date: '2026-03-20', bf: 18800, sms: 12500, hrm: 8200, crm: 4350 },
  { date: '2026-03-21', bf: 19500, sms: 12100, hrm: 8600, crm: 4280 },
  { date: '2026-03-22', bf: 18200, sms: 11900, hrm: 8100, crm: 4150 },
  { date: '2026-03-23', bf: 19800, sms: 12800, hrm: 8900, crm: 4400 },
  { date: '2026-03-24', bf: 9500, sms: 6200, hrm: 4300, crm: 2100 },
];

// Vibrant distinct colors for each area
const areaColors = [
  { key: 'bf', label: 'Blast Furnace', color: '#2563eb' },
  { key: 'sms', label: 'Steel Melting', color: '#16a34a' },
  { key: 'hrm', label: 'Hot Rolling', color: '#eab308' },
  { key: 'crm', label: 'Cold Rolling', color: '#ec4899' },
];

export function ConsumptionChart({ title = "Daily Consumption by Area" }: ConsumptionChartProps) {
  return (
    <Card className="flex flex-col h-full">
      <CardHeader className="flex-none px-4 pt-4 pb-3 border-b border-border">
        <CardTitle className="text-sm font-medium">{title}</CardTitle>
        <p className="text-xs text-muted-foreground mt-1">Material consumption trends (MT)</p>
      </CardHeader>
      
      {/* Legend - Separated from chart */}
      <div className="flex-none px-4 py-3 border-b border-border bg-muted/30">
        <div className="flex flex-wrap items-center justify-center gap-x-3 gap-y-2">
          {areaColors.map(({ key, label, color }) => (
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
      
      {/* Chart Container - Isolated with proper boundaries */}
      <CardContent className="flex-1 p-4 min-h-0">
        <div className="w-full h-[160px]">
          <ResponsiveContainer width="100%" height="100%">
            <LineChart
              data={consumptionData}
              margin={{ top: 8, right: 8, left: -8, bottom: 4 }}
            >
              <CartesianGrid 
                strokeDasharray="3 3" 
                stroke="hsl(var(--border))" 
                vertical={false} 
              />
              <XAxis 
                dataKey="date" 
                tick={{ fontSize: 10, fill: 'hsl(var(--muted-foreground))' }}
                tickLine={false}
                axisLine={false}
                tickFormatter={(value) => {
                  const date = new Date(value);
                  return `${date.getDate()}/${date.getMonth() + 1}`;
                }}
                interval="preserveStartEnd"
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
                  return date.toLocaleDateString('en-IN', { 
                    weekday: 'short', 
                    day: 'numeric', 
                    month: 'short' 
                  });
                }}
                formatter={(value: number, name: string) => {
                  const area = areaColors.find(a => a.key === name);
                  return [`${value.toLocaleString()} MT`, area?.label || name.toUpperCase()];
                }}
              />
              <Line
                type="monotone"
                dataKey="bf"
                name="bf"
                stroke="#2563eb"
                strokeWidth={2}
                dot={false}
                activeDot={{ r: 4, strokeWidth: 0, fill: '#2563eb' }}
              />
              <Line
                type="monotone"
                dataKey="sms"
                name="sms"
                stroke="#16a34a"
                strokeWidth={2}
                dot={false}
                activeDot={{ r: 4, strokeWidth: 0, fill: '#16a34a' }}
              />
              <Line
                type="monotone"
                dataKey="hrm"
                name="hrm"
                stroke="#eab308"
                strokeWidth={2}
                dot={false}
                activeDot={{ r: 4, strokeWidth: 0, fill: '#eab308' }}
              />
              <Line
                type="monotone"
                dataKey="crm"
                name="crm"
                stroke="#ec4899"
                strokeWidth={2}
                dot={false}
                activeDot={{ r: 4, strokeWidth: 0, fill: '#ec4899' }}
              />
            </LineChart>
          </ResponsiveContainer>
        </div>
      </CardContent>
    </Card>
  );
}
