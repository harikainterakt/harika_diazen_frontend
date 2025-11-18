// Sample data for comprehensive visualization demonstration
export const SAMPLE_MOLECULES_WITH_DOCKING = [
  {
    smiles: "CCc1ccc(cc1)C(=O)NC(C(=O)O)Cc2ccccc2",
    properties: {
      molecularWeight: 313.35,
      logP: 3.12,
      tpsa: 66.4,
      hbd: 2,
      hba: 4,
    },
    score: 0.845,
    dockingResults: [
      {
        target: "CDK2 Kinase",
        targetId: 1,
        pdbId: "5NIX",
        score: -8.7,
        affinity: -8.7,
        confidence: "High",
        interactions: [
          "H-bond: Leu83 (2.1Å)",
          "Pi-Pi: Phe80 (3.2Å)",
          "Hydrophobic: Ile10 (3.8Å)",
          "H-bond: Glu81 (2.3Å)"
        ],
        poseData: `COMPND    CDK2_LIGAND
ATOM      1  C1  UNL     1      -2.345   1.234  -0.567  1.00  0.00           C  
ATOM      2  C2  UNL     1      -1.123   0.987  -1.234  1.00  0.00           C  
ATOM      3  C3  UNL     1      -0.234   1.876  -1.456  1.00  0.00           C  
ATOM      4  N1  UNL     1       0.987   1.654  -0.789  1.00  0.00           N  
ATOM      5  O1  UNL     1       1.456   0.567  -0.123  1.00  0.00           O  
CONECT    1    2
CONECT    2    3
CONECT    3    4
CONECT    4    5
END`
      },
      {
        target: "EGFR Kinase",
        targetId: 2,
        pdbId: "4MQT",
        score: -7.3,
        affinity: -7.3,
        confidence: "Medium",
        interactions: [
          "H-bond: Met793 (2.4Å)",
          "Hydrophobic: Leu718 (3.1Å)",
          "Van der Waals: Ala743 (3.9Å)"
        ]
      }
    ]
  },
  {
    smiles: "Cc1ccc(cc1)C(=O)NC(C(=O)O)Cc2ccc(cc2)O",
    properties: {
      molecularWeight: 315.33,
      logP: 2.78,
      tpsa: 86.6,
      hbd: 3,
      hba: 5,
    },
    score: 0.782,
    dockingResults: [
      {
        target: "CDK2 Kinase",
        targetId: 1,
        pdbId: "5NIX",
        score: -9.1,
        affinity: -9.1,
        confidence: "High",
        interactions: [
          "H-bond: Leu83 (1.9Å)",
          "H-bond: Asp145 (2.1Å)",
          "Pi-Pi: Phe80 (3.0Å)",
          "Hydrophobic: Val18 (3.5Å)",
          "H-bond: Glu81 (2.2Å)"
        ],
        poseData: `COMPND    CDK2_LIGAND_2
ATOM      1  C1  UNL     1      -2.123   1.456  -0.789  1.00  0.00           C  
ATOM      2  C2  UNL     1      -1.234   0.765  -1.123  1.00  0.00           C  
ATOM      3  C3  UNL     1      -0.345   1.567  -1.234  1.00  0.00           C  
ATOM      4  N1  UNL     1       0.789   1.234  -0.567  1.00  0.00           N  
ATOM      5  O1  UNL     1       1.234   0.456  -0.123  1.00  0.00           O  
ATOM      6  O2  UNL     1       1.567  -0.234   0.789  1.00  0.00           O  
CONECT    1    2
CONECT    2    3
CONECT    3    4
CONECT    4    5
CONECT    5    6
END`
      },
      {
        target: "EGFR Kinase",
        targetId: 2,
        pdbId: "4MQT",
        score: -6.8,
        affinity: -6.8,
        confidence: "Medium",
        interactions: [
          "H-bond: Met793 (2.2Å)",
          "H-bond: Thr854 (2.5Å)",
          "Hydrophobic: Leu718 (3.3Å)"
        ]
      }
    ]
  },
  {
    smiles: "Cc1ccc(cc1)C(=O)NC(C(=O)O)Cc2ccc(cc2)F",
    properties: {
      molecularWeight: 317.31,
      logP: 3.45,
      tpsa: 66.4,
      hbd: 2,
      hba: 4,
    },
    score: 0.723,
    dockingResults: [
      {
        target: "CDK2 Kinase",
        targetId: 1,
        pdbId: "5NIX",
        score: -8.2,
        affinity: -8.2,
        confidence: "High",
        interactions: [
          "H-bond: Leu83 (2.0Å)",
          "Halogen: Phe80 (3.1Å)",
          "Hydrophobic: Ile10 (3.7Å)",
          "Van der Waals: Ala31 (3.8Å)"
        ]
      },
      {
        target: "EGFR Kinase",
        targetId: 2,
        pdbId: "4MQT",
        score: -7.9,
        affinity: -7.9,
        confidence: "High",
        interactions: [
          "H-bond: Met793 (2.1Å)",
          "Halogen: Thr854 (2.9Å)",
          "Hydrophobic: Leu718 (3.0Å)",
          "Pi-Pi: Phe997 (3.4Å)"
        ]
      }
    ]
  },
  {
    smiles: "CCc1ccc(cc1)C(=O)NC(C(=O)O)Cc2ccc(cc2)Cl",
    properties: {
      molecularWeight: 347.80,
      logP: 3.87,
      tpsa: 66.4,
      hbd: 2,
      hba: 4,
    },
    score: 0.691,
    dockingResults: [
      {
        target: "CDK2 Kinase",
        targetId: 1,
        pdbId: "5NIX",
        score: -7.8,
        affinity: -7.8,
        confidence: "Medium",
        interactions: [
          "H-bond: Leu83 (2.2Å)",
          "Halogen: Phe80 (3.0Å)",
          "Hydrophobic: Ile10 (3.6Å)"
        ]
      },
      {
        target: "EGFR Kinase",
        targetId: 2,
        pdbId: "4MQT",
        score: -8.3,
        affinity: -8.3,
        confidence: "High",
        interactions: [
          "H-bond: Met793 (2.0Å)",
          "Halogen: Thr854 (2.8Å)",
          "Hydrophobic: Leu718 (2.9Å)",
          "Hydrophobic: Val726 (3.5Å)"
        ]
      }
    ]
  },
  {
    smiles: "Cc1ccc(cc1)C(=O)NC(C(=O)O)Cc2ccc(cc2)N",
    properties: {
      molecularWeight: 314.34,
      logP: 2.23,
      tpsa: 89.6,
      hbd: 3,
      hba: 5,
    },
    score: 0.856,
    dockingResults: [
      {
        target: "CDK2 Kinase",
        targetId: 1,
        pdbId: "5NIX",
        score: -9.4,
        affinity: -9.4,
        confidence: "High",
        interactions: [
          "H-bond: Leu83 (1.8Å)",
          "H-bond: Asp145 (2.0Å)",
          "H-bond: Glu81 (2.1Å)",
          "Cation-Pi: Phe80 (3.2Å)",
          "Hydrophobic: Val18 (3.4Å)"
        ]
      },
      {
        target: "EGFR Kinase",
        targetId: 2,
        pdbId: "4MQT",
        score: -7.1,
        affinity: -7.1,
        confidence: "Medium",
        interactions: [
          "H-bond: Met793 (2.3Å)",
          "H-bond: Thr854 (2.4Å)",
          "Cation-Pi: Phe997 (3.6Å)"
        ]
      }
    ]
  }
];

