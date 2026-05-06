'use client';

import { useState, useEffect } from 'react';
import { Save, X, AlertCircle } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Spinner } from '@/components/ui/spinner';
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from '@/components/ui/select';
import {
  Field,
  FieldLabel,
  FieldError,
  FieldGroup,
  FieldDescription,
} from '@/components/ui/field';
import { Alert, AlertDescription } from '@/components/ui/alert';
import type { Material, PlantArea } from '@/lib/data';
import type { MaterialFormData, ValidationError } from '@/lib/data-context';

interface MaterialFormProps {
  material?: Material;
  defaultArea?: PlantArea;
  onSubmit: (data: MaterialFormData) => { success: boolean; errors?: ValidationError[] };
  onCancel: () => void;
}

const PLANT_AREAS: { value: PlantArea; label: string }[] = [
  { value: 'BF', label: 'Blast Furnace (BF)' },
  { value: 'SMS', label: 'Steel Melting Shop (SMS)' },
  { value: 'LRF', label: 'Ladle Refining (LRF)' },
  { value: 'CCM', label: 'Continuous Casting (CCM)' },
  { value: 'HRM', label: 'Hot Rolling Mill (HRM)' },
  { value: 'CRM', label: 'Cold Rolling Mill (CRM)' },
];

const CATEGORIES = [
  'Raw Material',
  'Fuel',
  'Flux',
  'Additive',
  'Metallic',
  'Consumable',
  'Spares',
  'Treatment',
  'Deoxidizer',
  'Coating',
];

const UNITS = ['MT', 'KL', 'NOS', 'KG', 'L'];

