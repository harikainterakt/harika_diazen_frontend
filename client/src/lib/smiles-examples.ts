// Comprehensive SMILES library for molecular optimization testing
export const SMILES_EXAMPLES = [
  // Pain/Inflammation
  {
    name: "Aspirin",
    smiles: "CC(=O)OC1=CC=CC=C1C(=O)O",
    description: "Common pain reliever and anti-inflammatory drug",
    category: "common_drugs"
  },
  {
    name: "Ibuprofen", 
    smiles: "CC(C)CC1=CC=C(C=C1)C(C)C(=O)O",
    description: "Non-steroidal anti-inflammatory drug",
    category: "common_drugs"
  },
  {
    name: "Acetaminophen",
    smiles: "CC(=O)NC1=CC=C(O)C=C1",
    description: "Analgesic and antipyretic drug",
    category: "common_drugs"
  },
  
  // CNS Drugs
  {
    name: "Caffeine",
    smiles: "CN1C=NC2=C1C(=O)N(C(=O)N2C)C",
    description: "Natural stimulant found in coffee and tea",
    category: "common_drugs"
  },
  {
    name: "Nicotine",
    smiles: "CN1CCCC1C2=CN=CC=C2",
    description: "Stimulant alkaloid from tobacco",
    category: "common_drugs"
  },
  {
    name: "Melatonin",
    smiles: "COC1=CC=C2C(=C1)C(CCN)=CN2",
    description: "Sleep-regulating hormone",
    category: "common_drugs"
  },
  
  // Antibiotics
  {
    name: "Penicillin G",
    smiles: "CC1(C)SC2C(NC(=O)CC3=CC=CC=C3)C(=O)N2C1C(=O)O",
    description: "Beta-lactam antibiotic",
    category: "common_drugs"
  },
  {
    name: "Ciprofloxacin",
    smiles: "C1CC1N2C=C(C(=O)C3=CC(=C(C=C32)N4CCNCC4)F)C(=O)O",
    description: "Fluoroquinolone antibiotic",
    category: "common_drugs"
  },
  
  // Other Common Drugs
  {
    name: "Metformin",
    smiles: "CN(C)C(=N)NC(=N)N",
    description: "Antidiabetic medication",
    category: "common_drugs"
  },
  {
    name: "Morphine",
    smiles: "CN1CC[C@]23C4=C5C(=C(C=C4)O)O[C@H]2[C@@H](C=C3)[C@H]1C5",
    description: "Opioid pain medication",
    category: "common_drugs"
  }
];

// Lead Optimization Examples
export const LEAD_COMPOUNDS = [
  {
    name: "Imatinib Scaffold",
    smiles: "CC1=C(C=C(C=C1)NC(=O)C2=CC=C(C=C2)CN3CCN(CC3)C)NC4=NC=CC(=N4)C5=CC=CC=N5",
    description: "Kinase inhibitor scaffold",
    category: "lead_optimization"
  },
  {
    name: "Dopamine Analog",
    smiles: "NCCc1ccc(O)c(O)c1",
    description: "GPCR ligand scaffold",
    category: "lead_optimization"
  },
  {
    name: "Serotonin Analog",
    smiles: "NCCc1c[nH]c2ccc(O)cc12",
    description: "Neurotransmitter analog",
    category: "lead_optimization"
  },
  {
    name: "Peptidomimetic",
    smiles: "CC(C)CC(NC(=O)C(C)NC(=O)OCC1=CC=CC=C1)C(=O)NC(CC2=CC=CC=C2)C(=O)O",
    description: "Protease inhibitor scaffold",
    category: "lead_optimization"
  }
];

// Fragment-Based Drug Design
export const FRAGMENTS = [
  {
    name: "Phenol",
    smiles: "Oc1ccccc1",
    description: "Basic aromatic fragment",
    category: "fragments"
  },
  {
    name: "Benzimidazole",
    smiles: "c1ccc2c(c1)[nH]cn2",
    description: "Heterocyclic fragment",
    category: "fragments"
  },
  {
    name: "Pyridine Amide",
    smiles: "O=C(N)c1ccccn1",
    description: "Hydrogen bonding fragment",
    category: "fragments"
  },
  {
    name: "Indole",
    smiles: "c1ccc2c(c1)cc[nH]2",
    description: "Tryptophan-like fragment",
    category: "fragments"
  },
  {
    name: "Thiazole",
    smiles: "c1cncs1",
    description: "Sulfur-containing heterocycle",
    category: "fragments"
  },
  {
    name: "Benzodiazepine Core",
    smiles: "CN1C(=O)CC(=O)N(C2=CC=CC=C12)C",
    description: "Anxiolytic scaffold",
    category: "fragments"
  },
  {
    name: "Quinoline",
    smiles: "c1ccc2ncccc2c1",
    description: "Bicyclic aromatic fragment",
    category: "fragments"
  },
  {
    name: "Piperazine Benzyl",
    smiles: "c1ccc(cc1)CN2CCNCC2",
    description: "Flexible linker fragment",
    category: "fragments"
  }
];

