import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { RadioGroup, RadioGroupItem } from "@/components/ui/radio-group";
import { Label } from "@/components/ui/label";
import { Slider } from "@/components/ui/slider";
import { Input } from "@/components/ui/input";
import { Button } from "@/components/ui/button";
import { Collapsible, CollapsibleContent, CollapsibleTrigger } from "@/components/ui/collapsible";
import { Tooltip, TooltipContent, TooltipProvider, TooltipTrigger } from "@/components/ui/tooltip";
import { ChevronDown, Info } from "lucide-react";
import { useState, useMemo } from "react";
import PropertyObjectivesSelector from "@/components/property-objectives-selector";

interface MolecularProperties {
  molecularWeight: number;
  logP: number;
  tpsa: number;
  hbd: number;
  hba: number;
}

interface OptimizationObjectives {
  molecularWeight: { enabled: boolean; weight: number; min: number; max: number };
  logP: { enabled: boolean; weight: number; min: number; max: number };
  tpsa: { enabled: boolean; weight: number; min: number; max: number };
  hbd: { enabled: boolean; weight: number; min: number; max: number };
  hba: { enabled: boolean; weight: number; min: number; max: number };
  solubility: { enabled: boolean; weight: number };
  bindingAffinity: { enabled: boolean; weight: number };
  customProperties?: { [key: string]: { enabled: boolean; weight: number; min?: number; max?: number } };
}

interface OptimizationConfigProps {
  model: "autoregressive" | "graphnet";
  numMolecules: number;
  objectives: OptimizationObjectives;
  advancedOptions: {
    similarity: number;
    iterations: number;
    randomSeed: number;
    diversityPenalty: number;
  };
  currentProperties: MolecularProperties;
  onModelChange: (model: "autoregressive" | "graphnet") => void;
  onNumMoleculesChange: (num: number) => void;
  onObjectivesChange: (objectives: OptimizationObjectives) => void;
  onAdvancedOptionsChange: (options: any) => void;
}

interface SelectedProperty {
  id: string;
  weight: number;
  min?: number;
  max?: number;
}

