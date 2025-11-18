import { Card, CardContent } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { FlaskConical, RotateCcw, Save, Loader2 } from "lucide-react";
import { useEffect } from "react";

interface GenerationControlsProps {
  isGenerating: boolean;
  canGenerate: boolean;
  onGenerate: () => void;
  onReset: () => void;
  onSaveConfig: () => void;
}

export default function GenerationControls({
  isGenerating,
  canGenerate,
  onGenerate,
  onReset,
  onSaveConfig,
}: GenerationControlsProps) {
  // Keyboard shortcuts
  useEffect(() => {
    const handleKeyDown = (e: KeyboardEvent) => {
      if ((e.ctrlKey || e.metaKey) && e.key === "Enter") {
        e.preventDefault();
        if (canGenerate && !isGenerating) {
          onGenerate();
        }
      }
    };

    document.addEventListener("keydown", handleKeyDown);
    return () => document.removeEventListener("keydown", handleKeyDown);
  }, [canGenerate, isGenerating, onGenerate]);

  return (
    <Card className="shadow-sm">
      <CardContent className="p-4 md:p-6">
        <div className="space-y-3 md:space-y-4">
          <Button
            onClick={onGenerate}
            disabled={!canGenerate || isGenerating}
            className="w-full bg-primary hover:bg-primary/90 text-white font-semibold py-3 px-4 h-12 transition-colors duration-200 flex items-center justify-center space-x-2"
            size="lg"
            data-testid="button-generate"
          >
            {isGenerating ? (
              <>
                <Loader2 className="w-5 h-5 animate-spin" />
                <span>Generating...</span>
              </>
            ) : (
              <>
                <FlaskConical className="w-5 h-5" />
                <span>Generate Molecules</span>
              </>
            )}
          </Button>
          
          <div className="flex gap-2 md:gap-3">
            <Button
              onClick={onReset}
              variant="outline"
              className="flex-1 font-medium h-11"
              disabled={isGenerating}
              data-testid="button-reset"
            >
              <RotateCcw className="w-4 h-4 mr-2" />
              <span className="hidden sm:inline">Reset All</span>
              <span className="sm:hidden">Reset</span>
            </Button>
            <Button
              onClick={onSaveConfig}
              variant="outline"
              className="flex-1 font-medium h-11"
              disabled={isGenerating}
              data-testid="button-save-config"
            >
              <Save className="w-4 h-4 mr-2" />
              <span className="hidden sm:inline">Save Config</span>
              <span className="sm:hidden">Save</span>
            </Button>
          </div>
        </div>
        
        {canGenerate && (
          <p className="text-xs text-muted-foreground text-center mt-2">
            Press Ctrl+Enter to generate
          </p>
        )}
      </CardContent>
    </Card>
  );
}
