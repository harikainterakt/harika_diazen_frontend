# REINVENT Molecular Optimization API Documentation

## Overview
This document provides comprehensive technical specifications for all API endpoints required to implement the REINVENT molecular optimization workflow. The system supports 4 generation modes with advanced visualization capabilities.

## System Architecture

### Frontend Components
- **Generation Mode Selector**: Allows users to choose between 4 REINVENT modes
- **Configuration Panels**: Mode-specific configuration interfaces
- **Visualization Suite**: 2D/3D molecular rendering with docking poses
- **Results Management**: Tables, charts, and export functionality

### Backend Requirements
- **Molecular Generation**: REINVENT model integration
- **Docking Pipeline**: DockStream integration with multiple backends
- **Data Storage**: Persistent storage for configurations and results
- **Real-time Updates**: WebSocket or polling for generation progress

## API Endpoints Specification

### 1. SMILES Validation & Properties
**Endpoint**: `POST /api/validate-smiles`
**Purpose**: Validate SMILES notation and calculate molecular properties

**Request Body**:
```json
{
  "smiles": "CCc1ccc(cc1)C(=O)NC(C(=O)O)Cc2ccccc2"
}
```

**Response**:
```json
{
  "valid": true,
  "properties": {
    "molecularWeight": 313.35,
    "logP": 3.12,
    "tpsa": 66.4,
    "hbd": 2,
    "hba": 4,
    "rotatable_bonds": 8,
    "aromatic_rings": 2,
    "solubility": -2.45
  },
  "canonical_smiles": "CCc1ccc(cc1)C(=O)NC(C(=O)O)Cc2ccccc2"
}
```

**Implementation Notes**:
- Use RDKit for SMILES validation and property calculation
- Calculate Lipinski descriptors, TPSA, and additional drug-like properties
- Return canonical SMILES for consistency

### 2. Generation Mode: De novo MOO
**Endpoint**: `POST /api/generate-denovo`
**Purpose**: Generate new molecules from scratch with multi-objective optimization

**Request Body**:
```json
{
  "model": "autoregressive",
  "num_molecules": 50,
  "objectives": {
    "molecularWeight": {
      "enabled": true,
      "weight": 0.3,
      "min": 250,
      "max": 400
    },
    "logP": {
      "enabled": true,
      "weight": 0.4,
      "min": 2.0,
      "max": 4.0
    },
    "tpsa": {
      "enabled": true,
      "weight": 0.3,
      "min": 40,
      "max": 100
    },
    "solubility": {
      "enabled": true,
      "weight": 0.2
    },
    "bindingAffinity": {
      "enabled": true,
      "weight": 0.8
    }
  },
  "advanced_options": {
    "similarity": 0.7,
    "iterations": 1000,
    "random_seed": 42,
    "diversity_penalty": 0.1
  },
  "docking_config": {
    "enabled": true,
    "targets": [1, 2],
    "backend": "vina",
    "min_score": -6.0,
    "max_rmsd": 2.0,
    "exhaustiveness": 8,
    "num_poses": 5
  }
}
```

**Response**:
```json
{
  "result_id": 123,
  "status": "started",
  "estimated_time": 300
}
```

**Implementation Notes**:
- Integrate with REINVENT autoregressive or GFlowNet models
- Implement multi-objective optimization with weighted scoring
- Support real-time progress updates via status endpoint

### 3. Generation Mode: Mol2Mol
**Endpoint**: `POST /api/generate-mol2mol`
**Purpose**: Transform existing molecules with controlled modifications

**Request Body**:
```json
{
  "seed_molecule": "CCc1ccc(cc1)C(=O)NC(C(=O)O)Cc2ccccc2",
  "similarity": 0.75,
  "scaffold_flexibility": "flexible",
  "preserve_substructure": true,
  "core_structure": "c1ccc(cc1)C(=O)NC(C(=O)O)",
  "num_analogs": 25,
  "diversity_within_similarity": "medium",
  "scaffold_hopping_enabled": true,
  "scaffold_similarity_threshold": 0.6,
  "chemical_series_mode": true,
  "series_size": 15
}
```

**Response**:
```json
{
  "result_id": 124,
  "status": "started",
  "estimated_time": 240
}
```

**Implementation Notes**:
- Use REINVENT Mol2Mol component for molecular transformation
- Implement scaffold hopping with Tanimoto similarity constraints
- Support substructure preservation using SMARTS patterns
- Generate chemical series with systematic R-group modifications

