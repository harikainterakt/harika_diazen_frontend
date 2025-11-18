import { useState, useEffect } from "react";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Switch } from "@/components/ui/switch";
import { Label } from "@/components/ui/label";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Slider } from "@/components/ui/slider";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { AlertCircle, Target, Zap, CheckCircle2 } from "lucide-react";
import { useQuery } from "@tanstack/react-query";
import { apiRequest } from "@/lib/queryClient";
import {API_ENDPOINTS} from "../config"
interface DockingTarget {
  id: number;
  name: string;
  pdbId: string;
  description: string;
  targetType: string;
  isActive: boolean;
}

interface DockingConfiguration {
  enabled: boolean;
  targets: number[];
  backend: "vina" | "glide" | "rdock";
  minScore: number;
  maxRmsd: number;
  exhaustiveness: number;
  numPoses: number;
}

interface DockingConfigurationProps {
  config: DockingConfiguration;
  onConfigChange: (config: DockingConfiguration) => void;
}

export default function DockingConfiguration({ config, onConfigChange }: DockingConfigurationProps) {
  const [selectedTargets, setSelectedTargets] = useState<number[]>(config.targets);

  const { data: targets = [], isLoading, error } = useQuery({
    queryKey: [API_ENDPOINTS.DOCKING_TARGETS],
    queryFn: async () => {
      const response = await apiRequest("GET", API_ENDPOINTS.DOCKING_TARGETS);
      return response.json();
    }
  });

  const handleToggleEnabled = (enabled: boolean) => {
    onConfigChange({ ...config, enabled });
  };

  const handleTargetToggle = (targetId: number) => {
    const newTargets = selectedTargets.includes(targetId)
      ? selectedTargets.filter(id => id !== targetId)
      : [...selectedTargets, targetId];
    
    setSelectedTargets(newTargets);
    onConfigChange({ ...config, targets: newTargets });
  };

  const handleBackendChange = (backend: "vina" | "glide" | "rdock") => {
    onConfigChange({ ...config, backend });
  };

  const handleScoreThresholdChange = (minScore: number[]) => {
    onConfigChange({ ...config, minScore: minScore[0] });
  };

  const handleExhaustivenessChange = (exhaustiveness: number[]) => {
    onConfigChange({ ...config, exhaustiveness: exhaustiveness[0] });
  };

  const getDockingScoreColor = (score: number) => {
    if (score < -9) return "bg-green-100 text-green-800 border-green-200";
    if (score < -7) return "bg-yellow-100 text-yellow-800 border-yellow-200";
    if (score < -5) return "bg-orange-100 text-orange-800 border-orange-200";
    return "bg-red-100 text-red-800 border-red-200";
  };

  const getBackendInfo = (backend: string) => {
    switch (backend) {
      case "vina":
        return {
          name: "AutoDock Vina",
          description: "Fast, accurate, and widely used",
          icon: "⚡",
          speed: "Fast",
          accuracy: "High"
        };
      case "glide":
        return {
          name: "Glide (Schrödinger)",
          description: "Industry standard for drug discovery",
          icon: "🎯",
          speed: "Slow",
          accuracy: "Very High"
        };
      case "rdock":
        return {
          name: "rDock",
          description: "Open-source, flexible docking",
          icon: "🔧",
          speed: "Medium",
          accuracy: "High"
        };
      default:
        return {
          name: "Unknown",
          description: "",
          icon: "❓",
          speed: "Unknown",
          accuracy: "Unknown"
        };
    }
  };

  if (isLoading) {
    return (
      <Card>
        <CardHeader>
          <CardTitle className="flex items-center gap-2">
            <Target className="w-5 h-5" />
            Molecular Docking Configuration
          </CardTitle>
          <CardDescription>Loading docking targets...</CardDescription>
        </CardHeader>
      </Card>
    );
  }

  if (error) {
    return (
      <Card>
        <CardHeader>
          <CardTitle className="flex items-center gap-2">
            <AlertCircle className="w-5 h-5 text-red-500" />
            Docking Configuration Error
          </CardTitle>
          <CardDescription className="text-red-600">
            Failed to load docking targets. Please check your connection.
          </CardDescription>
        </CardHeader>
      </Card>
    );
  }

  return (
    <Card className="w-full">
      <CardHeader>
        <CardTitle className="flex items-center gap-2">
          <Target className="w-5 h-5" />
          Molecular Docking Configuration
        </CardTitle>
        <CardDescription>
          Configure protein targets and docking parameters for molecular optimization
        </CardDescription>
      </CardHeader>
      
      <CardContent className="space-y-6">
        {/* Enable/Disable Docking */}
        <div className="flex items-center justify-between">
          <div className="space-y-1">
            <Label htmlFor="docking-enabled" className="text-sm font-medium">
              Enable Docking
            </Label>
            <p className="text-sm text-muted-foreground">
              Include docking scores in molecular optimization
            </p>
          </div>
          <Switch
            id="docking-enabled"
            checked={config.enabled}
            onCheckedChange={handleToggleEnabled}
          />
        </div>

        {config.enabled && (
          <>
            {/* Docking Backend Selection */}
            <div className="space-y-3">
              <Label className="text-sm font-medium">Docking Backend</Label>
              <Select value={config.backend} onValueChange={handleBackendChange}>
                <SelectTrigger>
                  <SelectValue placeholder="Select docking backend" />
                </SelectTrigger>
                <SelectContent>
                  {["vina", "glide", "rdock"].map((backend) => {
                    const info = getBackendInfo(backend);
                    return (
                      <SelectItem key={backend} value={backend}>
                        <div className="flex items-center gap-2">
                          <span>{info.icon}</span>
                          <div>
                            <div className="font-medium">{info.name}</div>
                            <div className="text-sm text-muted-foreground">{info.description}</div>
                          </div>
                        </div>
                      </SelectItem>
                    );
                  })}
                </SelectContent>
              </Select>
              
              {/* Backend Info */}
              <div className="grid grid-cols-2 gap-4 p-3 bg-muted rounded-lg">
                <div className="flex items-center gap-2">
                  <Zap className="w-4 h-4 text-blue-500" />
                  <span className="text-sm">Speed: {getBackendInfo(config.backend).speed}</span>
                </div>
                <div className="flex items-center gap-2">
                  <CheckCircle2 className="w-4 h-4 text-green-500" />
                  <span className="text-sm">Accuracy: {getBackendInfo(config.backend).accuracy}</span>
                </div>
              </div>
            </div>

            {/* Target Selection */}
            <div className="space-y-3">
              <Label className="text-sm font-medium">
                Protein Targets ({selectedTargets.length} selected)
              </Label>
              <div className="grid gap-3">
                {targets.map((target: DockingTarget) => (
                  <div
                    key={target.id}
                    className={`p-3 border rounded-lg cursor-pointer transition-colors ${
                      selectedTargets.includes(target.id)
                        ? "border-primary bg-primary/5"
                        : "border-border hover:border-primary/50"
                    }`}
                    onClick={() => handleTargetToggle(target.id)}
                  >
                    <div className="flex items-center justify-between">
                      <div className="flex-1">
                        <div className="flex items-center gap-2">
                          <h4 className="font-medium">{target.name}</h4>
                          <Badge variant="outline" className="text-xs">
                            {target.pdbId}
                          </Badge>
                          <Badge variant="secondary" className="text-xs">
                            {target.targetType}
                          </Badge>
                        </div>
                        <p className="text-sm text-muted-foreground mt-1">
                          {target.description}
                        </p>
                      </div>
                      {selectedTargets.includes(target.id) && (
                        <CheckCircle2 className="w-5 h-5 text-primary" />
                      )}
                    </div>
                  </div>
                ))}
              </div>
            </div>

            {/* Score Threshold */}
            <div className="space-y-3">
              <Label className="text-sm font-medium">
                Minimum Docking Score: {config.minScore} kcal/mol
              </Label>
              <Slider
                value={[config.minScore]}
                onValueChange={handleScoreThresholdChange}
                min={-12}
                max={0}
                step={0.5}
                className="w-full"
              />
              <div className="flex justify-between text-xs text-muted-foreground">
                <span>-12 kcal/mol (Excellent)</span>
                <span>0 kcal/mol (Poor)</span>
              </div>
              <div className="flex justify-center">
                <Badge className={getDockingScoreColor(config.minScore)}>
                  {config.minScore < -9 ? "Excellent" : 
                   config.minScore < -7 ? "Good" : 
                   config.minScore < -5 ? "Fair" : "Poor"} binding threshold
                </Badge>
              </div>
            </div>

            {/* Advanced Options */}
            <div className="space-y-3">
              <Label className="text-sm font-medium">
                Search Exhaustiveness: {config.exhaustiveness}
              </Label>
              <Slider
                value={[config.exhaustiveness]}
                onValueChange={handleExhaustivenessChange}
                min={1}
                max={32}
                step={1}
                className="w-full"
              />
              <div className="flex justify-between text-xs text-muted-foreground">
                <span>1 (Fast)</span>
                <span>32 (Thorough)</span>
              </div>
              <p className="text-sm text-muted-foreground">
                Higher values increase accuracy but take longer to compute
              </p>
            </div>

            {/* Performance Warning */}
            {selectedTargets.length > 2 && (
              <div className="p-3 bg-amber-50 border border-amber-200 rounded-lg">
                <div className="flex items-center gap-2">
                  <AlertCircle className="w-4 h-4 text-amber-600" />
                  <span className="text-sm font-medium text-amber-800">
                    Performance Note
                  </span>
                </div>
                <p className="text-sm text-amber-700 mt-1">
                  Docking against {selectedTargets.length} targets will increase generation time. 
                  Consider using fewer targets for faster results.
                </p>
              </div>
            )}
          </>
        )}
      </CardContent>
    </Card>
  );
}