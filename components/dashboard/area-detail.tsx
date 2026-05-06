'use client';

import { useState } from 'react';
import { X, TrendingUp, Package, IndianRupee, AlertTriangle, Pencil } from 'lucide-react';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { Progress } from '@/components/ui/progress';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from '@/components/ui/table';
import {
  Tooltip,
  TooltipContent,
  TooltipProvider,
  TooltipTrigger,
} from '@/components/ui/tooltip';
import { QuickStockUpdate } from './quick-stock-update';
import type { Material, AreaSummary } from '@/lib/data';
import { formatCurrency, formatQuantity } from '@/lib/data';

interface AreaDetailProps {
  area: AreaSummary;
  materials: Material[];
  onClose: () => void;
}

function StatusBadge({ status }: { status: Material['status'] }) {
  const variants: Record<Material['status'], { className: string; label: string }> = {
    critical: { className: 'bg-destructive/20 text-destructive border-destructive/30', label: 'Critical' },
    low: { className: 'bg-warning/20 text-warning border-warning/30', label: 'Low' },
    optimal: { className: 'bg-success/20 text-success border-success/30', label: 'Optimal' },
    excess: { className: 'bg-info/20 text-info border-info/30', label: 'Excess' },
  };
  
  const { className, label } = variants[status];
  
  return (
    <Badge variant="outline" className={`text-[10px] px-1.5 py-0 ${className}`}>
      {label}
    </Badge>
  );
}

function StockGauge({ current, min, max }: { current: number; min: number; max: number }) {
  const percentage = Math.min(100, Math.max(0, ((current - 0) / (max - 0)) * 100));
  const minPercentage = ((min - 0) / (max - 0)) * 100;
  
  return (
    <div className="relative w-full">
      <Progress value={percentage} className="h-2" />
      <div 
        className="absolute top-0 h-2 w-0.5 bg-destructive" 
        style={{ left: `${minPercentage}%` }}
        title={`Min: ${min.toLocaleString()}`}
      />
    </div>
  );
}

