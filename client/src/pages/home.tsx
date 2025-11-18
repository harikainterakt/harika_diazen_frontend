import { useState } from "react";
import { Button } from "@/components/ui/button";
import { Sheet, SheetContent, SheetHeader, SheetTitle, SheetTrigger } from "@/components/ui/sheet";
import { Link } from "wouter";
import SmilesInput from "@/components/smiles-input";
import OptimizationConfig from "@/components/optimization-config";
import StructureVisualization from "@/components/structure-visualization";
import EnhancedResultsTable from "@/components/enhanced-results-table";
import GenerationControls from "@/components/generation-controls";
import DockingConfiguration from "@/components/docking-configuration";
import DockingResults from "@/components/docking-results";
import EnhancedVisualization from "@/components/enhanced-visualization";
import GenerationModeSelector, { GenerationMode } from "@/components/generation-mode-selector";
import Mol2MolConfiguration from "@/components/mol2mol-config";
import SelectiveBinderConfig from "@/components/selective-binder-config";
import MMPVisualization from "@/components/mmp-visualization";
import NeighborhoodExplorerConfig, { NeighborhoodExplorerConfig as NeighborhoodConfig } from "@/components/neighborhood-explorer-config";
import { FlaskConical, HelpCircle, Settings, Target, Sparkles, Sliders } from "lucide-react";
import { useMutation } from "@tanstack/react-query";
import { apiRequest } from "@/lib/queryClient";
import { 
  SAMPLE_MOLECULES_WITH_DOCKING, 
  SAMPLE_SELECTIVE_BINDER_CONFIG, 
  SAMPLE_MOL2MOL_CONFIG, 
  SAMPLE_OPTIMIZATION_OBJECTIVES,
  SAMPLE_DOCKING_CONFIG 
} from "@/lib/sample-data";
import { useToast } from "@/hooks/use-toast";
import diagenLogo from "@assets/Diagen-white-text-no-bg-72-1_1759253668541.webp";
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

export default function Home() {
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
  const [numMolecules, setNumMolecules] = useState(10);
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
  const [mobileConfigOpen, setMobileConfigOpen] = useState(false);
  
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
  //         ? "/api/generate-with-docking" 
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

  // Configuration content that will be shared between desktop sidebar and mobile sheet
  const configurationContent = (
    <div className="space-y-6">
      <GenerationModeSelector
        selectedMode={generationMode}
        onModeChange={setGenerationMode}
      />
      
      {generationMode === "denovo" && (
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
      )}
      
      {generationMode === "mol2mol" && (
        <Mol2MolConfiguration
          config={mol2molConfig}
          onConfigChange={setMol2molConfig}
          currentSmiles={currentSmiles}
        />
      )}
      
      {generationMode === "selective" && (
        <SelectiveBinderConfig
          config={selectivityConfig}
          onConfigChange={setSelectivityConfig}
          availableTargets={availableTargets}
        />
      )}
      
      {generationMode === "neighborhood" && (
        <NeighborhoodExplorerConfig
          config={neighborhoodConfig}
          onConfigChange={setNeighborhoodConfig}
          currentSmiles={currentSmiles}
        />
      )}
      
      <SmilesInput
        currentSmiles={currentSmiles}
        isValid={isValidSmiles}
        properties={molecularProperties}
        onSmilesChange={setCurrentSmiles}
        onValidationChange={setIsValidSmiles}
        onPropertiesChange={setMolecularProperties}
      />
      
      {(generationMode === "denovo" || generationMode === "selective") && (
        <DockingConfiguration
          config={dockingConfig}
          onConfigChange={setDockingConfig}
        />
      )}
      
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
          data-testid="button-load-sample"
        >
          <Sparkles className="w-4 h-4 mr-2" />
          Load Sample Data
        </Button>
        <p className="text-xs text-muted-foreground mt-2 text-center">
          Showcase comprehensive visualization suite with sample molecules, docking poses, and interaction analysis
        </p>
      </div>
    </div>
  );

  return (
    <div className="min-h-screen bg-background">
      {/* Header */}
      <header style={{ backgroundColor: '#4B0082', borderColor: '#3d0066' }} className="text-white border-b px-4 md:px-6 py-3 md:py-4 shadow-lg">
        <div className="flex items-center justify-between">
          <div className="flex items-center space-x-2 md:space-x-3">
            <img src={diagenLogo} alt="DiaGen AI" className="h-8 md:h-10" />
          </div>
          <div className="flex items-center space-x-2 md:space-x-4">
            {/* Mobile Configuration Button */}
            <Sheet open={mobileConfigOpen} onOpenChange={setMobileConfigOpen}>
              <SheetTrigger asChild>
                <Button 
                  variant="ghost" 
                  size="sm" 
                  className="md:hidden text-white hover:bg-white/10"
                  data-testid="button-open-config"
                >
                  <Sliders className="w-5 h-5" />
                </Button>
              </SheetTrigger>
              <SheetContent side="left" className="w-[85vw] sm:w-[400px] overflow-y-auto">
                <SheetHeader>
                  <SheetTitle>Configuration</SheetTitle>
                </SheetHeader>
                <div className="mt-6">
                  {configurationContent}
                </div>
              </SheetContent>
            </Sheet>
            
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
      <div className="flex flex-col md:flex-row h-[calc(100vh-65px)] md:h-[calc(100vh-73px)] overflow-hidden">
        {/* Left Panel - Controls (Desktop Only) */}
        <div className="hidden md:block md:w-[30%] lg:w-[30%] bg-muted border-r border-border overflow-y-auto">
          <div className="p-6">
            {configurationContent}
          </div>
        </div>

        {/* Right Panel - Visualization & Results */}
        <div className="flex flex-col flex-1 md:w-[70%] lg:w-[70%]">
          <EnhancedVisualization
            smiles={currentSmiles}
            molecules={generatedMolecules.map(m => ({ 
              smiles: m.smiles, 
              score: m.score,
              properties: m.properties
            }))}
            dockingResults={generatedMolecules.find(m => m.smiles === currentSmiles)?.dockingResults || []}
            activeTab={activeTab}
            onTabChange={setActiveTab}
          />
          
          {/* Docking Results for Current Molecule */}
          {dockingConfig.enabled && generatedMolecules.length > 0 && (
            <div className="p-4 border-b">
              <DockingResults
                results={generatedMolecules[0]?.dockingResults || []}
                isLoading={isGenerating}
              />
            </div>
          )}
          
          <div className="flex-1 p-4 md:p-6 overflow-y-auto">
            <EnhancedResultsTable
              molecules={generatedMolecules}
              isGenerating={isGenerating}
              numMolecules={numMolecules}
            />
          </div>
          
          {/* MMP Visualization */}
          {(generationMode === "mol2mol" || generationMode === "series") && generatedMolecules.length >= 2 && (
            <div className="p-4 md:p-6 border-t">
              <MMPVisualization
                molecules={generatedMolecules}
                showMMPMode={showMMPMode}
                onToggleMMPMode={setShowMMPMode}
              />
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
