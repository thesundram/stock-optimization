// Stock and Cost Optimization Data Model for Steel Plant

export type PlantArea = 'BF' | 'SMS' | 'LRF' | 'CCM' | 'HRM' | 'CRM';

export interface Material {
  id: string;
  name: string;
  category: string;
  unit: string;
  area: PlantArea;
  currentStock: number;
  minStock: number;
  maxStock: number;
  avgDailyConsumption: number;
  daysOfInventory: number;
  baseCost: number;
  landedCost: number;
  holdingCostPerDay: number;
  leadTimeInDays: number;
  lastUpdated: string;
  status: 'critical' | 'low' | 'optimal' | 'excess';
}

export interface AreaSummary {
  area: PlantArea;
  name: string;
  totalMaterials: number;
  stockHealth: number;
  totalValue: number;
  criticalItems: number;
  lowItems: number;
}

export interface StockTrend {
  date: string;
  consumption: number;
  receipt: number;
  closing: number;
}

export interface Alert {
  id: string;
  type: 'critical' | 'warning' | 'info';
  title: string;
  description: string;
  area: PlantArea;
  materialId?: string;
  timestamp: string;
  acknowledged: boolean;
}

export interface Recommendation {
  id: string;
  type: 'procurement' | 'optimization' | 'cost-saving';
  title: string;
  description: string;
  impact: string;
  priority: 'high' | 'medium' | 'low';
  area: PlantArea;
}

// Mock data for the dashboard
export const areaSummaries: AreaSummary[] = [
  { area: 'BF', name: 'Blast Furnace', totalMaterials: 45, stockHealth: 78, totalValue: 125000000, criticalItems: 2, lowItems: 5 },
  { area: 'SMS', name: 'Steel Melting Shop', totalMaterials: 38, stockHealth: 85, totalValue: 89000000, criticalItems: 1, lowItems: 3 },
  { area: 'LRF', name: 'Ladle Refining', totalMaterials: 22, stockHealth: 92, totalValue: 34000000, criticalItems: 0, lowItems: 2 },
  { area: 'CCM', name: 'Continuous Casting', totalMaterials: 18, stockHealth: 88, totalValue: 28000000, criticalItems: 0, lowItems: 1 },
  { area: 'HRM', name: 'Hot Rolling Mill', totalMaterials: 32, stockHealth: 72, totalValue: 67000000, criticalItems: 3, lowItems: 6 },
  { area: 'CRM', name: 'Cold Rolling Mill', totalMaterials: 28, stockHealth: 81, totalValue: 52000000, criticalItems: 1, lowItems: 4 },
];

