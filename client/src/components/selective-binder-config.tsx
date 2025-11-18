import { useState } from "react";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Slider } from "@/components/ui/slider";
import { Badge } from "@/components/ui/badge";
import { Separator } from "@/components/ui/separator";
import { Target, Plus, Trash2, Shield, AlertTriangle } from "lucide-react";

interface TargetRequirement {
  targetId: number;
  targetName: string;
  type: "primary" | "anti";
  scoreThreshold: number;
  weight: number;
}

interface SelectivityConfig {
  targets: TargetRequirement[];
  minSelectivityRatio: number;
  selectivityWeight: number;
  maxAntiTargetScore: number;
  prioritizeSelectivity: boolean;
}

interface SelectiveBinderConfigProps {
  config: SelectivityConfig;
  onConfigChange: (config: SelectivityConfig) => void;
  availableTargets: Array<{
    id: number;
    name: string;
    pdbId: string;
    description: string;
    targetType: string;
  }>;
}

export default function SelectiveBinderConfig({
  config,
  onConfigChange,
  availableTargets,
}: SelectiveBinderConfigProps) {
  const [showAdvanced, setShowAdvanced] = useState(false);

  const handleChange = (field: keyof SelectivityConfig, value: any) => {
    onConfigChange({
      ...config,
      [field]: value,
    });
  };

  const addTarget = (type: "primary" | "anti") => {
    const availableTarget = availableTargets.find(
      t => !config.targets.some(target => target.targetId === t.id)
    );
    
    if (availableTarget) {
      const newTarget: TargetRequirement = {
        targetId: availableTarget.id,
        targetName: availableTarget.name,
        type,
        scoreThreshold: type === "primary" ? -8.0 : -5.0,
        weight: 1.0,
      };
      
      handleChange("targets", [...config.targets, newTarget]);
    }
  };

  const removeTarget = (targetId: number) => {
    handleChange("targets", config.targets.filter(t => t.targetId !== targetId));
  };

  const updateTarget = (targetId: number, field: keyof TargetRequirement, value: any) => {
    const updatedTargets = config.targets.map(target =>
      target.targetId === targetId ? { ...target, [field]: value } : target
    );
    handleChange("targets", updatedTargets);
  };

  const primaryTargets = config.targets.filter(t => t.type === "primary");
  const antiTargets = config.targets.filter(t => t.type === "anti");

  const calculateSelectivityRatio = (primaryScore: number, antiScore: number) => {
    if (antiScore >= 0) return Infinity;
    return Math.exp(-(primaryScore - antiScore));
  };

  const estimatedSelectivity = primaryTargets.length > 0 && antiTargets.length > 0
    ? calculateSelectivityRatio(
        Math.min(...primaryTargets.map(t => t.scoreThreshold)),
        Math.max(...antiTargets.map(t => t.scoreThreshold))
      )
    : 0;

  return (
    <Card className="w-full">
      <CardHeader>
        <CardTitle className="flex items-center gap-2">
          <Target className="w-5 h-5" />
          Selective Binder Configuration
        </CardTitle>
        <CardDescription>
          Generate molecules that bind selectively to target proteins while avoiding off-targets
        </CardDescription>
      </CardHeader>
      
      <CardContent className="space-y-6">
        {/* Primary Targets */}
        <div className="space-y-3">
          <div className="flex items-center justify-between">
            <Label className="text-sm font-medium flex items-center gap-2">
              <Shield className="w-4 h-4 text-green-600" />
              Primary Targets
            </Label>
            <Button
              variant="outline"
              size="sm"
              onClick={() => addTarget("primary")}
              disabled={primaryTargets.length >= 3}
            >
              <Plus className="w-4 h-4 mr-2" />
              Add Target
            </Button>
          </div>
          
          {primaryTargets.length === 0 ? (
            <div className="text-center py-4 text-muted-foreground border rounded-lg border-dashed">
              <Shield className="w-8 h-8 mx-auto mb-2 opacity-50" />
              <p className="text-sm">No primary targets configured</p>
              <p className="text-xs">Add targets you want molecules to bind to</p>
            </div>
          ) : (
            <div className="space-y-3">
              {primaryTargets.map((target) => (
                <div key={target.targetId} className="p-3 border rounded-lg">
                  <div className="flex items-center justify-between mb-3">
                    <div className="flex items-center gap-2">
                      <Badge className="bg-green-100 text-green-700 border-green-300">
                        Primary
                      </Badge>
                      <span className="font-medium">{target.targetName}</span>
                    </div>
                    <Button
                      variant="ghost"
                      size="sm"
                      onClick={() => removeTarget(target.targetId)}
                    >
                      <Trash2 className="w-4 h-4" />
                    </Button>
                  </div>
                  
                  <div className="grid grid-cols-2 gap-3">
                    <div>
                      <Label className="text-xs text-muted-foreground">
                        Min Score (kcal/mol)
                      </Label>
                      <div className="flex items-center gap-2">
                        <Slider
                          value={[target.scoreThreshold]}
                          onValueChange={(value) => updateTarget(target.targetId, "scoreThreshold", value[0])}
                          max={-5}
                          min={-12}
                          step={0.1}
                          className="flex-1"
                        />
                        <Badge variant="outline" className="text-xs min-w-[60px]">
                          {target.scoreThreshold.toFixed(1)}
                        </Badge>
                      </div>
                    </div>
                    
                    <div>
                      <Label className="text-xs text-muted-foreground">Weight</Label>
                      <div className="flex items-center gap-2">
                        <Slider
                          value={[target.weight]}
                          onValueChange={(value) => updateTarget(target.targetId, "weight", value[0])}
                          max={2}
                          min={0.1}
                          step={0.1}
                          className="flex-1"
                        />
                        <Badge variant="outline" className="text-xs min-w-[40px]">
                          {target.weight.toFixed(1)}
                        </Badge>
                      </div>
                    </div>
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>

        <Separator />

        {/* Anti-Targets */}
        <div className="space-y-3">
          <div className="flex items-center justify-between">
            <Label className="text-sm font-medium flex items-center gap-2">
              <AlertTriangle className="w-4 h-4 text-red-600" />
              Anti-Targets
            </Label>
            <Button
              variant="outline"
              size="sm"
              onClick={() => addTarget("anti")}
              disabled={antiTargets.length >= 5}
            >
              <Plus className="w-4 h-4 mr-2" />
              Add Anti-Target
            </Button>
          </div>
          
          {antiTargets.length === 0 ? (
            <div className="text-center py-4 text-muted-foreground border rounded-lg border-dashed">
              <AlertTriangle className="w-8 h-8 mx-auto mb-2 opacity-50" />
              <p className="text-sm">No anti-targets configured</p>
              <p className="text-xs">Add targets you want molecules to avoid</p>
            </div>
          ) : (
            <div className="space-y-3">
              {antiTargets.map((target) => (
                <div key={target.targetId} className="p-3 border rounded-lg">
                  <div className="flex items-center justify-between mb-3">
                    <div className="flex items-center gap-2">
                      <Badge className="bg-red-100 text-red-700 border-red-300">
                        Anti-Target
                      </Badge>
                      <span className="font-medium">{target.targetName}</span>
                    </div>
                    <Button
                      variant="ghost"
                      size="sm"
                      onClick={() => removeTarget(target.targetId)}
                    >
                      <Trash2 className="w-4 h-4" />
                    </Button>
                  </div>
                  
                  <div className="grid grid-cols-2 gap-3">
                    <div>
                      <Label className="text-xs text-muted-foreground">
                        Max Score (kcal/mol)
                      </Label>
                      <div className="flex items-center gap-2">
                        <Slider
                          value={[target.scoreThreshold]}
                          onValueChange={(value) => updateTarget(target.targetId, "scoreThreshold", value[0])}
                          max={-2}
                          min={-8}
                          step={0.1}
                          className="flex-1"
                        />
                        <Badge variant="outline" className="text-xs min-w-[60px]">
                          {target.scoreThreshold.toFixed(1)}
                        </Badge>
                      </div>
                    </div>
                    
                    <div>
                      <Label className="text-xs text-muted-foreground">Weight</Label>
                      <div className="flex items-center gap-2">
                        <Slider
                          value={[target.weight]}
                          onValueChange={(value) => updateTarget(target.targetId, "weight", value[0])}
                          max={2}
                          min={0.1}
                          step={0.1}
                          className="flex-1"
                        />
                        <Badge variant="outline" className="text-xs min-w-[40px]">
                          {target.weight.toFixed(1)}
                        </Badge>
                      </div>
                    </div>
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>

        <Separator />

        {/* Selectivity Metrics */}
        <div className="space-y-4">
          <Label className="text-sm font-medium">Selectivity Metrics</Label>
          
          <div className="grid grid-cols-2 gap-4">
            <div className="space-y-2">
              <div className="flex items-center justify-between">
                <Label className="text-xs text-muted-foreground">
                  Min Selectivity Ratio
                </Label>
                <Badge variant="outline" className="text-xs">
                  {config.minSelectivityRatio}x
                </Badge>
              </div>
              <Slider
                value={[config.minSelectivityRatio]}
                onValueChange={(value) => handleChange("minSelectivityRatio", value[0])}
                max={1000}
                min={10}
                step={10}
                className="w-full"
              />
            </div>
            
            <div className="space-y-2">
              <div className="flex items-center justify-between">
                <Label className="text-xs text-muted-foreground">
                  Selectivity Weight
                </Label>
                <Badge variant="outline" className="text-xs">
                  {config.selectivityWeight.toFixed(1)}
                </Badge>
              </div>
              <Slider
                value={[config.selectivityWeight]}
                onValueChange={(value) => handleChange("selectivityWeight", value[0])}
                max={1}
                min={0.1}
                step={0.1}
                className="w-full"
              />
            </div>
          </div>
        </div>

        {/* Selectivity Prediction */}
        {primaryTargets.length > 0 && antiTargets.length > 0 && (
          <div className="p-4 bg-muted rounded-lg">
            <h4 className="font-medium mb-2">Selectivity Prediction</h4>
            <div className="grid grid-cols-3 gap-4 text-sm">
              <div className="text-center">
                <div className="text-lg font-semibold text-green-600">
                  {primaryTargets.length}
                </div>
                <div className="text-muted-foreground">Primary Targets</div>
              </div>
              <div className="text-center">
                <div className="text-lg font-semibold text-red-600">
                  {antiTargets.length}
                </div>
                <div className="text-muted-foreground">Anti-Targets</div>
              </div>
              <div className="text-center">
                <div className="text-lg font-semibold text-blue-600">
                  {estimatedSelectivity > 999 ? "999+" : estimatedSelectivity.toFixed(0)}x
                </div>
                <div className="text-muted-foreground">Est. Selectivity</div>
              </div>
            </div>
          </div>
        )}

        {/* Target Selection Helper */}
        {config.targets.length === 0 && (
          <div className="p-4 bg-blue-50 rounded-lg">
            <h4 className="font-medium mb-2 text-blue-900">Getting Started</h4>
            <div className="text-sm text-blue-800 space-y-1">
              <p>1. Add at least one primary target you want to bind to</p>
              <p>2. Add anti-targets you want to avoid (optional but recommended)</p>
              <p>3. Adjust score thresholds and weights for each target</p>
              <p>4. Set your desired selectivity ratio</p>
            </div>
          </div>
        )}
      </CardContent>
    </Card>
  );
}