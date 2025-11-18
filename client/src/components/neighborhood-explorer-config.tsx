import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Slider } from "@/components/ui/slider";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Switch } from "@/components/ui/switch";
import { Separator } from "@/components/ui/separator";
import { Badge } from "@/components/ui/badge";
import { Progress } from "@/components/ui/progress";
import { Tooltip, TooltipContent, TooltipProvider, TooltipTrigger } from "@/components/ui/tooltip";
import { Sparkles, Clock, Memory, HelpCircle, Zap, Target, Settings2 } from "lucide-react";

export interface NeighborhoodExplorerConfig {
  modelType: "binary" | "count" | "regularized";
  beamSize: number;
  similarityThreshold: number;
  nllCutoff: number;
  useNllCutoff: boolean;
  samplingStrategy: "beam" | "multinomial";
  uniqueOnly: boolean;
  handleStereoisomers: boolean;
  propertyFiltering: boolean;
  substructureConstraints: boolean;
  estimatedNeighbors: number;
  estimatedTime: string;
  coveragePercentage: number;
}

interface NeighborhoodExplorerConfigProps {
  config: NeighborhoodExplorerConfig;
  onConfigChange: (config: NeighborhoodExplorerConfig) => void;
  currentSmiles: string;
}

const presetConfigs = {
  quick: { beamSize: 1000, similarityThreshold: 0.8, label: "Quick Explore" },
  deep: { beamSize: 10000, similarityThreshold: 0.7, label: "Deep Dive" },
  exhaustive: { beamSize: 30000, similarityThreshold: 0.6, label: "Exhaustive Search" },
  leadOpt: { beamSize: 5000, similarityThreshold: 0.75, label: "Lead Optimization" }
};