### 4. Generation Mode: Selective Binders
**Endpoint**: `POST /api/generate-selective`
**Purpose**: Generate molecules with selective binding profiles

**Request Body**:
```json
{
  "targets": [
    {
      "target_id": 1,
      "target_name": "CDK2 Kinase",
      "type": "primary",
      "score_threshold": -8.5,
      "weight": 1.0
    },
    {
      "target_id": 3,
      "target_name": "CDK4 Kinase",
      "type": "anti",
      "score_threshold": -6.0,
      "weight": 0.8
    }
  ],
  "min_selectivity_ratio": 100,
  "selectivity_weight": 0.9,
  "max_anti_target_score": -5.0,
  "prioritize_selectivity": true,
  "num_molecules": 30
}
```

**Response**:
```json
{
  "result_id": 125,
  "status": "started",
  "estimated_time": 450
}
```

**Implementation Notes**:
- Implement multi-target docking with selectivity scoring
- Calculate selectivity ratios: primary_affinity / anti_target_affinity
- Use weighted penalty functions for anti-targets
- Support up to 3 primary targets and 5 anti-targets

### 5. Docking Target Management
**Endpoint**: `GET /api/docking-targets`
**Purpose**: Retrieve available docking targets

**Response**:
```json
[
  {
    "id": 1,
    "name": "CDK2 Kinase",
    "pdb_id": "5NIX",
    "description": "Cyclin-dependent kinase 2",
    "target_type": "kinase",
    "binding_site": "ATP-binding site",
    "resolution": 2.1,
    "is_active": true
  },
  {
    "id": 2,
    "name": "EGFR Kinase",
    "pdb_id": "4MQT",
    "description": "Epidermal growth factor receptor",
    "target_type": "kinase",
    "binding_site": "ATP-binding site",
    "resolution": 2.8,
    "is_active": true
  }
]
```

### 6. Molecular Docking
**Endpoint**: `POST /api/dock-molecule`
**Purpose**: Perform molecular docking for a single molecule

**Request Body**:
```json
{
  "smiles": "CCc1ccc(cc1)C(=O)NC(C(=O)O)Cc2ccccc2",
  "target_ids": [1, 2],
  "backend": "vina",
  "exhaustiveness": 8,
  "num_poses": 5,
  "max_rmsd": 2.0
}
```

**Response**:
```json
{
  "docking_results": [
    {
      "target_id": 1,
      "target_name": "CDK2 Kinase",
      "pdb_id": "5NIX",
      "score": -8.7,
      "affinity": -8.7,
      "confidence": "High",
      "interactions": [
        {
          "type": "hydrogen_bond",
          "residue": "Leu83",
          "distance": 2.1,
          "angle": 156.2
        },
        {
          "type": "pi_pi_stacking",
          "residue": "Phe80",
          "distance": 3.2,
          "angle": 12.4
        }
      ],
      "pose_data": "ATOM      1  C1  UNL     1...",
      "rmsd": 1.2
    }
  ]
}
```

**Implementation Notes**:
- Support multiple docking backends: AutoDock Vina, Glide, rDock
- Parse interaction types: H-bonds, pi-pi stacking, hydrophobic contacts
- Return pose data in PDB format for 3D visualization
- Calculate binding affinity and confidence scores

### 7. Generation Progress Monitoring
**Endpoint**: `GET /api/generation-status/{result_id}`
**Purpose**: Monitor generation progress and retrieve results

**Response (In Progress)**:
```json
{
  "result_id": 123,
  "status": "running",
  "progress": 0.35,
  "current_step": "Generating molecules",
  "molecules_generated": 17,
  "total_molecules": 50,
  "estimated_time_remaining": 180
}
```

**Response (Completed)**:
```json
{
  "result_id": 123,
  "status": "completed",
  "progress": 1.0,
  "config_id": 456,
  "molecules": [
    {
      "smiles": "CCc1ccc(cc1)C(=O)NC(C(=O)O)Cc2ccc(cc2)O",
      "properties": {
        "molecularWeight": 315.33,
        "logP": 2.78,
        "tpsa": 86.6,
        "hbd": 3,
        "hba": 5
      },
      "score": 0.782,
      "docking_results": [
        {
          "target_id": 1,
          "target_name": "CDK2 Kinase",
          "score": -9.1,
          "affinity": -9.1,
          "confidence": "High",
          "interactions": [
            "H-bond: Leu83 (1.9Å)",
            "H-bond: Asp145 (2.1Å)"
          ],
          "pose_data": "ATOM      1  C1  UNL..."
        }
      ]
    }
  ]
}
```