export const SAMPLE_SELECTIVE_BINDER_CONFIG = {
  targets: [
    {
      targetId: 1,
      targetName: "CDK2 Kinase",
      type: "primary" as const,
      scoreThreshold: -8.5,
      weight: 1.0,
    },
    {
      targetId: 3,
      targetName: "CDK4 Kinase",
      type: "anti" as const,
      scoreThreshold: -6.0,
      weight: 0.8,
    },
    {
      targetId: 4,
      targetName: "CDK6 Kinase",
      type: "anti" as const,
      scoreThreshold: -5.5,
      weight: 0.6,
    }
  ],
  minSelectivityRatio: 100,
  selectivityWeight: 0.9,
  maxAntiTargetScore: -5.0,
  prioritizeSelectivity: true,
};

export const SAMPLE_MOL2MOL_CONFIG = {
  seedMolecule: "CCc1ccc(cc1)C(=O)NC(C(=O)O)Cc2ccccc2",
  similarity: 0.75,
  scaffoldFlexibility: "flexible" as const,
  preserveSubstructure: true,
  coreStructure: "c1ccc(cc1)C(=O)NC(C(=O)O)",
  numAnalogs: 25,
  diversityWithinSimilarity: "medium" as const,
  scaffoldHoppingEnabled: true,
  scaffoldSimilarityThreshold: 0.6,
  chemicalSeriesMode: true,
  seriesSize: 15,
};

