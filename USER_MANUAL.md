# REINVENT Molecular Optimization - User Manual

## Getting Started

Welcome to the REINVENT Molecular Optimization platform! This user manual will guide you through creating, optimizing, and analyzing molecules using our comprehensive drug discovery workflow.

## Main Interface Overview

When you first open the application, you'll see the main interface with several key sections:

### 1. Header Section
- **Title**: "REINVENT Molecular Optimizer" 
- **Load Sample Data Button**: Click this to load example molecules and see all features in action

### 2. Left Panel (Configuration - 30% width)
- **Generation Mode Selector**: Choose how you want to create molecules
- **SMILES Input**: Enter or select starting molecules
- **Configuration Panels**: Settings specific to your chosen generation mode
- **Generation Controls**: Start, reset, and save your work

### 3. Right Panel (Visualization - 70% width)
- **Results Table**: View generated molecules and their properties
- **Visualization Suite**: 2D structures, 3D poses, interaction diagrams
- **Progress Tracking**: Monitor generation progress in real-time

## Step-by-Step Workflow

### Step 1: Choose Your Generation Mode

At the top of the left panel, you'll see four generation modes:

#### 🧪 **De novo MOO** (Multi-Objective Optimization)
- **Use when**: You want to generate completely new molecules from scratch
- **Best for**: Exploring new chemical space with specific property targets
- **Example**: "I want molecules with molecular weight 250-400 and good drug-likeness"

#### 🔄 **Mol2Mol** (Molecular Transformation)
- **Use when**: You have a starting molecule and want to improve it
- **Best for**: Lead optimization and analog generation
- **Example**: "I have a promising compound but need better solubility"

#### 🎯 **Selective Binders** (Multi-Target Optimization)
- **Use when**: You need molecules that bind to specific targets while avoiding others
- **Best for**: Designing selective inhibitors with reduced side effects
- **Example**: "I want a CDK2 inhibitor that doesn't bind to CDK4"

#### 📊 **Chemical Series** (Structure-Activity Analysis)
- **Use when**: You want to understand structure-activity relationships
- **Best for**: Medicinal chemistry optimization and SAR studies
- **Example**: "Show me how small changes affect binding affinity"

### Step 2: Enter Your Starting Molecule

#### Using the SMILES Input Box
1. **Type directly**: Enter a SMILES string like `CCc1ccc(cc1)C(=O)NC(C(=O)O)Cc2ccccc2`
2. **Select from examples**: Click the dropdown to choose from categorized molecules:
   - **Common Drugs**: Aspirin, Ibuprofen, Caffeine, etc.
   - **Lead Compounds**: Kinase inhibitors, optimized leads
   - **Fragments**: Small building blocks for fragment-based design
   - **Property Examples**: Molecules demonstrating different properties
   - **Challenging Cases**: Complex molecules, natural products
   - **Test Cases**: Validation molecules for testing

#### Real-time Validation
- **Green checkmark**: Valid SMILES with calculated properties
- **Red X**: Invalid SMILES with error message
- **Properties displayed**: Molecular weight, LogP, TPSA, hydrogen bond donors/acceptors

### Step 3: Configure Your Generation Settings

The configuration panel changes based on your selected generation mode:

#### 🧪 **De novo MOO Configuration**

**Model Selection**:
- **Autoregressive**: Faster generation, good for exploration
- **GFlowNet**: Better diversity, slower but more thorough

**Optimization Objectives** (enable/disable and set weights):
- **Molecular Weight**: Target range (e.g., 250-400 Da)
- **LogP**: Lipophilicity target (e.g., 2.0-4.0)
- **TPSA**: Polar surface area (e.g., 40-100 Ų)
- **Solubility**: Aqueous solubility optimization
- **Binding Affinity**: Docking score optimization

**Advanced Options**:
- **Similarity**: How similar to existing drugs (0.0-1.0)
- **Iterations**: Number of optimization cycles
- **Random Seed**: For reproducible results
- **Diversity Penalty**: Encourage diverse molecules

