import { useState, useEffect, useRef, useMemo } from "react";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Progress } from "@/components/ui/progress";
import { Badge } from "@/components/ui/badge";
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogDescription } from "@/components/ui/dialog";
import { Download, Maximize2 } from "lucide-react";
import { useToast } from "@/hooks/use-toast";

interface MolecularProperties {
  molecularWeight: number;
  logP: number;
  tpsa: number;
  hbd: number;
  hba: number;
}

interface GeneratedMolecule {
  smiles: string;
  properties: MolecularProperties;
  score: number;
}

interface EnhancedResultsTableProps {
  molecules: GeneratedMolecule[];
  isGenerating: boolean;
  numMolecules: number;
}

declare global {
  interface Window {
    RDKit: any;
  }
}

export default function EnhancedResultsTable({
  molecules,
  isGenerating,
  numMolecules,
}: EnhancedResultsTableProps) {
  const [progress, setProgress] = useState(0);
  const [selectedMolecule, setSelectedMolecule] = useState<GeneratedMolecule | null>(null);
  const [show3DDialog, setShow3DDialog] = useState(false);
  const [rdkitLoaded, setRdkitLoaded] = useState(false);
  const { toast } = useToast();
  const viewerRef = useRef<HTMLDivElement>(null);

  // Filter states
  const [filters, setFilters] = useState({
    smiles: "",
    mwMin: "",
    mwMax: "",
    logPMin: "",
    logPMax: "",
    tpsaMin: "",
    tpsaMax: "",
    hbdHba: "",
    scoreMin: "",
    scoreMax: "",
  });

  // Apply filters to molecules
  const filteredMolecules = useMemo(() => {
    return molecules.filter((molecule) => {
      // SMILES filter
      if (filters.smiles && !molecule.smiles.toLowerCase().includes(filters.smiles.toLowerCase())) {
        return false;
      }

      // MW filter
      if (filters.mwMin && molecule.properties.molecularWeight < parseFloat(filters.mwMin)) {
        return false;
      }
      if (filters.mwMax && molecule.properties.molecularWeight > parseFloat(filters.mwMax)) {
        return false;
      }

      // LogP filter
      if (filters.logPMin && molecule.properties.logP < parseFloat(filters.logPMin)) {
        return false;
      }
      if (filters.logPMax && molecule.properties.logP > parseFloat(filters.logPMax)) {
        return false;
      }

      // TPSA filter
      if (filters.tpsaMin && molecule.properties.tpsa < parseFloat(filters.tpsaMin)) {
        return false;
      }
      if (filters.tpsaMax && molecule.properties.tpsa > parseFloat(filters.tpsaMax)) {
        return false;
      }

      // HBD/HBA filter
      if (filters.hbdHba) {
        const hbdHbaString = `${molecule.properties.hbd} / ${molecule.properties.hba}`;
        if (!hbdHbaString.includes(filters.hbdHba)) {
          return false;
        }
      }

      // Score filter
      if (filters.scoreMin && molecule.score < parseFloat(filters.scoreMin)) {
        return false;
      }
      if (filters.scoreMax && molecule.score > parseFloat(filters.scoreMax)) {
        return false;
      }

      return true;
    });
  }, [molecules, filters]);

  // Load RDKit
  useEffect(() => {
    if (window.RDKit) {
      setRdkitLoaded(true);
      return;
    }

    const script = document.createElement('script');
    script.src = 'https://unpkg.com/@rdkit/rdkit/dist/RDKit_minimal.js';
    script.async = true;
    script.onload = () => {
      (window as any).initRDKitModule()
        .then((RDKit: any) => {
          window.RDKit = RDKit;
          setRdkitLoaded(true);
        })
        .catch((error: Error) => {
          console.error('Failed to load RDKit:', error);
        });
    };
    document.body.appendChild(script);
  }, []);

  useEffect(() => {
    if (isGenerating) {
      const interval = setInterval(() => {
        setProgress((prev) => {
          const targetProgress = (molecules.length / numMolecules) * 100;
          if (prev >= targetProgress) {
            return targetProgress;
          }
          return Math.min(prev + 5, targetProgress);
        });
      }, 200);
      
      return () => clearInterval(interval);
    } else {
      if (molecules.length === numMolecules) {
        setProgress(100);
      } else {
        setProgress(0);
      }
    }
  }, [isGenerating, molecules.length, numMolecules]);

  // Initialize 3Dmol viewer when dialog opens
  useEffect(() => {
    if (show3DDialog && selectedMolecule && viewerRef.current) {
      const $3Dmol = (window as any).$3Dmol;
      if (!$3Dmol) {
        // Load 3Dmol.js if not already loaded
        const script = document.createElement('script');
        script.src = 'https://3Dmol.csb.pitt.edu/build/3Dmol-min.js';
        script.async = true;
        script.onload = () => {
          initViewer();
        };
        document.body.appendChild(script);
      } else {
        initViewer();
      }
    }
  }, [show3DDialog, selectedMolecule]);

  const initViewer = () => {
    if (!viewerRef.current || !selectedMolecule) return;
    
    const $3Dmol = (window as any).$3Dmol;
    viewerRef.current.innerHTML = '';
    
    const viewer = $3Dmol.createViewer(viewerRef.current, {
      backgroundColor: 'white',
    });

    // Use RDKit to generate 3D coordinates
    if (window.RDKit && rdkitLoaded) {
      try {
        const mol = window.RDKit.get_mol(selectedMolecule.smiles);
        if (mol && mol.is_valid()) {
          // Add hydrogens and generate 3D conformer
          mol.add_hs();
          const success = mol.embed_molecule();
          
          if (success === 0) {
            // Optimize the 3D structure
            mol.optimize_molecule();
            
            // Get the molecule in SDF format
            const sdf = mol.get_molblock();
            mol.delete();
            
            viewer.addModel(sdf, "sdf");
            viewer.setStyle({}, { stick: { radius: 0.15 }, sphere: { scale: 0.25 } });
            viewer.zoomTo();
            viewer.render();
            return;
          }
          mol.delete();
        }
      } catch (error) {
        console.error('Failed to generate 3D structure:', error);
      }
    }
    
    // Fallback: try using SMILES directly (3Dmol.js will attempt to generate 3D)
    viewer.addModel(selectedMolecule.smiles, "smiles");
    viewer.setStyle({}, { stick: { radius: 0.15 }, sphere: { scale: 0.25 } });
    viewer.zoomTo();
    viewer.render();
  };

  const handleExport = (format: "csv" | "sdf" | "json") => {
    toast({
      title: "Export Started",
      description: `Exporting ${format.toUpperCase()} file with ${molecules.length} molecules...`,
    });
  };

  const getScoreColor = (score: number) => {
    if (score >= 0.85) return "bg-green-100 text-green-800 dark:bg-green-900 dark:text-green-200";
    if (score >= 0.8) return "bg-yellow-100 text-yellow-800 dark:bg-yellow-900 dark:text-yellow-200";
    return "bg-red-100 text-red-800 dark:bg-red-900 dark:text-red-200";
  };

  const render2DStructure = (smiles: string): string => {
    if (!rdkitLoaded || !window.RDKit) {
      return generatePlaceholderSVG();
    }

    try {
      const mol = window.RDKit.get_mol(smiles);
      if (!mol || !mol.is_valid()) {
        return generatePlaceholderSVG();
      }
      
      const svg = mol.get_svg(180, 140);
      mol.delete();
      return svg;
    } catch (error) {
      return generatePlaceholderSVG();
    }
  };

  const generatePlaceholderSVG = (): string => {
    return `
      <svg width="180" height="140" viewBox="0 0 180 140" xmlns="http://www.w3.org/2000/svg">
        <rect width="180" height="140" fill="#f0f0f0"/>
        <text x="90" y="70" text-anchor="middle" font-size="12" fill="#999">Loading...</text>
      </svg>
    `;
  };

  const handleStructureClick = (molecule: GeneratedMolecule) => {
    setSelectedMolecule(molecule);
    setShow3DDialog(true);
  };

  return (
    <div className="space-y-4">
      <div className="flex items-center justify-between">
        <CardTitle className="text-lg">
          {isGenerating 
            ? `Generating Molecules... (${molecules.length}/${numMolecules})` 
            : `Generated Molecules (${filteredMolecules.length}${filteredMolecules.length !== molecules.length ? ` of ${molecules.length}` : ''})`
          }
        </CardTitle>
        <div className="flex space-x-2">
          <Button 
            variant="outline" 
            size="sm"
            onClick={() => handleExport("csv")}
            disabled={molecules.length === 0}
            data-testid="button-export-csv"
          >
            <Download className="w-4 h-4 mr-1" />
            CSV
          </Button>
          <Button 
            variant="outline" 
            size="sm"
            onClick={() => handleExport("sdf")}
            disabled={molecules.length === 0}
            data-testid="button-export-sdf"
          >
            <Download className="w-4 h-4 mr-1" />
            SDF
          </Button>
        </div>
      </div>

      {isGenerating && (
        <Card>
          <CardContent className="pt-6">
            <div className="space-y-2">
              <div className="flex justify-between text-sm">
                <span>Generation Progress</span>
                <span>{progress.toFixed(0)}%</span>
              </div>
              <Progress value={progress} className="w-full" />
            </div>
          </CardContent>
        </Card>
      )}

      {molecules.length > 0 && (
        <div className="space-y-4">
          {/* Column Headers with Filters */}
          <Card>
            <CardContent className="p-4">
              <div className="grid grid-cols-[200px_2fr_1fr_1fr_1fr_1fr_1fr] gap-4 items-end">
                <div className="text-sm font-medium">Structure</div>
                <div className="space-y-2">
                  <div className="text-sm font-medium">SMILES</div>
                  <Input 
                    placeholder="Search..." 
                    className="h-8 text-xs" 
                    value={filters.smiles}
                    onChange={(e) => setFilters({...filters, smiles: e.target.value})}
                    data-testid="filter-smiles"
                  />
                </div>
                <div className="space-y-2">
                  <div className="text-sm font-medium">MW [g/mol]</div>
                  <div className="flex gap-2">
                    <Input 
                      placeholder="Min" 
                      className="h-8 text-xs" 
                      value={filters.mwMin}
                      onChange={(e) => setFilters({...filters, mwMin: e.target.value})}
                      data-testid="filter-mw-min"
                    />
                    <Input 
                      placeholder="Max" 
                      className="h-8 text-xs" 
                      value={filters.mwMax}
                      onChange={(e) => setFilters({...filters, mwMax: e.target.value})}
                      data-testid="filter-mw-max"
                    />
                  </div>
                </div>
                <div className="space-y-2">
                  <div className="text-sm font-medium">LogP</div>
                  <div className="flex gap-2">
                    <Input 
                      placeholder="Min" 
                      className="h-8 text-xs" 
                      value={filters.logPMin}
                      onChange={(e) => setFilters({...filters, logPMin: e.target.value})}
                      data-testid="filter-logp-min"
                    />
                    <Input 
                      placeholder="Max" 
                      className="h-8 text-xs" 
                      value={filters.logPMax}
                      onChange={(e) => setFilters({...filters, logPMax: e.target.value})}
                      data-testid="filter-logp-max"
                    />
                  </div>
                </div>
                <div className="space-y-2">
                  <div className="text-sm font-medium">TPSA [Ų]</div>
                  <div className="flex gap-2">
                    <Input 
                      placeholder="Min" 
                      className="h-8 text-xs" 
                      value={filters.tpsaMin}
                      onChange={(e) => setFilters({...filters, tpsaMin: e.target.value})}
                      data-testid="filter-tpsa-min"
                    />
                    <Input 
                      placeholder="Max" 
                      className="h-8 text-xs" 
                      value={filters.tpsaMax}
                      onChange={(e) => setFilters({...filters, tpsaMax: e.target.value})}
                      data-testid="filter-tpsa-max"
                    />
                  </div>
                </div>
                <div className="space-y-2">
                  <div className="text-sm font-medium">HBD / HBA</div>
                  <Input 
                    placeholder="Search..." 
                    className="h-8 text-xs" 
                    value={filters.hbdHba}
                    onChange={(e) => setFilters({...filters, hbdHba: e.target.value})}
                    data-testid="filter-hbd-hba"
                  />
                </div>
                <div className="space-y-2">
                  <div className="text-sm font-medium">Score</div>
                  <div className="flex gap-2">
                    <Input 
                      placeholder="Min" 
                      className="h-8 text-xs" 
                      value={filters.scoreMin}
                      onChange={(e) => setFilters({...filters, scoreMin: e.target.value})}
                      data-testid="filter-score-min"
                    />
                    <Input 
                      placeholder="Max" 
                      className="h-8 text-xs" 
                      value={filters.scoreMax}
                      onChange={(e) => setFilters({...filters, scoreMax: e.target.value})}
                      data-testid="filter-score-max"
                    />
                  </div>
                </div>
              </div>
            </CardContent>
          </Card>

          {/* Molecule Rows */}
          <div className="space-y-3 max-h-[600px] overflow-y-auto">
            {filteredMolecules.map((molecule, index) => (
              <Card key={index} className="hover:shadow-md transition-shadow">
                <CardContent className="p-4">
                  <div className="grid grid-cols-[200px_2fr_1fr_1fr_1fr_1fr_1fr] gap-4 items-center">
                    {/* 2D Structure */}
                    <button
                      onClick={() => handleStructureClick(molecule)}
                      className="w-[180px] h-[140px] bg-white dark:bg-slate-800 rounded border border-border hover:border-primary transition-colors flex items-center justify-center overflow-hidden cursor-pointer group relative"
                      data-testid={`button-structure-${index}`}
                    >
                      <div 
                        dangerouslySetInnerHTML={{ 
                          __html: render2DStructure(molecule.smiles) 
                        }}
                        className="w-full h-full scale-125"
                      />
                      <div className="absolute inset-0 bg-black/0 group-hover:bg-black/5 transition-colors flex items-center justify-center">
                        <Maximize2 className="w-5 h-5 text-primary opacity-0 group-hover:opacity-100 transition-opacity" />
                      </div>
                    </button>

                    {/* SMILES */}
                    <div className="px-2">
                      <code className="text-xs font-mono bg-muted px-2 py-1 rounded break-all">
                        {molecule.smiles}
                      </code>
                    </div>

                    {/* Molecular Weight */}
                    <div className="text-center">
                      <div className="text-lg font-light">{molecule.properties.molecularWeight.toFixed(2)}</div>
                    </div>

                    {/* LogP */}
                    <div className="text-center">
                      <div className="text-lg font-light">{molecule.properties.logP.toFixed(2)}</div>
                    </div>

                    {/* TPSA */}
                    <div className="text-center">
                      <div className="text-lg font-light">{molecule.properties.tpsa.toFixed(1)}</div>
                    </div>

                    {/* HBD / HBA */}
                    <div className="text-center">
                      <div className="text-lg font-light">{molecule.properties.hbd} / {molecule.properties.hba}</div>
                    </div>

                    {/* Score */}
                    <div className="text-center">
                      <Badge className={getScoreColor(molecule.score)}>
                        {molecule.score.toFixed(3)}
                      </Badge>
                    </div>
                  </div>
                </CardContent>
              </Card>
            ))}
          </div>
        </div>
      )}

      {/* 3D Pose Viewer Dialog */}
      <Dialog open={show3DDialog} onOpenChange={setShow3DDialog}>
        <DialogContent className="max-w-4xl">
          <DialogHeader>
            <DialogTitle>3D Molecular Structure</DialogTitle>
            <DialogDescription>
              {selectedMolecule && (
                <code className="text-xs font-mono bg-muted px-2 py-1 rounded">
                  {selectedMolecule.smiles}
                </code>
              )}
            </DialogDescription>
          </DialogHeader>
          <div className="space-y-4">
            <div 
              ref={viewerRef}
              className="w-full h-[500px] bg-white dark:bg-slate-800 rounded border border-border"
              data-testid="viewer-3d-structure"
            />
            {selectedMolecule && (
              <div className="grid grid-cols-5 gap-4 text-sm">
                <div>
                  <span className="text-muted-foreground">MW:</span>
                  <span className="ml-2 font-medium">{selectedMolecule.properties.molecularWeight.toFixed(2)}</span>
                </div>
                <div>
                  <span className="text-muted-foreground">LogP:</span>
                  <span className="ml-2 font-medium">{selectedMolecule.properties.logP.toFixed(2)}</span>
                </div>
                <div>
                  <span className="text-muted-foreground">TPSA:</span>
                  <span className="ml-2 font-medium">{selectedMolecule.properties.tpsa.toFixed(1)}</span>
                </div>
                <div>
                  <span className="text-muted-foreground">HBD:</span>
                  <span className="ml-2 font-medium">{selectedMolecule.properties.hbd}</span>
                </div>
                <div>
                  <span className="text-muted-foreground">HBA:</span>
                  <span className="ml-2 font-medium">{selectedMolecule.properties.hba}</span>
                </div>
              </div>
            )}
          </div>
        </DialogContent>
      </Dialog>
    </div>
  );
}
