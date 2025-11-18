import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { RadioGroup, RadioGroupItem } from "@/components/ui/radio-group";
import { Label } from "@/components/ui/label";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { FlaskConical, Shuffle, Target, Network, Sparkles, ChevronDown } from "lucide-react";
import { useState } from "react";

export type GenerationMode = "denovo" | "mol2mol" | "selective" | "series" | "neighborhood";

interface GenerationModeSelectorProps {
  selectedMode: GenerationMode;
  onModeChange: (mode: GenerationMode) => void;
}

const generationModes = [
  {
    id: "denovo" as const,
    name: "De novo MOO",
    description: "Generate new molecules from scratch with multi-objective optimization",
    icon: FlaskConical,
    color: "bg-blue-100 text-blue-700 border-blue-300",
    details: "Start with no prior structure, optimize for multiple properties simultaneously"
  },
  {
    id: "mol2mol" as const,
    name: "Mol2Mol",
    description: "Transform existing molecules with controlled modifications",
    icon: Shuffle,
    color: "bg-green-100 text-green-700 border-green-300",
    details: "Modify seed molecules while preserving core structures and maintaining similarity"
  },
  {
    id: "selective" as const,
    name: "Selective Binders",
    description: "Design molecules that bind selectively to specific targets",
    icon: Target,
    color: "bg-purple-100 text-purple-700 border-purple-300",
    details: "Optimize for high affinity to primary targets while avoiding off-targets"
  },
  {
    id: "series" as const,
    name: "Chemical Series",
    description: "Generate matched molecular pairs for SAR analysis",
    icon: Network,
    color: "bg-orange-100 text-orange-700 border-orange-300",
    details: "Create systematic chemical series for structure-activity relationship studies"
  },
  {
    id: "neighborhood" as const,
    name: "Neighborhood Explorer",
    description: "Exhaustive chemical space exploration using transformer model",
    icon: Sparkles,
    color: "bg-indigo-100 text-indigo-700 border-indigo-300",
    details: "Use transformer to explore molecular neighborhoods with similarity and precedence analysis"
  }
];

export default function GenerationModeSelector({
  selectedMode,
  onModeChange,
}: GenerationModeSelectorProps) {
  const [showAllModes, setShowAllModes] = useState(false);
  const selectedModeData = generationModes.find(mode => mode.id === selectedMode);

  if (!showAllModes && selectedModeData) {
    const Icon = selectedModeData.icon;
    
    return (
      <Card className="w-full">
        <CardHeader className="p-4 md:p-6">
          <CardTitle className="flex items-center gap-2 text-base md:text-lg">
            <FlaskConical className="w-5 h-5" />
            Molecular Generation Strategy
          </CardTitle>
        </CardHeader>
        
        <CardContent className="p-4 md:p-6">
          <div className="p-3 md:p-4 bg-primary/5 border border-primary rounded-lg">
            <div className="flex items-center gap-2 mb-2">
              <Icon className="w-5 h-5 text-primary" />
              <span className="font-semibold">{selectedModeData.name}</span>
              <Badge className={selectedModeData.color}>
                {selectedModeData.id.toUpperCase()}
              </Badge>
            </div>
            <p className="text-sm text-muted-foreground mb-3">
              {selectedModeData.details}
            </p>
            <Button
              variant="outline"
              size="sm"
              onClick={() => setShowAllModes(true)}
              className="w-full"
              data-testid="button-change-strategy"
            >
              Change Strategy
            </Button>
          </div>
        </CardContent>
      </Card>
    );
  }

  return (
    <Card className="w-full">
      <CardHeader className="p-4 md:p-6">
        <CardTitle className="flex items-center gap-2 text-base md:text-lg">
          <FlaskConical className="w-5 h-5" />
          Choose Molecular Generation Strategy
        </CardTitle>
        <CardDescription className="text-xs sm:text-sm">
          Select your preferred approach for generating molecules
        </CardDescription>
      </CardHeader>
      
      <CardContent className="space-y-3 md:space-y-4 p-4 md:p-6">
        <RadioGroup value={selectedMode} onValueChange={(value) => {
          onModeChange(value as GenerationMode);
          setShowAllModes(false);
        }}>
          <div className="space-y-3">
            {generationModes.map((mode) => {
              const Icon = mode.icon;
              const isSelected = selectedMode === mode.id;
              
              return (
                <div key={mode.id} className="flex items-start space-x-3">
                  <RadioGroupItem value={mode.id} id={mode.id} className="mt-1" data-testid={`radio-strategy-${mode.id}`} />
                  <Label
                    htmlFor={mode.id}
                    className={`flex-1 cursor-pointer p-3 rounded-lg border transition-all ${
                      isSelected
                        ? "bg-primary/5 border-primary"
                        : "bg-background hover:bg-muted border-border"
                    }`}
                  >
                    <div className="flex items-center gap-2 mb-2">
                      <Icon className="w-4 h-4" />
                      <span className="font-medium">{mode.name}</span>
                      <Badge className={mode.color}>
                        {mode.id.toUpperCase()}
                      </Badge>
                    </div>
                    <p className="text-sm text-muted-foreground mb-1">
                      {mode.description}
                    </p>
                    <p className="text-xs text-muted-foreground">
                      {mode.details}
                    </p>
                  </Label>
                </div>
              );
            })}
          </div>
        </RadioGroup>
      </CardContent>
    </Card>
  );
}