import { useState, useEffect } from "react";
import { Button } from "@/components/ui/button";
import { Link } from "wouter";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { Badge } from "@/components/ui/badge";
import { Separator } from "@/components/ui/separator";
import { CheckCircle, User, Download, Play, RefreshCw } from "lucide-react";
import { cn } from "@/lib/utils";
import { useToast } from "@/hooks/use-toast";
import { useQuery } from "@tanstack/react-query";
import { generateSampleData } from "@/lib/sample-data";
import {API_ENDPOINTS} from "../config";
interface GeneratedMolecule {
  smiles: string;
  properties: {
    molecularWeight: number;
    logP: number;
    tpsa: number;
    hbd: number;
    hba: number;
  };
  score: number;
  dockingResults?: Array<{
    target: string;
    score: number;
    confidence: string;
    interactions: string[];
  }>;
}

interface MMPPair {
  id: string;
  molecule1: GeneratedMolecule;
  molecule2: GeneratedMolecule;
  transformation: string;
  deltaLogP: number;
  deltaMW: number;
  deltaScore: number;
  confidence: number;
}

type GenerationMode = "denovo" | "mol2mol" | "selective" | "series";

export default function VisualizationPage() {
  const { toast } = useToast();
  const [selectedMode, setSelectedMode] = useState<GenerationMode>("denovo");
  const [smiles, setSmiles] = useState("CCc1ccc(cc1)C(=O)NC(C(=O)O)Cc2ccccc2");
  const [isValidSmiles, setIsValidSmiles] = useState(true);
  const [selectedMolecule, setSelectedMolecule] = useState<GeneratedMolecule | null>(null);
  const [isGenerating, setIsGenerating] = useState(false);
  const [molecules, setMolecules] = useState<GeneratedMolecule[]>([]);
  const [mmpPairs, setMmpPairs] = useState<MMPPair[]>([]);
  const [activeTab, setActiveTab] = useState("grid");

  // Validate SMILES when it changes
  useEffect(() => {
    const validateSmiles = async () => {
      if (!smiles) return;
      
      try {
        const response = await fetch(API_ENDPOINTS.VALIDATE_SMILES , {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({ smiles })
        });
        
        const data = await response.json();
        setIsValidSmiles(data.valid);
      } catch (error) {
        setIsValidSmiles(false);
      }
    };
    
    validateSmiles();
  }, [smiles]);

  const loadSampleData = () => {
    const sampleData = generateSampleData();
    setMolecules(sampleData.molecules);
    setMmpPairs(sampleData.mmpPairs);
    setSelectedMolecule(sampleData.molecules[0]);
    toast({
      title: "Sample Data Loaded",
      description: "Loaded sample molecules with docking results and MMP analysis",
    });
  };

  const generateMolecules = async () => {
    if (!isValidSmiles) {
      toast({
        title: "Invalid SMILES",
        description: "Please enter a valid SMILES string",
        variant: "destructive",
      });
      return;
    }

    setIsGenerating(true);
    
    try {
      // Simulate generation process
      await new Promise(resolve => setTimeout(resolve, 2000));
      
      const sampleData = generateSampleData();
      setMolecules(sampleData.molecules);
      setMmpPairs(sampleData.mmpPairs);
      setSelectedMolecule(sampleData.molecules[0]);
      
      toast({
        title: "Generation Complete",
        description: `Generated ${sampleData.molecules.length} molecules with ${sampleData.mmpPairs.length} MMP pairs`,
      });
    } catch (error) {
      toast({
        title: "Generation Failed",
        description: "Failed to generate molecules. Please try again.",
        variant: "destructive",
      });
    } finally {
      setIsGenerating(false);
    }
  };

  const renderMoleculeStructure = (molecule: GeneratedMolecule) => {
    // Simple 2D structure representation
    return (
      <div className="w-full h-32 bg-gray-50 dark:bg-gray-900 rounded-lg border flex items-center justify-center">
        <div className="text-center">
          <div className="text-2xl mb-2">⬡</div>
          <div className="text-xs text-gray-600 dark:text-gray-400">
            MW: {molecule.properties.molecularWeight.toFixed(1)}
          </div>
        </div>
      </div>
    );
  };

  const render3DVisualization = () => {
    if (!selectedMolecule) return null;
    
    return (
      <div className="w-full h-96 bg-black rounded-lg border relative overflow-hidden">
        {/* 3D Visualization placeholder */}
        <div className="absolute inset-0 flex items-center justify-center">
          <div className="text-center text-white">
            <div className="text-6xl mb-4">🧬</div>
            <div className="text-lg font-semibold mb-2">3D Molecular Structure</div>
            <div className="text-sm opacity-80">
              {selectedMolecule.smiles.substring(0, 30)}...
            </div>
            <div className="mt-4 text-xs opacity-60">
              Docking Score: {selectedMolecule.dockingResults?.[0]?.score.toFixed(1) || "N/A"}
            </div>
          </div>
        </div>
        
        {/* 3D Viewer controls */}
        <div className="absolute top-4 right-4 flex gap-2">
          <Button size="sm" variant="secondary" className="bg-gray-800 text-white hover:bg-gray-700">
            Reset View
          </Button>
          <Button size="sm" variant="secondary" className="bg-gray-800 text-white hover:bg-gray-700">
            Fullscreen
          </Button>
        </div>
      </div>
    );
  };

  const renderInteractionDiagram = () => {
    if (!selectedMolecule?.dockingResults?.[0]) return null;
    
    const interactions = selectedMolecule.dockingResults[0].interactions;
    
    return (
      <div className="w-full h-96 bg-gray-50 dark:bg-gray-900 rounded-lg border p-4">
        <h3 className="font-semibold mb-4">Protein-Ligand Interactions</h3>
        <div className="space-y-3">
          {interactions.map((interaction, index) => (
            <div key={index} className="flex items-center gap-3 p-2 bg-white dark:bg-gray-800 rounded">
              <div className={cn(
                "w-3 h-3 rounded-full",
                interaction.includes("H-bond") ? "bg-blue-500" :
                interaction.includes("pi-pi") ? "bg-green-500" :
                "bg-yellow-500"
              )} />
              <span className="text-sm">{interaction}</span>
            </div>
          ))}
        </div>
      </div>
    );
  };

  return (
    <div className="min-h-screen bg-gradient-to-br from-purple-50 to-indigo-100 dark:from-purple-900 dark:to-gray-800">
      {/* Header */}
      <div className="bg-gradient-to-r from-purple-600 to-purple-700 text-white p-4">
        <div className="flex items-center justify-between">
          <div className="flex items-center gap-3">
            <div className="text-2xl font-bold">Diagen</div>

            <div className="ml-8 flex items-center gap-2">
              <span className="text-sm opacity-80">Design:</span>
              <Button variant="outline" size="sm" asChild className="text-purple-600 border-white hover:bg-white hover:bg-opacity-20">
                <Link href="/">Design 1</Link>
              </Button>
              <Button variant="outline" size="sm" asChild className="text-purple-600 border-white hover:bg-white hover:bg-opacity-20">
                <Link href="/design2">Design 2</Link>
              </Button>
              <Button variant="outline" size="sm" asChild className="text-purple-600 border-white hover:bg-white hover:bg-opacity-20">
                <Link href="/design3">Design 3</Link>
              </Button>
            </div>
          </div>
          <div className="flex items-center gap-2">
            <User className="w-4 h-4" />
            <span className="text-sm">researcher@pharma.com</span>
          </div>
        </div>
      </div>

      <div className="p-6">
        {/* Generation Mode Selection */}
        <Card className="mb-6">
          <CardHeader>
            <CardTitle className="text-lg">Select Generation Mode</CardTitle>
          </CardHeader>
          <CardContent>
            <div className="grid grid-cols-4 gap-4">
              <Button
                variant={selectedMode === "denovo" ? "default" : "outline"}
                className="h-auto p-4 flex-col gap-2"
                onClick={() => setSelectedMode("denovo")}
              >
                <div className="font-semibold">De Novo MOO</div>
                <div className="text-xs opacity-80">Multi-objective optimization</div>
              </Button>
              <Button
                variant={selectedMode === "mol2mol" ? "default" : "outline"}
                className="h-auto p-4 flex-col gap-2"
                onClick={() => setSelectedMode("mol2mol")}
              >
                <div className="font-semibold">Mol2Mol</div>
                <div className="text-xs opacity-80">Molecular transformation</div>
              </Button>
              <Button
                variant={selectedMode === "selective" ? "default" : "outline"}
                className="h-auto p-4 flex-col gap-2"
                onClick={() => setSelectedMode("selective")}
              >
                <div className="font-semibold">Selective Binder</div>
                <div className="text-xs opacity-80">Target selectivity</div>
              </Button>
              <Button
                variant={selectedMode === "series" ? "default" : "outline"}
                className="h-auto p-4 flex-col gap-2"
                onClick={() => setSelectedMode("series")}
              >
                <div className="font-semibold">Chemical Series</div>
                <div className="text-xs opacity-80">SAR analysis</div>
              </Button>
            </div>
          </CardContent>
        </Card>

        <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
          {/* Left Panel - Input */}
          <div className="lg:col-span-1">
            <Card>
              <CardHeader>
                <CardTitle className="text-lg">Molecule Input</CardTitle>
              </CardHeader>
              <CardContent className="space-y-4">
                <div>
                  <Label htmlFor="smiles">SMILES String</Label>
                  <div className="relative">
                    <Input
                      id="smiles"
                      value={smiles}
                      onChange={(e) => setSmiles(e.target.value)}
                      placeholder="Enter SMILES notation..."
                      className="pr-10"
                    />
                    <div className="absolute right-3 top-2.5">
                      {isValidSmiles ? (
                        <CheckCircle className="w-5 h-5 text-green-500" />
                      ) : (
                        <div className="w-5 h-5 rounded-full bg-red-500" />
                      )}
                    </div>
                  </div>
                </div>

                {isValidSmiles && (
                  <div className="space-y-2">
                    <Label>Molecular Properties</Label>
                    <div className="grid grid-cols-2 gap-2 text-sm">
                      <div>MW: 313.35</div>
                      <div>LogP: 3.12</div>
                      <div>TPSA: 66.4</div>
                      <div>HBD: 2</div>
                    </div>
                  </div>
                )}

                <Separator />

                <div className="space-y-2">
                  <Button 
                    onClick={generateMolecules}
                    disabled={!isValidSmiles || isGenerating}
                    className="w-full"
                  >
                    {isGenerating ? (
                      <>
                        <RefreshCw className="w-4 h-4 mr-2 animate-spin" />
                        Generating...
                      </>
                    ) : (
                      <>
                        <Play className="w-4 h-4 mr-2" />
                        Generate Molecules
                      </>
                    )}
                  </Button>
                  <Button 
                    onClick={loadSampleData}
                    variant="outline"
                    className="w-full"
                  >
                    Load Sample Data
                  </Button>
                </div>
              </CardContent>
            </Card>
          </div>

          {/* Right Panel - Visualization */}
          <div className="lg:col-span-2">
            <Card className="h-full">
              <CardHeader>
                <div className="flex items-center justify-between">
                  <CardTitle className="text-lg">Results & Visualization</CardTitle>
                  <div className="flex items-center gap-2">
                    <Badge variant="secondary">
                      {molecules.length} molecules
                    </Badge>
                    <Button size="sm" variant="outline">
                      <Download className="w-4 h-4 mr-1" />
                      Export
                    </Button>
                  </div>
                </div>
              </CardHeader>
              <CardContent>
                <Tabs value={activeTab} onValueChange={setActiveTab}>
                  <TabsList className="grid w-full grid-cols-4">
                    <TabsTrigger value="grid">Grid View</TabsTrigger>
                    <TabsTrigger value="mmp">MMP Pairs</TabsTrigger>
                    <TabsTrigger value="series">Series Tree</TabsTrigger>
                    <TabsTrigger value="selectivity">Selectivity Matrix</TabsTrigger>
                  </TabsList>

                  <TabsContent value="grid" className="mt-4">
                    <div className="grid grid-cols-1 lg:grid-cols-2 gap-4">
                      {/* Molecule Grid */}
                      <div className="space-y-2">
                        <h3 className="font-semibold">Generated Molecules</h3>
                        <div className="grid grid-cols-2 gap-2 max-h-96 overflow-y-auto">
                          {molecules.map((molecule, index) => (
                            <div
                              key={index}
                              className={cn(
                                "p-2 border rounded-lg cursor-pointer transition-colors",
                                selectedMolecule === molecule
                                  ? "border-blue-500 bg-blue-50 dark:bg-blue-900/20"
                                  : "border-gray-200 hover:border-gray-300"
                              )}
                              onClick={() => setSelectedMolecule(molecule)}
                            >
                              {renderMoleculeStructure(molecule)}
                              <div className="mt-2 text-xs">
                                <div>Score: {molecule.score.toFixed(3)}</div>
                                <div>LogP: {molecule.properties.logP.toFixed(2)}</div>
                              </div>
                            </div>
                          ))}
                        </div>
                      </div>

                      {/* 3D Visualization */}
                      <div className="space-y-2">
                        <h3 className="font-semibold">3D Structure</h3>
                        {render3DVisualization()}
                      </div>
                    </div>
                  </TabsContent>

                  <TabsContent value="mmp" className="mt-4">
                    <div className="space-y-4">
                      <h3 className="font-semibold">Matched Molecular Pairs</h3>
                      {mmpPairs.length > 0 ? (
                        <div className="space-y-3">
                          {mmpPairs.slice(0, 5).map((pair, index) => (
                            <div key={index} className="border rounded-lg p-4">
                              <div className="grid grid-cols-3 gap-4">
                                <div>
                                  {renderMoleculeStructure(pair.molecule1)}
                                  <div className="text-xs mt-2">
                                    Score: {pair.molecule1.score.toFixed(3)}
                                  </div>
                                </div>
                                <div className="flex items-center justify-center">
                                  <div className="text-center">
                                    <div className="text-2xl">→</div>
                                    <div className="text-sm font-medium">{pair.transformation}</div>
                                    <div className="text-xs text-gray-600 mt-1">
                                      ΔLogP: {pair.deltaLogP.toFixed(2)}
                                    </div>
                                  </div>
                                </div>
                                <div>
                                  {renderMoleculeStructure(pair.molecule2)}
                                  <div className="text-xs mt-2">
                                    Score: {pair.molecule2.score.toFixed(3)}
                                  </div>
                                </div>
                              </div>
                            </div>
                          ))}
                        </div>
                      ) : (
                        <div className="text-center py-8 text-gray-500">
                          No MMP pairs available. Generate molecules to see analysis.
                        </div>
                      )}
                    </div>
                  </TabsContent>

                  <TabsContent value="series" className="mt-4">
                    <div className="space-y-4">
                      <h3 className="font-semibold">Chemical Series Analysis</h3>
                      {renderInteractionDiagram()}
                    </div>
                  </TabsContent>

                  <TabsContent value="selectivity" className="mt-4">
                    <div className="space-y-4">
                      <h3 className="font-semibold">Target Selectivity Matrix</h3>
                      <div className="bg-gray-50 dark:bg-gray-900 rounded-lg p-4 h-64 flex items-center justify-center">
                        <div className="text-center text-gray-500">
                          <div className="text-4xl mb-2">🎯</div>
                          <div>Selectivity analysis will appear here</div>
                          <div className="text-sm">after multi-target docking</div>
                        </div>
                      </div>
                    </div>
                  </TabsContent>
                </Tabs>
              </CardContent>
            </Card>
          </div>
        </div>
      </div>
    </div>
  );
}