export const materials: Material[] = [
  // Blast Furnace materials
  { id: 'BF-001', name: 'Iron Ore Fines', category: 'Raw Material', unit: 'MT', area: 'BF', currentStock: 45000, minStock: 30000, maxStock: 80000, avgDailyConsumption: 2500, daysOfInventory: 18, baseCost: 4500, landedCost: 5200, holdingCostPerDay: 12, leadTimeInDays: 14, lastUpdated: '2026-03-24T08:30:00', status: 'optimal' },
  { id: 'BF-002', name: 'Coke', category: 'Fuel', unit: 'MT', area: 'BF', currentStock: 12000, minStock: 15000, maxStock: 40000, avgDailyConsumption: 800, daysOfInventory: 15, baseCost: 18000, landedCost: 20500, holdingCostPerDay: 45, leadTimeInDays: 10, lastUpdated: '2026-03-24T08:30:00', status: 'low' },
  { id: 'BF-003', name: 'Limestone', category: 'Flux', unit: 'MT', area: 'BF', currentStock: 8500, minStock: 5000, maxStock: 20000, avgDailyConsumption: 350, daysOfInventory: 24, baseCost: 1200, landedCost: 1450, holdingCostPerDay: 3, leadTimeInDays: 7, lastUpdated: '2026-03-24T08:30:00', status: 'optimal' },
  { id: 'BF-004', name: 'Dolomite', category: 'Flux', unit: 'MT', area: 'BF', currentStock: 2800, minStock: 4000, maxStock: 12000, avgDailyConsumption: 180, daysOfInventory: 15.5, baseCost: 1400, landedCost: 1680, holdingCostPerDay: 4, leadTimeInDays: 9, lastUpdated: '2026-03-24T08:30:00', status: 'critical' },
  { id: 'BF-005', name: 'Manganese Ore', category: 'Additive', unit: 'MT', area: 'BF', currentStock: 1200, minStock: 800, maxStock: 3000, avgDailyConsumption: 45, daysOfInventory: 26.7, baseCost: 8500, landedCost: 9800, holdingCostPerDay: 22, leadTimeInDays: 12, lastUpdated: '2026-03-24T08:30:00', status: 'optimal' },
  
  // SMS materials
  { id: 'SMS-001', name: 'Scrap', category: 'Metallic', unit: 'MT', area: 'SMS', currentStock: 15000, minStock: 10000, maxStock: 35000, avgDailyConsumption: 1200, daysOfInventory: 12.5, baseCost: 28000, landedCost: 30500, holdingCostPerDay: 68, leadTimeInDays: 5, lastUpdated: '2026-03-24T08:30:00', status: 'optimal' },
  { id: 'SMS-002', name: 'DRI/Sponge Iron', category: 'Metallic', unit: 'MT', area: 'SMS', currentStock: 8500, minStock: 12000, maxStock: 30000, avgDailyConsumption: 950, daysOfInventory: 8.9, baseCost: 32000, landedCost: 34500, holdingCostPerDay: 78, leadTimeInDays: 5, lastUpdated: '2026-03-24T08:30:00', status: 'critical' },
  { id: 'SMS-003', name: 'Ferro Alloys', category: 'Additive', unit: 'MT', area: 'SMS', currentStock: 450, minStock: 300, maxStock: 1000, avgDailyConsumption: 25, daysOfInventory: 18, baseCost: 85000, landedCost: 92000, holdingCostPerDay: 210, leadTimeInDays: 8, lastUpdated: '2026-03-24T08:30:00', status: 'optimal' },
  { id: 'SMS-004', name: 'Lime', category: 'Flux', unit: 'MT', area: 'SMS', currentStock: 2200, minStock: 1500, maxStock: 5000, avgDailyConsumption: 120, daysOfInventory: 18.3, baseCost: 3500, landedCost: 4100, holdingCostPerDay: 9, leadTimeInDays: 3, lastUpdated: '2026-03-24T08:30:00', status: 'optimal' },
  
  // LRF materials
  { id: 'LRF-001', name: 'Aluminium Wire', category: 'Deoxidizer', unit: 'MT', area: 'LRF', currentStock: 85, minStock: 50, maxStock: 200, avgDailyConsumption: 4.5, daysOfInventory: 18.9, baseCost: 180000, landedCost: 195000, holdingCostPerDay: 450, leadTimeInDays: 6, lastUpdated: '2026-03-24T08:30:00', status: 'optimal' },
  { id: 'LRF-002', name: 'CaSi Cored Wire', category: 'Treatment', unit: 'MT', area: 'LRF', currentStock: 35, minStock: 40, maxStock: 120, avgDailyConsumption: 3.2, daysOfInventory: 10.9, baseCost: 145000, landedCost: 158000, holdingCostPerDay: 360, leadTimeInDays: 7, lastUpdated: '2026-03-24T08:30:00', status: 'low' },
  { id: 'LRF-003', name: 'Synthetic Slag', category: 'Flux', unit: 'MT', area: 'LRF', currentStock: 120, minStock: 80, maxStock: 300, avgDailyConsumption: 6.5, daysOfInventory: 18.5, baseCost: 45000, landedCost: 52000, holdingCostPerDay: 118, leadTimeInDays: 4, lastUpdated: '2026-03-24T08:30:00', status: 'optimal' },
  
  // HRM materials
  { id: 'HRM-001', name: 'Roll Lubricant', category: 'Consumable', unit: 'KL', area: 'HRM', currentStock: 45, minStock: 60, maxStock: 150, avgDailyConsumption: 5.2, daysOfInventory: 8.7, baseCost: 125000, landedCost: 138000, holdingCostPerDay: 315, leadTimeInDays: 5, lastUpdated: '2026-03-24T08:30:00', status: 'critical' },
  { id: 'HRM-002', name: 'Descaling Water Treatment', category: 'Consumable', unit: 'KL', area: 'HRM', currentStock: 280, minStock: 200, maxStock: 600, avgDailyConsumption: 18, daysOfInventory: 15.6, baseCost: 8500, landedCost: 9800, holdingCostPerDay: 22, leadTimeInDays: 3, lastUpdated: '2026-03-24T08:30:00', status: 'optimal' },
  { id: 'HRM-003', name: 'Work Rolls', category: 'Spares', unit: 'NOS', area: 'HRM', currentStock: 12, minStock: 8, maxStock: 24, avgDailyConsumption: 0.4, daysOfInventory: 30, baseCost: 4500000, landedCost: 4850000, holdingCostPerDay: 11000, leadTimeInDays: 20, lastUpdated: '2026-03-24T08:30:00', status: 'optimal' },
  
  // CRM materials
  { id: 'CRM-001', name: 'Cold Rolling Oil', category: 'Consumable', unit: 'KL', area: 'CRM', currentStock: 85, minStock: 70, maxStock: 180, avgDailyConsumption: 4.8, daysOfInventory: 17.7, baseCost: 185000, landedCost: 198000, holdingCostPerDay: 452, leadTimeInDays: 4, lastUpdated: '2026-03-24T08:30:00', status: 'optimal' },
  { id: 'CRM-002', name: 'Temper Rolling Oil', category: 'Consumable', unit: 'KL', area: 'CRM', currentStock: 32, minStock: 40, maxStock: 100, avgDailyConsumption: 2.5, daysOfInventory: 12.8, baseCost: 165000, landedCost: 178000, holdingCostPerDay: 405, leadTimeInDays: 4, lastUpdated: '2026-03-24T08:30:00', status: 'low' },
  { id: 'CRM-003', name: 'Zinc Ingots', category: 'Coating', unit: 'MT', area: 'CRM', currentStock: 180, minStock: 120, maxStock: 400, avgDailyConsumption: 8.5, daysOfInventory: 21.2, baseCost: 245000, landedCost: 262000, holdingCostPerDay: 598, leadTimeInDays: 8, lastUpdated: '2026-03-24T08:30:00', status: 'optimal' },
];

