'use client';

import { createContext, useContext, useState, useCallback, useMemo, type ReactNode } from 'react';
import {
  type Material,
  type AreaSummary,
  type Alert,
  type PlantArea,
  materials as initialMaterials,
} from './data';

// Validation types
export interface ValidationError {
  field: string;
  message: string;
}

export interface MaterialFormData {
  name: string;
  category: string;
  unit: string;
  area: PlantArea;
  currentStock: number;
  minStock: number;
  maxStock: number;
  avgDailyConsumption: number;
  baseCost: number;
  landedCost: number;
  holdingCostPerDay: number;
  leadTimeInDays: number;
}

interface DataContextType {
  // Data
  materials: Material[];
  areaSummaries: AreaSummary[];
  alerts: Alert[];
  
  // Material CRUD
  addMaterial: (data: MaterialFormData) => { success: boolean; errors?: ValidationError[] };
  updateMaterial: (id: string, data: Partial<MaterialFormData>) => { success: boolean; errors?: ValidationError[] };
  deleteMaterial: (id: string) => void;
  
  // Alert management
  acknowledgeAlert: (id: string) => void;
  
  // Validation
  validateMaterial: (data: Partial<MaterialFormData>) => ValidationError[];
  
  // Computed values
  getAreaMaterials: (area: PlantArea) => Material[];
  calculateAreaSummary: (area: PlantArea) => AreaSummary | undefined;
}

const DataContext = createContext<DataContextType | undefined>(undefined);

function calculateMaterialStatus(material: Pick<Material, 'currentStock' | 'minStock' | 'maxStock'>): Material['status'] {
  const { currentStock, minStock, maxStock } = material;
  if (currentStock < minStock * 0.75) return 'critical';
  if (currentStock < minStock) return 'low';
  if (currentStock > maxStock * 0.9) return 'excess';
  return 'optimal';
}

function calculateDaysOfInventory(currentStock: number, avgDailyConsumption: number): number {
  if (avgDailyConsumption <= 0) return 999;
  return Math.round((currentStock / avgDailyConsumption) * 10) / 10;
}

function generateMaterialId(area: PlantArea, materials: Material[]): string {
  const areaMaterials = materials.filter(m => m.area === area);
  const maxNum = areaMaterials.reduce((max, m) => {
    const num = parseInt(m.id.split('-')[1] || '0');
    return num > max ? num : max;
  }, 0);
  return `${area}-${String(maxNum + 1).padStart(3, '0')}`;
}

// Generate alerts dynamically based on material status
function generateAlertsFromMaterials(materials: Material[]): Alert[] {
  const alerts: Alert[] = [];
  
  materials.forEach(material => {
    if (material.status === 'critical') {
      alerts.push({
        id: `ALT-${material.id}-critical`,
        type: 'critical',
        title: `${material.name} Critical Shortage`,
        description: `${material.area} ${material.name} at ${material.currentStock.toLocaleString()} ${material.unit} vs ${material.minStock.toLocaleString()} ${material.unit} minimum. Immediate action required.`,
        area: material.area,
        materialId: material.id,
        timestamp: new Date().toISOString(),
        acknowledged: false,
      });
    } else if (material.status === 'low') {
      alerts.push({
        id: `ALT-${material.id}-warning`,
        type: 'warning',
        title: `${material.name} Below Target`,
        description: `${material.area} ${material.name} at ${material.currentStock.toLocaleString()} ${material.unit}, approaching minimum of ${material.minStock.toLocaleString()} ${material.unit}. Schedule procurement.`,
        area: material.area,
        materialId: material.id,
        timestamp: new Date().toISOString(),
        acknowledged: false,
      });
    } else if (material.status === 'excess') {
      alerts.push({
        id: `ALT-${material.id}-info`,
        type: 'info',
        title: `${material.name} Excess Stock`,
        description: `${material.area} ${material.name} at ${material.currentStock.toLocaleString()} ${material.unit}, above optimal level of ${material.maxStock.toLocaleString()} ${material.unit}. Consider reducing orders.`,
        area: material.area,
        materialId: material.id,
        timestamp: new Date().toISOString(),
        acknowledged: false,
      });
    }
  });
  
  return alerts;
}

