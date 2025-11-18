import { useState, useEffect } from "react";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { Separator } from "@/components/ui/separator";
import { Network, TrendingUp, TrendingDown, ArrowRight, Download, Eye } from "lucide-react";

interface MolecularPair {
  id: string;
  molecule1: {
    smiles: string;
    properties: {
      molecularWeight: number;
      logP: number;
      tpsa: number;
      hbd: number;
      hba: number;
    };
    score: number;
    dockingScore?: number;
  };
  molecule2: {
    smiles: string;
    properties: {
      molecularWeight: number;
      logP: number;
      tpsa: number;
      hbd: number;
      hba: number;
    };
    score: number;
    dockingScore?: number;
  };
  transformation: {
    type: string;
    description: string;
    coreStructure: string;
    changedRegion: string;
  };
  propertyDeltas: {
    deltaLogP: number;
    deltaMW: number;
    deltaTPSA: number;
    deltaHBD: number;
    deltaHBA: number;
    deltaScore: number;
    deltaDockingScore?: number;
  };
  confidence: number;
  sarInsight: string;
}

interface MMPVisualizationProps {
  molecules: Array<{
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
      score: number;
      target: string;
    }>;
  }>;
  showMMPMode: boolean;
  onToggleMMPMode: (enabled: boolean) => void;
}