export default function OptimizationConfig({
  model,
  numMolecules,
  objectives,
  advancedOptions,
  currentProperties,
  onModelChange,
  onNumMoleculesChange,
  onObjectivesChange,
  onAdvancedOptionsChange,
}: OptimizationConfigProps) {
  const [objectivesOpen, setObjectivesOpen] = useState(true);
  const [advancedOpen, setAdvancedOpen] = useState(false);

  const selectedProperties = useMemo(() => {
    const props: SelectedProperty[] = [];
    
    if (objectives.molecularWeight.enabled) {
      props.push({
        id: "molecularWeight",
        weight: objectives.molecularWeight.weight,
        min: objectives.molecularWeight.min,
        max: objectives.molecularWeight.max,
      });
    }
    if (objectives.logP.enabled) {
      props.push({
        id: "logP",
        weight: objectives.logP.weight,
        min: objectives.logP.min,
        max: objectives.logP.max,
      });
    }
    if (objectives.tpsa.enabled) {
      props.push({
        id: "tpsa",
        weight: objectives.tpsa.weight,
        min: objectives.tpsa.min,
        max: objectives.tpsa.max,
      });
    }
    if (objectives.hbd.enabled) {
      props.push({
        id: "hbd",
        weight: objectives.hbd.weight,
        min: objectives.hbd.min,
        max: objectives.hbd.max,
      });
    }
    if (objectives.hba.enabled) {
      props.push({
        id: "hba",
        weight: objectives.hba.weight,
        min: objectives.hba.min,
        max: objectives.hba.max,
      });
    }
    if (objectives.solubility.enabled) {
      props.push({
        id: "solubility",
        weight: objectives.solubility.weight,
      });
    }
    if (objectives.bindingAffinity.enabled) {
      props.push({
        id: "bindingAffinity",
        weight: objectives.bindingAffinity.weight,
      });
    }
    
    // Add custom properties
    if (objectives.customProperties) {
      Object.entries(objectives.customProperties).forEach(([id, config]) => {
        if (config.enabled) {
          props.push({
            id,
            weight: config.weight,
            min: config.min,
            max: config.max,
          });
        }
      });
    }
    
    return props;
  }, [objectives]);

  const handlePropertiesChange = (properties: SelectedProperty[]) => {
    const newObjectives: OptimizationObjectives = {
      molecularWeight: { enabled: false, weight: 0.7, min: 200, max: 500 },
      logP: { enabled: false, weight: 0.8, min: 0, max: 5 },
      tpsa: { enabled: false, weight: 0.5, min: 20, max: 100 },
      hbd: { enabled: false, weight: 0.6, min: 0, max: 3 },
      hba: { enabled: false, weight: 0.6, min: 2, max: 7 },
      solubility: { enabled: false, weight: 0.6 },
      bindingAffinity: { enabled: false, weight: 0.8 },
      customProperties: {},
    };

    properties.forEach((prop) => {
      if (prop.id === "molecularWeight") {
        newObjectives.molecularWeight = {
          enabled: true,
          weight: prop.weight,
          min: prop.min || 200,
          max: prop.max || 500,
        };
      } else if (prop.id === "logP") {
        newObjectives.logP = {
          enabled: true,
          weight: prop.weight,
          min: prop.min || 0,
          max: prop.max || 5,
        };
      } else if (prop.id === "tpsa") {
        newObjectives.tpsa = {
          enabled: true,
          weight: prop.weight,
          min: prop.min || 20,
          max: prop.max || 100,
        };
      } else if (prop.id === "hbd") {
        newObjectives.hbd = {
          enabled: true,
          weight: prop.weight,
          min: prop.min || 0,
          max: prop.max || 3,
        };
      } else if (prop.id === "hba") {
        newObjectives.hba = {
          enabled: true,
          weight: prop.weight,
          min: prop.min || 2,
          max: prop.max || 7,
        };
      } else if (prop.id === "solubility") {
        newObjectives.solubility = {
          enabled: true,
          weight: prop.weight,
        };
      } else if (prop.id === "bindingAffinity") {
        newObjectives.bindingAffinity = {
          enabled: true,
          weight: prop.weight,
        };
      } else if (prop.id.startsWith("custom_")) {
        // Handle custom properties
        newObjectives.customProperties![prop.id] = {
          enabled: true,
          weight: prop.weight,
          min: prop.min,
          max: prop.max,
        };
      }
    });

    onObjectivesChange(newObjectives);
  };

  return (
    <Card className="shadow-sm">
      <Collapsible open={objectivesOpen} onOpenChange={setObjectivesOpen}>
        <CardHeader className="pb-4">
          <CollapsibleTrigger asChild>
            <CardTitle className="text-lg flex items-center justify-between cursor-pointer">
              Multi-Objective Configuration
              <ChevronDown 
                className={`w-5 h-5 transition-transform duration-200 ${objectivesOpen ? 'rotate-180' : ''}`} 
              />
            </CardTitle>
          </CollapsibleTrigger>
        </CardHeader>
        
        <CollapsibleContent>
          <CardContent className="space-y-6">
            {/* Model Selection */}
            <div className="space-y-3">
              <Label className="text-sm font-medium">Model Selection</Label>
              <RadioGroup
                value={model}
                onValueChange={(value) => onModelChange(value as "autoregressive" | "graphnet")}
                className="flex space-x-4"
              >
                <div className="flex items-center space-x-2">
                  <RadioGroupItem value="autoregressive" id="autoregressive" />
                  <Label htmlFor="autoregressive" className="text-sm">Autoregressive</Label>
                  <TooltipProvider>
                    <Tooltip>
                      <TooltipTrigger asChild>
                        <Info className="w-3 h-3 text-muted-foreground cursor-help" />
                      </TooltipTrigger>
                      <TooltipContent className="max-w-xs">
                        <div className="space-y-1 text-xs">
                          <p className="font-semibold">Autoregressive (Sequential Generation)</p>
                          <p><strong>Architecture:</strong> RNN/Transformer-based sequential model</p>
                          <p><strong>Training:</strong> Teacher forcing with SMILES grammar</p>
                          <p><strong>Generation:</strong> Builds molecules token-by-token left-to-right</p>
                          <p><strong>Implementation:</strong> Language model approach</p>
                          <p><strong>Best for:</strong> Fast generation, valid SMILES strings</p>
                        </div>
                      </TooltipContent>
                    </Tooltip>
                  </TooltipProvider>
                </div>
                <div className="flex items-center space-x-2">
                  <RadioGroupItem value="graphnet" id="graphnet" />
                  <Label htmlFor="graphnet" className="text-sm">GraphNet</Label>
                  <TooltipProvider>
                    <Tooltip>
                      <TooltipTrigger asChild>
                        <Info className="w-3 h-3 text-muted-foreground cursor-help" />
                      </TooltipTrigger>
                      <TooltipContent className="max-w-xs">
                        <div className="space-y-1 text-xs">
                          <p className="font-semibold">GraphNet (Generative Flow Networks)</p>
                          <p><strong>Architecture:</strong> Learns state-action trajectories with rewards</p>
                          <p><strong>Training:</strong> Balances exploration with objective optimization</p>
                          <p><strong>Generation:</strong> Constructs molecules as directed acyclic graphs</p>
                          <p><strong>Implementation:</strong> Reinforcement learning approach</p>
                          <p><strong>Best for:</strong> Multi-objective optimization, diverse solutions</p>
                        </div>
                      </TooltipContent>
                    </Tooltip>
                  </TooltipProvider>
                </div>
              </RadioGroup>
            </div>

            {/* Number of Molecules */}
            <div className="space-y-3">
              <Label className="text-sm font-medium">Number of Molecules to Generate</Label>
              <div className="px-3">
                <Slider
                  value={[numMolecules]}
                  onValueChange={(value) => onNumMoleculesChange(value[0])}
                  max={100}
                  min={1}
                  step={1}
                  className="w-full"
                />
                <div className="flex justify-between text-xs text-muted-foreground mt-1">
                  <span>1</span>
                  <span className="font-medium">{numMolecules}</span>
                  <span>100</span>
                </div>
                <div className="flex gap-2 mt-3">
                  {[10, 20, 30, 40, 50].map((preset) => (
                    <Button
                      key={preset}
                      variant={numMolecules === preset ? "default" : "outline"}
                      size="sm"
                      onClick={() => onNumMoleculesChange(preset)}
                      className="flex-1 text-xs h-7"
                    >
                      {preset}
                    </Button>
                  ))}
                </div>
              </div>
            </div>

            {/* Property Objectives */}
            <PropertyObjectivesSelector
              selectedProperties={selectedProperties}
              currentProperties={currentProperties}
              onPropertiesChange={handlePropertiesChange}
            />
          </CardContent>
        </CollapsibleContent>
      </Collapsible>

      {/* Advanced Options */}
      <Card className="shadow-sm mt-6">
        <Collapsible open={advancedOpen} onOpenChange={setAdvancedOpen}>
          <CardHeader className="pb-4">
            <CollapsibleTrigger asChild>
              <CardTitle className="text-lg flex items-center justify-between cursor-pointer">
                Advanced Options
                <ChevronDown 
                  className={`w-5 h-5 transition-transform duration-200 ${advancedOpen ? 'rotate-180' : ''}`} 
                />
              </CardTitle>
            </CollapsibleTrigger>
          </CardHeader>
          
          <CollapsibleContent>
            <CardContent className="space-y-4">
              <div className="space-y-3">
                <Label className="text-sm font-medium">Similarity to Seed Structure</Label>
                <div className="px-3">
                  <Slider
                    value={[advancedOptions.similarity]}
                    onValueChange={(value) => 
                      onAdvancedOptionsChange({
                        ...advancedOptions,
                        similarity: value[0]
                      })
                    }
                    max={1}
                    min={0}
                    step={0.1}
                    className="w-full"
                  />
                  <div className="flex justify-between text-xs text-muted-foreground mt-1">
                    <span>0.0</span>
                    <span className="font-medium">{advancedOptions.similarity.toFixed(1)}</span>
                    <span>1.0</span>
                  </div>
                </div>
              </div>

              <div className="space-y-3">
                <Label className="text-sm font-medium">Number of Iterations</Label>
                <div className="px-3">
                  <Slider
                    value={[advancedOptions.iterations]}
                    onValueChange={(value) => 
                      onAdvancedOptionsChange({
                        ...advancedOptions,
                        iterations: value[0]
                      })
                    }
                    max={1000}
                    min={100}
                    step={100}
                    className="w-full"
                  />
                  <div className="flex justify-between text-xs text-muted-foreground mt-1">
                    <span>100</span>
                    <span className="font-medium">{advancedOptions.iterations}</span>
                    <span>1000</span>
                  </div>
                </div>
              </div>

              <div className="space-y-3">
                <Label htmlFor="random-seed" className="text-sm font-medium">Random Seed</Label>
                <Input
                  id="random-seed"
                  type="number"
                  value={advancedOptions.randomSeed}
                  onChange={(e) => 
                    onAdvancedOptionsChange({
                      ...advancedOptions,
                      randomSeed: parseInt(e.target.value) || 42
                    })
                  }
                  placeholder="42"
                />
              </div>

              <div className="space-y-3">
                <Label className="text-sm font-medium">Diversity Penalty</Label>
                <div className="px-3">
                  <Slider
                    value={[advancedOptions.diversityPenalty]}
                    onValueChange={(value) => 
                      onAdvancedOptionsChange({
                        ...advancedOptions,
                        diversityPenalty: value[0]
                      })
                    }
                    max={1}
                    min={0}
                    step={0.1}
                    className="w-full"
                  />
                  <div className="flex justify-between text-xs text-muted-foreground mt-1">
                    <span>0.0</span>
                    <span className="font-medium">{advancedOptions.diversityPenalty.toFixed(1)}</span>
                    <span>1.0</span>
                  </div>
                </div>
              </div>
            </CardContent>
          </CollapsibleContent>
        </Collapsible>
      </Card>
    </Card>
  );
}