### 8. MMP Analysis
**Endpoint**: `POST /api/analyze-mmp`
**Purpose**: Perform Matched Molecular Pairs analysis

**Request Body**:
```json
{
  "molecules": [
    {
      "smiles": "CCc1ccc(cc1)C(=O)NC(C(=O)O)Cc2ccccc2",
      "properties": {...},
      "score": 0.845,
      "docking_results": [...]
    }
  ],
  "similarity_threshold": 0.6,
  "max_pairs": 100
}
```

**Response**:
```json
{
  "molecular_pairs": [
    {
      "id": "1-2",
      "molecule1": {...},
      "molecule2": {...},
      "transformation": {
        "type": "bioisostere",
        "description": "Bioisosteric replacement",
        "core_structure": "c1ccc(cc1)C(=O)NC(C(=O)O)",
        "changed_region": "R-group modification"
      },
      "property_deltas": {
        "delta_logP": -0.34,
        "delta_MW": 1.98,
        "delta_TPSA": 20.2,
        "delta_score": -0.063,
        "delta_docking_score": 0.4
      },
      "confidence": 0.85,
      "sar_insight": "Bioisosteric replacement improved activity and decreased lipophilicity"
    }
  ]
}
```

### 9. Results Export
**Endpoint**: `GET /api/export-results/{result_id}`
**Purpose**: Export generation results in various formats

**Query Parameters**:
- `format`: csv, sdf, json, xlsx
- `include_docking`: true/false
- `include_properties`: true/false

**Response**: Binary file download with appropriate content-type

### 10. Configuration Management
**Endpoint**: `POST /api/save-config`
**Purpose**: Save optimization configuration for reuse

**Request Body**:
```json
{
  "name": "CDK2 Selective Inhibitors",
  "description": "Configuration for CDK2-selective compounds",
  "generation_mode": "selective",
  "config": {
    "targets": [...],
    "objectives": {...},
    "advanced_options": {...}
  }
}
```

**Response**:
```json
{
  "config_id": 789,
  "created_at": "2025-07-10T15:30:00Z"
}
```

## Integration Requirements

### REINVENT Components
1. **Model Loading**: Load pre-trained REINVENT models (autoregressive, GFlowNet)
2. **Sampling**: Generate molecules with guided sampling
3. **Scoring**: Implement multi-objective scoring functions
4. **Reinforcement Learning**: Train agents for specific objectives

### DockStream Integration
1. **Backend Support**: AutoDock Vina, Glide, rDock
2. **Protein Preparation**: Automated receptor preparation
3. **Pose Generation**: Multiple binding poses per molecule
4. **Interaction Analysis**: Detailed protein-ligand interactions

### Database Schema
1. **Molecules**: SMILES, properties, generation metadata
2. **Docking Results**: Scores, poses, interactions
3. **Configurations**: Saved optimization settings
4. **Generation Results**: Progress tracking, result storage

### Performance Considerations
1. **Parallel Processing**: Multi-threaded molecule generation
2. **GPU Acceleration**: CUDA support for deep learning models
3. **Caching**: Cache molecular properties and docking results
4. **Queue Management**: Handle concurrent generation requests

## Error Handling

### Common Error Responses
```json
{
  "error": "invalid_smiles",
  "message": "Invalid SMILES notation provided",
  "details": "Unable to parse SMILES: 'invalid_smiles_string'"
}
```

```json
{
  "error": "generation_failed",
  "message": "Molecule generation failed",
  "details": "REINVENT model encountered convergence issues"
}
```

```json
{
  "error": "docking_failed",
  "message": "Molecular docking failed",
  "details": "Unable to dock molecule to target CDK2 (PDB: 5NIX)"
}
```

## Security Considerations
1. **Input Validation**: Sanitize all SMILES inputs
2. **Rate Limiting**: Prevent abuse of computational resources
3. **Authentication**: Secure API endpoints with proper authentication
4. **Data Privacy**: Protect proprietary molecular data

## Testing Requirements
1. **Unit Tests**: Test individual components (SMILES validation, property calculation)
2. **Integration Tests**: Test complete workflows end-to-end
3. **Performance Tests**: Benchmark generation and docking speed
4. **Load Tests**: Test system under concurrent user load

This comprehensive API specification provides the backend team with all necessary details to implement the REINVENT molecular optimization system with full visualization capabilities.