'use client';

// SteelFlow Dashboard - Stock & Cost Intelligence
import { useState, useMemo, useEffect } from 'react';
import { Header } from '@/components/dashboard/header';
import { KPICards } from '@/components/dashboard/kpi-cards';
import { AreaCards } from '@/components/dashboard/area-cards';
import { MaterialsTable } from '@/components/dashboard/materials-table';
import { AlertsPanel } from '@/components/dashboard/alerts-panel';
import { RecommendationsPanel } from '@/components/dashboard/recommendations-panel';
import { StockChart } from '@/components/dashboard/stock-chart';
import { AreaDetail } from '@/components/dashboard/area-detail';
import { CostBreakdownChart } from '@/components/dashboard/cost-breakdown-chart';
import { StockHealthGauge } from '@/components/dashboard/stock-health-gauge';
import { ConsumptionChart } from '@/components/dashboard/consumption-chart';
import { AreaManagement } from '@/components/dashboard/area-management';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import { useData } from '@/lib/data-context';
import { 
  recommendations,
  stockTrends,
  formatCurrency,
  type PlantArea,
} from '@/lib/data';
import { Footer } from '@/components/footer';

export default function Dashboard() {
  const [selectedArea, setSelectedArea] = useState<string | null>(null);
  const [activeTab, setActiveTab] = useState<string>('dashboard');
  const [lastSync, setLastSync] = useState<string>('');
  
  // Use global data context
  const { materials, areaSummaries, alerts, acknowledgeAlert, getAreaMaterials } = useData();
  
  // Set last sync time on client only to avoid hydration mismatch
  useEffect(() => {
    setLastSync(new Date().toLocaleString('en-IN', { 
      day: 'numeric', 
      month: 'short', 
      year: 'numeric',
      hour: '2-digit',
      minute: '2-digit'
    }));
  }, []);
  
  // Calculate derived values
  const stockHealth = useMemo(() => {
    const totalWeight = areaSummaries.reduce((sum, area) => sum + area.totalValue, 0);
    if (totalWeight === 0) return 0;
    const weightedHealth = areaSummaries.reduce((sum, area) => sum + (area.stockHealth * area.totalValue), 0);
    return Math.round(weightedHealth / totalWeight);
  }, [areaSummaries]);
  
  const totalValue = useMemo(() => {
    return formatCurrency(areaSummaries.reduce((sum, area) => sum + area.totalValue, 0));
  }, [areaSummaries]);
  
  const criticalAlertsCount = useMemo(() => {
    return alerts.filter(a => a.type === 'critical' && !a.acknowledged).length;
  }, [alerts]);
  
  const criticalItems = useMemo(() => {
    return areaSummaries.reduce((sum, a) => sum + a.criticalItems, 0);
  }, [areaSummaries]);
  
  const avgDOI = useMemo(() => {
    if (materials.length === 0) return 0;
    return Math.round((materials.reduce((sum, m) => sum + m.daysOfInventory, 0) / materials.length) * 10) / 10;
  }, [materials]);
  
  const displayedMaterials = selectedArea 
    ? getAreaMaterials(selectedArea as PlantArea)
    : materials.slice(0, 10);
    
  const tableTitle = selectedArea 
    ? `${areaSummaries.find(a => a.area === selectedArea)?.name} Materials`
    : 'All Materials (Top 10)';
    
  const selectedAreaSummary = selectedArea 
    ? areaSummaries.find(a => a.area === selectedArea)
    : null;

  return (
    <div className="min-h-screen bg-background">
      <Header criticalAlerts={criticalAlertsCount} onSelectArea={setSelectedArea} />
      
      <main className="container mx-auto max-w-7xl p-4 lg:p-6">
        {/* Page Title with Tabs */}
        <div className="mb-6">
          <Tabs value={activeTab} onValueChange={setActiveTab} className="w-full">
            <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between mb-4">
              <div>
                <h1 className="text-xl font-semibold tracking-tight">
                  {activeTab === 'dashboard' ? 'Stock & Cost Intelligence' : 'Plant Area Management'}
                </h1>
                <p className="text-sm text-muted-foreground">
                  {activeTab === 'dashboard' 
                    ? 'Real-time inventory monitoring and AI-powered optimization'
                    : 'Add, edit, and manage materials across plant areas'
                  }
                </p>
              </div>
              <TabsList>
                <TabsTrigger value="dashboard">Dashboard</TabsTrigger>
                <TabsTrigger value="manage">Manage Data</TabsTrigger>
              </TabsList>
            </div>
            
            {/* Dashboard View */}
            <TabsContent value="dashboard" className="mt-0 space-y-6">
              {/* KPI Cards - Overview Section */}
              <section id="overview-section" className="scroll-mt-20">
                <KPICards 
                  stockHealth={stockHealth}
                  totalValue={totalValue}
                  criticalItems={criticalItems}
                  avgDOI={avgDOI}
                />
              </section>
              
              {/* Plant Areas */}
              <section>
                <div className="mb-3 flex items-center justify-between">
                  <h2 className="text-sm font-medium text-muted-foreground uppercase tracking-wide">
                    Plant Areas
                  </h2>
                  {selectedArea && (
                    <button 
                      onClick={() => setSelectedArea(null)}
                      className="text-xs text-primary hover:underline"
                    >
                      Clear selection
                    </button>
                  )}
                </div>
                <AreaCards 
                  areas={areaSummaries}
                  selectedArea={selectedArea}
                  onSelectArea={setSelectedArea}
                />
              </section>
              
              {/* Area Detail View (when area is selected) */}
              {selectedArea && selectedAreaSummary && (
                <section>
                  <AreaDetail 
                    area={selectedAreaSummary}
                    materials={displayedMaterials}
                    onClose={() => setSelectedArea(null)}
                  />
                </section>
              )}
              
              {/* Analytics Section - Below Plant Areas */}
              <section id="analytics-section" className="scroll-mt-20">
                <div className="mb-4">
                  <h2 className="text-sm font-medium text-muted-foreground uppercase tracking-wide">
                    Analytics
                  </h2>
                </div>
                <div className="grid gap-6 md:grid-cols-2 lg:grid-cols-4">
                  <CostBreakdownChart areas={areaSummaries} />
                  <StockHealthGauge materials={materials} />
                  <StockChart 
                    data={stockTrends['BF-001']}
                    title="Iron Ore Stock Movement"
                    materialName="Iron Ore Fines (BF-001)"
                  />
                  <ConsumptionChart title="Daily Consumption by Area" />
                </div>
              </section>
              
              {/* Materials Table - Full Width */}
              {!selectedArea && (
                <section>
                  <MaterialsTable 
                    materials={displayedMaterials}
                    title={tableTitle}
                  />
                </section>
              )}
              
              {/* Recommendations & Alerts - Side by Side */}
              <section id="insights-section" className="scroll-mt-20">
                <div className="mb-4">
                  <h2 className="text-sm font-medium text-muted-foreground uppercase tracking-wide">
                    Insights & Notifications
                  </h2>
                </div>
                <div className="grid gap-6 md:grid-cols-2">
                  <RecommendationsPanel recommendations={recommendations} />
                  <div id="alerts-section" className="scroll-mt-20">
                    <AlertsPanel alerts={alerts} onAcknowledge={acknowledgeAlert} />
                  </div>
                </div>
              </section>
            </TabsContent>
            
            {/* Data Management View */}
            <TabsContent value="manage" className="mt-0">
              <AreaManagement />
            </TabsContent>
          </Tabs>
        </div>
      </main>
      
      {/* Footer */}
      <div className="container mx-auto px-4 pb-4">
        <Footer />
      </div>
    </div>
  );
}
