'use client';

import { useState } from 'react';
import { Package, TrendingUp, TrendingDown, ArrowRight, Save } from 'lucide-react';
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
  DialogFooter,
} from '@/components/ui/dialog';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Badge } from '@/components/ui/badge';
import { Spinner } from '@/components/ui/spinner';
import {
  Field,
  FieldLabel,
  FieldDescription,
} from '@/components/ui/field';
import type { Material } from '@/lib/data';
import { formatCurrency, formatQuantity } from '@/lib/data';
import { useData } from '@/lib/data-context';

interface QuickStockUpdateProps {
  material: Material | null;
  open: boolean;
  onOpenChange: (open: boolean) => void;
}

export function QuickStockUpdate({ material, open, onOpenChange }: QuickStockUpdateProps) {
  const { updateMaterial } = useData();
  const [newStock, setNewStock] = useState<string>('');
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [error, setError] = useState<string | null>(null);
  
  // Reset form when material changes
  const handleOpenChange = (isOpen: boolean) => {
    if (isOpen && material) {
      setNewStock(material.currentStock.toString());
      setError(null);
    }
    onOpenChange(isOpen);
  };
  
  if (!material) return null;
  
  const stockChange = parseFloat(newStock || '0') - material.currentStock;
  const isIncrease = stockChange > 0;
  const hasChange = stockChange !== 0;
  
  const newDOI = material.avgDailyConsumption > 0 
    ? Math.round((parseFloat(newStock || '0') / material.avgDailyConsumption) * 10) / 10
    : 999;
  
  const newValue = parseFloat(newStock || '0') * material.landedCost;
  const valueChange = newValue - (material.currentStock * material.landedCost);
  
  const handleSubmit = async () => {
    setIsSubmitting(true);
    setError(null);
    
    const numericStock = parseFloat(newStock);
    if (isNaN(numericStock) || numericStock < 0) {
      setError('Please enter a valid stock quantity');
      setIsSubmitting(false);
      return;
    }
    
    // Simulate network delay
    await new Promise(resolve => setTimeout(resolve, 300));
    
    const result = updateMaterial(material.id, { currentStock: numericStock });
    
    if (result.success) {
      onOpenChange(false);
    } else {
      setError(result.errors?.[0]?.message || 'Failed to update stock');
    }
    
    setIsSubmitting(false);
  };
  
  return (
    <Dialog open={open} onOpenChange={handleOpenChange}>
      <DialogContent className="sm:max-w-md">
        <DialogHeader>
          <DialogTitle className="flex items-center gap-2">
            <Package className="h-5 w-5" />
            Quick Stock Update
          </DialogTitle>
          <DialogDescription>
            Update stock quantity for {material.name} ({material.id})
          </DialogDescription>
        </DialogHeader>
        
        <div className="space-y-4 py-4">
          {/* Current Status */}
          <div className="rounded-lg bg-secondary/50 p-3">
            <p className="text-xs text-muted-foreground mb-2">Current Stock</p>
            <div className="flex items-center justify-between">
              <span className="text-lg font-semibold">
                {formatQuantity(material.currentStock, material.unit)}
              </span>
              <Badge variant="outline" className="text-xs">
                DOI: {material.daysOfInventory.toFixed(1)}d
              </Badge>
            </div>
            <div className="mt-1 text-xs text-muted-foreground">
              Value: {formatCurrency(material.currentStock * material.landedCost)}
            </div>
          </div>
          
          {/* New Stock Input */}
          <Field>
            <FieldLabel htmlFor="newStock">New Stock Quantity ({material.unit})</FieldLabel>
            <Input
              id="newStock"
              type="number"
              min="0"
              step="0.01"
              value={newStock}
              onChange={(e) => {
                setNewStock(e.target.value);
                setError(null);
              }}
              className="text-lg font-mono"
              autoFocus
            />
            <FieldDescription>
              Min: {material.minStock.toLocaleString()} | Max: {material.maxStock.toLocaleString()}
            </FieldDescription>
          </Field>
          
          {/* Change Preview */}
          {hasChange && (
            <div className="rounded-lg border p-3 space-y-2">
              <p className="text-xs font-medium text-muted-foreground">Change Preview</p>
              
              <div className="flex items-center justify-between">
                <span className="text-sm">Stock Change</span>
                <span className={`flex items-center gap-1 font-mono text-sm ${isIncrease ? 'text-success' : 'text-destructive'}`}>
                  {isIncrease ? <TrendingUp className="h-3 w-3" /> : <TrendingDown className="h-3 w-3" />}
                  {isIncrease ? '+' : ''}{stockChange.toLocaleString()} {material.unit}
                </span>
              </div>
              
              <div className="flex items-center justify-between">
                <span className="text-sm">Days of Inventory</span>
                <span className="flex items-center gap-2 text-sm">
                  <span className="text-muted-foreground">{material.daysOfInventory.toFixed(1)}d</span>
                  <ArrowRight className="h-3 w-3" />
                  <span className={newDOI < 10 ? 'text-destructive font-medium' : newDOI < 15 ? 'text-warning font-medium' : ''}>
                    {newDOI.toFixed(1)}d
                  </span>
                </span>
              </div>
              
              <div className="flex items-center justify-between">
                <span className="text-sm">Value Change</span>
                <span className={`font-mono text-sm ${valueChange > 0 ? 'text-success' : 'text-destructive'}`}>
                  {valueChange > 0 ? '+' : ''}{formatCurrency(valueChange)}
                </span>
              </div>
            </div>
          )}
          
          {error && (
            <p className="text-sm text-destructive">{error}</p>
          )}
        </div>
        
        <DialogFooter>
          <Button variant="outline" onClick={() => onOpenChange(false)} disabled={isSubmitting}>
            Cancel
          </Button>
          <Button onClick={handleSubmit} disabled={isSubmitting || !hasChange}>
            {isSubmitting ? (
              <>
                <Spinner className="mr-2" />
                Updating...
              </>
            ) : (
              <>
                <Save className="mr-2 h-4 w-4" />
                Update Stock
              </>
            )}
          </Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  );
}
