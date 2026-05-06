'use client';

import { useState, useEffect } from 'react';
import { AlertTriangle, AlertCircle, Info, Clock, MapPin, Package, TrendingDown, Check, X } from 'lucide-react';
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
} from '@/components/ui/dialog';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { Separator } from '@/components/ui/separator';
import type { Alert, Material } from '@/lib/data';
import { materials, formatCurrency, formatQuantity } from '@/lib/data';

interface AlertDetailDialogProps {
  alert: Alert | null;
  open: boolean;
  onOpenChange: (open: boolean) => void;
  onAcknowledge: (alertId: string) => void;
}

function AlertIcon({ type, size = 'md' }: { type: Alert['type']; size?: 'sm' | 'md' | 'lg' }) {
  const sizeClasses = {
    sm: 'h-4 w-4',
    md: 'h-5 w-5',
    lg: 'h-6 w-6',
  };
  
  switch (type) {
    case 'critical':
      return <AlertTriangle className={`${sizeClasses[size]} text-destructive`} />;
    case 'warning':
      return <AlertCircle className={`${sizeClasses[size]} text-warning`} />;
    default:
      return <Info className={`${sizeClasses[size]} text-info`} />;
  }
}

function formatTimestamp(timestamp: string): string {
  const date = new Date(timestamp);
  return date.toLocaleString('en-IN', {
    weekday: 'short',
    day: 'numeric',
    month: 'short',
    year: 'numeric',
    hour: '2-digit',
    minute: '2-digit',
  });
}

// Client-only timestamp to avoid hydration mismatch
function FormattedTime({ timestamp }: { timestamp: string }) {
  const [displayTime, setDisplayTime] = useState<string>('');
  
  useEffect(() => {
    setDisplayTime(formatTimestamp(timestamp));
  }, [timestamp]);
  
  if (!displayTime) return <span className="text-muted-foreground">Loading...</span>;
  
  return <span>{displayTime}</span>;
}

export function AlertDetailDialog({ alert, open, onOpenChange, onAcknowledge }: AlertDetailDialogProps) {
  if (!alert) return null;
  
  const relatedMaterial = alert.materialId 
    ? materials.find(m => m.id === alert.materialId) 
    : null;

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="sm:max-w-[500px]">
        <DialogHeader>
          <div className="flex items-start gap-3">
            <div className={`flex h-10 w-10 shrink-0 items-center justify-center rounded-full ${
              alert.type === 'critical' ? 'bg-destructive/20' :
              alert.type === 'warning' ? 'bg-warning/20' : 'bg-info/20'
            }`}>
              <AlertIcon type={alert.type} size="lg" />
            </div>
            <div className="flex-1">
              <DialogTitle className="text-lg">{alert.title}</DialogTitle>
              <DialogDescription className="mt-1">
                {alert.description}
              </DialogDescription>
            </div>
          </div>
        </DialogHeader>
        
        <div className="space-y-4">
          {/* Alert metadata */}
          <div className="flex flex-wrap gap-4 text-sm">
            <div className="flex items-center gap-2 text-muted-foreground">
              <Clock className="h-4 w-4" />
              <FormattedTime timestamp={alert.timestamp} />
            </div>
            <div className="flex items-center gap-2 text-muted-foreground">
              <MapPin className="h-4 w-4" />
              <Badge variant="outline">{alert.area}</Badge>
            </div>
            <Badge 
              variant={alert.type === 'critical' ? 'destructive' : 'outline'}
              className={alert.type === 'warning' ? 'border-warning text-warning' : ''}
            >
              {alert.type.charAt(0).toUpperCase() + alert.type.slice(1)}
            </Badge>
          </div>
          
          {/* Related material info */}
          {relatedMaterial && (
            <>
              <Separator />
              <div className="space-y-3">
                <h4 className="text-sm font-medium flex items-center gap-2">
                  <Package className="h-4 w-4" />
                  Related Material
                </h4>
                <div className="rounded-md border p-3">
                  <div className="flex items-start justify-between">
                    <div>
                      <p className="font-medium">{relatedMaterial.name}</p>
                      <p className="text-xs text-muted-foreground">{relatedMaterial.id} | {relatedMaterial.category}</p>
                    </div>
                    <Badge 
                      variant={relatedMaterial.status === 'critical' ? 'destructive' : 'outline'}
                      className={relatedMaterial.status === 'low' ? 'border-warning text-warning' : ''}
                    >
                      {relatedMaterial.status}
                    </Badge>
                  </div>
                  
                  <div className="mt-3 grid grid-cols-3 gap-4 text-xs">
                    <div>
                      <p className="text-muted-foreground">Current Stock</p>
                      <p className="font-medium">{formatQuantity(relatedMaterial.currentStock, relatedMaterial.unit)}</p>
                    </div>
                    <div>
                      <p className="text-muted-foreground">Minimum</p>
                      <p className="font-medium">{formatQuantity(relatedMaterial.minStock, relatedMaterial.unit)}</p>
                    </div>
                    <div>
                      <p className="text-muted-foreground">Days of Inventory</p>
                      <p className={`font-medium ${relatedMaterial.daysOfInventory < 10 ? 'text-destructive' : ''}`}>
                        {relatedMaterial.daysOfInventory.toFixed(1)} days
                      </p>
                    </div>
                  </div>
                  
                  <div className="mt-3 flex items-center gap-2 text-xs">
                    <TrendingDown className="h-3 w-3 text-muted-foreground" />
                    <span className="text-muted-foreground">
                      Avg. daily consumption: {formatQuantity(relatedMaterial.avgDailyConsumption, relatedMaterial.unit)}
                    </span>
                  </div>
                </div>
              </div>
            </>
          )}
          
          {/* Actions */}
          <Separator />
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-2 text-xs text-muted-foreground">
              {alert.acknowledged ? (
                <>
                  <Check className="h-3 w-3 text-success" />
                  <span>Acknowledged</span>
                </>
              ) : (
                <span>Pending acknowledgement</span>
              )}
            </div>
            <div className="flex gap-2">
              <Button variant="outline" size="sm" onClick={() => onOpenChange(false)}>
                Close
              </Button>
              {!alert.acknowledged && (
                <Button size="sm" onClick={() => onAcknowledge(alert.id)}>
                  <Check className="mr-1 h-3 w-3" />
                  Acknowledge
                </Button>
              )}
            </div>
          </div>
        </div>
      </DialogContent>
    </Dialog>
  );
}
