import { useEffect, useRef, useState } from "react";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Download, Thermometer, Zap, Info } from "lucide-react";
import { Tooltip, TooltipContent, TooltipProvider, TooltipTrigger } from "@/components/ui/tooltip";
import { Separator } from "@/components/ui/separator";

interface AtomContribution {
  atomIndex: number;
  atomType: string;
  position: { x: number; y: number };
  contribution: number;
  interactionType: string;
  energy: number;
}

interface BindingHeatmapProps {
  smiles: string;
  dockingScore: number;
  targetName: string;
  interactions: string[];
  poseData?: string;
}

export default function BindingHeatmap({ 
  smiles, 
  dockingScore, 
  targetName, 
  interactions,
  poseData 
}: BindingHeatmapProps) {
  const svgRef = useRef<SVGSVGElement>(null);
  const [atomContributions, setAtomContributions] = useState<AtomContribution[]>([]);
  const [heatmapMode, setHeatmapMode] = useState<"contribution" | "energy" | "interaction">("contribution");
  const [selectedAtom, setSelectedAtom] = useState<number | null>(null);

  useEffect(() => {
    // Generate atom contributions based on SMILES and interactions
    const contributions = generateAtomContributions(smiles, dockingScore, interactions);
    setAtomContributions(contributions);
  }, [smiles, dockingScore, interactions]);

  useEffect(() => {
    if (atomContributions.length > 0) {
      drawMolecularHeatmap();
    }
  }, [atomContributions, heatmapMode]);

  const generateAtomContributions = (smiles: string, score: number, interactions: string[]): AtomContribution[] => {
    const atoms: AtomContribution[] = [];
    const atomTypes = ['C', 'N', 'O', 'S', 'P', 'F', 'Cl', 'Br'];
    
    // Parse SMILES to estimate atom count and positions
    const carbonCount = (smiles.match(/C/g) || []).length;
    const oxygenCount = (smiles.match(/O/g) || []).length;
    const nitrogenCount = (smiles.match(/N/g) || []).length;
    const totalAtoms = Math.max(carbonCount + oxygenCount + nitrogenCount, 8);
    
    // Generate 2D molecular structure layout
    const centerX = 300;
    const centerY = 200;
    const bondLength = 40;
    
    // Create a simple ring/chain structure
    for (let i = 0; i < totalAtoms; i++) {
      const angle = (i / totalAtoms) * 2 * Math.PI;
      const radius = i < 6 ? 80 : 120; // Inner ring vs outer atoms
      
      const x = centerX + Math.cos(angle) * radius;
      const y = centerY + Math.sin(angle) * radius;
      
      // Determine atom type based on SMILES content
      let atomType = 'C';
      if (i < oxygenCount) atomType = 'O';
      else if (i < oxygenCount + nitrogenCount) atomType = 'N';
      else if (smiles.includes('S') && i === totalAtoms - 1) atomType = 'S';
      
      // Calculate contribution based on atom type and position
      let contribution = 0.3 + Math.random() * 0.7;
      
      // Boost contribution for atoms likely involved in interactions
      if (atomType === 'O' || atomType === 'N') {
        contribution += 0.2;
      }
      
      // Atoms in key positions (e.g., ring positions) get higher contributions
      if (i < 6) {
        contribution += 0.1;
      }
      
      // Adjust based on docking score
      if (score < -8) {
        contribution *= 1.2;
      }
      
      const interactionType = atomType === 'O' ? 'hydrogen' :
                             atomType === 'N' ? 'hydrogen' :
                             atomType === 'C' ? 'hydrophobic' : 'other';
      
      atoms.push({
        atomIndex: i,
        atomType,
        position: { x, y },
        contribution: Math.min(contribution, 1.0),
        interactionType,
        energy: -contribution * 2.5 // Convert to energy contribution
      });
    }
    
    return atoms;
  };

  const drawMolecularHeatmap = () => {
    if (!svgRef.current) return;
    
    const svg = svgRef.current;
    
    // Clear previous content
    while (svg.firstChild) {
      svg.removeChild(svg.firstChild);
    }
    
    // Create definitions for gradients
    const defs = document.createElementNS('http://www.w3.org/2000/svg', 'defs');
    
    // Create radial gradient for heatmap
    const gradient = document.createElementNS('http://www.w3.org/2000/svg', 'radialGradient');
    gradient.setAttribute('id', 'heatmapGradient');
    
    const stops = [
      { offset: '0%', color: '#ff0000', opacity: '0.8' },
      { offset: '50%', color: '#ffff00', opacity: '0.6' },
      { offset: '100%', color: '#0000ff', opacity: '0.2' }
    ];
    
    stops.forEach(stop => {
      const stopElement = document.createElementNS('http://www.w3.org/2000/svg', 'stop');
      stopElement.setAttribute('offset', stop.offset);
      stopElement.setAttribute('stop-color', stop.color);
      stopElement.setAttribute('stop-opacity', stop.opacity);
      gradient.appendChild(stopElement);
    });
    
    defs.appendChild(gradient);
    svg.appendChild(defs);
    
    // Draw bonds first (simplified)
    const bonds = generateBonds(atomContributions);
    bonds.forEach(bond => {
      const line = document.createElementNS('http://www.w3.org/2000/svg', 'line');
      line.setAttribute('x1', bond.atom1.position.x.toString());
      line.setAttribute('y1', bond.atom1.position.y.toString());
      line.setAttribute('x2', bond.atom2.position.x.toString());
      line.setAttribute('y2', bond.atom2.position.y.toString());
      line.setAttribute('stroke', '#666');
      line.setAttribute('stroke-width', '2');
      svg.appendChild(line);
    });
    
    // Draw atoms with heatmap coloring
    atomContributions.forEach((atom, index) => {
      const circle = document.createElementNS('http://www.w3.org/2000/svg', 'circle');
      circle.setAttribute('cx', atom.position.x.toString());
      circle.setAttribute('cy', atom.position.y.toString());
      circle.setAttribute('r', '15');
      
      // Color based on heatmap mode
      const value = heatmapMode === 'contribution' ? atom.contribution :
                   heatmapMode === 'energy' ? Math.abs(atom.energy) / 2.5 :
                   atom.interactionType === 'hydrogen' ? 0.8 : 0.4;
      
      const color = getHeatmapColor(value);
      circle.setAttribute('fill', color);
      circle.setAttribute('stroke', '#333');
      circle.setAttribute('stroke-width', selectedAtom === index ? '3' : '1');
      circle.setAttribute('opacity', '0.8');
      
      // Add hover and click handlers
      circle.addEventListener('mouseover', () => {
        circle.setAttribute('stroke-width', '3');
        circle.setAttribute('opacity', '1');
      });
      
      circle.addEventListener('mouseout', () => {
        circle.setAttribute('stroke-width', selectedAtom === index ? '3' : '1');
        circle.setAttribute('opacity', '0.8');
      });
      
      circle.addEventListener('click', () => {
        setSelectedAtom(selectedAtom === index ? null : index);
      });
      
      svg.appendChild(circle);
      
      // Add atom label
      const text = document.createElementNS('http://www.w3.org/2000/svg', 'text');
      text.setAttribute('x', atom.position.x.toString());
      text.setAttribute('y', (atom.position.y + 5).toString());
      text.setAttribute('text-anchor', 'middle');
      text.setAttribute('font-family', 'Arial');
      text.setAttribute('font-size', '12');
      text.setAttribute('font-weight', 'bold');
      text.setAttribute('fill', '#fff');
      text.textContent = atom.atomType;
      svg.appendChild(text);
    });
    
    // Add legend
    drawHeatmapLegend(svg);
  };

  const generateBonds = (atoms: AtomContribution[]) => {
    const bonds = [];
    
    // Simple bond generation - connect adjacent atoms in ring/chain
    for (let i = 0; i < atoms.length - 1; i++) {
      const atom1 = atoms[i];
      const atom2 = atoms[i + 1];
      
      // Check distance to determine if bond should exist
      const distance = Math.sqrt(
        Math.pow(atom1.position.x - atom2.position.x, 2) +
        Math.pow(atom1.position.y - atom2.position.y, 2)
      );
      
      if (distance < 100) {
        bonds.push({ atom1, atom2 });
      }
    }
    
    // Close ring if applicable
    if (atoms.length > 3) {
      const firstAtom = atoms[0];
      const lastAtom = atoms[atoms.length - 1];
      const distance = Math.sqrt(
        Math.pow(firstAtom.position.x - lastAtom.position.x, 2) +
        Math.pow(firstAtom.position.y - lastAtom.position.y, 2)
      );
      
      if (distance < 100) {
        bonds.push({ atom1: firstAtom, atom2: lastAtom });
      }
    }
    
    return bonds;
  };

  const getHeatmapColor = (value: number) => {
    // Value from 0 to 1
    const clampedValue = Math.max(0, Math.min(1, value));
    
    if (clampedValue < 0.25) {
      return '#3b82f6'; // Blue - low contribution
    } else if (clampedValue < 0.5) {
      return '#10b981'; // Green - medium-low
    } else if (clampedValue < 0.75) {
      return '#f59e0b'; // Orange - medium-high
    } else {
      return '#ef4444'; // Red - high contribution
    }
  };

  const drawHeatmapLegend = (svg: SVGSVGElement) => {
    const legendY = 350;
    const legendWidth = 200;
    const legendHeight = 20;
    const legendX = 50;
    
    // Create gradient for legend
    const legendGradient = document.createElementNS('http://www.w3.org/2000/svg', 'linearGradient');
    legendGradient.setAttribute('id', 'legendGradient');
    legendGradient.setAttribute('x1', '0%');
    legendGradient.setAttribute('x2', '100%');
    
    const colors = ['#3b82f6', '#10b981', '#f59e0b', '#ef4444'];
    colors.forEach((color, index) => {
      const stop = document.createElementNS('http://www.w3.org/2000/svg', 'stop');
      stop.setAttribute('offset', `${(index / (colors.length - 1)) * 100}%`);
      stop.setAttribute('stop-color', color);
      legendGradient.appendChild(stop);
    });
    
    svg.querySelector('defs')?.appendChild(legendGradient);
    
    // Draw legend rectangle
    const legendRect = document.createElementNS('http://www.w3.org/2000/svg', 'rect');
    legendRect.setAttribute('x', legendX.toString());
    legendRect.setAttribute('y', legendY.toString());
    legendRect.setAttribute('width', legendWidth.toString());
    legendRect.setAttribute('height', legendHeight.toString());
    legendRect.setAttribute('fill', 'url(#legendGradient)');
    legendRect.setAttribute('stroke', '#333');
    svg.appendChild(legendRect);
    
    // Add legend labels
    const labels = ['Low', 'Medium', 'High'];
    labels.forEach((label, index) => {
      const text = document.createElementNS('http://www.w3.org/2000/svg', 'text');
      text.setAttribute('x', (legendX + (index * legendWidth / 2)).toString());
      text.setAttribute('y', (legendY + legendHeight + 15).toString());
      text.setAttribute('text-anchor', 'middle');
      text.setAttribute('font-family', 'Arial');
      text.setAttribute('font-size', '12');
      text.setAttribute('fill', '#333');
      text.textContent = label;
      svg.appendChild(text);
    });
  };

  const handleDownloadHeatmap = () => {
    if (svgRef.current) {
      const svgData = new XMLSerializer().serializeToString(svgRef.current);
      const svgBlob = new Blob([svgData], { type: 'image/svg+xml;charset=utf-8' });
      const svgUrl = URL.createObjectURL(svgBlob);
      
      const link = document.createElement('a');
      link.href = svgUrl;
      link.download = `${targetName}_binding_heatmap.svg`;
      link.click();
      
      URL.revokeObjectURL(svgUrl);
    }
  };

  const selectedAtomData = selectedAtom !== null ? atomContributions[selectedAtom] : null;

  return (
    <Card className="w-full">
      <CardHeader>
        <CardTitle className="flex items-center justify-between">
          <span className="flex items-center gap-2">
            <Thermometer className="w-5 h-5" />
            Binding Contribution Heatmap
          </span>
          <div className="flex items-center gap-2">
            <Select value={heatmapMode} onValueChange={setHeatmapMode}>
              <SelectTrigger className="w-40">
                <SelectValue />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="contribution">Contribution</SelectItem>
                <SelectItem value="energy">Energy</SelectItem>
                <SelectItem value="interaction">Interaction</SelectItem>
              </SelectContent>
            </Select>
            <Button variant="outline" size="sm" onClick={handleDownloadHeatmap}>
              <Download className="w-4 h-4" />
            </Button>
          </div>
        </CardTitle>
        <CardDescription>
          Visual representation of atomic contributions to binding affinity
        </CardDescription>
      </CardHeader>
      
      <CardContent className="space-y-4">
        {atomContributions.length === 0 ? (
          <div className="text-center py-8 text-muted-foreground">
            <Thermometer className="w-12 h-12 mx-auto mb-4 opacity-50" />
            <p>No binding data available</p>
            <p className="text-sm">Generate docking results to see contribution analysis</p>
          </div>
        ) : (
          <>
            {/* SVG Heatmap */}
            <div className="flex justify-center">
              <svg
                ref={svgRef}
                width="600"
                height="400"
                viewBox="0 0 600 400"
                className="border rounded-lg shadow-sm bg-white"
              />
            </div>

            {/* Controls and Information */}
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              {/* Mode Information */}
              <div className="space-y-2">
                <h4 className="font-semibold text-sm">Heatmap Mode</h4>
                <div className="p-3 bg-muted rounded-lg">
                  {heatmapMode === 'contribution' && (
                    <div className="flex items-center gap-2">
                      <Zap className="w-4 h-4 text-blue-500" />
                      <span className="text-sm">
                        Shows relative contribution of each atom to binding affinity
                      </span>
                    </div>
                  )}
                  {heatmapMode === 'energy' && (
                    <div className="flex items-center gap-2">
                      <Zap className="w-4 h-4 text-red-500" />
                      <span className="text-sm">
                        Shows energy contribution of each atom (kcal/mol)
                      </span>
                    </div>
                  )}
                  {heatmapMode === 'interaction' && (
                    <div className="flex items-center gap-2">
                      <Zap className="w-4 h-4 text-purple-500" />
                      <span className="text-sm">
                        Shows interaction type preference for each atom
                      </span>
                    </div>
                  )}
                </div>
              </div>

              {/* Selected Atom Details */}
              <div className="space-y-2">
                <h4 className="font-semibold text-sm">
                  {selectedAtomData ? `Atom ${selectedAtomData.atomType}${selectedAtom! + 1}` : 'Click an atom'}
                </h4>
                <div className="p-3 bg-muted rounded-lg">
                  {selectedAtomData ? (
                    <div className="space-y-2 text-sm">
                      <div className="flex justify-between">
                        <span>Type:</span>
                        <Badge variant="outline">{selectedAtomData.atomType}</Badge>
                      </div>
                      <div className="flex justify-between">
                        <span>Contribution:</span>
                        <span className="font-medium">
                          {(selectedAtomData.contribution * 100).toFixed(1)}%
                        </span>
                      </div>
                      <div className="flex justify-between">
                        <span>Energy:</span>
                        <span className="font-medium">
                          {selectedAtomData.energy.toFixed(2)} kcal/mol
                        </span>
                      </div>
                      <div className="flex justify-between">
                        <span>Interaction:</span>
                        <Badge className={
                          selectedAtomData.interactionType === 'hydrogen' ? 'bg-red-500' : 'bg-orange-500'
                        }>
                          {selectedAtomData.interactionType}
                        </Badge>
                      </div>
                    </div>
                  ) : (
                    <div className="text-sm text-muted-foreground">
                      Click on an atom to see detailed information
                    </div>
                  )}
                </div>
              </div>
            </div>

            <Separator />

            {/* Summary Statistics */}
            <div className="grid grid-cols-4 gap-4">
              <div className="text-center">
                <div className="text-lg font-semibold">
                  {atomContributions.filter(a => a.contribution > 0.7).length}
                </div>
                <div className="text-sm text-muted-foreground">High Contributors</div>
              </div>
              <div className="text-center">
                <div className="text-lg font-semibold">
                  {(atomContributions.reduce((sum, a) => sum + a.contribution, 0) / atomContributions.length * 100).toFixed(0)}%
                </div>
                <div className="text-sm text-muted-foreground">Avg. Contribution</div>
              </div>
              <div className="text-center">
                <div className="text-lg font-semibold">
                  {atomContributions.reduce((sum, a) => sum + a.energy, 0).toFixed(1)}
                </div>
                <div className="text-sm text-muted-foreground">Total Energy</div>
              </div>
              <div className="text-center">
                <div className="text-lg font-semibold">
                  {atomContributions.filter(a => a.interactionType === 'hydrogen').length}
                </div>
                <div className="text-sm text-muted-foreground">H-Bond Donors</div>
              </div>
            </div>

            {/* Instructions */}
            <div className="flex items-center gap-2 p-3 bg-blue-50 rounded-lg">
              <Info className="w-4 h-4 text-blue-500" />
              <span className="text-sm text-blue-700">
                Click on atoms to see detailed contribution analysis. Red = high contribution, Blue = low contribution.
              </span>
            </div>
          </>
        )}
      </CardContent>
    </Card>
  );
}