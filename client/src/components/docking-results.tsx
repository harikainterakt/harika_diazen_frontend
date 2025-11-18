import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Progress } from "@/components/ui/progress";
import { Separator } from "@/components/ui/separator";
import { Target, Download, AlertCircle, CheckCircle2, XCircle } from "lucide-react";
import { Tooltip, TooltipContent, TooltipProvider, TooltipTrigger } from "@/components/ui/tooltip";

interface DockingResult {
  target: string;
  targetId: number;
  pdbId: string;
  score: number;
  affinity: number;
  confidence: string;
  interactions: string[];
}

interface DockingResultsProps {
  results: DockingResult[];
  isLoading?: boolean;
  onDownloadPose?: (targetId: number) => void;
}

export default function DockingResults({ results, isLoading = false, onDownloadPose }: DockingResultsProps) {
  const getDockingScoreColor = (score: number) => {
    if (score < -9) return "text-green-600 bg-green-50 border-green-200";
    if (score < -7) return "text-yellow-600 bg-yellow-50 border-yellow-200";
    if (score < -5) return "text-orange-600 bg-orange-50 border-orange-200";
    return "text-red-600 bg-red-50 border-red-200";
  };

  const getConfidenceIcon = (confidence: string) => {
    switch (confidence) {
      case "high": return <CheckCircle2 className="w-4 h-4 text-green-500" />;
      case "medium": return <AlertCircle className="w-4 h-4 text-yellow-500" />;
      case "low": return <XCircle className="w-4 h-4 text-red-500" />;
      default: return <AlertCircle className="w-4 h-4 text-gray-500" />;
    }
  };

  const getBindingAffinityUnit = (affinity: number) => {
    if (affinity < 1) return `${(affinity * 1000).toFixed(1)} pM`;
    if (affinity < 1000) return `${affinity.toFixed(1)} nM`;
    if (affinity < 1000000) return `${(affinity / 1000).toFixed(1)} μM`;
    return `${(affinity / 1000000).toFixed(1)} mM`;
  };

  const getScoreDescription = (score: number) => {
    if (score < -10) return "Exceptional binding";
    if (score < -9) return "Excellent binding";
    if (score < -7) return "Good binding";
    if (score < -5) return "Moderate binding";
    return "Weak binding";
  };

  if (isLoading) {
    return (
      <Card>
        <CardHeader>
          <CardTitle className="flex items-center gap-2">
            <Target className="w-5 h-5" />
            Docking Results
          </CardTitle>
          <CardDescription>Computing docking scores...</CardDescription>
        </CardHeader>
        <CardContent>
          <div className="space-y-4">
            <Progress value={65} className="w-full" />
            <p className="text-sm text-muted-foreground text-center">
              Calculating binding affinities and poses...
            </p>
          </div>
        </CardContent>
      </Card>
    );
  }

  if (!results || results.length === 0) {
    return (
      <Card>
        <CardHeader>
          <CardTitle className="flex items-center gap-2">
            <Target className="w-5 h-5" />
            Docking Results
          </CardTitle>
          <CardDescription>
            No docking results available. Enable docking to see binding predictions.
          </CardDescription>
        </CardHeader>
      </Card>
    );
  }

  return (
    <Card className="w-full">
      <CardHeader>
        <CardTitle className="flex items-center gap-2">
          <Target className="w-5 h-5" />
          Docking Results
        </CardTitle>
        <CardDescription>
          Binding predictions for {results.length} protein target{results.length > 1 ? 's' : ''}
        </CardDescription>
      </CardHeader>
      
      <CardContent>
        <div className="space-y-4">
          {results.map((result, index) => (
            <div key={`${result.targetId}-${index}`} className="border rounded-lg p-4 space-y-4">
              {/* Target Header */}
              <div className="flex items-center justify-between">
                <div className="flex items-center gap-3">
                  <div>
                    <h3 className="font-semibold">{result.target}</h3>
                    <div className="flex items-center gap-2 mt-1">
                      <Badge variant="outline" className="text-xs">
                        {result.pdbId}
                      </Badge>
                      <div className="flex items-center gap-1">
                        {getConfidenceIcon(result.confidence)}
                        <span className="text-sm text-muted-foreground">
                          {result.confidence} confidence
                        </span>
                      </div>
                    </div>
                  </div>
                </div>
                
                {onDownloadPose && (
                  <TooltipProvider>
                    <Tooltip>
                      <TooltipTrigger asChild>
                        <Button
                          variant="outline"
                          size="sm"
                          onClick={() => onDownloadPose(result.targetId)}
                        >
                          <Download className="w-4 h-4" />
                        </Button>
                      </TooltipTrigger>
                      <TooltipContent>
                        <p>Download docking pose</p>
                      </TooltipContent>
                    </Tooltip>
                  </TooltipProvider>
                )}
              </div>

              {/* Scoring Results */}
              <div className="grid grid-cols-2 gap-4">
                <div className="space-y-2">
                  <div className="flex items-center justify-between">
                    <span className="text-sm font-medium">Docking Score</span>
                    <Badge className={getDockingScoreColor(result.score)}>
                      {result.score} kcal/mol
                    </Badge>
                  </div>
                  <p className="text-xs text-muted-foreground">
                    {getScoreDescription(result.score)}
                  </p>
                </div>
                
                <div className="space-y-2">
                  <div className="flex items-center justify-between">
                    <span className="text-sm font-medium">Binding Affinity</span>
                    <Badge variant="secondary">
                      {getBindingAffinityUnit(result.affinity)}
                    </Badge>
                  </div>
                  <p className="text-xs text-muted-foreground">
                    Estimated K<sub>d</sub> value
                  </p>
                </div>
              </div>

              {/* Interactions */}
              {result.interactions && result.interactions.length > 0 && (
                <>
                  <Separator />
                  <div className="space-y-2">
                    <span className="text-sm font-medium">Key Interactions</span>
                    <div className="flex flex-wrap gap-2">
                      {result.interactions.map((interaction, idx) => (
                        <Badge key={idx} variant="outline" className="text-xs">
                          {interaction}
                        </Badge>
                      ))}
                    </div>
                  </div>
                </>
              )}

              {/* Visual Score Indicator */}
              <div className="space-y-2">
                <div className="flex items-center justify-between text-xs">
                  <span>Binding Strength</span>
                  <span>{Math.abs(result.score).toFixed(1)} kcal/mol</span>
                </div>
                <div className="w-full bg-gray-200 rounded-full h-2">
                  <div
                    className={`h-2 rounded-full ${
                      result.score < -9 ? 'bg-green-500' :
                      result.score < -7 ? 'bg-yellow-500' :
                      result.score < -5 ? 'bg-orange-500' : 'bg-red-500'
                    }`}
                    style={{
                      width: `${Math.min(100, Math.max(5, (Math.abs(result.score) / 12) * 100))}%`
                    }}
                  />
                </div>
              </div>
            </div>
          ))}
        </div>

        {/* Summary Statistics */}
        {results.length > 1 && (
          <div className="mt-6 p-4 bg-muted rounded-lg">
            <h4 className="font-medium mb-3">Summary Statistics</h4>
            <div className="grid grid-cols-3 gap-4 text-sm">
              <div className="text-center">
                <div className="font-semibold">
                  {Math.min(...results.map(r => r.score)).toFixed(1)}
                </div>
                <div className="text-muted-foreground">Best Score</div>
              </div>
              <div className="text-center">
                <div className="font-semibold">
                  {(results.reduce((sum, r) => sum + r.score, 0) / results.length).toFixed(1)}
                </div>
                <div className="text-muted-foreground">Average Score</div>
              </div>
              <div className="text-center">
                <div className="font-semibold">
                  {results.filter(r => r.confidence === 'high').length}
                </div>
                <div className="text-muted-foreground">High Confidence</div>
              </div>
            </div>
          </div>
        )}
      </CardContent>
    </Card>
  );
}