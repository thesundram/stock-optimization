'use client';

import { Lightbulb, ShoppingCart, Settings2, TrendingDown, ArrowRight } from 'lucide-react';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { ScrollArea } from '@/components/ui/scroll-area';
import type { Recommendation } from '@/lib/data';

interface RecommendationsPanelProps {
  recommendations: Recommendation[];
}

function RecommendationIcon({ type }: { type: Recommendation['type'] }) {
  switch (type) {
    case 'procurement':
      return <ShoppingCart className="h-4 w-4 text-primary" />;
    case 'optimization':
      return <Settings2 className="h-4 w-4 text-success" />;
    case 'cost-saving':
      return <TrendingDown className="h-4 w-4 text-warning" />;
    default:
      return <Lightbulb className="h-4 w-4 text-muted-foreground" />;
  }
}

function PriorityBadge({ priority }: { priority: Recommendation['priority'] }) {
  const styles: Record<Recommendation['priority'], string> = {
    high: 'bg-destructive/20 text-destructive border-destructive/30',
    medium: 'bg-warning/20 text-warning border-warning/30',
    low: 'bg-muted text-muted-foreground border-border',
  };
  
  return (
    <Badge variant="outline" className={`text-[10px] px-1.5 py-0 ${styles[priority]}`}>
      {priority}
    </Badge>
  );
}

export function RecommendationsPanel({ recommendations }: RecommendationsPanelProps) {
  const highPriorityCount = recommendations.filter(r => r.priority === 'high').length;
  
  return (
    <Card className="flex flex-col h-full">
      <CardHeader className="flex flex-row items-center justify-between p-4 pb-2">
        <div className="flex items-center gap-2">
          <Lightbulb className="h-4 w-4 text-primary" />
          <CardTitle className="text-sm font-medium">AI Recommendations</CardTitle>
        </div>
        {highPriorityCount > 0 && (
          <Badge className="text-[10px] px-1.5 py-0 bg-primary/20 text-primary border-0">
            {highPriorityCount} high priority
          </Badge>
        )}
      </CardHeader>
      <CardContent className="flex-1 p-0">
        <ScrollArea className="h-[280px]">
          <div className="space-y-2 p-4 pt-2">
            {recommendations.map((rec) => (
              <div 
                key={rec.id}
                className={`group rounded-md border p-3 transition-colors hover:bg-secondary/50 ${
                  rec.priority === 'high' ? 'border-primary/30 bg-primary/5' : 'border-border'
                }`}
              >
                <div className="flex items-start gap-3">
                  <div className="mt-0.5 flex h-7 w-7 shrink-0 items-center justify-center rounded-md bg-secondary">
                    <RecommendationIcon type={rec.type} />
                  </div>
                  <div className="flex-1 min-w-0">
                    <div className="flex items-start justify-between gap-2">
                      <p className="text-sm font-medium leading-tight">{rec.title}</p>
                      <PriorityBadge priority={rec.priority} />
                    </div>
                    <p className="mt-1 text-xs text-muted-foreground line-clamp-2">
                      {rec.description}
                    </p>
                    <div className="mt-2 flex items-center justify-between">
                      <p className="text-xs text-success line-clamp-1">
                        {rec.impact}
                      </p>
                    </div>
                    <div className="mt-2 flex items-center justify-between">
                      <Badge variant="outline" className="text-[10px] px-1.5 py-0">
                        {rec.area}
                      </Badge>
                      <Button 
                        variant="ghost" 
                        size="sm" 
                        className="h-6 text-xs text-primary"
                      >
                        Take Action
                        <ArrowRight className="ml-1 h-3 w-3" />
                      </Button>
                    </div>
                  </div>
                </div>
              </div>
            ))}
          </div>
        </ScrollArea>
      </CardContent>
    </Card>
  );
}
