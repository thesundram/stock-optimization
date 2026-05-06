'use client';

import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import {
  BarChart,
  Bar,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  ResponsiveContainer,
  Cell,
} from 'recharts';
import type { AreaSummary } from '@/lib/data';
import { formatCurrency } from '@/lib/data';

interface CostBreakdownChartProps {
  areas: AreaSummary[];
}

// Vibrant distinct colors for each area
const AREA_COLORS = [
  '#2563eb', // Blue - BF
  '#16a34a', // Green - SMS
  '#eab308', // Yellow - LRF
  '#ea580c', // Orange - CCM
  '#8b5cf6', // Purple - HRM
  '#ec4899', // Pink - CRM
];

export function CostBreakdownChart({ areas }: CostBreakdownChartProps) {
  const data = areas.map(area => ({
    name: area.area,
    fullName: area.name,
    value: area.totalValue,
  }));

  return (
    <Card className="flex flex-col h-full">
      <CardHeader className="flex-none px-4 pt-4 pb-3 border-b border-border">
        <CardTitle className="text-sm font-medium">Inventory Value by Area</CardTitle>
        <p className="text-xs text-muted-foreground mt-1">Distribution of stock value across plant</p>
      </CardHeader>
      
      {/* Legend */}
      <div className="flex-none px-4 py-3 border-b border-border bg-muted/30">
        <div className="flex flex-wrap items-center justify-center gap-x-3 gap-y-2">
          {data.map((entry, index) => (
            <div key={entry.name} className="flex items-center gap-1.5">
              <span 
                className="inline-block w-2.5 h-2.5 rounded-sm flex-shrink-0" 
                style={{ backgroundColor: AREA_COLORS[index % AREA_COLORS.length] }}
              />
              <span className="text-xs font-medium text-muted-foreground">{entry.name}</span>
            </div>
          ))}
        </div>
      </div>
      
      <CardContent className="flex-1 p-4 min-h-0">
        <div className="w-full h-[160px]">
          <ResponsiveContainer width="100%" height="100%">
            <BarChart
              data={data}
              layout="vertical"
              margin={{ top: 4, right: 8, left: 4, bottom: 4 }}
            >
              <CartesianGrid strokeDasharray="3 3" stroke="hsl(var(--border))" horizontal={true} vertical={false} />
              <XAxis 
                type="number"
                tick={{ fontSize: 10, fill: 'hsl(var(--muted-foreground))' }}
                tickLine={false}
                axisLine={false}
                tickFormatter={(value) => `${(value / 10000000).toFixed(0)}Cr`}
              />
              <YAxis 
                type="category"
                dataKey="name"
                tick={{ fontSize: 10, fill: 'hsl(var(--muted-foreground))' }}
                tickLine={false}
                axisLine={false}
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
                formatter={(value: number, _name: string, props: { payload: { fullName: string }}) => [
                  formatCurrency(value), 
                  props.payload.fullName
                ]}
                labelFormatter={() => ''}
              />
              <Bar dataKey="value" radius={[0, 4, 4, 0]} barSize={16}>
                {data.map((entry, index) => (
                  <Cell key={`cell-${entry.name}`} fill={AREA_COLORS[index % AREA_COLORS.length]} />
                ))}
              </Bar>
            </BarChart>
          </ResponsiveContainer>
        </div>
      </CardContent>
    </Card>
  );
}
