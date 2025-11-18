# REINVENT UI Flow Guide - Visual Walkthrough

## Interface Layout

```
┌─────────────────────────────────────────────────────────────────────────┐
│                    REINVENT Molecular Optimizer                         │
│                                                         [Load Sample Data] │
├─────────────────────────────────────────────────────────────────────────┤
│                                                                         │
│  ┌─────────────────────────┐  ┌─────────────────────────────────────────┐ │
│  │     LEFT PANEL (30%)    │  │           RIGHT PANEL (70%)             │ │
│  │                         │  │                                         │ │
│  │  ┌─────────────────────┐ │  │  ┌─────────────────────────────────────┐ │
│  │  │ Generation Mode     │ │  │  │         Results Table               │ │
│  │  │ [De novo] [Mol2Mol] │ │  │  │                                     │ │
│  │  │ [Selective][Series] │ │  │  │ SMILES | Structure | MW | LogP | ... │ │
│  │  └─────────────────────┘ │  │  │                                     │ │
│  │                         │  │  └─────────────────────────────────────┘ │
│  │  ┌─────────────────────┐ │  │                                         │ │
│  │  │   SMILES Input      │ │  │  ┌─────────────────────────────────────┐ │
│  │  │ [Input Box] [▼]     │ │  │  │      Visualization Suite            │ │
│  │  │ Properties: MW, LogP│ │  │  │                                     │ │
│  │  └─────────────────────┘ │  │  │ [2D] [3D] [Interactions] [Heatmap] │ │
│  │                         │  │  │                                     │ │
│  │  ┌─────────────────────┐ │  │  │     Interactive 3D Viewer          │ │
│  │  │   Configuration     │ │  │  │                                     │ │
│  │  │   (Changes by mode) │ │  │  └─────────────────────────────────────┘ │
│  │  │                     │ │  │                                         │ │
│  │  │ • Objectives        │ │  │  ┌─────────────────────────────────────┐ │
│  │  │ • Docking Settings  │ │  │  │         Progress Bar                │ │
│  │  │ • Advanced Options  │ │  │  │ ████████████░░░░░░░░ 60%            │ │
│  │  └─────────────────────┘ │  │  │ Status: Generating molecules...     │ │
│  │                         │  │  └─────────────────────────────────────┘ │
│  │  ┌─────────────────────┐ │  │                                         │ │
│  │  │ Generation Controls │ │  │                                         │ │
│  │  │ [Generate] [Reset]  │ │  │                                         │ │
│  │  │ [Save Config]       │ │  │                                         │ │
│  │  └─────────────────────┘ │  │                                         │ │
│  │                         │  │                                         │ │
│  └─────────────────────────┘  └─────────────────────────────────────────┘ │
│                                                                         │
└─────────────────────────────────────────────────────────────────────────┘
```

## Step-by-Step UI Flow

### 🚀 **Step 1: Getting Started**

**What you see:**
- Clean interface with left and right panels
- Four generation mode buttons at the top left
- "Load Sample Data" button in the top right

**What to do:**
1. Click "Load Sample Data" to see example molecules (recommended for first-time users)
2. Or choose a generation mode to start creating your own molecules

### 🎯 **Step 2: Choose Generation Mode**

**Visual indicators:**
- Four colored buttons: De novo (blue), Mol2Mol (green), Selective (orange), Series (purple)
- Selected mode is highlighted
- Configuration panel changes based on selection

**Mode Selection Guide:**
```
┌─────────────────┐  ┌─────────────────┐  ┌─────────────────┐  ┌─────────────────┐
│   🧪 De novo    │  │   🔄 Mol2Mol    │  │  🎯 Selective   │  │  📊 Series      │
│                 │  │                 │  │                 │  │                 │
│ Generate new    │  │ Improve existing│  │ Target specific │  │ Analyze         │
│ molecules from  │  │ molecules with  │  │ proteins while  │  │ structure-      │
│ scratch using   │  │ controlled      │  │ avoiding others │  │ activity        │
│ multiple        │  │ modifications   │  │                 │  │ relationships   │
│ objectives      │  │                 │  │                 │  │                 │
└─────────────────┘  └─────────────────┘  └─────────────────┘  └─────────────────┘
```

### 📝 **Step 3: Enter Starting Molecule**

**SMILES Input Section:**
```
┌─────────────────────────────────────────────────────────────┐
│ SMILES Input                                                │
│ ┌─────────────────────────────────────────────────────────┐ │
│ │ CCc1ccc(cc1)C(=O)NC(C(=O)O)Cc2ccccc2           [▼]     │ │
│ └─────────────────────────────────────────────────────────┘ │
│                                                             │
│ ✓ Valid SMILES                                              │
│ Properties: MW: 313.35, LogP: 3.12, TPSA: 66.4            │
│                                                             │
│ Or select from examples:                                    │
│ [Common Drugs ▼] [Lead Compounds ▼] [Fragments ▼]         │
└─────────────────────────────────────────────────────────────┘
```

