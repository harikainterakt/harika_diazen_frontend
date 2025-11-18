import { useState, useEffect } from "react";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { Badge } from "@/components/ui/badge";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Button } from "@/components/ui/button";
import { Maximize2, Download, Eye, Thermometer, Network, FlaskConical, Sparkles, BarChart3, Target } from "lucide-react";
import PoseViewer from "./pose-viewer";
import InteractionDiagram from "./interaction-diagram";
import BindingHeatmap from "./binding-heatmap";
import StructureVisualization from "./structure-visualization";
import NeighborhoodVisualizations from "./neighborhood-visualizations";
import { GenerationMode } from "./generation-mode-selector";

interface DockingResult {
  target: string;
  targetId: number;
  pdbId: string;
  score: number;
  affinity: number;
  confidence: string;
  interactions: string[];
}

interface MolecularProperties {
  molecularWeight: number;
  logP: number;
  tpsa: number;
  hbd: number;
  hba: number;
}

interface Molecule {
  smiles: string;
  score?: number;
  properties?: MolecularProperties;
}

interface EnhancedVisualizationProps {
  smiles: string;
  molecules?: Molecule[];
  dockingResults: DockingResult[];
  activeTab: "2d" | "3d";
  onTabChange: (tab: "2d" | "3d") => void;
  generationMode?: GenerationMode;
  neighborhoodResults?: any[];
  isNeighborhoodLoading?: boolean;
  neighborhoodConfig?: any;
}

