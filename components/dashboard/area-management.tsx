'use client';

import { useState } from 'react';
import {
  Plus,
  Pencil,
  Trash2,
  ChevronDown,
  ChevronUp,
  Search,
  Filter,
  MoreHorizontal,
  Package,
  IndianRupee,
  AlertTriangle,
  TrendingUp,
} from 'lucide-react';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { Input } from '@/components/ui/input';
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
} from '@/components/ui/dialog';
import {
  AlertDialog,
  AlertDialogAction,
  AlertDialogCancel,
  AlertDialogContent,
  AlertDialogDescription,
  AlertDialogFooter,
  AlertDialogHeader,
  AlertDialogTitle,
} from '@/components/ui/alert-dialog';
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuTrigger,
} from '@/components/ui/dropdown-menu';
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from '@/components/ui/select';
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from '@/components/ui/table';
import {
  Collapsible,
  CollapsibleContent,
  CollapsibleTrigger,
} from '@/components/ui/collapsible';
import { MaterialForm } from './material-form';
import { useData, type MaterialFormData } from '@/lib/data-context';
import type { Material, PlantArea, AreaSummary } from '@/lib/data';
import { formatCurrency, formatQuantity } from '@/lib/data';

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

function AreaSummaryHeader({ area, onAddMaterial }: { area: AreaSummary; onAddMaterial: () => void }) {
  return (
    <div className="flex items-center justify-between py-3">
      <div className="flex items-center gap-4">
        <div>
          <h3 className="font-semibold">{area.name}</h3>
          <p className="text-xs text-muted-foreground">{area.area} | {area.totalMaterials} materials</p>
        </div>
        <div className="hidden sm:flex items-center gap-4 text-xs">
          <div className="flex items-center gap-1.5">
            <TrendingUp className="h-3 w-3 text-muted-foreground" />
            <span className={area.stockHealth >= 80 ? 'text-success' : area.stockHealth >= 60 ? 'text-warning' : 'text-destructive'}>
              {area.stockHealth}% Health
            </span>
          </div>
          <div className="flex items-center gap-1.5">
            <IndianRupee className="h-3 w-3 text-muted-foreground" />
            <span>{formatCurrency(area.totalValue)}</span>
          </div>
          {(area.criticalItems > 0 || area.lowItems > 0) && (
            <div className="flex items-center gap-1.5">
              <AlertTriangle className="h-3 w-3 text-warning" />
              <span className="text-warning">
                {area.criticalItems + area.lowItems} at risk
              </span>
            </div>
          )}
        </div>
      </div>
      <div className="flex items-center gap-2">
        <Button size="sm" variant="outline" onClick={onAddMaterial}>
          <Plus className="mr-1 h-3 w-3" />
          Add Material
        </Button>
      </div>
    </div>
  );
}

interface AreaMaterialsTableProps {
  materials: Material[];
  onEdit: (material: Material) => void;
  onDelete: (material: Material) => void;
}