export const SAMPLE_OPTIMIZATION_OBJECTIVES = {
  molecularWeight: { enabled: true, weight: 0.3, min: 250, max: 450 },
  logP: { enabled: true, weight: 0.4, min: 1.0, max: 3.0 },
  tpsa: { enabled: true, weight: 0.3, min: 40, max: 70 },
  hbd: { enabled: false, weight: 0.6, min: 0, max: 3 },
  hba: { enabled: false, weight: 0.6, min: 2, max: 7 },
  solubility: { enabled: true, weight: 0.2 },
  bindingAffinity: { enabled: true, weight: 0.8 },
};

export const SAMPLE_DOCKING_CONFIG = {
  enabled: true,
  targets: [1, 2],
  backend: "vina" as const,
  minScore: -6.0,
  maxRmsd: 2.0,
  exhaustiveness: 8,
  numPoses: 5,
};

// Generate comprehensive sample data for visualization
export function generateSampleData() {
  const molecules = SAMPLE_MOLECULES_WITH_DOCKING;
  
  // Generate MMP pairs from sample molecules
  const mmpPairs = [
    {
      id: "1-2",
      molecule1: molecules[0],
      molecule2: molecules[1],
      transformation: "Hydroxyl addition",
      deltaLogP: molecules[1].properties.logP - molecules[0].properties.logP,
      deltaMW: molecules[1].properties.molecularWeight - molecules[0].properties.molecularWeight,
      deltaScore: molecules[1].score - molecules[0].score,
      confidence: 0.85,
    },
    {
      id: "1-3",
      molecule1: molecules[0],
      molecule2: molecules[2],
      transformation: "Fluorine substitution",
      deltaLogP: molecules[2].properties.logP - molecules[0].properties.logP,
      deltaMW: molecules[2].properties.molecularWeight - molecules[0].properties.molecularWeight,
      deltaScore: molecules[2].score - molecules[0].score,
      confidence: 0.78,
    },
    {
      id: "1-4",
      molecule1: molecules[0],
      molecule2: molecules[3],
      transformation: "Chlorine substitution",
      deltaLogP: molecules[3].properties.logP - molecules[0].properties.logP,
      deltaMW: molecules[3].properties.molecularWeight - molecules[0].properties.molecularWeight,
      deltaScore: molecules[3].score - molecules[0].score,
      confidence: 0.72,
    },
    {
      id: "1-5",
      molecule1: molecules[0],
      molecule2: molecules[4],
      transformation: "Amino group addition",
      deltaLogP: molecules[4].properties.logP - molecules[0].properties.logP,
      deltaMW: molecules[4].properties.molecularWeight - molecules[0].properties.molecularWeight,
      deltaScore: molecules[4].score - molecules[0].score,
      confidence: 0.91,
    },
  ];
  
  return {
    molecules,
    mmpPairs,
    config: {
      mol2mol: SAMPLE_MOL2MOL_CONFIG,
      selective: SAMPLE_SELECTIVE_BINDER_CONFIG,
      optimization: SAMPLE_OPTIMIZATION_OBJECTIVES,
      docking: SAMPLE_DOCKING_CONFIG,
    },
  };
}