'use client';

import { ChevronRight } from 'lucide-react';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { Progress } from '@/components/ui/progress';
import type { AreaSummary } from '@/lib/data';
import { formatCurrency } from '@/lib/data';

interface AreaCardProps {
  area: AreaSummary;
  isSelected: boolean;
  onClick: () => void;
}

function AreaCard({ area, isSelected, onClick }: AreaCardProps) {
  // Health indicator: Green >= 90%, Yellow >= 75%, Red < 75%
  const healthColor = area.stockHealth >= 90 
    ? 'bg-success' 
    : area.stockHealth >= 75 
    ? 'bg-warning' 
    : 'bg-destructive';

  return (
    <Card 
      id={`area-card-${area.area.toLowerCase()}`}
      className={`cursor-pointer transition-all hover:bg-secondary/50 scroll-mt-20 ${
        isSelected ? 'ring-1 ring-primary bg-secondary/30' : ''
      }`}
      onClick={onClick}
    >
      <CardHeader className="flex flex-row items-center justify-between p-4 pb-2">
        <div className="flex items-center gap-2">
          <div className={`h-2 w-2 rounded-full ${healthColor}`} />
          <CardTitle className="text-sm font-medium">{area.area}</CardTitle>
        </div>
        <ChevronRight className="h-4 w-4 text-muted-foreground" />
      </CardHeader>
      <CardContent className="p-4 pt-0">
        <p className="mb-3 text-xs text-muted-foreground">{area.name}</p>
        
        <div className="mb-3 flex items-center justify-between">
          <span className="text-xs text-muted-foreground">Stock Health</span>
          <span className="text-sm font-medium">{area.stockHealth}%</span>
        </div>
        <Progress value={area.stockHealth} className="mb-3 h-1.5" />
        
        <div className="flex items-center justify-between text-xs">
          <span className="text-muted-foreground">{area.totalMaterials} materials</span>
          <span className="font-medium">{formatCurrency(area.totalValue)}</span>
        </div>
        
        {(area.criticalItems > 0 || area.lowItems > 0) && (
          <div className="mt-3 flex gap-2">
            {area.criticalItems > 0 && (
              <Badge variant="destructive" className="text-[10px] px-1.5 py-0">
                {area.criticalItems} critical
              </Badge>
            )}
            {area.lowItems > 0 && (
              <Badge variant="outline" className="text-[10px] px-1.5 py-0 border-warning text-warning">
                {area.lowItems} low
              </Badge>
            )}
          </div>
        )}
      </CardContent>
    </Card>
  );
}

interface AreaCardsProps {
  areas: AreaSummary[];
  selectedArea: string | null;
  onSelectArea: (area: string) => void;
}

export function AreaCards({ areas, selectedArea, onSelectArea }: AreaCardsProps) {
  return (
    <div className="grid grid-cols-2 gap-3 md:grid-cols-3 lg:grid-cols-6">
      {areas.map((area) => (
        <AreaCard
          key={area.area}
          area={area}
          isSelected={selectedArea === area.area}
          onClick={() => onSelectArea(area.area)}
        />
      ))}
    </div>
  );
}
