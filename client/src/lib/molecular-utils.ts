export interface MolecularProperties {
  molecularWeight: number;
  logP: number;
  tpsa: number;
  hbd: number;
  hba: number;
}

export function calculateMolecularProperties(smiles: string): MolecularProperties {
  // Mock calculation - in real app would use RDKit.js
  const length = smiles.length;
  const carbonCount = (smiles.match(/C/g) || []).length;
  const oxygenCount = (smiles.match(/O/g) || []).length;
  const nitrogenCount = (smiles.match(/N/g) || []).length;
  const sulfurCount = (smiles.match(/S/g) || []).length;
  
  return {
    molecularWeight: Math.round((length * 12 + carbonCount * 8 + oxygenCount * 16 + nitrogenCount * 14 + sulfurCount * 32) * 100) / 100,
    logP: Math.round((carbonCount * 0.5 - oxygenCount * 0.3 - nitrogenCount * 0.2) * 100) / 100,
    tpsa: Math.round((oxygenCount * 20 + nitrogenCount * 12) * 100) / 100,
    hbd: Math.min(oxygenCount + nitrogenCount, 5),
    hba: Math.min(oxygenCount * 2 + nitrogenCount, 10),
  };
}

export function validateSmiles(smiles: string): boolean {
  // Mock validation - in real app would use RDKit.js
  if (!smiles || smiles.length < 3) return false;
  
  // Basic checks
  const validChars = /^[A-Za-z0-9\[\]()=\-+#@\.\\\/]+$/;
  if (!validChars.test(smiles)) return false;
  
  // Check for balanced parentheses
  let parenCount = 0;
  let bracketCount = 0;
  
  for (const char of smiles) {
    if (char === '(') parenCount++;
    else if (char === ')') parenCount--;
    else if (char === '[') bracketCount++;
    else if (char === ']') bracketCount--;
    
    if (parenCount < 0 || bracketCount < 0) return false;
  }
  
  return parenCount === 0 && bracketCount === 0;
}

export function generateMoleculeVariations(seedSmiles: string, count: number): string[] {
  const variations: string[] = [];
  
  // Generate variations by modifying the seed SMILES
  for (let i = 0; i < count; i++) {
    let variation = seedSmiles;
    
    // Apply random modifications
    const modifications = [
      () => variation.replace(/C/g, 'CC'),
      () => variation.replace(/O/g, 'OC'),
      () => variation + 'C',
      () => variation + 'O',
      () => 'C' + variation,
      () => variation.replace(/=/g, ''),
      () => variation.replace(/\(/g, '').replace(/\)/g, ''),
      () => variation.replace(/1/g, '2'),
    ];
    
    const randomMod = modifications[i % modifications.length];
    variations.push(randomMod());
  }
  
  return variations;
}

export function calculateMolecularScore(
  properties: MolecularProperties,
  objectives: any
): number {
  let score = 0;
  let totalWeight = 0;
  
  // Calculate weighted score based on objectives
  Object.entries(objectives).forEach(([key, objective]: [string, any]) => {
    if (!objective.enabled) return;
    
    const weight = objective.weight || 1;
    totalWeight += weight;
    
    let propertyScore = 0;
    
    switch (key) {
      case 'molecularWeight':
        const mw = properties.molecularWeight;
        if (mw >= objective.min && mw <= objective.max) {
          propertyScore = 1;
        } else {
          const distance = Math.min(
            Math.abs(mw - objective.min),
            Math.abs(mw - objective.max)
          );
          propertyScore = Math.max(0, 1 - distance / 100);
        }
        break;
        
      case 'logP':
        const logP = properties.logP;
        if (logP >= objective.min && logP <= objective.max) {
          propertyScore = 1;
        } else {
          const distance = Math.min(
            Math.abs(logP - objective.min),
            Math.abs(logP - objective.max)
          );
          propertyScore = Math.max(0, 1 - distance / 2);
        }
        break;
        
      case 'tpsa':
        const tpsa = properties.tpsa;
        if (tpsa >= objective.min && tpsa <= objective.max) {
          propertyScore = 1;
        } else {
          const distance = Math.min(
            Math.abs(tpsa - objective.min),
            Math.abs(tpsa - objective.max)
          );
          propertyScore = Math.max(0, 1 - distance / 50);
        }
        break;
        
      default:
        propertyScore = Math.random() * 0.5 + 0.5; // Mock score
    }
    
    score += propertyScore * weight;
  });
  
  return totalWeight > 0 ? score / totalWeight : 0;
}
