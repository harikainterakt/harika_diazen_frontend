import { useState } from "react";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { Badge } from "@/components/ui/badge";
import { Link } from "wouter";
import { FlaskConical, HelpCircle, Settings, Sparkles, Eye, Zap } from "lucide-react";
import { useMutation } from "@tanstack/react-query";
import { apiRequest } from "@/lib/queryClient";
import { useToast } from "@/hooks/use-toast";

import SmilesInput from "@/components/smiles-input";
import OptimizationConfig from "@/components/optimization-config";
import GenerationControls from "@/components/generation-controls";
import DockingConfiguration from "@/components/docking-configuration";
import EnhancedVisualization from "@/components/enhanced-visualization";
import ResultsTable from "@/components/results-table";
import GenerationModeSelector, { GenerationMode } from "@/components/generation-mode-selector";
import Mol2MolConfiguration from "@/components/mol2mol-config";
import SelectiveBinderConfig from "@/components/selective-binder-config";
import MMPVisualization from "@/components/mmp-visualization";
import NeighborhoodExplorerConfig, { NeighborhoodExplorerConfig as NeighborhoodConfig } from "@/components/neighborhood-explorer-config";
import { 
  SAMPLE_MOLECULES_WITH_DOCKING, 
  SAMPLE_SELECTIVE_BINDER_CONFIG, 
  SAMPLE_MOL2MOL_CONFIG, 
  SAMPLE_OPTIMIZATION_OBJECTIVES,
  SAMPLE_DOCKING_CONFIG 
} from "@/lib/sample-data";
import {API_ENDPOINTS} from "../config";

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
}

interface GeneratedMolecule {
  smiles: string;
  properties: MolecularProperties;
  score: number;
  dockingResults?: DockingResult[];
}