#### 🔄 **Mol2Mol Configuration**

**Seed Molecule**: Your starting compound (auto-filled from SMILES input)

**Transformation Settings**:
- **Similarity**: How similar to keep analogs (0.5-0.9)
- **Scaffold Flexibility**: 
  - **Rigid**: Keep core structure exactly
  - **Flexible**: Allow minor core changes
  - **Free**: Allow major scaffold modifications

**Analog Generation**:
- **Preserve Substructure**: Keep specific parts unchanged
- **Core Structure**: Define the essential scaffold
- **Number of Analogs**: How many variants to generate
- **Diversity Level**: Low/Medium/High variation

**Advanced Features**:
- **Scaffold Hopping**: Allow different but similar cores
- **Chemical Series Mode**: Generate systematic R-group variations
- **Series Size**: Number of related compounds

#### 🎯 **Selective Binder Configuration**

**Target Selection**:
- **Primary Targets**: What you want to bind to (green +)
- **Anti-Targets**: What you want to avoid (red -)
- **Score Thresholds**: Minimum binding scores required
- **Weights**: How important each target is

**Selectivity Settings**:
- **Minimum Selectivity Ratio**: How selective molecules should be
- **Selectivity Weight**: Importance of selectivity vs. potency
- **Max Anti-Target Score**: Maximum allowed off-target binding

**Available Targets**:
- CDK2 Kinase (PDB: 5NIX)
- EGFR Kinase (PDB: 4MQT)
- p38 MAPK (PDB: 1A9U)
- JNK1 Kinase (PDB: 3VUK)
- Aurora A Kinase (PDB: 4UYL)

#### 📊 **Chemical Series Configuration**

**Series Generation**:
- **Show MMP Mode**: Enable matched molecular pairs analysis
- **Pair Analysis**: Automatic structure-activity relationship detection
- **Core Identification**: Find common scaffolds automatically
- **R-Group Enumeration**: Systematic side chain variations

### Step 4: Configure Molecular Docking (Optional)

**Docking Settings**:
- **Enable Docking**: Turn on/off docking analysis
- **Select Targets**: Choose protein targets for binding prediction
- **Docking Backend**: 
  - **Vina**: Fast and reliable
  - **Glide**: High accuracy (if available)
  - **rDock**: Free alternative
- **Scoring Parameters**:
  - **Minimum Score**: Filter by binding affinity
  - **Max RMSD**: Pose similarity threshold
  - **Exhaustiveness**: Search thoroughness
  - **Number of Poses**: Multiple binding modes

### Step 5: Start Generation

**Generation Controls**:
- **Generate Button**: Start the molecular generation process
- **Keyboard Shortcut**: Press Ctrl+Enter to start quickly
- **Reset Button**: Clear all results and start over
- **Save Config**: Save your settings for future use

**Progress Monitoring**:
- **Real-time Updates**: See molecules as they're generated
- **Progress Bar**: Visual indication of completion
- **Status Messages**: Current generation step
- **Estimated Time**: Remaining time until completion

### Step 6: Analyze Results

#### Results Table
Your generated molecules appear in a sortable table with:
- **SMILES**: Chemical structure notation
- **2D Structure**: Visual representation
- **Properties**: MW, LogP, TPSA, HBD, HBA
- **Score**: Overall optimization score
- **Docking Results**: Binding affinities (if enabled)

**Table Features**:
- **Sorting**: Click column headers to sort
- **Filtering**: Use search box to find specific molecules
- **Selection**: Click rows to view in detail
- **Export**: Download results as CSV or SDF

#### Visualization Suite

**2D Structures**:
- **Individual Molecules**: Click any molecule to see its 2D structure
- **Property Overlay**: Color-coded by properties
- **Substructure Highlighting**: Show common cores