export default function NeighborhoodExplorerConfig({
  config,
  onConfigChange,
  currentSmiles
}: NeighborhoodExplorerConfigProps) {
  
  const updateConfig = (updates: Partial<NeighborhoodExplorerConfig>) => {
    const newConfig = { ...config, ...updates };
    
    // Recalculate estimates based on new parameters
    const estimatedNeighbors = Math.floor(newConfig.beamSize * (1 - newConfig.similarityThreshold + 0.3));
    const estimatedTime = newConfig.beamSize < 5000 ? "< 2 min" : 
                         newConfig.beamSize < 15000 ? "2-5 min" : "5-15 min";
    const coveragePercentage = Math.min(95, Math.floor(newConfig.beamSize / 500));
    
    onConfigChange({
      ...newConfig,
      estimatedNeighbors,
      estimatedTime,
      coveragePercentage
    });
  };

  const applyPreset = (preset: keyof typeof presetConfigs) => {
    const presetConfig = presetConfigs[preset];
    updateConfig({
      beamSize: presetConfig.beamSize,
      similarityThreshold: presetConfig.similarityThreshold
    });
  };

  const getIntensityColor = (value: number, max: number) => {
    const ratio = value / max;
    if (ratio < 0.3) return "bg-green-500";
    if (ratio < 0.7) return "bg-yellow-500";
    return "bg-red-500";
  };

  return (
    <TooltipProvider>
      <div className="space-y-6">
        
        {/* Model Configuration */}
        <Card>
          <CardHeader>
            <CardTitle className="flex items-center gap-2">
              <Sparkles className="w-5 h-5" />
              Transformer Model
            </CardTitle>
            <CardDescription>
              Select the transformer model for neighborhood exploration
            </CardDescription>
          </CardHeader>
          <CardContent className="space-y-4">
            <div className="space-y-2">
              <Label htmlFor="model-type">Model Type</Label>
              <Select
                value={config.modelType}
                onValueChange={(value: "binary" | "count" | "regularized") => 
                  updateConfig({ modelType: value })}
              >
                <SelectTrigger>
                  <SelectValue placeholder="Select model type" />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="binary">
                    <div className="flex items-center gap-2">
                      <Badge variant="outline">Fast</Badge>
                      Binary Fingerprints
                    </div>
                  </SelectItem>
                  <SelectItem value="count">
                    <div className="flex items-center gap-2">
                      <Badge variant="outline">Balanced</Badge>
                      Count Fingerprints
                    </div>
                  </SelectItem>
                  <SelectItem value="regularized">
                    <div className="flex items-center gap-2">
                      <Badge variant="outline">Precise</Badge>
                      Regularized (λ=10)
                    </div>
                  </SelectItem>
                </SelectContent>
              </Select>
            </div>

            <div className="space-y-2">
              <Label htmlFor="sampling-strategy">Sampling Strategy</Label>
              <Select
                value={config.samplingStrategy}
                onValueChange={(value: "beam" | "multinomial") => 
                  updateConfig({ samplingStrategy: value })}
              >
                <SelectTrigger>
                  <SelectValue placeholder="Select sampling strategy" />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="beam">
                    <div className="flex items-center gap-2">
                      <Target className="w-4 h-4" />
                      Beam Search (Deterministic)
                    </div>
                  </SelectItem>
                  <SelectItem value="multinomial">
                    <div className="flex items-center gap-2">
                      <Zap className="w-4 h-4" />
                      Multinomial Sampling (Stochastic)
                    </div>
                  </SelectItem>
                </SelectContent>
              </Select>
            </div>
          </CardContent>
        </Card>

        {/* Exploration Parameters */}
        <Card>
          <CardHeader>
            <CardTitle className="flex items-center gap-2">
              <Settings2 className="w-5 h-5" />
              Exploration Parameters
            </CardTitle>
            <CardDescription>
              Configure the scope and depth of neighborhood exploration
            </CardDescription>
          </CardHeader>
          <CardContent className="space-y-6">
            
            {/* Preset Buttons */}
            <div className="grid grid-cols-2 gap-2">
              {Object.entries(presetConfigs).map(([key, preset]) => (
                <Button
                  key={key}
                  variant="outline"
                  size="sm"
                  onClick={() => applyPreset(key as keyof typeof presetConfigs)}
                  className="text-xs"
                >
                  {preset.label}
                </Button>
              ))}
            </div>

            <Separator />

            {/* Beam Size */}
            <div className="space-y-3">
              <div className="flex items-center gap-2">
                <Label htmlFor="beam-size">Beam Size</Label>
                <Tooltip>
                  <TooltipTrigger>
                    <HelpCircle className="w-4 h-4 text-muted-foreground" />
                  </TooltipTrigger>
                  <TooltipContent>
                    <p>Number of molecules to generate. Higher values = more comprehensive exploration</p>
                  </TooltipContent>
                </Tooltip>
              </div>
              <div className="px-3">
                <Slider
                  value={[config.beamSize]}
                  onValueChange={(value) => updateConfig({ beamSize: value[0] })}
                  max={30000}
                  min={100}
                  step={100}
                  className="w-full"
                />
              </div>
              <div className="flex justify-between text-sm text-muted-foreground">
                <span>100</span>
                <span className="font-medium">{config.beamSize.toLocaleString()}</span>
                <span>30,000</span>
              </div>
            </div>

            {/* Similarity Threshold */}
            <div className="space-y-3">
              <div className="flex items-center gap-2">
                <Label htmlFor="similarity-threshold">Similarity Threshold</Label>
                <Tooltip>
                  <TooltipTrigger>
                    <HelpCircle className="w-4 h-4 text-muted-foreground" />
                  </TooltipTrigger>
                  <TooltipContent>
                    <p>Minimum similarity to source molecule (0.5 = distant neighbors, 1.0 = very similar)</p>
                  </TooltipContent>
                </Tooltip>
              </div>
              <div className="px-3">
                <Slider
                  value={[config.similarityThreshold]}
                  onValueChange={(value) => updateConfig({ similarityThreshold: value[0] })}
                  max={1.0}
                  min={0.5}
                  step={0.01}
                  className="w-full"
                />
              </div>
              <div className="flex justify-between text-sm text-muted-foreground">
                <span>0.5</span>
                <span className="font-medium">{config.similarityThreshold.toFixed(2)}</span>
                <span>1.0</span>
              </div>
            </div>

            {/* NLL Cutoff */}
            <div className="space-y-3">
              <div className="flex items-center justify-between">
                <div className="flex items-center gap-2">
                  <Label htmlFor="nll-cutoff">NLL Cutoff</Label>
                  <Tooltip>
                    <TooltipTrigger>
                      <HelpCircle className="w-4 h-4 text-muted-foreground" />
                    </TooltipTrigger>
                    <TooltipContent>
                      <p>Filter molecules by precedence (lower NLL = higher precedence)</p>
                    </TooltipContent>
                  </Tooltip>
                </div>
                <Switch
                  checked={config.useNllCutoff}
                  onCheckedChange={(checked) => updateConfig({ useNllCutoff: checked })}
                />
              </div>
              {config.useNllCutoff && (
                <div className="space-y-2">
                  <Input
                    type="number"
                    value={config.nllCutoff}
                    onChange={(e) => updateConfig({ nllCutoff: parseFloat(e.target.value) })}
                    placeholder="e.g., 5.0"
                    step="0.1"
                  />
                  <p className="text-xs text-muted-foreground">
                    Lower values = higher precedence transformations only
                  </p>
                </div>
              )}
            </div>
          </CardContent>
        </Card>

        {/* Estimation Widget */}
        <Card className="bg-muted/50">
          <CardHeader className="pb-3">
            <CardTitle className="text-lg">Exploration Estimate</CardTitle>
          </CardHeader>
          <CardContent className="space-y-4">
            <div className="grid grid-cols-2 gap-4">
              <div className="space-y-2">
                <div className="flex items-center gap-2">
                  <Target className="w-4 h-4" />
                  <span className="text-sm font-medium">Expected Neighbors</span>
                </div>
                <div className="text-2xl font-bold text-primary">
                  ~{config.estimatedNeighbors.toLocaleString()}
                </div>
              </div>
              <div className="space-y-2">
                <div className="flex items-center gap-2">
                  <Clock className="w-4 h-4" />
                  <span className="text-sm font-medium">Estimated Time</span>
                </div>
                <div className="text-2xl font-bold text-primary">
                  {config.estimatedTime}
                </div>
              </div>
            </div>

            <div className="space-y-2">
              <div className="flex justify-between items-center">
                <span className="text-sm font-medium">Coverage</span>
                <span className="text-sm text-muted-foreground">{config.coveragePercentage}%</span>
              </div>
              <Progress value={config.coveragePercentage} className="h-2" />
            </div>

            <div className="space-y-2">
              <div className="flex justify-between items-center">
                <span className="text-sm font-medium">Computational Intensity</span>
                <div className="flex items-center gap-2">
                  <div className={`w-3 h-3 rounded-full ${getIntensityColor(config.beamSize, 30000)}`} />
                  <span className="text-sm text-muted-foreground">
                    {config.beamSize < 5000 ? "Low" : config.beamSize < 15000 ? "Medium" : "High"}
                  </span>
                </div>
              </div>
              <Progress 
                value={(config.beamSize / 30000) * 100} 
                className="h-2"
              />
            </div>
          </CardContent>
        </Card>

        {/* Advanced Options */}
        <Card>
          <CardHeader>
            <CardTitle className="flex items-center gap-2">
              <Settings2 className="w-5 h-5" />
              Advanced Options
            </CardTitle>
          </CardHeader>
          <CardContent className="space-y-4">
            <div className="space-y-4">
              <div className="flex items-center justify-between">
                <div className="space-y-1">
                  <Label htmlFor="unique-only">Unique Structures Only</Label>
                  <p className="text-sm text-muted-foreground">Remove duplicate molecules</p>
                </div>
                <Switch
                  checked={config.uniqueOnly}
                  onCheckedChange={(checked) => updateConfig({ uniqueOnly: checked })}
                />
              </div>

              <div className="flex items-center justify-between">
                <div className="space-y-1">
                  <Label htmlFor="stereoisomers">Handle Stereoisomers</Label>
                  <p className="text-sm text-muted-foreground">Generate different stereoisomers</p>
                </div>
                <Switch
                  checked={config.handleStereoisomers}
                  onCheckedChange={(checked) => updateConfig({ handleStereoisomers: checked })}
                />
              </div>

              <div className="flex items-center justify-between">
                <div className="space-y-1">
                  <Label htmlFor="property-filter">Property-Based Filtering</Label>
                  <p className="text-sm text-muted-foreground">Filter during generation</p>
                </div>
                <Switch
                  checked={config.propertyFiltering}
                  onCheckedChange={(checked) => updateConfig({ propertyFiltering: checked })}
                />
              </div>

              <div className="flex items-center justify-between">
                <div className="space-y-1">
                  <Label htmlFor="substructure">Substructure Constraints</Label>
                  <p className="text-sm text-muted-foreground">Enforce required substructures</p>
                </div>
                <Switch
                  checked={config.substructureConstraints}
                  onCheckedChange={(checked) => updateConfig({ substructureConstraints: checked })}
                />
              </div>
            </div>
          </CardContent>
        </Card>

        {/* Quick Actions */}
        <Card>
          <CardHeader>
            <CardTitle>Quick Actions</CardTitle>
          </CardHeader>
          <CardContent>
            <div className="grid grid-cols-2 gap-2">
              <Button
                variant="outline"
                size="sm"
                onClick={() => applyPreset("quick")}
                className="text-xs"
              >
                Find 10 Most Similar
              </Button>
              <Button
                variant="outline"
                size="sm"
                onClick={() => applyPreset("exhaustive")}
                className="text-xs"
              >
                Explore Full Neighborhood
              </Button>
            </div>
          </CardContent>
        </Card>
      </div>
    </TooltipProvider>
  );
}