export function MaterialForm({ material, defaultArea, onSubmit, onCancel }: MaterialFormProps) {
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [formErrors, setFormErrors] = useState<ValidationError[]>([]);
  const [submitError, setSubmitError] = useState<string | null>(null);
  
  // Form state
  const [formData, setFormData] = useState<MaterialFormData>({
    name: material?.name ?? '',
    category: material?.category ?? '',
    unit: material?.unit ?? 'MT',
    area: material?.area ?? defaultArea ?? 'BF',
    currentStock: material?.currentStock ?? 0,
    minStock: material?.minStock ?? 0,
    maxStock: material?.maxStock ?? 0,
    avgDailyConsumption: material?.avgDailyConsumption ?? 0,
    baseCost: material?.baseCost ?? 0,
    landedCost: material?.landedCost ?? 0,
    holdingCostPerDay: material?.holdingCostPerDay ?? 0,
    leadTimeInDays: material?.leadTimeInDays ?? 0,
  });
  
  // Reset form when material changes
  useEffect(() => {
    if (material) {
      setFormData({
        name: material.name,
        category: material.category,
        unit: material.unit,
        area: material.area,
        currentStock: material.currentStock,
        minStock: material.minStock,
        maxStock: material.maxStock,
        avgDailyConsumption: material.avgDailyConsumption,
        baseCost: material.baseCost,
        landedCost: material.landedCost,
        holdingCostPerDay: material.holdingCostPerDay,
        leadTimeInDays: material.leadTimeInDays,
      });
    }
  }, [material]);
  
  const getFieldError = (field: string): string | undefined => {
    return formErrors.find(e => e.field === field)?.message;
  };
  
  const handleInputChange = (field: keyof MaterialFormData, value: string | number) => {
    setFormData(prev => ({ ...prev, [field]: value }));
    // Clear error for this field when user starts typing
    setFormErrors(prev => prev.filter(e => e.field !== field));
    setSubmitError(null);
  };
  
  const handleNumericChange = (field: keyof MaterialFormData, value: string) => {
    const numValue = value === '' ? 0 : parseFloat(value);
    if (!isNaN(numValue)) {
      handleInputChange(field, numValue);
    }
  };
  
  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setIsSubmitting(true);
    setSubmitError(null);
    
    // Simulate async operation for better UX
    await new Promise(resolve => setTimeout(resolve, 300));
    
    const result = onSubmit(formData);
    
    if (!result.success && result.errors) {
      setFormErrors(result.errors);
      setSubmitError('Please fix the errors below');
    }
    
    setIsSubmitting(false);
  };
  
  return (
    <form onSubmit={handleSubmit} className="space-y-6">
      {submitError && (
        <Alert variant="destructive">
          <AlertCircle className="h-4 w-4" />
          <AlertDescription>{submitError}</AlertDescription>
        </Alert>
      )}
      
      <FieldGroup>
        {/* Basic Information */}
        <div className="grid gap-4 sm:grid-cols-2">
          <Field data-invalid={!!getFieldError('name')}>
            <FieldLabel htmlFor="name">Material Name</FieldLabel>
            <Input
              id="name"
              value={formData.name}
              onChange={(e) => handleInputChange('name', e.target.value)}
              placeholder="e.g., Iron Ore Fines"
              aria-invalid={!!getFieldError('name')}
            />
            <FieldError>{getFieldError('name')}</FieldError>
          </Field>
          
          <Field data-invalid={!!getFieldError('category')}>
            <FieldLabel htmlFor="category">Category</FieldLabel>
            <Select
              value={formData.category}
              onValueChange={(value) => handleInputChange('category', value)}
            >
              <SelectTrigger className="w-full" aria-invalid={!!getFieldError('category')}>
                <SelectValue placeholder="Select category" />
              </SelectTrigger>
              <SelectContent>
                {CATEGORIES.map((cat) => (
                  <SelectItem key={cat} value={cat}>{cat}</SelectItem>
                ))}
              </SelectContent>
            </Select>
            <FieldError>{getFieldError('category')}</FieldError>
          </Field>
        </div>
        
        <div className="grid gap-4 sm:grid-cols-2">
          <Field data-invalid={!!getFieldError('area')}>
            <FieldLabel htmlFor="area">Plant Area</FieldLabel>
            <Select
              value={formData.area}
              onValueChange={(value) => handleInputChange('area', value as PlantArea)}
            >
              <SelectTrigger className="w-full" aria-invalid={!!getFieldError('area')}>
                <SelectValue placeholder="Select area" />
              </SelectTrigger>
              <SelectContent>
                {PLANT_AREAS.map((area) => (
                  <SelectItem key={area.value} value={area.value}>{area.label}</SelectItem>
                ))}
              </SelectContent>
            </Select>
            <FieldError>{getFieldError('area')}</FieldError>
          </Field>
          
          <Field data-invalid={!!getFieldError('unit')}>
            <FieldLabel htmlFor="unit">Unit</FieldLabel>
            <Select
              value={formData.unit}
              onValueChange={(value) => handleInputChange('unit', value)}
            >
              <SelectTrigger className="w-full" aria-invalid={!!getFieldError('unit')}>
                <SelectValue placeholder="Select unit" />
              </SelectTrigger>
              <SelectContent>
                {UNITS.map((unit) => (
                  <SelectItem key={unit} value={unit}>{unit}</SelectItem>
                ))}
              </SelectContent>
            </Select>
            <FieldError>{getFieldError('unit')}</FieldError>
          </Field>
        </div>
      </FieldGroup>
      
      {/* Stock Levels */}
      <FieldGroup>
        <FieldDescription className="text-xs uppercase tracking-wide text-muted-foreground font-medium">
          Stock Levels
        </FieldDescription>
        
        <div className="grid gap-4 sm:grid-cols-3">
          <Field data-invalid={!!getFieldError('currentStock')}>
            <FieldLabel htmlFor="currentStock">Current Stock</FieldLabel>
            <Input
              id="currentStock"
              type="number"
              min="0"
              step="0.01"
              value={formData.currentStock || ''}
              onChange={(e) => handleNumericChange('currentStock', e.target.value)}
              placeholder="0"
              aria-invalid={!!getFieldError('currentStock')}
            />
            <FieldError>{getFieldError('currentStock')}</FieldError>
          </Field>
          
          <Field data-invalid={!!getFieldError('minStock')}>
            <FieldLabel htmlFor="minStock">Min Stock (Safety)</FieldLabel>
            <Input
              id="minStock"
              type="number"
              min="0"
              step="0.01"
              value={formData.minStock || ''}
              onChange={(e) => handleNumericChange('minStock', e.target.value)}
              placeholder="0"
              aria-invalid={!!getFieldError('minStock')}
            />
            <FieldError>{getFieldError('minStock')}</FieldError>
          </Field>
          
          <Field data-invalid={!!getFieldError('maxStock')}>
            <FieldLabel htmlFor="maxStock">Max Stock</FieldLabel>
            <Input
              id="maxStock"
              type="number"
              min="0"
              step="0.01"
              value={formData.maxStock || ''}
              onChange={(e) => handleNumericChange('maxStock', e.target.value)}
              placeholder="0"
              aria-invalid={!!getFieldError('maxStock')}
            />
            <FieldError>{getFieldError('maxStock')}</FieldError>
          </Field>
        </div>
        
        <Field data-invalid={!!getFieldError('avgDailyConsumption')}>
          <FieldLabel htmlFor="avgDailyConsumption">Avg. Daily Consumption</FieldLabel>
          <Input
            id="avgDailyConsumption"
            type="number"
            min="0"
            step="0.01"
            value={formData.avgDailyConsumption || ''}
            onChange={(e) => handleNumericChange('avgDailyConsumption', e.target.value)}
            placeholder="0"
            aria-invalid={!!getFieldError('avgDailyConsumption')}
          />
          <FieldDescription>
            Used to calculate Days of Inventory (DOI)
          </FieldDescription>
          <FieldError>{getFieldError('avgDailyConsumption')}</FieldError>
        </Field>
        
        <Field data-invalid={!!getFieldError('leadTimeInDays')}>
          <FieldLabel htmlFor="leadTimeInDays">Lead Time (in Days)</FieldLabel>
          <Input
            id="leadTimeInDays"
            type="number"
            min="0"
            step="1"
            value={formData.leadTimeInDays || ''}
            onChange={(e) => handleNumericChange('leadTimeInDays', e.target.value)}
            placeholder="0"
            aria-invalid={!!getFieldError('leadTimeInDays')}
          />
          <FieldDescription>
            Supplier delivery lead time affects reorder point calculations
          </FieldDescription>
          <FieldError>{getFieldError('leadTimeInDays')}</FieldError>
        </Field>
      </FieldGroup>
      
      {/* Cost Information */}
      <FieldGroup>
        <FieldDescription className="text-xs uppercase tracking-wide text-muted-foreground font-medium">
          Cost Information (Rs per {formData.unit})
        </FieldDescription>
        
        <div className="grid gap-4 sm:grid-cols-3">
          <Field data-invalid={!!getFieldError('baseCost')}>
            <FieldLabel htmlFor="baseCost">Base Cost</FieldLabel>
            <Input
              id="baseCost"
              type="number"
              min="0"
              step="0.01"
              value={formData.baseCost || ''}
              onChange={(e) => handleNumericChange('baseCost', e.target.value)}
              placeholder="0"
              aria-invalid={!!getFieldError('baseCost')}
            />
            <FieldError>{getFieldError('baseCost')}</FieldError>
          </Field>
          
          <Field data-invalid={!!getFieldError('landedCost')}>
            <FieldLabel htmlFor="landedCost">Landed Cost</FieldLabel>
            <Input
              id="landedCost"
              type="number"
              min="0"
              step="0.01"
              value={formData.landedCost || ''}
              onChange={(e) => handleNumericChange('landedCost', e.target.value)}
              placeholder="0"
              aria-invalid={!!getFieldError('landedCost')}
            />
            <FieldDescription>
              Including transport, handling, etc.
            </FieldDescription>
            <FieldError>{getFieldError('landedCost')}</FieldError>
          </Field>
          
          <Field data-invalid={!!getFieldError('holdingCostPerDay')}>
            <FieldLabel htmlFor="holdingCostPerDay">Holding Cost/Day</FieldLabel>
            <Input
              id="holdingCostPerDay"
              type="number"
              min="0"
              step="0.01"
              value={formData.holdingCostPerDay || ''}
              onChange={(e) => handleNumericChange('holdingCostPerDay', e.target.value)}
              placeholder="0"
              aria-invalid={!!getFieldError('holdingCostPerDay')}
            />
            <FieldError>{getFieldError('holdingCostPerDay')}</FieldError>
          </Field>
        </div>
      </FieldGroup>
      
      {/* Form Actions */}
      <div className="flex items-center justify-end gap-3 pt-4 border-t border-border">
        <Button type="button" variant="outline" onClick={onCancel} disabled={isSubmitting}>
          <X className="mr-2 h-4 w-4" />
          Cancel
        </Button>
        <Button type="submit" disabled={isSubmitting}>
          {isSubmitting ? (
            <>
              <Spinner className="mr-2" />
              Saving...
            </>
          ) : (
            <>
              <Save className="mr-2 h-4 w-4" />
              {material ? 'Update Material' : 'Add Material'}
            </>
          )}
        </Button>
      </div>
    </form>
  );
}