export const stockTrends: Record<string, StockTrend[]> = {
  'BF-001': [
    { date: '2026-03-18', consumption: 2450, receipt: 5000, closing: 42500 },
    { date: '2026-03-19', consumption: 2520, receipt: 0, closing: 39980 },
    { date: '2026-03-20', consumption: 2480, receipt: 8000, closing: 45500 },
    { date: '2026-03-21', consumption: 2510, receipt: 0, closing: 42990 },
    { date: '2026-03-22', consumption: 2490, receipt: 0, closing: 40500 },
    { date: '2026-03-23', consumption: 2550, receipt: 7000, closing: 44950 },
    { date: '2026-03-24', consumption: 1250, receipt: 0, closing: 45000 },
  ],
  'SMS-002': [
    { date: '2026-03-18', consumption: 920, receipt: 0, closing: 12500 },
    { date: '2026-03-19', consumption: 980, receipt: 0, closing: 11520 },
    { date: '2026-03-20', consumption: 940, receipt: 0, closing: 10580 },
    { date: '2026-03-21', consumption: 960, receipt: 0, closing: 9620 },
    { date: '2026-03-22', consumption: 950, receipt: 0, closing: 8670 },
    { date: '2026-03-23', consumption: 920, receipt: 0, closing: 7750 },
    { date: '2026-03-24', consumption: 475, receipt: 1225, closing: 8500 },
  ],
};