**Example Categories:**
- **Common Drugs**: Aspirin, Ibuprofen, Atorvastatin
- **Lead Compounds**: Kinase inhibitors, optimized molecules
- **Fragments**: Small building blocks (MW < 300)
- **Property Examples**: High/low LogP, MW, TPSA examples
- **Challenging Cases**: Natural products, macrocycles
- **Test Cases**: Validation molecules

### ⚙️ **Step 4: Configuration Panel (Changes by Mode)**

#### 🧪 **De novo MOO Configuration**
```
┌─────────────────────────────────────────────┐
│ Model Selection                             │
│ ○ Autoregressive  ● GFlowNet               │
│                                             │
│ Number of Molecules: [50    ]               │
│                                             │
│ Optimization Objectives:                    │
│ ☑ Molecular Weight  Weight: [0.3] Min: [250] Max: [400] │
│ ☑ LogP             Weight: [0.4] Min: [2.0] Max: [4.0]  │
│ ☑ TPSA             Weight: [0.3] Min: [40 ] Max: [100]  │
│ ☑ Solubility       Weight: [0.2]                        │
│ ☑ Binding Affinity Weight: [0.8]                        │
│                                             │
│ Advanced Options:                           │
│ Similarity:        [0.7    ]                │
│ Iterations:        [1000   ]                │
│ Random Seed:       [42     ]                │
│ Diversity Penalty: [0.1    ]                │
│                                             │
│ Docking Configuration:                      │
│ ☑ Enable Docking                           │
│ Targets: [CDK2] [EGFR] [Add+]              │
│ Backend: [Vina ▼]                          │
└─────────────────────────────────────────────┘
```

#### 🔄 **Mol2Mol Configuration**
```
┌─────────────────────────────────────────────┐
│ Seed Molecule:                              │
│ CCc1ccc(cc1)C(=O)NC(C(=O)O)Cc2ccccc2      │
│                                             │
│ Transformation Settings:                    │
│ Similarity:         [0.75  ]                │
│ Scaffold Flexibility: ○ Rigid ● Flexible ○ Free │
│ ☑ Preserve Substructure                     │
│ Core Structure:     [c1ccc(cc1)C(=O)NC...] │
│                                             │
│ Analog Generation:                          │
│ Number of Analogs:  [25    ]                │
│ Diversity: ○ Low ● Medium ○ High           │
│                                             │
│ Advanced Features:                          │
│ ☑ Scaffold Hopping Enabled                 │
│ Similarity Threshold: [0.6  ]               │
│ ☑ Chemical Series Mode                     │
│ Series Size:        [15    ]                │
└─────────────────────────────────────────────┘
```

#### 🎯 **Selective Binder Configuration**
```
┌─────────────────────────────────────────────┐
│ Target Requirements:                        │
│                                             │
│ Primary Targets (want to bind):             │
│ ┌─────────────────────────────────────────┐ │
│ │ CDK2 Kinase    Score: [-8.5] Weight: [1.0] [×] │
│ │ EGFR Kinase    Score: [-7.0] Weight: [0.8] [×] │
│ └─────────────────────────────────────────┘ │
│ [Add Primary Target +]                      │
│                                             │
│ Anti-Targets (want to avoid):               │
│ ┌─────────────────────────────────────────┐ │
│ │ CDK4 Kinase    Score: [-6.0] Weight: [0.8] [×] │
│ └─────────────────────────────────────────┘ │
│ [Add Anti-Target +]                         │
│                                             │
│ Selectivity Settings:                       │
│ Min Selectivity Ratio: [100  ]              │
│ Selectivity Weight:    [0.9  ]              │
│ Max Anti-Target Score: [-5.0 ]              │
│ ☑ Prioritize Selectivity                    │
└─────────────────────────────────────────────┘
```

#### 📊 **Chemical Series Configuration**
```
┌─────────────────────────────────────────────┐
│ Series Analysis:                            │
│ ☑ Show MMP Mode                             │
│ ☑ Automatic Pair Detection                  │
│ ☑ Core Structure Identification             │
│ ☑ R-Group Enumeration                       │
│                                             │
│ Analysis Parameters:                        │
│ Similarity Threshold: [0.6  ]               │
│ Max Pairs to Analyze: [100  ]               │
│ Core Size Range: [10] to [30] atoms         │
│                                             │
│ SAR Insights:                               │
│ ☑ Property-Activity Relationships           │
│ ☑ Transformation Analysis                   │
│ ☑ Binding Affinity Correlations             │
└─────────────────────────────────────────────┘
```

