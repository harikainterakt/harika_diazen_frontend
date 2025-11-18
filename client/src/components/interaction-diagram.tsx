import { useEffect, useRef, useState } from "react";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Download, Maximize2, RotateCcw } from "lucide-react";
import { Separator } from "@/components/ui/separator";

interface InteractionData {
  residue: string;
  position: number;
  type: string;
  distance: number;
  angle?: number;
  strength: number;
}

interface InteractionDiagramProps {
  smiles: string;
  interactions: string[];
  targetName: string;
  dockingScore: number;
}

export default function InteractionDiagram({ 
  smiles, 
  interactions, 
  targetName, 
  dockingScore 
}: InteractionDiagramProps) {
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const [interactionData, setInteractionData] = useState<InteractionData[]>([]);

  useEffect(() => {
    // Parse interaction strings into structured data
    const parsedInteractions = interactions.map((interaction, index) => {
      const parts = interaction.split(' ');
      const type = parts[0];
      const residue = parts[parts.length - 1];
      
      return {
        residue: residue,
        position: index,
        type: type.toLowerCase().includes('h-bond') ? 'hydrogen' :
              type.toLowerCase().includes('hydrophobic') ? 'hydrophobic' :
              type.toLowerCase().includes('pi') ? 'pi-stacking' : 'other',
        distance: 2.1 + Math.random() * 1.5, // Mock distance in Å
        angle: Math.random() * 180,
        strength: Math.random() * 0.5 + 0.5
      };
    });
    
    setInteractionData(parsedInteractions);
  }, [interactions]);

  useEffect(() => {
    if (!canvasRef.current) return;
    
    const canvas = canvasRef.current;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    // Set canvas size
    canvas.width = 600;
    canvas.height = 400;
    
    // Clear canvas
    ctx.clearRect(0, 0, canvas.width, canvas.height);
    
    // Draw interaction diagram
    drawInteractionDiagram(ctx, canvas.width, canvas.height);
  }, [interactionData, smiles]);

  const drawInteractionDiagram = (ctx: CanvasRenderingContext2D, width: number, height: number) => {
    // Draw background
    ctx.fillStyle = '#f8f9fa';
    ctx.fillRect(0, 0, width, height);
    
    // Draw central ligand
    const centerX = width / 2;
    const centerY = height / 2;
    const ligandRadius = 40;
    
    // Draw ligand circle
    ctx.beginPath();
    ctx.arc(centerX, centerY, ligandRadius, 0, 2 * Math.PI);
    ctx.fillStyle = '#22c55e';
    ctx.fill();
    ctx.strokeStyle = '#16a34a';
    ctx.lineWidth = 2;
    ctx.stroke();
    
    // Draw ligand label
    ctx.fillStyle = '#ffffff';
    ctx.font = '14px Arial';
    ctx.textAlign = 'center';
    ctx.fillText('Ligand', centerX, centerY);
    
    // Draw protein residues around ligand
    const angleStep = (2 * Math.PI) / Math.max(interactionData.length, 1);
    const residueDistance = 120;
    
    interactionData.forEach((interaction, index) => {
      const angle = index * angleStep;
      const residueX = centerX + Math.cos(angle) * residueDistance;
      const residueY = centerY + Math.sin(angle) * residueDistance;
      
      // Draw residue circle
      ctx.beginPath();
      ctx.arc(residueX, residueY, 25, 0, 2 * Math.PI);
      
      // Color based on interaction type
      switch (interaction.type) {
        case 'hydrogen':
          ctx.fillStyle = '#dc2626';
          break;
        case 'hydrophobic':
          ctx.fillStyle = '#f59e0b';
          break;
        case 'pi-stacking':
          ctx.fillStyle = '#9333ea';
          break;
        default:
          ctx.fillStyle = '#6b7280';
      }
      
      ctx.fill();
      ctx.strokeStyle = '#374151';
      ctx.lineWidth = 1;
      ctx.stroke();
      
      // Draw residue label
      ctx.fillStyle = '#ffffff';
      ctx.font = '10px Arial';
      ctx.textAlign = 'center';
      ctx.fillText(interaction.residue, residueX, residueY + 2);
      
      // Draw interaction line
      ctx.beginPath();
      ctx.moveTo(centerX + Math.cos(angle) * ligandRadius, centerY + Math.sin(angle) * ligandRadius);
      ctx.lineTo(residueX - Math.cos(angle) * 25, residueY - Math.sin(angle) * 25);
      
      // Style line based on interaction type
      ctx.strokeStyle = interaction.type === 'hydrogen' ? '#dc2626' :
                       interaction.type === 'hydrophobic' ? '#f59e0b' :
                       interaction.type === 'pi-stacking' ? '#9333ea' : '#6b7280';
      ctx.lineWidth = 2 + interaction.strength;
      
      if (interaction.type === 'hydrogen') {
        ctx.setLineDash([5, 5]);
      } else {
        ctx.setLineDash([]);
      }
      
      ctx.stroke();
      
      // Draw distance label
      const midX = centerX + Math.cos(angle) * (ligandRadius + residueDistance) / 2;
      const midY = centerY + Math.sin(angle) * (ligandRadius + residueDistance) / 2;
      
      ctx.fillStyle = '#374151';
      ctx.font = '9px Arial';
      ctx.textAlign = 'center';
      ctx.fillText(`${interaction.distance.toFixed(1)}Å`, midX, midY - 5);
    });
    
    // Draw title
    ctx.fillStyle = '#111827';
    ctx.font = 'bold 16px Arial';
    ctx.textAlign = 'center';
    ctx.fillText(`${targetName} Interactions`, width / 2, 25);
    
    // Draw score
    ctx.fillStyle = dockingScore < -7 ? '#16a34a' : dockingScore < -5 ? '#f59e0b' : '#dc2626';
    ctx.font = '12px Arial';
    ctx.fillText(`Score: ${dockingScore.toFixed(1)} kcal/mol`, width / 2, 45);
  };

  const getInteractionTypeColor = (type: string) => {
    switch (type) {
      case 'hydrogen': return 'bg-red-500 text-white';
      case 'hydrophobic': return 'bg-amber-500 text-white';
      case 'pi-stacking': return 'bg-purple-500 text-white';
      default: return 'bg-gray-500 text-white';
    }
  };

  const getInteractionTypeIcon = (type: string) => {
    switch (type) {
      case 'hydrogen': return '⚡';
      case 'hydrophobic': return '🔹';
      case 'pi-stacking': return '🟣';
      default: return '🔘';
    }
  };

  const handleDownloadDiagram = () => {
    if (canvasRef.current) {
      const link = document.createElement('a');
      link.download = `${targetName}_interaction_diagram.png`;
      link.href = canvasRef.current.toDataURL();
      link.click();
    }
  };

  const handleFullscreen = () => {
    if (canvasRef.current) {
      if (document.fullscreenElement) {
        document.exitFullscreen();
      } else {
        canvasRef.current.requestFullscreen();
      }
    }
  };

  return (
    <Card className="w-full">
      <CardHeader>
        <CardTitle className="flex items-center justify-between">
          <span className="flex items-center gap-2">
            🔍 Interaction Diagram
          </span>
          <div className="flex items-center gap-2">
            <Button variant="outline" size="sm" onClick={handleDownloadDiagram}>
              <Download className="w-4 h-4" />
            </Button>
            <Button variant="outline" size="sm" onClick={handleFullscreen}>
              <Maximize2 className="w-4 h-4" />
            </Button>
          </div>
        </CardTitle>
        <CardDescription>
          2D representation of molecular interactions with {targetName}
        </CardDescription>
      </CardHeader>
      
      <CardContent className="space-y-4">
        {interactionData.length === 0 ? (
          <div className="text-center py-8 text-muted-foreground">
            <div className="text-4xl mb-4">🔍</div>
            <p>No interactions detected</p>
            <p className="text-sm">Generate molecules with docking to see interaction patterns</p>
          </div>
        ) : (
          <>
            {/* Canvas for interaction diagram */}
            <div className="flex justify-center">
              <canvas
                ref={canvasRef}
                className="border rounded-lg shadow-sm max-w-full h-auto"
                style={{ maxWidth: '100%' }}
              />
            </div>

            <Separator />

            {/* Interaction Legend */}
            <div className="space-y-3">
              <h4 className="font-semibold text-sm">Interaction Types</h4>
              <div className="grid grid-cols-2 gap-2">
                <div className="flex items-center gap-2">
                  <Badge className="bg-red-500 text-white">⚡ Hydrogen Bond</Badge>
                  <span className="text-sm text-muted-foreground">Dashed line</span>
                </div>
                <div className="flex items-center gap-2">
                  <Badge className="bg-amber-500 text-white">🔹 Hydrophobic</Badge>
                  <span className="text-sm text-muted-foreground">Solid line</span>
                </div>
                <div className="flex items-center gap-2">
                  <Badge className="bg-purple-500 text-white">🟣 π-Stacking</Badge>
                  <span className="text-sm text-muted-foreground">Solid line</span>
                </div>
                <div className="flex items-center gap-2">
                  <Badge className="bg-gray-500 text-white">🔘 Other</Badge>
                  <span className="text-sm text-muted-foreground">Solid line</span>
                </div>
              </div>
            </div>

            {/* Detailed Interaction List */}
            <div className="space-y-3">
              <h4 className="font-semibold text-sm">Interaction Details</h4>
              <div className="space-y-2">
                {interactionData.map((interaction, index) => (
                  <div key={index} className="flex items-center justify-between p-2 bg-muted rounded">
                    <div className="flex items-center gap-2">
                      <Badge className={getInteractionTypeColor(interaction.type)}>
                        {getInteractionTypeIcon(interaction.type)}
                      </Badge>
                      <span className="font-medium">{interaction.residue}</span>
                    </div>
                    <div className="flex items-center gap-4 text-sm">
                      <span>{interaction.distance.toFixed(1)} Å</span>
                      <div className="flex items-center gap-1">
                        <span>Strength:</span>
                        <div className="w-16 h-2 bg-gray-200 rounded">
                          <div 
                            className="h-2 bg-blue-500 rounded"
                            style={{ width: `${interaction.strength * 100}%` }}
                          />
                        </div>
                      </div>
                    </div>
                  </div>
                ))}
              </div>
            </div>

            {/* Summary Statistics */}
            <div className="grid grid-cols-3 gap-4 p-4 bg-muted rounded-lg">
              <div className="text-center">
                <div className="text-lg font-semibold">
                  {interactionData.filter(i => i.type === 'hydrogen').length}
                </div>
                <div className="text-sm text-muted-foreground">H-Bonds</div>
              </div>
              <div className="text-center">
                <div className="text-lg font-semibold">
                  {interactionData.filter(i => i.type === 'hydrophobic').length}
                </div>
                <div className="text-sm text-muted-foreground">Hydrophobic</div>
              </div>
              <div className="text-center">
                <div className="text-lg font-semibold">
                  {(interactionData.reduce((sum, i) => sum + i.strength, 0) / interactionData.length).toFixed(1)}
                </div>
                <div className="text-sm text-muted-foreground">Avg. Strength</div>
              </div>
            </div>
          </>
        )}
      </CardContent>
    </Card>
  );
}