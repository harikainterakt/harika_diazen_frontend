import { useState } from "react";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Slider } from "@/components/ui/slider";
import { Switch } from "@/components/ui/switch";
import { Textarea } from "@/components/ui/textarea";
import { Badge } from "@/components/ui/badge";
import { Separator } from "@/components/ui/separator";
import { Shuffle, Target, Paintbrush, Layers, Settings } from "lucide-react";

interface Mol2MolConfig {
  seedMolecule: string;
  similarity: number;
  scaffoldFlexibility: "rigid" | "flexible" | "free";
  preserveSubstructure: boolean;
  coreStructure: string;
  numAnalogs: number;
  diversityWithinSimilarity: "low" | "medium" | "high";
  scaffoldHoppingEnabled: boolean;
  scaffoldSimilarityThreshold: number;
  chemicalSeriesMode: boolean;
  seriesSize: number;
}

interface Mol2MolConfigurationProps {
  config: Mol2MolConfig;
  onConfigChange: (config: Mol2MolConfig) => void;
  currentSmiles: string;
}

export default function Mol2MolConfiguration({
  config,
  onConfigChange,
  currentSmiles,
}: Mol2MolConfigurationProps) {
  const [showAdvanced, setShowAdvanced] = useState(false);

  const handleChange = (field: keyof Mol2MolConfig, value: any) => {
    onConfigChange({
      ...config,
      [field]: value,
    });
  };

  const handleUseSeedFromInput = () => {
    handleChange("seedMolecule", currentSmiles);
  };

  const handleCoreStructureFromSeed = () => {
    // Extract core structure from seed molecule (simplified)
    const coreStructure = extractCoreStructure(config.seedMolecule);
    handleChange("coreStructure", coreStructure);
  };

  const extractCoreStructure = (smiles: string) => {
    // Simplified core extraction - in real implementation would use RDKit
    // For now, just return the aromatic ring portion
    const ringMatch = smiles.match(/c1c[^c]*c[^c]*c[^c]*c[^c]*c1|C1=CC=CC=C1/);
    return ringMatch ? ringMatch[0] : smiles.substring(0, Math.min(10, smiles.length));
  };

  const scaffoldFlexibilityOptions = [
    { value: "rigid", label: "Rigid", description: "Maintain exact scaffold structure" },
    { value: "flexible", label: "Flexible", description: "Allow minor scaffold modifications" },
    { value: "free", label: "Free", description: "Enable scaffold hopping" }
  ];

  const diversityOptions = [
    { value: "low", label: "Low", description: "Conservative modifications" },
    { value: "medium", label: "Medium", description: "Balanced exploration" },
    { value: "high", label: "High", description: "Diverse modifications" }
  ];

  return (
    <Card className="w-full">
      <CardHeader>
        <CardTitle className="flex items-center gap-2">
          <Shuffle className="w-5 h-5" />
          Mol2Mol Configuration
        </CardTitle>
        <CardDescription>
          Generate molecules similar to a seed compound with controlled modifications
        </CardDescription>
      </CardHeader>
      
      <CardContent className="space-y-6">
        {/* Seed Molecule */}
        <div className="space-y-3">
          <Label className="text-sm font-medium">Seed Molecule</Label>
          <div className="flex gap-2">
            <Textarea
              placeholder="Enter seed molecule SMILES..."
              value={config.seedMolecule}
              onChange={(e) => handleChange("seedMolecule", e.target.value)}
              className="flex-1"
              rows={2}
            />
            <Button
              variant="outline"
              size="sm"
              onClick={handleUseSeedFromInput}
              className="shrink-0"
            >
              Use Current
            </Button>
          </div>
        </div>

        {/* Similarity Control */}
        <div className="space-y-3">
          <div className="flex items-center justify-between">
            <Label className="text-sm font-medium">Overall Similarity</Label>
            <Badge variant="outline">{config.similarity.toFixed(2)}</Badge>
          </div>
          <Slider
            value={[config.similarity]}
            onValueChange={(value) => handleChange("similarity", value[0])}
            max={1}
            min={0}
            step={0.05}
            className="w-full"
          />
          <div className="flex justify-between text-xs text-muted-foreground">
            <span>Dissimilar</span>
            <span>Identical</span>
          </div>
        </div>

        {/* Scaffold Flexibility */}
        <div className="space-y-3">
          <Label className="text-sm font-medium">Scaffold Flexibility</Label>
          <Select
            value={config.scaffoldFlexibility}
            onValueChange={(value) => handleChange("scaffoldFlexibility", value)}
          >
            <SelectTrigger>
              <SelectValue />
            </SelectTrigger>
            <SelectContent>
              {scaffoldFlexibilityOptions.map((option) => (
                <SelectItem key={option.value} value={option.value}>
                  <div className="flex flex-col">
                    <span className="font-medium">{option.label}</span>
                    <span className="text-xs text-muted-foreground">
                      {option.description}
                    </span>
                  </div>
                </SelectItem>
              ))}
            </SelectContent>
          </Select>
        </div>

        {/* Substructure Preservation */}
        <div className="space-y-3">
          <div className="flex items-center justify-between">
            <Label className="text-sm font-medium">Preserve Substructure</Label>
            <Switch
              checked={config.preserveSubstructure}
              onCheckedChange={(checked) => handleChange("preserveSubstructure", checked)}
            />
          </div>
          
          {config.preserveSubstructure && (
            <div className="space-y-2">
              <div className="flex gap-2">
                <Input
                  placeholder="Core structure SMILES..."
                  value={config.coreStructure}
                  onChange={(e) => handleChange("coreStructure", e.target.value)}
                  className="flex-1"
                />
                <Button
                  variant="outline"
                  size="sm"
                  onClick={handleCoreStructureFromSeed}
                  className="shrink-0"
                >
                  <Paintbrush className="w-4 h-4 mr-2" />
                  Extract Core
                </Button>
              </div>
              <p className="text-xs text-muted-foreground">
                Define the core structure that must be preserved in generated molecules
              </p>
            </div>
          )}
        </div>

        {/* Number of Analogs */}
        <div className="space-y-3">
          <div className="flex items-center justify-between">
            <Label className="text-sm font-medium">Number of Analogs</Label>
            <Badge variant="outline">{config.numAnalogs}</Badge>
          </div>
          <Slider
            value={[config.numAnalogs]}
            onValueChange={(value) => handleChange("numAnalogs", value[0])}
            max={100}
            min={5}
            step={5}
            className="w-full"
          />
        </div>

        {/* Diversity Control */}
        <div className="space-y-3">
          <Label className="text-sm font-medium">Diversity Within Similarity</Label>
          <Select
            value={config.diversityWithinSimilarity}
            onValueChange={(value) => handleChange("diversityWithinSimilarity", value)}
          >
            <SelectTrigger>
              <SelectValue />
            </SelectTrigger>
            <SelectContent>
              {diversityOptions.map((option) => (
                <SelectItem key={option.value} value={option.value}>
                  <div className="flex flex-col">
                    <span className="font-medium">{option.label}</span>
                    <span className="text-xs text-muted-foreground">
                      {option.description}
                    </span>
                  </div>
                </SelectItem>
              ))}
            </SelectContent>
          </Select>
        </div>

        {/* Advanced Options */}
        <div className="space-y-3">
          <Button
            variant="ghost"
            size="sm"
            onClick={() => setShowAdvanced(!showAdvanced)}
            className="w-full justify-start"
          >
            <Settings className="w-4 h-4 mr-2" />
            Advanced Options
          </Button>
          
          {showAdvanced && (
            <div className="space-y-4 pt-2 border-t">
              {/* Scaffold Hopping */}
              <div className="space-y-3">
                <div className="flex items-center justify-between">
                  <Label className="text-sm font-medium">Enable Scaffold Hopping</Label>
                  <Switch
                    checked={config.scaffoldHoppingEnabled}
                    onCheckedChange={(checked) => handleChange("scaffoldHoppingEnabled", checked)}
                  />
                </div>
                
                {config.scaffoldHoppingEnabled && (
                  <div className="space-y-2">
                    <div className="flex items-center justify-between">
                      <Label className="text-xs text-muted-foreground">
                        Scaffold Similarity Threshold
                      </Label>
                      <Badge variant="outline" className="text-xs">
                        {config.scaffoldSimilarityThreshold.toFixed(2)}
                      </Badge>
                    </div>
                    <Slider
                      value={[config.scaffoldSimilarityThreshold]}
                      onValueChange={(value) => handleChange("scaffoldSimilarityThreshold", value[0])}
                      max={0.9}
                      min={0.1}
                      step={0.05}
                      className="w-full"
                    />
                  </div>
                )}
              </div>

              {/* Chemical Series Mode */}
              <div className="space-y-3">
                <div className="flex items-center justify-between">
                  <Label className="text-sm font-medium">Chemical Series Mode</Label>
                  <Switch
                    checked={config.chemicalSeriesMode}
                    onCheckedChange={(checked) => handleChange("chemicalSeriesMode", checked)}
                  />
                </div>
                
                {config.chemicalSeriesMode && (
                  <div className="space-y-2">
                    <div className="flex items-center justify-between">
                      <Label className="text-xs text-muted-foreground">
                        Series Size
                      </Label>
                      <Badge variant="outline" className="text-xs">
                        {config.seriesSize}
                      </Badge>
                    </div>
                    <Slider
                      value={[config.seriesSize]}
                      onValueChange={(value) => handleChange("seriesSize", value[0])}
                      max={50}
                      min={5}
                      step={5}
                      className="w-full"
                    />
                  </div>
                )}
              </div>
            </div>
          )}
        </div>

        {/* Configuration Summary */}
        <div className="p-4 bg-muted rounded-lg">
          <h4 className="font-medium mb-2">Configuration Summary</h4>
          <div className="grid grid-cols-2 gap-2 text-sm">
            <div className="flex justify-between">
              <span className="text-muted-foreground">Similarity:</span>
              <span>{config.similarity.toFixed(2)}</span>
            </div>
            <div className="flex justify-between">
              <span className="text-muted-foreground">Analogs:</span>
              <span>{config.numAnalogs}</span>
            </div>
            <div className="flex justify-between">
              <span className="text-muted-foreground">Scaffold:</span>
              <span className="capitalize">{config.scaffoldFlexibility}</span>
            </div>
            <div className="flex justify-between">
              <span className="text-muted-foreground">Diversity:</span>
              <span className="capitalize">{config.diversityWithinSimilarity}</span>
            </div>
          </div>
        </div>
      </CardContent>
    </Card>
  );
}