'use client';

// Alerts Panel - Real-time alert management
import { useState, useEffect } from 'react';
import { AlertTriangle, AlertCircle, Info, Check, Clock } from 'lucide-react';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { ScrollArea } from '@/components/ui/scroll-area';
import { AlertDetailDialog } from './alert-detail-dialog';
import type { Alert } from '@/lib/data';

interface AlertsPanelProps {
  alerts: Alert[];
  onAcknowledge?: (alertId: string) => void;
}

function AlertIcon({ type }: { type: Alert['type'] }) {
  switch (type) {
    case 'critical':
      return <AlertTriangle className="h-4 w-4 text-destructive" />;
    case 'warning':
      return <AlertCircle className="h-4 w-4 text-warning" />;
    default:
      return <Info className="h-4 w-4 text-info" />;
  }
}

function formatTimestamp(timestamp: string, now: Date): string {
  const date = new Date(timestamp);
  const diffMs = now.getTime() - date.getTime();
  const diffHours = Math.floor(diffMs / (1000 * 60 * 60));
  const diffMins = Math.floor(diffMs / (1000 * 60));
  
  if (diffMins < 60) {
    return `${diffMins}m ago`;
  } else if (diffHours < 24) {
    return `${diffHours}h ago`;
  }
  return date.toLocaleDateString('en-IN', { day: 'numeric', month: 'short' });
}

// Client-only timestamp display to avoid hydration mismatch
function Timestamp({ timestamp }: { timestamp: string }) {
  const [displayTime, setDisplayTime] = useState<string>('');
  
  useEffect(() => {
    setDisplayTime(formatTimestamp(timestamp, new Date()));
  }, [timestamp]);
  
  // Return empty during SSR, show actual time after hydration
  if (!displayTime) return null;
  
  return <span>{displayTime}</span>;
}

export function AlertsPanel({ alerts, onAcknowledge }: AlertsPanelProps) {
  const [selectedAlert, setSelectedAlert] = useState<Alert | null>(null);
  const [dialogOpen, setDialogOpen] = useState(false);
  
  const criticalCount = alerts.filter(a => a.type === 'critical' && !a.acknowledged).length;
  
  const handleAlertClick = (alert: Alert) => {
    setSelectedAlert(alert);
    setDialogOpen(true);
  };
  
  const handleAcknowledge = (alertId: string) => {
    onAcknowledge?.(alertId);
    setDialogOpen(false);
  };
  
  return (
    <>
      <Card className="flex flex-col h-full">
        <CardHeader className="flex flex-row items-center justify-between p-4 pb-2">
          <div className="flex items-center gap-2">
            <CardTitle className="text-sm font-medium">Active Alerts</CardTitle>
            {criticalCount > 0 && (
              <Badge variant="destructive" className="text-[10px] px-1.5 py-0">
                {criticalCount} critical
              </Badge>
            )}
          </div>
          <Button variant="ghost" size="sm" className="text-xs text-muted-foreground">
            View All
          </Button>
        </CardHeader>
        <CardContent className="flex-1 p-0">
          <ScrollArea className="h-[280px]">
            <div className="space-y-1 p-4 pt-2">
              {alerts.map((alert) => (
                <div 
                  key={alert.id}
                  onClick={() => handleAlertClick(alert)}
                  className={`group flex gap-3 rounded-md p-3 transition-colors cursor-pointer hover:bg-secondary/50 ${
                    alert.acknowledged ? 'opacity-60' : ''
                  } ${
                    alert.type === 'critical' && !alert.acknowledged 
                      ? 'bg-destructive/10 border border-destructive/20' 
                      : ''
                  }`}
                >
                  <div className="mt-0.5">
                    <AlertIcon type={alert.type} />
                  </div>
                  <div className="flex-1 min-w-0">
                    <div className="flex items-start justify-between gap-2">
                      <p className="text-sm font-medium leading-tight">{alert.title}</p>
                      <Badge variant="outline" className="shrink-0 text-[10px] px-1.5 py-0">
                        {alert.area}
                      </Badge>
                    </div>
                    <p className="mt-1 text-xs text-muted-foreground line-clamp-2">
                      {alert.description}
                    </p>
                    <div className="mt-2 flex items-center justify-between">
                      <div className="flex items-center gap-1 text-xs text-muted-foreground">
                        <Clock className="h-3 w-3" />
                        <span suppressHydrationWarning><Timestamp timestamp={alert.timestamp} /></span>
                      </div>
                      {!alert.acknowledged && (
                        <Button 
                          variant="ghost" 
                          size="sm" 
                          className="h-6 text-xs opacity-0 group-hover:opacity-100 transition-opacity"
                          onClick={(e) => {
                            e.stopPropagation();
                            onAcknowledge?.(alert.id);
                          }}
                        >
                          <Check className="h-3 w-3 mr-1" />
                          Acknowledge
                        </Button>
                      )}
                    </div>
                  </div>
                </div>
              ))}
            </div>
          </ScrollArea>
        </CardContent>
      </Card>
      
      <AlertDetailDialog 
        alert={selectedAlert}
        open={dialogOpen}
        onOpenChange={setDialogOpen}
        onAcknowledge={handleAcknowledge}
      />
    </>
  );
}
