import { useState, useMemo, useRef, useEffect } from "react";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Slider } from "@/components/ui/slider";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { X, Plus, Search, Settings2 } from "lucide-react";
import { useQuery, useMutation } from "@tanstack/react-query";
import { apiRequest, queryClient } from "@/lib/queryClient";
import { CustomProperty, InsertCustomProperty } from "@shared/schema";
import CustomPropertyDialog from "./custom-property-dialog";
import { useToast } from "@/hooks/use-toast";
import { API_ENDPOINTS } from "../config";
import debounce from "lodash.debounce";



interface PropertyDefinition {
  id: string;
  name: string;
  description: string;
  unit?: string;
  hasRange: boolean;
  rangeMin?: number;
  rangeMax?: number;
  rangeStep?: number;
  currentValue?: number;
}

const availableProperties: PropertyDefinition[] = [
  // Core Drug-like Properties
  {
    id: "molecularWeight",
    name: "MW (Molecular Weight)",
    description: "Core Drug-like - Molecular weight • Suggested: 200–500 Da (ideal <450)",
    unit: "Da",
    hasRange: true,
    rangeMin: 200,
    rangeMax: 500,
    rangeStep: 10,
  },
  {
    id: "logP",
    name: "LogP (Lipophilicity)",
    description: "Core Drug-like - Partition coefficient • Suggested: 0–5 (sweet spot: 1–3)",
    unit: "",
    hasRange: true,
    rangeMin: 0,
    rangeMax: 5,
    rangeStep: 0.1,
  },
  {
    id: "logD",
    name: "LogD (Distribution Coefficient)",
    description: "Core Drug-like - pH-dependent lipophilicity • Suggested: -1–3 (at pH 7.4)",
    unit: "",
    hasRange: true,
    rangeMin: -1,
    rangeMax: 3,
    rangeStep: 0.1,
  },
  {
    id: "tpsa",
    name: "TPSA",
    description: "Core Drug-like - Topological Polar Surface Area • Suggested: 20–100 Ų (CNS <70 Ų)",
    unit: "Ų",
    hasRange: true,
    rangeMin: 20,
    rangeMax: 100,
    rangeStep: 5,
  },
  {
    id: "hbd",
    name: "HBD (H-Bond Donors)",
    description: "Core Drug-like - Hydrogen Bond Donors • Suggested: 0–3 (avoid >5)",
    unit: "",
    hasRange: true,
    rangeMin: 0,
    rangeMax: 3,
    rangeStep: 1,
  },
  {
    id: "hba",
    name: "HBA (H-Bond Acceptors)",
    description: "Core Drug-like - Hydrogen Bond Acceptors • Suggested: 2–7 (avoid >10)",
    unit: "",
    hasRange: true,
    rangeMin: 2,
    rangeMax: 7,
    rangeStep: 1,
  },
  
  // ADMET Properties
  {
    id: "solubility",
    name: "Solubility (LogS)",
    description: "ADMET - Aqueous solubility",
    unit: "LogS",
    hasRange: true,
    rangeMin: -6,
    rangeMax: 0,
    rangeStep: 0.5,
  },
  {
    id: "caco2",
    name: "Caco-2 Permeability",
    description: "ADMET - Intestinal absorption measure",
    hasRange: false,
  },
  {
    id: "bbb",
    name: "BBB Penetration",
    description: "ADMET - Blood-brain barrier permeability",
    hasRange: false,
  },
  {
    id: "herg",
    name: "hERG Inhibition",
    description: "ADMET - Cardiac toxicity risk",
    hasRange: false,
  },
  {
    id: "cyp450",
    name: "CYP450 Inhibition",
    description: "ADMET - Drug-drug interaction potential",
    hasRange: false,
  },
  {
    id: "ppb",
    name: "Plasma Protein Binding",
    description: "ADMET - Free drug concentration",
    unit: "%",
    hasRange: true,
    rangeMin: 0,
    rangeMax: 100,
    rangeStep: 5,
  },
  {
    id: "halfLife",
    name: "Half-life (T½)",
    description: "ADMET - Drug elimination rate",
    unit: "h",
    hasRange: true,
    rangeMin: 0,
    rangeMax: 24,
    rangeStep: 1,
  },
  {
    id: "bioavailability",
    name: "Bioavailability (%F)",
    description: "ADMET - Oral absorption efficiency",
    unit: "%",
    hasRange: true,
    rangeMin: 0,
    rangeMax: 100,
    rangeStep: 5,
  },
  
  // Structural Properties
  {
    id: "rotatableBonds",
    name: "Rotatable Bonds",
    description: "Structural - Molecular flexibility measure",
    unit: "",
    hasRange: true,
    rangeMin: 0,
    rangeMax: 10,
    rangeStep: 1,
  },
  {
    id: "aromaticRings",
    name: "Aromatic Rings",
    description: "Structural - Count of aromatic systems",
    unit: "",
    hasRange: true,
    rangeMin: 0,
    rangeMax: 5,
    rangeStep: 1,
  },
  {
    id: "fsp3",
    name: "Fsp³ (Fraction sp³)",
    description: "Structural - 3D complexity measure",
    unit: "",
    hasRange: true,
    rangeMin: 0,
    rangeMax: 1,
    rangeStep: 0.1,
  },
  {
    id: "chiralCenters",
    name: "Chiral Centers",
    description: "Structural - Stereochemical complexity",
    unit: "",
    hasRange: true,
    rangeMin: 0,
    rangeMax: 10,
    rangeStep: 1,
  },
  {
    id: "ringCount",
    name: "Ring Count",
    description: "Structural - Total number of rings",
    unit: "",
    hasRange: true,
    rangeMin: 0,
    rangeMax: 10,
    rangeStep: 1,
  },
  {
    id: "largestRing",
    name: "Largest Ring Size",
    description: "Structural - Macrocycle detection",
    unit: "",
    hasRange: true,
    rangeMin: 3,
    rangeMax: 20,
    rangeStep: 1,
  },
  
  // Synthetic Feasibility
  {
    id: "saScore",
    name: "SA Score",
    description: "Synthetic Feasibility - Synthetic accessibility (1-10)",
    unit: "",
    hasRange: true,
    rangeMin: 1,
    rangeMax: 10,
    rangeStep: 0.5,
  },
  {
    id: "retrosyntheticScore",
    name: "Retrosynthetic Score",
    description: "Synthetic Feasibility - Ease of synthesis planning",
    hasRange: false,
  },
  {
    id: "complexityScore",
    name: "Complexity Score",
    description: "Synthetic Feasibility - Molecular complexity",
    hasRange: false,
  },
  {
    id: "mce18",
    name: "MCE-18",
    description: "Synthetic Feasibility - Medicinal chemistry evolution score",
    hasRange: false,
  },
  
  // Safety & Toxicity
  {
    id: "ames",
    name: "AMES Mutagenicity",
    description: "Safety - Genotoxicity prediction",
    hasRange: false,
  },
  {
    id: "pains",
    name: "PAINS Alerts",
    description: "Safety - Pan-assay interference compounds",
    hasRange: false,
  },
  {
    id: "reactiveGroups",
    name: "Reactive Groups",
    description: "Safety - Potentially toxic substructures",
    hasRange: false,
  },
  {
    id: "skinSensitization",
    name: "Skin Sensitization",
    description: "Safety - Allergenic potential",
    hasRange: false,
  },
  {
    id: "ld50",
    name: "LD50",
    description: "Safety - Acute toxicity estimate",
    unit: "mg/kg",
    hasRange: true,
    rangeMin: 0,
    rangeMax: 5000,
    rangeStep: 100,
  },
  
  // Target-Specific Properties
  {
    id: "dockingScore",
    name: "Docking Score",
    description: "Target-Specific - Predicted binding affinity",
    unit: "kcal/mol",
    hasRange: true,
    rangeMin: -15,
    rangeMax: 0,
    rangeStep: 0.5,
  },
  {
    id: "selectivityIndex",
    name: "Selectivity Index",
    description: "Target-Specific - Target vs off-target ratio",
    unit: "",
    hasRange: true,
    rangeMin: 1,
    rangeMax: 1000,
    rangeStep: 10,
  },
  {
    id: "residenceTime",
    name: "Residence Time",
    description: "Target-Specific - Drug-target dissociation",
    unit: "min",
    hasRange: true,
    rangeMin: 0,
    rangeMax: 120,
    rangeStep: 5,
  },
  {
    id: "ic50",
    name: "IC50/EC50",
    description: "Target-Specific - Potency measures",
    unit: "nM",
    hasRange: true,
    rangeMin: 0.1,
    rangeMax: 10000,
    rangeStep: 1,
  },
  {
    id: "ki",
    name: "Ki/Kd",
    description: "Target-Specific - Binding affinity constants",
    unit: "nM",
    hasRange: true,
    rangeMin: 0.1,
    rangeMax: 10000,
    rangeStep: 1,
  },
  
  // Advanced Descriptors
  {
    id: "qed",
    name: "QED",
    description: "Advanced - Quantitative estimate of drug-likeness (0-1)",
    unit: "",
    hasRange: true,
    rangeMin: 0,
    rangeMax: 1,
    rangeStep: 0.05,
  },
  {
    id: "mpo",
    name: "MPO Score",
    description: "Advanced - Multi-parameter optimization",
    unit: "",
    hasRange: true,
    rangeMin: 0,
    rangeMax: 6,
    rangeStep: 0.5,
  },
  {
    id: "cnsMpo",
    name: "CNS MPO",
    description: "Advanced - CNS drug-likeness score",
    unit: "",
    hasRange: true,
    rangeMin: 0,
    rangeMax: 6,
    rangeStep: 0.5,
  },
  {
    id: "ligandEfficiency",
    name: "Ligand Efficiency",
    description: "Advanced - Potency per heavy atom",
    unit: "",
    hasRange: true,
    rangeMin: 0,
    rangeMax: 1,
    rangeStep: 0.05,
  },
  {
    id: "lipe",
    name: "LipE",
    description: "Advanced - Lipophilic efficiency (pIC50 - LogP)",
    unit: "",
    hasRange: true,
    rangeMin: 0,
    rangeMax: 10,
    rangeStep: 0.5,
  },
  
  // Physical Properties
  {
    id: "pka",
    name: "pKa",
    description: "Physical - Ionization constants",
    unit: "",
    hasRange: true,
    rangeMin: 0,
    rangeMax: 14,
    rangeStep: 0.5,
  },
  {
    id: "psa",
    name: "PSA",
    description: "Physical - Polar surface area",
    unit: "Ų",
    hasRange: true,
    rangeMin: 0,
    rangeMax: 200,
    rangeStep: 10,
  },
  {
    id: "refractivity",
    name: "Refractivity",
    description: "Physical - Molecular polarizability",
    hasRange: false,
  },
  {
    id: "volume",
    name: "Volume",
    description: "Physical - Van der Waals volume",
    unit: "ų",
    hasRange: true,
    rangeMin: 0,
    rangeMax: 1000,
    rangeStep: 50,
  },
  
  // Machine Learning Features
  {
    id: "ecfp",
    name: "ECFP Fingerprints",
    description: "ML Features - Extended connectivity fingerprints",
    hasRange: false,
  },
  {
    id: "maccs",
    name: "MACCS Keys",
    description: "ML Features - Structural keys (166 bits)",
    hasRange: false,
  },
  {
    id: "pharmacophore",
    name: "Pharmacophore Features",
    description: "ML Features - 3D binding patterns",
    hasRange: false,
  },
  {
    id: "graphDescriptors",
    name: "Graph Descriptors",
    description: "ML Features - Topology-based features",
    hasRange: false,
  },
  
  // Rule-Based Filters
  {
    id: "lipinski",
    name: "Lipinski's Rule of 5",
    description: "Rule Filter - Oral drug-likeness",
    hasRange: false,
  },
  {
    id: "veber",
    name: "Veber Rules",
    description: "Rule Filter - Oral bioavailability",
    hasRange: false,
  },
  {
    id: "reos",
    name: "REOS Filter",
    description: "Rule Filter - Rapid elimination of swill",
    hasRange: false,
  },
];