export const alerts: Alert[] = [
  { id: 'ALT-001', type: 'critical', title: 'DRI Stock Below Safety Level', description: 'SMS DRI/Sponge Iron at 8,500 MT vs 12,000 MT minimum. Production risk in 9 days.', area: 'SMS', materialId: 'SMS-002', timestamp: '2026-03-24T07:15:00', acknowledged: false },
  { id: 'ALT-002', type: 'critical', title: 'Dolomite Critical Shortage', description: 'BF Dolomite at 2,800 MT vs 4,000 MT minimum. Immediate procurement required.', area: 'BF', materialId: 'BF-004', timestamp: '2026-03-24T06:30:00', acknowledged: false },
  { id: 'ALT-003', type: 'critical', title: 'Roll Lubricant Low Stock', description: 'HRM Roll Lubricant at 45 KL vs 60 KL minimum. May impact rolling operations.', area: 'HRM', materialId: 'HRM-001', timestamp: '2026-03-24T05:45:00', acknowledged: false },
  { id: 'ALT-004', type: 'warning', title: 'Coke Inventory Declining', description: 'BF Coke at 12,000 MT, approaching minimum of 15,000 MT. Schedule procurement.', area: 'BF', materialId: 'BF-002', timestamp: '2026-03-24T04:00:00', acknowledged: true },
  { id: 'ALT-005', type: 'warning', title: 'CaSi Wire Below Target', description: 'LRF CaSi Cored Wire at 35 MT vs 40 MT minimum. Monitor closely.', area: 'LRF', materialId: 'LRF-002', timestamp: '2026-03-23T22:00:00', acknowledged: true },
  { id: 'ALT-006', type: 'info', title: 'Iron Ore Receipt Scheduled', description: 'Expected delivery of 10,000 MT Iron Ore Fines tomorrow at 06:00.', area: 'BF', materialId: 'BF-001', timestamp: '2026-03-24T08:00:00', acknowledged: false },
];

export const recommendations: Recommendation[] = [
  { id: 'REC-001', type: 'procurement', title: 'Urgent DRI Procurement', description: 'Increase DRI/Sponge Iron order by 8,000 MT to restore safety stock. Current lead time: 5 days.', impact: 'Prevents potential production stoppage worth Rs 2.5 Cr/day', priority: 'high', area: 'SMS' },
  { id: 'REC-002', type: 'optimization', title: 'Optimize Scrap-DRI Mix', description: 'Temporarily increase scrap ratio from 35% to 45% in SMS charge mix while DRI stock recovers.', impact: 'Maintains production with 3% cost increase vs stoppage', priority: 'high', area: 'SMS' },
  { id: 'REC-003', type: 'cost-saving', title: 'Bulk Limestone Purchase', description: 'Current limestone stock is healthy. Negotiate bulk contract for next quarter at 8% discount.', impact: 'Potential savings of Rs 12 Lakhs on quarterly purchase', priority: 'medium', area: 'BF' },
  { id: 'REC-004', type: 'procurement', title: 'Schedule Dolomite Delivery', description: 'Place immediate order for 5,000 MT Dolomite with expedited delivery.', impact: 'Restores BF flux balance within 3 days', priority: 'high', area: 'BF' },
  { id: 'REC-005', type: 'optimization', title: 'Roll Lubricant Consumption Review', description: 'HRM lubricant consumption 12% above benchmark. Review spray settings and wastage.', impact: 'Reduce consumption by 0.5 KL/day, saving Rs 2 Lakhs/month', priority: 'medium', area: 'HRM' },
];

// KPI calculations
export function calculateOverallStockHealth(): number {
  const totalWeight = areaSummaries.reduce((sum, area) => sum + area.totalValue, 0);
  const weightedHealth = areaSummaries.reduce((sum, area) => sum + (area.stockHealth * area.totalValue), 0);
  return Math.round(weightedHealth / totalWeight);
}

export function calculateTotalInventoryValue(): number {
  return areaSummaries.reduce((sum, area) => sum + area.totalValue, 0);
}

export function countCriticalAlerts(): number {
  return alerts.filter(a => a.type === 'critical' && !a.acknowledged).length;
}

export function getAreaMaterials(area: PlantArea): Material[] {
  return materials.filter(m => m.area === area);
}

export function formatCurrency(value: number): string {
  if (value >= 10000000) {
    return `Rs ${(value / 10000000).toFixed(2)} Cr`;
  } else if (value >= 100000) {
    return `Rs ${(value / 100000).toFixed(2)} L`;
  }
  return `Rs ${value.toLocaleString()}`;
}

export function formatQuantity(value: number, unit: string): string {
  return `${value.toLocaleString()} ${unit}`;
}