export function AreaDetail({ area, materials, onClose }: AreaDetailProps) {
  const [selectedMaterial, setSelectedMaterial] = useState<Material | null>(null);
  const [isQuickUpdateOpen, setIsQuickUpdateOpen] = useState(false);
  
  const criticalMaterials = materials.filter(m => m.status === 'critical');
  const lowMaterials = materials.filter(m => m.status === 'low');
  const totalValue = materials.reduce((sum, m) => sum + (m.currentStock * m.landedCost), 0);
  const holdingCostPerDay = materials.reduce((sum, m) => sum + (m.currentStock * m.holdingCostPerDay), 0);
  
  const handleQuickUpdate = (material: Material) => {
    setSelectedMaterial(material);
    setIsQuickUpdateOpen(true);
  };
  
  return (
    <TooltipProvider>
      <Card className="border-primary/30">
        <CardHeader className="flex flex-row items-start justify-between p-4">
          <div>
            <div className="flex items-center gap-2">
              <CardTitle className="text-lg font-semibold">{area.name}</CardTitle>
              <Badge variant="outline">{area.area}</Badge>
            </div>
            <p className="mt-1 text-sm text-muted-foreground">
              {materials.length} materials tracked
            </p>
          </div>
          <Button variant="ghost" size="icon" onClick={onClose} className="h-8 w-8">
            <X className="h-4 w-4" />
            <span className="sr-only">Close</span>
          </Button>
        </CardHeader>
        
        <CardContent className="p-4 pt-0">
          {/* Area KPIs */}
          <div className="mb-4 grid grid-cols-2 gap-3 md:grid-cols-4">
            <div className="rounded-md bg-secondary/50 p-3">
              <div className="flex items-center gap-2 text-xs text-muted-foreground">
                <TrendingUp className="h-3 w-3" />
                Stock Health
              </div>
              <p className="mt-1 text-xl font-semibold">{area.stockHealth}%</p>
            </div>
            <div className="rounded-md bg-secondary/50 p-3">
              <div className="flex items-center gap-2 text-xs text-muted-foreground">
                <IndianRupee className="h-3 w-3" />
                Total Value
              </div>
              <p className="mt-1 text-xl font-semibold">{formatCurrency(totalValue)}</p>
            </div>
            <div className="rounded-md bg-secondary/50 p-3">
              <div className="flex items-center gap-2 text-xs text-muted-foreground">
                <Package className="h-3 w-3" />
                Holding Cost/Day
              </div>
              <p className="mt-1 text-xl font-semibold">{formatCurrency(holdingCostPerDay)}</p>
            </div>
            <div className="rounded-md bg-secondary/50 p-3">
              <div className="flex items-center gap-2 text-xs text-muted-foreground">
                <AlertTriangle className="h-3 w-3" />
                At Risk
              </div>
              <p className="mt-1 text-xl font-semibold">
                {criticalMaterials.length + lowMaterials.length}
                <span className="text-sm font-normal text-muted-foreground"> items</span>
              </p>
            </div>
          </div>
          
          {/* Tabs */}
          <Tabs defaultValue="materials" className="w-full">
            <TabsList className="mb-4 w-full justify-start">
              <TabsTrigger value="materials" className="text-xs">Materials</TabsTrigger>
              <TabsTrigger value="cost" className="text-xs">Cost Analysis</TabsTrigger>
              <TabsTrigger value="trends" className="text-xs">Trends</TabsTrigger>
            </TabsList>
            
            <TabsContent value="materials" className="mt-0">
              <div className="rounded-md border">
                <Table>
                  <TableHeader>
                    <TableRow className="hover:bg-transparent">
                      <TableHead className="text-xs">Material</TableHead>
                      <TableHead className="text-xs">Status</TableHead>
                      <TableHead className="text-xs">Stock Level</TableHead>
                      <TableHead className="text-right text-xs">Current</TableHead>
                      <TableHead className="text-right text-xs">DOI</TableHead>
                      <TableHead className="text-right text-xs">Value</TableHead>
                      <TableHead className="w-[40px]"></TableHead>
                    </TableRow>
                  </TableHeader>
                  <TableBody>
                    {materials.map((material) => (
                      <TableRow key={material.id} className="group">
                        <TableCell className="py-2">
                          <div>
                            <p className="text-sm font-medium">{material.name}</p>
                            <p className="text-xs text-muted-foreground">{material.id}</p>
                          </div>
                        </TableCell>
                        <TableCell>
                          <StatusBadge status={material.status} />
                        </TableCell>
                        <TableCell className="w-[120px]">
                          <StockGauge 
                            current={material.currentStock} 
                            min={material.minStock} 
                            max={material.maxStock} 
                          />
                        </TableCell>
                        <TableCell className="text-right font-mono text-sm">
                          {formatQuantity(material.currentStock, material.unit)}
                        </TableCell>
                        <TableCell className="text-right">
                          <span className={`font-mono text-sm ${
                            material.daysOfInventory < 10 ? 'text-destructive' : 
                            material.daysOfInventory < 15 ? 'text-warning' : ''
                          }`}>
                            {material.daysOfInventory.toFixed(1)}d
                          </span>
                        </TableCell>
                        <TableCell className="text-right font-mono text-sm">
                          {formatCurrency(material.currentStock * material.landedCost)}
                        </TableCell>
                        <TableCell>
                          <Tooltip>
                            <TooltipTrigger asChild>
                              <Button
                                variant="ghost"
                                size="icon"
                                className="h-8 w-8 opacity-0 group-hover:opacity-100 transition-opacity"
                                onClick={() => handleQuickUpdate(material)}
                              >
                                <Pencil className="h-3 w-3" />
                                <span className="sr-only">Quick update stock</span>
                              </Button>
                            </TooltipTrigger>
                            <TooltipContent>
                              <p>Quick update stock</p>
                            </TooltipContent>
                          </Tooltip>
                        </TableCell>
                      </TableRow>
                    ))}
                  </TableBody>
                </Table>
              </div>
            </TabsContent>
            
            <TabsContent value="cost" className="mt-0">
              <div className="space-y-3">
                {materials.map((material) => (
                  <div key={material.id} className="rounded-md border p-3">
                    <div className="flex items-start justify-between">
                      <div>
                        <p className="text-sm font-medium">{material.name}</p>
                        <p className="text-xs text-muted-foreground">{material.category}</p>
                      </div>
                      <StatusBadge status={material.status} />
                    </div>
                    <div className="mt-3 grid grid-cols-3 gap-4 text-xs">
                      <div>
                        <p className="text-muted-foreground">Base Cost</p>
                        <p className="font-medium">{formatCurrency(material.baseCost)}/{material.unit}</p>
                      </div>
                      <div>
                        <p className="text-muted-foreground">Landed Cost</p>
                        <p className="font-medium">{formatCurrency(material.landedCost)}/{material.unit}</p>
                      </div>
                      <div>
                        <p className="text-muted-foreground">Holding Cost</p>
                        <p className="font-medium">{formatCurrency(material.holdingCostPerDay)}/day</p>
                      </div>
                    </div>
                    <div className="mt-2 flex items-center justify-between border-t pt-2 text-xs">
                      <span className="text-muted-foreground">Total Stock Value</span>
                      <span className="font-semibold">{formatCurrency(material.currentStock * material.landedCost)}</span>
                    </div>
                  </div>
                ))}
              </div>
            </TabsContent>
            
            <TabsContent value="trends" className="mt-0">
              <div className="flex h-[200px] items-center justify-center rounded-md border border-dashed">
                <p className="text-sm text-muted-foreground">
                  Trend analysis charts will be displayed here
                </p>
              </div>
            </TabsContent>
          </Tabs>
        </CardContent>
      </Card>
      
      {/* Quick Stock Update Dialog */}
      <QuickStockUpdate
        material={selectedMaterial}
        open={isQuickUpdateOpen}
        onOpenChange={setIsQuickUpdateOpen}
      />
    </TooltipProvider>
  );
}
