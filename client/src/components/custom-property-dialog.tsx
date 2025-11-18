import { useState } from "react";
import { Dialog, DialogContent, DialogDescription, DialogFooter, DialogHeader, DialogTitle } from "@/components/ui/dialog";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Switch } from "@/components/ui/switch";
import { CustomProperty, InsertCustomProperty } from "@shared/schema";

interface CustomPropertyDialogProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  onSave: (property: InsertCustomProperty) => void;
  editProperty?: CustomProperty;
}

export default function CustomPropertyDialog({
  open,
  onOpenChange,
  onSave,
  editProperty,
}: CustomPropertyDialogProps) {
  const [formData, setFormData] = useState<InsertCustomProperty>(() => {
    if (editProperty) {
      return {
        name: editProperty.name,
        description: editProperty.description || "",
        category: editProperty.category,
        unit: editProperty.unit || "",
        hasRange: editProperty.hasRange,
        rangeMin: editProperty.rangeMin || undefined,
        rangeMax: editProperty.rangeMax || undefined,
        rangeStep: editProperty.rangeStep || undefined,
        calculationType: editProperty.calculationType || "backend",
        calculationConfig: editProperty.calculationConfig || null,
        isActive: editProperty.isActive ?? true,
      };
    }
    return {
      name: "",
      description: "",
      category: "custom",
      unit: "",
      hasRange: false,
      calculationType: "backend",
      calculationConfig: null,
      isActive: true,
    };
  });

  const handleSave = () => {
    onSave(formData);
    // Don't close dialog here - let the parent component handle it after mutation success
    // Reset form for next use
    setFormData({
      name: "",
      description: "",
      category: "custom",
      unit: "",
      hasRange: false,
      calculationType: "backend",
      calculationConfig: null,
      isActive: true,
    });
  };

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="sm:max-w-[550px]">
        <DialogHeader>
          <DialogTitle>{editProperty ? "Edit" : "Create"} Custom Property</DialogTitle>
          <DialogDescription>
            Define a custom property objective for molecular optimization
          </DialogDescription>
        </DialogHeader>

        <div className="space-y-4 py-4">
          <div className="space-y-2">
            <Label htmlFor="name">Property Name</Label>
            <Input
              id="name"
              placeholder="e.g., Custom Solubility Score"
              value={formData.name}
              onChange={(e) => setFormData({ ...formData, name: e.target.value })}
              data-testid="input-custom-property-name"
            />
          </div>

          <div className="space-y-2">
            <Label htmlFor="description">Description</Label>
            <Textarea
              id="description"
              placeholder="Describe what this property measures..."
              value={formData.description || ""}
              onChange={(e) => setFormData({ ...formData, description: e.target.value })}
              data-testid="input-custom-property-description"
            />
          </div>

          <div className="grid grid-cols-2 gap-4">
            <div className="space-y-2">
              <Label htmlFor="category">Category</Label>
              <Select
                value={formData.category}
                onValueChange={(value) => setFormData({ ...formData, category: value })}
              >
                <SelectTrigger id="category" data-testid="select-custom-property-category">
                  <SelectValue />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="custom">Custom</SelectItem>
                  <SelectItem value="structural">Structural</SelectItem>
                  <SelectItem value="admet">ADMET</SelectItem>
                  <SelectItem value="safety">Safety & Toxicity</SelectItem>
                  <SelectItem value="physical">Physical Properties</SelectItem>
                  <SelectItem value="target">Target-Specific</SelectItem>
                </SelectContent>
              </Select>
            </div>

            <div className="space-y-2">
              <Label htmlFor="unit">Unit (optional)</Label>
              <Input
                id="unit"
                placeholder="e.g., mg/L, nM"
                value={formData.unit || ""}
                onChange={(e) => setFormData({ ...formData, unit: e.target.value })}
                data-testid="input-custom-property-unit"
              />
            </div>
          </div>

          <div className="space-y-2">
            <Label htmlFor="calculationType">Calculation Type</Label>
            <Select
              value={formData.calculationType || "backend"}
              onValueChange={(value) => setFormData({ ...formData, calculationType: value })}
            >
              <SelectTrigger id="calculationType" data-testid="select-calculation-type">
                <SelectValue />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="backend">Backend Calculation</SelectItem>
                <SelectItem value="model">ML Model Prediction</SelectItem>
                <SelectItem value="manual">Manual Input</SelectItem>
              </SelectContent>
            </Select>
          </div>

          <div className="flex items-center justify-between p-3 border rounded-lg">
            <div className="space-y-0.5">
              <Label htmlFor="hasRange">Enable Range Configuration</Label>
              <p className="text-xs text-muted-foreground">
                Allow users to set min/max target values
              </p>
            </div>
            <Switch
              id="hasRange"
              checked={formData.hasRange}
              onCheckedChange={(checked) => setFormData({ ...formData, hasRange: checked })}
              data-testid="switch-has-range"
            />
          </div>

          {formData.hasRange && (
            <div className="grid grid-cols-3 gap-3 p-3 border rounded-lg bg-muted">
              <div className="space-y-2">
                <Label htmlFor="rangeMin">Min Value</Label>
                <Input
                  id="rangeMin"
                  type="number"
                  placeholder="0"
                  value={formData.rangeMin || ""}
                  onChange={(e) => setFormData({ ...formData, rangeMin: parseFloat(e.target.value) || undefined })}
                  data-testid="input-range-min"
                />
              </div>
              <div className="space-y-2">
                <Label htmlFor="rangeMax">Max Value</Label>
                <Input
                  id="rangeMax"
                  type="number"
                  placeholder="100"
                  value={formData.rangeMax || ""}
                  onChange={(e) => setFormData({ ...formData, rangeMax: parseFloat(e.target.value) || undefined })}
                  data-testid="input-range-max"
                />
              </div>
              <div className="space-y-2">
                <Label htmlFor="rangeStep">Step</Label>
                <Input
                  id="rangeStep"
                  type="number"
                  placeholder="1"
                  value={formData.rangeStep || ""}
                  onChange={(e) => setFormData({ ...formData, rangeStep: parseFloat(e.target.value) || undefined })}
                  data-testid="input-range-step"
                />
              </div>
            </div>
          )}
        </div>

        <DialogFooter>
          <Button variant="outline" onClick={() => onOpenChange(false)} data-testid="button-cancel">
            Cancel
          </Button>
          <Button 
            onClick={handleSave} 
            disabled={!formData.name.trim()}
            data-testid="button-save-custom-property"
          >
            {editProperty ? "Update" : "Create"} Property
          </Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  );
}