// Property Range Examples
export const PROPERTY_EXAMPLES = [
  {
    name: "Hexane",
    smiles: "CCCCCC",
    description: "Low MW, High LogP (MW: 86, LogP: 3.9)",
    category: "property_examples"
  },
  {
    name: "Glucose",
    smiles: "C(C1C(C(C(C(O1)O)O)O)O)O",
    description: "High MW, Low LogP (MW: 180, LogP: -2.8)",
    category: "property_examples"
  },
  {
    name: "Propranolol",
    smiles: "CC(C)NCC(COC1=CC=CC2=CC=CC=C21)O",
    description: "Balanced properties (MW: 259, LogP: 3.0)",
    category: "property_examples"
  },
  {
    name: "Captopril",
    smiles: "CC(CS)C(=O)N1CCCC1C(=O)O",
    description: "High TPSA (TPSA: 96.4)",
    category: "property_examples"
  },
  {
    name: "Methotrexate",
    smiles: "CN(CC1=CC=C(C=C1)C(=O)NC(CCC(=O)O)C(=O)O)C2=NC3=C(C(=O)N=C(N=C3N2)N)N",
    description: "Multiple HBD/HBA",
    category: "property_examples"
  }
];

// Challenging Cases
export const CHALLENGING_MOLECULES = [
  {
    name: "Cyclosporine A",
    smiles: "CCC1NC(=O)C(C(C)C)N(C)C(=O)C(C(C)C)NC(=O)C(C)NC(=O)C(C)NC(=O)C(CC(C)C)N(C)C(=O)C(C(C)C)NC(=O)C(CC(C)C)N(C)C(=O)CN(C)C1=O",
    description: "Large macrocycle",
    category: "challenging"
  },
  {
    name: "Paclitaxel",
    smiles: "CC1=C2C(C(=O)C3(C(CC4C(C3C(C(C2(C)C)(CC1OC(=O)C(C(C5=CC=CC=C5)NC(=O)C6=CC=CC=C6)O)O)OC(=O)C7=CC=CC=C7)(CO4)OC(=O)C)O)C)OC(=O)C",
    description: "Complex natural product with multiple stereocenters",
    category: "challenging"
  },
  {
    name: "Octreotide",
    smiles: "CC(C)CC(C(=O)NC(CCCCN)C(=O)NC(CC1=CC=CC=C1)C(=O)NC(CCC(=O)N)C(=O)NC(CC2=CNC3=CC=CC=C32)C(=O)NC(CCCNC(=N)N)C(=O)O)NC(=O)C",
    description: "Cyclic peptide hormone",
    category: "challenging"
  }
];

// Quick Test Set
export const QUICK_TEST_SET = [
  {
    name: "Ethanol",
    smiles: "CCO",
    description: "Very simple molecule for basic testing",
    category: "test_cases"
  },
  {
    name: "Benzene",
    smiles: "C1=CC=CC=C1",
    description: "Simple aromatic ring",
    category: "test_cases"
  },
  {
    name: "Chiral Compound",
    smiles: "CC(C)C[C@H](NC(=O)[C@H](CC1=CC=CC=C1)NC(=O)OCC2=CC=CC=C2)C(=O)O",
    description: "Tests stereochemistry handling",
    category: "test_cases"
  }
];

// All molecules combined for easy access
export const ALL_MOLECULES = [
  ...SMILES_EXAMPLES,
  ...LEAD_COMPOUNDS,
  ...FRAGMENTS,
  ...PROPERTY_EXAMPLES,
  ...CHALLENGING_MOLECULES,
  ...QUICK_TEST_SET
];

// Categories for organization
export const MOLECULE_CATEGORIES = {
  common_drugs: "Common Drugs",
  lead_optimization: "Lead Optimization",
  fragments: "Fragment Library",
  property_examples: "Property Examples",
  challenging: "Challenging Cases",
  test_cases: "Test Cases"
};

// Expected property ranges for different molecule types
export const EXPECTED_PROPERTIES = {
  drug_like: {
    mw: [150, 500],
    logp: [-0.5, 5],
    tpsa: [20, 130],
    hbd: [0, 5],
    hba: [0, 10]
  },
  fragment: {
    mw: [100, 300],
    logp: [-1, 3],
    tpsa: [0, 80],
    hbd: [0, 3],
    hba: [0, 6]
  },
  lead_like: {
    mw: [200, 450],
    logp: [1, 4],
    tpsa: [20, 100],
    hbd: [0, 4],
    hba: [0, 8]
  }
};
