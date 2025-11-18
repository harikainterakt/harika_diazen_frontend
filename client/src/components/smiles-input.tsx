import { useState, useCallback } from "react";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Button } from "@/components/ui/button";
import { Label } from "@/components/ui/label";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Check, X, ChevronDown, Database } from "lucide-react";
import { useMutation } from "@tanstack/react-query";
import { apiRequest } from "@/lib/queryClient";
import { useToast } from "@/hooks/use-toast";
import { ALL_MOLECULES, MOLECULE_CATEGORIES } from "@/lib/smiles-examples";
import MolecularProperties from "./molecular-properties";
import {API_ENDPOINTS} from "../config"
interface MolecularProperties {
  molecularWeight: number;
  logP: number;
  tpsa: number;
  hbd: number;
  hba: number;
}

interface SmilesInputProps {
  currentSmiles: string;
  isValid: boolean;
  properties: MolecularProperties;
  onSmilesChange: (smiles: string) => void;
  onValidationChange: (isValid: boolean) => void;
  onPropertiesChange: (properties: MolecularProperties) => void;
}

export default function SmilesInput({
  currentSmiles,
  isValid,
  properties,
  onSmilesChange,
  onValidationChange,
  onPropertiesChange,
}: SmilesInputProps) {
  const [inputValue, setInputValue] = useState(currentSmiles);
  const [selectedCategory, setSelectedCategory] = useState<string>("common_drugs");
  const { toast } = useToast();

  const validateSmilesMutation = useMutation({
    mutationFn: async (smiles: string) => {
      const response = await apiRequest("POST", API_ENDPOINTS.VALIDATE_SMILES, { smiles });
      return response.json();
    },
    onSuccess: (data) => {
      onValidationChange(data.valid);
      if (data.valid && data.properties) {
        onPropertiesChange(data.properties);
      }
    },
    onError: (error) => {
      onValidationChange(false);
      toast({
        title: "Validation Error",
        description: error.message,
        variant: "destructive",
      });
    },
  });

  const debouncedValidate = useCallback(
    debounce((smiles: string) => {
      if (smiles.trim()) {
        validateSmilesMutation.mutate(smiles);
      }
    }, 300),
    [validateSmilesMutation]
  );

  const handleInputChange = (value: string) => {
    setInputValue(value);
    onSmilesChange(value);
    debouncedValidate(value);
  };

  const handleExampleClick = (exampleSmiles: string) => {
    setInputValue(exampleSmiles);
    onSmilesChange(exampleSmiles);
    validateSmilesMutation.mutate(exampleSmiles);
  };

  const filteredMolecules = ALL_MOLECULES.filter(mol => 
    selectedCategory === "all" || mol.category === selectedCategory
  );

  return (
    <Card className="shadow-sm">
      <CardHeader className="p-4 md:p-6">
        <CardTitle className="text-base md:text-lg">SMILES Input</CardTitle>
      </CardHeader>
      <CardContent className="space-y-3 md:space-y-4 p-4 md:p-6">
        <div className="relative">
          <Label htmlFor="smiles-input" className="text-sm font-medium text-muted-foreground">
            Enter SMILES Notation
          </Label>
          <div className="relative mt-2">
            <Input
              id="smiles-input"
              type="text"
              value={inputValue}
              onChange={(e) => handleInputChange(e.target.value)}
              placeholder="Enter SMILES notation..."
              className={`pr-12 ${!isValid && inputValue ? "border-red-500" : ""}`}
            />
            <div className="absolute inset-y-0 right-0 flex items-center pr-3">
              {validateSmilesMutation.isPending ? (
                <div className="w-5 h-5 border-2 border-primary border-t-transparent rounded-full animate-spin" />
              ) : isValid ? (
                <Check className="w-5 h-5 text-green-500" />
              ) : inputValue ? (
                <X className="w-5 h-5 text-red-500" />
              ) : null}
            </div>
          </div>
        </div>

        <div className="space-y-3">
          <div className="flex items-center gap-2">
            <Label className="text-sm font-medium">
              Molecule Library
            </Label>
            <Database className="w-4 h-4 text-muted-foreground" />
          </div>
          
          <Select value={selectedCategory} onValueChange={setSelectedCategory}>
            <SelectTrigger className="w-full">
              <SelectValue placeholder="Select molecule category" />
            </SelectTrigger>
            <SelectContent>
              <SelectItem value="all">All Molecules</SelectItem>
              {Object.entries(MOLECULE_CATEGORIES).map(([key, label]) => (
                <SelectItem key={key} value={key}>
                  {label}
                </SelectItem>
              ))}
            </SelectContent>
          </Select>

          <div className="flex flex-wrap gap-2 max-h-32 overflow-y-auto">
            {filteredMolecules.map((example) => (
              <Button
                key={example.name}
                variant={currentSmiles === example.smiles ? "default" : "outline"}
                size="sm"
                onClick={() => handleExampleClick(example.smiles)}
                className="text-xs"
                title={example.description}
              >
                {example.name}
              </Button>
            ))}
          </div>
        </div>

        <MolecularProperties properties={properties} />
      </CardContent>
    </Card>
  );
}

function debounce<T extends (...args: any[]) => any>(
  func: T,
  wait: number
): (...args: Parameters<T>) => void {
  let timeout: NodeJS.Timeout;
  return (...args: Parameters<T>) => {
    clearTimeout(timeout);
    timeout = setTimeout(() => func(...args), wait);
  };
}