**3D Molecular Poses**:
- **Interactive 3D Viewer**: Rotate, zoom, pan
- **Protein-Ligand Complex**: See how molecules bind
- **Multiple Poses**: Toggle between different binding modes
- **Binding Site**: Highlight key protein residues

**Interaction Diagrams**:
- **2D Interaction Maps**: Schematic binding interactions
- **Hydrogen Bonds**: Dotted lines showing H-bond contacts
- **Hydrophobic Contacts**: Curved lines for hydrophobic interactions
- **Pi-Pi Stacking**: Parallel ring interactions
- **Distance Labels**: Interaction distances in Angstroms

**Binding Heatmaps**:
- **Atomic Contributions**: Color-coded binding contributions
- **Red Areas**: Strong binding regions
- **Blue Areas**: Unfavorable binding regions
- **Legend**: Interaction strength scale

**MMP Analysis** (Chemical Series mode):
- **Molecular Pairs**: Related molecules side-by-side
- **Transformation Types**: Bioisosteric replacements, functional group changes
- **Property Deltas**: How changes affect properties
- **SAR Insights**: Automatic structure-activity relationship analysis

### Step 7: Export and Save

**Export Options**:
- **CSV**: Spreadsheet format with properties and scores
- **SDF**: 3D structure file for other software
- **JSON**: Raw data for further analysis
- **PNG/SVG**: Images of structures and plots

**Save Configuration**:
- **Save Settings**: Keep your optimization parameters
- **Name Configuration**: Give descriptive names
- **Reuse Settings**: Load saved configurations later

## Advanced Features

### Load Sample Data
Click the "Load Sample Data" button to:
- See example molecules with realistic properties
- Explore all visualization features
- Learn how different generation modes work
- Test the interface with pre-calculated results

### Keyboard Shortcuts
- **Ctrl+Enter**: Start generation
- **Ctrl+R**: Reset all settings
- **Ctrl+S**: Save current configuration
- **Esc**: Cancel current operation

### Tips for Best Results

#### For De novo Generation:
- Start with broad property ranges
- Use multiple objectives for better drug-likeness
- Enable docking for binding prediction
- Set appropriate similarity thresholds

#### For Mol2Mol:
- Use high similarity (0.7-0.9) for conservative changes
- Enable scaffold hopping for more diversity
- Preserve key pharmacophores
- Generate series for systematic optimization

#### For Selective Binders:
- Choose primary targets carefully
- Include relevant anti-targets
- Set realistic selectivity ratios
- Use binding affinity thresholds

#### For Chemical Series:
- Enable MMP analysis for SAR insights
- Generate enough molecules for meaningful comparisons
- Look for consistent property trends
- Use insights to guide next optimization round

## Troubleshooting

### Common Issues

**"Invalid SMILES" Error**:
- Check for typos in SMILES notation
- Use canonical SMILES when possible
- Try selecting from example molecules

**"Generation Failed" Error**:
- Reduce number of objectives
- Increase property ranges
- Lower similarity requirements
- Try different model (autoregressive vs. GFlowNet)

**"No Docking Results" Error**:
- Check if docking is enabled
- Verify target selection
- Adjust scoring parameters
- Try different docking backend

**Slow Generation**:
- Reduce number of molecules
- Lower exhaustiveness settings
- Disable docking temporarily
- Use autoregressive model

### Getting Help

If you encounter issues:
1. Check the console for error messages
2. Try the "Load Sample Data" to verify system works
3. Reset settings and start with simpler parameters
4. Contact support with specific error messages

## Conclusion

This user manual covers all features of the REINVENT Molecular Optimization platform. Start with the sample data to explore features, then use your own molecules for drug discovery projects. The platform provides a complete workflow from molecular generation to detailed analysis, helping you design better drugs faster.

Remember: The key to successful molecular optimization is understanding your targets, setting realistic objectives, and iterating based on results. Use the visualization tools to gain insights and guide your next optimization round.