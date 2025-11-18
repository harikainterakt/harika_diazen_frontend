# REINVENT Molecular Optimization Workflow

## System Architecture Overview

```
┌─────────────────────────────────────────────────────────────────────────────┐
│                          FRONTEND (React + TypeScript)                      │
├─────────────────────────────────────────────────────────────────────────────┤
│  ┌─────────────────┐  ┌─────────────────┐  ┌─────────────────┐              │
│  │ Generation Mode │  │ Configuration   │  │ Visualization   │              │
│  │ Selector        │  │ Panels          │  │ Suite           │              │
│  │                 │  │                 │  │                 │              │
│  │ • De novo MOO   │  │ • Objectives    │  │ • 2D Structures │              │
│  │ • Mol2Mol       │  │ • Docking       │  │ • 3D Poses      │              │
│  │ • Selective     │  │ • Selectivity   │  │ • Interactions  │              │
│  │ • Chemical      │  │ • Mol2Mol       │  │ • Heatmaps      │              │
│  │   Series        │  │   Transform     │  │ • MMP Analysis  │              │
│  └─────────────────┘  └─────────────────┘  └─────────────────┘              │
└─────────────────────────────────────────────────────────────────────────────┘
                                    │
                                    │ HTTP/REST API
                                    ▼
┌─────────────────────────────────────────────────────────────────────────────┐
│                      BACKEND (Node.js + Express)                            │
├─────────────────────────────────────────────────────────────────────────────┤
│  ┌─────────────────┐  ┌─────────────────┐  ┌─────────────────┐              │
│  │ API Routes      │  │ Validation      │  │ Data Storage    │              │
│  │                 │  │ Engine          │  │                 │              │
│  │ • Generate      │  │                 │  │ • Molecules     │              │
│  │ • Validate      │  │ • SMILES Check  │  │ • Configs       │              │
│  │ • Dock          │  │ • Property      │  │ • Results       │              │
│  │ • Status        │  │   Calculation   │  │ • Docking Data  │              │
│  │ • Export        │  │ • Input         │  │ • MMP Pairs     │              │
│  └─────────────────┘  │   Sanitization  │  └─────────────────┘              │
│                       └─────────────────┘                                   │
└─────────────────────────────────────────────────────────────────────────────┘
                                    │
                                    │ Integration Layer
                                    ▼
┌─────────────────────────────────────────────────────────────────────────────┐
│                    COMPUTATIONAL ENGINES                                    │
├─────────────────────────────────────────────────────────────────────────────┤
│  ┌─────────────────┐  ┌─────────────────┐  ┌─────────────────┐              │
│  │ REINVENT        │  │ DockStream      │  │ Cheminformatics │              │
│  │                 │  │                 │  │                 │              │
│  │ • Autoregressive│  │ • AutoDock Vina │  │ • RDKit         │              │
│  │ • GFlowNet      │  │ • Glide         │  │ • Property      │              │
│  │ • Mol2Mol       │  │ • rDock         │  │   Calculation   │              │
│  │ • Selective     │  │ • Pose Analysis │  │ • MMP Analysis  │              │
│  │   Binders       │  │ • Interaction   │  │ • SMILES        │              │
│  └─────────────────┘  │   Detection     │  │   Validation    │              │
│                       └─────────────────┘  └─────────────────┘              │
└─────────────────────────────────────────────────────────────────────────────┘
```

## Detailed Workflow Steps

### 1. Generation Mode Selection
```
User Input → Generation Mode Selector → Configuration Panel Loading
    │
    ├─ De novo MOO → Optimization Config + Docking Config
    ├─ Mol2Mol → Mol2Mol Config + Seed Molecule
    ├─ Selective → Target Selection + Selectivity Metrics
    └─ Chemical Series → MMP Config + Series Parameters
```

### 2. Configuration Phase
```
Configuration Input → Validation → Backend Preparation
    │
    ├─ SMILES Validation (RDKit)
    ├─ Property Calculation (MW, LogP, TPSA, etc.)
    ├─ Target Preparation (Protein structures)
    └─ Parameter Optimization (Weights, thresholds)
```

### 3. Generation Process
```
Start Generation → Model Loading → Iterative Sampling → Real-time Updates
    │
    ├─ De novo: REINVENT Model → Guided Sampling → Multi-objective Scoring
    ├─ Mol2Mol: Seed Analysis → Scaffold Preservation → Similarity Control
    ├─ Selective: Target Binding → Selectivity Calculation → Multi-target Optimization
    └─ Series: Core Identification → R-group Enumeration → MMP Generation
```

### 4. Docking Pipeline
```
Generated Molecules → Docking Backend → Pose Generation → Interaction Analysis
    │
    ├─ AutoDock Vina: Grid Preparation → Conformer Generation → Scoring
    ├─ Glide: Receptor Preparation → Flexible Docking → Pose Refinement
    └─ rDock: Cavity Detection → Multiple Poses → Consensus Scoring
```

