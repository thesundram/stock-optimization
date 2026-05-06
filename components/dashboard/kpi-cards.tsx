'use client';

import { TrendingUp, TrendingDown, AlertTriangle, Package, IndianRupee, Activity } from 'lucide-react';
import { Card, CardContent } from '@/components/ui/card';

interface KPICardProps {
  title: string;
  value: string;
  subtitle?: string;
  trend?: 'up' | 'down' | 'neutral';
  trendValue?: string;
  icon: React.ReactNode;
  variant?: 'default' | 'success' | 'warning' | 'critical';
}

function KPICard({ title, value, subtitle, trend, trendValue, icon, variant = 'default' }: KPICardProps) {
  const variantStyles = {
    default: 'bg-card',
    success: 'bg-card border-l-2 border-l-success',
    warning: 'bg-card border-l-2 border-l-warning',
    critical: 'bg-card border-l-2 border-l-destructive',
  };

  return (
    <Card className={variantStyles[variant]}>
      <CardContent className="p-4">
        <div className="flex items-start justify-between">
          <div className="flex flex-col gap-1">
            <span className="text-xs font-medium text-muted-foreground uppercase tracking-wide">
              {title}
            </span>
            <span className="text-2xl font-semibold tracking-tight">{value}</span>
            {subtitle && (
              <span className="text-xs text-muted-foreground">{subtitle}</span>
            )}
          </div>
          <div className="flex flex-col items-end gap-2">
            <div className="flex h-9 w-9 items-center justify-center rounded-md bg-secondary">
              {icon}
            </div>
            {trend && trendValue && (
              <div className={`flex items-center gap-1 text-xs ${
                trend === 'up' ? 'text-success' : trend === 'down' ? 'text-destructive' : 'text-muted-foreground'
              }`}>
                {trend === 'up' ? (
                  <TrendingUp className="h-3 w-3" />
                ) : trend === 'down' ? (
                  <TrendingDown className="h-3 w-3" />
                ) : null}
                <span>{trendValue}</span>
              </div>
            )}
          </div>
        </div>
      </CardContent>
    </Card>
  );
}

interface KPICardsProps {
  stockHealth: number;
  totalValue: string;
  criticalItems: number;
  avgDOI: number;
}

export function KPICards({ stockHealth, totalValue, criticalItems, avgDOI }: KPICardsProps) {
  // Health indicator: Green >= 90%, Yellow >= 75%, Red < 75%
  const healthVariant = stockHealth >= 90 ? 'success' : stockHealth >= 75 ? 'warning' : 'critical';
  
  return (
    <div className="grid grid-cols-2 gap-3 lg:grid-cols-4">
      <KPICard
        title="Stock Health Index"
        value={`${stockHealth}%`}
        subtitle="Plant-wide average"
        trend={stockHealth >= 80 ? 'up' : 'down'}
        trendValue={stockHealth >= 80 ? '+2.3% vs last week' : '-1.5% vs last week'}
        icon={<Activity className="h-4 w-4 text-primary" />}
        variant={healthVariant}
      />
      <KPICard
        title="Total Inventory Value"
        value={totalValue}
        subtitle="Across all areas"
        trend="neutral"
        trendValue="On target"
        icon={<IndianRupee className="h-4 w-4 text-muted-foreground" />}
      />
      <KPICard
        title="Critical Items"
        value={criticalItems.toString()}
        subtitle="Requires immediate action"
        icon={<AlertTriangle className="h-4 w-4 text-destructive" />}
        variant={criticalItems > 0 ? 'critical' : 'success'}
      />
      <KPICard
        title="Avg Days of Inventory"
        value={`${avgDOI} days`}
        subtitle="Weighted by value"
        trend="up"
        trendValue="+0.5 days"
        icon={<Package className="h-4 w-4 text-muted-foreground" />}
      />
    </div>
  );
}
