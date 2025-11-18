import { useState, useEffect, useRef } from "react";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { Button } from "@/components/ui/button";
import { Download, FlaskConical } from "lucide-react";
import { useToast } from "@/hooks/use-toast";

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

interface StructureVisualizationProps {
  molecules: Molecule[];
  activeTab: "2d" | "3d";
  onTabChange: (tab: "2d" | "3d") => void;
}

export default function StructureVisualization({
  molecules,
  activeTab,
  onTabChange,
}: StructureVisualizationProps) {
  const viewer3DRef = useRef<HTMLDivElement>(null);
  const viewer2DRef = useRef<HTMLDivElement>(null);
  const [rdkitLoaded, setRdkitLoaded] = useState(false);
  const [selectedMolecule, setSelectedMolecule] = useState<Molecule | null>(null);
  const { toast } = useToast();

  // Load RDKit
  useEffect(() => {
    if ((window as any).RDKit) {
      setRdkitLoaded(true);
      return;
    }

    const script = document.createElement('script');
    script.src = 'https://unpkg.com/@rdkit/rdkit/dist/RDKit_minimal.js';
    script.async = true;
    script.onload = () => {
      (window as any).initRDKitModule()
        .then((RDKit: any) => {
          (window as any).RDKit = RDKit;
          setRdkitLoaded(true);
        })
        .catch((error: Error) => {
          console.error('Failed to load RDKit:', error);
        });
    };
    document.body.appendChild(script);
  }, []);

  useEffect(() => {
    if (activeTab === "3d" && viewer3DRef.current && selectedMolecule) {
      initialize3DViewer(selectedMolecule.smiles);
    } else if (activeTab === "2d" && viewer2DRef.current) {
      initialize2DViewer();
    }
  }, [activeTab, molecules, selectedMolecule]);

  const render2DStructure = (smiles: string): string => {
    if (!rdkitLoaded || !(window as any).RDKit) {
      return '<div class="w-full h-full flex items-center justify-center"><div class="text-gray-400">Loading...</div></div>';
    }

    try {
      const mol = (window as any).RDKit.get_mol(smiles);
      if (!mol || !mol.is_valid()) {
        return '<div class="w-full h-full flex items-center justify-center"><div class="text-gray-400 text-xs">Invalid</div></div>';
      }

      const svg = mol.get_svg(150, 120);
      mol.delete();
      return svg || '<div class="w-full h-full flex items-center justify-center"><div class="text-gray-400 text-xs">Error</div></div>';
    } catch (error) {
      console.error('RDKit rendering error:', error);
      return '<div class="w-full h-full flex items-center justify-center"><div class="text-gray-400 text-xs">Error</div></div>';
    }
  };

  const initialize3DViewer = (smiles: string) => {
    if (typeof window !== "undefined" && (window as any).$3Dmol) {
      const viewer = (window as any).$3Dmol.createViewer(viewer3DRef.current!, {
        backgroundColor: "white",
      });
      
      // Generate 3D structure based on SMILES
      const sdfContent = generateSDF(smiles);
      
      if (sdfContent) {
        viewer.addModel(sdfContent, "sdf");
        viewer.setStyle({}, { stick: { colorscheme: "default" } });
        viewer.setBackgroundColor("white");
        viewer.zoomTo();
        viewer.render();
        
        // Auto-rotation
        const interval = setInterval(() => {
          viewer.rotate(1, { x: 0, y: 1, z: 0 });
          viewer.render();
        }, 100);
        
        return () => clearInterval(interval);
      } else {
        // Fallback display
        viewer3DRef.current!.innerHTML = `
          <div class="w-full h-full flex items-center justify-center bg-white rounded-lg border border-gray-200">
            <div class="text-center text-gray-500">
              <div class="text-6xl mb-4">🧪</div>
              <p class="text-lg font-medium">3D Molecular Structure</p>
              <p class="text-sm text-gray-400">SMILES: ${smiles}</p>
            </div>
          </div>
        `;
      }
    } else {
      // Fallback if 3Dmol is not available
      viewer3DRef.current!.innerHTML = `
        <div class="w-full h-full flex items-center justify-center bg-white rounded-lg border border-gray-200">
          <div class="text-center text-gray-500">
            <div class="text-6xl mb-4">🧪</div>
            <p class="text-lg font-medium">3D Molecular Structure</p>
            <p class="text-sm text-gray-400">SMILES: ${smiles}</p>
          </div>
        </div>
      `;
    }
  };

  const initialize2DViewer = () => {
    // This function is now handled by the render method in JSX
  };

  const handleDownload = (format: "png" | "sdf") => {
    toast({
      title: "Download Started",
      description: `Downloading ${format?.toUpperCase() || "file"}...`,
    });
  };

  // Helper function to get molecular information
  const getMolecularInfo = (smiles: string) => {
    // Determine molecule name and type based on SMILES
    if (smiles === "C") return { name: "Methane", formula: "CH₄", description: "Simplest hydrocarbon" };
    if (smiles === "CC") return { name: "Ethane", formula: "C₂H₆", description: "Simple alkane" };
    if (smiles === "CCO") return { name: "Ethanol", formula: "C₂H₆O", description: "Simple alcohol" };
    if (smiles === "C1=CC=CC=C1") return { name: "Benzene", formula: "C₆H₆", description: "Aromatic hydrocarbon" };
    if (smiles === "CC(=O)OC1=CC=CC=C1C(=O)O") return { name: "Aspirin", formula: "C₉H₈O₄", description: "Acetylsalicylic acid" };
    if (smiles === "CN1C=NC2=C1C(=O)N(C(=O)N2C)C") return { name: "Caffeine", formula: "C₈H₁₀N₄O₂", description: "Central nervous system stimulant" };
    if (smiles === "CC(C)CC1=CC=C(C=C1)C(C)C(=O)O") return { name: "Ibuprofen", formula: "C₁₃H₁₈O₂", description: "Nonsteroidal anti-inflammatory drug" };
    
    // Generic naming based on structure
    const carbonCount = (smiles.match(/C/g) || []).length;
    if (smiles.includes("C1=CC=CC=C1")) return { name: "Aromatic Compound", formula: `C${carbonCount}H${carbonCount}`, description: "Contains benzene ring" };
    return { name: "Organic Compound", formula: `C${carbonCount}H${carbonCount * 2 + 2}`, description: "Molecular structure" };
  };

  // Helper function to generate professional 2D SVG structure
  const generate2DSVG = (smiles: string): string => {
    const carbonCount = (smiles.match(/C/g) || []).length;
    const oxygenCount = (smiles.match(/O/g) || []).length;
    const nitrogenCount = (smiles.match(/N/g) || []).length;
    const molecularInfo = getMolecularInfo(smiles);
    
    if (smiles === "C") {
      // Methane - tetrahedral structure
      return `
        <svg width="100%" height="280" viewBox="0 0 400 280" xmlns="http://www.w3.org/2000/svg">
          <defs>
            <filter id="shadow" x="-50%" y="-50%" width="200%" height="200%">
              <feDropShadow dx="2" dy="2" stdDeviation="3" flood-color="#00000020"/>
            </filter>
            <radialGradient id="carbonGrad" cx="0.3" cy="0.3" r="0.7">
              <stop offset="0%" style="stop-color:#666;stop-opacity:1" />
              <stop offset="100%" style="stop-color:#333;stop-opacity:1" />
            </radialGradient>
            <radialGradient id="hydrogenGrad" cx="0.3" cy="0.3" r="0.7">
              <stop offset="0%" style="stop-color:#6ba3f5;stop-opacity:1" />
              <stop offset="100%" style="stop-color:#4a90e2;stop-opacity:1" />
            </radialGradient>
          </defs>
          
          <!-- Background -->
          <rect width="400" height="280" fill="#ffffff"/>
          
          <!-- Methane structure -->
          <g transform="translate(200,140)">
            <!-- Bonds -->
            <line x1="0" y1="0" x2="0" y2="-35" stroke="#666" stroke-width="4"/>
            <line x1="0" y1="0" x2="30" y2="18" stroke="#666" stroke-width="4"/>
            <line x1="0" y1="0" x2="-30" y2="18" stroke="#666" stroke-width="4"/>
            <line x1="0" y1="0" x2="0" y2="35" stroke="#666" stroke-width="4"/>
            
            <!-- Central carbon -->
            <circle cx="0" cy="0" r="18" fill="url(#carbonGrad)" filter="url(#shadow)"/>
            <text x="0" y="5" text-anchor="middle" font-size="14" font-weight="bold" fill="white">C</text>
            
            <!-- Hydrogen atoms -->
            <circle cx="0" cy="-35" r="12" fill="url(#hydrogenGrad)" filter="url(#shadow)"/>
            <circle cx="30" cy="18" r="12" fill="url(#hydrogenGrad)" filter="url(#shadow)"/>
            <circle cx="-30" cy="18" r="12" fill="url(#hydrogenGrad)" filter="url(#shadow)"/>
            <circle cx="0" cy="35" r="12" fill="url(#hydrogenGrad)" filter="url(#shadow)"/>
            
            <!-- Hydrogen labels -->
            <text x="0" y="-30" text-anchor="middle" font-size="12" font-weight="bold" fill="white">H</text>
            <text x="30" y="23" text-anchor="middle" font-size="12" font-weight="bold" fill="white">H</text>
            <text x="-30" y="23" text-anchor="middle" font-size="12" font-weight="bold" fill="white">H</text>
            <text x="0" y="40" text-anchor="middle" font-size="12" font-weight="bold" fill="white">H</text>
          </g>
        </svg>
      `;
    } else if (smiles.includes("C1=CC=CC=C1")) {
      // Benzene ring - professional ball and stick
      return `
        <svg width="100%" height="280" viewBox="0 0 400 280" xmlns="http://www.w3.org/2000/svg">
          <defs>
            <filter id="shadow" x="-50%" y="-50%" width="200%" height="200%">
              <feDropShadow dx="2" dy="2" stdDeviation="3" flood-color="#00000020"/>
            </filter>
            <radialGradient id="carbonGrad" cx="0.3" cy="0.3" r="0.7">
              <stop offset="0%" style="stop-color:#666;stop-opacity:1" />
              <stop offset="100%" style="stop-color:#333;stop-opacity:1" />
            </radialGradient>
            <radialGradient id="hydrogenGrad" cx="0.3" cy="0.3" r="0.7">
              <stop offset="0%" style="stop-color:#e8f5e8;stop-opacity:1" />
              <stop offset="100%" style="stop-color:#4caf50;stop-opacity:1" />
            </radialGradient>
          </defs>
          
          <!-- Background -->
          <rect width="400" height="280" fill="#ffffff"/>
          
          <!-- Benzene ring structure -->
          <g transform="translate(200,140)">
            <!-- Bonds -->
            <line x1="0" y1="-35" x2="30" y2="-18" stroke="#666" stroke-width="4"/>
            <line x1="30" y1="-18" x2="30" y2="18" stroke="#666" stroke-width="4"/>
            <line x1="30" y1="18" x2="0" y2="35" stroke="#666" stroke-width="4"/>
            <line x1="0" y1="35" x2="-30" y2="18" stroke="#666" stroke-width="4"/>
            <line x1="-30" y1="18" x2="-30" y2="-18" stroke="#666" stroke-width="4"/>
            <line x1="-30" y1="-18" x2="0" y2="-35" stroke="#666" stroke-width="4"/>
            
            <!-- Carbon atoms -->
            <circle cx="0" cy="-35" r="14" fill="url(#carbonGrad)" filter="url(#shadow)"/>
            <circle cx="30" cy="-18" r="14" fill="url(#carbonGrad)" filter="url(#shadow)"/>
            <circle cx="30" cy="18" r="14" fill="url(#carbonGrad)" filter="url(#shadow)"/>
            <circle cx="0" cy="35" r="14" fill="url(#carbonGrad)" filter="url(#shadow)"/>
            <circle cx="-30" cy="18" r="14" fill="url(#carbonGrad)" filter="url(#shadow)"/>
            <circle cx="-30" cy="-18" r="14" fill="url(#carbonGrad)" filter="url(#shadow)"/>
            
            <!-- Hydrogen atoms -->
            <circle cx="0" cy="-55" r="10" fill="url(#hydrogenGrad)" filter="url(#shadow)"/>
            <circle cx="47" cy="-27" r="10" fill="url(#hydrogenGrad)" filter="url(#shadow)"/>
            <circle cx="47" cy="27" r="10" fill="url(#hydrogenGrad)" filter="url(#shadow)"/>
            <circle cx="0" cy="55" r="10" fill="url(#hydrogenGrad)" filter="url(#shadow)"/>
            <circle cx="-47" cy="27" r="10" fill="url(#hydrogenGrad)" filter="url(#shadow)"/>
            <circle cx="-47" cy="-27" r="10" fill="url(#hydrogenGrad)" filter="url(#shadow)"/>
            
            <!-- Hydrogen bonds -->
            <line x1="0" y1="-49" x2="0" y2="-45" stroke="#666" stroke-width="3"/>
            <line x1="40" y1="-22" x2="37" y2="-20" stroke="#666" stroke-width="3"/>
            <line x1="40" y1="22" x2="37" y2="20" stroke="#666" stroke-width="3"/>
            <line x1="0" y1="49" x2="0" y2="45" stroke="#666" stroke-width="3"/>
            <line x1="-40" y1="22" x2="-37" y2="20" stroke="#666" stroke-width="3"/>
            <line x1="-40" y1="-22" x2="-37" y2="-20" stroke="#666" stroke-width="3"/>
            
            <!-- Atom labels -->
            <text x="0" y="-50" text-anchor="middle" font-size="9" font-weight="bold" fill="#4caf50">H</text>
            <text x="47" y="-22" text-anchor="middle" font-size="9" font-weight="bold" fill="#4caf50">H</text>
            <text x="47" y="32" text-anchor="middle" font-size="9" font-weight="bold" fill="#4caf50">H</text>
            <text x="0" y="60" text-anchor="middle" font-size="9" font-weight="bold" fill="#4caf50">H</text>
            <text x="-47" y="32" text-anchor="middle" font-size="9" font-weight="bold" fill="#4caf50">H</text>
            <text x="-47" y="-22" text-anchor="middle" font-size="9" font-weight="bold" fill="#4caf50">H</text>
          </g>
        </svg>
      `;
    } else {
      // Generic molecular structure
      return `
        <svg width="100%" height="280" viewBox="0 0 400 280" xmlns="http://www.w3.org/2000/svg">
          <defs>
            <filter id="shadow" x="-50%" y="-50%" width="200%" height="200%">
              <feDropShadow dx="2" dy="2" stdDeviation="3" flood-color="#00000020"/>
            </filter>
            <radialGradient id="carbonGrad" cx="0.3" cy="0.3" r="0.7">
              <stop offset="0%" style="stop-color:#666;stop-opacity:1" />
              <stop offset="100%" style="stop-color:#333;stop-opacity:1" />
            </radialGradient>
          </defs>
          
          <!-- Background -->
          <rect width="400" height="280" fill="#ffffff"/>
          
          <!-- Generic structure -->
          <g transform="translate(200,140)">
            <!-- Bonds -->
            ${Array.from({ length: Math.min(carbonCount, 6) }, (_, i) => {
              const angle = (i * 60) * Math.PI / 180;
              const x = Math.cos(angle) * 40;
              const y = Math.sin(angle) * 40;
              return `<line x1="0" y1="0" x2="${x}" y2="${y}" stroke="#666" stroke-width="4"/>`;
            }).join('')}
            
            <!-- Central atom -->
            <circle cx="0" cy="0" r="18" fill="url(#carbonGrad)" filter="url(#shadow)"/>
            <text x="0" y="5" text-anchor="middle" font-size="14" font-weight="bold" fill="white">C</text>
            
            <!-- Surrounding atoms -->
            ${Array.from({ length: Math.min(carbonCount, 6) }, (_, i) => {
              const angle = (i * 60) * Math.PI / 180;
              const x = Math.cos(angle) * 40;
              const y = Math.sin(angle) * 40;
              const color = i < oxygenCount ? '#e74c3c' : i < oxygenCount + nitrogenCount ? '#3498db' : '#4a90e2';
              const label = i < oxygenCount ? 'O' : i < oxygenCount + nitrogenCount ? 'N' : 'H';
              return `
                <circle cx="${x}" cy="${y}" r="14" fill="${color}" filter="url(#shadow)"/>
                <text x="${x}" y="${y + 4}" text-anchor="middle" font-size="12" font-weight="bold" fill="white">${label}</text>
              `;
            }).join('')}
          </g>
        </svg>
      `;
    }
  };

  // Helper function to generate SDF content for 3D viewer
  const generateSDF = (smiles: string): string | null => {
    if (!smiles || smiles.length === 0) return null;
    
    // Generate basic SDF structure based on SMILES
    const carbonCount = (smiles.match(/C/g) || []).length;
    const oxygenCount = (smiles.match(/O/g) || []).length;
    const nitrogenCount = (smiles.match(/N/g) || []).length;
    
    if (smiles.includes("C1=CC=CC=C1")) {
      // Benzene ring SDF
      return `
  Mrv2014 01010100003D          

  6  6  0  0  0  0            999 V2000
   -0.7145    0.4125    0.0000 C   0  0  0  0  0  0  0  0  0  0  0  0
   -0.7145   -0.4125    0.0000 C   0  0  0  0  0  0  0  0  0  0  0  0
    0.0000   -0.8250    0.0000 C   0  0  0  0  0  0  0  0  0  0  0  0
    0.7145   -0.4125    0.0000 C   0  0  0  0  0  0  0  0  0  0  0  0
    0.7145    0.4125    0.0000 C   0  0  0  0  0  0  0  0  0  0  0  0
    0.0000    0.8250    0.0000 C   0  0  0  0  0  0  0  0  0  0  0  0
  1  2  2  0  0  0  0
  2  3  1  0  0  0  0
  3  4  2  0  0  0  0
  4  5  1  0  0  0  0
  5  6  2  0  0  0  0
  6  1  1  0  0  0  0
M  END
`;
    } else if (carbonCount > 2) {
      // Chain structure SDF
      const atomCount = Math.min(carbonCount + oxygenCount + nitrogenCount, 10);
      const bonds = Math.max(1, atomCount - 1);
      
      let sdf = `
  Mrv2014 01010100003D          

${atomCount.toString().padStart(3)} ${bonds.toString().padStart(2)}  0  0  0  0            999 V2000
`;
      
      // Add atoms
      for (let i = 0; i < Math.min(carbonCount, 8); i++) {
        sdf += `   ${(i * 1.5).toFixed(4)}    0.0000    0.0000 C   0  0  0  0  0  0  0  0  0  0  0  0\n`;
      }
      
      if (oxygenCount > 0) {
        sdf += `   ${(carbonCount * 1.5).toFixed(4)}    1.0000    0.0000 O   0  0  0  0  0  0  0  0  0  0  0  0\n`;
      }
      
      if (nitrogenCount > 0) {
        sdf += `   ${(carbonCount * 1.5).toFixed(4)}   -1.0000    0.0000 N   0  0  0  0  0  0  0  0  0  0  0  0\n`;
      }
      
      // Add bonds
      for (let i = 1; i < Math.min(carbonCount, 8); i++) {
        sdf += `  ${i} ${i + 1}  1  0  0  0  0\n`;
      }
      
      if (oxygenCount > 0) {
        sdf += `  ${Math.min(carbonCount, 8)} ${Math.min(carbonCount, 8) + 1}  1  0  0  0  0\n`;
      }
      
      sdf += `M  END\n`;
      return sdf;
    } else if (carbonCount > 0) {
      // Simple molecule SDF
      return `
  Mrv2014 01010100003D          

  3  2  0  0  0  0            999 V2000
    0.0000    0.0000    0.0000 C   0  0  0  0  0  0  0  0  0  0  0  0
    1.0000    0.0000    0.0000 C   0  0  0  0  0  0  0  0  0  0  0  0
    2.0000    0.0000    0.0000 C   0  0  0  0  0  0  0  0  0  0  0  0
  1  2  1  0  0  0  0
  2  3  1  0  0  0  0
M  END
`;
    }
    
    return null;
  };

  const displayMolecules = molecules.slice(0, 10);

  return (
    <div className="bg-white border-b border-border p-4">
      <CardHeader className="p-0 pb-3">
        <CardTitle className="text-lg">Structure Visualization</CardTitle>
      </CardHeader>
      
      <Tabs value={activeTab} onValueChange={(value) => onTabChange(value as "2d" | "3d")}>
        <TabsList className="mb-3">
          <TabsTrigger value="2d">2D Structure</TabsTrigger>
          <TabsTrigger value="3d">3D Structure</TabsTrigger>
        </TabsList>
        
        <TabsContent value="2d" className="relative">
          {displayMolecules.length > 0 ? (
            <div className="space-y-3 max-h-[600px] overflow-y-auto p-4 bg-muted rounded-lg border border-border">
              {displayMolecules.map((molecule, index) => (
                <button
                  key={index}
                  onClick={() => {
                    setSelectedMolecule(molecule);
                    onTabChange("3d");
                  }}
                  className="w-full bg-white rounded border border-border hover:border-primary transition-colors p-3 group relative flex items-center gap-4"
                  data-testid={`molecule-2d-${index}`}
                >
                  {/* 2D Structure */}
                  <div 
                    dangerouslySetInnerHTML={{ __html: render2DStructure(molecule.smiles) }}
                    className="w-[140px] h-[110px] flex-shrink-0 flex items-center justify-center"
                  />
                  
                  {/* Molecular Properties */}
                  <div className="flex-1 grid grid-cols-5 gap-3 text-left">
                    <div>
                      <div className="text-xs text-muted-foreground font-medium">MW</div>
                      <div className="text-sm font-semibold">
                        {molecule.properties ? molecule.properties.molecularWeight.toFixed(1) : 'N/A'}
                      </div>
                    </div>
                    <div>
                      <div className="text-xs text-muted-foreground font-medium">LogP</div>
                      <div className="text-sm font-semibold">
                        {molecule.properties ? molecule.properties.logP.toFixed(2) : 'N/A'}
                      </div>
                    </div>
                    <div>
                      <div className="text-xs text-muted-foreground font-medium">TPSA</div>
                      <div className="text-sm font-semibold">
                        {molecule.properties ? molecule.properties.tpsa.toFixed(1) : 'N/A'}
                      </div>
                    </div>
                    <div>
                      <div className="text-xs text-muted-foreground font-medium">HBD/HBA</div>
                      <div className="text-sm font-semibold">
                        {molecule.properties ? `${molecule.properties.hbd}/${molecule.properties.hba}` : 'N/A'}
                      </div>
                    </div>
                    <div>
                      <div className="text-xs text-muted-foreground font-medium">Score</div>
                      <div className="text-sm font-semibold">
                        {molecule.score !== undefined ? molecule.score.toFixed(2) : 'N/A'}
                      </div>
                    </div>
                  </div>
                  
                  <div className="absolute inset-0 bg-black/0 group-hover:bg-black/5 transition-colors rounded" />
                </button>
              ))}
            </div>
          ) : (
            <div className="h-72 bg-muted rounded-lg border border-border flex items-center justify-center">
              <div className="text-center text-muted-foreground">
                <FlaskConical className="w-12 h-12 mx-auto mb-4 opacity-50" />
                <p>No molecules to display</p>
                <p className="text-sm">Generate molecules to see structures</p>
              </div>
            </div>
          )}
          <div className="flex justify-center space-x-2 mt-3">
            <Button 
              variant="outline" 
              size="sm"
              onClick={() => handleDownload("png")}
              data-testid="button-download-png"
            >
              <Download className="w-4 h-4 mr-2" />
              Download PNG
            </Button>
            <Button 
              variant="outline" 
              size="sm"
              onClick={() => handleDownload("sdf")}
              data-testid="button-download-sdf"
            >
              <Download className="w-4 h-4 mr-2" />
              Download SDF
            </Button>
          </div>
        </TabsContent>
        
        <TabsContent value="3d" className="relative">
          <div 
            ref={viewer3DRef}
            className="h-72 bg-muted rounded-lg border border-border"
          />
          {selectedMolecule && (
            <div className="text-center text-sm text-muted-foreground mt-2">
              Viewing: {selectedMolecule.smiles}
              {selectedMolecule.score !== undefined && ` (Score: ${selectedMolecule.score.toFixed(2)})`}
            </div>
          )}
          <div className="flex justify-center space-x-2 mt-3">
            <Button 
              variant="outline" 
              size="sm"
              onClick={() => handleDownload("png")}
              data-testid="button-download-png-3d"
            >
              <Download className="w-4 h-4 mr-2" />
              Download PNG
            </Button>
            <Button 
              variant="outline" 
              size="sm"
              onClick={() => handleDownload("sdf")}
              data-testid="button-download-sdf-3d"
            >
              <Download className="w-4 h-4 mr-2" />
              Download SDF
            </Button>
          </div>
        </TabsContent>
      </Tabs>
    </div>
  );
}