function AreaMaterialsTable({ materials, onEdit, onDelete }: AreaMaterialsTableProps) {
  if (materials.length === 0) {
    return (
      <div className="flex flex-col items-center justify-center py-8 text-center">
        <Package className="h-10 w-10 text-muted-foreground/50 mb-2" />
        <p className="text-sm text-muted-foreground">No materials in this area</p>
        <p className="text-xs text-muted-foreground">Add materials to start tracking</p>
      </div>
    );
  }
  
  return (
    <Table>
      <TableHeader>
        <TableRow className="hover:bg-transparent">
          <TableHead className="text-xs w-[200px]">Material</TableHead>
          <TableHead className="text-xs">Status</TableHead>
          <TableHead className="text-xs text-right">Current Stock</TableHead>
          <TableHead className="text-xs text-right">Min / Max</TableHead>
          <TableHead className="text-xs text-right">DOI</TableHead>
          <TableHead className="text-xs text-right">Landed Cost</TableHead>
          <TableHead className="text-xs text-right">Total Value</TableHead>
          <TableHead className="text-xs w-[60px]"></TableHead>
        </TableRow>
      </TableHeader>
      <TableBody>
        {materials.map((material) => (
          <TableRow key={material.id}>
            <TableCell className="py-2">
              <div>
                <p className="text-sm font-medium">{material.name}</p>
                <p className="text-xs text-muted-foreground">{material.id} | {material.category}</p>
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
                material.daysOfInventory < 10 ? 'text-destructive' : 
                material.daysOfInventory < 15 ? 'text-warning' : ''
              }`}>
                {material.daysOfInventory.toFixed(1)}d
              </span>
            </TableCell>
            <TableCell className="text-right font-mono text-sm">
              {formatCurrency(material.landedCost)}/{material.unit}
            </TableCell>
            <TableCell className="text-right font-mono text-sm">
              {formatCurrency(material.currentStock * material.landedCost)}
            </TableCell>
            <TableCell>
              <DropdownMenu>
                <DropdownMenuTrigger asChild>
                  <Button variant="ghost" size="icon" className="h-8 w-8">
                    <MoreHorizontal className="h-4 w-4" />
                    <span className="sr-only">Actions</span>
                  </Button>
                </DropdownMenuTrigger>
                <DropdownMenuContent align="end">
                  <DropdownMenuItem onClick={() => onEdit(material)}>
                    <Pencil className="mr-2 h-4 w-4" />
                    Edit
                  </DropdownMenuItem>
                  <DropdownMenuItem 
                    onClick={() => onDelete(material)}
                    className="text-destructive focus:text-destructive"
                  >
                    <Trash2 className="mr-2 h-4 w-4" />
                    Delete
                  </DropdownMenuItem>
                </DropdownMenuContent>
              </DropdownMenu>
            </TableCell>
          </TableRow>
        ))}
      </TableBody>
    </Table>
  );
}

export function AreaManagement() {
  const { materials, areaSummaries, addMaterial, updateMaterial, deleteMaterial, getAreaMaterials } = useData();
  
  // UI State
  const [expandedAreas, setExpandedAreas] = useState<PlantArea[]>(['BF', 'SMS']);
  const [searchQuery, setSearchQuery] = useState('');
  const [statusFilter, setStatusFilter] = useState<Material['status'] | 'all'>('all');
  
  // Dialog state
  const [isFormOpen, setIsFormOpen] = useState(false);
  const [editingMaterial, setEditingMaterial] = useState<Material | undefined>();
  const [defaultArea, setDefaultArea] = useState<PlantArea>('BF');
  const [deleteConfirm, setDeleteConfirm] = useState<Material | null>(null);
  
  const toggleArea = (area: PlantArea) => {
    setExpandedAreas(prev => 
      prev.includes(area) ? prev.filter(a => a !== area) : [...prev, area]
    );
  };
  
  const handleAddMaterial = (area: PlantArea) => {
    setDefaultArea(area);
    setEditingMaterial(undefined);
    setIsFormOpen(true);
  };
  
  const handleEditMaterial = (material: Material) => {
    setEditingMaterial(material);
    setDefaultArea(material.area);
    setIsFormOpen(true);
  };
  
  const handleDeleteMaterial = (material: Material) => {
    setDeleteConfirm(material);
  };
  
  const confirmDelete = () => {
    if (deleteConfirm) {
      deleteMaterial(deleteConfirm.id);
      setDeleteConfirm(null);
    }
  };
  
  const handleFormSubmit = (data: MaterialFormData) => {
    if (editingMaterial) {
      const result = updateMaterial(editingMaterial.id, data);
      if (result.success) {
        setIsFormOpen(false);
        setEditingMaterial(undefined);
      }
      return result;
    } else {
      const result = addMaterial(data);
      if (result.success) {
        setIsFormOpen(false);
        // Expand the area where material was added
        if (!expandedAreas.includes(data.area)) {
          setExpandedAreas(prev => [...prev, data.area]);
        }
      }
      return result;
    }
  };
  
  const handleFormCancel = () => {
    setIsFormOpen(false);
    setEditingMaterial(undefined);
  };
  
  // Filter materials
  const getFilteredMaterials = (area: PlantArea): Material[] => {
    let areaMaterials = getAreaMaterials(area);
    
    if (searchQuery) {
      const query = searchQuery.toLowerCase();
      areaMaterials = areaMaterials.filter(m => 
        m.name.toLowerCase().includes(query) ||
        m.id.toLowerCase().includes(query) ||
        m.category.toLowerCase().includes(query)
      );
    }
    
    if (statusFilter !== 'all') {
      areaMaterials = areaMaterials.filter(m => m.status === statusFilter);
    }
    
    return areaMaterials;
  };
  
  return (
    <>
      <Card>
        <CardHeader className="pb-3">
          <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
            <div>
              <CardTitle className="text-lg">Plant Area Management</CardTitle>
              <p className="text-sm text-muted-foreground mt-1">
                Manage materials, quantities, and values across all plant areas
              </p>
            </div>
            <Button onClick={() => handleAddMaterial('BF')}>
              <Plus className="mr-2 h-4 w-4" />
              Add Material
            </Button>
          </div>
          
          {/* Search and Filters */}
          <div className="flex flex-col gap-3 pt-4 sm:flex-row">
            <div className="relative flex-1">
              <Search className="absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-muted-foreground" />
              <Input
                placeholder="Search materials..."
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                className="pl-9"
              />
            </div>
            <Select value={statusFilter} onValueChange={(value) => setStatusFilter(value as Material['status'] | 'all')}>
              <SelectTrigger className="w-full sm:w-[150px]">
                <Filter className="mr-2 h-4 w-4" />
                <SelectValue placeholder="Filter status" />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="all">All Status</SelectItem>
                <SelectItem value="critical">Critical</SelectItem>
                <SelectItem value="low">Low</SelectItem>
                <SelectItem value="optimal">Optimal</SelectItem>
                <SelectItem value="excess">Excess</SelectItem>
              </SelectContent>
            </Select>
          </div>
        </CardHeader>
        
        <CardContent className="pt-0">
          <div className="space-y-2">
            {areaSummaries.map((area) => {
              const isExpanded = expandedAreas.includes(area.area);
              const filteredMaterials = getFilteredMaterials(area.area);
              
              return (
                <Collapsible key={area.area} open={isExpanded} onOpenChange={() => toggleArea(area.area)}>
                  <div className="rounded-lg border">
                    <CollapsibleTrigger asChild>
                      <div className="flex items-center justify-between px-4 cursor-pointer hover:bg-muted/50 transition-colors">
                        <AreaSummaryHeader area={area} onAddMaterial={() => handleAddMaterial(area.area)} />
                        <Button variant="ghost" size="icon" className="h-8 w-8 ml-2">
                          {isExpanded ? (
                            <ChevronUp className="h-4 w-4" />
                          ) : (
                            <ChevronDown className="h-4 w-4" />
                          )}
                        </Button>
                      </div>
                    </CollapsibleTrigger>
                    <CollapsibleContent>
                      <div className="border-t px-4 py-2">
                        <AreaMaterialsTable
                          materials={filteredMaterials}
                          onEdit={handleEditMaterial}
                          onDelete={handleDeleteMaterial}
                        />
                      </div>
                    </CollapsibleContent>
                  </div>
                </Collapsible>
              );
            })}
          </div>
        </CardContent>
      </Card>
      
      {/* Add/Edit Material Dialog */}
      <Dialog open={isFormOpen} onOpenChange={setIsFormOpen}>
        <DialogContent className="max-w-2xl max-h-[90vh] overflow-y-auto">
          <DialogHeader>
            <DialogTitle>
              {editingMaterial ? 'Edit Material' : 'Add New Material'}
            </DialogTitle>
            <DialogDescription>
              {editingMaterial 
                ? `Update the details for ${editingMaterial.name}`
                : 'Enter the details for the new material. All fields with * are required.'
              }
            </DialogDescription>
          </DialogHeader>
          <MaterialForm
            material={editingMaterial}
            defaultArea={defaultArea}
            onSubmit={handleFormSubmit}
            onCancel={handleFormCancel}
          />
        </DialogContent>
      </Dialog>
      
      {/* Delete Confirmation Dialog */}
      <AlertDialog open={!!deleteConfirm} onOpenChange={() => setDeleteConfirm(null)}>
        <AlertDialogContent>
          <AlertDialogHeader>
            <AlertDialogTitle>Delete Material</AlertDialogTitle>
            <AlertDialogDescription>
              Are you sure you want to delete <strong>{deleteConfirm?.name}</strong> ({deleteConfirm?.id})? 
              This action cannot be undone.
            </AlertDialogDescription>
          </AlertDialogHeader>
          <AlertDialogFooter>
            <AlertDialogCancel>Cancel</AlertDialogCancel>
            <AlertDialogAction onClick={confirmDelete} className="bg-destructive text-destructive-foreground hover:bg-destructive/90">
              Delete
            </AlertDialogAction>
          </AlertDialogFooter>
        </AlertDialogContent>
      </AlertDialog>
    </>
  );
}