### 🎛️ **Step 5: Docking Configuration (Optional)**

```
┌─────────────────────────────────────────────┐
│ Molecular Docking Settings                  │
│ ☑ Enable Docking                           │
│                                             │
│ Available Targets:                          │
│ ☑ CDK2 Kinase    (PDB: 5NIX)              │
│ ☑ EGFR Kinase    (PDB: 4MQT)              │
│ ☐ p38 MAPK       (PDB: 1A9U)              │
│ ☐ JNK1 Kinase    (PDB: 3VUK)              │
│ ☐ Aurora A       (PDB: 4UYL)              │
│                                             │
│ Docking Parameters:                         │
│ Backend:         [Vina ▼]                  │
│ Min Score:       [-6.0  ]                  │
│ Max RMSD:        [2.0   ]                  │
│ Exhaustiveness:  [8     ]                  │
│ Number of Poses: [5     ]                  │
└─────────────────────────────────────────────┘
```

### 🚀 **Step 6: Start Generation**

**Generation Controls:**
```
┌─────────────────────────────────────────────┐
│ Generation Controls                         │
│                                             │
│ [🚀 Generate Molecules] [🔄 Reset] [💾 Save Config] │
│                                             │
│ Keyboard Shortcuts:                         │
│ • Ctrl+Enter: Start Generation              │
│ • Ctrl+R: Reset All                         │
│ • Ctrl+S: Save Configuration                │
└─────────────────────────────────────────────┘
```

**Progress Monitoring:**
```
┌─────────────────────────────────────────────┐
│ Generation Progress                         │
│ ████████████████████░░░░░░░░ 80%           │
│                                             │
│ Status: Performing docking analysis...      │
│ Molecules Generated: 40/50                  │
│ Estimated Time Remaining: 02:15             │
│                                             │
│ Current Step: Analyzing binding poses       │
└─────────────────────────────────────────────┘
```

### 📊 **Step 7: Results Analysis**

#### Results Table
```
┌─────────────────────────────────────────────────────────────────────────┐
│ Generated Molecules                                    [Export ▼] [Filter] │
├─────────────────────────────────────────────────────────────────────────┤
│ SMILES                    │ Structure │ MW   │ LogP │ TPSA │ Score │ Dock │
├─────────────────────────────────────────────────────────────────────────┤
│ CCc1ccc(cc1)C(=O)NC(C... │ [benzene] │ 315.3│ 2.78 │ 86.6 │ 0.89  │ -8.7 │
│ CCc1ccc(cc1)C(=O)NC(C... │ [benzene] │ 329.4│ 3.12 │ 66.4 │ 0.82  │ -8.2 │
│ CCc1ccc(cc1)C(=O)NC(C... │ [benzene] │ 301.3│ 2.45 │ 95.2 │ 0.76  │ -7.9 │
│ ...                       │ ...       │ ...  │ ...  │ ...  │ ...   │ ...  │
└─────────────────────────────────────────────────────────────────────────┘
```