export default function MMPVisualization({
  molecules,
  showMMPMode,
  onToggleMMPMode,
}: MMPVisualizationProps) {
  const [molecularPairs, setMolecularPairs] = useState<MolecularPair[]>([]);
  const [selectedProperty, setSelectedProperty] = useState<string>("logP");
  const [sortBy, setSortBy] = useState<string>("deltaScore");
  const [transformationType, setTransformationType] = useState<string>("all");

  useEffect(() => {
    if (molecules.length >= 2) {
      const pairs = generateMolecularPairs(molecules);
      setMolecularPairs(pairs);
    }
  }, [molecules]);

  const generateMolecularPairs = (molecules: any[]): MolecularPair[] => {
    const pairs: MolecularPair[] = [];
    
    // Generate all possible pairs
    for (let i = 0; i < molecules.length - 1; i++) {
      for (let j = i + 1; j < molecules.length; j++) {
        const mol1 = molecules[i];
        const mol2 = molecules[j];
        
        // Calculate similarity (simplified)
        const similarity = calculateSimilarity(mol1.smiles, mol2.smiles);
        
        // Only create pairs with reasonable similarity
        if (similarity > 0.6) {
          const pair = createMolecularPair(mol1, mol2, i, j);
          pairs.push(pair);
        }
      }
    }
    
    return pairs.sort((a, b) => Math.abs(b.propertyDeltas.deltaScore) - Math.abs(a.propertyDeltas.deltaScore));
  };

  const calculateSimilarity = (smiles1: string, smiles2: string): number => {
    // Simplified similarity calculation
    const common = Math.min(smiles1.length, smiles2.length);
    const total = Math.max(smiles1.length, smiles2.length);
    return common / total;
  };

  const createMolecularPair = (mol1: any, mol2: any, id1: number, id2: number): MolecularPair => {
    const deltaLogP = mol2.properties.logP - mol1.properties.logP;
    const deltaMW = mol2.properties.molecularWeight - mol1.properties.molecularWeight;
    const deltaTPSA = mol2.properties.tpsa - mol1.properties.tpsa;
    const deltaHBD = mol2.properties.hbd - mol1.properties.hbd;
    const deltaHBA = mol2.properties.hba - mol1.properties.hba;
    const deltaScore = mol2.score - mol1.score;
    
    const dockingScore1 = mol1.dockingResults?.[0]?.score || 0;
    const dockingScore2 = mol2.dockingResults?.[0]?.score || 0;
    const deltaDockingScore = dockingScore2 - dockingScore1;

    // Determine transformation type
    const transformationType = determineTransformationType(deltaMW, deltaLogP, deltaTPSA);
    
    return {
      id: `${id1}-${id2}`,
      molecule1: {
        smiles: mol1.smiles,
        properties: mol1.properties,
        score: mol1.score,
        dockingScore: dockingScore1,
      },
      molecule2: {
        smiles: mol2.smiles,
        properties: mol2.properties,
        score: mol2.score,
        dockingScore: dockingScore2,
      },
      transformation: {
        type: transformationType.type,
        description: transformationType.description,
        coreStructure: extractCoreStructure(mol1.smiles, mol2.smiles),
        changedRegion: "R-group modification",
      },
      propertyDeltas: {
        deltaLogP,
        deltaMW,
        deltaTPSA,
        deltaHBD,
        deltaHBA,
        deltaScore,
        deltaDockingScore,
      },
      confidence: calculateConfidence(deltaScore, deltaDockingScore),
      sarInsight: generateSARInsight(transformationType, deltaScore, deltaLogP),
    };
  };

  const determineTransformationType = (deltaMW: number, deltaLogP: number, deltaTPSA: number) => {
    if (Math.abs(deltaMW) < 20 && Math.abs(deltaLogP) < 0.5) {
      return { type: "bioisostere", description: "Bioisosteric replacement" };
    } else if (deltaMW > 50 && deltaLogP > 1) {
      return { type: "extension", description: "Chain extension" };
    } else if (deltaMW < -20) {
      return { type: "truncation", description: "Structural truncation" };
    } else if (Math.abs(deltaTPSA) > 20) {
      return { type: "polarity", description: "Polarity modification" };
    } else {
      return { type: "substitution", description: "Functional group substitution" };
    }
  };

  const extractCoreStructure = (smiles1: string, smiles2: string): string => {
    // Simplified core extraction
    const minLength = Math.min(smiles1.length, smiles2.length);
    let commonCore = "";
    
    for (let i = 0; i < minLength; i++) {
      if (smiles1[i] === smiles2[i]) {
        commonCore += smiles1[i];
      } else {
        break;
      }
    }
    
    return commonCore.length > 3 ? commonCore : smiles1.substring(0, Math.min(10, smiles1.length));
  };

  const calculateConfidence = (deltaScore: number, deltaDockingScore: number): number => {
    const scoreConsistency = Math.abs(deltaScore) > 0.1 ? 0.8 : 0.5;
    const dockingConsistency = deltaDockingScore ? (Math.abs(deltaDockingScore) > 0.5 ? 0.8 : 0.5) : 0.6;
    return (scoreConsistency + dockingConsistency) / 2;
  };

  const generateSARInsight = (transformationType: any, deltaScore: number, deltaLogP: number): string => {
    const scoreDirection = deltaScore > 0 ? "improved" : "decreased";
    const logPDirection = deltaLogP > 0 ? "increased" : "decreased";
    
    return `${transformationType.description} ${scoreDirection} activity and ${logPDirection} lipophilicity`;
  };

  const getDeltaColor = (delta: number) => {
    if (delta > 0) return "text-green-600";
    if (delta < 0) return "text-red-600";
    return "text-gray-600";
  };

  const getDeltaIcon = (delta: number) => {
    if (delta > 0) return <TrendingUp className="w-4 h-4 text-green-600" />;
    if (delta < 0) return <TrendingDown className="w-4 h-4 text-red-600" />;
    return <ArrowRight className="w-4 h-4 text-gray-600" />;
  };

  const formatDelta = (delta: number, property: string) => {
    const sign = delta > 0 ? "+" : "";
    const precision = property === "deltaMW" ? 0 : 2;
    return `${sign}${delta.toFixed(precision)}`;
  };

  const filteredPairs = molecularPairs.filter(pair => 
    transformationType === "all" || pair.transformation.type === transformationType
  );

  const sortedPairs = [...filteredPairs].sort((a, b) => {
    const aValue = a.propertyDeltas[sortBy as keyof typeof a.propertyDeltas] || 0;
    const bValue = b.propertyDeltas[sortBy as keyof typeof b.propertyDeltas] || 0;
    return Math.abs(bValue) - Math.abs(aValue);
  });

  return (
    <Card className="w-full">
      <CardHeader>
        <CardTitle className="flex items-center justify-between">
          <span className="flex items-center gap-2">
            <Network className="w-5 h-5" />
            Matched Molecular Pairs (MMP)
          </span>
          <div className="flex items-center gap-2">
            <Button
              variant={showMMPMode ? "default" : "outline"}
              size="sm"
              onClick={() => onToggleMMPMode(!showMMPMode)}
            >
              <Eye className="w-4 h-4 mr-2" />
              {showMMPMode ? "Hide MMP" : "Show MMP"}
            </Button>
            <Button variant="outline" size="sm">
              <Download className="w-4 h-4" />
            </Button>
          </div>
        </CardTitle>
        <CardDescription>
          Structure-Activity Relationship analysis through molecular pair comparisons
        </CardDescription>
      </CardHeader>
      
      <CardContent>
        {!showMMPMode ? (
          <div className="text-center py-8 text-muted-foreground">
            <Network className="w-12 h-12 mx-auto mb-4 opacity-50" />
            <p>MMP visualization is disabled</p>
            <p className="text-sm">Enable MMP mode to see molecular pair analysis</p>
          </div>
        ) : molecules.length < 2 ? (
          <div className="text-center py-8 text-muted-foreground">
            <Network className="w-12 h-12 mx-auto mb-4 opacity-50" />
            <p>Need at least 2 molecules for MMP analysis</p>
            <p className="text-sm">Generate more molecules to enable pair comparison</p>
          </div>
        ) : (
          <Tabs defaultValue="pairs" className="w-full">
            <TabsList className="grid w-full grid-cols-3">
              <TabsTrigger value="pairs">Molecular Pairs</TabsTrigger>
              <TabsTrigger value="trends">SAR Trends</TabsTrigger>
              <TabsTrigger value="transformations">Transformations</TabsTrigger>
            </TabsList>
            
            <TabsContent value="pairs" className="space-y-4">
              {/* Controls */}
              <div className="flex flex-wrap gap-2 items-center justify-between">
                <div className="flex items-center gap-2">
                  <Select value={sortBy} onValueChange={setSortBy}>
                    <SelectTrigger className="w-40">
                      <SelectValue />
                    </SelectTrigger>
                    <SelectContent>
                      <SelectItem value="deltaScore">Score Change</SelectItem>
                      <SelectItem value="deltaLogP">LogP Change</SelectItem>
                      <SelectItem value="deltaMW">MW Change</SelectItem>
                      <SelectItem value="deltaTPSA">TPSA Change</SelectItem>
                      <SelectItem value="deltaDockingScore">Docking Change</SelectItem>
                    </SelectContent>
                  </Select>
                  
                  <Select value={transformationType} onValueChange={setTransformationType}>
                    <SelectTrigger className="w-40">
                      <SelectValue />
                    </SelectTrigger>
                    <SelectContent>
                      <SelectItem value="all">All Types</SelectItem>
                      <SelectItem value="bioisostere">Bioisosteric</SelectItem>
                      <SelectItem value="extension">Extension</SelectItem>
                      <SelectItem value="truncation">Truncation</SelectItem>
                      <SelectItem value="substitution">Substitution</SelectItem>
                    </SelectContent>
                  </Select>
                </div>
                
                <Badge variant="outline">
                  {sortedPairs.length} pairs found
                </Badge>
              </div>

              {/* Molecular Pairs */}
              <div className="space-y-4">
                {sortedPairs.map((pair) => (
                  <div key={pair.id} className="border rounded-lg p-4">
                    <div className="flex items-center justify-between mb-3">
                      <div className="flex items-center gap-2">
                        <Badge className="capitalize">{pair.transformation.type}</Badge>
                        <span className="text-sm text-muted-foreground">
                          {pair.transformation.description}
                        </span>
                      </div>
                      <div className="flex items-center gap-2">
                        <span className="text-sm text-muted-foreground">Confidence:</span>
                        <Badge variant="outline">
                          {(pair.confidence * 100).toFixed(0)}%
                        </Badge>
                      </div>
                    </div>
                    
                    {/* Molecule Comparison */}
                    <div className="grid grid-cols-1 md:grid-cols-3 gap-4 items-center">
                      {/* Molecule 1 */}
                      <div className="p-3 bg-gray-50 rounded-lg">
                        <div className="text-xs text-muted-foreground mb-1">Molecule A</div>
                        <div className="font-mono text-sm mb-2 truncate" title={pair.molecule1.smiles}>
                          {pair.molecule1.smiles.substring(0, 30)}...
                        </div>
                        <div className="grid grid-cols-2 gap-1 text-xs">
                          <div>MW: {pair.molecule1.properties.molecularWeight.toFixed(0)}</div>
                          <div>LogP: {pair.molecule1.properties.logP.toFixed(1)}</div>
                          <div>Score: {pair.molecule1.score.toFixed(2)}</div>
                          {pair.molecule1.dockingScore && (
                            <div>Dock: {pair.molecule1.dockingScore.toFixed(1)}</div>
                          )}
                        </div>
                      </div>
                      
                      {/* Transformation Arrow & Deltas */}
                      <div className="text-center">
                        <div className="flex items-center justify-center mb-2">
                          <ArrowRight className="w-6 h-6 text-primary" />
                        </div>
                        <div className="space-y-1 text-xs">
                          <div className={getDeltaColor(pair.propertyDeltas.deltaMW)}>
                            ΔMW: {formatDelta(pair.propertyDeltas.deltaMW, "deltaMW")}
                          </div>
                          <div className={getDeltaColor(pair.propertyDeltas.deltaLogP)}>
                            ΔLogP: {formatDelta(pair.propertyDeltas.deltaLogP, "deltaLogP")}
                          </div>
                          <div className={getDeltaColor(pair.propertyDeltas.deltaScore)}>
                            ΔScore: {formatDelta(pair.propertyDeltas.deltaScore, "deltaScore")}
                          </div>
                          {pair.propertyDeltas.deltaDockingScore && (
                            <div className={getDeltaColor(pair.propertyDeltas.deltaDockingScore)}>
                              ΔDock: {formatDelta(pair.propertyDeltas.deltaDockingScore, "deltaDockingScore")}
                            </div>
                          )}
                        </div>
                      </div>
                      
                      {/* Molecule 2 */}
                      <div className="p-3 bg-gray-50 rounded-lg">
                        <div className="text-xs text-muted-foreground mb-1">Molecule B</div>
                        <div className="font-mono text-sm mb-2 truncate" title={pair.molecule2.smiles}>
                          {pair.molecule2.smiles.substring(0, 30)}...
                        </div>
                        <div className="grid grid-cols-2 gap-1 text-xs">
                          <div>MW: {pair.molecule2.properties.molecularWeight.toFixed(0)}</div>
                          <div>LogP: {pair.molecule2.properties.logP.toFixed(1)}</div>
                          <div>Score: {pair.molecule2.score.toFixed(2)}</div>
                          {pair.molecule2.dockingScore && (
                            <div>Dock: {pair.molecule2.dockingScore.toFixed(1)}</div>
                          )}
                        </div>
                      </div>
                    </div>
                    
                    {/* SAR Insight */}
                    <div className="mt-3 p-2 bg-blue-50 rounded text-sm text-blue-800">
                      <span className="font-medium">SAR Insight:</span> {pair.sarInsight}
                    </div>
                  </div>
                ))}
              </div>
            </TabsContent>
            
            <TabsContent value="trends" className="space-y-4">
              <div className="text-center py-8 text-muted-foreground">
                <TrendingUp className="w-12 h-12 mx-auto mb-4 opacity-50" />
                <p>SAR trends analysis coming soon</p>
                <p className="text-sm">Statistical analysis of property-activity relationships</p>
              </div>
            </TabsContent>
            
            <TabsContent value="transformations" className="space-y-4">
              <div className="text-center py-8 text-muted-foreground">
                <Network className="w-12 h-12 mx-auto mb-4 opacity-50" />
                <p>Transformation analysis coming soon</p>
                <p className="text-sm">Detailed breakdown of structural transformations</p>
              </div>
            </TabsContent>
          </Tabs>
        )}
      </CardContent>
    </Card>
  );
}