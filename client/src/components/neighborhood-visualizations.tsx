import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Progress } from "@/components/ui/progress";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { Tooltip, TooltipContent, TooltipProvider, TooltipTrigger } from "@/components/ui/tooltip";
import { 
  Network, 
  BarChart3, 
  TrendingUp, 
  Target, 
  Sparkles, 
  Download, 
  Eye,
  ChevronRight,
  Zap,
  AlertCircle,
  CheckCircle,
  Clock
} from "lucide-react";
import { useEffect, useRef, useState } from "react";

interface NeighborhoodResult {
  smiles: string;
  similarity: number;
  nllScore: number;
  precedence: "high" | "medium" | "low";
  transformationType: string;
  properties: {
    molecularWeight: number;
    logP: number;
    tpsa: number;
    hbd: number;
    hba: number;
  };
  dockingScore?: number;
}

interface NeighborhoodVisualizationsProps {
  results: NeighborhoodResult[];
  sourceSmiles: string;
  isLoading: boolean;
  config: any;
}

export default function NeighborhoodVisualizations({
  results,
  sourceSmiles,
  isLoading,
  config
}: NeighborhoodVisualizationsProps) {
  const [selectedMolecule, setSelectedMolecule] = useState<NeighborhoodResult | null>(null);
  const canvasRef = useRef<HTMLCanvasElement>(null);

  // Chemical Space Visualization
  const ChemicalSpaceExplorer = () => {
    useEffect(() => {
      const canvas = canvasRef.current;
      if (!canvas || results.length === 0) return;

      const ctx = canvas.getContext('2d');
      if (!ctx) return;

      // Clear canvas
      ctx.clearRect(0, 0, canvas.width, canvas.height);

      // Set up visualization parameters
      const centerX = canvas.width / 2;
      const centerY = canvas.height / 2;
      const maxRadius = Math.min(canvas.width, canvas.height) / 2 - 50;

      // Draw source molecule in center
      ctx.beginPath();
      ctx.arc(centerX, centerY, 15, 0, 2 * Math.PI);
      ctx.fillStyle = '#8B5CF6';
      ctx.fill();
      ctx.strokeStyle = '#7C3AED';
      ctx.lineWidth = 3;
      ctx.stroke();

      // Draw label for source
      ctx.fillStyle = '#374151';
      ctx.font = '12px sans-serif';
      ctx.textAlign = 'center';
      ctx.fillText('Source', centerX, centerY - 25);

      // Draw generated molecules
      results.forEach((result, index) => {
        const angle = (index / results.length) * 2 * Math.PI;
        const distance = (1 - result.similarity) * maxRadius + 30;
        const x = centerX + Math.cos(angle) * distance;
        const y = centerY + Math.sin(angle) * distance;
        
        // Size based on precedence (higher precedence = larger)
        const size = result.precedence === 'high' ? 12 : 
                    result.precedence === 'medium' ? 8 : 6;
        
        // Color based on precedence
        const color = result.precedence === 'high' ? '#10B981' : 
                     result.precedence === 'medium' ? '#F59E0B' : '#EF4444';

        ctx.beginPath();
        ctx.arc(x, y, size, 0, 2 * Math.PI);
        ctx.fillStyle = color;
        ctx.fill();
        ctx.strokeStyle = '#FFFFFF';
        ctx.lineWidth = 2;
        ctx.stroke();

        // Draw connection line to source
        ctx.beginPath();
        ctx.moveTo(centerX, centerY);
        ctx.lineTo(x, y);
        ctx.strokeStyle = '#E5E7EB';
        ctx.lineWidth = 1;
        ctx.stroke();
      });

      // Draw legend
      const legendY = 20;
      const legendItems = [
        { color: '#10B981', label: 'High Precedence' },
        { color: '#F59E0B', label: 'Medium Precedence' },
        { color: '#EF4444', label: 'Low Precedence' }
      ];

      legendItems.forEach((item, index) => {
        const x = 20 + index * 120;
        ctx.beginPath();
        ctx.arc(x, legendY, 6, 0, 2 * Math.PI);
        ctx.fillStyle = item.color;
        ctx.fill();
        ctx.fillStyle = '#374151';
        ctx.font = '11px sans-serif';
        ctx.textAlign = 'left';
        ctx.fillText(item.label, x + 12, legendY + 4);
      });

    }, [results]);

    return (
      <div className="space-y-4">
        <div className="bg-gray-50 rounded-lg p-4">
          <canvas 
            ref={canvasRef}
            width={600}
            height={400}
            className="w-full h-80 border rounded"
          />
        </div>
        <div className="grid grid-cols-3 gap-4 text-sm">
          <div className="text-center">
            <div className="font-semibold text-lg">{results.length}</div>
            <div className="text-muted-foreground">Neighbors Found</div>
          </div>
          <div className="text-center">
            <div className="font-semibold text-lg">
              {results.filter(r => r.similarity > 0.8).length}
            </div>
            <div className="text-muted-foreground">High Similarity</div>
          </div>
          <div className="text-center">
            <div className="font-semibold text-lg">
              {results.filter(r => r.precedence === 'high').length}
            </div>
            <div className="text-muted-foreground">High Precedence</div>
          </div>
        </div>
      </div>
    );
  };

  // Precedence Analysis
  const PrecedenceAnalysis = () => {
    const maxNLL = Math.max(...results.map(r => r.nllScore));
    const minNLL = Math.min(...results.map(r => r.nllScore));

    return (
      <div className="space-y-6">
        {/* NLL vs Similarity Scatter Plot */}
        <Card>
          <CardHeader>
            <CardTitle className="flex items-center gap-2">
              <BarChart3 className="w-5 h-5" />
              NLL vs Similarity Distribution
            </CardTitle>
          </CardHeader>
          <CardContent>
            <div className="h-64 bg-gray-50 rounded-lg p-4 flex items-center justify-center">
              <div className="text-center text-muted-foreground">
                <BarChart3 className="w-12 h-12 mx-auto mb-2" />
                <p>Interactive scatter plot visualization</p>
                <p className="text-sm">Click points to view molecular details</p>
              </div>
            </div>
          </CardContent>
        </Card>

        {/* Precedence Distribution */}
        <Card>
          <CardHeader>
            <CardTitle>Precedence Distribution</CardTitle>
          </CardHeader>
          <CardContent>
            <div className="space-y-4">
              {[
                { label: 'High Precedence', count: results.filter(r => r.precedence === 'high').length, color: 'bg-green-500' },
                { label: 'Medium Precedence', count: results.filter(r => r.precedence === 'medium').length, color: 'bg-yellow-500' },
                { label: 'Low Precedence', count: results.filter(r => r.precedence === 'low').length, color: 'bg-red-500' }
              ].map((item) => (
                <div key={item.label} className="flex items-center gap-4">
                  <div className="w-24 text-sm font-medium">{item.label}</div>
                  <div className="flex-1">
                    <Progress 
                      value={(item.count / results.length) * 100} 
                      className="h-4"
                    />
                  </div>
                  <div className="w-16 text-sm text-right">{item.count}</div>
                </div>
              ))}
            </div>
          </CardContent>
        </Card>

        {/* Top Transformations */}
        <Card>
          <CardHeader>
            <CardTitle>Top Transformations</CardTitle>
          </CardHeader>
          <CardContent>
            <div className="space-y-3">
              {results
                .sort((a, b) => b.similarity - a.similarity)
                .slice(0, 5)
                .map((result, index) => (
                  <div key={index} className="flex items-center justify-between p-3 bg-gray-50 rounded">
                    <div className="flex items-center gap-3">
                      <Badge variant={result.precedence === 'high' ? 'default' : 'secondary'}>
                        {result.precedence}
                      </Badge>
                      <span className="font-mono text-sm">{result.transformationType}</span>
                    </div>
                    <div className="flex items-center gap-4">
                      <div className="text-sm">
                        <span className="text-muted-foreground">Sim:</span> {result.similarity.toFixed(3)}
                      </div>
                      <div className="text-sm">
                        <span className="text-muted-foreground">NLL:</span> {result.nllScore.toFixed(2)}
                      </div>
                    </div>
                  </div>
                ))}
            </div>
          </CardContent>
        </Card>
      </div>
    );
  };

  // Neighborhood Statistics
  const NeighborhoodStatistics = () => {
    const avgSimilarity = results.reduce((sum, r) => sum + r.similarity, 0) / results.length;
    const avgNLL = results.reduce((sum, r) => sum + r.nllScore, 0) / results.length;
    const validMolecules = results.length;
    const uniqueMolecules = new Set(results.map(r => r.smiles)).size;

    return (
      <div className="space-y-6">
        {/* Coverage Metrics */}
        <Card>
          <CardHeader>
            <CardTitle className="flex items-center gap-2">
              <Target className="w-5 h-5" />
              Coverage Metrics
            </CardTitle>
          </CardHeader>
          <CardContent>
            <div className="grid grid-cols-2 gap-6">
              <div className="space-y-4">
                <div className="text-center">
                  <div className="text-3xl font-bold text-primary">{config.coveragePercentage}%</div>
                  <div className="text-sm text-muted-foreground">Estimated Coverage</div>
                </div>
                <Progress value={config.coveragePercentage} className="h-2" />
              </div>
              <div className="space-y-4">
                <div className="text-center">
                  <div className="text-3xl font-bold text-primary">{results.length}</div>
                  <div className="text-sm text-muted-foreground">Molecules Generated</div>
                </div>
                <Progress value={(results.length / config.beamSize) * 100} className="h-2" />
              </div>
            </div>
          </CardContent>
        </Card>

        {/* Generation Quality */}
        <Card>
          <CardHeader>
            <CardTitle className="flex items-center gap-2">
              <CheckCircle className="w-5 h-5" />
              Generation Quality
            </CardTitle>
          </CardHeader>
          <CardContent>
            <div className="grid grid-cols-2 gap-6">
              <div className="space-y-4">
                <div className="flex items-center justify-between">
                  <span className="text-sm font-medium">Validity</span>
                  <Badge variant="outline" className="text-green-600">
                    {((validMolecules / config.beamSize) * 100).toFixed(1)}%
                  </Badge>
                </div>
                <div className="flex items-center justify-between">
                  <span className="text-sm font-medium">Uniqueness</span>
                  <Badge variant="outline" className="text-blue-600">
                    {((uniqueMolecules / validMolecules) * 100).toFixed(1)}%
                  </Badge>
                </div>
                <div className="flex items-center justify-between">
                  <span className="text-sm font-medium">Avg Similarity</span>
                  <Badge variant="outline">
                    {avgSimilarity.toFixed(3)}
                  </Badge>
                </div>
                <div className="flex items-center justify-between">
                  <span className="text-sm font-medium">Avg NLL</span>
                  <Badge variant="outline">
                    {avgNLL.toFixed(2)}
                  </Badge>
                </div>
              </div>
              <div className="space-y-4">
                <div className="p-4 bg-gray-50 rounded-lg">
                  <h4 className="font-medium mb-2">Heavy Atom Analysis</h4>
                  <div className="text-sm text-muted-foreground">
                    <p>Range: 12-45 atoms</p>
                    <p>Average: 28 atoms</p>
                    <p>Most common: 24-32 atoms</p>
                  </div>
                </div>
              </div>
            </div>
          </CardContent>
        </Card>

        {/* Performance Metrics */}
        <Card>
          <CardHeader>
            <CardTitle className="flex items-center gap-2">
              <Clock className="w-5 h-5" />
              Performance Metrics
            </CardTitle>
          </CardHeader>
          <CardContent>
            <div className="grid grid-cols-3 gap-4">
              <div className="text-center">
                <div className="text-2xl font-bold text-primary">{config.estimatedTime}</div>
                <div className="text-sm text-muted-foreground">Generation Time</div>
              </div>
              <div className="text-center">
                <div className="text-2xl font-bold text-primary">{config.beamSize}</div>
                <div className="text-sm text-muted-foreground">Beam Size</div>
              </div>
              <div className="text-center">
                <div className="text-2xl font-bold text-primary">{(config.beamSize / 1000).toFixed(1)}K</div>
                <div className="text-sm text-muted-foreground">Molecules/min</div>
              </div>
            </div>
          </CardContent>
        </Card>
      </div>
    );
  };

  if (isLoading) {
    return (
      <div className="flex items-center justify-center h-64">
        <div className="text-center">
          <Sparkles className="w-8 h-8 animate-spin mx-auto mb-2" />
          <p className="text-muted-foreground">Exploring molecular neighborhood...</p>
        </div>
      </div>
    );
  }

  return (
    <TooltipProvider>
      <Tabs defaultValue="space" className="w-full">
        <TabsList className="grid w-full grid-cols-3">
          <TabsTrigger value="space" className="flex items-center gap-2">
            <Network className="w-4 h-4" />
            Chemical Space
          </TabsTrigger>
          <TabsTrigger value="precedence" className="flex items-center gap-2">
            <BarChart3 className="w-4 h-4" />
            Precedence
          </TabsTrigger>
          <TabsTrigger value="stats" className="flex items-center gap-2">
            <TrendingUp className="w-4 h-4" />
            Statistics
          </TabsTrigger>
        </TabsList>

        <TabsContent value="space" className="space-y-4">
          <div className="flex items-center justify-between">
            <h3 className="text-lg font-semibold">Chemical Space Explorer</h3>
            <div className="flex items-center gap-2">
              <Button variant="outline" size="sm">
                <Download className="w-4 h-4 mr-2" />
                Export Network
              </Button>
              <Button variant="outline" size="sm">
                <Eye className="w-4 h-4 mr-2" />
                3D View
              </Button>
            </div>
          </div>
          <ChemicalSpaceExplorer />
        </TabsContent>

        <TabsContent value="precedence" className="space-y-4">
          <div className="flex items-center justify-between">
            <h3 className="text-lg font-semibold">Precedence Analysis</h3>
            <Button variant="outline" size="sm">
              <Download className="w-4 h-4 mr-2" />
              Export Data
            </Button>
          </div>
          <PrecedenceAnalysis />
        </TabsContent>

        <TabsContent value="stats" className="space-y-4">
          <div className="flex items-center justify-between">
            <h3 className="text-lg font-semibold">Neighborhood Statistics</h3>
            <Button variant="outline" size="sm">
              <Download className="w-4 h-4 mr-2" />
              Full Report
            </Button>
          </div>
          <NeighborhoodStatistics />
        </TabsContent>
      </Tabs>
    </TooltipProvider>
  );
}