import { useState, useEffect } from "react";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Progress } from "@/components/ui/progress";
import { Badge } from "@/components/ui/badge";
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table";
import { Download, FlaskConical, BarChart3 } from "lucide-react";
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

interface OptimizationObjectives {
  molecularWeight: { enabled: boolean; weight: number; min: number; max: number };
  logP: { enabled: boolean; weight: number; min: number; max: number };
  tpsa: { enabled: boolean; weight: number; min: number; max: number };
  hbd: { enabled: boolean; weight: number; min: number; max: number };
  hba: { enabled: boolean; weight: number; min: number; max: number };
  solubility: { enabled: boolean; weight: number };
  bindingAffinity: { enabled: boolean; weight: number };
}

interface ResultsTableProps {
  molecules: GeneratedMolecule[];
  isGenerating: boolean;
  objectives: OptimizationObjectives;
}

export default function ResultsTable({
  molecules,
  isGenerating,
  objectives,
}: ResultsTableProps) {
  const [progress, setProgress] = useState(0);
  const { toast } = useToast();

  useEffect(() => {
    if (isGenerating) {
      const interval = setInterval(() => {
        setProgress((prev) => {
          if (prev >= 100) {
            clearInterval(interval);
            return 100;
          }
          return prev + 10;
        });
      }, 300);
      
      return () => clearInterval(interval);
    } else {
      setProgress(0);
    }
  }, [isGenerating]);

  const handleExport = (format: "csv" | "sdf" | "json") => {
    toast({
      title: "Export Started",
      description: `Exporting ${format.toUpperCase()} file...`,
    });
  };

  const getScoreColor = (score: number) => {
    if (score >= 0.85) return "bg-green-100 text-green-800";
    if (score >= 0.8) return "bg-yellow-100 text-yellow-800";
    return "bg-red-100 text-red-800";
  };

  const generateMiniStructure = (smiles: string): string => {
    const carbonCount = (smiles.match(/C/g) || []).length;
    const oxygenCount = (smiles.match(/O/g) || []).length;
    const nitrogenCount = (smiles.match(/N/g) || []).length;
    
    if (smiles.includes("C1=CC=CC=C1")) {
      // Benzene ring
      return `
        <svg width="64" height="48" viewBox="0 0 64 48" xmlns="http://www.w3.org/2000/svg">
          <g transform="translate(32,24)">
            <polygon points="0,-16 14,-8 14,8 0,16 -14,8 -14,-8" 
                     fill="none" stroke="#333" stroke-width="1"/>
            <circle cx="0" cy="-16" r="2" fill="#333"/>
            <circle cx="14" cy="-8" r="2" fill="#333"/>
            <circle cx="14" cy="8" r="2" fill="#333"/>
            <circle cx="0" cy="16" r="2" fill="#333"/>
            <circle cx="-14" cy="8" r="2" fill="#333"/>
            <circle cx="-14" cy="-8" r="2" fill="#333"/>
          </g>
        </svg>
      `;
    } else if (carbonCount > 3) {
      // Chain structure
      return `
        <svg width="64" height="48" viewBox="0 0 64 48" xmlns="http://www.w3.org/2000/svg">
          <g transform="translate(8,24)">
            ${Array.from({ length: Math.min(carbonCount, 4) }, (_, i) => `
              <circle cx="${i * 12}" cy="0" r="2" fill="#333"/>
              ${i < Math.min(carbonCount, 4) - 1 ? `<line x1="${i * 12 + 2}" y1="0" x2="${(i + 1) * 12 - 2}" y2="0" stroke="#333" stroke-width="1"/>` : ''}
            `).join('')}
            ${oxygenCount > 0 ? `
              <circle cx="${Math.min(carbonCount, 4) * 6}" cy="-8" r="2" fill="#e74c3c"/>
              <line x1="${Math.min(carbonCount, 4) * 6}" y1="-6" x2="${Math.min(carbonCount, 4) * 6}" y2="-2" stroke="#333" stroke-width="1"/>
            ` : ''}
          </g>
        </svg>
      `;
    } else {
      // Simple structure
      return `
        <svg width="64" height="48" viewBox="0 0 64 48" xmlns="http://www.w3.org/2000/svg">
          <g transform="translate(32,24)">
            <circle cx="0" cy="0" r="3" fill="#333"/>
            ${oxygenCount > 0 ? `
              <circle cx="10" cy="0" r="2" fill="#e74c3c"/>
              <line x1="3" y1="0" x2="8" y2="0" stroke="#333" stroke-width="1"/>
            ` : ''}
            ${nitrogenCount > 0 ? `
              <circle cx="-10" cy="0" r="2" fill="#3498db"/>
              <line x1="-3" y1="0" x2="-8" y2="0" stroke="#333" stroke-width="1"/>
            ` : ''}
          </g>
        </svg>
      `;
    }
  };

  return (
    <div className="flex-1 bg-white p-6 overflow-y-auto">
      <div className="flex items-center justify-between mb-4">
        <CardTitle className="text-lg">
          {isGenerating ? "Generating Molecules..." : "Generated Molecules"}
        </CardTitle>
        <div className="flex space-x-2">
          <Button 
            variant="outline" 
            size="sm"
            onClick={() => handleExport("csv")}
            disabled={molecules.length === 0}
          >
            Export CSV
          </Button>
          <Button 
            variant="outline" 
            size="sm"
            onClick={() => handleExport("sdf")}
            disabled={molecules.length === 0}
          >
            Export SDF
          </Button>
          <Button 
            variant="outline" 
            size="sm"
            onClick={() => handleExport("json")}
            disabled={molecules.length === 0}
          >
            Export JSON
          </Button>
        </div>
      </div>

      {isGenerating && (
        <Card className="mb-6">
          <CardContent className="pt-6">
            <div className="space-y-2">
              <div className="flex justify-between text-sm">
                <span>Generation Progress</span>
                <span>{progress}%</span>
              </div>
              <Progress value={progress} className="w-full" />
            </div>
          </CardContent>
        </Card>
      )}

      {molecules.length > 0 && (
        <Card>
          <CardContent className="p-0">
            <Table>
              <TableHeader>
                <TableRow>
                  <TableHead>Structure</TableHead>
                  <TableHead>SMILES</TableHead>
                  <TableHead>MW</TableHead>
                  <TableHead>LogP</TableHead>
                  <TableHead>TPSA</TableHead>
                  <TableHead>Score</TableHead>
                </TableRow>
              </TableHeader>
              <TableBody>
                {molecules.map((molecule, index) => (
                  <TableRow key={index} className="hover:bg-muted/50">
                    <TableCell>
                      <div className="w-16 h-12 bg-white rounded border border-border flex items-center justify-center overflow-hidden">
                        <div 
                          dangerouslySetInnerHTML={{ 
                            __html: generateMiniStructure(molecule.smiles) 
                          }}
                          className="w-full h-full"
                        />
                      </div>
                    </TableCell>
                    <TableCell>
                      <code className="text-sm font-mono bg-muted px-2 py-1 rounded">
                        {molecule.smiles}
                      </code>
                    </TableCell>
                    <TableCell>{molecule.properties.molecularWeight.toFixed(2)}</TableCell>
                    <TableCell>{molecule.properties.logP.toFixed(2)}</TableCell>
                    <TableCell>{molecule.properties.tpsa.toFixed(1)}</TableCell>
                    <TableCell>
                      <Badge className={getScoreColor(molecule.score)}>
                        {molecule.score.toFixed(2)}
                      </Badge>
                    </TableCell>
                  </TableRow>
                ))}
              </TableBody>
            </Table>
          </CardContent>
        </Card>
      )}

      {molecules.length > 0 && (
        <Card className="mt-6">
          <CardHeader>
            <CardTitle className="text-md flex items-center">
              <BarChart3 className="w-5 h-5 mr-2" />
              Pareto Frontier Analysis
            </CardTitle>
          </CardHeader>
          <CardContent>
            <div className="h-64 bg-muted rounded border border-border flex items-center justify-center">
              <div className="text-center text-muted-foreground">
                <BarChart3 className="w-12 h-12 mx-auto mb-2" />
                <p className="text-sm">Multi-Objective Optimization Plot</p>
                <p className="text-xs">MW vs LogP Pareto Frontier</p>
              </div>
            </div>
          </CardContent>
        </Card>
      )}
    </div>
  );
}