#### Visualization Suite
```
┌─────────────────────────────────────────────────────────────────────────┐
│ Visualization Suite                                                     │
│ [2D Structures] [3D Poses] [Interactions] [Heatmaps] [MMP Analysis]    │
├─────────────────────────────────────────────────────────────────────────┤
│                                                                         │
│  🧪 2D Structures Tab:                                                  │
│  ┌─────────────────────┐ ┌─────────────────────┐ ┌─────────────────────┐ │
│  │   Molecule 1        │ │   Molecule 2        │ │   Molecule 3        │ │
│  │                     │ │                     │ │                     │ │
│  │       🔗            │ │       🔗            │ │       🔗            │ │
│  │      /   \          │ │      /   \          │ │      /   \          │ │
│  │     🔗     🔗        │ │     🔗     🔗        │ │     🔗     🔗        │ │
│  │                     │ │                     │ │                     │ │
│  │  MW: 315.3          │ │  MW: 329.4          │ │  MW: 301.3          │ │
│  │  LogP: 2.78         │ │  LogP: 3.12         │ │  LogP: 2.45         │ │
│  └─────────────────────┘ └─────────────────────┘ └─────────────────────┘ │
│                                                                         │
│  🎯 3D Poses Tab:                                                       │
│  ┌─────────────────────────────────────────────────────────────────────┐ │
│  │                     Interactive 3D Viewer                          │ │
│  │                                                                     │ │
│  │        🧬 Protein (gray ribbon)                                     │ │
│  │                                                                     │ │
│  │              💊 Ligand (colored spheres)                           │ │
│  │                                                                     │ │
│  │        Controls: [Rotate] [Zoom] [Pan] [Reset View]                │ │
│  │        Pose: [1] [2] [3] [4] [5]                                   │ │
│  │        Target: [CDK2 Kinase ▼]                                     │ │
│  └─────────────────────────────────────────────────────────────────────┘ │
│                                                                         │
│  🔗 Interactions Tab:                                                   │
│  ┌─────────────────────────────────────────────────────────────────────┐ │
│  │                  2D Interaction Diagram                            │ │
│  │                                                                     │ │
│  │      Leu83────H───💊 (2.1Å)                                       │ │
│  │                                                                     │ │
│  │      Phe80═══π═══💊 (3.2Å)                                        │ │
│  │                                                                     │ │
│  │      Asp145───H───💊 (1.9Å)                                       │ │
│  │                                                                     │ │
│  │  Legend: ─── H-bond  ═══ π-π stack  ~~~ Hydrophobic              │ │
│  └─────────────────────────────────────────────────────────────────────┘ │
│                                                                         │
│  🌡️ Heatmaps Tab:                                                       │
│  ┌─────────────────────────────────────────────────────────────────────┐ │
│  │                   Binding Affinity Heatmap                         │ │
│  │                                                                     │ │
│  │      🔴🔴🔴🟡🟡🟢🟢🟢🟢 (Atomic contributions)                          │ │
│  │                                                                     │ │
│  │  Legend: 🔴 Strong binding  🟡 Moderate  🟢 Weak  🔵 Unfavorable    │ │
│  └─────────────────────────────────────────────────────────────────────┘ │
│                                                                         │
│  📊 MMP Analysis Tab (Chemical Series mode):                           │
│  ┌─────────────────────────────────────────────────────────────────────┐ │
│  │                    Molecular Pairs Network                          │ │
│  │                                                                     │ │
│  │    💊────💊  (Bioisostere replacement)                             │ │
│  │    │      │  ΔLogP: -0.34, ΔActivity: +0.4                       │ │
│  │    💊────💊  (Functional group modification)                       │ │
│  │                                                                     │ │
│  │  SAR Insight: "Hydroxyl addition improved binding affinity"        │ │
│  └─────────────────────────────────────────────────────────────────────┘ │
└─────────────────────────────────────────────────────────────────────────┘
```

### 💾 **Step 8: Export Results**

```
┌─────────────────────────────────────────────┐
│ Export Options                              │
│                                             │
│ Format:                                     │
│ ○ CSV (Spreadsheet)                         │
│ ○ SDF (3D Structures)                       │
│ ○ JSON (Raw Data)                           │
│ ○ PNG (Images)                              │
│                                             │
│ Include:                                    │
│ ☑ Molecular Properties                      │
│ ☑ Docking Results                           │
│ ☑ Interaction Data                          │
│ ☑ 2D Structures                             │
│                                             │
│ [📥 Download Results]                       │
└─────────────────────────────────────────────┘
```

## Quick Start Guide

### 🚀 **5-Minute Quick Start**

1. **Click "Load Sample Data"** - See the system in action
2. **Explore the Results Table** - See generated molecules
3. **Click on any molecule** - View 2D structure and properties
4. **Switch to 3D Poses tab** - See interactive 3D binding
5. **Try Interactions tab** - See protein-ligand contacts

### 🎯 **Create Your First Molecules**

1. **Select "De novo MOO"** mode
2. **Enter a SMILES** or pick from examples
3. **Set MW target** (250-400) and LogP (2.0-4.0)
4. **Enable docking** with CDK2 target
5. **Click Generate** and watch progress
6. **Analyze results** in visualization suite

### 🔧 **Advanced Workflow**

1. **Start with Mol2Mol** using your lead compound
2. **Generate 25 analogs** with 0.7 similarity
3. **Enable scaffold hopping** for diversity
4. **Use selective binding** for CDK2 vs CDK4
5. **Analyze MMP pairs** for SAR insights
6. **Export results** for further analysis

## Pro Tips

### 💡 **Best Practices**

- **Start simple**: Use sample data first
- **Set realistic ranges**: Don't make objectives too narrow
- **Use multiple objectives**: Combine MW, LogP, and TPSA
- **Enable docking**: Get binding predictions
- **Analyze systematically**: Use MMP for SAR insights

### ⚡ **Keyboard Shortcuts**

- **Ctrl+Enter**: Quick generate
- **Ctrl+R**: Reset everything
- **Ctrl+S**: Save configuration
- **Esc**: Cancel operation
- **Tab**: Navigate between fields

### 🎨 **Visualization Tips**

- **3D Viewer**: Right-click and drag to rotate
- **Interactions**: Hover for distance details
- **Heatmaps**: Red = strong binding, Blue = unfavorable
- **MMP Network**: Follow arrows for transformations

This comprehensive UI flow guide shows exactly how to use every feature of the REINVENT molecular optimization platform. Follow the visual cues and step-by-step instructions to create, optimize, and analyze molecules for your drug discovery projects!