### 5. Results Processing
```
Raw Results → Property Calculation → Scoring → Ranking → Visualization
    │
    ├─ Molecular Properties (Lipinski, ADMET)
    ├─ Docking Scores (Affinity, Confidence)
    ├─ Selectivity Metrics (Ratio, Penalties)
    └─ MMP Analysis (Transformations, SAR)
```

### 6. Visualization Pipeline
```
Processed Results → Visualization Components → Interactive Display
    │
    ├─ 2D Structures: RDKit.js → SVG Rendering
    ├─ 3D Poses: 3Dmol.js → Interactive Viewer
    ├─ Interactions: Canvas Drawing → Interaction Diagrams
    ├─ Heatmaps: SVG Generation → Binding Affinity Maps
    └─ MMP Analysis: Network Visualization → SAR Insights
```

## Data Flow Specification

### Input Data Flow
```
User Interface → Frontend State → API Request → Backend Processing
    │
    ├─ SMILES String → Validation → Canonical Form
    ├─ Configuration → Serialization → Parameter Validation
    ├─ Generation Mode → Route Selection → Model Loading
    └─ Docking Targets → Target Preparation → Grid Generation
```

### Processing Data Flow
```
Backend → Computational Engines → Results Collection → Database Storage
    │
    ├─ REINVENT: Model Input → Generation → Molecule Collection
    ├─ DockStream: Molecule Input → Docking → Pose Collection
    ├─ RDKit: SMILES Input → Property Calculation → Descriptor Collection
    └─ MMP: Molecule Set → Pair Analysis → Transformation Collection
```

### Output Data Flow
```
Database → API Response → Frontend Update → User Interface
    │
    ├─ Molecules: Properties → Table Display
    ├─ Docking Results: Poses → 3D Visualization
    ├─ Interactions: Contacts → Interaction Diagrams
    ├─ Heatmaps: Contributions → Binding Maps
    └─ MMP Pairs: Transformations → SAR Analysis
```

## API Call Sequence

### De novo MOO Workflow
```
1. POST /api/validate-smiles (Initial validation)
2. POST /api/generate-denovo (Start generation)
3. GET /api/generation-status/{id} (Monitor progress)
4. POST /api/dock-molecule (Dock generated molecules)
5. GET /api/generation-status/{id} (Get final results)
6. GET /api/export-results/{id} (Export data)
```

### Mol2Mol Workflow
```
1. POST /api/validate-smiles (Validate seed molecule)
2. POST /api/generate-mol2mol (Start transformation)
3. GET /api/generation-status/{id} (Monitor progress)
4. POST /api/analyze-mmp (Analyze molecular pairs)
5. GET /api/generation-status/{id} (Get final results)
6. GET /api/export-results/{id} (Export data)
```

### Selective Binder Workflow
```
1. GET /api/docking-targets (Get available targets)
2. POST /api/generate-selective (Start selective generation)
3. GET /api/generation-status/{id} (Monitor progress)
4. POST /api/dock-molecule (Multi-target docking)
5. GET /api/generation-status/{id} (Get selectivity results)
6. GET /api/export-results/{id} (Export data)
```

## Error Handling Flow

### Validation Errors
```
Invalid Input → Frontend Validation → Error Display
    │
    ├─ SMILES Syntax Error → Highlight Invalid Characters
    ├─ Configuration Error → Show Parameter Limits
    ├─ Target Selection Error → Display Available Options
    └─ File Upload Error → Show Format Requirements
```

### Generation Errors
```
Generation Failure → Backend Error → User Notification
    │
    ├─ Model Loading Error → Retry with Different Model
    ├─ Convergence Failure → Adjust Parameters
    ├─ Docking Failure → Skip Problematic Molecules
    └─ Timeout Error → Partial Results Return
```

### Recovery Mechanisms
```
Error Detection → Automatic Recovery → User Notification
    │
    ├─ Partial Results → Continue with Available Data
    ├─ Model Fallback → Switch to Alternative Model
    ├─ Target Fallback → Use Alternative Docking Backend
    └─ Cache Recovery → Restore Previous Session
```

## Performance Optimization

### Parallel Processing
```
Request → Load Balancer → Worker Nodes → Result Aggregation
    │
    ├─ Molecule Generation: Multi-threaded Sampling
    ├─ Docking: Parallel Target Processing
    ├─ Property Calculation: Vectorized Operations
    └─ MMP Analysis: Distributed Pair Calculation
```

### Caching Strategy
```
Input → Cache Check → Processing → Cache Update → Response
    │
    ├─ SMILES → Property Cache → Skip Calculation
    ├─ Docking → Pose Cache → Skip Docking
    ├─ MMP → Pair Cache → Skip Analysis
    └─ Configuration → Template Cache → Quick Setup
```

This comprehensive workflow diagram provides the backend team with a complete understanding of the system architecture, data flow, and integration points required for implementing the REINVENT molecular optimization platform.