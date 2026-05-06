'use client';

import { useState } from 'react';
import { ArrowUpDown, AlertTriangle, TrendingDown, CheckCircle, AlertCircle, Pencil } from 'lucide-react';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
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
import type { Material } from '@/lib/data';
import { formatCurrency, formatQuantity } from '@/lib/data';

interface MaterialsTableProps {
  materials: Material[];
  title: string;
}

function StatusIcon({ status }: { status: Material['status'] }) {
  switch (status) {
    case 'critical':
      return <AlertTriangle className="h-4 w-4 text-destructive" />;
    case 'low':
      return <TrendingDown className="h-4 w-4 text-warning" />;
    case 'excess':
      return <AlertCircle className="h-4 w-4 text-info" />;
    default:
      return <CheckCircle className="h-4 w-4 text-success" />;
  }
}

function StatusBadge({ status }: { status: Material['status'] }) {
  const variants: Record<Material['status'], { variant: 'destructive' | 'outline' | 'secondary' | 'default'; label: string }> = {
    critical: { variant: 'destructive', label: 'Critical' },
    low: { variant: 'outline', label: 'Low' },
    optimal: { variant: 'secondary', label: 'Optimal' },
    excess: { variant: 'default', label: 'Excess' },
  };
  
  const { variant, label } = variants[status];
  
  return (
    <Badge 
      variant={variant} 
      className={`text-[10px] ${status === 'low' ? 'border-warning text-warning' : ''}`}
    >
      {label}
    </Badge>
  );
}

export function MaterialsTable({ materials, title }: MaterialsTableProps) {
  const [selectedMaterial, setSelectedMaterial] = useState<Material | null>(null);
  const [isQuickUpdateOpen, setIsQuickUpdateOpen] = useState(false);
  
  const handleQuickUpdate = (material: Material, e: React.MouseEvent) => {
    e.stopPropagation();
    setSelectedMaterial(material);
    setIsQuickUpdateOpen(true);
  };
  
  return (
    <TooltipProvider>
      <Card>
        <CardHeader className="flex flex-row items-center justify-between p-4">
          <CardTitle className="text-sm font-medium">{title}</CardTitle>
          <Button variant="ghost" size="sm" className="text-xs text-muted-foreground">
            View All
          </Button>
        </CardHeader>
        <CardContent className="p-0">
          <div className="overflow-x-auto">
            <Table>
              <TableHeader>
                <TableRow className="hover:bg-transparent">
                  <TableHead className="w-[180px] text-xs">Material</TableHead>
                  <TableHead className="text-xs">
                    <Button variant="ghost" size="sm" className="h-auto p-0 font-medium text-xs">
                      Status <ArrowUpDown className="ml-1 h-3 w-3" />
                    </Button>
                  </TableHead>
                  <TableHead className="text-right text-xs">Current Stock</TableHead>
                  <TableHead className="text-right text-xs">Min/Max</TableHead>
                  <TableHead className="text-right text-xs">DOI</TableHead>
                  <TableHead className="text-right text-xs">Lead Time</TableHead>
                  <TableHead className="text-right text-xs">Landed Cost</TableHead>
                  <TableHead className="text-right text-xs">Stock Value</TableHead>
                  <TableHead className="w-[40px]"></TableHead>
                </TableRow>
              </TableHeader>
              <TableBody>
                {materials.map((material) => (
                  <TableRow key={material.id} className="group">
                    <TableCell className="py-3">
                      <div className="flex items-center gap-2">
                        <StatusIcon status={material.status} />
                        <div>
                          <p className="text-sm font-medium leading-none">{material.name}</p>
                          <p className="text-xs text-muted-foreground">{material.category}</p>
                        </div>
                      </div>
                    </TableCell>
                    <TableCell>
                      <StatusBadge status={material.status} />
                    </TableCell>
                    <TableCell className="text-right font-mono text-sm">
                      {formatQuantity(material.currentStock, material.unit)}
                    </TableCell>
                    <TableCell className="text-right text-xs text-muted-foreground">
                      {material.minStock.toLocaleString()} / {material.maxStock.toLocaleString()}
                    </TableCell>
                    <TableCell className="text-right">
                      <span className={`font-mono text-sm ${
                        material.daysOfInventory < 10 
                          ? 'text-destructive' 
                          : material.daysOfInventory < 15 
                          ? 'text-warning' 
                          : ''
                      }`}>
                        {material.daysOfInventory.toFixed(1)}d
                      </span>
                    </TableCell>
                    <TableCell className="text-right font-mono text-sm text-muted-foreground">
                      {material.leadTimeInDays}d
                    </TableCell>
                    <TableCell className="text-right font-mono text-sm">
                      {formatCurrency(material.landedCost)}/{material.unit}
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
                            onClick={(e) => handleQuickUpdate(material, e)}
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