export function DataProvider({ children }: { children: ReactNode }) {
  const [materials, setMaterials] = useState<Material[]>(initialMaterials);
  const [acknowledgedAlertIds, setAcknowledgedAlertIds] = useState<Set<string>>(new Set());
  
  // Validate material data
  const validateMaterial = useCallback((data: Partial<MaterialFormData>): ValidationError[] => {
    const errors: ValidationError[] = [];
    
    if (!data.name?.trim()) {
      errors.push({ field: 'name', message: 'Material name is required' });
    }
    
    if (!data.category?.trim()) {
      errors.push({ field: 'category', message: 'Category is required' });
    }
    
    if (!data.unit?.trim()) {
      errors.push({ field: 'unit', message: 'Unit is required' });
    }
    
    if (!data.area) {
      errors.push({ field: 'area', message: 'Plant area is required' });
    }
    
    if (data.currentStock !== undefined && data.currentStock < 0) {
      errors.push({ field: 'currentStock', message: 'Current stock cannot be negative' });
    }
    
    if (data.minStock !== undefined && data.minStock < 0) {
      errors.push({ field: 'minStock', message: 'Minimum stock cannot be negative' });
    }
    
    if (data.maxStock !== undefined && data.maxStock < 0) {
      errors.push({ field: 'maxStock', message: 'Maximum stock cannot be negative' });
    }
    
    if (data.minStock !== undefined && data.maxStock !== undefined && data.minStock >= data.maxStock) {
      errors.push({ field: 'maxStock', message: 'Maximum stock must be greater than minimum stock' });
    }
    
    if (data.avgDailyConsumption !== undefined && data.avgDailyConsumption < 0) {
      errors.push({ field: 'avgDailyConsumption', message: 'Daily consumption cannot be negative' });
    }
    
    if (data.baseCost !== undefined && data.baseCost < 0) {
      errors.push({ field: 'baseCost', message: 'Base cost cannot be negative' });
    }
    
    if (data.landedCost !== undefined && data.landedCost < 0) {
      errors.push({ field: 'landedCost', message: 'Landed cost cannot be negative' });
    }
    
    if (data.baseCost !== undefined && data.landedCost !== undefined && data.landedCost < data.baseCost) {
      errors.push({ field: 'landedCost', message: 'Landed cost should be greater than or equal to base cost' });
    }
    
    if (data.leadTimeInDays !== undefined && data.leadTimeInDays < 0) {
      errors.push({ field: 'leadTimeInDays', message: 'Lead time cannot be negative' });
    }
    
    return errors;
  }, []);
  
  // Add new material
  const addMaterial = useCallback((data: MaterialFormData): { success: boolean; errors?: ValidationError[] } => {
    const errors = validateMaterial(data);
    if (errors.length > 0) {
      return { success: false, errors };
    }
    
    const newMaterial: Material = {
      id: generateMaterialId(data.area, materials),
      name: data.name.trim(),
      category: data.category.trim(),
      unit: data.unit.trim(),
      area: data.area,
      currentStock: data.currentStock,
      minStock: data.minStock,
      maxStock: data.maxStock,
      avgDailyConsumption: data.avgDailyConsumption,
      daysOfInventory: calculateDaysOfInventory(data.currentStock, data.avgDailyConsumption),
      baseCost: data.baseCost,
      landedCost: data.landedCost,
      holdingCostPerDay: data.holdingCostPerDay,
      leadTimeInDays: data.leadTimeInDays,
      lastUpdated: new Date().toISOString(),
      status: calculateMaterialStatus(data),
    };
    
    setMaterials(prev => [...prev, newMaterial]);
    return { success: true };
  }, [materials, validateMaterial]);
  
  // Update existing material
  const updateMaterial = useCallback((id: string, data: Partial<MaterialFormData>): { success: boolean; errors?: ValidationError[] } => {
    const existing = materials.find(m => m.id === id);
    if (!existing) {
      return { success: false, errors: [{ field: 'id', message: 'Material not found' }] };
    }
    
    const mergedData = { ...existing, ...data };
    const errors = validateMaterial(mergedData);
    if (errors.length > 0) {
      return { success: false, errors };
    }
    
    setMaterials(prev => prev.map(m => {
      if (m.id !== id) return m;
      
      const updated: Material = {
        ...m,
        ...data,
        daysOfInventory: calculateDaysOfInventory(
          data.currentStock ?? m.currentStock,
          data.avgDailyConsumption ?? m.avgDailyConsumption
        ),
        status: calculateMaterialStatus({
          currentStock: data.currentStock ?? m.currentStock,
          minStock: data.minStock ?? m.minStock,
          maxStock: data.maxStock ?? m.maxStock,
        }),
        lastUpdated: new Date().toISOString(),
      };
      return updated;
    }));
    
    return { success: true };
  }, [materials, validateMaterial]);
  
  // Delete material
  const deleteMaterial = useCallback((id: string) => {
    setMaterials(prev => prev.filter(m => m.id !== id));
  }, []);
  
  // Acknowledge alert
  const acknowledgeAlert = useCallback((id: string) => {
    setAcknowledgedAlertIds(prev => new Set([...prev, id]));
  }, []);
  
  // Get materials by area
  const getAreaMaterials = useCallback((area: PlantArea): Material[] => {
    return materials.filter(m => m.area === area);
  }, [materials]);
  
  // Calculate area summary dynamically
  const areaSummaries = useMemo((): AreaSummary[] => {
    const areaNames: Record<PlantArea, string> = {
      BF: 'Blast Furnace',
      SMS: 'Steel Melting Shop',
      LRF: 'Ladle Refining',
      CCM: 'Continuous Casting',
      HRM: 'Hot Rolling Mill',
      CRM: 'Cold Rolling Mill',
    };
    
    const areas: PlantArea[] = ['BF', 'SMS', 'LRF', 'CCM', 'HRM', 'CRM'];
    
    return areas.map(area => {
      const areaMaterials = materials.filter(m => m.area === area);
      const totalValue = areaMaterials.reduce((sum, m) => sum + (m.currentStock * m.landedCost), 0);
      const criticalItems = areaMaterials.filter(m => m.status === 'critical').length;
      const lowItems = areaMaterials.filter(m => m.status === 'low').length;
      
      // Calculate weighted stock health
      const optimalCount = areaMaterials.filter(m => m.status === 'optimal').length;
      const excessCount = areaMaterials.filter(m => m.status === 'excess').length;
      const totalItems = areaMaterials.length || 1;
      const stockHealth = Math.round(
        ((optimalCount * 100 + excessCount * 80 + lowItems * 50 + criticalItems * 20) / totalItems)
      );
      
      return {
        area,
        name: areaNames[area],
        totalMaterials: areaMaterials.length,
        stockHealth: Math.min(100, stockHealth) || (areaMaterials.length === 0 ? 100 : 0),
        totalValue,
        criticalItems,
        lowItems,
      };
    });
  }, [materials]);
  
  const calculateAreaSummary = useCallback((area: PlantArea): AreaSummary | undefined => {
    return areaSummaries.find(a => a.area === area);
  }, [areaSummaries]);
  
  // Generate alerts dynamically based on current material status
  const alerts = useMemo((): Alert[] => {
    const generatedAlerts = generateAlertsFromMaterials(materials);
    // Apply acknowledged state
    return generatedAlerts.map(alert => ({
      ...alert,
      acknowledged: acknowledgedAlertIds.has(alert.id),
    }));
  }, [materials, acknowledgedAlertIds]);
  
  const value: DataContextType = {
    materials,
    areaSummaries,
    alerts,
    addMaterial,
    updateMaterial,
    deleteMaterial,
    acknowledgeAlert,
    validateMaterial,
    getAreaMaterials,
    calculateAreaSummary,
  };
  
  return (
    <DataContext.Provider value={value}>
      {children}
    </DataContext.Provider>
  );
}

export function useData() {
  const context = useContext(DataContext);
  if (!context) {
    throw new Error('useData must be used within a DataProvider');
  }
  return context;
}
