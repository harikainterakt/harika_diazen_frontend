import { useEffect, useRef, useState } from "react";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { Eye, Download, RotateCcw, ZoomIn, ZoomOut, Maximize2 } from "lucide-react";

interface PoseViewerProps {
  smiles: string;
  dockingResults: Array<{
    target: string;
    targetId: number;
    pdbId: string;
    score: number;
    poseData?: string;
  }>;
  selectedTarget?: number;
  onTargetChange?: (targetId: number) => void;
}

export default function PoseViewer({ 
  smiles, 
  dockingResults, 
  selectedTarget, 
  onTargetChange 
}: PoseViewerProps) {
  const viewerRef = useRef<HTMLDivElement>(null);
  const [viewer, setViewer] = useState<any>(null);
  const [isLoading, setIsLoading] = useState(true);
  const [viewMode, setViewMode] = useState<"cartoon" | "surface" | "stick">("cartoon");
  const [showInteractions, setShowInteractions] = useState(true);

  // Initialize 3Dmol.js viewer
  useEffect(() => {
    if (viewerRef.current && window.$3Dmol) {
      const config = { 
        backgroundColor: 'white',
        antialias: true,
        id: 'pose-viewer'
      };
      
      const glviewer = window.$3Dmol.createViewer(viewerRef.current, config);
      setViewer(glviewer);
      setIsLoading(false);
      
      return () => {
        if (glviewer) {
          glviewer.clear();
        }
      };
    }
  }, []);

  // Load protein structure and docked pose
  useEffect(() => {
    if (!viewer || !selectedTarget) return;

    const currentResult = dockingResults.find(r => r.targetId === selectedTarget);
    if (!currentResult) return;

    setIsLoading(true);
    
    // Clear previous structures
    viewer.clear();
    
    // Load protein structure (mock PDB data for demonstration)
    const proteinPDB = generateMockProteinPDB(currentResult.pdbId);
    viewer.addModel(proteinPDB, "pdb");
    
    // Style protein
    viewer.setStyle({}, { [viewMode]: { color: 'spectrum' } });
    
    // Add ligand from pose data
    if (currentResult.poseData) {
      viewer.addModel(currentResult.poseData, "sdf");
      viewer.setStyle({ model: 1 }, { 
        stick: { 
          colorscheme: 'greenCarbon',
          radius: 0.2 
        } 
      });
    }
    
    // Add binding site surface
    viewer.addSurface(window.$3Dmol.SurfaceType.VDW, {
      opacity: 0.3,
      color: 'blue'
    }, { resi: [123, 124, 125, 126, 127] }); // Mock binding site residues
    
    // Add interaction lines if enabled
    if (showInteractions) {
      addInteractionLines(viewer, currentResult);
    }
    
    viewer.zoomTo();
    viewer.render();
    setIsLoading(false);
  }, [viewer, selectedTarget, viewMode, showInteractions, dockingResults]);

  const generateMockProteinPDB = (pdbId: string) => {
    // Generate a simplified mock PDB structure for the kinase binding site
    const atomLines = [];
    let atomId = 1;
    
    // Generate alpha helix structure around binding site
    for (let i = 0; i < 50; i++) {
      const x = 15 + Math.cos(i * 0.3) * 8;
      const y = 8 + Math.sin(i * 0.3) * 8;
      const z = 20 + i * 0.5;
      
      atomLines.push(
        `ATOM  ${atomId.toString().padStart(5)}  CA  ALA A ${(i + 120).toString().padStart(3)}    ${x.toFixed(3).padStart(8)}${y.toFixed(3).padStart(8)}${z.toFixed(3).padStart(8)}  1.00 20.00           C  `
      );
      atomId++;
    }
    
    // Add key binding site residues
    const bindingSiteResidues = [
      { name: 'ASP', num: 123, x: 12.5, y: 8.0, z: 22.0 },
      { name: 'LEU', num: 124, x: 16.2, y: 9.5, z: 21.5 },
      { name: 'PHE', num: 125, x: 14.8, y: 6.8, z: 23.2 },
      { name: 'GLU', num: 126, x: 13.1, y: 10.2, z: 20.8 },
      { name: 'TYR', num: 127, x: 17.5, y: 7.3, z: 22.8 }
    ];
    
    bindingSiteResidues.forEach(res => {
      atomLines.push(
        `ATOM  ${atomId.toString().padStart(5)}  CA  ${res.name} A ${res.num.toString().padStart(3)}    ${res.x.toFixed(3).padStart(8)}${res.y.toFixed(3).padStart(8)}${res.z.toFixed(3).padStart(8)}  1.00 20.00           C  `
      );
      atomId++;
    });
    
    return `HEADER    KINASE STRUCTURE ${pdbId}\n` + atomLines.join('\n') + '\nEND\n';
  };

  const addInteractionLines = (viewer: any, result: any) => {
    // Add dashed lines to show key interactions
    const ligandCenter = { x: 15.0, y: 8.5, z: 22.0 };
    const interactions = [
      { residue: 'ASP123', pos: { x: 12.5, y: 8.0, z: 22.0 }, type: 'H-bond' },
      { residue: 'LEU124', pos: { x: 16.2, y: 9.5, z: 21.5 }, type: 'hydrophobic' },
      { residue: 'PHE125', pos: { x: 14.8, y: 6.8, z: 23.2 }, type: 'pi-stacking' }
    ];
    
    interactions.forEach(interaction => {
      viewer.addLine({
        start: ligandCenter,
        end: interaction.pos,
        color: interaction.type === 'H-bond' ? 'red' : 
               interaction.type === 'hydrophobic' ? 'orange' : 'purple',
        linewidth: 2,
        dashed: true
      });
    });
  };

  const handleResetView = () => {
    if (viewer) {
      viewer.zoomTo();
      viewer.render();
    }
  };

  const handleDownloadPose = () => {
    const currentResult = dockingResults.find(r => r.targetId === selectedTarget);
    if (currentResult?.poseData) {
      const blob = new Blob([currentResult.poseData], { type: 'chemical/x-mdl-sdfile' });
      const url = URL.createObjectURL(blob);
      const a = document.createElement('a');
      a.href = url;
      a.download = `${currentResult.target}_${currentResult.pdbId}_pose.sdf`;
      a.click();
      URL.revokeObjectURL(url);
    }
  };

  const handleToggleFullscreen = () => {
    if (viewerRef.current) {
      if (document.fullscreenElement) {
        document.exitFullscreen();
      } else {
        viewerRef.current.requestFullscreen();
      }
    }
  };

  const currentResult = dockingResults.find(r => r.targetId === selectedTarget);

  return (
    <Card className="w-full">
      <CardHeader>
        <CardTitle className="flex items-center gap-2">
          <Eye className="w-5 h-5" />
          3D Pose Viewer
        </CardTitle>
        <CardDescription>
          Interactive 3D visualization of molecular docking poses
        </CardDescription>
      </CardHeader>
      
      <CardContent className="space-y-4">
        {dockingResults.length === 0 ? (
          <div className="text-center py-8 text-muted-foreground">
            <Eye className="w-12 h-12 mx-auto mb-4 opacity-50" />
            <p>No docking results to display</p>
            <p className="text-sm">Enable docking and generate molecules to see 3D poses</p>
          </div>
        ) : (
          <>
            {/* Controls */}
            <div className="flex flex-wrap gap-2 items-center justify-between">
              <div className="flex items-center gap-2">
                <Select 
                  value={selectedTarget?.toString()} 
                  onValueChange={(value) => onTargetChange?.(parseInt(value))}
                >
                  <SelectTrigger className="w-48">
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

                <Select value={viewMode} onValueChange={setViewMode}>
                  <SelectTrigger className="w-32">
                    <SelectValue />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="cartoon">Cartoon</SelectItem>
                    <SelectItem value="surface">Surface</SelectItem>
                    <SelectItem value="stick">Stick</SelectItem>
                  </SelectContent>
                </Select>
              </div>
              
              <div className="flex items-center gap-2">
                <Button
                  variant="outline"
                  size="sm"
                  onClick={() => setShowInteractions(!showInteractions)}
                  className={showInteractions ? "bg-primary text-primary-foreground" : ""}
                >
                  Interactions
                </Button>
                <Button variant="outline" size="sm" onClick={handleResetView}>
                  <RotateCcw className="w-4 h-4" />
                </Button>
                <Button variant="outline" size="sm" onClick={handleDownloadPose}>
                  <Download className="w-4 h-4" />
                </Button>
                <Button variant="outline" size="sm" onClick={handleToggleFullscreen}>
                  <Maximize2 className="w-4 h-4" />
                </Button>
              </div>
            </div>

            {/* 3D Viewer */}
            <div className="relative">
              <div
                ref={viewerRef}
                className="w-full h-96 border rounded-lg bg-gray-50"
                style={{ minHeight: '400px' }}
              />
              
              {isLoading && (
                <div className="absolute inset-0 flex items-center justify-center bg-white bg-opacity-75">
                  <div className="text-center">
                    <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-primary mx-auto mb-2"></div>
                    <p className="text-sm text-muted-foreground">Loading 3D structure...</p>
                  </div>
                </div>
              )}
            </div>

            {/* Binding Information */}
            {currentResult && (
              <div className="grid grid-cols-2 gap-4 p-4 bg-muted rounded-lg">
                <div>
                  <h4 className="font-semibold mb-2">Binding Details</h4>
                  <div className="space-y-1 text-sm">
                    <div className="flex justify-between">
                      <span>Target:</span>
                      <span className="font-medium">{currentResult.target}</span>
                    </div>
                    <div className="flex justify-between">
                      <span>PDB ID:</span>
                      <span className="font-medium">{currentResult.pdbId}</span>
                    </div>
                    <div className="flex justify-between">
                      <span>Score:</span>
                      <Badge className={currentResult.score < -7 ? "bg-green-500" : "bg-orange-500"}>
                        {currentResult.score.toFixed(1)} kcal/mol
                      </Badge>
                    </div>
                  </div>
                </div>
                
                <div>
                  <h4 className="font-semibold mb-2">Visualization</h4>
                  <div className="space-y-2 text-sm">
                    <div className="flex items-center gap-2">
                      <div className="w-3 h-3 bg-blue-500 rounded-full"></div>
                      <span>Protein ({viewMode})</span>
                    </div>
                    <div className="flex items-center gap-2">
                      <div className="w-3 h-3 bg-green-500 rounded-full"></div>
                      <span>Ligand (stick)</span>
                    </div>
                    <div className="flex items-center gap-2">
                      <div className="w-3 h-3 bg-blue-200 rounded-full"></div>
                      <span>Binding surface</span>
                    </div>
                    {showInteractions && (
                      <div className="flex items-center gap-2">
                        <div className="w-3 h-1 bg-red-500"></div>
                        <span>Interactions</span>
                      </div>
                    )}
                  </div>
                </div>
              </div>
            )}
          </>
        )}
      </CardContent>
    </Card>
  );
}

// Add 3Dmol.js types to window
declare global {
  interface Window {
    $3Dmol: any;
  }
}