interface DockingResult {
  target: string;
  targetId: number;
  pdbId: string;
  score: number;
  affinity: number;
  confidence: string;
  interactions: string[];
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

export default function Design3() {
  const [currentSmiles, setCurrentSmiles] = useState("CC(=O)OC1=CC=CC=C1C(=O)O");
  const [isValidSmiles, setIsValidSmiles] = useState(true);
  const [molecularProperties, setMolecularProperties] = useState<MolecularProperties>({
    molecularWeight: 180.16,
    logP: 1.19,
    tpsa: 63.6,
    hbd: 1,
    hba: 4,
  });
  
  const [model, setModel] = useState<"autoregressive" | "graphnet">("autoregressive");
  const [numMolecules, setNumMolecules] = useState(50);
  const [objectives, setObjectives] = useState<OptimizationObjectives>({
    molecularWeight: { enabled: true, weight: 0.7, min: 200, max: 500 },
    logP: { enabled: true, weight: 0.8, min: 0, max: 5 },
    tpsa: { enabled: false, weight: 0.5, min: 20, max: 100 },
    hbd: { enabled: false, weight: 0.6, min: 0, max: 3 },
    hba: { enabled: false, weight: 0.6, min: 2, max: 7 },
    solubility: { enabled: false, weight: 0.6 },
    bindingAffinity: { enabled: false, weight: 0.8 },
  });
  
  const [advancedOptions, setAdvancedOptions] = useState({
    similarity: 0.7,
    iterations: 500,
    randomSeed: 42,
    diversityPenalty: 0.2,
  });

  const [dockingConfig, setDockingConfig] = useState<DockingConfiguration>({
    enabled: false,
    targets: [],
    backend: "vina",
    minScore: -7.0,
    maxRmsd: 2.0,
    exhaustiveness: 8,
    numPoses: 9,
  });
  
  const [generatedMolecules, setGeneratedMolecules] = useState<GeneratedMolecule[]>([]);
  const [isGenerating, setIsGenerating] = useState(false);
  const [activeTab, setActiveTab] = useState<"2d" | "3d">("2d");
  const [generationMode, setGenerationMode] = useState<GenerationMode>("denovo");
  const [showMMPMode, setShowMMPMode] = useState(false);
  
  // Mol2Mol configuration
  const [mol2molConfig, setMol2molConfig] = useState({
    seedMolecule: "",
    similarity: 0.7,
    scaffoldFlexibility: "flexible" as const,
    preserveSubstructure: false,
    coreStructure: "",
    numAnalogs: 20,
    diversityWithinSimilarity: "medium" as const,
    scaffoldHoppingEnabled: false,
    scaffoldSimilarityThreshold: 0.5,
    chemicalSeriesMode: false,
    seriesSize: 10,
  });
  
  // Selective binder configuration
  const [selectivityConfig, setSelectivityConfig] = useState({
    targets: [],
    minSelectivityRatio: 100,
    selectivityWeight: 0.8,
    maxAntiTargetScore: -5.0,
    prioritizeSelectivity: true,
  });
  
  // Available docking targets for selectivity
  const [availableTargets, setAvailableTargets] = useState([
    { id: 1, name: "CDK2 Kinase", pdbId: "5NIX", description: "Primary target", targetType: "kinase" },
    { id: 2, name: "EGFR Kinase", pdbId: "4MQT", description: "Primary target", targetType: "kinase" },
    { id: 3, name: "CDK4 Kinase", pdbId: "2W96", description: "Anti-target", targetType: "kinase" },
    { id: 4, name: "CDK6 Kinase", pdbId: "1XO2", description: "Anti-target", targetType: "kinase" },
    { id: 5, name: "p38 MAP Kinase", pdbId: "1P38", description: "Anti-target", targetType: "kinase" },
  ]);
  
  // Neighborhood explorer configuration
  const [neighborhoodConfig, setNeighborhoodConfig] = useState<NeighborhoodConfig>({
    modelType: "binary",
    beamSize: 1000,
    similarityThreshold: 0.8,
    nllCutoff: 5.0,
    useNllCutoff: false,
    samplingStrategy: "beam",
    uniqueOnly: true,
    handleStereoisomers: false,
    propertyFiltering: false,
    substructureConstraints: false,
    estimatedNeighbors: 1200,
    estimatedTime: "< 2 min",
    coveragePercentage: 85,
  });
  
  const { toast } = useToast();

  // Load sample data function
  const loadSampleData = () => {
    setGeneratedMolecules(SAMPLE_MOLECULES_WITH_DOCKING);
    setCurrentSmiles(SAMPLE_MOLECULES_WITH_DOCKING[0].smiles);
    setMolecularProperties(SAMPLE_MOLECULES_WITH_DOCKING[0].properties);
    setIsValidSmiles(true);
    
    // Set appropriate configs based on mode
    if (generationMode === "selective") {
      setSelectivityConfig(SAMPLE_SELECTIVE_BINDER_CONFIG);
    } else if (generationMode === "mol2mol") {
      setMol2molConfig(SAMPLE_MOL2MOL_CONFIG);
    } else if (generationMode === "denovo") {
      setObjectives(SAMPLE_OPTIMIZATION_OBJECTIVES);
    }
    
    setDockingConfig(SAMPLE_DOCKING_CONFIG);
    setShowMMPMode(true);
    
    toast({
      title: "Sample Data Loaded",
      description: "Comprehensive visualization suite ready with sample molecules, docking results, and interactions",
    });
  };

  // const generateMoleculesMutation = useMutation({
  //   mutationFn: async (config: any) => {
  //     const endpoint = config.docking && config.docking.enabled 
  //       ? "/api/generate-with-docking" 
  //       : API_ENDPOINTS.GENERATE_DENOVO;
  //     const response = await apiRequest("POST", endpoint, config);
  //     return response.json();
  //   },
  //   onSuccess: (data) => {
  //     if (data.resultId) {
  //       pollGenerationStatus(data.resultId);
  //     }
  //   },
  //   onError: (error) => {
  //     setIsGenerating(false);
  //     toast({
  //       title: "Generation Failed",
  //       description: error.message,
  //       variant: "destructive",
  //     });
  //   },
  // });
const generateMoleculesMutation = useMutation({
  mutationFn: async (config: any) => {
    // Use the same endpoint regardless of docking
    const response = await apiRequest("POST", API_ENDPOINTS.GENERATE_DENOVO, config);
    return response.json();
  },
  onSuccess: (data) => {
    if (data.resultId) {
      pollGenerationStatus(data.resultId);
    }
  },
  onError: (error: Error) => {
    setIsGenerating(false);
    toast({
      title: "Generation Failed",
      description: error.message || "An error occurred during generation.",
      variant: "destructive",
    });
  },
});

  const pollGenerationStatus = async (resultId: number) => {
    const pollInterval = setInterval(async () => {
      try {
        const response = await apiRequest("GET", API_ENDPOINTS.GENERATION_STATUS);
        const result = await response.json();
        
        if (result.status === "completed") {
          clearInterval(pollInterval);
          setGeneratedMolecules(result.molecules);
          setIsGenerating(false);
          toast({
            title: "Generation Complete",
            description: `Generated ${result.molecules.length} molecules successfully!`,
          });
        } else if (result.status === "failed") {
          clearInterval(pollInterval);
          setIsGenerating(false);
          toast({
            title: "Generation Failed",
            description: "Failed to generate molecules. Please try again.",
            variant: "destructive",
          });
        }
      } catch (error) {
        clearInterval(pollInterval);
        setIsGenerating(false);
        toast({
          title: "Generation Error",
          description: "An error occurred while generating molecules.",
          variant: "destructive",
        });
      }
    }, 1000);
  };

  const handleGenerate = () => {
    setIsGenerating(true);
    setGeneratedMolecules([]);
    
    const config = {
      seedSmiles: currentSmiles,
      model,
      numMolecules,
      objectives,
      advancedOptions,
      docking: dockingConfig,
    };
    
    generateMoleculesMutation.mutate(config);
  };

  // Render mode-specific configuration
  const renderModeConfig = () => {
    switch (generationMode) {
      case "denovo":
        return (
          <div className="space-y-6">
            <OptimizationConfig
              model={model}
              numMolecules={numMolecules}
              objectives={objectives}
              advancedOptions={advancedOptions}
              currentProperties={molecularProperties}
              onModelChange={setModel}
              onNumMoleculesChange={setNumMolecules}
              onObjectivesChange={setObjectives}
              onAdvancedOptionsChange={setAdvancedOptions}
            />
            <DockingConfiguration
              config={dockingConfig}
              onConfigChange={setDockingConfig}
            />
          </div>
        );
      case "mol2mol":
        return (
          <Mol2MolConfiguration
            config={mol2molConfig}
            onConfigChange={setMol2molConfig}
            currentSmiles={currentSmiles}
          />
        );
      case "selective":
        return (
          <div className="space-y-6">
            <SelectiveBinderConfig
              config={selectivityConfig}
              onConfigChange={setSelectivityConfig}
              availableTargets={availableTargets}
            />
            <DockingConfiguration
              config={dockingConfig}
              onConfigChange={setDockingConfig}
            />
          </div>
        );
      case "neighborhood":
        return (
          <NeighborhoodExplorerConfig
            config={neighborhoodConfig}
            onConfigChange={setNeighborhoodConfig}
            currentSmiles={currentSmiles}
          />
        );
      case "series":
        return (
          <div className="p-4 text-center text-muted-foreground">
            <p>MMP analysis configuration will be displayed here</p>
          </div>
        );
      default:
        return null;
    }
  };

  return (
    <div className="min-h-screen bg-background">
      {/* Header */}
      <header className="bg-gradient-to-r from-purple-600 to-purple-700 text-white border-b border-purple-800 px-4 md:px-6 py-3 md:py-4 shadow-lg">
        <div className="flex items-center justify-between gap-2">
          <div className="flex items-center gap-2 md:gap-3">
            <div className="w-7 h-7 md:w-8 md:h-8 bg-white bg-opacity-20 rounded-lg flex items-center justify-center">
              <svg className="w-4 h-4 md:w-5 md:h-5 text-white" viewBox="0 0 24 24" fill="currentColor">
                <path d="M12 2C6.48 2 2 6.48 2 12s4.48 10 10 10 10-4.48 10-10S17.52 2 12 2zm-2 15l-5-5 1.41-1.41L10 14.17l7.59-7.59L19 8l-9 9z"/>
              </svg>
            </div>
            <h1 className="text-lg md:text-2xl font-bold text-white">Diagen</h1>
            <div className="hidden sm:flex ml-4 md:ml-8 items-center gap-2">
              <span className="text-xs md:text-sm text-white text-opacity-80">Design:</span>
              <Button variant="outline" size="sm" asChild className="text-purple-600 border-white hover:bg-white hover:bg-opacity-20 h-8 text-xs">
                <Link href="/">D1</Link>
              </Button>
              <Button variant="outline" size="sm" asChild className="text-purple-600 border-white hover:bg-white hover:bg-opacity-20 h-8 text-xs">
                <Link href="/design2">D2</Link>
              </Button>
              <Button variant="outline" size="sm" asChild className="text-purple-600 border-white hover:bg-white hover:bg-opacity-20 h-8 text-xs">
                <Link href="/design3">D3</Link>
              </Button>
            </div>
          </div>
          <div className="flex items-center gap-2 md:gap-4">
            <button className="text-white text-opacity-80 hover:text-white transition-colors p-2">
              <HelpCircle className="w-5 h-5" />
            </button>
            <button className="text-white text-opacity-80 hover:text-white transition-colors p-2">
              <Settings className="w-5 h-5" />
            </button>
          </div>
        </div>
      </header>

      {/* Main Content */}
      <div className="p-4 md:p-6">
        <Tabs defaultValue="generation" className="w-full">
          <TabsList className="grid w-full grid-cols-2 mb-4 md:mb-6 h-auto">
            <TabsTrigger value="generation" className="flex items-center gap-1 md:gap-2 h-10 md:h-11" data-testid="tab-generation">
              <Zap className="w-4 h-4" />
              <span className="text-xs sm:text-sm">Generation</span>
            </TabsTrigger>
            <TabsTrigger value="visualization" className="flex items-center gap-1 md:gap-2 h-10 md:h-11" data-testid="tab-visualization">
              <Eye className="w-4 h-4" />
              <span className="text-xs sm:text-sm">Visualization</span>
            </TabsTrigger>
          </TabsList>

          {/* Generation Tab */}
          <TabsContent value="generation" className="space-y-4 md:space-y-6">
            <div className="grid grid-cols-1 lg:grid-cols-2 gap-4 md:gap-6">
              
              {/* Left Column - Mode Selection and Input */}
              <div className="space-y-4 md:space-y-6">
                <GenerationModeSelector
                  selectedMode={generationMode}
                  onModeChange={setGenerationMode}
                />
                
                <SmilesInput
                  currentSmiles={currentSmiles}
                  isValid={isValidSmiles}
                  properties={molecularProperties}
                  onSmilesChange={setCurrentSmiles}
                  onValidationChange={setIsValidSmiles}
                  onPropertiesChange={setMolecularProperties}
                />
                
                <GenerationControls
                  isGenerating={isGenerating}
                  canGenerate={isValidSmiles && currentSmiles.length > 0}
                  onGenerate={handleGenerate}
                  onReset={() => {
                    setCurrentSmiles("CC(=O)OC1=CC=CC=C1C(=O)O");
                    setGeneratedMolecules([]);
                    setObjectives({
                      molecularWeight: { enabled: true, weight: 0.7, min: 200, max: 500 },
                      logP: { enabled: true, weight: 0.8, min: 0, max: 5 },
                      tpsa: { enabled: false, weight: 0.5, min: 20, max: 100 },
                      hbd: { enabled: false, weight: 0.6, min: 0, max: 3 },
                      hba: { enabled: false, weight: 0.6, min: 2, max: 7 },
                      solubility: { enabled: false, weight: 0.6 },
                      bindingAffinity: { enabled: false, weight: 0.8 },
                    });
                  }}
                  onSaveConfig={() => {
                    toast({
                      title: "Configuration Saved",
                      description: "Your optimization configuration has been saved.",
                    });
                  }}
                />
                
                {/* Sample Data Button */}
                <div className="pt-4 border-t">
                  <Button
                    variant="outline"
                    size="sm"
                    onClick={loadSampleData}
                    className="w-full text-sm"
                  >
                    <Sparkles className="w-4 h-4 mr-2" />
                    Load Sample Data
                  </Button>
                  <p className="text-xs text-muted-foreground mt-2 text-center">
                    Showcase comprehensive visualization suite with sample molecules, docking poses, and interaction analysis
                  </p>
                </div>
              </div>

              {/* Right Column - Mode Configuration */}
              <div className="space-y-4 md:space-y-6">
                <Card>
                  <CardHeader className="p-4 md:p-6">
                    <CardTitle className="flex items-center gap-2 text-base md:text-lg">
                      <FlaskConical className="w-5 h-5" />
                      <span className="text-sm sm:text-base">
                        {generationMode === "denovo" && "De novo MOO"}
                        {generationMode === "mol2mol" && "Mol2Mol Config"}
                        {generationMode === "selective" && "Selective Binder"}
                        {generationMode === "neighborhood" && "Neighborhood Explorer"}
                        {generationMode === "series" && "Chemical Series"}
                      </span>
                    </CardTitle>
                    <CardDescription className="text-xs sm:text-sm">
                      Configure parameters for the selected generation mode
                    </CardDescription>
                  </CardHeader>
                  <CardContent className="p-4 md:p-6">
                    {renderModeConfig()}
                  </CardContent>
                </Card>
              </div>
            </div>
          </TabsContent>

          {/* Visualization Tab */}
          <TabsContent value="visualization" className="space-y-4 md:space-y-6">
            <div className="grid grid-cols-1 gap-4 md:gap-6">
              
              {/* Full-width Results Table */}
              <Card>
                <CardHeader className="p-4 md:p-6">
                  <CardTitle className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-2 text-base md:text-lg">
                    <span>Generated Molecules</span>
                    <Badge variant="outline">
                      {generatedMolecules.length} molecules
                    </Badge>
                  </CardTitle>
                </CardHeader>
                <CardContent className="p-4 md:p-6">
                  <ResultsTable
                    molecules={generatedMolecules}
                    onSelectMolecule={(molecule) => {
                      setCurrentSmiles(molecule.smiles);
                      setMolecularProperties(molecule.properties);
                    }}
                  />
                </CardContent>
              </Card>
              
              {/* Full-page Enhanced Visualization */}
              <div className="w-full">
                <Card className="min-h-[50vh] md:min-h-[70vh]">
                  <CardHeader className="p-4 md:p-6">
                    <CardTitle className="text-base md:text-lg">Molecular Visualization</CardTitle>
                  </CardHeader>
                  <CardContent className="p-4 md:p-6">
                    <EnhancedVisualization
                      smiles={currentSmiles}
                      dockingResults={generatedMolecules.length > 0 ? (generatedMolecules[0].dockingResults || []) : []}
                      activeTab={activeTab}
                      onTabChange={setActiveTab}
                      generationMode={generationMode}
                    />
                  </CardContent>
                </Card>
              </div>
              
              {/* MMP Visualization for series mode */}
              {generationMode === "series" && showMMPMode && (
                <Card>
                  <CardHeader>
                    <CardTitle>MMP Analysis</CardTitle>
                  </CardHeader>
                  <CardContent>
                    <MMPVisualization
                      molecules={generatedMolecules}
                      sourceMolecule={currentSmiles}
                    />
                  </CardContent>
                </Card>
              )}
            </div>
          </TabsContent>
        </Tabs>
      </div>
    </div>
  );
}