interface SelectedProperty {
  id: string;
  weight: number;
  min?: number;
  max?: number;
  rangeMin?: number;
  rangeMax?: number;
}

interface PropertyObjectivesSelectorProps {
  selectedProperties: SelectedProperty[];
  currentProperties: {
    molecularWeight: number;
    logP: number;
    tpsa: number;
    hbd: number;
    hba: number;
  };
  onPropertiesChange: (properties: SelectedProperty[]) => void;
}

export default function PropertyObjectivesSelector({
  selectedProperties,
  currentProperties,
  onPropertiesChange,
}: PropertyObjectivesSelectorProps) {
  const [searchQuery, setSearchQuery] = useState("");
  const [showSuggestions, setShowSuggestions] = useState(false);
  const [selectedSuggestionIndex, setSelectedSuggestionIndex] = useState(0);
  const [showCustomDialog, setShowCustomDialog] = useState(false);
  const [editingProperty, setEditingProperty] = useState<CustomProperty | undefined>();
  const [localRanges, setLocalRanges] = useState<Record<string, { min: number; max: number }>>({});

  const suggestionsRef = useRef<HTMLDivElement>(null);
  const inputRef = useRef<HTMLInputElement>(null);

  const { toast } = useToast();

 
  const { data: customPropertiesData = [] } = useQuery<CustomProperty[]>({
    queryKey: [API_ENDPOINTS.CUSTOM_PROPERTIES],
    queryFn: async () => {
      const res = await apiRequest("GET", API_ENDPOINTS.CUSTOM_PROPERTIES);
      return res.json();
    },
  });


//   const { data: allProperties = [] } = useQuery(
//   [API_ENDPOINTS.CUSTOM_PROPERTIES],
//   getQueryFn({ on401: "throw" })
// );

 

  const createCustomPropertyMutation = useMutation({
    mutationFn: async (property: InsertCustomProperty) => {
      const response = await apiRequest("POST", API_ENDPOINTS.CUSTOM_PROPERTIES, property);
      return response.json();
    },
    onSuccess: (data: CustomProperty) => {
      // ✅ Immediately update the cache to include the new property
      queryClient.setQueryData<CustomProperty[]>(
        [API_ENDPOINTS.CUSTOM_PROPERTIES],
        (old = []) => [...old, data]
      );

      // ✅ Optional: trigger backend refetch for sync
      queryClient.invalidateQueries({ queryKey: [API_ENDPOINTS.CUSTOM_PROPERTIES] });

      // // ✅ Create and add new property to selected list
      const newProperty: SelectedProperty = {
        id: `custom_${data.id}`,
        weight: 0.7,
        ...(data.hasRange && {
          min: data.rangeMin ?? 0,
          max: data.rangeMax ?? 1,
        }),
      };

       // ✅ Create and add new property to selected list
      // const newProperty: SelectedProperty = {
      //   id: `custom_${data.id}`,
      //   weight: 0.7,
      //   ...(data.hasRange && {
      //     rangeMin: data.rangeMin ?? 0,
      //     rangeMax: data.rangeMax ?? 1,
      //   }),
      // };

      onPropertiesChange([...selectedProperties, newProperty]);

      // ✅ Toast with correct name
      toast({
        title: "Custom Property Created",
        description: `Successfully created and added "${data.name}" to objectives.`,
      });

      // ✅ Close dialog
      setShowCustomDialog(false);
    },
    onError: (error: Error) => {
      toast({
        title: "Error",
        description: error.message || "Failed to create custom property",
        variant: "destructive",
      });
    },
  });






  // Convert custom properties to PropertyDefinition format
  const customPropertyDefs: PropertyDefinition[] = useMemo(() => {
    return customPropertiesData
      // .filter(cp => cp.isActive)
      .map(cp => ({
        id: `custom_${cp.id}`,
        name: cp.name,
        description: `${cp.category} - ${cp.description || "Custom property"}`,
        unit: cp.unit || "",
        hasRange: cp.hasRange,
        rangeMin: cp.rangeMin || 0,
        rangeMax: cp.rangeMax || 100,
        rangeStep: cp.rangeStep || 1,
      }));
  }, [customPropertiesData]);

  // Merge predefined and custom properties
  const allProperties = useMemo(() => {
    return [...availableProperties, ...customPropertyDefs];
  }, [customPropertyDefs]);

  const filteredProperties = useMemo(() => {
    if (!searchQuery.trim()) return [];
    
    const query = searchQuery.toLowerCase();
    return allProperties.filter(prop => 
      prop.name.toLowerCase().includes(query) ||
      prop.description.toLowerCase().includes(query)
    );
  }, [searchQuery, allProperties]);

  useEffect(() => {
    setSelectedSuggestionIndex(0);
  }, [filteredProperties]);



  // useEffect(() => {
  //   setLocalRanges(prev => ({
  //     ...prev,
  //     ...selectedProperties.reduce((acc, p) => {
  //       acc[p.id] = {
  //         min: p.min ?? (p as any).rangeMin ?? 0,
  //         max: p.max ?? (p as any).rangeMax ?? 1,
  //       };
  //       return acc;
  //     }, {} as Record<string, { min: number; max: number }>)
  //   }));
  // }, []); // only on mount

// 1️⃣ Sync localRanges whenever selectedProperties change, but keep user edits
  useEffect(() => {
    setLocalRanges(prev => {
      const updated: Record<string, { min: number; max: number }> = { ...prev };
      selectedProperties.forEach(p => {
        if (!updated[p.id]) {
          updated[p.id] = {
            min: p.min ?? p.rangeMin ?? 0,
            max: p.max ?? p.rangeMax ?? 1,
          };
        }
      });
      return updated;
    });
  }, [selectedProperties]);




  useEffect(() => {
    const handleClickOutside = (event: MouseEvent) => {
      if (
        suggestionsRef.current &&
        !suggestionsRef.current.contains(event.target as Node) &&
        inputRef.current &&
        !inputRef.current.contains(event.target as Node)
      ) {
        setShowSuggestions(false);
      }
    };

    document.addEventListener("mousedown", handleClickOutside);
    return () => document.removeEventListener("mousedown", handleClickOutside);
  }, []);

  const addProperty = (propertyDef: PropertyDefinition) => {
    if (selectedProperties.some(p => p.id === propertyDef.id)) return;

    const newProperty: SelectedProperty = {
      id: propertyDef.id,
      weight: 0.7,
      ...(propertyDef.hasRange && {
        min: Number(propertyDef.rangeMin ?? 0),
        max: Number(propertyDef.rangeMax ?? 1),
      }),
    };
    // const newProperty: SelectedProperty = {
    //   id: propertyDef.id,
    //   weight: 0.7,
    //   ...(propertyDef.hasRange && {
    //     rangeMin: Number(propertyDef.rangeMin ?? 0),
    //     rangeMax: Number(propertyDef.rangeMax ?? 1),
    //   }),
    // };

    onPropertiesChange([...selectedProperties, newProperty]);
    setSearchQuery("");
    setShowSuggestions(false);
    setSelectedSuggestionIndex(0);
  };

  const makeRangeValue = (propDef: PropertyDefinition, selectedProp: SelectedProperty) => {
    const min = Number(selectedProp.min ?? propDef.rangeMin ?? 0);
    const max = Number(selectedProp.max ?? propDef.rangeMax ?? min);
    return [min, max];
    };

  const handleKeyDown = (e: React.KeyboardEvent<HTMLInputElement>) => {
    if (!showSuggestions || filteredProperties.length === 0) return;

    switch (e.key) {
      case "ArrowDown":
        e.preventDefault();
        setSelectedSuggestionIndex((prev) => 
          prev < filteredProperties.length - 1 ? prev + 1 : prev
        );
        break;
      case "ArrowUp":
        e.preventDefault();
        setSelectedSuggestionIndex((prev) => (prev > 0 ? prev - 1 : prev));
        break;
      case "Enter":
        e.preventDefault();
        const selectedProp = filteredProperties[selectedSuggestionIndex];
        if (selectedProp && !selectedProperties.some(p => p.id === selectedProp.id)) {
          addProperty(selectedProp);
        }
        break;
      case "Escape":
        setShowSuggestions(false);
        break;
    }
  };

  const removeProperty = (propertyId: string) => {
    onPropertiesChange(selectedProperties.filter(p => p.id !== propertyId));
  };

  // Replace your existing updateProperty function with this
  // const updateProperty = (propertyId: string, updates: Partial<SelectedProperty>) => {
  //   onPropertiesChange(
  //     selectedProperties.map(p =>
  //       p.id === propertyId ? { ...p, ...updates } : p
  //     )
  //   );
  // };

  const updateCustomPropertyMutation = useMutation({
    mutationFn: async ({ id, data }: { id: number; 
      // data: InsertCustomProperty
      data: Partial<SelectedProperty>
     }) => {
      const response = await apiRequest(
        "PUT",
        `${API_ENDPOINTS.CUSTOM_PROPERTIES}/${id}`,
        data
      );
      return response.json();
    },

    onSuccess: (updated: CustomProperty) => {
      // ✅ Update cache: replace the old property with updated one
      queryClient.setQueryData<CustomProperty[]>(
        [API_ENDPOINTS.CUSTOM_PROPERTIES],
        (old = []) =>
          old.map((p) => (p.id === updated.id ? updated : p))
      );

      // Optional: ensure sync with backend
      queryClient.invalidateQueries({ queryKey: [API_ENDPOINTS.CUSTOM_PROPERTIES] });

      // ✅ Update selectedProperties list (if the property is selected)
      onPropertiesChange(
        selectedProperties.map((p) =>
          p.id === `custom_${updated.id}`
            ? {
                ...p,
                ...(updated.hasRange && {
                  min: updated.rangeMin ?? 0,
                  max: updated.rangeMax ?? 1,
                }),
              }
            : p
        )
      );

      toast({
        title: "Custom Property Updated",
        description: `Successfully updated "${updated.name}".`,
      });

      // Close the dialog
      setShowCustomDialog(false);
    },

    onError: (error: Error) => {
      toast({
        title: "Error",
        description: error.message || "Failed to update custom property",
        variant: "destructive",
      });
    },
  });



  function debounce<T extends (...args: any[]) => void>(func: T, delay: number) {
    let timer: NodeJS.Timeout;

    return (...args: Parameters<T>) => {
      clearTimeout(timer);
      timer = setTimeout(() => func(...args), delay);
    };
  }


  const debouncedBackendUpdate = debounce(
     (payload: { id: number; data: Partial<SelectedProperty> }) => {
      updateCustomPropertyMutation.mutate(payload);
    },
    500
  );



 

 // 2️⃣ UpdateProperty remains mostly the same
  const updateProperty = (propertyId: string, updates: Partial<SelectedProperty>) => {
    // Local slider feedback
    setLocalRanges(prev => ({
      ...prev,
      [propertyId]: { ...prev[propertyId], ...updates },
    }));

    // Update global selectedProperties state
    onPropertiesChange(
      selectedProperties.map(p => (p.id === propertyId ? { ...p, ...updates } : p))
    );

    // Backend update for custom properties
    if (propertyId.startsWith("custom_")) {
      const realId = Number(propertyId.replace("custom_", ""));
      const payload = {
        id: realId,
        data: {
          ...(updates.weight !== undefined && { weight: updates.weight }),
          ...(updates.min !== undefined && { rangeMin: updates.min }),
          ...(updates.max !== undefined && { rangeMax: updates.max }),
        },
      };
      debouncedBackendUpdate(payload);
    }
  };


   // const updateProperty = (propertyId: string, updates: Partial<SelectedProperty>) => {
  //   // 1. Update UI immediately
  //   onPropertiesChange(
  //     selectedProperties.map(p =>
  //       p.id === propertyId ? { ...p, ...updates } : p
  //     )
  //   );

  //   // 2. If it's a custom property → update backend too (debounced)
  //   if (propertyId.startsWith("custom_")) {
  //     const realId = Number(propertyId.replace("custom_", ""));

  //     const payload = {
  //       id: realId,
  //       data: {
  //         ...(updates.weight !== undefined && { weight: updates.weight }),
  //         // ...(updates.hasRange !== undefined && { hasRange: updates.hasRange }),
  //         ...(updates.min !== undefined && { rangeMin: updates.min }),
  //         ...(updates.max !== undefined && { rangeMax: updates.max }),
  //         // ...(updates.rangeStep !== undefined && { rangeStep: updates.rangeStep }),
  //       },
        
  //     };

  //     debouncedBackendUpdate(payload);
  //   }
  // };





  // const getCurrentValue = (propertyId: string): number | undefined => {
  //   const map: Record<string, number> = {
  //     molecularWeight: currentProperties.molecularWeight,
  //     logP: currentProperties.logP,
  //     tpsa: currentProperties.tpsa,
  //     hbd: currentProperties.hbd,
  //     hba: currentProperties.hba,
  //   };
  //   return map[propertyId];
  // };

  const getCurrentValue = (propertyId: string): number | undefined => {
    const standardProps: Record<string, number> = {
      molecularWeight: currentProperties.molecularWeight,
      logP: currentProperties.logP,
      tpsa: currentProperties.tpsa,
      hbd: currentProperties.hbd,
      hba: currentProperties.hba,
    };

    if (propertyId.startsWith("custom_")) {
      // For custom properties, you can show 0 or the weight from selectedProperties
      return selectedProperties.find(p => p.id === propertyId)?.weight;
    }

    return standardProps[propertyId];
  };

  // const handleSaveCustomProperty = (property: InsertCustomProperty) => {
  //   console.log("HANDLE SAVE CALLED!!!");
  //   if (editingProperty) {
  //     const realId = Number(String(editingProperty.id).replace("custom_", ""));

  //     console.log("🟦 Editing property:");
  //     console.log("  UI ID:", editingProperty.id);
  //     console.log("  Extracted real ID:", realId);
  //     console.log("  Data being sent:", property);

  //     updateCustomPropertyMutation.mutate({
  //       id: realId,
  //       data: property,
  //     });
  //   } else {
  //     console.log("creatingE CALLED!!!");
  //     createCustomPropertyMutation.mutate(property);
  //   }
  // };

  const handleSaveCustomProperty = (property: InsertCustomProperty) => {
    console.log("creatingE CALLED!!!");
    createCustomPropertyMutation.mutate(property);
  };

  // const handleSaveCustomProperty = (property: InsertCustomProperty) => {
  //   createCustomPropertyMutation.mutate(property);
  // };

  return (
    <div className="space-y-4">
      <div className="space-y-2">
        <div className="flex items-center justify-between">
          <Label className="text-sm font-medium">Search Property Objectives</Label>
          <Button
            variant="outline"
            size="sm"
            onClick={() => {
              setEditingProperty(undefined);
              setShowCustomDialog(true);
            }}
            className="h-8 gap-2"
            data-testid="button-manage-custom-properties"
          >
            <Settings2 className="w-4 h-4" />
            Custom Properties
          </Button>
        </div>
        <div className="relative">
          <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 w-4 h-4 text-muted-foreground" />
          <Input
            ref={inputRef}
            placeholder="Type to search properties (e.g., 'Molecular Weight', 'LogP')..."
            value={searchQuery}
            onChange={(e) => {
              setSearchQuery(e.target.value);
              setShowSuggestions(true);
            }}
            onFocus={() => setShowSuggestions(true)}
            onKeyDown={handleKeyDown}
            className="pl-9"
            data-testid="input-property-search"
          />
        </div>

        {showSuggestions && filteredProperties.length > 0 && (
          <div ref={suggestionsRef} className="border rounded-lg bg-background shadow-lg max-h-60 overflow-y-auto">
            {filteredProperties.map((prop, index) => {
              const isAlreadyAdded = selectedProperties.some(p => p.id === prop.id);
              const isSelected = index === selectedSuggestionIndex;
              
              return (
                <button
                  key={prop.id}
                  onClick={() => !isAlreadyAdded && addProperty(prop)}
                  disabled={isAlreadyAdded}
                  className={`w-full text-left p-3 transition-colors border-b last:border-b-0 ${
                    isAlreadyAdded ? 'opacity-50 cursor-not-allowed' : 'cursor-pointer'
                  } ${isSelected ? 'bg-muted' : 'hover:bg-muted'}`}
                  data-testid={`suggestion-${prop.id}`}
                >
                  <div className="flex items-center justify-between">
                    <div>
                      <div className="font-medium text-sm">{prop.name}</div>
                      <div className="text-xs text-muted-foreground">{prop.description}</div>
                    </div>
                    {isAlreadyAdded && (
                      <Badge variant="secondary" className="text-xs">Added</Badge>
                    )}
                  </div>
                </button>
              );
            })}
          </div>
        )}
      </div>

      {selectedProperties.length > 0 && (
        <div className="space-y-3">
          <Label className="text-sm font-medium">Selected Property Objectives ({selectedProperties.length})</Label>
          <div className="space-y-3 max-h-[600px] overflow-y-auto pr-1">
          {selectedProperties.map((selectedProp) => {
            // const propDef = allProperties.find(p => p.id === selectedProp.id);
            // if (!propDef) return null;
            let propDef = allProperties.find(p => p.id === selectedProp.id);

            if (!propDef) {
              // fallback so UI still shows the property
              propDef = {
                id: selectedProp.id,
                name: selectedProp.id,
                description: "",
                hasRange: selectedProp.min !== undefined || selectedProp.max !== undefined,
                unit: "",
                rangeMin: selectedProp.min ?? 0,
                rangeMax: selectedProp.max ?? 1,
                rangeStep: 1,
              };
            }

            const currentValue = getCurrentValue(selectedProp.id);

            return (
              <div key={selectedProp.id} className="p-4 bg-muted rounded-lg border" data-testid={`property-config-${selectedProp.id}`}>
                <div className="flex items-center justify-between mb-2">
                  <div className="flex-1">
                    <div className="flex items-center gap-2 mb-1">
                      <span className="text-sm font-medium">{propDef.name}</span>
                      {currentValue !== undefined && (
                        <span className="text-xs text-muted-foreground">
                          Current: {currentValue.toFixed(2)} {propDef.unit}
                        </span>
                      )}
                    </div>
                    <div className="text-xs text-muted-foreground">{propDef.description}</div>
                  </div>
                  <Button
                    variant="ghost"
                    size="sm"
                    onClick={() => removeProperty(selectedProp.id)}
                    className="h-6 w-6 p-0 flex-shrink-0"
                    data-testid={`button-remove-${selectedProp.id}`}
                  >
                    <X className="w-4 h-4" />
                  </Button>
                </div>

                <div className="space-y-3">
                  <div className="space-y-1">
                    <div className="flex items-center justify-between">
                      <span className="text-xs text-muted-foreground">Weight</span>
                      <span className="text-xs font-medium">{selectedProp.weight.toFixed(1)}</span>
                    </div>
                    {/* <Slider
                      value={[selectedProp.weight]}
                      onValueChange={(value) => updateProperty(selectedProp.id, "weight", value[0])}
                      max={1}
                      min={0}
                      step={0.1}
                      className="w-full"
                    /> */}
                    <Slider
                        value={[selectedProp.weight]}
                        onValueChange={(value) => updateProperty(selectedProp.id, { weight: value[0] })}
                        max={1}
                        min={0}
                        step={0.1}
                        className="w-full"
                      />
                  </div>

            {propDef.hasRange && (
            <div className="space-y-2">
              <div className="flex items-center justify-between">
                <span className="text-xs text-muted-foreground">Target Range</span>
                <span className="text-xs font-medium">
                  {selectedProp.min} - {selectedProp.max} {propDef.unit}
                </span>
              </div>


          {/* MIN slider */}
          <div className="space-y-1">
            <div className="flex items-center justify-between">
              <span className="text-xs text-muted-foreground">Min</span>
              <span className="text-xs font-medium">
                {localRanges[selectedProp.id]?.min ?? propDef.rangeMin}
                {propDef.unit}
              </span>
            </div>
            <Slider
              value={[localRanges[selectedProp.id]?.min ?? propDef.rangeMin ?? 0]}
              min={propDef.rangeMin ?? 0}
              max={propDef.rangeMax ?? 1}
              step={propDef.rangeStep ?? 1}
              className="w-full"
              onValueChange={(value) => {
                const minValue = Number(value[0]);
                const maxValue = localRanges[selectedProp.id]?.max ?? propDef.rangeMax ?? minValue;

                // Clamp and ensure min <= max
                const newMin = Math.max(propDef.rangeMin ?? -Infinity, Math.min(minValue, maxValue));

                setLocalRanges((prev) => ({
                  ...prev,
                  [selectedProp.id]: {
                    min: newMin,
                    max: maxValue,
                  },
                }));
              }}
              onValueCommit={() => {
                const range = localRanges[selectedProp.id];
                if (range) updateProperty(selectedProp.id, range);
              }}
            />
          </div>

          {/* MAX slider */}
          <div className="space-y-1">
            <div className="flex items-center justify-between">
              <span className="text-xs text-muted-foreground">Max</span>
              <span className="text-xs font-medium">
                {localRanges[selectedProp.id]?.max ?? propDef.rangeMax}
                {propDef.unit}
              </span>
            </div>
            <Slider
              value={[localRanges[selectedProp.id]?.max ?? propDef.rangeMax ?? (propDef.rangeMin ?? 0)]}
              min={propDef.rangeMin ?? 0}
              max={propDef.rangeMax ?? 1}
              step={propDef.rangeStep ?? 1}
              className="w-full"
              onValueChange={(value) => {
                const maxValue = Number(value[0]);
                const minValue = localRanges[selectedProp.id]?.min ?? propDef.rangeMin ?? maxValue;

                // Clamp and ensure max >= min
                const newMax = Math.min(propDef.rangeMax ?? Infinity, Math.max(maxValue, minValue));

                setLocalRanges((prev) => ({
                  ...prev,
                  [selectedProp.id]: {
                    min: minValue,
                    max: newMax,
                  },
                }));
              }}
              onValueCommit={() => {
                const range = localRanges[selectedProp.id];
                if (range) updateProperty(selectedProp.id, range);
              }}
            />
          </div>



              {/* MIN slider */}
              {/* <div className="space-y-1">
                <div className="flex items-center justify-between">
                  <span className="text-xs text-muted-foreground">Min</span>
                  <span className="text-xs font-medium">{selectedProp.min}{propDef.unit}</span>
                </div>
                <Slider
                  value={[Number(selectedProp.min ?? propDef.rangeMin ?? 0)]}
                  onValueChange={(value) => {
                    let minValue = Number(value[0]);
                    const maxValue = Number(selectedProp.max ?? propDef.rangeMax ?? minValue);

                    // clamp to allowed range
                    minValue = Math.max(minValue, propDef.rangeMin ?? -Infinity);
                    minValue = Math.min(minValue, propDef.rangeMax ?? Infinity);

                    // ensure min <= max (if min goes above max, raise max to match)
                    const newMin = minValue;
                    const newMax = newMin > maxValue ? newMin : maxValue;

                    updateProperty(selectedProp.id, { min: newMin, max: newMax });
                  }}
                  min={propDef.rangeMin ?? 0}
                  max={propDef.rangeMax ?? 1}
                  step={propDef.rangeStep ?? 1}
                  className="w-full"
                />
              </div> */}

              {/* MAX slider */}
              {/* <div className="space-y-1">
                <div className="flex items-center justify-between">
                  <span className="text-xs text-muted-foreground">Max</span>
                  <span className="text-xs font-medium">{selectedProp.max}{propDef.unit}</span>
                </div>
                  <Slider
                    value={[Number(selectedProp.max ?? propDef.rangeMax ?? (propDef.rangeMin ?? 0))]}
                    onValueChange={(value) => {
                      let maxValue = Number(value[0]);
                      const minValue = Number(selectedProp.min ?? propDef.rangeMin ?? maxValue);

                      // clamp to allowed range
                      maxValue = Math.min(maxValue, propDef.rangeMax ?? Infinity);
                      maxValue = Math.max(maxValue, propDef.rangeMin ?? -Infinity);

                      // ensure min <= max (if max goes below min, lower min to match)
                      const newMax = maxValue;
                      const newMin = newMax < minValue ? newMax : minValue;

                      updateProperty(selectedProp.id, { min: newMin, max: newMax });
                    }}
                    min={propDef.rangeMin ?? 0}
                    max={propDef.rangeMax ?? 1}
                    step={propDef.rangeStep ?? 1}
                    className="w-full"
                  />
                </div> */}



              </div>
            )}



              {!propDef.hasRange && (
                <p className="text-xs text-muted-foreground italic">
                  Model-based prediction (no range configuration)
                </p>
              )}
            </div>
          </div>
            );
          })}
          </div>
        </div>
      )}

      {selectedProperties.length === 0 && (
        <div className="text-center p-6 border-2 border-dashed rounded-lg">
          <Plus className="w-8 h-8 mx-auto text-muted-foreground mb-2" />
          <p className="text-sm text-muted-foreground">
            No properties selected. Search and add property objectives above.
          </p>
        </div>
      )}

      <CustomPropertyDialog
        open={showCustomDialog}
        onOpenChange={setShowCustomDialog}
        onSave={handleSaveCustomProperty}
        editProperty={editingProperty}
      />
    </div>
  );
}