export default function EnhancedVisualization({ 
  smiles, 
  molecules = [],
  dockingResults, 
  activeTab, 
  onTabChange 
}: EnhancedVisualizationProps) {
  const [selectedTarget, setSelectedTarget] = useState<number | null>(null);
  const [visualizationMode, setVisualizationMode] = useState<"structure" | "pose" | "interactions" | "heatmap">("structure");

  // Set default target when docking results are available
  useEffect(() => {
    if (dockingResults.length > 0 && selectedTarget === null) {
      setSelectedTarget(dockingResults[0].targetId);
    }
  }, [dockingResults, selectedTarget]);

  const currentResult = dockingResults.find(r => r.targetId === selectedTarget);

  const handleFullscreen = () => {
    const element = document.getElementById('enhanced-visualization');
    if (element) {
      if (document.fullscreenElement) {
        document.exitFullscreen();
      } else {
        element.requestFullscreen();
      }
    }
  };

  const handleDownloadAll = () => {
    // Trigger download for all visualization components
    const event = new CustomEvent('download-all-visualizations', {
      detail: { smiles, dockingResults, selectedTarget }
    });
    document.dispatchEvent(event);
  };

  return (
    <div id="enhanced-visualization" className="w-full space-y-4">
      <Card>
        <CardHeader className="p-4 md:p-6">
          <CardTitle className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-3">
            <span className="flex items-center gap-2 text-base md:text-lg">
              <FlaskConical className="w-5 h-5" />
              <span className="hidden sm:inline">Enhanced Molecular Visualization</span>
              <span className="sm:hidden">Molecular Viz</span>
            </span>
            <div className="flex items-center gap-2 flex-wrap">
              {dockingResults.length > 0 && (
                <Select 
                  value={selectedTarget?.toString() || ""} 
                  onValueChange={(value) => setSelectedTarget(parseInt(value))}
                >
                  <SelectTrigger className="w-40 sm:w-48 h-9">
                    <SelectValue placeholder="Select target" />
                  </SelectTrigger>
                  <SelectContent>
                    {dockingResults.map((result) => (
                      <SelectItem key={result.targetId} value={result.targetId.toString()}>
                        <div className="flex items-center gap-2">
                          <span>{result.target}</span>
                          <Badge variant="outline" className="text-xs">
                            {result.score.toFixed(1)} kcal/mol
                          </Badge>
                        </div>
                      </SelectItem>
                    ))}
                  </SelectContent>
                </Select>
              )}
              <Button variant="outline" size="sm" onClick={handleDownloadAll} className="h-9" data-testid="button-download-viz">
                <Download className="w-4 h-4" />
              </Button>
              <Button variant="outline" size="sm" onClick={handleFullscreen} className="h-9" data-testid="button-fullscreen">
                <Maximize2 className="w-4 h-4" />
              </Button>
            </div>
          </CardTitle>
          <CardDescription className="text-xs sm:text-sm">
            Comprehensive visualization suite with 2D/3D structures, docking poses, and interaction analysis
          </CardDescription>
        </CardHeader>
        
        <CardContent className="p-4 md:p-6">
          <Tabs value={visualizationMode} onValueChange={setVisualizationMode}>
            <TabsList className="grid w-full grid-cols-2 sm:grid-cols-4 gap-1 h-auto">
              <TabsTrigger value="structure" className="flex items-center gap-1 sm:gap-2 text-xs sm:text-sm h-10">
                <FlaskConical className="w-4 h-4" />
                <span className="hidden xs:inline">Structure</span>
              </TabsTrigger>
              <TabsTrigger value="pose" className="flex items-center gap-1 sm:gap-2 text-xs sm:text-sm h-10" disabled={!currentResult}>
                <Eye className="w-4 h-4" />
                <span className="hidden xs:inline">3D Pose</span>
              </TabsTrigger>
              <TabsTrigger value="interactions" className="flex items-center gap-1 sm:gap-2 text-xs sm:text-sm h-10" disabled={!currentResult}>
                <Network className="w-4 h-4" />
                <span className="hidden xs:inline">Interact.</span>
              </TabsTrigger>
              <TabsTrigger value="heatmap" className="flex items-center gap-1 sm:gap-2 text-xs sm:text-sm h-10" disabled={!currentResult}>
                <Thermometer className="w-4 h-4" />
                <span className="hidden xs:inline">Heatmap</span>
              </TabsTrigger>
            </TabsList>
            
            <TabsContent value="structure" className="space-y-4">
              <StructureVisualization
                molecules={molecules.length > 0 ? molecules : [{ smiles, score: undefined, properties: undefined }]}
                activeTab={activeTab}
                onTabChange={onTabChange}
              />
              
              {dockingResults.length === 0 && (
                <div className="text-center py-8 text-muted-foreground">
                  <FlaskConical className="w-12 h-12 mx-auto mb-4 opacity-50" />
                  <p>Basic molecular structure visualization</p>
                  <p className="text-sm">Enable docking to access advanced visualization features</p>
                </div>
              )}
            </TabsContent>
            
            <TabsContent value="pose" className="space-y-4">
              {currentResult ? (
                <PoseViewer
                  smiles={smiles}
                  dockingResults={dockingResults}
                  selectedTarget={selectedTarget}
                  onTargetChange={setSelectedTarget}
                />
              ) : (
                <div className="text-center py-8 text-muted-foreground">
                  <Eye className="w-12 h-12 mx-auto mb-4 opacity-50" />
                  <p>No docking results available</p>
                  <p className="text-sm">Generate molecules with docking enabled to view 3D poses</p>
                </div>
              )}
            </TabsContent>
            
            <TabsContent value="interactions" className="space-y-4">
              {currentResult ? (
                <InteractionDiagram
                  smiles={smiles}
                  interactions={currentResult.interactions}
                  targetName={currentResult.target}
                  dockingScore={currentResult.score}
                />
              ) : (
                <div className="text-center py-8 text-muted-foreground">
                  <Network className="w-12 h-12 mx-auto mb-4 opacity-50" />
                  <p>No interaction data available</p>
                  <p className="text-sm">Generate molecules with docking enabled to view interaction diagrams</p>
                </div>
              )}
            </TabsContent>
            
            <TabsContent value="heatmap" className="space-y-4">
              {currentResult ? (
                <BindingHeatmap
                  smiles={smiles}
                  dockingScore={currentResult.score}
                  targetName={currentResult.target}
                  interactions={currentResult.interactions}
                />
              ) : (
                <div className="text-center py-8 text-muted-foreground">
                  <Thermometer className="w-12 h-12 mx-auto mb-4 opacity-50" />
                  <p>No binding data available</p>
                  <p className="text-sm">Generate molecules with docking enabled to view contribution heatmaps</p>
                </div>
              )}
            </TabsContent>
          </Tabs>
        </CardContent>
      </Card>
      
      {/* Summary Information */}
      {currentResult && (
        <Card>
          <CardHeader>
            <CardTitle className="text-lg">Visualization Summary</CardTitle>
          </CardHeader>
          <CardContent>
            <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
              <div className="text-center">
                <div className="text-2xl font-bold text-blue-600">
                  {currentResult.score.toFixed(1)}
                </div>
                <div className="text-sm text-muted-foreground">
                  Docking Score (kcal/mol)
                </div>
              </div>
              <div className="text-center">
                <div className="text-2xl font-bold text-green-600">
                  {currentResult.affinity < 1000 ? 
                    `${currentResult.affinity.toFixed(0)} nM` : 
                    `${(currentResult.affinity/1000).toFixed(1)} μM`
                  }
                </div>
                <div className="text-sm text-muted-foreground">
                  Binding Affinity
                </div>
              </div>
              <div className="text-center">
                <div className="text-2xl font-bold text-purple-600">
                  {currentResult.interactions.length}
                </div>
                <div className="text-sm text-muted-foreground">
                  Key Interactions
                </div>
              </div>
              <div className="text-center">
                <div className="text-2xl font-bold">
                  <Badge className={
                    currentResult.confidence === 'high' ? 'bg-green-500' :
                    currentResult.confidence === 'medium' ? 'bg-yellow-500' : 'bg-red-500'
                  }>
                    {currentResult.confidence}
                  </Badge>
                </div>
                <div className="text-sm text-muted-foreground">
                  Confidence
                </div>
              </div>
            </div>
          </CardContent>
        </Card>
      )}
    </div>
  );
}